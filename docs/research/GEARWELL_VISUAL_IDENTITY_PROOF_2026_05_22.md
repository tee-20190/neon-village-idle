# Gearwell Visual Identity Proof - 2026-05-22

Status: **implemented in current working tree; needs human taste/playtest judgment.**

## Goal

Make the current `src/reimagined/components/Stage.tsx` read less like a
decorative indicator board and more like the persistent visual memory of the
first cycle: crank wakes it, fixers work it, refinery heats it, routes climb it,
returns stamp it, rigs/projects alter it, Light/Charge/Height/Insight fill it,
Major Expedition charges it, and cycle 2 leaves permanent marks.

This pass deliberately used SVG/CSS/React only. No generated art, Phaser hub
revival, new panel, combat, new resource, backend, or broad UI redesign was
added.

## Implementation

1. Added `src/reimagined/stageVisualModel.ts` as a pure derived visual contract
   from `GameState`.
2. Rebuilt the Stage around stable visual regions:
   - upper mystery silhouettes and Rainline band;
   - central Route Spine with ready, active, returned, and memory states;
   - machine middle gears;
   - Works floor with reservoirs, refinery, rigs, projects, fixers, and crank.
3. Added physical reservoir semantics for Light, Charge, Height, and Insight.
4. Added rig sockets for Lamp, Press, and Compass. Starter rigs are visible, and
   the first route rig can visibly alter the Press socket.
5. Added project plates for Pumphouse Clock, Coil Ledger, Gearwell Window,
   Pressure Throttle, and Route Memory.
6. Added a route-return stamp card inside the Stage, separate from the ticker
   and Routes panel card.
7. Added Major Expedition charged state and cycle-memory Cog/Turn marks.
8. Extended deterministic QA states and visual QA coverage:
   - `route-active` now shows meaningful route progress.
   - `post-ascension` aliases the cycle-2 memory state.
   - `visual:qa:reimagined` now captures route returned and post-ascension.
9. Tightened the desktop top resource strip so ascension-ready route-proof
   metrics do not clip at 1280x720.

## Proof

- `npm.cmd run test -- src/reimagined --run`: 43 passed.
- `npm.cmd run test`: 101 files passed, 753 tests passed.
- `npm.cmd run build`: passed.
- In-app browser smoke at `http://127.0.0.1:5173/` with QA states:
  `title`, `works`, `route-active`, `route-returned`, `workshop`,
  `ascension-ready`, and `post-ascension`. Result: one `#root`, expected
  stage phases, visible route-return stamp, visible project plates, visible rig
  sockets, visible cycle-memory mark, no clipped resource tiles, and zero
  browser console errors.
- `npm.cmd run visual:qa:reimagined`: 50 captures, 0 errors, 0 warnings,
  0 console errors, 0 page errors.
- Inspected screenshots:
  - `test-results/visual-qa/reimagined-latest/screenshots/desktop-720p__combined-route-active.png`
  - `test-results/visual-qa/reimagined-latest/screenshots/desktop-720p__combined-route-returned.png`
  - `test-results/visual-qa/reimagined-latest/screenshots/desktop-720p__combined-workshop.png`
  - `test-results/visual-qa/reimagined-latest/screenshots/desktop-720p__combined-ascension-ready.png`
  - `test-results/visual-qa/reimagined-latest/screenshots/desktop-720p__combined-post-ascension.png`
  - `test-results/visual-qa/reimagined-latest/screenshots/desktop-720p__combined-reduced-motion.png`

## Remaining Risks

- This is still a code-native visual grammar proof, not final art. Generated
  route postcards, rig icons, and ceremony frames should wait until the human
  playtest says this grammar is worth investing in.
- The Major Expedition ceremony is a lightweight Stage state transition and
  post-ascension stamp. It is not yet a fuller timed ceremony layer.
- Route return stamping is visually clear at desktop sizes, but the stamp lives
  close to the crank on narrow/tall layouts. Visual QA passes; human taste may
  still prefer a different placement.
- Project plates are visible but intentionally symbolic. They prove world
  consequence, not final readable item art.

## Next Visual Step

Run the human first-cycle playtest against this build. If the Gearwell reads as
state-reactive, the next visual step should be a narrow art production pass for
route return postcards or Major Expedition ceremony frames that plug into the
existing Route Spine and cycle-memory grammar.
