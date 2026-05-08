# Companion Habitat — In-Zone Panel Surface — Claude.ai Artifact Brief

**Target:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt.
**Output:** one self-contained HTML file with inline CSS and inline SVG. No external dependencies. Live previewable in the artifact pane.
**Drop-in target:** codex composites this panel as the in-zone Companion Habitat surface inside the `glowhouse-interior` zone (per `src/village/hubZones.ts`). Opens when the player interacts with the Habitat object inside the Glowhouse — a SECOND in-zone trigger separate from the existing "Planter Table" trigger which continues to open the `greenhouse` panel. Codex translates `<section data-region="…">` blocks to React panel components and binds them to `state.companions` per slice 0.18 / 0.20 (`docs/PHASE_1_PLAN.md` §"0.18 Companion Sim Foundation" / §"0.20 Habitat/Codex UI").
**Save Claude.ai's HTML output to:** `visuals/generated/claude-ai/companion_habitat_v1_raw.html`
**Post-receipt eval:** apply the 16-point self-rubric in §9; then run the project-wide visual evaluation pattern documented in `reference_claude_ai_design_tier`. Target ≥14/16 to ship. Below 14: redo before delivery.
**Provenance:** week-2 flagship in the hybrid roadmap asset queue (`docs/HYBRID_ROADMAP_2026_05_07.md` §"What ships next from this lock" #3). Authored 2026-05-08. Follows the Dispatch Locker (week 1, shipped 2026-05-08, 15/16). Followed in week 3 by Atlas Evidence Ledger, week 4 by Unified Reveal/Frame Styleboard, week 5 by Sister-Chain Anchor Scenelet.
**Lesson applied from Dispatch Locker shot:** alternate-state markup variants (empty / unrevealed / locked / disabled) MUST be shipped in the artifact AND documented in HTML comments — not deferred to codex. Spec §4 + §5 below treat empty-perch and unrevealed-codex-cell variants as REQUIRED, not optional.

---

## Paste this into Claude.ai (verbatim, top to bottom)

```
You are designing the COMPANION HABITAT panel for NEON VILLAGE, a cozy expedition-idle game shipping to Steam Early Access mid-2027. The Companion Habitat is the in-zone surface where the player views the small creatures and salvaged-drone friends that have come to live around the village. It lives inside the Glowhouse — the village's repurposed greenhouse, warm and humid and lantern-lit, where seedlings grow on planter tables and rain runs down the glass. This is the player's first contact with the entire Companion loop (capped probabilistic creature collection from passive expedition returns and primer purchases). It is a flagship surface — Steam-screenshot-grade — and the emotional reveal language for every companion the player will ever meet lands against this chrome.

The fiction: Rainline Commons is a hillside village patched together from repurposed corporate infrastructure. The Glowhouse is its greenhouse — wooden potting bench, glass panes weeping rain, hanging vines, warm amber lantern bulbs strung across the rafters, soft mint moss-glow on the planter beds. Companions are small creatures and salvaged-drone friends that have started to come around. Lantern Moths drawn to the amber bulbs. Patch Drones with taped antennas resting on the bench. Mossbacks (small salamanders) curled in the planter trays. Gutter Cats sheltering from the rain. Tin Sparrows made from salvage scraps. They are NOT pets owned. They are NOT party members in a JRPG sense. They are creatures who have decided this village is a good place to be, and they sometimes carry small luck back to the crews. Reference adjacencies for legibility and retention discipline: FAPI pets (passive collection anticipation), Chillquarium / Ropuka (cozy reveal language — the anti-casino), Bongo Cat (legibility unit). NOT Pokémon paperdolls, NOT slot-machine roll screens, NOT MMO companion-stat sheets. The mood is cozy, gentle, mildly suspicious; warm amber against deep ink with mint moss-glow accents; the kind of room where the lantern-keeper looks up from the planter table and notices a moth has fallen asleep on the lamp.

This is a one-shot brief: produce one self-contained HTML artifact with inline CSS and inline SVG. No alternates. Land it.

==========================================
1. WHAT THIS PANEL IS (one paragraph)
==========================================

A 3:2 in-zone panel showing the village's companion roster. Three displayed-perch alcoves at the top — these are the 3 companions currently chosen as "in residence", each shown on a small diegetic mini-habitat (a moss-lined tin, a lantern hook, a folded blanket on a shelf). Below them, a 6×5 = 30-cell COMPANION CODEX GRID showing every companion the player can ever meet — discovered cells render the companion silhouette + name + first-met flavor; un-discovered cells render a faint generic silhouette + a single lowercase question mark, no name. Below that, a wax-paper CODEX COMPLETION STRIP with 4 segments (25% / 50% / 75% / 100%) tracking how full the codex is, each segment carrying a single hand-lettered diegetic flavor line ("the journals fill" → "the room remembers" → "the village hears them" → "the rainline answers"). At the bottom, a small slate-board pinned to a wooden rafter with a single hand-lettered diegetic line covering BOND-WINDOW flavor — never a number, always a sentence ("two have been close to the lanterns lately"). The whole panel is the inside of the Glowhouse — wooden potting bench, glass panes weeping rain, hanging vines, warm amber lantern bulbs across the rafters. The player is standing at the planter table. The panel IS the room, framed.

This is a UI surface, not a backdrop. Codex will bind the perches, codex grid, completion strip, and slate to live state. Your job is to ship the chrome — every cell populated with PLACEHOLDER content (small hand-built SVG silhouette + 1-line label) that codex will swap for real per-companion renders. The structure must be data-bindable; the chrome must be ship-grade. Empty-perch + unrevealed-codex-cell variants MUST be shipped as visible examples per §4 / §5 below, not deferred to codex.

==========================================
2. LOCKED PALETTE (do not introduce new hues)
==========================================

These hex codes are committed in src/index.css and every shipped asset. Use these only. Tone with opacity, never with new hues. Define them on :root as CSS custom properties matching these exact names:

  --ink            #080a12   deepest shadow, cell back wall, void interior
  --ink-soft       #10131f   mid-shadow, potting-bench body, planter trough fill, codex cell panels
  --panel          rgba(9, 17, 28, 0.9)     panel surface base (the Glowhouse interior frame)
  --panel-soft     rgba(19, 32, 45, 0.82)   secondary surface (codex cell hover state, completion strip background)
  --mint           #84f7d5   primary accent — moss-glow on planter beds, hairline dividers, codex completion progress fill, vine highlights, hanging-leaf rim, equipped-perch dashed ring
  --sky            #79d9ff   cool atmospheric tint behind glass panes (the rain outside), cool side of any rim light
  --coral          #ff8c8c   FORBIDDEN on this panel (reserved for active-expedition warning state elsewhere — never appears in the habitat)
  --amber          #ffca7a   THE ONE WARMTH — every lantern bulb across the rafters, every codex cell "occupied" warmth, every reflection of warmth, the slate-board hand-letter chalk tone via amber-on-ink mix
  --violet         #9aa2ff   distant signal-pylon hint through one of the glass panes at very low opacity (atmospheric only — does NOT appear on cell chrome, perches, or strip)
  --text           #ecfff8   primary readout — perch labels, companion names, set names, slate line
  --text-mute      rgba(236, 255, 248, 0.68)   secondary readout — first-met flavor, sub-labels, "empty perch" state, "unrevealed" state question mark
  --line           rgba(132, 247, 213, 0.22)
  --line-strong    rgba(132, 247, 213, 0.52)

LIGHT recipe:
  Key:    warm amber from 3-4 lantern bulbs strung across the rafter at the upper edge of the panel interior; warm amber bloom around every occupied codex cell.
  Fill:   cool sky-blue seeping through 2-3 glass panes stage-right (the rain outside), at very low opacity.
  Rim:    soft mint moss-glow at the upper edges of the planter trough running across the lower-mid of the panel, behind the codex grid; faint mint along hanging-vine paths.
  Bounce: amber bounce up onto the underside of hanging vine leaves (the lantern catching the foliage from below).
  Atmospheric: a single pinpoint of --violet at <8% opacity through the rightmost glass pane — distant signal-pylon hint, atmospheric only.
  No coral. No white. No red. No magenta.

NEGATIVE LIST (hard rejects):
  No pure white surfaces — not in lantern bloom, not in glass-pane highlights, not in raindrop reflections, not in slate chalk strokes (chalk is amber-tinted).
  No chrome, no mirror polish, no clinical white-LED light.
  No saturated red, no hot pink, no gold, no neon-magenta or neon-purple.
  No cyan rim-lighting on the locker chrome (the cyberpunk-2077 cliché — banned).
  No casino tropes: no "DISCOVERED!" / "FOUND!" / "RARE COMPANION!" copy, no foil burst rarity explosions, no "rates" or "discovery-chance %" copy on this panel — pity meter is the slate line, period.
  No JRPG paperdoll: no humanoid silhouette with companion-slot accessories, no gear/passive-stat sheets, no comparison overlays, no "+5 INT" stat-stick language.
  No "RELEASE!" / "FEED!" / "PET!" / "TRAIN!" buttons — the locker is a passive view of state, not an action terminal.
  No characters, no NPCs, no faces, no people anywhere in the chrome.
  No emoji, no icon fonts, no bitmap textures, no <img> tags, no SVG <image href> references, no base64-encoded images.
  No particle systems, no sparkles, no lens flares, no "wow effects."
  No painterly brushwork — this is systemic SVG + hand-built vector chrome, not paint.

==========================================
3. TONE ANCHORS
==========================================

YES:
  Wooden potting bench, weather-worn, with one corner where someone has stuck a peeling sticker. Tin can lined with moss as a sleeping nest. A single folded wool blanket on a low shelf. Glass panes weeping rain — long thin droplets running down. Hanging vines spilling from a rafter, leaves catching warm amber from below. A wooden rafter running across the upper third with 3-4 amber lantern bulbs strung across on a frayed cloth cord. Soft mint moss-glow on the planter trough running the width of the panel. The smell would be wet earth + amber lantern oil. Animals welcome themselves. Drones with personality (asymmetric, taped antenna) sit politely on the bench. The crew has been here. They left a few seedlings on the planter table.

NO:
  Pokémon stat-sheets. JRPG paperdoll. Slot-machine reels. "DISCOVERED!" / "RARE COMPANION!" celebratory bursts. Treasure-chest gold sparkles. Animal-Crossing house-customization grid. Tamagotchi feed/pet/clean buttons. Gacha banner art. MMO mount-collection paperdoll. Anything that says "you just won a creature."

The world: corporations failed. Their infrastructure got repurposed. The villagers patched it together and strung up lanterns. It is raining. It is almost always raining. The mood is COZY, never grim, never gleeful. Companions are remembered, not collected. They live here. The player is just keeping notes.

==========================================
4. COMPOSITION BRIEF (material-vocabulary granularity)
==========================================

The legibility unit IS the rule. The panel reads in 4 horizontal regions, top to bottom, all framed by the Glowhouse interior. Every region must include the alternate-state visual variants specified inline below (NOT deferred — this is a hard requirement; the lesson from `dispatch_locker_v1_raw.html` was that alternate states deferred to codex create wire-up gaps).

  REGION A — DISPLAYED PERCH ROW (top ~28% of panel height):
    Three small perch alcoves side by side, evenly spaced, each ~28-30% of panel width with ~3% gaps. Each perch is a hand-built SVG composition representing a diegetic mini-habitat:
      - Perch substrate: ONE distinct substrate per slot, never repeated:
          * SLOT 1 (left): a moss-lined tin can on its side — small dented tin with moss mounding inside, opening facing the viewer. Hand-built path: tin body --ink, opening --ink-soft, moss --mint at 35% opacity inside the can mouth. Subtle wood-grain shelf beneath, --ink-soft.
          * SLOT 2 (center): a brass lantern hook mounted on a vertical post — small horizontal arm with a hanging hook, single amber-bulb glow on the hook. Diegetically: companions perch on the hook OR on the post. Post is --ink-soft, hook --ink, bulb --amber at 95% with bloom.
          * SLOT 3 (right): a folded wool blanket on a low wooden shelf — soft rectangular path with one corner raised, --ink fill with --line stitching detail. Wooden shelf --ink-soft beneath.
      - Companion silhouette: a hand-built SVG path centered on the substrate. THREE distinct placeholder species silhouettes, one per slot — each is a small (~28-32px height) cozy creature/drone outline, --ink fill with --line-strong stroke and ONE --amber pinpoint highlight (the eye / lantern / sensor pip):
          * SLOT 1: LANTERN MOTH — small moth silhouette with rounded wings, antennae visible, perched on the moss-lining; pinpoint --amber at the head (drawn-to-light glow).
          * SLOT 2: PATCH DRONE — small asymmetric quadcopter silhouette with one taped antenna sticking up, hanging from the lantern hook by one small claw; pinpoint --amber on the front sensor pip.
          * SLOT 3: MOSSBACK — small curled salamander silhouette nestled into the blanket fold; pinpoint --amber at the eye.
      - Slot label: small caps SVG <text> in Inter 11px, --text-mute, centered above the perch: "PERCH I" / "PERCH II" / "PERCH III" (Roman numerals — diegetically these are positions in the journal, not "slots").
      - Companion name placeholder: hand-lettered serif italic SVG <text> beneath the perch, --text 13px, centered: e.g. "Lantern Moth" / "Patch Drone" / "Mossback". Codex will bind to the displayed companion's name.
      - Bond progress strip: a thin 80%-width 4px-tall horizontal bar beneath the name. Implementation: a base bar at --line, with a fill segment at --mint (no specific %): SLOT 1 fills 22%, SLOT 2 fills 64%, SLOT 3 fills 88%. NO numeric bond-percentage label — the bar IS the progress, no number. Hover/focus: fill segment glows at --mint 100% + --mint drop-shadow.
      - Passive readout placeholder: 11px --text-mute beneath the bond bar: e.g. "+2% rare evidence chance" / "+3% supply refund chance" / "+1% major expedition prep". Codex binds to the displayed companion's capped passive value.
      - Equipped-perch ring: a 1px --mint dashed ring tracing the perch substrate at --line-strong opacity. Always present on perches with a companion in residence.
      - Empty-perch state (a hard-shipped variant, not deferred): ship the LEFT perch (Slot 1) as occupied with the Lantern Moth as described above; ship the CENTER perch (Slot 2) as occupied with the Patch Drone; ship the RIGHT perch (Slot 3) as the empty-perch variant — render the folded blanket substrate with NO companion silhouette, the slot label "PERCH III" still visible in --text-mute, the sub-label "no resident — quiet" in serif italic --text-mute below the substrate, no bond bar, no passive readout, and replace the dashed mint ring with a faint dashed ring at --line opacity (the perch waits, but is not currently occupied). HTML comment above the empty-perch markup says: <!-- empty-perch variant — codex renders this state when state.companions.displayed[slot] === null. Reused chrome: same substrate path; removed: silhouette, name, bond bar, passive readout; replaced: mint dashed ring → line dashed ring; added: "no resident" sub-label. -->
    Subtle warm bloom around each occupied perch: CSS `filter: drop-shadow(0 0 8px rgba(255, 202, 122, 0.18))` on the perch <g>. Empty perch has no bloom.

  REGION B — COMPANION CODEX GRID (middle ~40% of panel height):
    A single rectangular potting-bench-style panel, --ink-soft fill with a subtle moss-glow underline at the top edge (a 2px --mint at 22% opacity hairline, suggesting moss spilling from a planter trough above the bench). Embedded in the panel: a 6-column × 5-row codex grid of small companion cells. Each cell is a 70×70px square with a 1px --line interior border, a small wooden-pin silhouette at the top-center (3×6px --ink-soft path — diegetically a journal-page tack), and a placeholder content area for the companion silhouette + name.
      - 30 cells total (6×5). EA-ship roster is 30 companions; first-ship roster is 12. PLACEHOLDER CONTENT: render cells 0–11 as DISCOVERED (each shows a small companion silhouette + a 1-line italic name); render cells 12–29 as UNREVEALED (each shows a faint generic silhouette + a single lowercase question mark — no name).
      - DISCOVERED cell content (cells 0–11): use these placeholder companion names, one per cell:
          0: Lantern Moth
          1: Patch Drone
          2: Mossback
          3: Gutter Cat
          4: Tin Sparrow
          5: Spool Toad
          6: Damp Beetle
          7: Vine Crab
          8: Filament Snail
          9: Lamp Hare
         10: Stitch Bat
         11: Ribbon Snake
        Each gets a hand-built SVG silhouette (~22×22px) — vary the silhouette family across cells (winged / drone / quadruped / amphibian / arthropod / serpent — use cozy salvage-creature visual language; do NOT over-detail, silhouette + 1 amber pip is the rule). Name in 9px serif italic --text-mute at the bottom edge of the cell. Subtle --amber drop-shadow bloom around the silhouette: drop-shadow(0 0 4px rgba(255,202,122,0.22)).
      - Unrevealed cell content (cells 12–29, a hard-shipped variant, not deferred): each cell renders a faint generic creature silhouette in --ink-soft fill at 38% opacity (use a single neutral creature silhouette — small rounded body + 4 short legs + small head — repeated across all 18 unrevealed cells; do NOT vary, the repetition tells the player "we don't know what these are yet"), a single lowercase "?" in 14px serif italic --text-mute centered below the silhouette, NO name, NO --amber bloom. The cell border stays --line at full opacity (the cell exists; the data is gated). HTML comment above the unrevealed cells says: <!-- unrevealed-cell variant — codex renders this state when state.companions.discoveredDefs does not include this cell's defId. Reused chrome: same cell border, same wooden pin; removed: name text, amber bloom, specific silhouette; added: generic silhouette at 38% opacity, "?" sub-label. -->
      - Hover state on cells (CSS-only, :hover): cell background fades to --panel-soft, a 1px --mint stroke appears at --line-strong, and the cell name (if discovered) transitions from --text-mute to --text. Unrevealed cells get the same border-glow treatment but the "?" stays --text-mute even on hover (the data is still gated). Codex will wire click handlers; the artifact only ships the visual state.
      - Each cell in the DOM as `<button data-cell-index="N" data-discovered="true|false" data-def-id="lantern-moth|…|null">`. Codex binds.
      - Bench-panel frame: a 2px --ink-soft rounded-rect border around the whole codex panel, with two small wooden-pin mounting brackets in the upper corners (small SVG paths, --ink-soft fill).
    Above the codex grid, aligned right: a single hand-lettered SVG <text> capacity readout in Inter 11px small-caps, --text-mute: "12 / 30 IN THE JOURNAL".

  REGION C — CODEX COMPLETION STRIP (next ~18% of panel height):
    A horizontal wax-paper strip rendered as a long thin rounded-rect, --panel-soft fill with a subtle 1px --line stroke. ~92% of panel width, centered, ~70px tall. Inside the strip: 4 horizontal segments (one per completion tier), each segment is 22% of strip-width minus gaps, with 6% gap between segments. Each segment has:
      - A tier label in Inter 9px small-caps top-left of the segment: "25%" / "50%" / "75%" / "100%".
      - A 4px-tall fill bar inside the segment running its width: --mint at 100% if the tier is reached, --line otherwise. PLACEHOLDER STATE: tier 1 (25%) reached, tier 2 (50%) NOT reached, tier 3 (75%) NOT reached, tier 4 (100%) NOT reached (consistent with 12/30 = 40% codex completion).
      - A single hand-lettered diegetic flavor line in 11px serif italic, --text-mute (or --text if reached), beneath the fill bar:
          25%: "the journals fill"
          50%: "the room remembers"
          75%: "the village hears them"
          100%: "the rainline answers"
      - A small wax-seal SVG glyph in the segment's upper-right corner — sealed (--mint at 100% opacity) for reached tiers, faint (--mint at 12% opacity) for un-reached tiers. Reuse the wax-seal glyph from the Dispatch Locker reference language (a circle + a 5-pointed star inside).
    Segments separated by 6% horizontal gaps; vertical hairline divider not needed.
    All 4 tier flavor lines are placeholder text; codex binds these to live state and may swap copy in slice 0.21 polish. Document in HTML comment that the artifact ships 4 placeholder tier rows and codex iterates the tier list at runtime.

  REGION D — SLATE-BOARD BOND-FLAVOR LINE (bottom ~14% of panel height):
    A small slate-board pinned to a wooden rafter, anchored lower-right of the panel interior, ~38% of panel width × full Region D height minus padding. --ink fill with a 1px --line-strong rounded-rect border, two small wooden-pin SVG paths at the upper corners of the slate (--ink-soft fill — diegetically the slate is pinned to a rafter beam), and a faint --amber-tinted chalk-dust overlay (CSS `background: radial-gradient(ellipse at center, rgba(255,202,122,0.06), transparent 70%)`). Inside: a single hand-lettered amber-chalk line in serif italic SVG <text>, 14px, centered, in --amber at 78% opacity: "two have been close to the lanterns lately." This text is THE ONLY bond-window representation. No number anywhere. Codex will bind this string to a small library of bond-state flavor lines.
    Left of the slate, in Region D's remaining width: empty space — the LANTERN STRING hangs across this space from the upper rafter on a frayed cloth cord. Render the lantern string as a small SVG group: a dashed --ink-soft cable arc spanning the upper edge of Region D, with 3 small amber bulbs (each 3-4px wide) suspended at intervals along the cord, each with --amber bloom (drop-shadow(0 0 4px rgba(255,202,122,0.45))). The leftmost bulb sits ~12% in from the panel left edge, the middle bulb at ~30%, the rightmost at ~52% (just left of where the slate starts). These are the panel's primary light sources for Region D.

The Glowhouse frame itself: the entire panel is wrapped in a 6-8px wooden-frame border — render as nested rounded-rects in --ink-soft outer, --ink inner, with a 1px --line-strong inner-glow at the top edge (the rafter lanterns catching the upper frame). Stage-right of the panel interior: a column of 2-3 small slatted glass panes weeping rain, anchored mid-right. Each pane is ~7% of panel width × ~22% of panel height, with 3-4 long thin --sky droplets running vertically (1px wide, 8-14px long, --sky at 22% opacity, animated translateY in §6 system C). Behind the panes: a faint --sky tint at 9-14% opacity gradient suggesting cool rain-light leaking in. ONE pane (the rightmost) has a single faint --violet pinpoint near its top edge at <8% opacity — distant signal pylon, atmospheric only.

Hanging vines: 1-2 vine paths spilling from the upper rafter, anchored above the codex grid. Each vine is a single --ink-soft stroked path (1.4px) with 4-6 small leaf shapes (--ink fill with --mint stroke at --line-strong, mint moss-glow drop-shadow at 0.2 opacity). Vines hang into the upper edge of Region B (codex grid) as decorative atmosphere; they do NOT overlap any codex cell content.

Mark-making rules: every Glowhouse chrome element is a CLEAN SVG path or a hand-built CSS gradient. Moss-glow underline is a subtle gradient or filter blur. NO photographic textures. NO emoji. NO bitmap images. Every cell is data-bindable via attributes, not by visual position alone.

==========================================
5. LAYOUT (precise zones + data-region anchors)
==========================================

Panel aspect: 3:2, designed against a 1200×800 reference resolution. The panel renders centered in the viewport over a dimmed scene backdrop, with codex providing the dim-overlay layer (the artifact ships the panel only — no background dimming).

Container behavior:
  body { margin: 0; padding: 0; background: var(--ink); display: grid; place-items: center; min-height: 100vh; }
  .habitat-panel { position: relative; width: min(92vw, 1200px); aspect-ratio: 3/2; background: var(--panel); border-radius: 14px; overflow: hidden; }

Vertical region anchors (% of panel height, top to bottom):
  A — Displayed perch row:           2.5% → 30%
  B — Companion codex grid:          32% → 72%
  C — Codex completion strip:        73% → 87%
  D — Slate-board bond-flavor line:  88% → 98%

Horizontal glass-pane column: anchored at left:88%, top:18%, width:8%, height:62% (overlaps the right edge of Regions A, B — purely atmospheric overlay).

Lantern string in Region D: anchored from left:8% to left:54%, vertical position ~88% of panel height, with 3 bulbs along the cord. Decorative chrome only.

Hanging vines: anchored from upper rafter inward. Vine 1 hangs from approximately left:14%, top:0% to bottom:36% (cascading into upper edge of Region B). Vine 2 hangs from approximately left:78%, top:0% to bottom:36%. Both decorative.

Each region MUST be present in the DOM as `<section data-region="<name>">…</section>` so codex can introspect and translate to React. Region names:

  data-region="root"                  → outer .habitat-panel
  data-region="frame"                 → wooden-frame border + glass panes + lantern string + hanging vines (decorative chrome)
  data-region="perch-row"             → Region A (3 perch alcoves)
  data-region="perch"                 → each perch (3 instances), each with data-slot="1|2|3" and data-occupied="true|false"
  data-region="codex-grid"            → Region B (codex panel wrapper)
  data-region="codex-cell"            → each cell (30 instances), each with data-cell-index + data-discovered + data-def-id
  data-region="capacity-readout"      → "12 / 30 IN THE JOURNAL" line above codex
  data-region="completion-strip"      → Region C wrapper
  data-region="completion-tier"       → each tier segment (4 instances), each with data-tier="25|50|75|100" and data-reached="true|false"
  data-region="slate-bond"            → Region D slate-board
  data-region="lantern-string"        → the 3-bulb string in Region D (so codex can wire animation seed if desired)

Anchor verification rectangles: codex will programmatically read each region's bbox to confirm structural integrity. All regions must be inspectable via `document.querySelector('[data-region="…"]').getBoundingClientRect()`.

Rules:
  - Region A perches are evenly spaced. Each perch is `<article data-region="perch" data-slot="…" data-occupied="true|false">` with internal `<text data-field="companion-name">`, `<text data-field="passive-readout">`, `<div data-field="bond-bar">`. Codex binds these.
  - Region A: SLOT 1 ships occupied (Lantern Moth), SLOT 2 ships occupied (Patch Drone), SLOT 3 ships EMPTY (per §4 — required variant). The empty-state markup is itself a structural example codex consumes.
  - Region B codex cells are exactly 30, indexed 0..29. Cells 0–11 ship discovered (with placeholder names per §4); cells 12–29 ship unrevealed (per §4 — required variant).
  - Region C completion segments are exactly 4: 25/50/75/100. Tier 1 ships reached (data-reached="true"), tiers 2-4 ship un-reached (data-reached="false").
  - Region D slate text is a single placeholder line; codex binds.
  - Glass panes, lantern string, and hanging vines live inside data-region="frame" — codex will not rebind them, they ship as-is.

Mobile / narrow viewport: at viewport width < 720px, the codex grid collapses to 3-column × 4-row = 12 visible cells (retain the same data-cell-index attribute scheme but hide cells 12-29 with `display: none` under the breakpoint). Perch row stays 3-column but perch labels shrink to 9px. Completion strip stacks tier name above fill bar instead of inline. Slate moves below codex, full-width, replacing the lantern string's anchor (lantern string hides under reduced viewport). Glass panes hide under 720px (atmospheric chrome cuts on mobile).

==========================================
6. AMBIENT MOTION (subtle, looped, atmosphere-grade)
==========================================

Motion reads as atmosphere, never attention-grab. ALL animations must be gated by:
  @media (prefers-reduced-motion: reduce) { ...all animations: none; ...all transforms: none; }

Three motion systems — no more:

  A) LANTERN STRING BULB GLOW PULSE:
     Each of the 3 lantern bulbs in Region D pulses warm amber bloom intensity ±8% over a 4s ease-in-out infinite cycle, staggered (each bulb has its own random animation-delay 0-2.5s so the three are never synchronized). Implement via per-bulb CSS keyframes with inline `style="animation-delay: 1.4s"` randomized at output time. Reduced-motion fallback: bulbs stay at fixed mid-intensity (62% bloom).

  B) PERCH UNDER-RIM DRIFT:
     Each occupied perch's amber under-rim warmth (the warm bounce light implied by --amber drop-shadow under the perch substrate) drifts ±6% opacity over 6s ease-in-out, staggered per perch (each has its own 0-3s random animation-delay so the three are never synchronized). Empty perch (Slot 3) does NOT animate. Reduced-motion fallback: under-rim warmth stays at fixed mid value.

  C) GLASS-PANE RAIN DROP FALL:
     Each of the 3-4 raindrops on each glass pane translates vertically top-to-bottom across the pane, 1.4-2.2s per fall, randomized phase per drop. Stroke --sky tinted at 22% opacity, 8-14px long, 1px wide. Drops fade out at the bottom (opacity → 0 in last 15% of travel) and re-enter at the top with a random delay 0.3-1.1s. Reduced-motion fallback: drops rendered statically at fixed positions (no translateY animation), forming a still rain-drop pattern on the glass.

NO bouncing icons. NO fast pulses. NO color cycling. NO particle systems. NO scroll-triggered effects. NO mouse-follow effects. NO casino reveal flourishes. NO confetti. NO discovery-trigger flash. NO companion idle animations (companion sprites in this artifact are static silhouettes — animated companion sprites are a Phaser-scene concern, not a panel concern).

If you find yourself wanting to add a fourth motion system — STOP. Three is the cap.

==========================================
7. TECHNICAL CONTRACT
==========================================

Output ONE self-contained HTML file. Structure:

  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Companion Habitat</title>
    <style>
      :root {
        --ink: #080a12;
        --ink-soft: #10131f;
        --panel: rgba(9, 17, 28, 0.9);
        --panel-soft: rgba(19, 32, 45, 0.82);
        --line: rgba(132, 247, 213, 0.22);
        --line-strong: rgba(132, 247, 213, 0.52);
        --mint: #84f7d5;
        --sky: #79d9ff;
        --coral: #ff8c8c;
        --amber: #ffca7a;
        --violet: #9aa2ff;
        --text: #ecfff8;
        --text-mute: rgba(236, 255, 248, 0.68);
        --time-of-day: 0.85;
      }
      /* ...all other CSS inline, no Tailwind, no shadcn, no framework... */
    </style>
  </head>
  <body>
    <main class="habitat-panel" data-region="root" aria-label="Companion Habitat">
      <section data-region="frame" aria-hidden="true">
        <!-- wooden-frame border, glass-pane column stage-right, lantern string in Region D, hanging vines -->
      </section>
      <section data-region="perch-row" aria-label="Currently displayed companions">
        <article data-region="perch" data-slot="1" data-occupied="true">…</article>
        <article data-region="perch" data-slot="2" data-occupied="true">…</article>
        <!-- EMPTY-PERCH VARIANT — codex renders this state when state.companions.displayed[slot] === null. Reused chrome: same substrate path; removed: silhouette, name, bond bar, passive readout; replaced: mint dashed ring → line dashed ring; added: "no resident" sub-label. -->
        <article data-region="perch" data-slot="3" data-occupied="false">…</article>
      </section>
      <section data-region="codex-grid" aria-label="Companion codex">
        <header data-region="capacity-readout">12 / 30 IN THE JOURNAL</header>
        <button data-region="codex-cell" data-cell-index="0"  data-discovered="true"  data-def-id="lantern-moth">…</button>
        <!-- 30 cells total, indices 0..29; 0..11 discovered, 12..29 unrevealed -->
        <!-- UNREVEALED-CELL VARIANT — codex renders this state when state.companions.discoveredDefs does not include this cell's defId. Reused chrome: same cell border, same wooden pin; removed: name text, amber bloom, specific silhouette; added: generic silhouette at 38% opacity, "?" sub-label. -->
        <button data-region="codex-cell" data-cell-index="12" data-discovered="false" data-def-id="">…</button>
      </section>
      <section data-region="completion-strip" aria-label="Codex completion progress">
        <article data-region="completion-tier" data-tier="25"  data-reached="true">…</article>
        <article data-region="completion-tier" data-tier="50"  data-reached="false">…</article>
        <article data-region="completion-tier" data-tier="75"  data-reached="false">…</article>
        <article data-region="completion-tier" data-tier="100" data-reached="false">…</article>
      </section>
      <section data-region="slate-bond" aria-live="polite">
        two have been close to the lanterns lately.
      </section>
    </main>
  </body>
  </html>

Rules:
  - SINGLE self-contained file. Inline <style>. Inline <svg>. Zero external requests in the network panel.
  - NO <img> tags pointing anywhere. NO bitmap textures. NO base64-embedded images. NO SVG <image href> references.
  - NO Tailwind. NO shadcn. NO frameworks. NO library imports. NO Google Fonts. Use system font stack: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif. Hand-lettered serif italic on diegetic strings (companion names, tier flavor lines, slate line) uses a short stack: Georgia, "Iowan Old Style", "Hoefler Text", serif.
  - All colors as :root CSS custom properties matching the locked names above. NO new hues, NO hex codes inline outside :root, NO rgb()/hsl() values outside :root EXCEPT short-form opacity overlays of palette tokens (e.g. `rgba(255, 202, 122, 0.18)` IS allowed since it's --amber with opacity).
  - Every region present and named per §5. Every cell has data-cell-index 0..29 + data-discovered + data-def-id. Every perch has data-slot + data-occupied. Every tier has data-tier + data-reached.
  - Empty-perch state (slot 3) and unrevealed-cell state (cells 12-29) MUST be present as visible examples in the artifact, NOT documented as a future codex task. The artifact ships both alternate states with HTML-comment markup contracts above their first instances per §4.
  - Panel fills its container with `aspect-ratio: 3/2` + `width: min(92vw, 1200px)`. Internally proportioned for 1200×800. Use % everywhere internally.
  - `--time-of-day` CSS variable (0-1, default 0.85 for deep evening) drives lantern string bloom intensity, glass-pane rain-light tint, and moss-glow underline opacity. Codex will override at runtime. Document inline:
      Use `--time-of-day` in calc() expressions for lantern bloom. e.g. `filter: drop-shadow(0 0 calc(var(--time-of-day) * 8px) rgba(255,202,122,0.5))`.
      When --time-of-day = 0.0 → late afternoon (lanterns dimmer, glass panes brighter).
      When --time-of-day = 1.0 → deep night (lanterns brighter, glass panes dimmer).
      Default 0.85 = deep evening (the canonical look).
  - Accessibility:
      * `<main aria-label="Companion Habitat">`.
      * Each occupied perch has an internal aria-label combining slot + companion name + passive (e.g. "Perch I — Lantern Moth in residence, plus 2 percent rare evidence chance"). Empty perch: "Perch III — no resident".
      * Each codex cell `<button>` has accessible text via aria-label "Discovered: <companion-name>" or "Unrevealed companion, cell <N+1> of 30" depending on discovery.
      * Visible focus ring on all interactive elements: 2px --mint outline, offset 4px.
      * Color-contrast minimum 4.5:1 for primary text on its rendered background.
      * Completion strip uses aria-label "Codex completion progress" and each tier has aria-label "25 percent — the journals fill — reached" / "50 percent — the room remembers — not yet" etc.
      * Slate-bond uses aria-live="polite" so screen readers announce when codex updates the line.
  - JavaScript: NONE. Pure CSS animations. Random animation-delays per bulb/perch/raindrop embedded inline (`style="animation-delay: 1.4s"`).

==========================================
8. ANTI-SCOPE — WHAT THIS PANEL IS NOT
==========================================

This is a Glowhouse companion journal. Just a journal pinned to the inside of the Glowhouse. Read this section three times.

  - Do NOT add casino flourishes. No "DISCOVERED!" / "FOUND!" / "RARE COMPANION!" / "LEGENDARY!" copy, no foil burst, no rate readouts, no "next discovery in N" timers, no "lucky" anywhere.
  - Do NOT add "feed" / "pet" / "train" / "release" / "summon" buttons. The habitat is a passive view. Codex will wire perch-swap actions later via the data-region attributes, but the artifact ships no action buttons.
  - Do NOT add a JRPG paperdoll. There is no humanoid silhouette with companion-slot accessories radiating off it. The perches stand alone on the bench.
  - Do NOT add tooltip popovers, hover-cards, drag-drop preview ghosts, or any layered interaction chrome. Codex handles those in React.
  - Do NOT add a "search" / "filter" / "sort" control bar. The minimum-viable codex is a static view.
  - Do NOT add stat-stick tooltips, "+5 INT" copy, or any RPG-numerical-stat language. Passive readouts use diegetic copy ("+2% rare evidence chance"), not "+2 STR".
  - Do NOT add a paginated codex or "page 1 of N" controls — 30 cells fit on one screen; mobile breakpoint hides cells 12-29 cleanly without pagination chrome.
  - Do NOT add a numeric bond-percentage label anywhere. The bond bar in Region A is the entire bond representation. The slate line in Region D is the entire bond-window pity flavor.
  - Do NOT add particle systems, sparkles, lens flares, light shafts, god-rays, or any "wow effect" decoration. The systemic discipline IS the wow.
  - Do NOT include any text in any language other than English on this panel (UI surfaces are exempt from the squiggle-only rule per `reference_gemini_label_quirk.md` — this panel is a UI surface, not background art).
  - Do NOT detail individual companion silhouettes beyond cozy outline + 1 amber pip. The legibility unit (silhouette + name + 1 pip) is the rule. No facets, no glints, no radial reflections, no fur texture, no internal anatomy.
  - Do NOT use any color outside the locked --palette tokens. Tone with opacity. No new hues invented for "discovery rarity" or "tier completion celebration."
  - Do NOT add a moon, stars, distant skyline through the glass panes — the panes show ONLY a faint --sky tint plus the single --violet pinpoint specified, nothing else.
  - Do NOT animate companion silhouettes. They are static. Companion idle animations are a Phaser-scene concern (the in-zone perch sprites in `glowhouse-interior` will animate; the panel does not).
  - Do NOT animate anything outside the three systems in §6 (lantern bulb pulse, perch under-rim drift, raindrop fall).
  - Do NOT add a top banner or header copy ("Companion Habitat v1" / "Your Companions"). The panel speaks through its diegetic objects, not titles.
  - Do NOT add any text that frames discovery as "your reward" or "you found a creature!" — the journal records who has come around, not who you've collected.
  - Do NOT include music/audio elements — audio is a separate workstream.

If you find yourself wanting to add chrome, decoration, signage, or "polish details" — STOP. The Glowhouse-journal discipline IS the brief.

==========================================
9. SELF-EVALUATION RUBRIC (apply before returning)
==========================================

Score yourself out of 16 before returning the artifact. If under 14, redo before delivering.

Composition (4):
  [ ] Four-region structure (perches / codex grid / completion strip / slate-bond) reads at a glance — eye lands on the perches first, scans down to the codex, ends on the slate line within 2 seconds
  [ ] Three perches are visually parallel (same overall footprint, same label hierarchy) but use THREE DISTINCT substrate types (moss-tin / lantern-hook / blanket-shelf) per §4 — no perch looks repeated
  [ ] Codex grid is 6×5 = 30 cells, evenly spaced, with cells 0-11 discovered + cells 12-29 unrevealed clearly readable as two distinct visual states
  [ ] Completion strip and slate are visually distinct from the codex grid (different surface treatments — wax-paper vs potting-bench vs slate) so the four regions never blur together

Palette + atmosphere (4):
  [ ] No color outside :root palette tokens appears in computed styles (verified by sampling rendered pixels in devtools)
  [ ] No pure white anywhere — lantern bloom, glass highlights, raindrop streaks, slate chalk strokes all palette-tinted
  [ ] Lantern-amber is the dominant warmth; --mint moss-glow is the only secondary accent; --violet appears ONCE as a faint atmospheric pinpoint through the rightmost glass pane; --coral appears nowhere
  [ ] Glass panes contribute a faint cool tint stage-right without competing with the amber lantern across the rafter (rim/key/fill light recipe respected); rain-drop animation reads as wet without becoming a particle system

Identity (4):
  [ ] Glowhouse-journal read: wooden potting bench + planter trough + hanging vines + glass panes + lantern rafter + slate-board read as the inside of the village's greenhouse, not a UI panel imported from another genre
  [ ] No casino chrome anywhere — no rates, no spins, no "DISCOVERED!" copy, no foil burst, no rarity-tier celebration
  [ ] Bond meter rendered ONLY as a thin --mint progress bar (no number) under each occupied perch + a single hand-lettered slate line in Region D — no bond percentage anywhere
  [ ] No paperdoll humanoid silhouette, no JRPG stat sheet, no Tamagotchi action buttons, no Animal-Crossing-style customization grid

Technical (4):
  [ ] File is fully self-contained — devtools network panel shows zero external requests
  [ ] All regions tagged with `data-region` attributes per §5; all 30 cells have data-cell-index 0..29 + data-discovered + data-def-id; all 3 perches have data-slot + data-occupied; all 4 tiers have data-tier + data-reached
  [ ] EMPTY-PERCH variant (slot 3) and UNREVEALED-CELL variant (cells 12-29) BOTH ship as visible examples with HTML-comment markup contracts above their first instances per §4 / §5 (this is the lesson from the Dispatch Locker shot — alternate states are required, not deferred)
  [ ] `--time-of-day` variable verifiably shifts lantern bloom + moss-glow + glass-pane tint when changed in devtools (test at 0.0, 0.5, 1.0); `prefers-reduced-motion: reduce` correctly disables all three animation systems; HTML validates with no console errors; mobile breakpoint at < 720px collapses codex grid + slate + hides glass panes/lantern correctly per §5

==========================================
10. WHAT NOT TO DO
==========================================

  - Do not produce alternate variants or options. Land the single perfection version.
  - Do not default to Tailwind or shadcn even if asked elsewhere — inline CSS only, hand-written, no utility classes.
  - Do not invent lore, captions, or diegetic copy beyond the placeholder strings specified in §4 (companion names, tier flavor lines, slate line). Codex binds real strings at runtime; the artifact only needs ship-grade placeholders.
  - Do not add a top-of-file "Here's a stunning take on..." preamble or any commentary in the artifact response. Ship the artifact, nothing else.
  - Do not use emoji or icon fonts.
  - Do not use box-shadow stacks as a substitute for layered SVG composition. The perches + cells + lantern string + glass panes + vines are genuinely composed of stacked SVG paths and CSS gradients, not faked depth via shadow tricks.
  - Do not add a "view source," "here's how it works," or in-artifact comment block describing the design. Code comments are fine; visible meta-content is not.
  - Do not include music, audio, <video>, <audio>, <iframe>, or any embedded media element.
  - Do not add a "loading…" overlay, splash, or pre-render state.
  - Do not add hover effects beyond the cell :hover state specified in §4. The perches do not have hover effects; the slate does not have hover effects; the lantern string does not have hover effects.
  - Do not add click handlers, drag-drop handlers, or any JavaScript interactivity. Codex will wire React handlers via the data-region attributes after handoff.
  - Do not add any text that frames the panel as "your collection" or "you found these!" — the journal records who has come around the village, not who the player has captured.
  - Do not animate companion silhouettes inside the panel. They are static. (Animated companion sprites live in the Phaser scene at glowhouse-interior perch points, not on this panel.)

Now produce the artifact.
```

---

## Asset path notes (for codex follow-up after Claude.ai delivers)

- **Save the raw HTML output** to `visuals/generated/claude-ai/companion_habitat_v1_raw.html`. Run the 16-point rubric pass before promoting.
- **Wire-in target**: codex translates the panel into a React component at `src/ui/panels/CompanionHabitatPanel.tsx`. The component opens when the player interacts with the in-zone Habitat object inside the `glowhouse-interior` zone (registered via a NEW `HUB_ZONE_REGISTRY` panel trigger added in slice 0.20 — separate from the existing "Planter Table" trigger which continues to open the `greenhouse` panel).
- **State binding contract** (slice 0.18 / 0.20):
  - `data-region="perch"` × 3 binds to `state.companions.displayed[slot]` → `getCompanionInstance(state, instanceId)` → `getCompanionDefinition(defId)`. Renders empty-state when `displayed[slot] === null` per the empty-perch contract shipped in the artifact.
  - `data-region="codex-cell"` × 30 iterates `getAllCompanionDefinitions()` (length = 30 at EA-ship; 12 at first-ship will simply leave cells 12-29 in unrevealed state since their defIds don't exist yet — codex handles this gracefully).
  - `data-region="capacity-readout"` displays `${state.companions.discoveredDefs.length} / ${getAllCompanionDefinitions().length} IN THE JOURNAL`.
  - `data-region="completion-tier"` × 4 computes via `discoveredDefs.length / allDefs.length` thresholds at 0.25 / 0.5 / 0.75 / 1.0; sets `data-reached` accordingly. Each tier grants its capped permanent bonus per `HYBRID_ROADMAP_2026_05_07.md` numbers (+8% across all four tiers, ~+2% per tier).
  - `data-region="slate-bond"` text is selected from a small library of bond-state flavor lines keyed off `state.companions.recentBondActivity` (e.g. low recent activity → "the room has been quiet"; mid → "two have been close to the lanterns lately"; high → "every perch is occupied tonight"). Slice 0.20 ships ~6 lines; slice 0.21 expands.
- **Time-of-day hook**: codex exposes `setProperty('--time-of-day', value)` on the panel root from the open-panel context. For v1, the value passes through from the same `--time-of-day` variable already driving the home-screen plate + Dispatch Locker.
- **Reduced-motion**: scene-level user setting mirrors by toggling a class on the panel root (`document.documentElement.dataset.reducedMotion`).
- **Anchor verification**: codex programmatically reads each `<section data-region="…">` bbox from the rendered DOM during slice 0.20 implementation and confirms structural integrity before promotion. Each cell's `data-cell-index` must be unique and span 0..29.
- **Mobile breakpoint**: at viewport width < 720px, codex respects the artifact's collapsed grid behavior (3×4 = 12 visible cells). No additional mobile-specific rework needed in slice 0.20.
- **Empty-perch + unrevealed-cell variants**: the artifact ships both alternate states as visible examples per the lesson from `project_dispatch_locker_v1.md`. Codex inherits the empty-perch and unrevealed-cell markup directly from the artifact; no additional authoring required.

## Why this prompt is shaped the way it is

- **Sections 2–3 (palette + tone)** are pasted verbatim from `visuals/STYLE_GUIDE.md` and the locked memory `reference_style_lock.md`. Precision-prompt rule: paste the locked preamble, never paraphrase.
- **Section 4 (composition)** is granular at material-vocabulary level per `feedback_prompt_precision.md` — every visible feature is named with concrete material vocabulary (wooden potting bench, moss-lined tin, brass lantern hook, folded wool blanket, glass pane weeping rain, hanging vine, slate-board, wooden pin). Numeric amplitude bounds applied where atmospheric effects matter (`feedback_claude_ai_atmospheric_amplitude.md`): lantern bloom ±8% over 4s with 0-2.5s per-bulb stagger; perch under-rim drift ±6% over 6s with 0-3s per-perch stagger; raindrop fall 1.4-2.2s with 0.3-1.1s re-entry delay.
- **Section 5 (layout)** is precise so Claude.ai doesn't compose its own layout. Anchor-zone discipline (introspectable `data-region` rectangles + concrete %-coords) lifted directly from the Rainline Plate / Atlas Map / Dispatch Locker prompts.
- **Section 6 (motion)** caps at three systems with explicit reduced-motion fallbacks per the project-wide motion contract.
- **Section 8 (anti-scope)** is repeated 3× for the fiction-protective rules (no casino chrome, no JRPG paperdoll, no Tamagotchi feed/pet buttons, no rate readouts) per the lesson from prior shots: Claude.ai will be tempted to over-detail when the surface is recognized as "creature collection UI" because that genre's training data is heavy with Pokémon-style stat sheets and gacha-banner art. The Glowhouse-journal discipline must be enforced at the prompt level.
- **Section 9 (rubric)** asks Claude.ai to self-score against the 16-point evaluation framework before returning. Forces a self-review pass that catches obvious misses — proven effective on Atlas v1 (16/16), Rainline Plate v1 (~14/16), Dispatch Locker v1 (15/16).
- **Empty-perch + unrevealed-cell variants are mandatory ship contracts**, not nice-to-haves. The lesson from `project_dispatch_locker_v1.md` was that the Locker shipped only the canonical hero state and never demonstrated the empty-pedestal branch — codex now has to author that markup blind. The Companion Habitat artifact is required to ship both alternate states inline as visible examples with HTML-comment markup contracts above their first instances.
- **Diegetic English allowed** on this panel because per `reference_gemini_label_quirk.md`, info surfaces (maps, boards, schedules, panels, journals) are exempt from the squiggle-only rule. Companion names, tier flavor lines, slate line, capacity readout, and perch labels can all use real English. Background plate signage stays squiggle-only — but this panel is not background plate.

**Return: one HTML file. Single attempt. Land it.**
