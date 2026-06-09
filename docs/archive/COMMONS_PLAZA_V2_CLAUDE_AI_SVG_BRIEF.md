> **ARCHIVED 2026-06-09** — Commons Plaza is a killed-direction surface per the 2026-05-17 WTA pivot.

# Commons Plaza v2 — Claude.ai SVG Overlay Brief (state-reactive layer)

**Status:** Authored 2026-05-09 from `docs/HUB_VISUAL_DESIGN_DIRECTION.md`. Pairs with `COMMONS_PLAZA_V2_GEMINI_RASTER_BRIEF.md` (5 painted parallax planes).

**Read first:** `docs/HUB_VISUAL_DESIGN_DIRECTION.md` for the architectural lock + reactive state expression rules. Also `reference_style_lock` palette in `src/index.css`.

**Tool:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt at ≥14/16 on the rubric in §10.

**Output:** one self-contained HTML file with inline CSS and inline SVG. No external dependencies. Live previewable in the artifact pane.

**Save Claude.ai's HTML output to:** `visuals/generated/claude-ai/commons_plaza_v2_overlay_raw.html`

**Closure note 2026-05-12:** the lifted live overlay intentionally suppresses puddle ripple rings and Project Board micro-label text in CSS because the whole-app `visual:qa` watchlist classifies them as debug-like geometry/text when visible. Treat any older clause below asking for those elements as superseded unless they are redesigned into non-debug art and revalidated.

**Drop-in target:** codex composites this overlay layer at z-index 5 in the Commons Plaza plate stack (above the Phaser canvas, below Plane 5 foreground occluders). The SVG overlay does NOT paint sky / buildings / ground / static props — those ship as raster planes from the current NB2/Gemini package. This overlay carries **state-reactive props + animated elements + diegetic English labels + rain mask** ONLY.

---

## ⬇ Paste everything below this line into Claude.ai (verbatim, top to bottom) ⬇

---

## §0 — TL;DR for the operator

You are designing the **state-reactive overlay layer** for the Commons Plaza outdoor backdrop in Neon Village (cozy expedition-idle, Steam EA mid-2027). The 5 painted parallax planes underneath are produced separately. Your job: an inline SVG layer with **5 cumulative-escalation states** (`idle | active | event-trigger | condition-applied | reduced-motion`) carrying lantern halos, animated rain, route pins, project board cards, beacon glow, puddle ripples, drone-marker positions, and dispatch crate placeholder.

**The rule:** the world responds, the camera doesn't filter. State changes are **diegetic objects** — beacons going steady, crates appearing, pennants raising, irrigation tubes filling. NEVER global tints/glows/filters layered on top.

**This is one self-contained HTML artifact.** No alternates. Land it on attempt one. Below 14/16 on the §10 rubric: redo.

---

## §1 — What this overlay is (one paragraph)

A 16:9 systemic SVG layer that sits at z-index 5 in the Commons Plaza plate stack. It paints the **state-reactive elements** — lantern bulb halos at Lantern Gate, the lantern-string bulbs hanging in the foreground, the rain mask + falling rain (occluded by Plane 5 awnings + Plane 3 architecture), pinned cards on the Project Board doorway, route-pin markers in the walk plane, beacon bloom at the gate, drone-marker positions on the Solder Nook bench, and the dispatch crate placeholder near the center walk pocket. Each element exposes named anchor regions (`data-region`, `data-state`, `data-overlay-id`) so codex can introspect and toggle per state. The overlay does NOT paint sky, distant silhouettes, mid-ground buildings, walk plane, or foreground occluders — those are raster planes painted by the current NB2/Gemini package. Your job is the *living layer* on top.

---

## §2 — Locked palette (define on `:root` exactly as named)

