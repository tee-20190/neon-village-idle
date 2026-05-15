# Slice V25 - Opening Clarity And Command Console Shell Lift

**Status:** DIRTY-TREE VERIFIED / PENDING COMMIT 2026-05-15.
**Spec ID:** `SLICE_V25_OPENING_CLARITY_COMMAND_CONSOLE_SHELL_LIFT`
**Depends on:** command-console first-session playtest gate and the V24 visual track.
**Reference docs:** `AGENTS.md`, `docs/AI_TEAM_OPERATING_MODEL.md`, `docs/CODEX_EXECUTION_CONTRACT.md`, `docs/INDEX.md`, `docs/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`, `docs/LIVE_LINK_PLAYTEST_GATE.md`.
**Execution model:** Consolidate the existing dirty V25 bundle on `main`; do not open new systems while guardrails and proof are still being repaired.

---

## Objective

Make the first session clearer and denser without changing the game's scope:

- opening Grow is a visible one-shot starter action, not a hidden wait;
- Market Alley's first-ever shakedown is fast enough to reach the first project without dead air;
- repeat Market Alley runs keep the normal route duration after the first lifetime clear;
- core Convert and Pack buttons request useful batches tied to the current objective or selected starter route;
- the normal shell's center-stage hotspot can fire the active core action;
- `?commandConsole=1` presents the Claude Design shell lift for the next three-session human gate;
- `?playtestProbe=1` remains an opt-in local telemetry helper for gate evidence.

---

## /goal Directive

```text
/goal Consolidate Slice V25 per docs/slices/SLICE_V25_OPENING_CLARITY_COMMAND_CONSOLE_SHELL_LIFT.md. Start from repo truth, preserve unrelated dirty files, repair confirmed postcodex guardrail findings, run targeted tests plus npm.cmd run test, npm.cmd run build, npm.cmd run balance:sim, and visual/browser proof as relevant, capture proof artifacts, update docs truthfully, and stop only when remaining blockers are external/manual.
```

---

## In Scope

- Opening action-clarity fixes in sim/objective/UI surfaces.
- First-ever Market Alley shakedown timing and its repeat-run invariant.
- Patch Glowhouse Skylights reachability/cost tuning already present in the dirty bundle.
- Command-console useful-batch action copy, behavior, telemetry, and shell layout.
- Center-stage `CoreActionHotspot` click behavior.
- Tests that keep finite-cap, Memory Primer, route-duration, and hotspot regressions visible.
- Source-of-truth docs for the command-console and live-link gates.

## Out Of Scope

- New combat, equipment, backend, account, cloud-save, Steam, multiplayer, or large-map systems.
- New hub-zone art generation or asset mounting.
- New route/content expansion beyond the existing dirty V25 bundle.
- Treating local proof as public playtest proof.

---

## Acceptance Criteria

1. Finite-cap simulator tests fail if any resource touches its cap.
2. Memory Primer recovery docs/tests acknowledge that V25's starter Grow pulse makes first supplies immediate with or without `remembered_rows`; the primer's live effect remains biomass-rate scaling and earned auto-press unlocks.
3. A UI test clicks the center-stage core hotspot and proves it mutates the current opening action.
4. A sim test proves Market Alley's 15s shakedown is first-lifetime only and later fresh-run Market Alley uses the normal 60s duration.
5. `npm.cmd run test`, `npm.cmd run build`, and `npm.cmd run balance:sim` are captured under `playtest-artifacts/2026-05-14-shell-lift/`.
6. `npm.cmd run visual:qa` remains part of the visual/layout proof floor before this bundle is called shipped.
7. `docs/INDEX.md` must distinguish dirty-tree/local proof from committed shipped state until the work is committed.

---

## Verification

Required:

- targeted Vitest for `src/sim/balanceSimulation.test.ts`, `src/sim/core.test.ts`, and `src/App.test.tsx`;
- full `npm.cmd run test`;
- `npm.cmd run build`;
- `npm.cmd run balance:sim`;
- `npm.cmd run visual:qa` for command-console layout changes;
- browser smoke for `http://127.0.0.1:5173/?commandConsole=1&playtestProbe=1`;
- `git diff --check`.

Current dirty-tree proof captured under `playtest-artifacts/2026-05-14-shell-lift/`:

- `test-stdout.log`: full Vitest suite passed, 91 files / 623 tests.
- `balance-sim-stdout.log`: first Major Expedition at 1h 33m, first Watershed at 5h 59m, finite caps with 79% worst headroom and no cap hits.
- `build-stdout.log`: TypeScript and Vite production build passed.
- `visual-qa-stdout.log`: 30 captures, 0 errors, 0 warnings, 0 console errors, 0 page errors.
- `browser-smoke.json`: in-app browser smoke at `http://127.0.0.1:5174/?commandConsole=1&playtestProbe=1`, command console/probe/core actions present, 0 console errors.

Remaining manual/external blockers:

- three human command-console first-session playtests;
- public deployed-link smoke and live-link gate evidence;
- final commit/push once the intended dirty scope is staged.
