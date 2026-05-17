# Parallel Codex Session Board - 2026-05-16

Status: archived coordination note. Lane A landed as `fd94991` (`Add Signal Crew route check trial`); do not treat this as an active lock file.

Repo state at archival check on 2026-05-17:
- Branch: `main`, aligned with `origin/main` at `6ea779e` (`Fix command-console step rail ordering`) before this archive note was staged.
- Tracked dirty file at check: `docs/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`, containing fresh-save/reset guidance for command-console playtests.
- Active committed theme: command-console step rail ordering plus prior Signal Crew / Lantern Check command-console trial and first-session project-effect repair.
- Local artifact folders: `CLAUDE_DESIGN_*`; treat as reference-only unless explicitly curated and force-added.
- This board: historical coordination artifact, staged intentionally after archival wording was added.

Repo state at creation:
- Branch: `main`, ahead of `origin/main` by 4 commits.
- Dirty tracked files: 24.
- Historical dirty theme at creation: Signal Crew / Lantern Check command-console trial plus first-session project-effect repair.
- Untracked artifact folders: `CLAUDE_DESIGN_*`; treat as reference-only unless explicitly curated.
- `git diff --check`: passed before this board was created.

Live update after creation:
- `src/village/visualState.test.ts` appeared modified with the same `Open Glowhouse` to `Open Grow` copy repair. Treat it as part of Lane A unless explicitly handed off.

## Current Gate

Active gate: `?commandConsole=1` first-session comprehension.

The proof target is still: route start, route return, project/equip payoff, then next-route handoff without coaching. The live-link gate is downstream and still blocked by a deployed public no-login link, fresh deployed smoke, and the three short human command-console sessions.

## Coordination Verdict

Do not run two broad implementation sessions over the same command-console slice.

Useful parallelism exists only as:
- Lane A: one implementation owner for future Signal Crew / command-console revisions.
- Lane B: one non-overlapping evidence/tooling owner using new files only while Lane A is active.

If a session cannot stay inside its lane, stop and report instead of editing.

## Lane A - Implementation Owner

Purpose: finish, revise, or park the current Signal Crew / Lantern Check trial and keep the active command-console slice coherent.

Owns:
- `src/sim/expeditions.ts`
- `src/sim/state.ts`
- `src/sim/types.ts`
- `src/sim/save.ts`
- `src/sim/saveVersion.ts`
- `src/sim/core.ts`
- `src/sim/*.test.ts`
- `src/ui/CommandConsole.tsx`
- `src/ui/CommandConsole.css`
- `src/ui/CommandConsole.test.tsx`
- `src/ui/gameController.ts`
- `src/ui/gameController.playtestTelemetry.test.ts`
- `src/ui/playtestTelemetry.ts`
- `src/ui/playtestTelemetry.test.ts`
- `src/ui/qaState.ts`
- `src/ui/qaState.test.ts`
- `src/App.tsx`
- `src/App.test.tsx`
- `scripts/visual-qa.ts`
- `docs/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`

Centralized decisions:
- Save schema/versioning.
- Expedition timer math.
- `signalCrew` behavior.
- Route telemetry schema.
- Controller callbacks.
- Command-console route UI.
- Visual QA state list.
- Active gate doc status.

Recommended proof:

```powershell
npm.cmd test -- src/sim/expeditions.test.ts src/sim/saveLoad.test.ts src/ui/CommandConsole.test.tsx src/App.test.tsx src/ui/gameController.playtestTelemetry.test.ts src/ui/playtestTelemetry.test.ts src/ui/qaState.test.ts
npm.cmd run build
npm.cmd run balance:sim
npm.cmd run visual:qa
git diff --check
```

## Lane B - Evidence / Tooling Owner

Purpose: make the human command-console gate easier to run and judge without touching the live implementation lane.

Allowed work:
- New files under `playtest-artifacts/`.
- New files that summarize manual session scripts, telemetry export fields, verdict capture, or screenshot checklist.

Forbidden while Lane A is active:
- Do not edit `src/sim/*`.
- Do not edit `src/ui/*`.
- Do not edit `src/App.tsx` or `src/App.test.tsx`.
- Do not edit `scripts/visual-qa.ts`.
- Do not edit `docs/INDEX.md`.
- Do not edit `docs/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`.
- Do not touch or stage `CLAUDE_DESIGN_*`.

Recommended proof if Lane B adds scripts or testable helpers:

```powershell
npm.cmd test -- src/ui/playtestTelemetry.test.ts src/ui/gameController.playtestTelemetry.test.ts
npm.cmd run build
git diff --check
```

If Lane B only adds markdown artifacts:

```powershell
git diff --check
```

## Deferred Until Another Lane A Claim Exists

Do not start these in parallel with any future active command-console implementation lane:
- Long-window balance-suite repair from `docs/LIVE_LINK_PLAYTEST_GATE.md`.
- Raster mounting.
- Default command-console promotion.
- Live-link deployment proof.
- Audio masters / earcons.
- Steam, desktop, packaging, or store work.
- Broad command-console polish.

## Claim Protocol

Before editing, each active session should:

1. Run `git status --short --branch`.
2. Read this board.
3. Announce one claim in its chat:

```text
CLAIM: Lane A implementation, expires HH:MM local
```

or:

```text
CLAIM: Lane B evidence/tooling, new files only, expires HH:MM local
```

4. Stay inside the claimed lane.
5. Re-run `git status --short --branch` before final reporting.

Do not use this file as a live lock file. Avoid concurrent edits to the board itself.

## Integration Rule

For the 2026-05-16 Signal Crew lane, integration landed in `fd94991`. For future lanes, one session must be integration owner before any commit. The integration owner should review the full dirty tree, run the relevant proof ladder, and stage only intended paths.
