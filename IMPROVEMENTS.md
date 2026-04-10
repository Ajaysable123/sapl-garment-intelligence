# What I'd Improve With More Time

**SAPL Garment Intelligence Tagger — POC Extension Roadmap**

This document covers what I'd build next, ordered by business impact and effort. The POC is fully functional — these are the steps that would take it from a strong proof of concept to a production-grade platform SAPL could run across all six design cities.

---

## Immediate Next (1–2 Weeks)

### 1. Multi-image tagging per garment

Each SAPL slide contains 3–4 shots: fabric swatch, flat lay, model front, model back. The current tagger takes a single image. Passing all images to GPT Vision in one call would:

- Push `closure_type` confidence from MEDIUM → HIGH (back zip is only visible from behind)
- Push `fabric_visual_texture` confidence from MEDIUM → HIGH (swatch makes this unambiguous)
- Eliminate the most common review queue items

**Effort:** 1 day backend change to `tagging_service.py`. High return.

### 2. Batch ingest from the collection PDF

A `POST /api/ingest/pdf` endpoint that accepts the full AW26 range PDF, extracts each slide as images, and batch-processes all garments automatically. This would seed all 35 garments in one operation rather than requiring individual uploads.

For SAPL's workflow this is the critical unlock — every new season range PDF should become a fully tagged library in one click.

**Effort:** 3–4 days (PDF parsing, slide extraction, batch job with progress tracking). Very high business value.

### 3. Tag version history

Every change to every tag should be recorded: who changed it, from what, to what, when, and whether the source was AI or human. The audit log table schema is already designed for this (see `tag_audit_log` in the DB schema). This needs to be surfaced in a "tag history" panel on the garment detail view.

**Why it matters:** When a design director asks "who changed the design_dna on CS05 from romantic_feminine to heritage_check?", this answers it.

**Effort:** 2–3 days.

---

## Medium Term (1–2 Months)

### 4. Design team authentication and auto-assignment

Currently `design_team_city` is manually entered on upload. In production, this should be populated automatically from the authenticated user's profile. Add OAuth2 (Azure AD or Google Workspace SSO) so every upload is attributed to the right city and team automatically.

This is the infrastructure that makes cross-team duplicate detection fully automatic rather than relying on self-reported metadata.

### 5. Export to tech pack

Generate a structured tech pack PDF from the tagged garment data, pre-filling the standard SAPL template with:
- Style number, fabric composition, season, collection name
- All auto-saved tags with confidence scores
- Garment image
- Linked piece references (for co-ord sets)

This saves 2–3 hours of manual data entry per style. At 35 garments per season, that's 70–105 hours recovered every season, every design team.

### 6. Collection analytics dashboard

A view for design directors showing the AW26 season at a glance:
- Design DNA distribution: how many pieces per narrative cluster
- Colour family distribution: are we too heavy on black this season?
- Fabric composition breakdown: what percentage is natural fibre?
- Review queue health: what fraction of tags needed human correction, and which fields had the lowest AI confidence?

This turns the garment library into a strategic tool for collection planning, not just a searchable archive.

### 7. Cross-season duplicate tracking

Currently the system detects duplicates within the current database (which spans AW26). The real power comes from flagging cross-season similarity: "this blouse is 91% similar to SA W502 from SS25."

This requires:
- All historical seasons loaded into ChromaDB (the embedding format already supports this)
- A `season` filter in the similarity query so current-season results are ranked separately
- A UI panel showing "Previous versions of this design" on the garment detail page

This is the direct answer to "40 years of design history not compounding into intelligence."

---

## Long Term (3–6 Months)

### 8. Buyer-facing search portal

A read-only version of the library for international buyers, with:
- Filterable by the buyer's preferred attributes (no access to internal review queue or confidence scores)
- Exportable line sheets (PDF or Excel) filtered by the buyer's selection
- Optional password protection per buyer or season

### 9. Trend signal integration

Connect to a trend data provider (WGSN API, or a lighter-weight scraper of runway data) to auto-tag garments with trend relevance scores:
- "This gingham blouse aligns with the Countryside Revival macro trend for AW26 — confidence 78%"
- "Balloon sleeves: on-trend signal STRONG (seen in 34% of AW26 runway looks)"

This would give SAPL a data-driven answer to "is this design aligned with where the market is going?" — something no internal tagging system currently provides.

### 10. PLM integration

Connect the garment library to SAPL's Product Lifecycle Management system (if they use one — SAP, Centric, or a custom system) so tagged data flows directly into production planning. The garment ID and structured tags become the shared identifier between the creative library and the manufacturing pipeline, eliminating the re-entry of design data at the production handoff stage.

---

## What the POC Deliberately Left Out (and Why)

**Authentication** — Added OAuth2 would make it impossible for Pratik to run the demo without setting up user credentials. The architecture supports adding it cleanly (FastAPI's dependency injection makes auth middleware straightforward).

**PostgreSQL** — SQLite is single-writer and unsuitable for concurrent use. The SQLAlchemy ORM is database-agnostic; swapping to PostgreSQL is a one-line config change (`DATABASE_URL=postgresql://...`).

**S3 image storage** — Images are stored locally. The `imageUrl()` function in the frontend is the only place that constructs image URLs; switching to S3 pre-signed URLs is a 20-line change.

**Rate limiting and error recovery on AI calls** — The tagging service calls Azure OpenAI synchronously. In production this needs retry logic with exponential backoff, a dead letter queue for failed tagging jobs, and rate limit handling for the Azure deployment tier.

---

*Document authored: April 2026*
*Stack: FastAPI + Azure GPT-5 Vision + text-embedding-ada-002 + ChromaDB + React 18*
