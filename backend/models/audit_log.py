import uuid
from sqlalchemy import Column, String, DateTime
from sqlalchemy.sql import func
from database import Base


class TagAuditLog(Base):
    __tablename__ = "tag_audit_log"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    garment_id = Column(String, nullable=False)
    field_name = Column(String, nullable=False)
    old_value = Column(String, nullable=True)
    new_value = Column(String, nullable=False)
    change_source = Column(String, nullable=False)       # ai_initial | human_review | human_correction
    changed_at = Column(DateTime, server_default=func.now())