```
--ink            #080a12   deep background, sky reference, deep shadow
--ink-soft       #10131f   mid-shadow, mass interiors
--mint           #84f7d5   PRIMARY ACCENT — lantern cable bloom, lantern bulbs (lit), route memory pin, runoff highlights, mint moss
--sky            #79d9ff   COOL NEON — beacon trim, water ripple highlight, distant fog halo
--coral          #ff8c8c   RESERVED — appears ONLY in `active` and `event-trigger` states (expedition-active markers, return pennant); FORBIDDEN in idle and condition-applied
--amber          #ffca7a   THE ONE WARMTH — every lit lantern bulb, every window highlight, every reflected warmth on wet stone
--violet         #9aa2ff   distant pylon blink, far-ridgeline rim accent, archive-card secondary
--text           #ecfff8   diegetic English on project-board cards (hand-drawn / chalk-lettered ONLY — never Helvetica or clean sans)
--text-mute      rgba(236, 255, 248, 0.68)   secondary card text
--line           rgba(132, 247, 213, 0.22)   thin connective lines (route stringlines, rope highlights)
--line-strong    rgba(132, 247, 213, 0.52)   active connective lines
```

**Forbidden anywhere on this overlay:** pure white surfaces, chrome, mirror polish, clinical white-LED light, saturated red, hot pink, gold, neon-magenta, neon-purple, cyan rim-lighting on architecture (the cyberpunk-2077 cliché). Tone with opacity, never with new hues.

**Light recipe:**
- Key: warm amber from lantern bulbs and window highlights
- Fill: cool sky-blue from rain-wet surfaces in halos
- Rim: violet only on the distant pylon blink (Plane 1 territory; this overlay touches it only with a small SVG point)
- Bounce: mint shimmer on wet asphalt foreground (where puddle rings ride on top of Plane 4 reflections)
- Coral: only on active expedition state and event-trigger return pennant
- No white. No red. No magenta.

---

## §3 — Tone anchors

**YES (this overlay produces):** amber lantern bulbs as glass-trapped warmth (NOT halos that radiate magic-aura outward — halos are reflected light, not emanated power), sparse painterly rain streaks aligned with depth planes, drip-droplets clinging to the underside of the awning edge, pinned hand-stamped waterproof cards on the project board, route pin markers with mint stringlines connecting to a crate, gentle amber pulse on a beacon when something is mid-flight, gentle coral pennant raising when a return event fires (then settling), and drone-marker silhouettes at low alpha indicating who's home vs out. Puddle rings and micro-label text are currently suppressed in live CSS and require redesign before re-enabling.

