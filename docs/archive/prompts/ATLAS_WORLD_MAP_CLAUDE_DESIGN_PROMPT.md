# Atlas World Map — Claude.ai Artifact Brief

**Target:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt.
**Output:** one self-contained HTML file with inline CSS and inline SVG. No external dependencies. Live previewable in the artifact pane.
**Drop-in target:** codex translates `<section data-region="...">` regions to replace the visual layer of `src/ui/AtlasPanel.tsx`. Existing AtlasPanel state, props, and game-controller wiring stay; only the rendered DOM changes.

**Context for Claude.ai (NOT for inclusion in artifact):** This replaces the current AtlasPanel's boxed two-section layout (`src/ui/AtlasPanel.tsx` Tier 0 + Tier 1 cards) with a hand-drawn diegetic world map visualization. The painted Greenline postcard at `visuals/generated/atlas/tier_1_greenline_postcard.jpg` already exists and gets framed inside the map as a postcard inset. Tiers 2 and 3 are post-EA and must be hinted as fog-shrouded margins, never promised as playable content.

---

## Paste this into Claude.ai (verbatim, top to bottom)

```
You are designing the in-game world atlas for NEON VILLAGE, a cozy expedition-idle shipping to Steam Early Access mid-2027. This atlas is a DIEGETIC OBJECT — a hand-drawn weatherproof world map the player's character owns, viewed when they open the in-hub atlas. It is the player's portfolio of where they have been and the long-arc tease of where the world keeps going.

This is a one-shot brief: produce one self-contained HTML artifact with inline CSS and inline SVG. The result must be Steam-screenshot-grade — the kind of map players photograph and share. It must carry the entire game's worldbuilding promise in a single visual.

==========================================
1. WHAT THE ATLAS IS (one paragraph)
==========================================

In-fiction: the player carries a folded weatherproof map of the drowned-Earth coastline they patrol from. They mark routes they have run, pin postcards from places crews have reached, and note which directions still hold mystery. The map is hand-drawn in ink and mint over cream-tinted paper, fold-creased, slightly water-stained at the edges, with a paper-tape repair across one corner. Cozy, well-loved, not pristine. The viewer feels the weight of where they have been and the pull of where the world keeps going.

The visual reference adjacencies are: Stardew Valley overland map (cream paper, hand-drawn, simple), Disco Elysium's diegetic evidence-board cartography (lived-in, annotated), Hades's biome ladder (visible long-arc journey), Skyrim/FF6 painterly worldmap density. NOT Google Maps, NOT a fantasy MMO minimap, NOT a tech-aesthetic GPS interface, NOT cyberpunk-grid HUD overlay.

==========================================
2. LOCKED PALETTE (do not introduce new hues)
==========================================

  Ink            #080a12   ink line work, paper deep shadow
  Ink Soft       #10131f   secondary ink, lighter line weight
  Mint           #84f7d5   primary accent — mint pins, route trails, lantern dots, "discovered" state
  Sky            #79d9ff   water hatching, rivers, lagoons, "rainline" boundary
  Coral          #ff8c8c   warning — only the active expedition state, never idle
  Amber          #ffca7a   place vignette warmth (windows, lantern dots in tier vignettes), wax-seal locks
  Violet         #9aa2ff   distant signal pylons, fog at far margins, "beyond" hinting
  Text           #ecfff8   UI body copy, hover tooltips
  Text Mute      rgba(236,255,248,0.68)   secondary copy
  Paper          #d8c8a4   cream paper backing — the map itself
  Paper Stain    rgba(216,200,164,0.65)   water stain edge tones

LIGHT recipe for the map:
  Paper backing: cream Paper #d8c8a4 with subtle radial darkening toward edges (water stains).
  Line work: Ink #080a12 hand-drawn, varied stroke 0.5–1.4px, never CAD-precision.
  Mint accents: only on player-owned/discovered elements (their first route, mapped trails, their hub).
  Sky accents: only on water bodies, the rainline boundary, oceanic hatching.
  Amber: only inside place vignettes (warm windows in tier markers, lantern dots).
  Violet: only at fog-shrouded margins (Tiers 2 and 3 hinted areas).
  Coral: forbidden on idle map. Reserved for the "active expedition" state which is NOT this artifact's job.

NEGATIVE LIST:
  No pure white surfaces.
  No tech-grid / HUD aesthetic. No CAD lines, no isometric vector grid, no glow-pulse buttons.
  No real-language labels EXCEPT the diegetic English exception: place names, route names, and compass directions ARE allowed and required (this is a MAP, function is to communicate). All English text on the map is HAND-LETTERED, slightly smudged, slab-serif or italic-cursive — never Helvetica or any clean sans-serif.
  No legible signage in vignettes (tier markers stay squiggle-only for in-vignette signage).
  No crowds, no faces, no people.
  No animation that loops aggressively. Map ambience must be SUBTLE.

==========================================
3. TONE ANCHORS
==========================================

Yes:    cream paper, fold creases, water stains at edges, paper-tape repair on one corner, hand-drawn ink lines with imperfections, hand-lettered place names, mint pin markers, postcard inset, dashed route trails, water hatching, fog-margin treatment, compass rose with rainline theme.

No:     rigid grid lines, geometric precision, glowing borders, particle effects, neon-noir cyberpunk-grid overlay, photo-realistic terrain, sci-fi HUD chrome.

The world: this is a paper artifact in a wet world. It has been carried in a coat pocket. It has been folded. It has been rained on once and dried out. The ink ran a little near the edge. Cozy, lived-in, real.

==========================================
4. COMPOSITION BRIEF (cartography spec)
==========================================

The map represents a vertical south-to-north journey. The player begins at the bottom edge (Rainline Commons, where the rain falls) and the map's mystery climbs toward the top edge (Glasswake, the silhouette no one is allowed back inside, visible from every later tier's horizon). The vertical axis IS the worldbuilding spine.

Geography from bottom to top:

  BOTTOM 30% — RAINLINE COMMONS (Tier 0):
    A small painted vignette at lower-center showing four small building silhouettes (a glowhouse with mint plant glow, a workshop with amber window, a lantern gate arch with strung mint lanterns, a project board), cobblestone plaza, lantern strings between them. Hand-drawn ink + amber + mint. About 15% of the map's vertical, 22% horizontal. Place name "Rainline Commons" hand-lettered below in slab-serif, slightly italic. A small dashed route trail leads from this vignette outward in 3-5 directions (representing the player's expedition routes), each ending in a tiny mint pin. Water hatching (sky-blue parallel strokes) surrounds the southern edge — this is the flooded coast.

  CENTER 40% — THE RAINLINE BOUNDARY:
    A horizontal weather boundary running across the map at ~58% from top, drawn as a soft mint-tinted painterly band (3-5% of map height) with painterly rain-stroke marks descending from it. Hand-lettered label on the boundary: "the rainline" in cursive italic, lowercase, mint at 70% opacity. North of the rainline, the rain stops — the paper texture lightens slightly, water hatching ends, and warmer paper tones appear.

  TOP 50% — THE BEYOND:
    Two named places and one silhouette, arranged by distance:

      TIER 1 — THE GREENLINE (locked preview, EA-revealed):
        Position: about 35% from top, slightly left of center.
        Treatment: a small painterly POSTCARD INSET — pinned to the map with two visible ink-drawn pins at corners. The postcard is rendered as an <img> element using the existing painted asset at "visuals/generated/atlas/tier_1_greenline_postcard.jpg" (use object-fit: cover, max-width 24% of map width, slight rotation -2deg, drop-shadow). Beneath the postcard: hand-lettered "The Greenline" + a tiny amber wax-seal SVG icon (the locked indicator) + the line "coming in a future expansion" in 0.7rem cursive italic at 60% opacity.

      TIER 2 — LAGOON CRADLE (post-EA, FOG-SHROUDED HINT):
        Position: about 22% from top, far right margin.
        Treatment: a vague ink silhouette of a terraced coastal town partially obscured by violet-tinted fog smudges. NO postcard, NO place name visible to the EA player. Where the place name would be, hand-lettered text reads: "—— ——" (em-dash placeholder) in 60% opacity. The fog reads "the world keeps going" — there is something there but it is not for now.

      TIER 3 — GLASSWAKE (post-EA, HORIZON SILHOUETTE ONLY):
        Position: top edge, center, fading off the map's upper boundary.
        Treatment: a thin angular spire silhouette in violet at 35% opacity, with a single mint pinprick light on its tip. Looks more like weather than architecture. NO label, NO indicator. Just a far horizon shape that some players will notice and some won't. This is the long-arc easter egg.

CARTOGRAPHIC FURNITURE (paper artifact details):

  Compass rose at upper-left corner: small (8% of map width), hand-drawn, ink + mint. The "north" arm is slightly longer and labeled "↑ rainline" in cursive (the world's north is "toward the rainline"). The "south" arm labels "↓ flooded coast." East/west unlabeled.

  Scale bar at lower-right: hand-drawn, ink, "1 day's expedition" with three dashes.

  Fold creases: two faint horizontal creases (at 33% and 66% vertical), one vertical crease (at 50% horizontal). Implemented as faint linear-gradient bands at 8% opacity. Adds paper-artifact realism.

  Water stains: two soft radial-gradient stains (cream → cream-tan), one at upper-right corner overlapping the fog area, one at lower-left edge. Adds wet-world flavor.

  Paper-tape repair: a 60×16px patch of slightly-different-cream paper at the lower-right corner, with two ink pin-prick dots. Implies the player has owned this map a while.

  Edge: the map paper does NOT extend to the artifact's edge. There is a 24-32px margin of dark Ink #080a12 around the paper, suggesting the map is laid on a desk surface. The paper has slightly torn / deckle edges at one corner (lower-left).

==========================================
5. LAYOUT (precise zones)
==========================================

Container: <main class="atlas-map" data-region="root"> at full panel width and height (the AtlasPanel surface). On a 1280×720 reference design canvas the map paper occupies the inner area with 28px margin on all sides.

Z-index stack (bottom to top):
  1. Desk-surface dark Ink background (the artifact's edge)
  2. Map paper backing (cream Paper, with water stain radial gradients overlaid)
  3. Fold-crease bands (faint linear gradients)
  4. Water hatching (south sea, lakes) — sky-blue ink hatch SVG
  5. Coastline + topography ink lines
  6. The rainline boundary band (mint painterly stroke)
  7. Tier 0 vignette + first-route trails + mint pins
  8. Tier 1 postcard inset + pins + label + wax-seal lock
  9. Tier 2 ink silhouette + violet fog overlay
  10. Tier 3 spire silhouette (top edge)
  11. Compass rose, scale bar, paper-tape repair
  12. UI affordance layer: tier hot-spot click areas (transparent <button> overlays), focus rings, hover tooltips

Interactive HOT-SPOTS (one per tier):

  Tier 0 hot-spot: covers the vignette + plaza area. data-tier="0" data-status="complete".
    Hover: faint mint outline glow on the vignette + tooltip card appears positioned to the upper-right of the cursor showing: "Rainline Commons — Completed" + flavor line + the player's first-route glyph if picked.
    Keyboard focus: 2px mint outline at 4px offset.
    Click: emits data-action="open-tier-0".

  Tier 1 hot-spot: covers the postcard inset + label.
    data-tier="1" data-status="locked".
    Hover: amber outline on the wax-seal icon, tooltip "The Greenline — Locked. Coming in a future expansion."
    Click: emits data-action="open-tier-1" — codex wires this to a panel detail or simply re-opens the locked-state copy.

  Tier 2 hot-spot: covers the fog-shrouded silhouette area.
    data-tier="2" data-status="unknown".
    Hover: tooltip "—— ——" + flavor line "the world keeps going".
    Click: emits data-action="open-tier-2" — but EA build does NOT route this anywhere; codex will keep it as a no-op or remove the click handler entirely. Hot-spot exists structurally for forward-compat.

  Tier 3 spire: NOT a hot-spot. Pure ambience, non-interactive.

FIRST-ROUTE GLYPH ANCHOR:

  Inside the Tier 0 vignette area, render a fixed 32×32 SVG slot at a specified position (center-bottom of the vignette). Use a placeholder mint-tinted route-glyph (a folded paper map with a single pin works as the placeholder) with HTML comment indicating: <!-- codex: replace with game.world.firstRouteId glyph from src/content/expeditionRoutes.ts -->. If the player has no first-route picked yet (game.world.firstRouteId === null), this slot renders a faint amber dashed-outline placeholder + the hint "pick a first route at next Watershed" in tiny cursive below the vignette.

PLACEHOLDER FOR THE GREENLINE POSTCARD <img>:

  Render <img src="visuals/generated/atlas/tier_1_greenline_postcard.jpg" /> inside the postcard inset. Document in HTML comment that codex will rewrite as a Vite import URL: new URL("../../visuals/generated/atlas/tier_1_greenline_postcard.jpg", import.meta.url).href. Provide an onerror fallback that swaps the <img> for a same-dimensions painted-canvas placeholder div with hand-drawn "postcard pending" SVG content — the AtlasPanel currently has fallback handling for this asset and the map should mirror it.

==========================================
6. AMBIENT MOTION (very subtle)
==========================================

This is a paper artifact. Motion must read as breath, not animation. Respect prefers-reduced-motion (freeze everything to a still frame).

  - Tier 0 vignette amber windows: gentle 6-second amber glow pulse (opacity 88% ↔ 100%), staggered between the four windows.
  - Tier 0 mint pins: each pin has a 4-second mint pulse (opacity 70% ↔ 100%), gently asynchronous.
  - The rainline boundary band: a 12-second very slow mint-stroke shimmer (opacity 88% ↔ 100%) — barely perceptible.
  - Tier 3 spire pinprick light: 8-second slow violet-mint shimmer.
  - Tier 2 fog smudges: 14-second drift on a CSS transform translateX (±4px range), opacity 55% ↔ 75%.
  - Initial load: paper fades in 0.6s, line work strokes draw on with stroke-dasharray animation over 1.4s (subtle, not flashy), tier vignettes fade in last at 1.8s + 100ms stagger.
  - Hover tooltips: 180ms fade + slight upward translate (4px).

NO bouncing icons. NO fast pulses. NO color cycling. NO particle systems.

==========================================
7. TECHNICAL CONTRACT
==========================================

Output ONE self-contained HTML file. Structure:

  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Atlas — Neon Village</title>
    <style>/* all CSS inline, palette as :root custom properties */</style>
  </head>
  <body>
    <main class="atlas-map" data-region="root">
      <section data-region="paper-backing">…</section>
      <section data-region="cartographic-base">…</section>
      <section data-region="rainline-boundary">…</section>
      <section data-region="tier-0">…</section>
      <section data-region="tier-1">…</section>
      <section data-region="tier-2">…</section>
      <section data-region="tier-3">…</section>
      <section data-region="map-furniture">compass + scale bar + tape repair</section>
      <section data-region="hotspots">interactive button overlays</section>
      <div data-region="tooltip" hidden>…</div>
    </main>
  </body>
  </html>

Rules:
  - CSS custom properties for every palette hex on :root.
  - Hand-write CSS. No Tailwind, no shadcn, no framework.
  - Inter for any UI tooltips/labels. The Fraunces serif (italic) is acceptable for hand-lettered map text — load via Google Fonts. A cursive option (Caveat, Kalam, or similar handwritten) is acceptable for diegetic map labels.
  - All map art is INLINE SVG. No external SVG references. The painted Greenline postcard is the ONLY <img> element and uses the asset path provided.
  - DO NOT lattice the map with a regular geometric grid. Cartographic linework must look HAND-DRAWN — varied stroke weights, slight imperfections, organic curves.
  - DO NOT recreate a painted scene in SVG. The map is a vector ink-drawing, not a painting. Save painterly treatment for the postcard inset (which is the painted asset).
  - Buttons (hot-spots) are real <button type="button"> elements with transparent backgrounds, absolute-positioned over the SVG, accessible names, focus rings.
  - Tooltips: implement as a single <div data-region="tooltip" hidden> that gets repositioned via small JS on hover/focus. ARIA: aria-live="polite", aria-atomic="true". Or pure-CSS hover via :hover/:focus-within on the hot-spot if simpler — both acceptable.
  - Mobile breakpoint at 768px max-width: simplify to single-column scroll, vignettes scale to 18% width minimum, fog/water hatching density reduced.
  - Accessibility: <main> landmark, <nav>-equivalent role for hot-spot region, aria-label="World atlas of Neon Village" on root, each hot-spot has aria-label combining tier name + status, keyboard arrow-key navigation between hot-spots is a stretch goal not required.
  - @media (prefers-reduced-motion: reduce) freezes all the animations specified in section 6.

==========================================
8. ANTI-SCOPE — WHAT THE MAP MUST NOT PROMISE
==========================================

This is critical. Neon Village's EA scope ships ONE playable village (Rainline Commons). Future tiers exist as a long-arc roadmap, not as EA content. The map MUST NOT promise more than EA delivers.

  - Tier 1 (Greenline) is a LOCKED PREVIEW. The label "coming in a future expansion" is mandatory. The wax-seal icon is mandatory. The postcard is the ONE concrete glimpse and that is the limit.
  - Tier 2 (Lagoon Cradle) MUST NOT be named on the map. Hand-lettered label reads "—— ——". The silhouette is intentionally vague. No postcard. No definite article.
  - Tier 3 (Glasswake) MUST NOT be a hot-spot. Pure horizon ambience. The pinprick light is the ONLY indicator.
  - The map MUST NOT contain a "table of expansions," a "coming soon" list, a tier counter, or any text that implies a defined post-EA roadmap. The mystery IS the marketing.
  - The map MUST NOT show route trails leading TO Tiers 1, 2, or 3. Trails only exist within Tier 0's expedition radius (the dashed lines from Rainline Commons to the player's run routes).

If you find yourself wanting to label or detail Tiers 2 or 3, STOP and re-read this section.

==========================================
9. EVALUATION RUBRIC (apply to your own output before returning)
==========================================

Score yourself out of 16 before returning the artifact. If under 14, redo before delivering.

Cartography (4):
  [ ] Map reads as a hand-drawn paper artifact, not a tech HUD
  [ ] Place vignettes use family-coherent ink + amber + mint treatment
  [ ] Compass rose, scale bar, and paper-tape repair all present and lived-in
  [ ] Fold creases + water stains read as paper history, not graphic-design decoration

Palette (4):
  [ ] No pure white surfaces anywhere
  [ ] All accents are within the locked palette — no novel hues
  [ ] Coral is not used (idle state)
  [ ] Cream Paper backing is the dominant tone, not gray or white

Worldbuilding integrity (4):
  [ ] Tier 0 is the visible, lived-in present
  [ ] Tier 1 is a single concrete glimpse (postcard + locked label)
  [ ] Tier 2 is fog-vague and unnamed (em-dash placeholder, no concrete reveal)
  [ ] Tier 3 is silhouette-only, non-interactive, easy to miss

Tone (4):
  [ ] Diegetic English on the map is hand-lettered, never Helvetica
  [ ] No legible English on in-vignette signage (squiggle-only inside place markers)
  [ ] Paper feel survives — it looks like an object, not a vector graphic
  [ ] Subtle motion only; nothing aggressive or attention-grabbing

==========================================
10. WHAT NOT TO DO
==========================================

  - Do not produce multiple alternates. One artifact, your best shot.
  - Do not use Tailwind, shadcn, or any CSS framework. Hand-write CSS.
  - Do not use a regular geometric vector grid for any line work. Hand-drawn means hand-drawn — varied stroke widths, organic curves, intentional imperfection.
  - Do not include lore-dump text. The map shows; it does not tell.
  - Do not add ANY text on Tier 2 beyond "—— ——".
  - Do not make Tier 3 interactive.
  - Do not include music/audio elements.
  - Do not pre-load any image OTHER than the Greenline postcard asset path provided.
  - Do not add a "zoom" or "pan" feature. The atlas is a single fixed view.
  - Do not include a "minimap" or "fog of war reveal" mechanic.
  - Do not duplicate the AtlasPanel chrome (header, close button) — the artifact is the MAP CONTENT that lives inside the existing panel; codex will keep the existing panel chrome around it.

Now produce the artifact.
```

