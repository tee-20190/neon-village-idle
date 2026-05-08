# Dispatch Locker — In-Zone Panel Surface — Claude.ai Artifact Brief

**Target:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt.
**Output:** one self-contained HTML file with inline CSS and inline SVG. No external dependencies. Live previewable in the artifact pane.
**Drop-in target:** codex composites this panel as the in-zone Dispatch Locker surface inside the `lantern-gate-plaza` zone (per `docs/SLICE_HUB_M1_ZONE_REGISTRY.md`). Opens when the player interacts with the Locker object inside the Lantern Gate. Codex translates `<section data-region="…">` blocks to React panel components and binds them to `state.drops` per `docs/slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md`.
**Save Claude.ai's HTML output to:** `visuals/generated/claude-ai/dispatch_locker_v1_raw.html`
**Post-receipt eval:** apply the 16-point self-rubric in §9; then run the project-wide visual evaluation pattern documented in `reference_claude_ai_design_tier`. Target ≥14/16 to ship. Below 14: redo before delivery.
**Provenance:** week-1 flagship in the hybrid roadmap asset queue (`docs/HYBRID_ROADMAP_2026_05_07.md` §"What ships next from this lock" #3). Authored 2026-05-08. Followed in week 2 by Companion Habitat, week 3 by Atlas Evidence Ledger, week 4 by Unified Reveal/Frame Styleboard, week 5 by Sister-Chain Anchor Scenelet.

---

## Paste this into Claude.ai (verbatim, top to bottom)

```
You are designing the DISPATCH LOCKER panel for NEON VILLAGE, a cozy expedition-idle game shipping to Steam Early Access mid-2027. The Dispatch Locker is the in-zone surface where the player views the equipment their expedition crews have brought back — it lives inside the Lantern Gate, the village's dispatch building. This is the player's first contact with the entire Drops loop (capped probabilistic equipment from passive expedition returns). It is a flagship surface — Steam-screenshot-grade — and the emotional reveal language for every drop the player will ever see lands against this chrome.

The fiction: Rainline Commons is a hillside village patched together from repurposed corporate infrastructure. The Lantern Gate is its dispatch building — strung with amber bulbs, half tin and half tarp. Behind the dispatch lectern, in the back room, the crews stow what they bring back from beyond the rainline. That back room IS the Dispatch Locker. It is a salvage cubby, lantern-lit, lived-in, never clinical. Reference adjacencies for legibility and retention discipline: Rusty's Retirement (UX hand), Chillquarium / Ropuka (cozy reveal language — the anti-casino), Bongo Cat (legibility unit). NOT loot-grind UI, NOT slot-machine chrome, NOT MMO inventory paperdoll. The mood is cozy, salvaged, slightly damp; warm amber against deep ink; the kind of room where the lantern keeper hangs their lens on a peg before bed.

This is a one-shot brief: produce one self-contained HTML artifact with inline CSS and inline SVG. No alternates. Land it.

==========================================
1. WHAT THIS PANEL IS (one paragraph)
==========================================

A 3:2 in-zone panel showing the contents of the village's expedition locker. Three equipped pedestals at the top — Lens, Kit, Charm — diegetic objects on small wooden shelves, the actual modifier surfaces the crews use on dispatch. Below them, a pegboard inventory grid showing the un-equipped drops the player owns (each cubby is a small wooden hook + slot for one Drop instance). Below that, a wax-paper SET COMPLETION STRIP showing in-progress sets (e.g. "Canal Memory — 2 of 4"). At the bottom, a small chalkboard with a single hand-lettered diegetic line covering the PITY meter as flavor — never a number, always a sentence ("the crew's been bringing back small things lately"). The whole panel is the inside of the Lantern Gate's back room — wooden pegboard, tin shelves, amber lantern light, faint condensation on the small slatted window stage-left. The player is standing in that room. The panel IS the room, framed.

This is a UI surface, not a backdrop. Codex will bind the equipped pedestals, inventory cubbies, set strip, and chalkboard line to live state. Your job is to ship the chrome — every cubby populated with PLACEHOLDER content (small hand-built SVG icon + 2-line label) that codex will swap for real per-drop renders. The structure must be data-bindable; the chrome must be ship-grade.

==========================================
2. LOCKED PALETTE (do not introduce new hues)
==========================================

These hex codes are committed in src/index.css and every shipped asset. Use these only. Tone with opacity, never with new hues. Define them on :root as CSS custom properties matching these exact names:

  --ink            #080a12   deepest shadow, locker interior void, deep cubby back wall
  --ink-soft       #10131f   mid-shadow, pegboard body, cubby panels
  --panel          rgba(9, 17, 28, 0.9)     panel surface base (the locker frame)
  --panel-soft     rgba(19, 32, 45, 0.82)   panel hover / secondary surface (cubby hover state, set-strip background)
  --mint           #84f7d5   primary accent — equipped-state ring, set-completion progress, hairline dividers, set-strip wax seal lit edge
  --sky            #79d9ff   cool atmospheric tint behind the slatted window, cool side of any rim light
  --coral          #ff8c8c   FORBIDDEN on this panel (reserved for active-expedition warning state elsewhere — never appears in the locker)
  --amber          #ffca7a   THE ONE WARMTH — every lit lantern pip on the pegboard, every "occupied" cubby glow, every reflection of warmth, the chalkboard hand-letter ink tone via amber-on-ink mix
  --violet         #9aa2ff   rare-tier rarity tag accent on equipped pedestals only; nowhere else
  --text           #ecfff8   primary readout — slot labels, cubby labels, set names, chalkboard line
  --text-mute      rgba(236,255,248,0.68)   secondary readout — modifier flavor text, sub-labels, "empty" cubby state
  --line           rgba(132, 247, 213, 0.22)
  --line-strong    rgba(132, 247, 213, 0.52)

LIGHT recipe:
  Key:    warm amber from a single overhead lantern bulb stage-right (above the chalkboard) plus three smaller amber pips along the pegboard rail; warm amber bloom around every equipped pedestal.
  Fill:   cool sky-blue seeping through the slatted window stage-left at very low opacity (the rain outside).
  Rim:    violet ONLY on the rarity-tag chip of an equipped pedestal whose drop is Rare+; nothing else gets violet.
  Bounce: mint shimmer on the set-completion progress fill and on hairline dividers between regions.
  No coral. No white. No red. No magenta.

NEGATIVE LIST (hard rejects):
  No pure white surfaces — not in lantern bloom, not in pedestal highlights, not in window light, not in chalkboard chalk strokes (chalk is amber-tinted).
  No chrome, no mirror polish, no clinical white-LED light.
  No saturated red, no hot pink, no gold, no neon-magenta or neon-purple.
  No cyan rim-lighting on the locker chrome (the cyberpunk-2077 cliché — banned).
  No casino tropes: no spinning reels, no "ROLL!" or "WIN!" copy, no jackpot-style frames, no foil burst graphics, no flashy rarity explosions, no "rates" or "drop-chance %" copy on this panel — that surface lives elsewhere if at all.
  No characters, no NPCs, no faces, no people.
  No modal dialogs, no "claim" buttons, no "confirm?" overlays — the locker is a passive view of state, not a collect screen.
  No emoji, no icon fonts, no bitmap textures, no <img> tags, no SVG <image href> references, no base64-encoded images.
  No particle systems, no sparkles, no lens flares, no "wow effects."
  No painterly brushwork — this is systemic SVG + hand-built vector chrome, not paint.

==========================================
3. TONE ANCHORS
==========================================

YES:
  Salvage-cubby. Wooden pegboard with small iron hooks. Tin-strip shelving. Amber lantern bulb on a frayed cloth cord. A folded wool blanket draped over the corner of one pedestal. Small chalkboard with hand-lettered amber chalk. Wax-paper roll across the set-completion strip, hand-stamped with seal marks for completed sets. A slatted window stage-left, rain-blue light leaking in low. Faint condensation. Lived-in. Quiet. The crew has been here. They left a few things on the pegboard before going out again.

NO:
  Loot-grind chrome. Foil burst rarity explosions. Slot-machine reels. "OPEN!" / "REVEAL!" / "CLAIM!" buttons. Treasure-chest gold sparkles. Diablo-style pixel grids of stat-stick tooltips. MMO paperdoll figure with gear slots radiating off a torso. Gacha-game banner art. Anything that says "you just won."

The world: corporations failed. Their infrastructure got repurposed. The villagers patched it together. The crews bring back what they find. The locker is where it goes. The mood is COZY, never grim, never gleeful. Drops are remembered, not celebrated.

==========================================
4. COMPOSITION BRIEF (material-vocabulary granularity)
==========================================

The legibility unit IS the rule. The panel reads in 4 horizontal regions, top to bottom, all framed by the locker's wooden interior:

  REGION A — EQUIPPED PEDESTALS ROW (top ~28% of panel height):
    Three small wooden display pedestals side by side, evenly spaced, each ~26-28% of panel width with ~6% gaps. Each pedestal is a hand-built SVG composition:
      - Pedestal base: a flat wooden shelf path, tinted --ink-soft with a faint --amber under-rim warmth (warm bounce from the lantern). Subtle wood-grain implied by 2-4 horizontal stroke lines at --line opacity.
      - Display object: a hand-built SVG icon centered on the shelf. THREE distinct silhouette families, one per slot:
          * LENS (left): a small disk + ring — diegetically the kind of optical instrument crews use to read distant signals. Silhouette only, --ink fill, with one --amber pinpoint highlight at the disk center (the lit lens).
          * KIT (center): a small folded toolkit silhouette — diegetically a pouch with two tool handles emerging. --ink fill with one --amber buckle highlight.
          * CHARM (right): a small pendant on a cord silhouette — diegetically the small good-luck object every crew member carries. --ink fill with one --amber pendant glow.
      - Slot label: small caps SVG <text> in Inter 11px, --text-mute, centered above the pedestal: "LENS" / "KIT" / "CHARM".
      - Drop name placeholder: hand-lettered serif italic SVG <text> beneath the pedestal, --text 13px, centered: e.g. "Signal Lens (canal-grade)". Codex will bind this to the equipped DropInstance name; placeholder text shipped in artifact.
      - Modifier readout placeholder: 11px --text-mute below the drop name: e.g. "+5% rare evidence chance". Codex binds to rolled modifier value.
      - Rarity tag chip: a small rounded-rect chip in the upper-right corner of the pedestal, 32×14px, with the rarity tier in 9px small-caps. Common = --text-mute fill rgba; Uncommon = --mint at 60% fill; Rare = --mint at 100% fill; Epic = --mint stroke + --violet inner glow at 40%; Legendary = --amber at 100% fill with --amber 30% bloom drop-shadow. Default placeholder shows "RARE" with the Rare styling.
      - Equipped-state ring: a 1px --mint dashed ring tracing the pedestal silhouette at --line-strong opacity. Always present on pedestals with a drop equipped.
      - Empty-state variant: if codex passes empty, the pedestal renders with the slot label + a single dim --ink-soft hexagonal placeholder shape + the sub-label "stowed" in --text-mute italic. Document the empty-state markup in an HTML comment so codex knows the contract.
    Subtle warm bloom around each pedestal: CSS `filter: drop-shadow(0 0 8px rgba(255, 202, 122, 0.18))` on the pedestal <g>.

  REGION B — INVENTORY PEGBOARD GRID (middle ~38% of panel height):
    A single rectangular pegboard panel, --ink-soft fill with a fine pinhole grid pattern (CSS `background-image: radial-gradient(circle, rgba(132,247,213,0.12) 0.8px, transparent 1px) 0 0 / 14px 14px` or equivalent SVG <pattern>). Embedded in the pegboard: an 8-column × 3-row inventory grid of small cubbies. Each cubby is a 56×56px square with a 1px --line interior border, a small iron-hook silhouette at the top-center (4×8px --ink-soft path), and a placeholder content area for the Drop icon.
      - 24 cubbies total. PLACEHOLDER CONTENT for the artifact: render the first 11 cubbies as occupied (each shows a tiny amber dot for "lit" + a 1-line cubby label like "Pith Charm" in 9px --text-mute italic at the bottom edge); render the remaining 13 cubbies as empty (just the hook silhouette + a faint --ink fill).
      - Occupied cubby has a subtle --amber drop-shadow bloom (drop-shadow(0 0 4px rgba(255,202,122,0.25))).
      - Hover state on cubbies (CSS-only, :hover): cubby background fades to --panel-soft, a 1px --mint stroke appears at --line-strong, and the cubby label transitions from --text-mute to --text. Codex will wire click handlers; the artifact only ships the visual state.
      - Each cubby in the DOM as `<button data-cubby-index="N" data-occupied="true|false" data-instance-id="N">`. Codex binds.
      - Pegboard frame: a 2px --ink-soft rounded-rect border around the whole pegboard, with two small wooden mounting brackets in the upper corners (small SVG paths, --ink-soft fill).
    Above the pegboard, aligned right: a single hand-lettered SVG <text> capacity readout in Inter 11px small-caps, --text-mute: "11 / 24 STOWED".

  REGION C — SET COMPLETION STRIP (next ~20% of panel height):
    A horizontal wax-paper strip rendered as a long thin rounded-rect, --panel-soft fill with a subtle 1px --line stroke. ~92% of panel width, centered, ~70px tall. Inside the strip, two stacked set rows:
      - Row 1: "CANAL MEMORY" small-caps Inter 11px --text-mute on the left; a 4-segment progress bar mid-strip (each segment 22% of strip-width minus gaps); 2 of 4 segments filled --mint at full opacity, 2 empty at --line opacity; on the right, a small wax-seal SVG glyph at 30% opacity (sealed) for the 0 completed sets so far. Diegetic flavor: one short hand-lettered amber italic line in 11px --text-mute right of the seal: "the canal still remembers".
      - Row 2: "EMBER ROUTE" with all 4 segments empty at --line opacity (no pieces yet); seal glyph rendered at 8% opacity (faint silhouette). Flavor line: "no pieces yet — patient".
    Set rows are separated by a 1px --line dashed hairline.
    Both set names + flavor lines are placeholder text; codex binds to live set state. Document in an HTML comment that the artifact ships 2 placeholder set rows and codex iterates the set list at runtime.

  REGION D — CHALKBOARD PITY-FLAVOR LINE (bottom ~14% of panel height):
    A small chalkboard-style rectangle pinned to the lower-right of the panel interior, ~38% of panel width × full Region D height minus padding. --ink fill with a 1px --line-strong rounded-rect border and a faint --amber-tinted chalk-dust overlay (CSS `background: radial-gradient(ellipse at center, rgba(255,202,122,0.06), transparent 70%)`). Inside: a single hand-lettered amber-chalk line in serif italic SVG <text>, 14px, centered, in --amber at 78% opacity: "the crew's been bringing back small things lately." This text is THE ONLY pity-meter representation. No number anywhere. Codex will bind this string to a small library of pity-state flavor lines.
    Left of the chalkboard, in Region D's remaining width: empty space — the LANTERN bulb hangs into this space from above on a frayed cord. Render the lantern as a small SVG group: a 4px wide amber bulb with a soft amber bloom (drop-shadow(0 0 6px rgba(255,202,122,0.5))), suspended by a 1px --ink-soft stroked vertical line that originates from the upper edge of the panel interior and ends at the bulb. The bulb sits ~75% down through Region D vertically. This is the ONE light source on the panel chrome.

The locker frame itself: the entire panel is wrapped in a 6-8px wooden-frame border — render as nested rounded-rects in --ink-soft outer, --ink inner, with a 1px --line-strong inner-glow at the top edge (the lantern catching the upper frame). Stage-left of the panel interior: a small slatted window, ~10% of panel width × ~28% of panel height, anchored mid-left near Regions A/B boundary. Five horizontal slats rendered as 1px --line strokes; behind them a faint --sky at 12% opacity gradient suggesting cool rain-light leaking in. The window is decoration, not interactive — pure atmosphere.

Mark-making rules: every locker chrome element is a CLEAN SVG path or a hand-built CSS gradient. Pegboard pinhole pattern is SVG <pattern> or CSS background. NO photographic textures. NO emoji. NO bitmap images. Every cubby is data-bindable via attributes, not by visual position alone.

==========================================
5. LAYOUT (precise zones + data-region anchors)
==========================================

Panel aspect: 3:2, designed against a 1200×800 reference resolution. The panel renders centered in the viewport over a dimmed scene backdrop, with codex providing the dim-overlay layer (the artifact ships the panel only — no background dimming).

Container behavior:
  body { margin: 0; padding: 0; background: var(--ink); display: grid; place-items: center; min-height: 100vh; }
  .locker-panel { position: relative; width: min(92vw, 1200px); aspect-ratio: 3/2; background: var(--panel); border-radius: 14px; overflow: hidden; }

Vertical region anchors (% of panel height, top to bottom):
  A — Equipped pedestals row:        2.5% → 30%
  B — Inventory pegboard grid:       32% → 70%
  C — Set completion strip:          71% → 86%
  D — Chalkboard pity-flavor line:   87% → 98%

Horizontal slatted window: anchored at left:2.5%, top:24%, width:9%, height:28% (overlaps the boundary between Regions A and B on the far-left edge — purely atmospheric overlay).

Lantern bulb: anchored at left:88%, top:0%, width:1%, suspended on a vertical cord ending at top:92% (bulb sits in Region D right side).

Each region MUST be present in the DOM as `<section data-region="<name>">…</section>` so codex can introspect and translate to React. Region names:

  data-region="root"               → outer .locker-panel
  data-region="frame"              → wooden-frame border + slatted window + lantern bulb (decorative chrome)
  data-region="equipped-row"       → Region A (3 pedestals)
  data-region="equipped-pedestal"  → each pedestal (3 instances), each with data-slot="lens|kit|charm"
  data-region="inventory-grid"     → Region B (pegboard wrapper)
  data-region="inventory-cubby"    → each cubby (24 instances), each with data-cubby-index + data-occupied + data-instance-id
  data-region="capacity-readout"   → "11 / 24 STOWED" line above pegboard
  data-region="set-strip"          → Region C wrapper
  data-region="set-row"            → each set row (2 instances), each with data-set-id="canal-memory|ember-route"
  data-region="set-progress-segment" → each progress segment (4 per row, 8 total), each with data-filled="true|false"
  data-region="chalkboard-pity"    → Region D chalkboard
  data-region="lantern-bulb"       → the suspended lantern (so codex can wire animation seed if desired)

Anchor verification rectangles: codex will programmatically read each region's bbox to confirm structural integrity. All regions must be inspectable via `document.querySelector('[data-region="…"]').getBoundingClientRect()`.

Rules:
  - Region A pedestals are evenly spaced. Each pedestal is `<article data-region="equipped-pedestal" data-slot="…">` with internal `<text data-field="drop-name">`, `<text data-field="modifier-readout">`, `<div data-field="rarity-tag">`. Codex binds these.
  - Region B pegboard cubbies are exactly 24, indexed 0..23. Even if codex passes a smaller inventory, the artifact ships 24 visible cubbies with placeholder occupancy as specified above.
  - Region C set rows are exactly 2 in the artifact. Codex iterates at runtime.
  - Region D chalkboard text is a single placeholder line; codex binds.
  - The slatted window and lantern bulb live inside data-region="frame" — codex will not rebind them, they ship as-is.

Mobile / narrow viewport: at viewport width < 720px, the panel collapses to 2-column inventory grid (12 visible cubbies instead of 24, retain the same data-cubby-index attribute scheme but hide cubbies 12-23 with `display: none` under the breakpoint). Pedestal row stays 3-column but pedestal labels shrink to 9px. Set strip stacks set name above progress bar instead of inline. Chalkboard moves below pegboard, full-width, replacing the lantern bulb's anchor (lantern hides under reduced viewport).

==========================================
6. AMBIENT MOTION (subtle, looped, atmosphere-grade)
==========================================

Motion reads as atmosphere, never attention-grab. ALL animations must be gated by:
  @media (prefers-reduced-motion: reduce) { ...all animations: none; ...all transforms: none; }

Three motion systems — no more:

  A) LANTERN BULB GLOW PULSE:
     The single suspended lantern bulb in Region D pulses warm amber bloom intensity ±8% over a 4s ease-in-out infinite cycle. Implement via CSS keyframes on the bulb element's `filter: drop-shadow(...)` opacity. Reduced-motion fallback: bulb stays at fixed mid-intensity (62% bloom).

  B) EQUIPPED PEDESTAL DRIFT:
     Each pedestal's amber under-rim warmth (the warm bounce light implied by --amber drop-shadow under the shelf) drifts ±6% opacity over 6s ease-in-out, staggered per pedestal (each has its own 0-3s random animation-delay so the three are never synchronized). Implement via per-pedestal CSS keyframes with inline `style="animation-delay: 1.4s"` randomized at output time. Reduced-motion fallback: under-rim warmth stays at fixed mid value.

  C) WINDOW SLAT RAIN-LIGHT BREATH:
     The cool --sky tint behind the slatted window slowly breathes opacity 9% ↔ 14% over a 7s ease-in-out infinite loop. Suggests rain outside without animating any rain streak inside the locker (this is an interior — rain stays implied, not rendered). Reduced-motion fallback: tint stays at 11%.

NO bouncing icons. NO fast pulses. NO color cycling. NO particle systems. NO scroll-triggered effects. NO mouse-follow effects. NO casino reveal flourishes. NO confetti. NO drop-rate "spin." NO loot-trigger flash.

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
    <title>Dispatch Locker</title>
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
    <main class="locker-panel" data-region="root" aria-label="Dispatch Locker">
      <section data-region="frame" aria-hidden="true">
        <!-- wooden-frame border, slatted window, lantern bulb on cord -->
      </section>
      <section data-region="equipped-row" aria-label="Equipped expedition gear">
        <article data-region="equipped-pedestal" data-slot="lens">…</article>
        <article data-region="equipped-pedestal" data-slot="kit">…</article>
        <article data-region="equipped-pedestal" data-slot="charm">…</article>
      </section>
      <section data-region="inventory-grid" aria-label="Stowed equipment">
        <header data-region="capacity-readout">11 / 24 STOWED</header>
        <button data-region="inventory-cubby" data-cubby-index="0" data-occupied="true" data-instance-id="…">…</button>
        <!-- 24 cubbies total, indices 0..23 -->
      </section>
      <section data-region="set-strip" aria-label="Set completion">
        <article data-region="set-row" data-set-id="canal-memory">…</article>
        <article data-region="set-row" data-set-id="ember-route">…</article>
      </section>
      <section data-region="chalkboard-pity" aria-live="polite">
        the crew's been bringing back small things lately.
      </section>
    </main>
  </body>
  </html>

Rules:
  - SINGLE self-contained file. Inline <style>. Inline <svg>. Zero external requests in the network panel.
  - NO <img> tags pointing anywhere. NO bitmap textures. NO base64-embedded images. NO SVG <image href> references.
  - NO Tailwind. NO shadcn. NO frameworks. NO library imports. NO Google Fonts. Use system font stack: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif. Hand-lettered serif italic on diegetic strings (drop names, set flavor lines, chalkboard line) uses a short stack: Georgia, "Iowan Old Style", "Hoefler Text", serif.
  - All colors as :root CSS custom properties matching the locked names above. NO new hues, NO hex codes inline outside :root, NO rgb()/hsl() values outside :root EXCEPT short-form opacity overlays of palette tokens (e.g. `rgba(255, 202, 122, 0.18)` IS allowed since it's --amber with opacity).
  - Every region present and named per §5. Every cubby has data-cubby-index 0..23 + data-occupied. Every pedestal has data-slot. Every set row has data-set-id.
  - Panel fills its container with `aspect-ratio: 3/2` + `width: min(92vw, 1200px)`. Internally proportioned for 1200×800. Use % everywhere internally.
  - `--time-of-day` CSS variable (0-1, default 0.85 for deep evening) drives lantern bulb glow intensity and pegboard pinhole-pattern opacity. Codex will override at runtime. Document inline:
      Use `--time-of-day` in calc() expressions for lantern bloom intensity. e.g. `filter: drop-shadow(0 0 calc(var(--time-of-day) * 8px) rgba(255,202,122,0.5))`.
      When --time-of-day = 0.0 → late afternoon (lantern dimmer, slatted window brighter).
      When --time-of-day = 1.0 → deep night (lantern brighter, slatted window dimmer).
      Default 0.85 = deep evening (the canonical look).
  - Accessibility:
      * `<main aria-label="Dispatch Locker">`.
      * Each pedestal has an internal aria-label combining slot + drop name + rarity + modifier (e.g. "Lens — Signal Lens (canal-grade), Rare, +5% rare evidence chance"). Empty pedestals: "Lens — empty slot".
      * Each cubby `<button>` has accessible text via aria-label "Stowed: <drop-name>" or "Empty cubby N" depending on occupancy.
      * Visible focus ring on all interactive elements: 2px --mint outline, offset 4px.
      * Color-contrast minimum 4.5:1 for primary text on its rendered background.
      * Set strip uses aria-label "Set completion progress" and each set row has aria-label "Canal Memory: 2 of 4 pieces" / "Ember Route: 0 of 4 pieces".
      * Chalkboard uses aria-live="polite" so screen readers announce when codex updates the line.
  - JavaScript: NONE. Pure CSS animations. Random animation-delays per pedestal/cubby embedded inline (`style="animation-delay: 1.4s"`).

==========================================
8. ANTI-SCOPE — WHAT THIS PANEL IS NOT
==========================================

This is a salvage-cubby. Just a salvage-cubby. Read this section three times.

  - Do NOT add casino flourishes. No spinning reels, no "ROLL!" or "WIN!" or "REVEAL!" copy, no jackpot frame, no foil burst graphics, no rate readouts, no "next drop in N" timers, no "lucky" anywhere.
  - Do NOT add "claim" / "open" / "confirm" buttons. The locker is a passive view. Codex will wire equip/unequip/refine actions later via the data-region attributes, but the artifact ships no action buttons.
  - Do NOT add a paperdoll figure. There is no humanoid silhouette with gear slots radiating off it. The pedestals stand alone on shelves.
  - Do NOT add tooltip popovers, hover-cards, drag-drop preview ghosts, or any layered interaction chrome. Codex handles those in React.
  - Do NOT add a "search" / "filter" / "sort" control bar. The minimum-viable locker is a static view.
  - Do NOT add stat-stick tooltips, comparison readouts, "+5 STR" copy, or any RPG-numerical-stat language. Modifier readouts use diegetic copy ("+5% rare evidence chance"), not "+5 STR".
  - Do NOT add a paginated inventory or "page 1 of N" controls — 24 cubbies fit on one screen.
  - Do NOT add particle systems, sparkles, lens flares, light shafts, god-rays, or any "wow effect" decoration. The systemic discipline IS the wow.
  - Do NOT include any text in any language other than English on this panel (UI surfaces are exempt from the squiggle-only rule per `reference_gemini_label_quirk.md` — this panel is a UI surface, not background art).
  - Do NOT detail individual pedestal objects beyond silhouette + 1 amber highlight + rarity chip. The legibility unit (silhouette + chip + label triplet) is the rule. No facets, no glints, no radial reflections.
  - Do NOT use any color outside the locked --palette tokens. Tone with opacity. No new hues invented for "rarity variety."
  - Do NOT add a moon, stars, distant skyline through the slatted window — the window shows ONLY a faint --sky tint, nothing else.
  - Do NOT animate anything outside the three systems in §6 (lantern bulb pulse, pedestal under-rim drift, slatted-window rain-light breath).
  - Do NOT add a top banner or header copy ("Dispatch Locker v1" / "Welcome back, Captain"). The panel speaks through its diegetic objects, not titles.
  - Do NOT include music/audio elements — audio is a separate workstream.

If you find yourself wanting to add chrome, decoration, signage, or "polish details" — STOP. The salvage-cubby discipline IS the brief.

==========================================
9. SELF-EVALUATION RUBRIC (apply before returning)
==========================================

Score yourself out of 16 before returning the artifact. If under 14, redo before delivering.

Composition (4):
  [ ] Four-region structure (pedestals / pegboard / set-strip / chalkboard) reads at a glance — eye lands on the pedestals first, scans down to the set strip, ends on the chalkboard line within 2 seconds
  [ ] Three pedestals are visually parallel (same shelf footprint, same chip placement, same label hierarchy) — no pedestal looks "winning" or "primary"
  [ ] Inventory grid is 8×3 = 24 cubbies, evenly spaced, with 11 occupied + 13 empty placeholder distribution clearly readable
  [ ] Set strip and chalkboard are visually distinct from the pegboard (different surface treatments — wax-paper vs pinhole vs chalkboard) so the four regions never blur together

Palette + atmosphere (4):
  [ ] No color outside :root palette tokens appears in computed styles (verified by sampling rendered pixels in devtools)
  [ ] No pure white anywhere — lantern bloom, pedestal highlights, chalk strokes, window light all palette-tinted
  [ ] Lantern-amber is the dominant warmth; --violet appears ONLY on a Rare+ pedestal rarity chip; --coral appears nowhere
  [ ] Slatted window contributes a faint cool tint stage-left without competing with the amber lantern stage-right (rim/key/fill light recipe respected)

Identity (4):
  [ ] Salvage-cubby read: pegboard + iron hooks + tin shelves + wax-paper set strip + chalkboard read as a back-room of a working dispatch building, not a UI panel imported from another genre
  [ ] No casino chrome anywhere — no rates, no spins, no "REVEAL!" copy, no foil burst, no jackpot frame, no pity-counter number
  [ ] Pity meter rendered ONLY as a single hand-lettered amber chalkboard line in the corner — no number, no progress bar, no countdown
  [ ] No characters, no faces, no people, no paperdoll figure, no humanoid silhouette anywhere

Technical (4):
  [ ] File is fully self-contained — devtools network panel shows zero external requests
  [ ] All regions tagged with `data-region` attributes per §5; all 24 cubbies have data-cubby-index 0..23 + data-occupied; all 3 pedestals have data-slot; all 2 set rows have data-set-id
  [ ] `--time-of-day` variable verifiably shifts lantern bloom + pegboard pattern opacity when changed in devtools (test at 0.0, 0.5, 1.0)
  [ ] `prefers-reduced-motion: reduce` correctly disables all three animation systems; HTML validates with no console errors; mobile breakpoint at < 720px collapses inventory grid + chalkboard correctly per §5

==========================================
10. WHAT NOT TO DO
==========================================

  - Do not produce alternate variants or options. Land the single perfection version.
  - Do not default to Tailwind or shadcn even if asked elsewhere — inline CSS only, hand-written, no utility classes.
  - Do not invent lore, captions, or diegetic copy beyond the placeholder strings specified in §4 (drop names, set names, flavor lines, chalkboard line). Codex binds real strings at runtime; the artifact only needs ship-grade placeholders.
  - Do not add a top-of-file "Here's a stunning take on..." preamble or any commentary in the artifact response. Ship the artifact, nothing else.
  - Do not use emoji or icon fonts.
  - Do not use box-shadow stacks as a substitute for layered SVG composition. The pedestals + cubbies + lantern + window are genuinely composed of stacked SVG paths and CSS gradients, not faked depth via shadow tricks.
  - Do not add a "view source," "here's how it works," or in-artifact comment block describing the design. Code comments are fine; visible meta-content is not.
  - Do not include music, audio, <video>, <audio>, <iframe>, or any embedded media element.
  - Do not add a "loading…" overlay, splash, or pre-render state.
  - Do not add hover effects beyond the cubby :hover state specified in §4. The pedestals do not have hover effects; the chalkboard does not have hover effects; the lantern does not have hover effects.
  - Do not add click handlers, drag-drop handlers, or any JavaScript interactivity. Codex will wire React handlers via the data-region attributes after handoff.
  - Do not add any text that frames the panel as "your reward" or "you found this!" — the locker is where the crew puts what they brought back, not a personalized loot screen.

Now produce the artifact.
```

---

## Asset path notes (for codex follow-up after Claude.ai delivers)

- **Save the raw HTML output** to `visuals/generated/claude-ai/dispatch_locker_v1_raw.html`. Run the 16-point rubric pass before promoting.
- **Wire-in target**: codex translates the panel into a React component at `src/ui/panels/DispatchLockerPanel.tsx`. The component opens when the player interacts with the in-zone Locker object inside the `lantern-gate-plaza` zone (registered via `HUB_ZONE_REGISTRY` per `docs/SLICE_HUB_M1_ZONE_REGISTRY.md` — slice 0.16 adds the new panel trigger; existing "Dispatch Lectern" trigger continues to open the expedition_gate panel separately).
- **State binding contract** (slice 0.16):
  - `data-region="equipped-pedestal"` × 3 binds to `state.drops.equipped[slot]` → `getDropInstance(state, instanceId)` → `getDropDefinition(defId)`. Renders empty-state when `equipped[slot] === null`.
  - `data-region="inventory-cubby"` × 24 iterates `state.drops.inventory` (length ≤ 24 always; if shorter, trailing cubbies render empty). `data-instance-id` is set per cubby; click handler dispatches an equip/unequip action keyed off slot compatibility.
  - `data-region="capacity-readout"` displays `${state.drops.inventory.length} / 24 STOWED`.
  - `data-region="set-row"` iterates `getAllSetDefinitions()` and computes pieces-equipped via `getActiveDropModifiers(state)`. Renders 4 segments per set with `data-filled="true|false"` per piece.
  - `data-region="chalkboard-pity"` text is selected from a small library of pity-state flavor lines keyed off `state.drops.pity.routeReturnsSinceRare / state.drops.pity.nextGuaranteedRareAt` (e.g. low ratio → "the crew's been bringing back small things lately"; mid → "they're due for something good"; high → "any return now might be the one"). Slice 0.16 ships ~6 lines; slice 0.21 expands.
- **Time-of-day hook**: codex exposes `setProperty('--time-of-day', value)` on the panel root from the open-panel context. For v1, the value passes through from the same `--time-of-day` variable already driving the home-screen plate.
- **Reduced-motion**: scene-level user setting mirrors by toggling a class on the panel root (`document.documentElement.dataset.reducedMotion`).
- **Anchor verification**: codex programmatically reads each `<section data-region="…">` bbox from the rendered DOM during slice 0.16 implementation and confirms structural integrity before promotion. Each cubby's `data-cubby-index` must be unique and span 0..23.
- **Mobile breakpoint**: at viewport width < 720px, codex respects the artifact's collapsed grid behavior. No additional mobile-specific rework needed in slice 0.16.

## Why this prompt is shaped the way it is

- **Sections 2–3 (palette + tone)** are pasted verbatim from `visuals/STYLE_GUIDE.md` and the locked memory `reference_style_lock.md`. Precision-prompt rule: paste the locked preamble, never paraphrase.
- **Section 4 (composition)** is granular at material-vocabulary level per `feedback_prompt_precision.md` — every visible feature is named with concrete material vocabulary (wooden pegboard, iron hook, tin shelf, wax-paper strip, chalkboard, slatted window), not summary mood. Numeric amplitude bounds applied where atmospheric effects matter (`feedback_claude_ai_atmospheric_amplitude.md`): lantern bloom ±8% over 4s; pedestal under-rim drift ±6% over 6s with 0-3s stagger; window-tint breath 9%↔14% over 7s.
- **Section 5 (layout)** is precise so Claude.ai doesn't compose its own layout. Anchor-zone discipline (introspectable `data-region` rectangles + concrete %-coords) lifted directly from the Rainline Plate and Atlas Map prompts.
- **Section 6 (motion)** caps at three systems with explicit reduced-motion fallbacks per the project-wide motion contract.
- **Section 8 (anti-scope)** is repeated 3× for the fiction-protective rules (no casino chrome, no paperdoll, no rate readouts) per the lesson from prior shots: Claude.ai will be tempted to over-detail when the surface is recognized as "inventory UI" because that genre's training data is heavy with loot-grind chrome. The salvage-cubby discipline must be enforced at the prompt level.
- **Section 9 (rubric)** asks Claude.ai to self-score against the 16-point evaluation framework before returning. Forces a self-review pass that catches obvious misses — proven effective on Atlas v1 (16/16) and Rainline Plate v1 (~14/16).
- **Diegetic English allowed** on this panel because per `reference_gemini_label_quirk.md`, info surfaces (maps, boards, schedules, panels) are exempt from the squiggle-only rule. Drop names, set names, capacity readout, chalkboard line, and slot labels can all use real English. Background plate signage stays squiggle-only — but this panel is not background plate.

**Return: one HTML file. Single attempt. Land it.**
