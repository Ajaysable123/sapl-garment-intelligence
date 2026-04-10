# SAPL Garment Intelligence — Taxonomy Design

**Season: A/W 2026 | Sonal Apparels Private Limited**

---

## Design Philosophy

Two-track taxonomy: what **AI can reliably detect from a photo**, and what **a merchandiser actually searches by**. The split matters because it determines confidence expectations — AI gets high confidence on visual attributes; human assignment is required for business metadata.

This taxonomy is not generic. It was designed by analyzing SAPL's actual AW26 TRANS Womenswear collection (35 garments across blouses, shirts, skirts, dresses, and co-ord sets). Every field and every value is grounded in what this specific collection contains and what SAPL's buyers and designers will actually query.

The `design_dna` field is SAPL-specific. It captures the design story clusters that give this collection its character — something a generic tagger would never surface.

---

## Track A — AI-Detectable Visual Attributes

These fields can be reliably extracted from a garment photo using vision AI. Confidence should be high for most of these on clear images.

---

### `garment_type`

**Values:** `blouse | shirt_top | skirt | dress | co_ord_set | trouser | jacket`

**Why it matters:** The primary search category. Every merchandiser query starts here. `co_ord_set` is a required value for SAPL's CS-series pieces — without it, a two-piece set gets split into two disconnected records.

**AI confidence:** HIGH — garment silhouette is unambiguous in a clean image.

---

### `garment_subtype`

**Values:** `blouse | shirt | top | bodycon_dress | shirt_dress | midi_dress | mini_dress | maxi_dress | midi_skirt | maxi_skirt | mini_skirt | pleated_skirt`

**Why it matters:** Drill-down from garment_type. A buyer searching "midi dress" gets no value from a filter that only returns "dress". Length and cut distinction matters for price tier and market segment.

**AI confidence:** HIGH for dress/skirt length when model shots are available, MEDIUM for flat lays.

---

### `sleeve_type`

**Values:** `peasant | balloon | bell | flutter | raglan | long_straight | three_quarter | puff | sleeveless | cape`

**Why it matters:** One of SAPL's strongest AW26 design signatures. Peasant and balloon sleeves appear in approximately 12 pieces in the collection. Sleeve type is a key buy point for buyers in specific market segments. The difference between a peasant and a bell sleeve is subtle but commercially significant.

**AI confidence:** VERY HIGH — sleeve silhouette is visually unambiguous even on flat lays.

---

### `neckline`

**Values:** `v_neck | crew_round | shirt_collar | ruffle_frill_collar | band_mandarin | mock_turtle | tie_up | lace_up | keyhole | boat`

**Why it matters:** Neckline is consistently a top-3 filter attribute in womenswear buying. SAPL's AW26 leans heavily on ruffle/frill and tie-up necklines — these need specific taxonomy values, not "decorative".

**AI confidence:** HIGH.

---

### `closure_type`

**Values:** `button_down_front | button_down_back | pullover | wrap_crossover | tie_front | tie_back | zip_back | zip_side | lace_up_front`

**Why it matters:** Determines manufacturing complexity and price tier. Certain buyers specify "no back zip" for lower-price segments. Back closures are also a design differentiator worth tracking for cross-season duplicate detection.

**AI confidence:** HIGH for front closures, MEDIUM for back details (requires model shot from behind).

---

### `print_pattern`

**Values:** `solid | gingham | plaid_tartan | stripe_vertical | stripe_horizontal | leopard_animal | floral_allover | jacquard_woven | polka_dot | check_small_houndstooth | abstract`

**Why it matters:** Pattern is the most frequently searched visual attribute after garment type. SAPL's AW26 is defined by gingham, plaid, and leopard — these need specific values, not a generic "print". `gingham` and `plaid_tartan` are different things commercially and aesthetically.

**AI confidence:** VERY HIGH — patterns are visually unambiguous.

---

### `embellishment`

**Values:** `none | ruffle_trim | embroidery_floral | embroidery_placement | boucle_trim | shirring_smocking | pleats_knife | pleats_box | elasticated_cuff | broderie_anglaise | lace_trim`

**Why it matters:** Embellishment is the primary cost driver beyond fabric. `embroidery_floral` (all-over) vs `embroidery_placement` (chest badge) are very different in CMT cost. Without this distinction, the system cannot help costing teams.

**AI confidence:** HIGH for presence and general type, MEDIUM for exact embellishment name.

---

### `silhouette_fit`

**Values:** `fitted | relaxed_regular | oversized | bodycon | tiered | peplum | wrap | a_line | drop_waist`

**Why it matters:** Critical for size grading decisions and target customer fit preferences. Determines which retailer segments the piece is suitable for.

**AI confidence:** MEDIUM — flat lays are ambiguous; model shots resolve this significantly.

---

### `length`

**Values:** `crop | regular_hip | midi | maxi | mini`

**Why it matters:** Non-negotiable filter. Buyers always specify length range. Applies to tops, dresses, and skirts with different anchor points (crop = above hip; regular_hip = hip; midi = below knee; maxi = ankle).

**AI confidence:** HIGH from model shots, MEDIUM from flat lays.

---

### `hem_style`

**Values:** `straight | curved_high_low | asymmetric | elasticated | tiered_ruffle | raw_frayed | scallop`

**Why it matters:** Hem treatment is a subtle differentiator between styles in the same silhouette family. A tiered-ruffle hem on a midi skirt is a completely different product to a straight hem at the same length.

**AI confidence:** MEDIUM — requires a clear shot of the hem.

---

### `color_family`