---

## Asset path notes (for codex follow-up after Claude.ai delivers)

- **Greenline postcard:** `visuals/generated/atlas/tier_1_greenline_postcard.jpg` — already exists (commit `b9c46ee`). Codex rewrites the artifact's `<img src>` as the existing Vite URL import already in use in `src/ui/AtlasPanel.tsx` via `getAtlasVisualAssetUrl(ATLAS_VISUAL_ASSET_MANIFEST.greenlinePostcard)`.
- **First-route glyph slot:** wire to `game.world.firstRouteId` lookup against `ROUTES[id].glyph` from `src/content/expeditionRoutes.ts`. Existing AtlasPanel render at `AtlasPanel.tsx:38-50` shows the pattern.
- **Tier 2 + Tier 3 hot-spots:** ship structurally but route to no-op handlers in EA. Forward-compat for post-EA reveal.
- **Tier 1 postcard fallback:** mirror existing `setGreenlinePostcardFailed` state from `AtlasPanel.tsx:25` so missing-asset behavior matches.

## Why this prompt is shaped the way it is

- **Section 4 (composition)** is granular at cartographic-grammar level, not summary mood. Specifies vertical south-to-north spine, tier positions, vignette content, fog treatment, paper artifact details — all named explicitly so Claude.ai composes the map you want, not a map it imagines.
- **Section 8 (anti-scope)** is the load-bearing protection against feature creep AND against accidentally violating the WORLD_ASCENSION_SPINE.md anti-scope rule. Tier 2/3 must be hinted, never promised. The em-dash placeholder is the linchpin: it lets the player feel the world goes further without committing to deliverables.
- **Section 5 (interactive hot-spots)** specifies forward-compat structure for Tiers 2/3 even though EA does not wire them. This avoids needing a rebuild when post-EA expansions ship.
- **Section 7 (technical)** explicitly forbids Tailwind/shadcn/grid line work — same pattern as title screen prompt, which produced clean output. The "don't use competing absolute positions" lesson from title-screen v1 is encoded as the layout-wrapper section structure.
- **Section 9 (rubric)** is 16 points instead of 14 because cartography and worldbuilding integrity each carry their own 4-point criteria — this map's failure modes are different from a UI screen.
- **Painted postcard inset stays painted, line work stays hand-drawn ink.** Correct division of labor: the painted asset already exists, Claude.ai's strength is hand-drawn vector cartography, the two layers compose without conflicting.
