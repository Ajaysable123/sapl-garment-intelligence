# SAPL Garment Intelligence Tagger

**POC for Sonal Apparels Private Limited**
**Season: A/W 2026 | Built by: Ajay Sable — Senior Gen AI Developer**

---

## What This Does

A garment intelligence platform that turns a photo into a structured, searchable record in seconds.

- **AI Tagger** — Upload any garment photo. Azure GPT-5 Vision extracts 13 taxonomy fields (silhouette, sleeve type, print pattern, design DNA, colour family, and more) with a confidence score per field.
- **Confidence-gated review queue** — Tags above 85% confidence auto-save. Tags between 65–85% are flagged for human review. Tags below 65% are queued for correction. Nothing low-confidence goes live unreviewed.
- **Duplicate detection on every upload** — Cosine similarity across all existing garments. If a new piece is ≥90% similar to something already in the library, a "Possible Duplicate" alert fires immediately. This is the direct answer to the Spain/Bangalore problem.
- **Semantic search** — "ruffle blouses in dark tones" or "heritage check co-ords" — natural language mapped to a 1536-dim embedding, searched across the full library by design DNA, not just keywords.
- **Faceted filter library** — Filter by Design Story (DNA), silhouette, colour, print, sleeve type, and series code. All filters combinable.

---

## Setup — Under 5 Minutes

### Prerequisites

- Python 3.11 (not 3.12+, pydantic-core wheels incompatible)
- Node.js 18+
- Two Azure OpenAI deployments: one GPT-5 Vision (for tagging) and one `text-embedding-ada-002` (for search)

### 1. Backend

```bash
cd /path/to/SONAL_AI/backend

# Create virtualenv
python3.11 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
```

Edit `.env` with your Azure credentials:

```env
# Azure OpenAI — Vision / Chat (GPT-5)
AZURE_OPENAI_API_KEY=your_key_here
AZURE_OPENAI_API_BASE=https://your-resource.openai.azure.com/
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-5-chat
AZURE_OPENAI_API_VERSION=2024-02-15-preview

# Azure OpenAI — Embeddings (text-embedding-ada-002)
AZURE_OPENAI_EMBEDDINGS_API_KEY=your_key_here
AZURE_OPENAI_EMBEDDINGS_API_BASE=https://your-resource.openai.azure.com/
AZURE_OPENAI_EMBEDDINGS_DEPLOYMENT=text-embedding-ada-002
AZURE_OPENAI_EMBEDDINGS_API_VERSION=2023-05-15
```

```bash
# Seed the database with 19 AW26 garments + ChromaDB embeddings
python data/seed/seed.py

# Start the backend
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 2. Frontend

```bash
cd /path/to/SONAL_AI/frontend

npm install
npm run dev
```

Open: http://localhost:5173

> **Port conflict?** Vite auto-increments to :5174 if :5173 is busy. Kill the old process: `lsof -ti :5173 | xargs kill -9`

---

## How to Use

### Library (`/`)
Browse all seeded AW26 garments. Use the left sidebar to filter by Design Story (DNA narrative), silhouette, colour, print, sleeve, or series code. Filters are combinable. Click any garment to find similar pieces or open a side-by-side comparison.

### Upload (`/upload`)
1. Drag a garment photo onto the drop zone (JPEG, PNG, WebP — flat lay or model shot)
2. Fill in optional metadata (style number, fabric, season, city)
3. Click **Process Upload**
4. AI tags appear in ~5 seconds with confidence scores
5. If a similar garment exists, a duplicate alert fires with thumbnails

### Search (`/search`)
Type any natural language query — "dark romantic blouses", "gingham check co-ords", "structured animal print". Results are ranked by semantic similarity, not keyword match. Use **Refine Parameters** to filter results by DNA, garment type, or colour.

### Review (`/review`)
All tags below the 85% confidence threshold appear here. Approve correct predictions or override with the right value. Human corrections are stored and improve future confidence calibration.

---

## Architecture

```
React 18 + TypeScript + Tailwind (port 5173)
          │
          │ REST JSON
          ▼
