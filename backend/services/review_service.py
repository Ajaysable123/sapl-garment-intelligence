import logging
from datetime import datetime

from sqlalchemy.orm import Session

from models.garment import Garment, GarmentTag
from models.review_queue import ReviewQueueItem
from models.audit_log import TagAuditLog
from services.embedding_service import EmbeddingService

logger = logging.getLogger(__name__)


class ReviewService:
    def __init__(self, embedding_service: EmbeddingService, db: Session):
        self.emb = embedding_service
        self.db = db

    def get_queue(self, status: str = "pending", garment_id: str | None = None) -> list[dict]:
        query = self.db.query(ReviewQueueItem).filter(ReviewQueueItem.status == status)
        if garment_id:
            query = query.filter(ReviewQueueItem.garment_id == garment_id)
        items = query.all()

        result = []
        for item in items:
            garment = self.db.query(Garment).filter(Garment.id == item.garment_id).first()
            result.append({
                "id": item.id,
                "garment_id": item.garment_id,
                "style_number": garment.style_number if garment else None,
                "image_path": garment.image_path if garment else None,
                "field_name": item.field_name,
                "ai_value": item.ai_value,
                "ai_confidence": item.ai_confidence,
                "human_value": item.human_value,
                "status": item.status,
            })
        return result

    def approve(self, item_id: str) -> dict:
        item = self.db.query(ReviewQueueItem).filter(ReviewQueueItem.id == item_id).first()
        if not item:
            return {"error": "Review item not found"}

        item.status = "approved"
        item.reviewed_at = datetime.utcnow()

        # Update tag source to human_approved
        tag = (
            self.db.query(GarmentTag)
            .filter(GarmentTag.garment_id == item.garment_id, GarmentTag.field_name == item.field_name)
            .first()
        )
        if tag:
            tag.source = "human"
            tag.confidence = 1.0
            tag.confidence_label = "high"

        # Audit log
        self.db.add(TagAuditLog(
            garment_id=item.garment_id,
            field_name=item.field_name,
            old_value=item.ai_value,
            new_value=item.ai_value,
            change_source="human_review",
        ))

        self._check_resolve_garment(item.garment_id)
        self.db.commit()
        self._re_embed(item.garment_id)
        return {"id": item.id, "status": "approved"}

    def correct(self, item_id: str, human_value: str) -> dict:
        item = self.db.query(ReviewQueueItem).filter(ReviewQueueItem.id == item_id).first()
        if not item:
            return {"error": "Review item not found"}

        old_value = item.ai_value
        item.status = "corrected"
        item.human_value = human_value
        item.reviewed_at = datetime.utcnow()

        # Update tag record
        tag = (
            self.db.query(GarmentTag)
            .filter(GarmentTag.garment_id == item.garment_id, GarmentTag.field_name == item.field_name)
            .first()
        )
        if tag:
            tag.field_value = human_value
            tag.source = "human"
            tag.confidence = 1.0
            tag.confidence_label = "high"

        # Audit log
        self.db.add(TagAuditLog(
            garment_id=item.garment_id,
            field_name=item.field_name,
            old_value=old_value,
            new_value=human_value,
            change_source="human_correction",
        ))

        self._check_resolve_garment(item.garment_id)
        self.db.commit()
        self._re_embed(item.garment_id)
        return {"id": item.id, "status": "corrected", "human_value": human_value}

    def get_stats(self) -> dict:
        from sqlalchemy import func
        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

        pending = self.db.query(ReviewQueueItem).filter(ReviewQueueItem.status == "pending").count()
        approved_today = (
            self.db.query(ReviewQueueItem)
            .filter(ReviewQueueItem.status == "approved", ReviewQueueItem.reviewed_at >= today_start)
            .count()
        )
        corrected_today = (
            self.db.query(ReviewQueueItem)
            .filter(ReviewQueueItem.status == "corrected", ReviewQueueItem.reviewed_at >= today_start)
            .count()
        )
        return {
            "total_pending": pending,
            "total_approved_today": approved_today,
            "total_corrected_today": corrected_today,
        }

    def _check_resolve_garment(self, garment_id: str):
        """If all review items resolved, mark garment as human_verified."""
        remaining = (
            self.db.query(ReviewQueueItem)
            .filter(ReviewQueueItem.garment_id == garment_id, ReviewQueueItem.status == "pending")
            .count()
        )
        if remaining == 0:
            garment = self.db.query(Garment).filter(Garment.id == garment_id).first()
            if garment:
                garment.review_status = "human_verified"

    def _re_embed(self, garment_id: str):
        """Re-embed garment with updated tags after human correction."""
        garment = self.db.query(Garment).filter(Garment.id == garment_id).first()
        if not garment:
            return
        tags = self.db.query(GarmentTag).filter(GarmentTag.garment_id == garment_id).all()
        flat_tags = {t.field_name: t.field_value for t in tags}
        garment_meta = {
            "style_number": garment.style_number or "",
            "series_code": garment.series_code or "unknown",
            "season": garment.season,
            "description": garment.description or "",
        }
        self.emb.embed_garment(garment_id, flat_tags, garment_meta)
