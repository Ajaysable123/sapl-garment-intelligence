import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config import settings
from database import Base, engine
from routers import garments, search, review

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# Taxonomy — static data served for frontend dropdowns
TAXONOMY = {
    "garment_type": ["blouse", "shirt_top", "skirt", "dress", "co_ord_set", "trouser", "jacket"],
    "garment_subtype": [
        "blouse", "shirt", "top", "bodycon_dress", "shirt_dress",
        "midi_dress", "mini_dress", "maxi_dress", "midi_skirt",
        "maxi_skirt", "mini_skirt", "pleated_skirt",
    ],
    "sleeve_type": [
        "peasant", "balloon", "bell", "flutter", "raglan",
        "long_straight", "three_quarter", "puff", "sleeveless", "cape",
    ],
    "neckline": [
        "v_neck", "crew_round", "shirt_collar", "ruffle_frill_collar",
        "band_mandarin", "mock_turtle", "tie_up", "lace_up", "keyhole", "boat",
    ],
    "closure_type": [
        "button_down_front", "button_down_back", "pullover", "wrap_crossover",
        "tie_front", "tie_back", "zip_back", "lace_up_front",
    ],
    "print_pattern": [
        "solid", "gingham", "plaid_tartan", "stripe_vertical", "stripe_horizontal",
        "leopard_animal", "floral_allover", "jacquard_woven", "polka_dot",
        "check_small_houndstooth", "abstract",
    ],
    "embellishment": [
        "none", "ruffle_trim", "embroidery_floral", "embroidery_placement",
        "boucle_trim", "shirring_smocking", "pleats_knife", "pleats_box",
        "elasticated_cuff", "broderie_anglaise", "lace_trim",
    ],
    "silhouette_fit": [
        "fitted", "relaxed_regular", "oversized", "bodycon",
        "tiered", "peplum", "wrap", "a_line", "drop_waist",
    ],
    "length": ["crop", "regular_hip", "midi", "maxi", "mini"],
    "hem_style": [
        "straight", "curved_high_low", "asymmetric", "elasticated",
        "tiered_ruffle", "raw_frayed", "scallop",
    ],
    "color_family": [
        "black", "white_ivory_cream", "rust_terracotta", "navy_midnight",
        "earth_camel_beige", "burgundy_wine", "grey_charcoal",
        "mustard_gold", "blush_pink", "multi_print",
    ],
    "fabric_visual_texture": [
        "woven_smooth", "crinkled_crushed", "hammered_satin", "jacquard_textured",
        "sheer_semi_sheer", "knit_jersey", "linen_look", "lace", "broderie",
    ],
    "design_dna": [
        "romantic_feminine", "heritage_check_plaid",
        "animal_elevated", "classic_minimal", "mixed",
    ],
    "season": ["AW26", "SS26", "AW25", "SS25"],
    "design_team_city": ["mumbai", "bangalore", "spain", "delhi", "chennai", "kolkata", "unknown"],
    "occasion_signal": ["casual", "smart_casual", "semi_formal", "formal", "occasion_evening"],
    "status": ["prototype", "approved", "in_production", "archived"],
}


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all DB tables on startup
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables ready")
    # Ensure image directory exists
    Path(settings.images_path).mkdir(parents=True, exist_ok=True)
    logger.info("SAPL Garment Intelligence API started")
    yield
    logger.info("Shutting down")


app = FastAPI(
    title="SAPL Garment Intelligence API",
    description="AI-powered garment tagging and semantic search for SAPL AW26",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for garment images
app.mount("/images", StaticFiles(directory=settings.images_path), name="images")

# Routers
app.include_router(garments.router, prefix="/api/garments", tags=["garments"])
app.include_router(search.router, prefix="/api/search", tags=["search"])
app.include_router(review.router, prefix="/api/review", tags=["review"])


@app.get("/api/health", tags=["meta"])
def health():
    return {"status": "ok", "version": "1.0.0", "collection": "SAPL AW26 Womenswear"}


@app.get("/api/taxonomy", tags=["meta"])
def get_taxonomy():
    return TAXONOMY


@app.get("/api/stats", tags=["meta"])
def get_stats():
    from sqlalchemy import func, text
    from database import SessionLocal
    from models.garment import Garment, GarmentTag
    from models.review_queue import ReviewQueueItem

    db = SessionLocal()
    try:
        total = db.query(Garment).filter(Garment.status != "archived").count()

        # By garment_type
        type_rows = (
            db.query(GarmentTag.field_value, func.count(GarmentTag.id))
            .filter(GarmentTag.field_name == "garment_type")
            .group_by(GarmentTag.field_value)
            .all()
        )
        by_type = {row[0]: row[1] for row in type_rows}

        # By design_dna
        dna_rows = (
            db.query(GarmentTag.field_value, func.count(GarmentTag.id))
            .filter(GarmentTag.field_name == "design_dna")
            .group_by(GarmentTag.field_value)
            .all()
        )
        by_dna = {row[0]: row[1] for row in dna_rows}

        # By series
        series_rows = (
            db.query(Garment.series_code, func.count(Garment.id))
            .group_by(Garment.series_code)
            .all()
        )
        by_series = {row[0]: row[1] for row in series_rows}

        pending_review = db.query(ReviewQueueItem).filter(ReviewQueueItem.status == "pending").count()
        ai_auto = db.query(Garment).filter(Garment.review_status == "ai_tagged_auto").count()
        human_verified = db.query(Garment).filter(Garment.review_status == "human_verified").count()

        return {
            "total_garments": total,
            "by_garment_type": by_type,
            "by_design_dna": by_dna,
            "by_series": by_series,
            "pending_review_items": pending_review,
            "ai_auto_tagged": ai_auto,
            "human_verified": human_verified,
        }
    finally:
        db.close()
