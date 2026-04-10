import json
import logging
import uuid
from pathlib import Path

import aiofiles
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from config import settings
from database import get_db
from models.audit_log import TagAuditLog
from models.garment import Garment, GarmentTag
from models.review_queue import ReviewQueueItem
from services.embedding_service import EmbeddingService
from services.search_service import SearchService, _garment_to_dict
from services.similarity_service import SimilarityService
from services.tagging_service import TaggingService

logger = logging.getLogger(__name__)
router = APIRouter()

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

# Shared service instances (created once, reused across requests)
_tagging_svc: TaggingService | None = None
_embedding_svc: EmbeddingService | None = None
_similarity_svc: SimilarityService | None = None


def get_tagging_service() -> TaggingService:
    global _tagging_svc
    if _tagging_svc is None:
        _tagging_svc = TaggingService()
    return _tagging_svc


def get_embedding_service() -> EmbeddingService:
    global _embedding_svc
    if _embedding_svc is None:
        _embedding_svc = EmbeddingService()
    return _embedding_svc


def get_similarity_service() -> SimilarityService:
    global _similarity_svc
    if _similarity_svc is None:
        _similarity_svc = SimilarityService(get_embedding_service())
    return _similarity_svc


@router.post("/upload", status_code=201)
async def upload_garment(
    image: UploadFile = File(...),
    style_number: str | None = Form(None),
    fabric_composition: str | None = Form(None),
    season: str = Form("AW26"),
    design_team_city: str = Form("unknown"),
    collection_name: str | None = Form(None),
    description: str | None = Form(None),
    is_co_ord_set: bool = Form(False),
    db: Session = Depends(get_db),
):
    # 1. Validate file type
    ext = Path(image.filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail={"error": "Unsupported file type. Use jpg, jpeg, png, or webp.", "code": "FILE_TYPE_NOT_SUPPORTED"},
        )

    # 2. Check style_number uniqueness
    if style_number:
        existing = db.query(Garment).filter(Garment.style_number == style_number).first()
        if existing:
            raise HTTPException(
                status_code=409,
                detail={"error": f"Style number {style_number} already exists.", "code": "STYLE_NUMBER_EXISTS"},
            )

    # 3. Save image to disk
    garment_id = str(uuid.uuid4())
    image_filename = f"{garment_id}{ext}"
    image_path = Path(settings.images_path) / image_filename

    async with aiofiles.open(image_path, "wb") as out:
        content = await image.read()
        await out.write(content)

    # 4. Tag with GPT-5 Vision
    try:
        tagging_svc = get_tagging_service()
        tag_result = await tagging_svc.tag_image(str(image_path))
    except Exception as e:
        logger.error("Tagging failed for %s: %s", garment_id, e, exc_info=True)
        image_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=500,
            detail={"error": "AI tagging failed. Please try again.", "code": "TAGGING_FAILED"},
        )

    auto_save = tag_result["auto_save"]
    needs_review = tag_result["needs_review"]

    # Derive series_code from style_number
    series_code = "unknown"
    if style_number:
        if "CS" in style_number.upper():
            series_code = "CS_series"
        elif style_number.upper().startswith("SA W"):
            series_code = "W_series"

    # 5. Create garment record
    has_review_items = bool(needs_review)
    review_status = "pending_human_review" if has_review_items else "ai_tagged_auto"

    garment = Garment(
        id=garment_id,
        style_number=style_number,
        series_code=series_code,
        season=season,
        collection_name=collection_name,
        description=description,
        image_path=image_filename,
        fabric_composition=fabric_composition,
        design_team_city=design_team_city,
        is_co_ord_set=is_co_ord_set,
        linked_piece_ids="[]",
        review_status=review_status,
    )
    db.add(garment)

    # 6. Save auto_save tags
    all_tags_flat: dict[str, str] = {}
    for field, data in auto_save.items():
        db.add(GarmentTag(
            garment_id=garment_id,
            field_name=field,
            field_value=data["value"],
            confidence=data["confidence"],
            confidence_label=data["confidence_label"],
            source="gpt5_vision",
        ))
        db.add(TagAuditLog(
            garment_id=garment_id,
            field_name=field,
            old_value=None,
            new_value=data["value"],
            change_source="ai_initial",
        ))
        all_tags_flat[field] = data["value"]

    # 7. Save needs_review tags (saved but flagged)
    for field, data in needs_review.items():
        db.add(GarmentTag(
            garment_id=garment_id,
            field_name=field,
            field_value=data["value"],
            confidence=data["confidence"],
            confidence_label=data["confidence_label"],
            source="gpt5_vision",
        ))
        db.add(ReviewQueueItem(
            garment_id=garment_id,
            field_name=field,
            ai_value=data["value"],
            ai_confidence=data["confidence"],
        ))
        db.add(TagAuditLog(
            garment_id=garment_id,
            field_name=field,
            old_value=None,
            new_value=data["value"],
            change_source="ai_initial",
        ))
        all_tags_flat[field] = data["value"]

    db.commit()

    # 8. Embed in ChromaDB
    garment_meta = {
        "style_number": style_number or "",
        "series_code": series_code,
        "season": season,
        "description": description or "",
    }
    embedding_svc = get_embedding_service()
    embedding_svc.embed_garment(garment_id, all_tags_flat, garment_meta)

    # 9. Find similar / duplicates
    similarity_svc = get_similarity_service()
    similarity_result = similarity_svc.find_similar(garment_id, all_tags_flat, garment_meta)

    return {
        "garment_id": garment_id,
        "style_number": style_number,
        "review_status": review_status,
        "tags": {
            "auto_saved": auto_save,
            "needs_review": needs_review,
            "rejected": tag_result["rejected"],
        },
        "tagging_notes": tag_result["notes"],
        "possible_duplicates": _enrich_similar(similarity_result["possible_duplicates"], similarity_result, db),
        "similar": _enrich_similar(similarity_result["similar"], similarity_result, db),
    }


