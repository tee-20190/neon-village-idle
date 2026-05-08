# Atlas Evidence Ledger — Atlas/Dock Update Surface — Claude.ai Artifact Brief

**Target:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt.
**Output:** one self-contained HTML file with inline CSS and inline SVG. No external dependencies. Live previewable in the artifact pane.
**Drop-in target:** codex composites this panel as the FACING PAGE of the existing Atlas world map. The two surfaces (Atlas map at `atlas_map_v1_raw.html` / Evidence Ledger at this file) read together as a single 2-page journal spread bound at the center. Codex slots it into the Atlas/Dock UI hierarchy per slice 0.22 (`docs/PHASE_1_PLAN.md` §"0.22 Atlas Evidence + Postcards"). The Atlas itself is unchanged; this surface ADDS to it. Both surfaces share the same paper-backing palette + Caveat / Fraunces / Inter type stack.
**Save Claude.ai's HTML output to:** `visuals/generated/claude-ai/atlas_evidence_ledger_v1_raw.html`
**Post-receipt eval:** apply the 16-point self-rubric in §9; then run the project-wide visual evaluation pattern documented in `reference_claude_ai_design_tier`. Target ≥14/16 to ship. Below 14: redo before delivery.
**Provenance:** week-3 flagship in the hybrid roadmap asset queue (`docs/HYBRID_ROADMAP_2026_05_07.md` §"What ships next from this lock" #3). Authored 2026-05-08. Follows Dispatch Locker (week 1, 15/16) + Companion Habitat (week 2, 16/16). Followed in week 4 by Unified Reveal/Frame Styleboard, week 5 by Sister-Chain Anchor Scenelet.
**Lessons applied from prior shots:** alternate-state markup variants (empty / undiscovered / locked / forward-compat) ship inline as visible examples with HTML-comment markup contracts above first instances. The Companion Habitat 16/16 confirmed this is load-bearing.
**Design-adjacency lock:** this panel MUST visually adjoin the Atlas world map at `atlas_map_v1_raw.html` — same `--paper` palette additions, same Caveat / Fraunces / Inter Google Fonts, same paper-grain + fold-crease + deckle treatment. The two papers come from the same notebook.

---

## Paste this into Claude.ai (verbatim, top to bottom)

```
You are designing the ATLAS EVIDENCE LEDGER for NEON VILLAGE, a cozy expedition-idle game shipping to Steam Early Access mid-2027. The Evidence Ledger is the FACING PAGE of the village's hand-drawn world atlas — the right page of an open notebook spread, where the cartographer pastes in postcards from beyond the rainline, logs evidence the crews bring back, and keeps a small checklist of what is and isn't yet known about the world past the boundary. The atlas itself (the left page) already exists as a separately-shipped flagship surface. Your job is the second page. Together they form a single 2-page journal spread.

The fiction: Rainline Commons is a hillside village patched together from repurposed corporate infrastructure. Crews dispatch from the village beyond the rainline (the boundary that wraps the map's edge) and return with rare items, painted postcards, salvaged notes, weather observations, and occasionally a recognition line from the village's sister who senses things from the dock. The ledger is where all of this gets stuck down with paper tape and noted in mixed cursive + serif italic by whoever's keeping the notebook that week. It lives on the Dock alongside the atlas map. It is NOT a quest log. It is NOT a percentage tracker. It is NOT a "100% completion" panel. It is a journal page with stuck-in postcards, ruled lines of evidence, a small checklist of investigation areas, and a forward-compat space for the sister's recognition line. Reference adjacencies: Disco Elysium annotated cartography (paper history, hand-lettered ambiguity) × Citizen Sleeper journal (terse evidence rows, mixed type) × actual physical scrapbook practice (postcards stuck on a clothesline of paper tape, tickets glued in askew, marginal notes in cursive). NOT MMO-style "World Map: 67% explored." NOT a checklist UI. NOT a progress bar.

The Atlas world map (left page, already shipped) defines the visual language: cream paper backing (`--paper` #d8c8a4 / `--paper-warm` #e0d2ad / `--paper-cool` #cfc09c), deckle edge on one side, fold creases at thirds + center vertical, two water-stain radial gradients, repeating paper-grain texture, paper tape repair on a corner, hand-lettered Caveat cursive for cartographic asides, Fraunces serif italic for diegetic place-names, Inter for any UI chrome. THIS PAGE INHERITS ALL OF THAT. Same paper, same type stack, same fold conventions, same hand. The two surfaces look like they came out of the same notebook because they did.

This is a one-shot brief: produce one self-contained HTML artifact with inline CSS and inline SVG. No alternates. Land it.

==========================================
1. WHAT THIS PAGE IS (one paragraph)
==========================================

A 16:9 cream-paper journal page (1280×720 reference, deckle edge on the LEFT this time so the spread reads as left-page-Atlas / right-page-Ledger bound at the center vertical fold), with FOUR diegetic regions stacked vertically. Top: a horizontal POSTCARD LINE — a length of paper tape stretched across the page with 6 postcard slots clipped to it, the leftmost 3 occupied by painted-postcard placeholders + a 2-line label (destination name + cursive "discovered" annotation), the rightmost 3 unoccupied (paper-tape clip + a faint "—— ——" placeholder bracket where a postcard will go). Middle: an EVIDENCE LEDGER — 8 ruled lines of journal entries, each line a single row with a tiny diegetic glyph (drop / route / condition / weather), a hand-lettered description, a route or origin tag, and a small date-bracket. Bottom-left: a KNOWN-WORLD CHECKLIST — 5 short hand-lettered rows ("the rainline", "the flooded coast", "the lagoon cradle", "the glasswake spire", "the greenline") each with a small ink-checkbox in three states (unknown empty / partial half-shaded / known fully-shaded with a Caveat tick), conveying the player's investigation depth without using a percentage anywhere. Bottom-right: a SISTER-LINE CALLOUT BOX — a small wax-stamped paper-tape annotation reserved for the village sister's recognition line, with a single hand-lettered placeholder line in amber chalk style ("she said you'd find it" — slice 0.23 will bind real lines). The page reads as a working journal mid-use. Things are stuck on it. Notes are pinned to it. The cartographer is keeping notes. The world is bigger than the village, and this is the proof.

This is a paper-document UI surface, not a backdrop. Codex will bind every postcard slot, ledger row, checklist item, and sister callout to live state. Your job is the chrome — every region populated with PLACEHOLDER content (postcards, hand-lettered rows, partial-checkbox states) that codex will swap for real per-evidence renders. The structure must be data-bindable; the chrome must be ship-grade. Empty-postcard-slot, empty-ledger-row, partial-checkbox, and forward-compat-sister-line variants ship as visible examples per §4 / §5 — the alternate-state contract pattern that delivered 16/16 on the Companion Habitat shot.

==========================================
2. LOCKED PALETTE (do not introduce new hues)
==========================================

These hex codes are committed in src/index.css and every shipped asset. Use these only. Tone with opacity, never with new hues. Define them on :root as CSS custom properties matching these exact names. NOTE: this surface adds the `--paper-*` family already established on the Atlas world map (`atlas_map_v1_raw.html`) — match those tokens verbatim:

  --ink            #080a12   deepest ink line, marginal note ink, deepest stroke
  --ink-soft       #10131f   mid-shadow, secondary ink
  --mint           #84f7d5   accent — wax-seal lit edge, "known" checkbox tick stroke, hairline rule glow on completed rows
  --sky            #79d9ff   FORBIDDEN on this page (paper documents do not use the wet-asphalt cool — kept off paper surfaces)
  --coral          #ff8c8c   FORBIDDEN on this page (active-state warning hue, never appears on the ledger)
  --amber          #ffca7a   THE ONE WARMTH on this paper — every wax-seal body, every "completed" annotation, every ink amber-pinpoint highlight, the sister-line chalk text color
  --violet         #9aa2ff   distant signal-pylon tint hint on the Tier-3-related checklist row only — atmospheric, not chrome
  --text           #ecfff8   N/A on this page (text on paper uses ink colors, not screen text)
  --text-mute      rgba(236,255,248,0.68)   N/A on this page (paper has no muted-screen-text)
  --paper          #d8c8a4   primary paper backing — the page itself
  --paper-warm     #e0d2ad   warm paper highlight, slight inset glow
  --paper-cool     #cfc09c   cool paper edge, slight inset shadow
  --paper-stain    rgba(216,200,164,0.65)   water-stain radial fill
  --paper-shadow   rgba(8,10,18,0.35)       paper drop-shadow + crease shadow ink
  --line           rgba(132, 247, 213, 0.22)
  --line-strong    rgba(132, 247, 213, 0.52)
  --paper-ink      rgba(8, 10, 18, 0.78)    primary ink color FOR PAPER (ink on paper reads warmer than ink on screen — use this for hand-lettered text on the page rather than --ink directly)
  --paper-ink-mute rgba(8, 10, 18, 0.52)    secondary paper ink for marginal notes / dates / "discovered:" annotations
  --paper-tape     rgba(216, 200, 164, 0.78) hand-torn paper tape color (slightly darker than paper backing so it reads as overlaid)

LIGHT recipe on the paper:
  Key:    diffuse from above — paper backing's own warm paper-highlight gradient. NOT a lantern + window light recipe (this is a paper page, not a room). Two water-stain radial gradients (warm) + paper-grain repeating texture + fold creases at thirds + center-vertical-fold-crease.
  Rim:    paper-cool tint near the deckle edge.
  Bounce: amber wax-seal warmth on completed checklist row + sister-line callout box.
  No coral. No sky. No white surfaces. No screen-glow effects.

NEGATIVE LIST (hard rejects):
  No pure white surfaces — paper highlights stay paper-warm (#e0d2ad), never #ffffff.
  No screen-glow effects, no neon-rim, no "active state" cyan.
  No saturated red, no hot pink, no gold, no neon-magenta or neon-purple.
  No skeumorphic chrome (no "metallic frames" / "polished chrome borders" / "glossy buttons"). The page is paper.
  No casino tropes: no "DISCOVERED!" / "EVIDENCE FOUND!" / "100% COMPLETE!" copy, no foil burst, no progress-percentage readout, no "completion bar."
  No quest-log JRPG language: no "OBJECTIVE: investigate the lagoon", no quest icons, no "REWARD: …".
  No characters, no faces, no people, no NPC portraits.
  No emoji, no icon fonts, no bitmap textures except where the brief explicitly calls for `<img>` thumbnails of postcards (postcards reference existing painted thumbnail assets via <img src> — see §5; everything else is hand-built SVG + CSS).
  No particle systems, no sparkles, no lens flares.
  No painterly brushwork beyond what the postcard <img> thumbnails carry — every other mark on the page is hand-built SVG (path, stroke, line) or CSS gradient.

==========================================
3. TONE ANCHORS
==========================================

YES:
  Cream paper. Deckle edge. Two water-stain bloom rings. Fold creases at horizontal thirds and one center-vertical fold. Paper-grain texture (subtle). Hand-torn paper tape stretched horizontally for the postcard line. Painted postcards clipped to the tape with small angled rotations, each annotated with cursive "discovered: salt path" or similar. Hand-ruled ledger lines (graphite hairlines, slightly imperfect, drawn left-to-right by hand). Caveat cursive for marginal notes + dates + "discovered" annotations. Fraunces serif italic for diegetic destination names + ledger entry descriptions. Inter for any UI chrome (capacity readouts only — minimal). A small ink-and-amber wax seal on the sister-line callout box. Empty-postcard-slot bracket marks "—— ——" where a future postcard will go. Three states of investigation checkbox: unchecked (empty square outline), partial (square half-shaded with a single graphite slash), known (fully shaded with a Caveat tick). The cartographer is competent but informal. Notes are added when remembered. Some entries are dated, some aren't.

NO:
  MMO world-map percentage. JRPG quest log. Pokédex completion sheet. Achievement-tracker chrome. Loot-grind inventory grid. Tabbed interface ("EVIDENCE / POSTCARDS / WORLD" buttons). Progress bars. Spreadsheet rows with column headers in caps. Anything that says "67% explored." Anything that says "tap to claim." Anything that frames investigation as gamified completion vs lived journal.

The world: corporations failed. Their infrastructure got repurposed. The crews dispatch beyond the rainline and bring back what they find. The cartographer keeps notes. Some pages are sticky with old water. The mood is COZY-CURIOUS, not grim, not gleeful. Evidence accumulates because the world keeps being.

==========================================
4. COMPOSITION BRIEF (material-vocabulary granularity)
==========================================

The legibility unit IS the rule. The page reads in 4 regions, top to bottom, all sitting on the same paper backing. Every region must include the alternate-state visual variants specified inline below — the lesson from prior shots is that alternate states deferred to codex create wire-up gaps; the rubric §9 technical pass criterion explicitly checks for shipped variants.

  REGION A — POSTCARD LINE (top ~30% of page height):
    A length of hand-torn paper tape stretched horizontally across the page near the top, ~88% of page width, anchored slightly off-horizontal (paper tape is never pixel-perfect — slight 1-2 degree slope across the page). 6 postcard slots clipped to the tape, evenly spaced with ~4-6% gaps between them. Each slot is a hand-built SVG + CSS composition:
      - SLOT FRAME: a small rectangular postcard footprint (~14% of page width × ~22% of page height), tinted --paper-warm with a 1px --paper-cool border, slight rotation per slot (each slot rotates between -3deg and +3deg, randomized per slot via inline `style="--rot: -1.4deg"` or similar — the tape is a clothesline, the postcards hang slightly askew).
      - TAPE CLIP: a small ~14×8px hand-torn paper-tape rectangle at the top-center of the slot, --paper-tape fill with subtle 1px --paper-shadow inset, attaching the postcard to the tape line above. The tape clip's edges are slightly irregular (use a hand-drawn SVG <path> with 2-3 micro-jaggies, not a clean rect).
      - DISCOVERED VARIANT (slots 1, 2, 3): inside the slot frame, render a placeholder painted-postcard thumbnail. For the artifact ship: use a CSS-built painterly placeholder — a ~80% width × ~60% height painted-style rectangle with a 3-color radial gradient evoking the destination's mood (slot 1: ink + mint + amber → "Salt Path" coastal tideline feel; slot 2: ink + violet + paper-warm → "Server Farm Dome" distant-monolith feel; slot 3: ink + mint dense + amber sparse → "Canal Relay Rooftops" wet-rooftop feel). Below the painted area: a Fraunces serif italic destination name in --paper-ink ("Salt Path" / "Server Farm Dome" / "Canal Relay Rooftops"), and a Caveat cursive sub-line in --paper-ink-mute ("discovered: east run" / "discovered: salt path" / "discovered: lantern lift"). Codex will swap the placeholder painted area for the real <img src="visuals/generated/atlas/destination_postcard_*.jpg"> thumbnail at wire-up time — the artifact ships the painterly-rectangle placeholder and codex inherits the slot chrome.
      - LOCKED-FUTURE VARIANT (slot 4 — the Greenline postcard, already shipped on the Atlas Tier 1 inset and referenced here for cross-page continuity): inside the slot frame, render a slightly faded painterly placeholder area with a small amber wax seal stamped on the corner ("G" letter in serif italic, --amber fill, --ink stroke). Destination name "The Greenline" in Fraunces serif italic, sub-line "coming soon —" in Caveat cursive --paper-ink-mute. The locked variant signals this slot is reserved for a future-EA destination, not "yet to discover" — a different state from the empty slots in 5 and 6.
      - UNDISCOVERED-EMPTY VARIANT (slots 5 and 6): inside the slot frame, render NO painted area. Instead show a faint hand-drawn bracket placeholder "—— ——" centered in the slot in --paper-ink-mute Caveat cursive 14px, plus a single Caveat cursive question annotation below the bracket like "?" at 18px --paper-ink-mute. The tape clip is still present (the slot waits, taped). The slot frame border is a faintly-dashed --paper-cool 1px stroke (vs solid for occupied slots) — the slot is reserved but empty. HTML comment above the first undiscovered-empty slot says: <!-- empty-postcard-slot variant — codex renders this state when state.worldEvidence.postcards[index] === null. Reused chrome: same slot frame, same tape clip; removed: painted area, destination name, "discovered" sub-line; replaced: solid border → dashed border; added: bracket placeholder + question annotation. -->
    The TAPE LINE itself: a single hand-torn paper-tape strip running across the page above all six slots, ~94% of page width, tinted --paper-tape with subtle 1px --paper-shadow. The tape's edges are micro-jagged (SVG path with 6-8 small irregular notches per long edge). The tape rotates ~1.5 degrees off horizontal so the whole line reads "stuck up by a person, not laser-aligned."

  REGION B — EVIDENCE LEDGER (middle ~36% of page height):
    Eight hand-ruled ledger rows stacked vertically, each row spanning ~88% of page width, 4-5% margin from page edges. Each ledger line is a thin --paper-ink-mute hairline (0.5-0.7px stroke, slightly wavy — drawn by hand, not by ruler — vary the path's y-coordinate by ±0.5px along its length). Rows are separated by ~6-8px of vertical space (the gap between ruled lines).
      - Each row contains 4 elements left-to-right: glyph, description, origin tag, date.
        * GLYPH (leftmost ~6%): a small ~14×14px hand-built SVG silhouette indicating the evidence type. Six distinct glyph families: drop-icon (small lens/tool/charm silhouette per slice 0.14 vocabulary), route-pin (mint pin-drop), weather (small cloud + diagonal line for rain), condition (small zigzag wave), companion-paw (small 3-toe footprint — for companion-derived evidence), salvage-note (small folded-paper SVG).
        * DESCRIPTION (~62%): a hand-lettered Fraunces serif italic line in --paper-ink, ~14px, capturing the evidence diegetically. Examples for the artifact's 8 placeholder rows:
            ROW 1: a glowing seam in the canal wall — could be wiring, could be moss
            ROW 2: salt crust on every door handle past mile 4
            ROW 3: a tin sparrow followed the crew most of the way home
            ROW 4: the rainline thinned an hour earlier than the chart
            ROW 5: a postcard left at the dock, no return address
            ROW 6: signal pylon hum changed pitch at dusk
            ROW 7: brass glass found near the relay rooftop — set marker
            ROW 8: tide turned higher than the chart by a finger's width
        * ORIGIN TAG (~22%): a small Caveat cursive marginal note in --paper-ink-mute, 12px, e.g. "salt path · early run" / "east run" / "lantern lift · 3rd return" / "[no route]" / "drop: Brass Glass" / "companion: Tin Sparrow". Right-aligned within the column.
        * DATE (~10%): a hand-lettered Caveat cursive date in --paper-ink-mute 11px, right-aligned at the row's right edge. Examples: "5/2" / "5/3" / "5/3" / "5/4" / "—" / "5/5" / "5/5" / "5/6". One row (row 5) ships with a "—" date placeholder demonstrating the no-date variant.
      - The eight rows ship with these specific placeholder content values; codex will iterate at runtime.
      - EMPTY-LEDGER-ROW VARIANT: ship row 8 (or one of the 8 rows) as the empty-ledger-row variant — render the ruled hairline at full opacity (the line exists), but with NO glyph, NO description, NO origin tag, NO date. The line just sits there, ready to receive a future entry. HTML comment above this row says: <!-- empty-ledger-row variant — codex renders this when iterating evidence beyond state.worldEvidence.entries.length. Reused chrome: same ruled hairline; removed: all four content elements. The line is structural; the content is conditional. -->
      - Above Region B aligned right: a small Inter 11px small-caps capacity-readout in --paper-ink-mute "7 entries — last updated 5/6" — note: NO percentage, NO "of N total." The number 7 reflects how many rows are populated (rows 1-7 occupied + row 8 empty in the artifact ship).
      - LEFT MARGIN MARK: a small vertical Caveat cursive marginal note in --paper-ink-mute running down the left margin of Region B, rotated -90deg, "evidence" — 12px, decorative section header, hand-lettered.

  REGION C — KNOWN-WORLD CHECKLIST (bottom-left ~28% of remaining page height, ~46% of page width):
    Five short ledger rows in a smaller paper-block, each row a "what we know about beyond" entry. Region C sits on the LEFT of the lower portion of the page, opposite Region D (sister callout) on the right.
      - Each row contains 2 elements: ink-checkbox + label.
        * INK-CHECKBOX (leftmost ~10%): a small ~14×14px hand-drawn SVG square checkbox. Three states:
            UNKNOWN: empty square — 0.6px --paper-ink-mute stroke, no fill.
            PARTIAL: square half-shaded — same stroke + a single graphite-fill slash from upper-left to lower-right, --paper-ink at 22% opacity, conveying "we know a little."
            KNOWN: square fully shaded — same stroke + interior fill at --paper-ink 38% opacity + a small Caveat cursive tick mark crossing the square in --mint at --line-strong opacity, conveying "we know this."
        * LABEL (~88%): a hand-lettered Fraunces serif italic label in --paper-ink, ~14px. Five rows ship with these labels and states:
            ROW 1: "the rainline" — KNOWN (the boundary the player crosses every dispatch)
            ROW 2: "the flooded coast" — PARTIAL (heard about, partly mapped)
            ROW 3: "the lagoon cradle" — UNKNOWN (mentioned in evidence but not investigated)
            ROW 4: "the glasswake spire" — UNKNOWN (visible from far horizon, untouched)
            ROW 5: "the greenline" — locked-future variant: square fully shaded with an amber wax-seal "G" stamped over it (smaller version of the postcard wax seal in Region A slot 4); label in Fraunces serif italic. The greenline is reserved-future, not unknown.
      - HTML comment above the partial-shaded row says: <!-- partial-checkbox variant — codex renders this when state.worldEvidence.investigationDepth[area] is between 0 and 1 (exclusive). Reused chrome: same square stroke; added: half-shade + diagonal slash. The state encodes "some evidence, not enough." -->
      - HTML comment above the locked-future row says: <!-- locked-future-checkbox variant — codex renders this for areas reserved for post-EA reveal (Greenline). Reused chrome: square stroke; added: full shade + amber wax-seal "G" stamp. NOT the same as KNOWN — the seal communicates "reserved, not investigated." -->
      - Above Region C: a small Caveat cursive section header in --paper-ink, 14px, "what we know" — no caps, hand-lettered.

  REGION D — SISTER-LINE CALLOUT BOX (bottom-right ~28% of remaining page height, ~46% of page width):
    A small paper-tape framed callout block opposite the checklist. Inside the frame: a single hand-lettered Caveat cursive line in --amber chalk-style at 78% opacity, 18px, italicized: "she said you'd find it." The callout is sealed shut at upper-right with a small amber wax seal — circle + 5-point star inside, --amber fill at 95% — implying this is "left on the page" not "an active update." Outside the frame, on the upper-left corner: a small Caveat cursive marginal "from the dock — " in --paper-ink-mute 11px, attributing the line to the village sister.
    HTML comment above the sister-line markup says: <!-- forward-compat sister-recognition variant — slice 0.23 will bind state.sisterScenesSeen and rotate the line through a small library of recognition phrases keyed off route discovery and Watershed completion. For v1, the artifact ships ONE placeholder line + the wax-seal chrome. The callout box stays present even when no sister line is active — codex passes a fallback ("—" or no line) and the box renders as a sealed-empty variant. The wax seal reads "reserved" in fallback. -->
    SEALED-EMPTY VARIANT: ship a SECONDARY tiny annotation below the callout box (~6px below) showing a single faint paper-tape strip with no amber chalk text inside, just the wax seal — explicitly a "sealed-empty" demonstration so codex sees the fallback chrome.
    Above Region D: a small Caveat cursive section header in --paper-ink, 14px, "from the dock" — no caps, hand-lettered.

The PAGE FRAME itself: cream paper backing with all the established Atlas conventions:
  - Deckle edge clip-path on the LEFT side of the page (mirror of the Atlas's right-side deckle, since the two pages are spread-bound at the center).
  - Paper-grain repeating-linear-gradient (~91deg + ~2deg, very low alpha) over the whole page for texture.
  - Two water-stain radial gradients — one in the upper-right at ~92% / 22%, one in the lower-left at ~8% / 88%, both --paper-stain at 0.45 / 0.4 alpha.
  - Fold creases: horizontal at 33% and 66%, vertical at 0% (the spine of the spread, where this page meets the Atlas), each a thin shadow + highlight strip (--paper-shadow 0.16-0.18 / paper-warm 0.10-0.12 highlight).
  - Paper-tape repair on a small corner (lower-right) — a small 28×16px hand-torn paper-tape strip slightly rotated, conveying that this notebook has been used.
  - Inset shadow on the page edges (--paper-shadow at 0.25-0.40) suggesting depth — the page sits inside a journal cover.

Mark-making rules: every chrome element is a CLEAN SVG path or a hand-built CSS gradient. Hand-drawn elements (ledger rules, checkbox slashes, tape clips, seal glyphs) carry slight irregularity per the spec to read as drawn-by-hand. NO photographic textures. NO emoji. NO bitmap images except where postcards reference the existing painted thumbnails in slots 1-4 — codex wires those `<img>` tags at slice 0.22 time, the artifact ships the CSS-painterly placeholder.

==========================================
5. LAYOUT (precise zones + data-region anchors)
==========================================

Page aspect: 16:9, designed against a 1280×720 reference resolution. The page renders alongside the Atlas world map (also 16:9, also 1280×720) as a 2-page journal spread. Codex composites them in a parent .journal-spread container at slice 0.22 wire-up; the artifact ships only this single page (the Atlas is unchanged).

Container behavior:
  body { margin: 0; padding: 12px; background: #05060c; display: grid; place-items: center; min-height: 100vh; }
  .ledger-page { position: relative; width: min(100vw, 1280px); aspect-ratio: 1280/720; background: #05060c; border-radius: 4px; overflow: hidden; isolation: isolate; }

Vertical region anchors (% of page height, top to bottom, all coordinates measured INSIDE the deckled paper-backing area, which is inset 28px from the .ledger-page edges):
  A — Postcard line:                 ~3% → ~33%
  B — Evidence ledger:               ~35% → ~71%
  C — Known-world checklist:         ~73% → ~98% (left ~46% of width)
  D — Sister-line callout box:       ~73% → ~98% (right ~46% of width)

Horizontal column split for Regions C + D:
  C: left 4% to 50% of paper-backing width (with internal ~6% padding)
  D: right 50% to 96% of paper-backing width (with internal ~6% padding)

Each region MUST be present in the DOM as `<section data-region="<name>">…</section>` so codex can introspect and translate to React. Region names:

  data-region="root"                       → outer .ledger-page
  data-region="paper-backing"              → cream paper backing (with deckle, fold creases, water stains, paper-grain)
  data-region="page-frame-decoration"      → paper-tape repair corner + inset shadows (decorative chrome)
  data-region="postcard-line"              → Region A wrapper
  data-region="postcard-tape"              → the horizontal paper-tape strip
  data-region="postcard-slot"              → each slot (6 instances), each with data-slot-index="0|...|5", data-state="discovered|locked-future|empty"
  data-region="evidence-ledger"            → Region B wrapper
  data-region="ledger-row"                 → each row (8 instances), each with data-row-index="0|...|7", data-state="filled|empty"
  data-region="ledger-capacity"            → "7 entries — last updated 5/6" Inter readout
  data-region="checklist"                  → Region C wrapper
  data-region="checklist-row"              → each row (5 instances), each with data-area-id="rainline|coast|cradle|spire|greenline", data-state="known|partial|unknown|locked-future"
  data-region="sister-callout"             → Region D wrapper
  data-region="sister-line"                → the active hand-lettered amber line
  data-region="sister-callout-empty"       → the sealed-empty variant demonstration below the callout box

Anchor verification rectangles: codex will programmatically read each region's bbox to confirm structural integrity. All regions inspectable via `document.querySelector('[data-region="…"]').getBoundingClientRect()`.

Rules:
  - Region A ships 6 postcard slots indexed 0..5: slots 0/1/2 ship with `data-state="discovered"` + the 3 painterly placeholders (Salt Path / Server Farm Dome / Canal Relay Rooftops); slot 3 ships with `data-state="locked-future"` (Greenline + amber wax seal); slots 4/5 ship with `data-state="empty"` per the empty variant contract.
  - Region B ships 8 ledger rows indexed 0..7: rows 0-6 ship with `data-state="filled"` and the placeholder evidence text; row 7 ships with `data-state="empty"` per the empty variant contract.
  - Region C ships 5 checklist rows: rainline=known, coast=partial, cradle=unknown, spire=unknown, greenline=locked-future. Each row tagged with `data-area-id` + `data-state`.
  - Region D ships ONE active sister-line + a SECONDARY sealed-empty variant demonstration below.

Mobile / narrow viewport: at viewport width < 720px, the page collapses gracefully:
  - Postcard line wraps to 2 rows of 3 slots each (rotation reduced to ±1deg to keep wraps clean).
  - Evidence ledger reduces to 6 visible rows (hide rows 6-7 via `display: none` under the breakpoint, retain DOM data-region for codex).
  - Region C and Region D stack vertically (C above D, full width each) instead of side-by-side.
  - Caveat / Fraunces font sizes shrink ~10% to maintain legibility.

==========================================
6. AMBIENT MOTION (subtle, looped, atmosphere-grade)
==========================================

Motion reads as paper-handling, never attention-grab. ALL animations must be gated by:
  @media (prefers-reduced-motion: reduce) { ...all animations: none; ...all transforms: none; }

Three motion systems — no more — and ALL slow / paper-feel, never UI-feel:

  A) PAGE-FADE-IN ON LOAD (matches the Atlas's `paperFade 0.6s ease-out both` convention):
     The whole `.ledger-page` fades in over 0.6s ease-out on first render. Reduced-motion fallback: page renders at full opacity instantly.

  B) WAX-SEAL AMBER PULSE on completed/sealed elements (4 wax seals total — Region A slot 3 Greenline, Region C row 5 Greenline-locked-future, Region D active-sister-line, Region D sealed-empty variant):
     Each wax seal pulses warm amber ±6% bloom intensity over a 6s ease-in-out infinite cycle, staggered (each seal has its own random animation-delay 0-3s). Reduced-motion fallback: seals stay at fixed mid-bloom.

  C) POSTCARD CORNER LIFT ON HOVER (CSS-only, :hover):
     Each postcard slot's `transform` shifts from its base rotation by adding `translateY(-2px) rotate(<base + 0.5deg>)` over 200ms ease-out — the postcard "lifts" slightly when the cursor approaches, like a finger picking up the corner. Reduced-motion fallback: hover state shows only border-color shift (--paper-cool → --line-strong), no transform.

NO bouncing icons. NO fast pulses. NO color cycling. NO particle systems. NO scroll-triggered effects. NO mouse-follow effects. NO casino reveal flourishes. NO confetti. NO discovery-trigger flash. NO page-turn animation (that's a Phaser/codex concern, not a panel concern). NO ambient ambient noise (this page is silent).

If you find yourself wanting to add a fourth motion system — STOP. Three is the cap, and one of them is just the load-fade.

==========================================
7. TECHNICAL CONTRACT
==========================================

Output ONE self-contained HTML file. Structure:

  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Atlas Evidence Ledger</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
      :root {
        --ink: #080a12;
        --ink-soft: #10131f;
        --mint: #84f7d5;
        --sky: #79d9ff;
        --coral: #ff8c8c;
        --amber: #ffca7a;
        --violet: #9aa2ff;
        --text: #ecfff8;
        --text-mute: rgba(236, 255, 248, 0.68);
        --paper: #d8c8a4;
        --paper-warm: #e0d2ad;
        --paper-cool: #cfc09c;
        --paper-stain: rgba(216, 200, 164, 0.65);
        --paper-shadow: rgba(8, 10, 18, 0.35);
        --paper-ink: rgba(8, 10, 18, 0.78);
        --paper-ink-mute: rgba(8, 10, 18, 0.52);
        --paper-tape: rgba(216, 200, 164, 0.78);
        --line: rgba(132, 247, 213, 0.22);
        --line-strong: rgba(132, 247, 213, 0.52);
      }
      /* ...all other CSS inline, no Tailwind, no shadcn, no framework... */
    </style>
  </head>
  <body>
    <main class="ledger-page" data-region="root" aria-label="Atlas Evidence Ledger">
      <section data-region="paper-backing" aria-hidden="true">
        <!-- deckle edge LEFT, paper-grain, fold creases, water stains -->
      </section>
      <section data-region="page-frame-decoration" aria-hidden="true">
        <!-- paper-tape repair corner + inset shadows -->
      </section>
      <section data-region="postcard-line" aria-label="Postcards from beyond the rainline">
        <div data-region="postcard-tape" aria-hidden="true"></div>
        <article data-region="postcard-slot" data-slot-index="0" data-state="discovered">…</article>
        <article data-region="postcard-slot" data-slot-index="1" data-state="discovered">…</article>
        <article data-region="postcard-slot" data-slot-index="2" data-state="discovered">…</article>
        <article data-region="postcard-slot" data-slot-index="3" data-state="locked-future">…</article>
        <!-- empty-postcard-slot variant — codex renders this state when state.worldEvidence.postcards[index] === null. Reused chrome: same slot frame, same tape clip; removed: painted area, destination name, "discovered" sub-line; replaced: solid border → dashed border; added: bracket placeholder + question annotation. -->
        <article data-region="postcard-slot" data-slot-index="4" data-state="empty">…</article>
        <article data-region="postcard-slot" data-slot-index="5" data-state="empty">…</article>
      </section>
      <section data-region="evidence-ledger" aria-label="Evidence brought back by expeditions">
        <header data-region="ledger-capacity">7 entries — last updated 5/6</header>
        <article data-region="ledger-row" data-row-index="0" data-state="filled">…</article>
        <!-- 8 rows total, indices 0..7; rows 0..6 filled, row 7 empty -->
        <!-- empty-ledger-row variant — codex renders this when iterating evidence beyond state.worldEvidence.entries.length. Reused chrome: same ruled hairline; removed: all four content elements. The line is structural; the content is conditional. -->
        <article data-region="ledger-row" data-row-index="7" data-state="empty">…</article>
      </section>
      <section data-region="checklist" aria-label="What we know about beyond the rainline">
        <article data-region="checklist-row" data-area-id="rainline" data-state="known">…</article>
        <!-- partial-checkbox variant — codex renders this when state.worldEvidence.investigationDepth[area] is between 0 and 1 (exclusive). Reused chrome: same square stroke; added: half-shade + diagonal slash. The state encodes "some evidence, not enough." -->
        <article data-region="checklist-row" data-area-id="coast" data-state="partial">…</article>
        <article data-region="checklist-row" data-area-id="cradle" data-state="unknown">…</article>
        <article data-region="checklist-row" data-area-id="spire" data-state="unknown">…</article>
        <!-- locked-future-checkbox variant — codex renders this for areas reserved for post-EA reveal (Greenline). Reused chrome: square stroke; added: full shade + amber wax-seal "G" stamp. NOT the same as KNOWN — the seal communicates "reserved, not investigated." -->
        <article data-region="checklist-row" data-area-id="greenline" data-state="locked-future">…</article>
      </section>
      <section data-region="sister-callout" aria-live="polite" aria-label="From the dock">
        <!-- forward-compat sister-recognition variant — slice 0.23 will bind state.sisterScenesSeen and rotate the line through a small library of recognition phrases keyed off route discovery and Watershed completion. For v1, the artifact ships ONE placeholder line + the wax-seal chrome. The callout box stays present even when no sister line is active — codex passes a fallback ("—" or no line) and the box renders as a sealed-empty variant. The wax seal reads "reserved" in fallback. -->
        <div data-region="sister-line">she said you'd find it.</div>
        <div data-region="sister-callout-empty">…</div>
      </section>
    </main>
  </body>
  </html>

Rules:
  - SINGLE self-contained file. Inline <style>. Inline <svg>. ONE permitted external request: Google Fonts (Caveat / Fraunces / Inter) per the Atlas's existing font stack — match those weights exactly. Zero other external requests in the network panel.
  - NO <img> tags pointing anywhere in the artifact (the painterly postcard thumbnails ship as CSS-painterly placeholders; codex wires real <img> at slice 0.22). NO bitmap textures, NO base64-embedded images, NO SVG <image href> references.
  - NO Tailwind. NO shadcn. NO frameworks. NO library imports beyond Google Fonts.
  - All colors as :root CSS custom properties matching the locked names above (including the `--paper-*` family). NO new hues, NO hex codes inline outside :root, NO rgb()/hsl() values outside :root EXCEPT short-form opacity overlays of palette tokens.
  - Every region present and named per §5. Every postcard slot has data-slot-index 0..5 + data-state. Every ledger row has data-row-index 0..7 + data-state. Every checklist row has data-area-id + data-state.
  - All four alternate-state variants (empty-postcard-slot, empty-ledger-row, partial-checkbox, locked-future-checkbox, forward-compat-sister-line) MUST be present as visible examples in the artifact, NOT documented as future codex tasks. The artifact ships all alternate states with HTML-comment markup contracts above their first instances per §4.
  - Page fills its container with `aspect-ratio: 1280/720`. Internally proportioned for 1280×720. Use % everywhere internally.
  - Accessibility:
      * `<main aria-label="Atlas Evidence Ledger">`.
      * Each postcard slot has aria-label: "Postcard: <destination>, <discovered/locked/empty>" — use the slot's data-state to construct.
      * Each ledger row aria-label: "Evidence: <description>" or "Empty ledger row".
      * Each checklist row aria-label: "<area name>: known / partial / unknown / reserved".
      * Sister callout uses aria-live="polite" so screen readers announce updates when codex binds new lines.
      * Visible focus ring on all interactive elements (postcard slots are interactive — they will open a postcard reveal panel at slice 0.22 wire-up): 2px --mint outline, offset 4px.
      * Color-contrast minimum 4.5:1 for primary text on paper. The paper-ink token (rgba(8,10,18,0.78)) on --paper passes contrast at body sizes; verify smaller text (Caveat 11px dates) sits at full opacity if necessary.
  - JavaScript: NONE. Pure CSS animations + hover effects. Random rotations per postcard / micro-jaggies on tape SVG paths embedded inline.

==========================================
8. ANTI-SCOPE — WHAT THIS PAGE IS NOT
==========================================

This is a journal page. Just a page in a notebook the cartographer keeps. Read this section three times.

  - Do NOT add casino flourishes. No "DISCOVERED!" / "EVIDENCE FOUND!" / "100% COMPLETE!" copy, no foil burst, no rate readouts, no "discovery-chance %" copy, no "next evidence in N" timers, no "lucky" anywhere.
  - Do NOT add a percentage. The known-world checklist communicates investigation depth via three checkbox states + label, not "67%". Codex will NOT pass a percentage and the artifact does not display one. Anywhere on the page.
  - Do NOT add a "CLAIM" / "OPEN POSTCARD" / "VIEW DETAILS" button. The postcards are stuck on the page. Codex will wire click handlers later (at slice 0.22) for opening a postcard reveal — the artifact ships only the visual.
  - Do NOT add a "FILTER" / "SORT" / "SEARCH" control bar.
  - Do NOT add tab buttons separating "EVIDENCE" / "POSTCARDS" / "WORLD". The four regions are stacked on a single page; that IS the structure.
  - Do NOT add a paginated ledger or "page 1 of N" controls. 8 rows fit on one page; mobile breakpoint hides rows 6-7 cleanly without pagination chrome.
  - Do NOT add a numeric "evidence count" beyond the small "7 entries" Inter readout in Region B. NO "out of 100 possible." NO "complete the ledger to unlock!"
  - Do NOT add particle systems, sparkles, lens flares, light shafts, god-rays, fireflies, or any "wow effect" decoration. The paper-document discipline IS the wow.
  - Do NOT include any text in any language other than English on this page (UI surfaces are exempt from the squiggle-only rule per `reference_gemini_label_quirk.md` — info surfaces / journals / panels can use real English).
  - Do NOT detail individual evidence glyphs beyond cozy outline + 1 amber pip if applicable. The legibility unit (glyph + description + tag + date) is the rule.
  - Do NOT use any color outside the locked --palette + --paper-* tokens. Tone with opacity. No new hues invented for "evidence rarity" or "discovery type."
  - Do NOT add a moon, stars, lantern, weather inside the page — this is a paper journal page, not a window into the world. The mood lives in the paper itself + the diegetic content of the cards / rows / checklist.
  - Do NOT use SCREEN-glow effects (--mint full bloom, --sky glow, --line-strong drop-shadow). Glow on paper surfaces is wrong; the paper absorbs light, doesn't emit it. Use --paper-ink colors with opacity for everything that isn't a wax seal or a "known" tick mark.
  - Do NOT animate anything outside the three systems in §6 (page-fade-in, wax-seal pulse, postcard hover-lift).
  - Do NOT add a top banner or header copy ("Atlas Evidence Ledger" / "Welcome to the Journal"). The page speaks through its diegetic objects + the small Caveat-cursive section headers ("evidence" / "what we know" / "from the dock").
  - Do NOT add any text that frames evidence as "your achievements" or "you found these!" — the journal records what the crews bring back, not what the player has personally collected.
  - Do NOT include music/audio elements — audio is a separate workstream.
  - Do NOT redesign the existing Atlas world map. The Atlas at `atlas_map_v1_raw.html` is unchanged. Your page is the FACING page only. Do not include any cartographic content (no compass, no scale bar, no map lines, no tier vignettes) — those live on the Atlas, not the Ledger.

If you find yourself wanting to add chrome, decoration, signage, "polish details," or cartographic elements — STOP. The journal-page discipline IS the brief.

==========================================
9. SELF-EVALUATION RUBRIC (apply before returning)
==========================================

Score yourself out of 16 before returning the artifact. If under 14, redo before delivering.

Composition (4):
  [ ] Four-region structure (postcard line / evidence ledger / checklist / sister callout) reads at a glance — eye lands on the postcard line first, scans down to the ledger, ends with the checklist + sister callout side-by-side at the bottom within 3 seconds
  [ ] The page reads as a JOURNAL PAGE first and a UI panel second — paper backing + deckle + folds + paper-tape repairs dominate the silhouette before any rectangular UI chrome
  [ ] Postcard line shows 6 slots evenly spaced with three discovered placeholders + one locked-future + two empty-state placeholders clearly readable as four distinct visual states
  [ ] Evidence ledger reads as 8 hand-ruled rows with consistent left-to-right structure (glyph / description / tag / date), and one empty-row variant clearly visible

Palette + atmosphere (4):
  [ ] No color outside :root palette tokens (including --paper-*) appears in computed styles
  [ ] No pure white anywhere — paper highlights stay --paper-warm, never #ffffff
  [ ] No screen-glow effects — drop-shadow + filter:blur appear only on the wax seals and page corners; everything else uses --paper-ink colors with opacity
  [ ] --amber appears ONLY on wax seals + sister-line text + locked-future "G" stamp; --mint appears ONLY on the "known" checkbox tick + hairline rule glow; --sky and --coral appear nowhere; --violet appears once at very low opacity in a checklist or postcard atmospheric hint

Identity (4):
  [ ] Journal-page read: paper backing + deckle edge + fold creases + water stains + paper-tape clips + hand-ruled lines + Caveat cursive + Fraunces serif italic + Inter UI chrome — reads as a notebook page mid-use, not a digital UI panel
  [ ] No casino chrome anywhere — no rates, no progress percentages, no "DISCOVERED!" copy, no completion bars, no JRPG quest log, no Pokédex completion grid
  [ ] Investigation depth represented as three checkbox states (unknown / partial / known) + one locked-future variant — no number, no progress bar, no percentage anywhere
  [ ] Sister callout box ships with both an active-line variant and a sealed-empty variant, demonstrating the forward-compat slice-0.23 binding contract

Technical (4):
  [ ] File is fully self-contained except for Google Fonts (Caveat / Fraunces / Inter) — devtools network panel shows only the Google Fonts requests, no other external requests
  [ ] All regions tagged with `data-region` attributes per §5; all 6 postcard slots have data-slot-index 0..5 + data-state; all 8 ledger rows have data-row-index 0..7 + data-state; all 5 checklist rows have data-area-id + data-state
  [ ] All FOUR alternate-state variants ship as visible examples with HTML-comment markup contracts above their first instances: empty-postcard-slot (slot 4), empty-ledger-row (row 7), partial-checkbox (coast row), locked-future-checkbox (greenline row); plus the forward-compat sister-line + sealed-empty sister variant in Region D
  [ ] `prefers-reduced-motion: reduce` correctly disables all three animation systems; HTML validates with no console errors; mobile breakpoint at < 720px collapses postcards to 2×3, ledger to 6 rows, checklist + sister stacked vertically per §5

==========================================
10. WHAT NOT TO DO
==========================================

  - Do not produce alternate variants or options. Land the single perfection version.
  - Do not default to Tailwind or shadcn even if asked elsewhere — inline CSS only, hand-written, no utility classes.
  - Do not invent lore beyond the placeholder strings specified in §4. Codex binds real strings at runtime; the artifact only needs ship-grade placeholders.
  - Do not add a top-of-file "Here's a stunning take on..." preamble or any commentary in the artifact response. Ship the artifact, nothing else.
  - Do not use emoji or icon fonts.
  - Do not use box-shadow stacks as a substitute for layered SVG composition. The tape clips, ledger rules, checkbox slashes, and wax seals are genuinely composed of stacked SVG paths and CSS gradients, not faked depth via shadow tricks.
  - Do not add a "view source," "here's how it works," or in-artifact comment block describing the design. Code comments are fine; visible meta-content is not.
  - Do not include music, audio, <video>, <audio>, <iframe>, or any embedded media element.
  - Do not add a "loading…" overlay, splash, or pre-render state.
  - Do not add hover effects beyond the postcard corner lift specified in §6. The ledger rows do not have hover effects; the checklist rows do not have hover effects; the sister callout does not have hover effects.
  - Do not add click handlers, drag-drop handlers, or any JavaScript interactivity. Codex will wire React handlers via the data-region attributes after handoff.
  - Do not add any text that frames the page as "your collection" or "your discoveries!" — the journal records what the crews bring back, not what the player has personally hunted.
  - Do not redesign the existing Atlas world map or include any cartographic content. The Atlas is unchanged; this is the FACING page.
  - Do not bind the deckle edge to the right side. The deckle is on the LEFT (this is a right-page in the spread; the Atlas owns the right deckle on the left page; together they meet at a clean center fold).

Now produce the artifact.
```

---

## Asset path notes (for codex follow-up after Claude.ai delivers)

- **Save the raw HTML output** to `visuals/generated/claude-ai/atlas_evidence_ledger_v1_raw.html`. Run the 16-point rubric pass before promoting.
- **Wire-in target**: codex translates the page into a React component at `src/ui/panels/AtlasEvidenceLedgerPanel.tsx`. The panel composites alongside the existing Atlas world map (already-shipped flagship) into a 2-page journal spread inside the existing Dock/Atlas surface, per slice 0.22.
- **State binding contract** (slice 0.22):
  - `data-region="postcard-slot"` × 6 binds to `state.worldEvidence.postcards[index]` → `getPostcardDefinition(defId)`. Discovered slots render `<img src={postcard.thumbnailUrl}>` in place of the painterly placeholder; locked-future slots render the placeholder + amber wax seal; empty slots render the bracket placeholder per the artifact's empty-state markup.
  - `data-region="ledger-row"` × 8 iterates `state.worldEvidence.entries.slice(0, 8)`. Each entry resolves to `{ glyphType, description, originTag, date }` per `EvidenceEntry` type. Empty rows render per the empty-state contract shipped in the artifact.
  - `data-region="checklist-row"` × 5 maps to fixed area IDs (rainline / coast / cradle / spire / greenline). State derives from `state.worldEvidence.investigationDepth[areaId]` ∈ [0, 1] for the first 4 areas; greenline is hard-coded `locked-future` until the EA→post-EA boundary moves.
  - `data-region="sister-line"` text from `getActiveSisterRecognitionLine(state)` per slice 0.23 — until 0.23 lands, the panel renders the artifact's placeholder line OR the sealed-empty variant if `state.sisterScenesSeen` is empty.
  - `data-region="ledger-capacity"` displays `${state.worldEvidence.entries.length} entries — last updated ${formatDate(state.worldEvidence.lastUpdated)}`.
- **Postcard thumbnail wiring**: the artifact ships CSS-painterly placeholders for slots 0/1/2 (Salt Path / Server Farm Dome / Canal Relay Rooftops) + slot 3 (Greenline). Codex rewrites these to `<img src>` tags using the existing `ATLAS_VISUAL_ASSET_MANIFEST` pattern from `src/village/visualAssetManifest.ts` once the Gemini-generated postcard thumbnails ship per the asset pipeline in `RAINLINE_HUB_C_MODEL_GAMEPLAN.md` lines 642-687. Slots 4/5 stay placeholder until those routes are discovered.
- **Forward-compat sister-line library**: slice 0.23 (Sister Recognition Chain) ships ~6-12 recognition lines keyed off route discovery, Watershed completion, drop-set completion, and codex-completion thresholds. The artifact's single placeholder ("she said you'd find it.") demonstrates the chrome; codex iterates the library at runtime.
- **Atlas/Ledger composition**: codex pairs the two artifacts in a parent `.journal-spread` container via slice 0.22. The Atlas's right deckle meets this Ledger's left deckle at a clean center fold; the `paperFade` 0.6s ease-out animation runs on both pages simultaneously. No additional layout work needed in the artifact — the Ledger ships standalone-renderable and the spread context is added at codex time.
- **Reduced-motion**: scene-level user setting mirrors by toggling a class on the panel root.
- **Anchor verification**: codex programmatically reads each `<section data-region="…">` bbox during slice 0.22 implementation and confirms structural integrity before promotion.
- **Mobile breakpoint**: artifact handles 720px collapse internally — no additional codex work.

## Why this prompt is shaped the way it is

- **Sections 2–3 (palette + tone)** paste the locked palette plus the `--paper-*` family already established by `atlas_map_v1_raw.html`. The two pages MUST share these tokens so codex composites them as one journal artifact. Precision-prompt rule: paste the locked preamble verbatim, never paraphrase.
- **Section 4 (composition)** is granular at material-vocabulary level per `feedback_prompt_precision.md` — every visible feature is named with concrete material vocabulary (paper tape, paper-cool border, hand-ruled hairline, ink-checkbox, wax seal, deckle edge). This is a paper-document surface, not an atmospheric backdrop, so amplitude callouts from `feedback_claude_ai_atmospheric_amplitude.md` are minimal — what matters is hand-drawn-feel mark-making (slight irregularity in tape edges, hairlines, checkbox slashes).
- **Section 5 (layout)** is precise so Claude.ai doesn't compose its own layout. Anchor-zone discipline (introspectable `data-region` rectangles + concrete %-coords) lifted directly from prior shots.
- **Section 6 (motion)** caps at three systems with explicit reduced-motion fallbacks. Two systems (page fade-in + wax-seal pulse) inherit from the Atlas convention; the third (hover lift) is genuinely new but kept paper-feel.
- **Section 8 (anti-scope)** is repeated 3× for the fiction-protective rules (no percentages, no quest-log JRPG language, no MMO completion chrome) per the lesson from prior shots. Claude.ai will be tempted to over-detail when the surface is recognized as "evidence/collection UI" because that genre's training data is heavy with achievement trackers, completion percentages, and quest logs. The journal-page discipline must be enforced at the prompt level.
- **Section 9 (rubric)** asks Claude.ai to self-score against the 16-point evaluation framework. The technical-pass criterion #3 explicitly checks for FOUR alternate-state variants shipped as visible examples — the lesson-applied pattern that delivered Companion Habitat 16/16. This is now a structural requirement, not a nice-to-have.
- **Design-adjacency lock**: this is the first hybrid-roadmap surface that explicitly inherits a prior Claude.ai artifact's chrome. The two pages must read as the same notebook. The §"Design-adjacency lock" header note + the §2 palette inclusion of `--paper-*` tokens + the §7 Google Fonts directive matching the Atlas's font stack all enforce this.
- **Empty / locked-future / partial / forward-compat variants are mandatory ship contracts**, not nice-to-haves. The lesson from `project_dispatch_locker_v1.md` and the confirmation from `project_companion_habitat_v1.md` established the pattern. Four alternate states ship inline (empty postcard slot, empty ledger row, partial checkbox, locked-future checkbox) plus the forward-compat sister callout chrome.
- **Diegetic English required** per `reference_gemini_label_quirk.md`. Journal pages are info surfaces — destination names, evidence descriptions, area labels, sister-line phrases, dates can all use real English. The squiggle-only rule applies to BACKGROUND signage in painted plates, not to UI/journal/panel surfaces.

**Return: one HTML file. Single attempt. Land it.**
