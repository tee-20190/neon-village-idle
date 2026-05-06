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
mobile HUD fixes, and a launch ceremony that reads like a Steam screenshot.

Do not mark the visual goal complete yet. The current proof is based on local
browser captures and focused tests, not a committed repeatable visual regression
suite or a final Steam store screenshot pack.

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
Major Expedition and ceremony states. Those screenshots are local evidence, not
committed release artifacts.

## Remaining Completion Gaps

- No committed, repeatable visual screenshot harness exists yet.
- No final curated Steam screenshot set has been exported from the latest build.
- Steam capsule/header assets exist in the workspace but are currently untracked
  and were intentionally left untouched.
- Final comparison against Steam store presentation should be made from a
  packaged build or screenshot set, not from ad hoc local captures.

## Next Best Slice

Promote the local screenshot harness into a repo-safe workflow only if the repo
gets a declared browser automation dependency. Otherwise, the next product-facing
slice should produce a final curated screenshot pack from the latest build and
review it against the Steam store page framing.