@router.get("")
def list_garments(
    garment_type: str | None = None,
    print_pattern: str | None = None,
    color_family: str | None = None,
    design_dna: str | None = None,
    sleeve_type: str | None = None,
    series_code: str | None = None,
    season: str | None = None,
    review_status: str | None = None,
    status: str | None = None,
    limit: int = 20,
    offset: int = 0,
    db: Session = Depends(get_db),
):
    limit = min(limit, 100)
    params = {k: v for k, v in {
        "garment_type": garment_type,
        "print_pattern": print_pattern,
        "color_family": color_family,
        "design_dna": design_dna,
        "sleeve_type": sleeve_type,
        "series_code": series_code,
        "season": season,
        "review_status": review_status,
        "status": status,
    }.items() if v is not None}

    svc = SearchService(get_embedding_service(), db)
    return svc.filter_search(params, limit=limit, offset=offset)


@router.get("/{garment_id}")
def get_garment(garment_id: str, db: Session = Depends(get_db)):
    garment = db.query(Garment).filter(Garment.id == garment_id).first()
    if not garment:
        raise HTTPException(
            status_code=404,
            detail={"error": "Garment not found", "code": "GARMENT_NOT_FOUND"},
        )
    tags = db.query(GarmentTag).filter(GarmentTag.garment_id == garment_id).all()
    garment_dict = _garment_to_dict(garment, db)
    garment_dict["all_tags"] = [
        {
            "field_name": t.field_name,
            "field_value": t.field_value,
            "confidence": t.confidence,
            "confidence_label": t.confidence_label,
            "source": t.source,
        }
        for t in tags
    ]
    return garment_dict


@router.put("/{garment_id}")
def update_garment(garment_id: str, body: dict, db: Session = Depends(get_db)):
    garment = db.query(Garment).filter(Garment.id == garment_id).first()
    if not garment:
        raise HTTPException(
            status_code=404,
            detail={"error": "Garment not found", "code": "GARMENT_NOT_FOUND"},
        )
    allowed = {
        "style_number", "fabric_composition", "season", "design_team_city",
        "collection_name", "description", "status", "is_co_ord_set", "linked_piece_ids",
    }
    for key, value in body.items():
        if key in allowed:
            setattr(garment, key, value)
    db.commit()
    return _garment_to_dict(garment, db)


def _enrich_similar(items: list[dict], result: dict, db: Session) -> list[dict]:
    """Enrich ChromaDB similarity results with image_path, series_code, season,
    description, and top_tags from SQLite — ChromaDB only stores style_number."""
    if not items:
        return items
    ids = [item["garment_id"] for item in items]
    rows = db.query(Garment).filter(Garment.id.in_(ids)).all()
    row_map = {r.id: r for r in rows}

    all_tags_rows = db.query(GarmentTag).filter(GarmentTag.garment_id.in_(ids)).all()
    tags_map: dict[str, dict] = {}
    for t in all_tags_rows:
        tags_map.setdefault(t.garment_id, {})[t.field_name] = t.field_value

    enriched = []
    dup_ids = {d["garment_id"] for d in result.get("possible_duplicates", [])}
    for item in items:
        row = row_map.get(item["garment_id"])
        enriched.append({
            **item,
            "image_path": row.image_path if row else None,
            "series_code": row.series_code if row else "",
            "season": row.season if row else "",
            "description": row.description if row else "",
            "top_tags": tags_map.get(item["garment_id"], {}),
            "is_possible_duplicate": item["garment_id"] in dup_ids,
        })
    return enriched


@router.get("/{garment_id}/similar")
def get_similar(garment_id: str, db: Session = Depends(get_db)):
    garment = db.query(Garment).filter(Garment.id == garment_id).first()
    if not garment:
        raise HTTPException(
            status_code=404,
            detail={"error": "Garment not found", "code": "GARMENT_NOT_FOUND"},
        )
    tags = db.query(GarmentTag).filter(GarmentTag.garment_id == garment_id).all()
    flat_tags = {t.field_name: t.field_value for t in tags}
    garment_meta = {
        "style_number": garment.style_number or "",
        "series_code": garment.series_code or "unknown",
        "season": garment.season,
        "description": garment.description or "",
    }
    svc = get_similarity_service()
    result = svc.find_similar(garment_id, flat_tags, garment_meta)

    return {
        "garment_id": garment_id,
        "similar": _enrich_similar(result["similar"], result, db),
        "possible_duplicates": _enrich_similar(result["possible_duplicates"], result, db),
    }
