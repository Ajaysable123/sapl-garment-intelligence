import uuid
from sqlalchemy import Column, String, Boolean, DateTime, Text, Float
from sqlalchemy.sql import func
from database import Base


class Garment(Base):
    __tablename__ = "garments"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    style_number = Column(String, unique=True, nullable=True)
    series_code = Column(String, nullable=True)          # W_series | CS_series | unknown
    season = Column(String, default="AW26")
    collection_name = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    image_path = Column(String, nullable=True)           # filename only, served via /images/
    fabric_composition = Column(String, nullable=True)
    design_team_city = Column(String, default="unknown")
    is_co_ord_set = Column(Boolean, default=False)
    linked_piece_ids = Column(Text, default="[]")        # JSON array string
    review_status = Column(String, default="pending")    # ai_tagged_auto | pending_human_review | human_verified
    status = Column(String, default="prototype")         # prototype | approved | in_production | archived
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class GarmentTag(Base):
    __tablename__ = "garment_tags"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    garment_id = Column(String, nullable=False)
    field_name = Column(String, nullable=False)          # e.g. "sleeve_type"
    field_value = Column(String, nullable=False)         # e.g. "peasant"
    confidence = Column(Float, nullable=False)           # 0.0 to 1.0
    confidence_label = Column(String, nullable=False)    # high | medium | low
    source = Column(String, default="gpt5_vision")      # gpt5_vision | human
    tagged_at = Column(DateTime, server_default=func.now())
