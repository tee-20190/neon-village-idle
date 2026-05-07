# Visual Steam Readiness Audit

Date: 2026-05-06

## Objective

Make Neon Village visually present as a polished, Steam-credible cozy cyberpunk
idle/simulation game, with presentation ambition comparable to Cell to
Singularity's Steam-facing idle/evolution surfaces.

## Current Verdict

Core in-game presentation is now credible and materially stronger than the
starting point of this audit pass. The game has a real first-screen identity,
stronger route and prestige surfaces, visible current-objective targeting,
mobile HUD fixes, a clearer project progression path, and a launch ceremony
that reads like a Steam screenshot.

The visual goal can be considered complete for the current scope. The audit
covered the main first-run, route, project, mobile, and prestige surfaces, then
exported a curated local Steam-readiness screenshot pack from the latest build.

## Evidence Covered

- Fresh desktop commons view.
- Fresh mobile commons view.
- Mobile Glowhouse objective framing.
- Mobile Solder Nook objective framing.
- Lantern Gate desktop panel.
- Lantern Gate mobile panel.
- Project Board desktop panel.
- Route Memory / post-return Major Expedition panel.
- Major Expedition ready panel.
- Major Expedition confirmation state.
- Major Expedition launch ceremony.
- Settings, new-game confirmation, and offline catchup modal were covered in
  prior audit slices.

## Fixes Landed In This Pass

- Integrated current objective target into village visual state and Phaser
  target marker.
- Compact mobile resource tray.
- Sticky Lantern Gate action footer so dispatch and Major Expedition actions
  remain reachable.
- Objective-aware mobile village framing for Glowhouse and Solder Nook.
- Wider desktop detail panels for richer route/project/prestige surfaces.
- Project Board progress rail for a clearer upgrade path.

## Verification Commands

- `npm.cmd run build`
- `npm.cmd run test -- src/village/visualState.test.ts src/village/visualHash.test.ts src/village/VillageScene.test.ts`
- `npm.cmd run test -- src/ui/gameController.test.ts src/village/VillageScene.test.ts`
- `npm.cmd run test -- src/ui/gameController.test.ts`

## Visual QA Method

Browser Use was attempted first as required by the project instructions, but the
in-app browser failed at the IAB pipe. The fallback was terminal Playwright
against the local Vite app, using seeded localStorage states for deterministic
captures.

The temporary harness captured the surface list above, including the ready
Major Expedition and ceremony states. The final curated screenshot pack was
exported to `output/steam-visual-pack-2026-05-06/`:

- `01-fresh-desktop.png`
- `02-fresh-mobile.png`
- `03-workshop-objective-mobile.png`
- `04-project-board-desktop.png`
- `05-lantern-gate-desktop.png`
- `06-lantern-gate-mobile.png`
- `07-major-ready-desktop.png`
- `08-major-confirm-desktop.png`
- `09-major-ceremony-desktop.png`

## Remaining Completion Gaps

- ~~Steam capsule/header assets exist in the workspace but are currently untracked
  and were intentionally left untouched.~~ **Resolved 2026-05-06**: the untracked
  v2 capsule assets (`cap_header_v2.png`, `cap_small_v2.png`) were adjudicated
  REJECTED — flat silhouette style, half-spec dimensions, palette violation. The
  three painted plates (`village_hero_v2.jpg`, `village_hero_v3.jpg`,
  `hub_backdrop_v2_fallback.jpg`) were adjudicated as in-game backdrop candidates
  pending a foreground-cleared regen of v2. Full verdict and integration spec at
  `docs/research/BACKDROP_PIVOT_DESIGN_VERDICT.md`; regen prompt at
  `docs/archive/prompts/BACKDROP_REGEN_PROMPT_NB2_PRO.md`. Existing `cap_header.png` and
  `cap_small.png` remain canonical Steam assets.
- The screenshot harness remains a temporary local Playwright script because the
  repo does not currently declare a browser automation dependency.
- The screenshot pack is intentionally local release evidence under `output/`,
  not committed source.

## Next Best Slice

The next product-facing slice is not more broad visual rescue. It should be a
Steam store packaging pass: decide whether to keep, revise, or regenerate the
untracked capsule/header assets, then assemble final store-page copy and media
from the curated screenshot pack.