**NO:** floating UI elements (no health bars, no XP, no pop-ups, no game-state badges), particle bursts, sparkle clouds, "MAGIC" glows, holographic billboards, screen-glow halos that span the whole frame, lens flares, falling rain rendered as full-frame uniform diagonal strokes, halos that radiate outward as fictional power rather than reflected glass-trapped light, glow filters / bloom filters / blur filters applied globally, daytime rain (it's perpetually evening), text in Helvetica or any clean sans-serif (the "AI-generated UI mockup" tell), color tints applied across the entire SVG to express state.

**Adjacency reference:** Stardew Valley pinned-card legibility × Hollow Knight City of Tears amber-window-against-cool-rain × Spiritfarer's gentle event-cue restraint × Citizen Sleeper diegetic information surfaces × Disco Elysium painterly damp.

---

## §4 — Composition brief (where each overlay element sits)

The overlay uses `viewBox="0 0 960 540"` to match the existing `HubZonePlate` contract (`src/village/HubZonePlate.tsx:97-122`). Coordinates below reference this viewBox.

### 4.1 Hanging lantern string (foreground occluder territory — but the bulbs themselves are SVG)

The Plane 5 raster paints the *string and the static bulb shells*; this overlay paints the **animated amber-bulb glow + halo + the drip droplet**. Bulbs are positioned along a slight bowing curve from `(110, 88)` to `(842, 102)`, with peaks dipping to `(290, 122)`, `(480, 116)`, `(670, 118)`. Place 6 bulbs at those approximate x-positions. Each bulb is an `<ellipse>` of `--amber` at 0.78 opacity with a small `<radialGradient>` halo extending ~28px radius at 0.30 opacity center fade.

### 4.2 Lantern Gate beacon (right-center, state-reactive)

Anchor at `(720, 240)` — the apex of the Lantern Gate arch from Plane 3. Single beacon bulb is a `<circle>` of `--amber` at 0.85 opacity with a soft `<radialGradient>` warm bloom extending ~46px radius at 0.42 opacity center. State-reactive: `idle` shows gentle pulse; `active` shows steady high-amplitude bloom; see §5.

### 4.3 Solder Nook amber slit window (left third)

Anchor at `(180, 280)` — the slit window from Plane 3. Small `<rect>` of `--amber` at 0.72 opacity with a faint glow extending ~16px at 0.24 opacity. State-reactive: `event-trigger` for craft-adjacent drops shows a brief mint spark answering from this window.

### 4.4 Glowhouse green-gold bleed (far-right rear sliver)

Anchor at `(880, 220)` to `(940, 290)` — the patched-glass roof bleed from Plane 3. A soft `<linearGradient>` of mint→amber from inside the panes outward. State stays largely idle from Commons Plaza's perspective (real Glowhouse state ships in `glowhouse-interior` plate).

### 4.5 Project Board civic doorway cards

Anchor at `(450, 320)` to `(520, 392)` — the pinned waterproof board under the awning from Plane 3. Renders 4-6 small `<rect>` cards (~24px × 16px each) pinned at slight rotations to the board, each with hand-drawn-style diegetic English text (route names, project IDs, planned/built marks). Use `--text` at 0.78 opacity with `font-family: 'Caveat', 'Patrick Hand', cursive` (or similar hand-lettered web font; if the model can't load fonts, simulate hand-lettering with slight irregular path strokes). Cards are state-reactive — see §5 for which cards appear in which state.

### 4.6 Walk-plane state objects

Reserved positions in the walk plane (lower 50% of frame, on top of Plane 4):
- **Route pin marker:** anchor at `(580, 440)`, mint stringline reaches off-screen-right toward the gate. Visible only in `active` and `event-trigger`.
- **Dispatch crate placeholder:** anchor at `(540, 460)`, footprint rectangle ~48px × 32px. Visible in `active` (closed, tagged) and `event-trigger` (newly placed, with a mint string-line still attached).
- **Drone markers:** 3 small silhouette positions on the Solder Nook bench at `(140, 380)`, `(165, 378)`, `(190, 376)`. Each is a `<rect>` ~16px × 8px. State-reactive: in `active` one or two are missing; in `idle` all three are present.
- **Return pennant:** anchor at `(720, 175)`, raises briefly during `event-trigger`, then settles back to invisible.

### 4.7 Puddle ripple rings (lower-third foreground)

3-4 puddle anchor positions in the lower-third where the wet asphalt from Plane 4 has standing water:
- `(220, 480)`, `(380, 495)`, `(580, 488)`, `(740, 490)`

Each puddle gets a `<circle>` ripple effect — concentric `--sky` strokes at decreasing opacity, expanding from 4px to ~28px radius over 1.4s, then disappearing. Triggered: gently in `idle` (one ripple every ~3-4s, randomly chosen puddle), more frequently in `active` (every ~1.5-2s), in `event-trigger` an immediate ripple at the puddle nearest the dispatch crate plus 1-2 follow-up ripples within 600ms.

### 4.8 Rain mask layer

A full-frame `<g>` containing falling rain streaks. **CRITICAL:** rain streaks must be **occluded by architecture**. Define a `<clipPath>` matching the foreground awning (Plane 5's awning edge, approximately the polygon `(800, 0) (960, 0) (960, 130) (800, 145)`) and the Lantern Gate stone arch (approximate polygon at `(640, 120) (820, 120) (810, 320) (650, 320)`). Rain elements outside those clip paths render normally; inside, rain is hidden. This is what makes rain feel material instead of a screensaver overlay.

Rain streaks: thin 2px-wide diagonal `<line>` elements at `--sky` 0.32 opacity, lengths 16-36px, animated downward at 1.4s loop. Distribute ~80 streaks across the frame for outdoor rain density. Each streak in foreground at slightly higher opacity (0.42) and slightly larger (3px wide), each in mid at 0.28 opacity, each in back at 0.18 opacity.

**Numeric amplitude bounds for rain (per `feedback_claude_ai_atmospheric_amplitude` rule):**
- Foreground rain layer: 12-18 streaks, opacity 0.42, width 3px, length 20-36px
- Mid rain layer: 30-40 streaks, opacity 0.28, width 2px, length 16-28px
- Back rain layer: 28-32 streaks, opacity 0.18, width 1.5px, length 12-22px
- Loop duration: 1.4s linear, with 6% randomized stagger per streak so they don't pulse in unison
- Rain angle: 12-15° from vertical (NOT 45° — that reads as cyberpunk neon-rain cliché)

---

## §5 — Five reactive states (cumulative escalation)

State data attribute: `data-state="idle | active | event-trigger | condition-applied | reduced-motion"` on the root `<svg>`. CSS targets each state. Each state inherits from the previous unless explicitly overridden — the cumulative-escalation contract from the existing V2 spec.

### `idle` (baseline)

Village breathing. Every element above renders at its baseline:
- Hanging lantern bulbs: gentle ~3.2s amber-glow pulse (0.62 → 0.85 opacity), staggered across the 6 bulbs
- Lantern Gate beacon: gentle ~4.0s amber pulse (0.62 → 0.85 opacity)
- Solder Nook window: steady amber, no spark
- Glowhouse bleed: steady mint→amber gradient
- Project Board cards: 4 cards visible (planned routes only, no built marks)
- Walk-plane: no route pin, no crate, all 3 drones present on Solder Nook bench, no return pennant
- Puddle ripples: 1 ripple every ~3-4s, randomly chosen puddle, gentle expansion
- Rain mask: all 3 layers active at baseline opacities and counts

### `active` (a route is mid-run)

Inherits idle, with these deltas:
- Lantern Gate beacon: pulse becomes **steady high-amplitude** (no pulse, fixed 0.92 opacity, halo extends to ~52px radius)
- Walk-plane: route pin becomes visible at `(580, 440)` with a mint stringline reaching right toward the gate
- Walk-plane: dispatch crate becomes visible at `(540, 460)` — **closed**, with a small coral expedition-active tag on its top-right corner
- Solder Nook bench: 1-2 drone markers are missing (visible only as 1 or 2 of the 3 positions; the empty position(s) show a faint mint outline of where the drone was)
- Pylon blink (Plane 1 territory, but you can layer a small SVG point): violet `<circle>` 2px radius at `(120, 60)` blinks every ~6s for 280ms
- Puddle ripples: cadence increases to one every ~1.5-2s, with the puddle nearest the dispatch crate (`(580, 488)`) showing slightly more activity

### `event-trigger` (route just returned with a drop — brief, localized)

Inherits active, then for ~1.6s the following plays out:
- Return pennant raises at `(720, 175)` — small coral triangle pennant with a single mint stringline tying it to the gate's amber chain. Hold for 1.2s, then fade.
- Wet crate "plops" at the dispatch crate position — quick scale-up from 0.6 to 1.0 with a slight bounce in 280ms
- Solder Nook window: **mint spark** appears briefly (60ms flash, then 240ms decay) overlaid on the amber slit, IF the drop is craft-adjacent. (Codex passes a flag to the SVG; default behavior is to ALWAYS show the spark for now.)
- Puddle ripples: immediate ripple at puddle `(580, 488)` (nearest crate), plus 1-2 follow-up ripples at adjacent puddles within 600ms (cascading splash)
- One Project Board card animates from "planned" stamp to "built" stamp — the card text-stamp transitions from "PLANNED" outline to "BUILT" filled, in 320ms
- After the 1.6s event-trigger settles, the state **persists as a slightly-modified active**: crate stays placed, pennant is gone, board has one more "built" card than before. This is the de-escalation — the world remembers.

### `condition-applied` (persistent environmental change)

Inherits idle (NOT active — condition-applied is a baseline modifier, not an event modifier). Examples:

**Heavy rain Rainline Condition:**
- Rain mask: all 3 layers' streak counts increase by 40-50% (foreground 18 → 26, mid 38 → 56, back 30 → 44), opacity unchanged
- Rain streak length increases 20% (foreground 36 → 44px, etc.)
- A blue-violet sheen overlay at 0.12 opacity covers the lower 60% of the frame ONLY (NOT the whole frame — wet ground reads heavier, sky stays unchanged)
- Hanging lantern bulbs: each gets a subtle mint moss outline added (4-6 tiny mint dots around the base of each bulb's connection to the cable)
- Solder Nook tarp gets visibly heavier — a small `<path>` of `--ink-soft` darkening adds to the tarp at low opacity
- Hooded lanterns: 2 of the 6 hanging bulbs get small `<path>` shrouds (canvas hoods) at `--ink-soft` 0.62 opacity covering the upper 40% of the bulb

**Dry Rainline Condition (alternative):**
- Rain mask: all 3 layers' streak counts decrease by 60% (foreground 18 → 7, mid 38 → 15, back 30 → 12)
- Puddle ripple cadence drops to 1 per 8s
- Wet asphalt mint shimmer reduces in saturation
- One additional foreground prop hint: a faint dust mote layer near the foreground (4-5 small `<circle>` dust motes at amber 0.18 opacity)

**Rule:** condition is a **persistent material modifier**, never a global tint or filter. Architecture changes how rain behaves; surfaces get more or less wet; hoods come out or come down.

### `reduced-motion`

All animations stop. Static composition is preserved per current state's positions, with these overrides:
- All pulse animations → hold at the **mid-pulse** opacity (e.g. lantern bulb at 0.74 instead of pulsing 0.62-0.85)
- Falling rain streaks → static placement at frozen positions; replace 1.4s `<animate>` with `0s` / disabled
- Puddle ripple expansion → static "frozen mid-ripple" snapshot showing the ripple at ~12px radius, no further expansion
- Pylon blink → static at the brighter state (violet at 0.40)
- Return pennant transition → instant if event-trigger fires (no raise animation, just appear/disappear)
- Crate plop, mint spark, board-card transition → all instant snaps with no animation
- All `<radialGradient>` and `<linearGradient>` definitions stay; only animations (`<animate>`, `<animateMotion>`, CSS keyframes) disable

The composition stays legible through layout, color, and prop placement alone — not motion. `data-state="reduced-motion"` should still be readable as a snapshot of any other state visually (the only difference: no animation).

---

## §6 — Anchor zones (introspectable for codex wire-up)

Every state-reactive element exposes:
- `data-region="..."` — semantic name (e.g. `data-region="lantern-gate-beacon"`)
- `data-overlay-id="..."` — stable ID matching the asset registry (codex queries these)
- `data-state="idle|active|event-trigger|condition-applied|reduced-motion"` — current state attribute on root
- `data-anchor-x="0-960"` `data-anchor-y="0-540"` — viewBox-relative anchor coords, so codex can introspect prop positions without parsing SVG paths

Use these `data-overlay-id` values exactly:
- `commons.lantern-string.bulb-1` through `commons.lantern-string.bulb-6`
- `commons.lantern-gate.beacon`
- `commons.solder-nook.slit-window`
- `commons.glowhouse.bleed`
- `commons.project-board.card-1` through `commons.project-board.card-6`
- `commons.walk-plane.route-pin`
- `commons.walk-plane.dispatch-crate`
- `commons.solder-nook.drone-1` through `commons.solder-nook.drone-3`
- `commons.gate.return-pennant`
- `commons.walk-plane.puddle-1` through `commons.walk-plane.puddle-4`
- `commons.rain.foreground-layer` / `commons.rain.mid-layer` / `commons.rain.back-layer`
- `commons.rain.clip-awning` / `commons.rain.clip-arch`
- `commons.pylon.blink-point`

---

## §7 — Numeric amplitude bounds (per `feedback_claude_ai_atmospheric_amplitude` rule)

Replace any descriptive adjective ("strong", "gentle", "dramatic") with numeric bounds. Apply these:

| Effect | Bound |
|---|---|
| Lantern bulb idle pulse | opacity 0.62 → 0.85, period 3.2s, ease-in-out |
| Lantern Gate beacon idle pulse | opacity 0.62 → 0.85, period 4.0s, ease-in-out |
| Lantern Gate beacon active steady | opacity 0.92 fixed, halo radius 52px (vs idle 46px) |
| Halo radial gradient (lantern bulb) | center `--amber` 0.78, fade to transparent at 28px radius, NO hard edge |
| Halo radial gradient (gate beacon) | center `--amber` 0.85 idle / 0.92 active, fade to transparent at 46-52px radius |
| Window highlight (Solder Nook slit, idle) | `--amber` 0.72 fixed, halo 16px at 0.24 |
| Mint spark (event-trigger) | `--mint` 0.82 → 0.0, 60ms peak + 240ms decay |
| Pylon blink | `--violet` 0.18 → 0.40, 280ms peak, 6s period |
| Puddle ripple ring | `--sky` 0.42 stroke at 4px radius, expand to 28px over 1.4s with stroke fading 0.42 → 0.0, ease-out cubic |
| Rain streak baseline (mid layer) | width 2px, length 16-28px, opacity 0.28, angle 13° from vertical, fall 1.4s linear, 6% per-streak stagger |
| Rain streak foreground layer | width 3px, length 20-36px, opacity 0.42 |
| Rain streak back layer | width 1.5px, length 12-22px, opacity 0.18 |
| Heavy-rain condition multiplier | streak count ×1.45, length ×1.2, opacity unchanged |
| Dry-rain condition multiplier | streak count ×0.40, length ×0.85 |
| Return pennant raise | y-position 195 → 175 over 280ms ease-out, hold 1.2s, fade 0.95 → 0 over 320ms |
| Crate plop | scale 0.6 → 1.0 with 1.08 overshoot at 200ms, settle to 1.0 by 280ms |
| Project Board card transition | 320ms cross-fade between "planned" stamp path and "built" stamp path |

---

## §8 — Anti-patterns (hard rejects on this overlay)

- **No global tint / filter / glow / blur layers** applied across the whole SVG. State changes through diegetic objects only.
- **No falling rain that ignores architecture.** All foreground rain MUST be clipped by the Plane 5 awning shape and the Plane 3 Lantern Gate stone arch. If the model can't compose `<clipPath>` correctly, regenerate.
- **No 45° rain angle.** That reads as cyberpunk neon-rain cliché. 12-15° from vertical, period.
- **No characters / faces / NPCs / Miri / avatar.** Those mount in the Phaser layer (z-index 4), below this overlay. The avatar will pass *through* this overlay's z-index by design (avatar visually walks behind the lantern string + foreground props).
- **No real-language text in clean sans-serif.** Project Board cards use hand-drawn / chalk-lettered style ONLY.
- **No magic-aura halos that radiate as fictional power.** Halos are *reflected light caught in glass / water*, falling off naturally.
- **No "loot reveal" effects.** Drop reveal cards ship in a separate React component at z-index 5+ (V7 RarityFrame). This overlay never paints reveal-card chrome.
- **No daytime lighting cue, no sunlight, no clear sky.** Always perpetual evening rain.
- **No lens flares, no sparkles, no particle bursts** (other than the two scoped exceptions: mint spark from Solder Nook window in event-trigger, and puddle ripples in walk plane).
- **No decorative stat bars / health UI / floating numbers.** This is the *world*, not the HUD.
- **No coral in idle or condition-applied states.** Coral is reserved for active expedition state and event-trigger return pennant.

---

## §9 — Drop-in target

```
<HubZonePlate zoneId="commons-plaza" data-state="...">
  ├─ <img plane1_sky_fog.png>
  ├─ <img plane2_far_silhouettes.png>
  ├─ <img plane3_mid_buildings.png>
  ├─ <img plane4_walk_plane.png>
  ├─ Phaser canvas (avatar + Miri + click hitboxes)
  ├─ ← THIS OVERLAY HTML — z-index 5
  └─ <img plane5_foreground_occluders.png>
</HubZonePlate>
```

The overlay HTML must:
- Use `viewBox="0 0 960 540"` on the root `<svg>`
- Set `width="100%" height="100%"` and `preserveAspectRatio="xMidYMid slice"` to fill the plate
- Be wrapped in a single `<div data-region="overlay-root" data-zone-id="commons-plaza" data-state="idle">` for codex to mount and toggle state
- Define all CSS animations within `<style>` inside the SVG (no external stylesheets)
- Default `data-state="idle"` in the saved file; codex toggles at runtime

---

## §10 — Self-evaluation rubric (apply before declaring shipped)

Score each row 0/1. Reject and regenerate if total < 14/16.

| # | Criterion |
|---|---|
| 1 | Overlay uses `viewBox="0 0 960 540"` matching the existing HubZonePlate contract |
| 2 | Locked palette respected; no unlisted hues; coral appears only in active and event-trigger |
| 3 | All 5 reactive states defined and visually distinct via diegetic object changes (NOT global filters) |
| 4 | Cumulative escalation honored — active inherits idle; event-trigger inherits active; condition-applied is a baseline modifier; reduced-motion freezes whatever state |
| 5 | Rain mask uses `<clipPath>` to occlude rain by foreground awning + gate stone arch — verified by inspection |
| 6 | Rain angle is 12-15° from vertical, NOT 45° |
| 7 | All anchor zones from §6 present with correct `data-region`, `data-overlay-id`, `data-anchor-x/y` attributes |
| 8 | Project Board cards use hand-drawn / chalk-style English text, NOT clean sans-serif |
| 9 | Lantern halos are reflected-light gradients (centered radial fade), NOT outward-radiating magic auras |
| 10 | All animation amplitudes match the §7 numeric bounds (no descriptive-only "strong" / "gentle" — actual numbers in CSS keyframes) |
| 11 | Reduced-motion state freezes all `<animate>`, CSS keyframes, and animation-driven transforms; static composition still legible |
| 12 | No NPCs, no avatar, no faces, no characters anywhere on the overlay |
| 13 | No global tint / filter / blur layers applied across the whole SVG |
| 14 | Self-contained HTML — no external CSS, JS, fonts (or graceful fallback if web fonts cited), or `<img>` tags |
| 15 | Drop-in target shape correct: single `<div data-region="overlay-root" data-zone-id="commons-plaza">` wrapping the SVG |
| 16 | At least one state demonstrates de-escalation — event-trigger settles into a persistent modified-active, not a flash that disappears completely |

---

## §11 — Ship sequence

1. Paste this entire brief into Claude.ai web (artifacts panel).
2. Wait for Claude.ai to produce the HTML artifact.
3. Save the artifact to `visuals/generated/claude-ai/commons_plaza_v2_overlay_raw.html`.
4. Apply the §10 rubric. If <14/16, redo.
5. After raster planes from the NB2/Gemini package land at `visuals/generated/hub/commons_plaza/plane{1-5}_*.png`, codex composes the 5 raster planes + this SVG overlay in the existing `CommonsPlazaV2Stack`.
6. Verify in playtest. If side-on parallax + raster + SVG-overlay does NOT solve the in-world problem, revise the design direction at `docs/HUB_VISUAL_DESIGN_DIRECTION.md` BEFORE authoring the briefs for the remaining 5 zones.
