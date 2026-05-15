# Live-Link Playtest Gate

Status: locked first external validation milestone.

## Purpose

Do not treat live-link playtesting as today's development task. Treat it as the first public validation gate after the opening loop is coherent enough that strangers can judge the game instead of the scaffolding.

This gate exists to prevent premature Reddit, Steam, or broad public-demo pushes while still giving product development a concrete target.

## Verdict

The project is too early for broad public playtesting or a top-level community post.

It is not too early to aim for a narrow Feedback-Friday-safe live-link build once the first-session route loop is stable, public, and directly playable in a browser.

## Target Surface

The first public test should validate one concrete player question:

> Does the opening route choice and first route return create real idle-game agency, or does it feel like arbitrary flavor before the game starts?

The test is not a whole-game demo, not a launch beat, not a wishlist push, and not a general survey about what incremental players want.

## Success Criteria

The live-link build is Feedback-Friday-safe only when all of these are true:

- A public browser link opens directly with no login.
- A fresh run works from an empty save.
- The first 5-10 minutes contain a coherent idle loop, not just UI scaffolding.
- The player makes one understandable opening choice.
- Route dispatch and return produce visible resource change.
- The next action after return is obvious from in-game state.
- At least one unlock, near-unlock, or spend target is visible after the first return.
- No half-introduced systems appear in the posted path.
- Pulse Grow stays absent unless it is fully part of the test.
- The public build matches the post copy exactly.
- Known test failures are either fixed or demonstrably outside the posted path.

## Development Target

Aim current product development at this first-session vertical slice:

1. Opening command console.
2. Starter route choice.
3. Dispatch timer.
4. Return reward.
5. Spend reward on a first visible upgrade or project.
6. Unlock or preview the next route or system.
7. Clear "now you are idling/progressing" state.

## Current Local Evidence - 2026-05-13

The local command-console candidate at `http://127.0.0.1:5173/?commandConsole=1&playtestProbe=1` now has a tracked two-run proof packet at `playtest-artifacts/2026-05-13-route-choice`.

- Market-first path: route selection persisted, dispatch returned at 2:13, telemetry exported, and the return strip points to Flooded Server Farm for Skylights.
- Rooftop-first path: route selection persisted, dispatch returned at 3:55, telemetry exported, and the return strip points to Flooded Server Farm for Skylights.
- The opening choice is now explicit: Market is the fast short repeat; Rooftop is the slower bigger-haul starter route.
- Focused command-console, route, objective, controller, and telemetry tests pass; `npm.cmd run build`, `npm.cmd run balance:sim`, `npm.cmd run visual:qa`, and `git diff --check` passed during the local proof loop.

Known non-green suite status: `npm.cmd test -- src/sim/balanceSimulation.test.ts src/sim/projectExpansion0_11_2.test.ts src/sim/routeExpansion0_11_1.test.ts` still fails five long-window assertions. The failures are finite-cap assertions in the long balance window plus the Memory Primer recovery threshold, not the posted first 5-10 minute command-console path. Do not claim a whole-suite green build until those are fixed or intentionally rebaselined.

Remaining blockers before Feedback Friday: a deployed public no-login link, a clean fresh-profile deployed-link smoke, and the three short human command-console sessions in `docs/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`.

For deployed-link smoke sessions, append `?commandConsole=1&playtestProbe=1` to opt into local-only playtest telemetry. The probe remains query-param gated and does not send telemetry to a server.

## Posting Rule

When this gate is green, use Feedback Friday first. Do not make a top-level `r/incremental_games` post for this version.

Do not call it a demo unless the playable build demonstrates the loop beyond the first route return. Use "small early slice" or "early browser prototype" instead.

## Verification Before Posting

- Verify the deployed public link, not just localhost.
- Use a fresh browser profile or cleared local storage.
- Confirm the route options, timers, rewards, locks, and first spend target match the post.
- Confirm no unsupported surfaces distract from the first-session question.
- Re-check current subreddit rules and Feedback Friday instructions before posting.
- Confirm no self-content was posted there in the prior 30 days.

## Related Docs

- `docs/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`
- `docs/EA_FIRST_SESSION_PLAYTEST_PACKET_2026_05_12.md`
