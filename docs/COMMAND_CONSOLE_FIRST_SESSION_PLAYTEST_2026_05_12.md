# Command Console First-Session Playtest

Status: live short-form manual gate for `?commandConsole=1`.

## Purpose

Test whether the command-console candidate shell makes the first idle loop legible without coaching:

`route -> return -> project/equip -> next route`

This is not a polish review and not a legacy-shell comparison. The question is whether a new player can feel the loop from the UI state alone.

## Decision To Earn

Treat `?commandConsole=1` as the likely default shell candidate, but do not promote it until this short playtest passes.

If testers understand the loop but call the console plain, promote the command console as the shell direction and schedule visual/copy polish.

If testers still fail project/equip causality, stop UI-shell work and fix reward semantics, copy, or tuning before more shell work.

If testers use the village for mood but not navigation, that is a success signal.

## Session Setup

- Run the local dev build with `npm.cmd run dev`.
- Test `http://127.0.0.1:5173/?commandConsole=1`.
- Use a fresh save for every session. Prefer a clean browser profile or clear local storage before the tester starts.
- Do not use QA states for human sessions.
- Run three short sessions first, 20-30 minutes each.
- Preferred mix: one idle-game-fluent tester, one non-idle tester, and one observed self-play only if outside testers are not immediately available.
- No coaching unless the tester is fully blocked and the session would otherwise end.

## Tester Brief

Give only this:

> This is a cozy cyberpunk idle game. Your goal is to rebuild Rainline Commons by sending crews on routes beyond the rainline and using what they bring back. Play naturally. Think aloud if you can, but I will not guide you.

Do not explain that the console is new. Do not explain the layout, lanes, rails, village pane, resources, projects, drops, modifiers, or next goal.

## Protocol

| State / task | Ask | Pass signal | Fail signal | Do not explain |
|---|---|---|---|---|
| Fresh save at `/?commandConsole=1`; let the tester start naturally. | "What are you trying to do first?" | Starts Grow or first objective unaided within 90 seconds. | Asks where to click, ignores console, or tries to navigate the village for the core action. | Core rail, console lanes, or that the village is non-required. |
| First biomass -> convert -> supplies. | "What are you waiting for?" "What do you need next?" | Can identify the bottleneck or resource chain. | Waits aimlessly or cannot connect biomass, parts, and supplies. | Resource conversion. |
| First route ready. | "What do you expect this route to cost and give back?" | Sees route cost, timer, and reward before dispatch. | Dispatches blindly or cannot find route readiness. | Route reward or cost rows. |
| Route active. | "What is happening now?" | Sees active timer and expected return. | Thinks nothing is happening or searches unrelated panels. | Idle waiting. |
| First route return. | "What did that route give you?" "What seems useful now?" | Notices return summary and next spend/project target. | Reward feels disconnected or tester asks what changed. | Return strip or project target. |
| First project ready/build. | "What would building this do?" | Can state project cost/effect before clicking. | Clicks without understanding or cannot find build action. | Glowhouse payoff. |
| First locker/equip moment. | "Would you equip this? Why?" | Can describe selected vs equipped modifier and expected route impact. | Says they cannot tell if equipping does anything. This is a hard fail. | Modifiers, slots, or route-yield impact. |
| After first project/equip decision. | "What would you do next?" | Names next route, resource target, project, or equip chase. | Has no clear next action. | A suggested next goal. |

## Observer Notes

- Record timestamps for the first route start, first route return, first project build, and first equip decision.
- Capture direct quotes when the tester is confused or confident.
- Mark whether the tester uses the village as mood/status or as attempted navigation.
- Do not correct misunderstandings during the measured moment. Ask the question, record the answer, then let play continue.
- If a tester fully stalls, record the stall location and the smallest hint required to continue.

## Stop Conditions

Stop the short playtest batch and fix the blocker before broader 15/60/120 testing if any tester says, in substance:

- "I cannot tell what equipping does."
- "I cannot tell what building this does."
- "I cannot tell what the route gave me."
- "I do not know what to do next" immediately after the first return/project/equip handoff.

## Verdict Table

Fill one row per session.

