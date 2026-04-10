import logging
from sqlalchemy.orm import Session

from models.garment import Garment, GarmentTag
from services.embedding_service import EmbeddingService

logger = logging.getLogger(__name__)

# Fields that can be used as facet filters via garment_tags join
TAG_FILTER_FIELDS = {
    "garment_type", "print_pattern", "color_family", "design_dna",
    "sleeve_type", "embellishment", "neckline", "silhouette_fit",
    "length", "fabric_visual_texture",
}


class SearchService:
    def __init__(self, embedding_service: EmbeddingService, db: Session):
        self.emb = embedding_service
        self.db = db

    def nl_search(self, query: str, limit: int = 10) -> list[dict]:
        """Embed the query, search ChromaDB, fetch SQLite records for results."""
        try:
            results = self.emb.query_similar(query, n_results=limit)
        except Exception as e:
            logger.warning("NL search failed: %s", e)
            return []

        ids = results.get("ids", [[]])[0]
        distances = results.get("distances", [[]])[0]
        documents = results.get("documents", [[]])[0]

        output = []
        for doc_id, distance, doc_text in zip(ids, distances, documents):
            garment = self.db.query(Garment).filter(Garment.id == doc_id).first()
            if not garment:
                continue
            score = round(1 - distance, 3)
            output.append({
                "garment": _garment_to_dict(garment, self.db),
                "similarity_score": score,
                "match_reason": doc_text[:120],
            })

        return output

    def filter_search(self, params: dict, limit: int = 20, offset: int = 0) -> dict:
        """Faceted filter search using SQLAlchemy dynamic WHERE clauses."""
        query = self.db.query(Garment)

        # Direct garment-table filters
        if status := params.get("status"):
            query = query.filter(Garment.status == status)
        else:
            query = query.filter(Garment.status != "archived")

        if series_code := params.get("series_code"):
            query = query.filter(Garment.series_code == series_code)

        if season := params.get("season"):
            query = query.filter(Garment.season == season)

        if review_status := params.get("review_status"):
            query = query.filter(Garment.review_status == review_status)

        # Tag-table subquery filters
        for field in TAG_FILTER_FIELDS:
            if value := params.get(field):
                tag_ids = (
                    self.db.query(GarmentTag.garment_id)
                    .filter(GarmentTag.field_name == field, GarmentTag.field_value == value)
                    .subquery()
                )
                query = query.filter(Garment.id.in_(tag_ids))

        total = query.count()
        garments = query.offset(offset).limit(limit).all()

        return {
            "data": [_garment_to_dict(g, self.db) for g in garments],
            "total": total,
            "limit": limit,
            "offset": offset,
        }


def _garment_to_dict(garment: Garment, db: Session) -> dict:
    """Serialize a Garment ORM object with its top tags."""
    tags = (
        db.query(GarmentTag)
        .filter(GarmentTag.garment_id == garment.id)
        .all()
    )
    top_fields = ["garment_type", "design_dna", "color_family", "sleeve_type", "print_pattern"]
    top_tags = {
        t.field_name: t.field_value
        for t in tags
        if t.field_name in top_fields
    }
    return {
        "id": garment.id,
        "style_number": garment.style_number,
        "series_code": garment.series_code,
        "season": garment.season,
        "collection_name": garment.collection_name,
        "description": garment.description,
        "image_path": garment.image_path,
        "fabric_composition": garment.fabric_composition,
        "design_team_city": garment.design_team_city,
        "is_co_ord_set": garment.is_co_ord_set,
        "review_status": garment.review_status,
        "status": garment.status,
        "top_tags": top_tags,
        "created_at": garment.created_at.isoformat() if garment.created_at else None,
    }
