import logging
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import get_db
from routers.garments import get_embedding_service
from services.search_service import SearchService

logger = logging.getLogger(__name__)
router = APIRouter()


class NLSearchRequest(BaseModel):
    query: str
    limit: int = 10


@router.post("/nl")
def nl_search(body: NLSearchRequest, db: Session = Depends(get_db)):
    svc = SearchService(get_embedding_service(), db)
    results = svc.nl_search(body.query, limit=body.limit)
    return {"query": body.query, "results": results, "total": len(results)}


@router.get("/filter")
def filter_search(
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