**Values:** `black | white_ivory_cream | rust_terracotta_burnt_orange | navy_midnight | earth_camel_beige | burgundy_wine | grey_charcoal | mustard_gold | blush_pink | multi_print`

**Why it matters:** Colour is always a filter. Values are tuned to SAPL's AW26 palette — earthy, autumnal, with black and navy as base neutrals. Generic "red" is insufficient; "rust_terracotta" describes what this collection actually contains and is what buyers in this segment will search for.

**AI confidence:** HIGH for dominant colour, MEDIUM for exact family name.

---

### `fabric_visual_texture`

**Values:** `woven_smooth | crinkled_crushed | hammered_satin | jacquard_textured | sheer_semi_sheer | knit_jersey | denim | linen_look | lace | broderie`

**Why it matters:** Fabric handle is a manufacturing signal, a cost signal, and a seasonality signal. Including the fabric swatch (which SAPL's slides contain) alongside the garment photo significantly improves AI accuracy on this field.

**AI confidence:** MEDIUM from garment photo alone, HIGH when fabric swatch is also passed to the model.

---

## Track B — Business Metadata (Human-Assigned or Extracted)

These fields cannot be reliably detected from a photo. They come from the upload form, OCR from slide text panels, or internal business logic.

---

### `style_number`

**Format:** `SA W675 A` or `SA CS01`

**Why it matters:** SAPL's primary garment identifier. Two series exist: W-series (standard womenswear line) and CS-series (new collection / collab series). The style number is the key for cross-team duplicate detection — when Spain uploads "SA W675 A" and Bangalore has already uploaded "SA W675 A", the system catches it.

---

### `series_code`

**Values:** `W_series | CS_series | unknown`

**Why it matters:** Derived from style_number automatically. Enables cross-series filtering and is the primary identifier for the "Spain vs Bangalore" duplicate detection use case.

---

### `fabric_composition`

**Example:** `82% RAYON 18% NYLON`

**Why it matters:** Cannot be extracted from a photo. Required for GOTS and OCS certification tracking (SAPL holds these certifications). Also required for export documentation.

---

### `season`

**Values:** `AW26 | SS26 | AW25 | SS25`

**Why it matters:** Primary temporal filter. Without this, cross-season duplicate detection ("this is 91% similar to SA W502 from SS25") is impossible.

---

### `collection_name`

**Example:** `TRANS AW26 Womenswear`

**Why it matters:** Named collections group pieces for buyer presentations and internal reviews. The PDF is the "TRANS" (Transitional) AW26 collection.

---

### `design_team_city`

**Values:** `mumbai | bangalore | spain | delhi | chennai | kolkata | unknown`

**Why it matters:** This field directly maps to Pratik's stated problem. Cross-team duplicate detection requires knowing which team originated the piece. In production, this would be auto-populated from the authenticated user's profile.

---

### `design_dna`

**Values:** `romantic_feminine | heritage_check_plaid | animal_elevated | classic_minimal | mixed`

**Why this is the most important field:**

This is the field that demonstrates product thinking, not just engineering. After analyzing the AW26 collection, SAPL's garments cluster into clear design story narratives:

| DNA | Description | AW26 Pieces |
|-----|-------------|-------------|
| `romantic_feminine` | Ruffle detailing, peasant/balloon sleeves, soft fabrications, tie necklines | ~10 pieces — W675A/B, CS01, CS04, CS05, W793, W804, W672 |
| `heritage_check_plaid` | Gingham, tartan, plaid patterns in natural-feel fibres, classic silhouettes | ~8 pieces — W683, W685, W689, CS08, CS13, CS17, CS22, CS24 |
| `animal_elevated` | Leopard/animal print in structured, elevated silhouettes with premium fabrication | ~4 pieces — CS10, CS11, CS18, CS25 |
| `classic_minimal` | Clean lines, solid fabrics, minimal embellishment, timeless cuts | ~3 pieces — W676, CS02, CS03 |
| `mixed` | Pieces that blend two narratives or don't fit cleanly into one cluster | Remainder |

**Why it matters:** This enables searches that no generic tagger supports:
- "Show me all heritage check pieces from AW26" — a designer query
- "How many romantic feminine pieces do we have vs animal elevated?" — a director query
- "Find me a sister piece to this leopard blouse" — a buyer query

Without `design_dna`, the library is just a list of attributed garments. With it, the library has editorial intelligence.

---

### `occasion_signal`

**Values:** `casual | smart_casual | semi_formal | formal | occasion_evening`

**Why it matters:** Buyer-assigned. Cannot be determined from AI with certainty — a satin blouse could be smart_casual in one market and formal in another. Inferred from fabric + embellishment but requires human confirmation.

---

### `review_status`

**Values:** `ai_tagged_auto | pending_human_review | human_verified | human_corrected`

**Why it matters:** Tracks the provenance of every tag decision. Ensures AI tags below the confidence threshold are never shown as authoritative. Essential for an enterprise system used in buying decisions.

---

## Confidence Scoring Rules

| Score | Label | Action |
|-------|-------|--------|
| ≥ 0.85 | HIGH | Auto-saved — shown in library immediately |
| 0.65 – 0.84 | MEDIUM | Queued for human review — visible but flagged |
| < 0.65 | LOW | Blocked from library — must be corrected before appearing |

These thresholds are configurable in `backend/config.py` (`confidence_auto_save_threshold`, `confidence_review_threshold`).

---

*Taxonomy authored: April 2026*
*Based on: SAPL AW'26 TRANS Womenswear Range — 35 garments*
