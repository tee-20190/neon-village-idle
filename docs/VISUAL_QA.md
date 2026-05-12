# Visual QA And Repair System

Status: live harness, added 2026-05-12.

Purpose: make visual work safer by default. This system does not claim to judge taste, art direction, cozy feel, composition quality, or whether a screenshot is Steam-ready. It catches measurable failures, writes canonical screenshots, and leaves a repeatable artifact trail for Codex and human review.

## Failure Taxonomy

The May 11 screenshot review exposed recurring classes of visual failure:

- Viewport overflow and accidental document-level horizontal scrollbars.
- Text clipped, cut off, or overlapping other text.
- Buttons or controls outside their containers or viewport.
- Panels, cards, title elements, or modals overlapping unintentionally.
- Modals or panels hidden under the fixed bottom HUD, resource strip, or quickbar.
- Top HUD overcrowding and truncation.
- Bottom resource strip truncation.
- Quickbar truncation or cutoff.
- Title screen logo, menu, footer, and background collisions.
- Placeholder/debug labels or geometry visible in production-like views.
- Interactive prompts hidden behind panels.
- Duplicate always-visible UI surfaces.
- Duplicate resource surfaces competing between top HUD and bottom strip.
- Canvas/world text covered by HUD, panels, dialogs, or resource bars.
- World-layer micro labels or ring geometry that reads like debug art.
- Missing responsive breakpoints.
- Excessive z-index stacking.
- More or fewer than one `#root`.
- Fresh console errors or page errors.
- Broken reduced-motion/fallback rendering.

## What The Harness Checks

Run:

```powershell
npm.cmd run visual:qa
```

By default the command starts its own Vite dev server. To target an existing server:

```powershell
npm.cmd run visual:qa -- --url=http://127.0.0.1:5173/
```

Artifacts land in ignored local output:

- `test-results/visual-qa/latest/report.json`
- `test-results/visual-qa/latest/summary.md`
- `test-results/visual-qa/latest/screenshots/*.png`

Canonical states:

- Title screen.
- Initial gameplay village.
- Gameplay with objective and expedition panel surfaces.
- Glowhouse building panel with companion habitat.
- Heavy modal state through the Atlas first-route picker.
- Reduced-motion gameplay state.

Canonical viewports:

- `desktop-wide` at `1440x900`.
- `desktop-720p` at `1280x720`.
- `desktop-narrow` at `1180x720`.
- `tablet` at `820x1180`.
- `mobile` at `390x844`.

Each capture records URL, viewport, state, screenshot path, console errors, page errors, root count, body/document scroll dimensions, horizontal overflow status, layout/image checks, and detected failures.

## Objective Checks

The harness checks:

- exactly one `#root`;
- no document-level horizontal overflow;
- key shell, HUD, quickbar, resource strip, panel, dialog, and title regions fit the viewport;
- visible buttons have nonzero boxes and are not cut off;
- active panels stay above the bottom HUD/resource safe zone;
- dialog bottom edges are not covered by another visible UI layer;
- title logo/menu/footer do not collide;
- resource strip and quickbar labels are not obviously clipped;
- duplicate top bars, quickbars, resource strips, objective strips, active panels, or dialogs are reported;
- duplicate top-HUD resources plus bottom resource strip are reported;
- visible suspicious tokens such as `debug`, `hitbox`, `wireframe`, `placeholder`, `todo`, and raw underscore IDs are reported;
- unusually high z-index layers are reported.
- dev-only Phaser metadata for registered world text and world-overlay rectangles is mapped back into viewport space and checked against fixed HUD/panel safe zones;
- `VillageScene` routes Phaser text through a QA-aware helper so future world labels enter the metadata registry by default;
- known Commons Plaza world-overlay watchlist items that read as debug geometry or micro debug text are reported if visible.

Image heuristics intentionally stay conservative:

- near-blank viewport detection;
- near-solid black dominance warning;
- near-pure cyan/magenta debug marker detection.

## What It Cannot Judge

The harness cannot reliably judge:

- whether art is beautiful, cozy, or on-brand;
- whether a layout is emotionally satisfying;
- whether a screenshot is a good Steam capsule or store capture;
- whether Phaser/canvas-drawn labels are semantically correct unless they create measurable pixel or layout symptoms;
- all possible text overlap inside raster art.

Future visual work should treat a green `visual:qa` run as the floor, then inspect the screenshots manually. A red run should be used as the repair backlog: rank failures by player-facing severity, frequency across states/viewports, confidence of detection, implementation risk, and regression-prevention value.
