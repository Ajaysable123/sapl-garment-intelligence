import uuid
from sqlalchemy import Column, String, Float, DateTime, UniqueConstraint
from database import Base


class ReviewQueueItem(Base):
    __tablename__ = "review_queue"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    garment_id = Column(String, nullable=False)
    field_name = Column(String, nullable=False)
    ai_value = Column(String, nullable=False)
    ai_confidence = Column(Float, nullable=False)
    human_value = Column(String, nullable=True)          # filled after review
    status = Column(String, default="pending")           # pending | approved | corrected
    reviewed_at = Column(DateTime, nullable=True)

    __table_args__ = (UniqueConstraint("garment_id", "field_name"),)
