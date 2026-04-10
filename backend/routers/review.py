import logging
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db
from routers.garments import get_embedding_service
from services.review_service import ReviewService

logger = logging.getLogger(__name__)
router = APIRouter()


class CorrectRequest(BaseModel):
    human_value: str


@router.get("/queue")
def get_queue(
    status: str = "pending",
    garment_id: str | None = None,
    db: Session = Depends(get_db),
):
    svc = ReviewService(get_embedding_service(), db)
    items = svc.get_queue(status=status, garment_id=garment_id)
    return {"data": items, "total": len(items)}


@router.put("/{item_id}/approve")
def approve_item(item_id: str, db: Session = Depends(get_db)):
    svc = ReviewService(get_embedding_service(), db)
    result = svc.approve(item_id)
    if "error" in result:
        raise HTTPException(
            status_code=404,
            detail={"error": result["error"], "code": "REVIEW_ITEM_NOT_FOUND"},
        )
    return result


@router.put("/{item_id}/correct")
def correct_item(item_id: str, body: CorrectRequest, db: Session = Depends(get_db)):
    svc = ReviewService(get_embedding_service(), db)
    result = svc.correct(item_id, body.human_value)
    if "error" in result:
        raise HTTPException(
            status_code=404,
            detail={"error": result["error"], "code": "REVIEW_ITEM_NOT_FOUND"},
        )
    return result


@router.get("/stats")
def review_stats(db: Session = Depends(get_db)):
    svc = ReviewService(get_embedding_service(), db)
    return svc.get_stats()
