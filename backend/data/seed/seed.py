#!/usr/bin/env python3
"""
Seed the SAPL garment intelligence database with AW26 collection data.
Run from the backend/ directory:
    python data/seed/seed.py
"""
import json
import sys
import uuid
from pathlib import Path

# Add backend/ to Python path
BACKEND_DIR = Path(__file__).parent.parent.parent  # backend/
sys.path.insert(0, str(BACKEND_DIR))

from database import Base, engine, SessionLocal
from models.garment import Garment, GarmentTag
from models.review_queue import ReviewQueueItem
from models.audit_log import TagAuditLog
from services.embedding_service import EmbeddingService

AUTO_THRESHOLD = 0.85
REVIEW_THRESHOLD = 0.65


def seed():
    print("=== SAPL AW26 Garment Intelligence Seeder ===\n")

    # Create tables
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Initialize embedding service
    print("Initializing embedding service (Azure text-embedding-ada-002)...")
    emb = EmbeddingService()
    print("Embedding service ready.\n")

    # Load seed data
    data_path = Path(__file__).parent / "aw26_garments.json"
    garments_data = json.loads(data_path.read_text())
    print(f"Found {len(garments_data)} garments to seed.\n")

    seeded, skipped, failed = 0, 0, 0

    for i, g in enumerate(garments_data, 1):
        style_num = g["style_number"]
        print(f"[{i:02d}/{len(garments_data)}] {style_num}", end=" ... ")

        # Skip if already exists
        existing = db.query(Garment).filter(Garment.style_number == style_num).first()
        if existing:
            print("already exists — skipped")
            skipped += 1
            continue

        try:
            garment_id = str(uuid.uuid4())
            all_tags = g["tags"]

            # Determine review status
            has_review_items = any(
                REVIEW_THRESHOLD <= v["confidence"] < AUTO_THRESHOLD
                for v in all_tags.values()
            )
            review_status = "pending_human_review" if has_review_items else "ai_tagged_auto"

            # Create garment record
            garment = Garment(
                id=garment_id,
                style_number=style_num,
                series_code=g["series_code"],
                season=g["season"],
                collection_name=g.get("collection_name"),
                description=g.get("description"),
                fabric_composition=g.get("fabric_composition"),
                design_team_city=g.get("design_team_city", "unknown"),
                is_co_ord_set=g.get("is_co_ord_set", False),
                linked_piece_ids=json.dumps(g.get("linked_piece_ids", [])),
                review_status=review_status,
                status="prototype",
            )
            db.add(garment)

            flat_tags: dict[str, str] = {}

            # Create tag records
            for field_name, tag_data in all_tags.items():
                conf = tag_data["confidence"]
                label = "high" if conf >= 0.85 else "medium" if conf >= 0.65 else "low"

                db.add(GarmentTag(
                    garment_id=garment_id,
                    field_name=field_name,
                    field_value=tag_data["value"],
                    confidence=conf,
                    confidence_label=label,
                    source="gpt5_vision",
                ))

                db.add(TagAuditLog(
                    garment_id=garment_id,
                    field_name=field_name,
                    old_value=None,
                    new_value=tag_data["value"],
                    change_source="ai_initial",
                ))

                # Add to review queue if medium confidence
                if REVIEW_THRESHOLD <= conf < AUTO_THRESHOLD:
                    try:
                        db.add(ReviewQueueItem(
                            garment_id=garment_id,
                            field_name=field_name,
                            ai_value=tag_data["value"],
                            ai_confidence=conf,
                        ))
                    except Exception:
                        pass  # ignore duplicate constraint on re-seed

                flat_tags[field_name] = tag_data["value"]

            db.commit()

            # Embed in ChromaDB
            garment_meta = {
                "style_number": style_num,
                "series_code": g["series_code"],
                "season": g["season"],
                "description": g.get("description", ""),
            }
            emb.embed_garment(garment_id, flat_tags, garment_meta)

            print(f"OK [{review_status}]")
            seeded += 1

        except Exception as e:
            db.rollback()
            print(f"FAILED — {e}")
            failed += 1

    db.close()

    print(f"\n{'='*44}")
    print(f"Done.  Seeded: {seeded}  |  Skipped: {skipped}  |  Failed: {failed}")
    print(f"{'='*44}")


if __name__ == "__main__":
    seed()
