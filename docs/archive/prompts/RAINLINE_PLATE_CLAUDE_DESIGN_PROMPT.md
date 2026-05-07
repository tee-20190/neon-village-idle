# Rainline Commons — Home-Screen Backdrop Plate — Claude.ai Artifact Brief

**Target:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt.
**Output:** one self-contained HTML file with inline CSS and inline SVG. No external dependencies. Live previewable in the artifact pane.
**Drop-in target:** codex composites the painted-equivalent SVG plate into the Phaser scene at depth `-10`, below the building sprite layer. Sprite anchors composite OVER this plate; the plate must leave them clear.
**Save Claude.ai's HTML output to:** `visuals/generated/claude-ai/rainline_plate_v1_raw.html`
**Post-receipt eval:** apply the 16-point self-rubric in §9; then run the project-wide visual evaluation pattern documented in `reference_claude_ai_design_tier` (target ≥14/16 to ship). Below ≥14: redo before delivery.

---

## Paste this into Claude.ai (verbatim, top to bottom)

```
You are designing the home-screen BACKDROP PLATE for NEON VILLAGE, a cozy expedition-idle game shipping to Steam Early Access mid-2027. This plate is the emotional anchor of the entire game — every reactivity beat (lit windows shifting, lanterns swaying, an expedition return, a Watershed event) lands against this surface. The player will look at this image more than any other surface in the game. It must be Steam-screenshot-grade.

The fiction: Rainline Commons is the player's first village — a hillside cluster of repurposed tenements terraced up a wet slope, rain-soaked, lantern-lit, lived-in. Warm windows mean people are home. Reference adjacencies for legibility and retention discipline: Rusty's Retirement (UX hand), Chillquarium / Ropuka (collection-cozy), Bongo Cat (legibility unit). NOT Cyberpunk 2077, NOT Stray, NOT Blade Runner, NOT pixel-art. The mood is cozy, weird, mildly suspicious; lived-in, never clinical; raining, always raining.

This is a one-shot brief: produce one self-contained HTML artifact with inline CSS and inline SVG. No alternates. Land it.

==========================================
1. WHAT THIS PLATE IS (one paragraph)
==========================================

A 16:9 systemic SVG plate of the Rainline Commons skyline at deep evening, viewed across a wet asphalt foreground band toward a fog-shrouded hillside of stacked tenement silhouettes pierced by warm-amber window pinpricks, with lantern-string garlands strung between near rooftops and faint diagonal rain falling across the whole composition. The plate is a BACKDROP — building sprites composite OVER it at fixed anchor zones, so several rectangles in the lower frame must contain ZERO building silhouettes. The plate IS the village's sky, distance, mid-mass, garlands, and reflective foreground. It is not a painting; it is a stack of SVG paths and CSS gradients, programmatically composed so codex can introspect, swap, and retint individual layers.

==========================================
2. LOCKED PALETTE (do not introduce new hues)
==========================================

These hex codes are committed in src/index.css and every shipped asset. Use these only. Tone with opacity, never with new hues. Define them on :root as CSS custom properties matching these exact names:

  --ink            #080a12   deepest sky, deep-shadow silhouette
  --ink-soft       #10131f   mid-shadow, far-distance silhouette body
  --panel          rgba(9, 17, 28, 0.9)     panel base (decorative use only on this plate)
  --panel-soft     rgba(19, 32, 45, 0.82)   panel hover (decorative use only)
  --mint           #84f7d5   lantern-cable bloom, faint moss shimmer, reflective puddle highlight
  --sky            #79d9ff   wet-asphalt cool reflection, distant fog tint at horizon
  --coral          #ff8c8c   FORBIDDEN on this plate (reserved for active expedition state elsewhere)
  --amber          #ffca7a   THE ONE WARMTH — every lit window, every lantern bulb, every reflection of warmth
  --violet         #9aa2ff   distant signal pylon rim, deepest fog tint at far ridgeline
  --text           #ecfff8   N/A on this plate (no text)
  --text-mute      rgba(236,255,248,0.68)   N/A on this plate
  --line           rgba(132, 247, 213, 0.22)
  --line-strong    rgba(132, 247, 213, 0.52)

LIGHT recipe:
  Key:    warm amber from windows + warm amber bloom on lantern bulbs.
  Fill:   cool teal/sky-blue from atmospheric depth-fade haze.
  Rim:    violet tint at far ridgeline, fading to fog.
  Bounce: mint shimmer on wet asphalt foreground (lantern-cable color reflecting off wet surface).
  No coral. No white. No red. No magenta.

NEGATIVE LIST (hard rejects):
  No pure white surfaces — not in fog, not in window highlights, not in rain streaks, not in moon glow.
  No chrome, no mirror polish, no clinical white-LED light.
  No saturated red, no hot pink, no gold, no neon-magenta or neon-purple.
  No cyan rim-lighting on architecture (the cyberpunk-2077 cliché — banned).
  No circuit-board facade detail. No holograms. No HUD elements.
  No characters, no NPCs, no faces, no people.
  No text, no signage, no English letterforms anywhere — including on distant billboards, including hand-lettered overlays, including watermarks.
  No emoji, no icon fonts, no bitmap textures, no <img> tags.
  No particle systems, no sparkles, no lens flares, no "wow effects."
  No painterly brushwork — this is systemic SVG, not paint.

==========================================
3. TONE ANCHORS
==========================================

YES:
  Hillside-tenement-in-blue-fog. Warm-window pinpricks against teal mist. Lantern-amber as the ONLY warmth in a cool field. Depth-fade haze dissolving distant rooftops into atmosphere. Wet-asphalt foreground mirroring the warm-window pattern above. Monumental silhouette over architectural detail. Lit-window pattern as the legibility unit. Lantern-string garlands as foreground accent. Vertical hillside stacking giving compositional verticality even within a 16:9 landscape frame. Reflective ground plane doubling every light source.

NO:
  Chrome megacity. Cyan rim-lights. Circuit-board facades. Oversaturated commercial sci-fi. Sepia post-apocalyptic decay. Daytime. Painterly brushwork. Particle-effect noise. Neon-purple/magenta. Anything Blade Runner, anything anime, anything clinical, anything dry.

The world: corporations failed. Their infrastructure got repurposed. The villagers patched it together and strung up lanterns. It is raining. It is almost always raining. The mood is COZY, not grim. Warm windows mean people are home.

==========================================
4. COMPOSITION BRIEF (material-vocabulary granularity)
==========================================

The legibility unit IS the rule, not the starting point. A building is composed of:
  - one silhouette path (clean SVG <path>, no jagged hand-drawn edges, varied roof crowns and antenna nubs for character)
  - one window grid (programmatic SVG <rect> array, or CSS repeating-grid pattern, with 5-9 cols × 4-12 rows depending on building scale)
  - one selectively-lit window subset: ~30-50% of windows lit, at THREE intensities — bright (#ffca7a at 95% opacity, with subtle drop-shadow bloom), medium (#ffca7a at 65%, no bloom), dim (#ffca7a at 30%, no bloom). Distribution must look human-random, not algorithmic-uniform — clusters of lit windows, dark stretches, one or two top-floor lit-only towers.

Compose the plate in 6 stacked z-depth layers, back to front:

  LAYER 0 — sky / atmosphere (full-frame, lowest z):
    Vertical CSS linear-gradient: --ink #080a12 at top edge → --ink-soft #10131f at mid → faint --sky #79d9ff at 8% opacity blended into the lower sky band where the city haze meets the air. Optional very faint distant moon glow as a soft radial-gradient at upper-third right, --violet at 6% opacity, no hard edge. No stars.

  LAYER 1 — distant ridgeline silhouettes (~15-25% opacity, top 30-50% of frame, behind everything):
    Stacked tenement honeycombs receding into atmospheric fog. Smallest window grid (4×6 cells per building). Heavy horizontal fog haze (linear-gradient overlay --sky tinted, mix-blend-mode: screen at low opacity) so the ridgeline DISSOLVES into the sky gradient — no hard horizon line. Two faint twin signal pylons rim-lit with --violet at 22% opacity, top of frame, far horizon. Layer 1 silhouettes MAY pass behind the sprite anchor zones (clear-zone applies only to mid/near silhouettes).

  LAYER 2 — mid hillside cluster (the signature mass, the eye-catch):
    The Rainline Commons hillside body. 5-8 stacked tenement silhouettes terraced up the slope — taller, fuller window grids (6-9 cols × 6-12 rows), full warm-window pepper density at the three intensities described above. This is where the eye lands. The silhouette mass has subtle vertical stagger — terraced like a hillside, not a flat skyline. Soft amber bloom around clusters of lit windows (CSS filter: drop-shadow(0 0 6px rgba(255,202,122,0.35)) on the lit-window groups). Rooftops are clean SVG paths with character (water tanks, stovepipes, patched antennas as small silhouette nubs — never detailed, just shape). MUST RESPECT the sprite anchor clear zones in §5 — no Layer 2 silhouette overlaps any anchor box.

  LAYER 3 — near rooftop crowns + lantern garlands (foreground accent):
    Two or three near rooftop silhouettes peeking up from the lower edge of the mid layer (just rooflines + antennas + balcony rail dots). Strung between them and across the upper foreground: 2-3 lantern-string garlands. Each garland = SVG <path> dashed cable arc + 5-9 amber bulbs (small <circle> or <rect> with rounded corners, fill --amber at 95%, plus an outer drop-shadow bloom in --amber at 30% opacity for warm halo). One garland strung high across the upper-third (closer to viewer, slightly larger bulbs, sharper). One garland mid-height (smaller, softer bloom). Optional third deeper still. Garlands do NOT overlap the sprite anchor zones in §5.

  LAYER 4 — wet asphalt / canal foreground band (bottom 15-20% of frame):
    Reflective surface mirroring the Layer 2 + Layer 3 light pattern above. Implementation: vertical linear-gradient from --ink at the top of the band → --ink-soft at the bottom, overlaid with a SECOND copy of the lit-window cluster pattern as faint vertically-flipped + blurred reflections at 18-28% opacity, plus 4-8 mint-tinged ripple highlights (small horizontal ellipses, --mint at 35%, slight blur) suggesting puddle disturbance from rain. The band must clearly read as WET — atmospheric, not glassy. The transition from Layer 2 silhouette feet into Layer 4 wet ground is an important compositional seam: blur the meeting line, no hard edge.

  LAYER 5 — atmospheric overlay (full-frame, highest z under sprite layer):
    Faint diagonal mist gradient (subtle, upper-left to lower-right, --sky at 4-8%). Rain streaks: 50-90 SVG <line> elements, --sky tinted, 6-12px long, 0.7-1.4px stroke, 18-28% opacity, all parallel at consistent ~14° angle (upper-left to lower-right), animated translateY top-to-bottom (0.6-1.2s per fall, randomized phase per streak). Final overlay: a soft amber bloom radial-gradient anchored at each lantern-garland midpoint to ensure the garland warmth reads through the rain.

Mark-making rules: silhouettes are CLEAN SVG paths (no jagged hand-drawn edges — this is architecture, not weather). Windows are crisp <rect> elements with optional `filter: drop-shadow` for amber bloom. Fog is LAYERED CSS linear-gradients with `mix-blend-mode: screen` or `multiply` softening. NO photographic textures. NO emoji. NO bitmap images.

==========================================
5. LAYOUT (precise zones + sprite anchor clear zones)
==========================================

Plate aspect: 16:9, designed against a 1920×1080 reference resolution. The plate fills its container; codex scales at runtime. All positions specified as PERCENTAGES of the plate, not pixels.

Container behavior:
  body { width: 100vw; height: 100vh; overflow: hidden; margin: 0; background: var(--ink); }
  .plate { position: absolute; inset: 0; aspect-ratio: 16/9; }
  Use `aspect-ratio: 16/9` on the plate root; if viewport is non-16:9, the plate maintains aspect with `transform: scale(...)` from `transform-origin: center` to behave like CSS object-fit: cover. (Codex will adapt; just make sure the plate is internally proportioned for 1920×1080 and uses % everywhere internally.)

SPRITE ANCHOR CLEAR ZONES (mandatory — Layer 2 mid silhouettes and Layer 3 garlands must NOT overlap these rectangles):

Each anchor MUST be present in the DOM as an invisible div with `pointer-events: none; visibility: hidden` (so codex can introspect and verify clear-zone integrity). All percentages are %-of-plate. Values copied verbatim from `PAINTED_HIT_ZONES` in src/village/VillageScene.ts — these are the canonical sprite footprints; do not adjust.

  <div data-anchor="solder-nook"   style="position:absolute; left:3.0%;  top:33.0%; width:32.0%; height:36.0%;"></div>
  <div data-anchor="lantern-gate"  style="position:absolute; left:43.0%; top:28.0%; width:16.0%; height:25.0%;"></div>
  <div data-anchor="project-board" style="position:absolute; left:69.2%; top:34.0%; width:13.0%; height:26.0%;"></div>
  <div data-anchor="glowhouse"     style="position:absolute; left:81.5%; top:32.0%; width:18.0%; height:39.0%;"></div>

Spatial reading (so the composition aligns with the village fiction):
  - Solder Nook is the LEFT anchor — a wide low workshop hugging the left edge.
  - Lantern Gate sits CENTER, slightly upper-mid — the plaza exit, tallest of the cluster.
  - Project Board sits CENTER-RIGHT, just inboard of the Glowhouse.
  - Glowhouse is the FAR-RIGHT anchor — tall greenhouse mass at the right edge, the largest footprint.
  Tier-3 overlays (skylights on Glowhouse, beacon on Lantern Gate, switchyard on Project Board) sit INSIDE their parent footprints — no additional clear zones needed.

Rules:
  - Layer 2 mid-cluster silhouettes must NOT place a building body inside any anchor rectangle. Compose Layer 2 around them — the silhouettes terrace UP the hillside on either side and BEHIND the anchors, with the anchor rectangles reading as "open atmospheric space" in the painted plate.
  - Layer 1 distant ridgeline silhouettes MAY pass behind anchor zones (they're far enough to read as background even when the sprite covers part of them).
  - Layer 3 garlands must route around anchor zones. The lantern-string garlands string between near rooftops on the OUTER hillside flanks (left & right of center), arcing across the top portion of the frame in a way that does NOT cross any anchor box.
  - Layer 4 wet-asphalt band sits below all anchor rectangles; safe zone.

Visualize the clear zones as four empty rectangular doorways in the hillside that the painted plate must respect — sprites will composite into those doorways at runtime.

==========================================
6. AMBIENT MOTION (subtle, looped, atmosphere-grade)
==========================================

Motion reads as atmosphere, never attention-grab. ALL animations must be gated by:
  @media (prefers-reduced-motion: reduce) { ...all animations: none; ...all transforms: none; }

Three motion systems:

  A) WINDOW FLICKER:
     Random subset of lit windows fade ±15% opacity over 3-7s per cycle, staggered (each lit window has its own random animation-delay, 0-6s). NOT synchronized — must look like independent rooms with independent lives. Implement via CSS keyframes with per-window inline `animation-delay` randomized at output time. Reduced-motion fallback: lit windows remain at fixed mid-intensity (75% opacity).

  B) RAIN STREAKS:
     50-90 diagonal lines translating top-to-bottom across the full frame, 0.6-1.2s per fall, randomized phase per streak. Stroke --sky tinted at 18-28% opacity, 6-12px long, 0.7-1.4px wide, ~14° angle. Reduced-motion fallback: streaks rendered statically at fixed positions (no translateY animation), forming a still rain-pattern texture.

  C) LANTERN GARLAND SWAY:
     Subtle `transform: rotate(-1deg) ↔ rotate(1deg)` on each garland's <g> element, 4-6s ease-in-out infinite, staggered per garland (each garland has its own random animation-delay 0-3s, slightly different duration to prevent visible synchronization). Bulbs flicker amber bloom intensity ±8% over 3s per bulb, also staggered. Reduced-motion fallback: garlands static at 0deg, bulbs at fixed 95% opacity.

NO bouncing icons. NO fast pulses. NO color cycling. NO particle systems. NO scroll-triggered effects. NO mouse-follow effects.

==========================================
7. TECHNICAL CONTRACT
==========================================

Output ONE self-contained HTML file. Structure:

  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Rainline Commons</title>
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
    <main class="plate" aria-label="Rainline Commons skyline" data-region="root">
      <section data-layer="0" data-region="sky">…</section>
      <section data-layer="1" data-region="distant-ridgeline">
        <g data-building="ridge-01" data-layer="1">…</g>
        …
      </section>
      <section data-layer="2" data-region="mid-cluster">
        <g data-building="hillside-01" data-layer="2">…</g>
        …
      </section>
      <section data-layer="3" data-region="near-rooftops-and-garlands">
        <g data-building="near-01" data-layer="3">…</g>
        <g data-garland="upper" data-layer="3">…</g>
        …
      </section>
      <section data-layer="4" data-region="wet-asphalt">…</section>
      <section data-layer="5" data-region="atmospheric-overlay">…</section>
      <div data-anchor="solder-nook"   style="position:absolute; left:3.0%;  top:33.0%; width:32.0%; height:36.0%; pointer-events:none; visibility:hidden;"></div>
      <div data-anchor="lantern-gate"  style="position:absolute; left:43.0%; top:28.0%; width:16.0%; height:25.0%; pointer-events:none; visibility:hidden;"></div>
      <div data-anchor="project-board" style="position:absolute; left:69.2%; top:34.0%; width:13.0%; height:26.0%; pointer-events:none; visibility:hidden;"></div>
      <div data-anchor="glowhouse"     style="position:absolute; left:81.5%; top:32.0%; width:18.0%; height:39.0%; pointer-events:none; visibility:hidden;"></div>
    </main>
  </body>
  </html>

Rules:
  - SINGLE self-contained file. Inline <style>. Inline <svg>. Zero external requests in the network panel.
  - NO <img> tags pointing anywhere. NO bitmap textures. NO base64-embedded images. NO SVG <image href> references.
  - NO Tailwind. NO shadcn. NO frameworks. NO library imports. NO Google Fonts (no visible text on the plate; system font stack is fine for the empty `<title>` element only).
  - All colors as :root CSS custom properties matching the locked names above. NO new hues, NO hex codes inline outside :root, NO rgb()/hsl() values outside :root EXCEPT short-form opacity overlays of palette tokens (e.g. `rgba(255, 202, 122, 0.35)` IS allowed since it's --amber with opacity).
  - Every building wrapped in `<g data-building="<id>" data-layer="<0-5>">` so codex can introspect.
  - All four sprite anchor `<div data-anchor="<name>">` zones present in the DOM as specified in §5.
  - Plate fills viewport: `body { width:100vw; height:100vh; overflow:hidden; margin:0; }`. Plate maintains 16:9 internally with aspect-ratio + transform-origin centering for non-16:9 viewports.
  - `--time-of-day` CSS variable (0-1, default 0.85 for deep evening) drives sky gradient + lit-window glow intensity. Codex will override at runtime. Document this inline:
      Use `--time-of-day` in calc() expressions for sky gradient opacity stops and amber-window opacity multiplier. e.g. `opacity: calc(var(--time-of-day) * 0.95)` on lit windows; sky gradient stops shift via `color-mix()` or layered gradients keyed off the variable.
      When --time-of-day = 0.0 → late afternoon (sky lighter, windows dimmer).
      When --time-of-day = 1.0 → deep night (sky darker, windows brighter).
      Default 0.85 = deep evening (the canonical look).
  - Accessibility: `<main aria-label="Rainline Commons skyline">`. All decorative SVG elements `aria-hidden="true"`. No interactive controls on this plate.
  - JavaScript: NONE. Pure CSS animations. If you need to randomize animation-delays per window/streak, embed them inline in the markup (`style="animation-delay: 2.4s"` per element).

==========================================
8. ANTI-SCOPE — WHAT THIS PLATE IS NOT
==========================================

This is a BACKDROP. Just a backdrop. Read this section three times.

  - Do NOT add UI elements. No buttons, no menus, no HUD, no panels, no copy, no tooltips, no logo, no badges, no version numbers.
  - Do NOT add characters, NPCs, faces, people, or animals.
  - Do NOT paint or use rasterized backgrounds. Every visual element is an SVG path or a CSS gradient. No <canvas>, no bitmap textures, no SVG <image>, no base64 PNG/JPG.
  - Do NOT use any color outside the locked --palette tokens. Tone with opacity. No new hues invented for "atmospheric depth" or "lantern variety."
  - Do NOT add particle systems, sparkles, lens flares, light shafts, god-rays, fireworks, fireflies, or any "wow effect" decoration. The systemic SVG discipline IS the wow.
  - Do NOT include any text, signage, English copy, or readable letterforms anywhere on the plate. (Diegetic English is reserved for info surfaces — maps, boards, schedules — not the home backdrop.) That includes watermarks, "designed by," version stamps, and any in-fiction signage.
  - Do NOT detail individual buildings beyond silhouette + window grid + occasional rooftop nub (water tank, antenna, balcony rail dot). The legibility unit (silhouette + window grid + lit subset) is the rule. No facade detail, no balcony glazing, no awnings, no doorways, no street-level detail.
  - Do NOT place a building silhouette inside any of the four sprite anchor rectangles in §5. Layer 2 must compose AROUND them.
  - Do NOT add a moon disc, stars, constellations, satellites, drones, aircraft, or any sky object beyond the optional faint moon-glow radial mentioned in Layer 0.
  - Do NOT add reflections in puddles of objects that aren't actually overhead (the wet-asphalt band reflects what's above it, period).
  - Do NOT animate anything outside the three systems in §6 (window flicker, rain streaks, garland sway).

If you find yourself wanting to add detail, decoration, signage, characters, particles, or chrome — STOP. The systemic discipline is the brief.

==========================================
9. SELF-EVALUATION RUBRIC (apply before returning)
==========================================

Score yourself out of 16 before returning the artifact. If under 14, redo before delivering.

Composition (4):
  [ ] Hillside-honeycomb mass clearly readable at 50% browser zoom (silhouettes terrace, do not flatten into a single block)
  [ ] Warm-amber pinpricks visible against teal field at thumbnail (320×180) scale — eye finds the cluster within 1 second
  [ ] All 4 sprite anchor zones empty of Layer 2 building silhouettes and Layer 3 garlands
  [ ] Depth-fade haze causes Layer 1 ridgeline to dissolve into sky gradient — no hard horizon line visible

Palette + atmosphere (4):
  [ ] No color outside :root palette tokens appears in computed styles (verified by sampling a few rendered pixels in devtools)
  [ ] No pure white anywhere — fog, rain, window highlights, moon glow are all palette-tinted
  [ ] Lantern-amber is the ONLY warmth on the plate; no second warm hue introduced
  [ ] Wet-asphalt foreground band mirrors at least 6 distinct lit-window reflections, reads as wet (atmospheric, not glassy)

Identity (4):
  [ ] Lantern-string garlands present in Layer 3, sway animation under 6s loop, do NOT cross any anchor zone
  [ ] Plate reads as cozy + inhabited (warm windows = "people are home"), not grim or empty
  [ ] Vertical hillside stagger present — Layer 2 mass is terraced, not a flat skyline
  [ ] No characters, no faces, no people, no signage, no English text anywhere

Technical (4):
  [ ] File is fully self-contained — devtools network panel shows zero external requests
  [ ] All buildings tagged with `data-building` and `data-layer` attributes; all 4 sprite anchor divs present and correctly positioned
  [ ] `--time-of-day` variable verifiably shifts sky and window glow when changed in devtools (test at 0.0, 0.5, 1.0)
  [ ] `prefers-reduced-motion: reduce` correctly disables all three animation systems; HTML validates with no console errors

==========================================
10. WHAT NOT TO DO
==========================================

  - Do not produce alternate variants or options. Land the single perfection version.
  - Do not default to Tailwind or shadcn even if asked elsewhere — inline CSS only, hand-written, no utility classes.
  - Do not invent lore, captions, or copy. The plate is silent.
  - Do not add a top-of-file "Here's a stunning take on..." preamble or any commentary in the artifact response. Ship the artifact, nothing else.
  - Do not use emoji or icon fonts.
  - Do not use box-shadow stacks as a substitute for layered SVG composition. The plate is genuinely composed of stacked layers, not faked depth via shadow tricks.
  - Do not add a "view source," "here's how it works," or in-artifact comment block describing the design. Code comments are fine; visible meta-content is not.
  - Do not include music, audio, <video>, <audio>, <iframe>, or any embedded media element.
  - Do not add a "loading…" overlay, splash, or pre-render state.
  - Do not add hover effects, click handlers, or any interactivity. The plate is a passive background.

Now produce the artifact.
```

---

## Asset path notes (for codex follow-up after Claude.ai delivers)

- **Save the raw HTML output** to `visuals/generated/claude-ai/rainline_plate_v1_raw.html`. Run the 16-point rubric pass before promoting.
- **Wire-in target**: replaces the in-Phaser programmatic `drawVillage()` chrome at depth `-10` per `BACKDROP_PIVOT_DESIGN_VERDICT.md` Architecture A. Sprite layer remains untouched.
- **Anchor verification**: codex should programmatically read each `<div data-anchor>` bbox from the rendered DOM and confirm none overlap with `BUILDING_RENDER_DEFS` anchors before promotion.
- **Time-of-day hook**: expose as `setProperty('--time-of-day', value)` on the plate root from the Phaser scene, driven by in-game Watershed clock or kept static at `0.85` for v1.
- **Reduced-motion**: scene-level user setting can mirror by toggling a class on the plate root (`document.documentElement.dataset.reducedMotion`).

Plate provenance: this is the third Claude.ai flagship surface (after title screen and atlas world map). Apply the same evaluation pattern documented in `reference_claude_ai_design_tier`.

**Return: one HTML file. Single attempt. Land it.**