FastAPI + Python 3.11 (port 8000)
    ├── Azure GPT-5 Vision  →  13-field structured tag extraction
    ├── text-embedding-ada-002  →  1536-dim semantic embeddings
    ├── ChromaDB (local)  →  vector similarity search
    └── SQLite  →  garment metadata, tag audit, review queue
```

**Key numbers:**
- 13 taxonomy fields per garment
- 1536-dimensional embeddings (text-embedding-ada-002)
- 19 AW26 garments seeded (W-series + CS-series)
- Duplicate threshold: cosine similarity ≥ 0.90
- Auto-save threshold: confidence ≥ 0.85

---

## Project Structure

```
SONAL_AI/
├── README.md               ← you are here
├── TAXONOMY.md             ← full taxonomy rationale (the thinking)
├── IMPROVEMENTS.md         ← what I'd build with more time
├── Solution.MD             ← full implementation plan + architecture
│
├── backend/
│   ├── .env                ← API keys (never commit this)
│   ├── requirements.txt
│   ├── main.py             ← FastAPI app, CORS, static files
│   ├── config.py           ← pydantic_settings, Azure creds, thresholds
│   ├── database.py         ← SQLAlchemy SQLite setup
│   ├── models/             ← Garment, GarmentTag, ReviewQueue, AuditLog
│   ├── services/
│   │   ├── tagging_service.py    ← GPT-5 Vision → structured tags
│   │   ├── embedding_service.py  ← ada-002 → ChromaDB
│   │   ├── similarity_service.py ← cosine sim, duplicate detection
│   │   ├── search_service.py     ← NL + filter search
│   │   └── review_service.py     ← human review queue
│   ├── routers/
│   │   ├── garments.py     ← upload, CRUD, /similar
│   │   ├── search.py       ← /search/nl, /search/filter
│   │   └── review.py       ← queue, approve, correct, stats
│   ├── prompts/
│   │   └── tagging_prompt.py  ← the GPT-5 Vision taxonomy prompt
│   └── data/
│       ├── seed/           ← aw26_garments.json + seed.py
│       ├── images/         ← uploaded garment photos
│       └── chromadb/       ← persistent vector store
│
└── frontend/
    └── src/
        ├── pages/          ← Library, Upload, Search, Review
        ├── components/     ← GarmentCard, Sidebar, SimilarDrawer, FeatureBanner, TopNav
        └── api/client.ts   ← all API calls
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/garments/upload` | Upload image + metadata → AI tags + duplicates |
| `GET` | `/api/garments` | List garments (filter: type, pattern, color, dna, series) |
| `GET` | `/api/garments/{id}` | Full garment + all tags |
| `GET` | `/api/garments/{id}/similar` | Top similar garments by vector similarity |
| `POST` | `/api/search/nl` | Natural language semantic search |
| `GET` | `/api/search/filter` | Faceted filter search |
| `GET` | `/api/review/queue` | Pending review items |
| `PUT` | `/api/review/{id}/approve` | Approve AI tag |
| `PUT` | `/api/review/{id}/correct` | Submit human correction |
| `GET` | `/api/review/stats` | Queue depth + approval rates |
| `GET` | `/api/taxonomy` | All valid tag values (for frontend dropdowns) |
| `GET` | `/api/stats` | Library stats: total, by DNA, pending review count |

Full interactive docs: http://localhost:8000/docs

---

## Known Limitations (POC scope)

- Images stored on local filesystem — swap `images_path` to an S3/Blob path for production
- SQLite is single-writer — upgrade to PostgreSQL for multi-user concurrent uploads
- ChromaDB runs in-process — replace with a managed vector DB (Pinecone, Weaviate) at scale
- No authentication — any user can upload or approve tags; add OAuth2 before sharing externally