| Tester | Idle familiarity | First route unaided? | Understood route return? | Understood project effect? | Understood equip effect? | Knew next goal? | Village/payoff helped? | Fail quote | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| T1 |  |  |  |  |  |  |  |  |  |
| T2 |  |  |  |  |  |  |  |  |  |
| T3 |  |  |  |  |  |  |  |  |  |

## After The Three Sessions

If all three pass the first route return -> first project/equip handoff, run the broader 15/60/120 packet in `docs/EA_FIRST_SESSION_PLAYTEST_PACKET_2026_05_12.md`.

If one or more fail project/equip causality, do not run the broader packet. File the quotes and fix the failed loop semantics first.

## Self-Play Notes - 2026-05-12

Source: owner self-play of `?commandConsole=1`; useful as design evidence but not a clean new-player test.

- Command-console direction improved NGU-style legibility and made the route -> wait -> convert -> return loop easier to follow.
- The console exposed a real groove: converting aggressively while waiting for a route return gave the player something to optimize during the timer.
- The first route timer felt long relative to available choices. The opening can collapse into "click Convert as fast as possible while a 3-minute route runs."
- The first expedition choice felt too constrained: early play can read as "the 3-minute route or nothing" rather than an interesting route decision.
- First-return reward did not yet create enough immediate pull to suggest a genuine long playthrough.
- Project Board route unlocks and expedition drops started to create a better loop once discovered, but the payoff needs more tuning.
- Balance/tuning question to resolve before broad playtest: whether the opening needs shorter first route duration, clearer alternate route choice, stronger first-return payoff, lower click pressure, or some combination.
- Fixed during this pass: Grow module in the command console now exposes the Glowhouse upgrade surface instead of leaving upgrades hidden behind the legacy panel.

## Pacing Tune Applied - 2026-05-12

- Market Alley Ruins is now a true opening shakedown route: 60 seconds instead of 110 seconds.
- Market Alley repeat reward stays at +8 scrap, but first clear now adds +20 scrap and +1 route data.
- Skylights cost stays intact so the first return creates project pressure instead of instantly finishing the project.
- The command console now labels the first two route choices as short repeat versus richer, longer route.
- Convert math was intentionally left unchanged; reassess Convert spam after this shorter timer and stronger first-clear payoff are playtested.

## 10-Minute Instrumented Self-Play - 2026-05-12

Use `http://127.0.0.1:5173/?commandConsole=1&playtestProbe=1` for the next owner replay.

Hit `Reset run` in the probe before starting. It clears the local playtest telemetry and starts a fresh game state for the 10-minute countdown.

Watch only three signals before changing balance again:

- Convert clicks per minute across the first 10 minutes. Over 60/minute means Convert still dominates; under 30/minute means route pressure is probably competitive enough for this pass.
- First moment that feels like "I am just waiting." Hit `Wait` in the probe at that moment.
- Flooded Server Farm affect. Hit `Reward` if the longer richer route feels like a payoff; hit `Wall` if it feels like the next wait cliff.

After the run, hit `Export` in the probe and review the `firstTenSummary` block before changing Convert cadence or Flooded Server Farm duration.

## Route Choice Harness Rerun - 2026-05-13

Source: two-run Playwright harness at `playtest-artifacts/2026-05-13-route-choice` after the route-selection persistence and `updateRain` fixes.

- Market-first remained clean: Market started at 1:13 and returned at 2:13.
- Rooftop-first no longer reverted to Market before dispatch; no reselect step was needed.
- Rooftop started at 2:25 and returned at 3:55.
- Both runs exported telemetry with no console or page errors.
- Return-strip causality is now visible for both starter routes: Market and Rooftop each point the next payoff toward Flooded Server Farm for Skylights.
- Rooftop now reads as the slower bigger-haul starter route: 2 supplies, 1:30, +13 repeat scrap, and a first-clear bundle of +24 scrap, +1 parts, +1 route data.
- Route choice is locally functional and less arbitrary than the first pass. The remaining proof is human comprehension: do testers recognize Market as the fast repeat and Rooftop as the slower bigger opener without coaching?
