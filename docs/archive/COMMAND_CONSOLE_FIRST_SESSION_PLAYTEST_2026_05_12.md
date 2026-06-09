> **ARCHIVED 2026-06-09** — Point-in-time playtest packet; work completed.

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

## Playtest Freeze / Run Sheet - 2026-05-17

Candidate under test: `main` at `85e0e0d` (`Repair command console visual maturity gaps`, commit date 2026-05-16).

Freeze rule: do not make gameplay, UI, content, visual, balance, audio, default-promotion, live-link, or Signal Crew expansion changes before the three short sessions unless the change is required to fix an invalid-session setup problem.

Zero-state preflight before every tester:

- Start the local app with `npm.cmd run dev`.
- Open `http://127.0.0.1:5173/?commandConsole=1&playtestProbe=1`.
- Click `Reset run`.
- Confirm `expeditionCount` is `0`, all resources are zero, the first objective is `Grow once in the Glowhouse`, and the command-console rail starts at the beginning of the path.
- Return to `http://127.0.0.1:5173/?commandConsole=1`.
- Confirm the probe controls are not visible before handing control to the tester.

Short-session rows:

| Session | Tester type | Zero-state confirmed? | First loop comprehension verdict | Signal Crew observation | Invalid session? | Notes / quotes |
|---|---|---|---|---|---|---|
| T1 |  |  |  |  |  |  |
| T2 |  |  |  |  |  |  |
| T3 |  |  |  |  |  |  |

Signal Crew observation: watch whether Manual Signal Crew / Lantern Check feels helpful, invisible, distracting, or like another waiting chore after the first route return. Do not count Signal Crew as a pass condition. Only count it as a repair item if it distracts from route return, project payoff, equip payoff, or next-action comprehension.

Invalid-session criteria:

- The run did not start from the confirmed zero state.
- The tester saw or used the probe panel during the measured session.
- The tester used a QA state, stale browser profile, or already-progressed save.
- The moderator explained the layout, resource chain, route payoff, project effect, equip effect, Signal Crew, or next goal before the measured moment.
- The tester received coaching before a recorded stall made the session non-clean.

Post-batch decision mapping:

- If all three testers understand route return, first project/equip payoff, and the next action without coaching, run `docs/EA_FIRST_SESSION_PLAYTEST_PACKET_2026_05_12.md`.
- If any tester fails route return, project effect, equip effect, or next-action comprehension, do not run the broader packet; file the direct quotes and fix that loop first.
- If comprehension passes but Signal Crew reads as distracting or chore-like, keep the command-console direction under consideration and revise or remove Signal Crew before live-link prep.
- If testers use the village as mood/status rather than navigation, treat that as a positive shell signal.

## Session Setup

- Run the local dev build with `npm.cmd run dev`.
- Test `http://127.0.0.1:5173/?commandConsole=1`.
- Use a fresh save for every session. Prefer a clean browser profile or isolated browser context, then navigate directly to `/?commandConsole=1`.
- Allowed moderator reset path: open `/?commandConsole=1&playtestProbe=1`, click `Reset run`, confirm a zero-state start, then return to plain `/?commandConsole=1` before handing control to the tester if the probe panel would affect the session.
- Before recording, confirm `expeditionCount` is `0`, all resources are zero, the first objective is `Grow once in the Glowhouse`, and the command-console rail starts at the beginning of the path.
- Do not use DevTools `localStorage.clear()` plus reload on an already-running progressed page; the live app can re-save in-memory progress during unload/reload and invalidate freshness.
- Do not reuse a browser profile between testers unless the probe reset flow has run and the zero-state start is confirmed.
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
- Superseded 2026-05-15: Skylights cost no longer stays intact; the first Market Alley return now makes the first project immediately reachable instead of creating another biomass wait.
- The command console now labels the first two route choices as short repeat versus bigger-haul route.
- Superseded 2026-05-14: command-console Convert/Pack now use useful batches capped to the current objective, selected route, or next project target instead of one fixed batch per click.
- Superseded 2026-05-15: the first-ever Grow action now grants enough starter biomass for the first supply pack, and the first-ever Market Alley shakedown returns in 15 seconds. Repeat Market Alley runs stay at 60 seconds.
- Superseded 2026-05-15: the visible center-stage action prompt is now clickable, while the bottom rail is labeled as the action queue and the lower-right shortcuts are labeled as station menus.

## 10-Minute Instrumented Self-Play - 2026-05-12

Use `http://127.0.0.1:5173/?commandConsole=1&playtestProbe=1` for the next owner replay.
Use the same `?commandConsole=1&playtestProbe=1` params on a deployed smoke link when the public build is ready.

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

## Useful-Batch Core Actions - 2026-05-14

Source: Codex local implementation and browser smoke at `http://127.0.0.1:5173/?commandConsole=1&playtestProbe=1`.

- Core Convert and Pack helper text now states the exact useful click result, such as "Press 3 parts for Market Alley Ruins" or "Pack 2 supplies for Rooftop Scrapline."
- One command-console Convert/Pack click can deliver multiple useful units when the current objective, selected starter route, or next project has a known shortfall.
- Playtest telemetry records the requested batch count and delivered units for the click, so the next instrumented replay can judge real click pressure instead of assuming one-batch spam.
- Existing Workshop "Press max" and "Pack max" controls remain the broad max-action surface.

## Claude Design Shell Lift - 2026-05-14

Source: Claude.ai Design artifact at `CLAUDE_DESIGN_REVIEW_2026-05-14/Neon Village Redesign.html`, implemented locally in `src/ui/CommandConsole.tsx` and `src/ui/CommandConsole.css`.

- The command-console shell now follows the village-first layout: compact resource top rail, large central village stage, one contextual right panel, and bottom first-session step rail.
- The old permanent left module rail and all-columns dashboard view are no longer the command-console contract.
- Return/payoff context now appears as a stamped paper note over the village stage. Idle notes stay compact; route-return notes can carry more handoff detail.
- The Project Board context panel can show the first unequipped route find as an inline "Equip first" slip, so early gear does not require a separate empty Locker column.
- Desktop and mobile command-console screenshots live at `test-results/command-console-redesign-2026-05-14/`; the full visual harness still lives at `test-results/visual-qa/latest/`.

## Accepted Claude Design Creative Pass - 2026-05-15

Source: accepted Claude Design artifact folder `CLAUDE_DESIGN_CREATIVE_OUTPUT_2026-05-15/`, especially `Neon Village Creative Direction.html`, `Neon Village Handoff Board.html`, `HUD UI Chrome Styleboard.html`, `Neon Village Title.html`, and `Rainline Commons.html`.

- The command-console shell now carries the accepted "rainproof community dispatch desk" material language: mint primary loop actions, amber ceremonial dispatch/build actions, slate station shortcuts, patched-glass panels, paper handoff notes, and reduced-motion-safe state changes.
- Fresh `?commandConsole=1` starts with a single mint primary action in the bottom action queue: `Grow`. The village stage stays decorative/status-first; station shortcuts stay visually separate from core actions.
- Route dispatch now reads as a manifest with destination, art/stamp, cost, timer, reward, chance, readiness, sign-off, and dispatch state. Route in-progress adds a crew-lantern status block with ETA and meanwhile guidance without adding new mechanics.
- Route return now follows the explicit causality chain: returned, ledger/resource movement, intel/reward reveal, and next press. Resource deltas pulse in the top rail, then settle.
- Project payoff now reads as civic reconstruction: the Project Board highlights buildable civic work, previews the stage consequence, and keeps Build as an amber ceremonial action.
- Mobile now follows the two-deck direction: top rail plus emotionally visible village stage, a scrollable command deck, and a fixed bottom action shelf. Route-return mobile prioritizes the causality chain; project-payoff mobile prioritizes the buildable project card.
- Visual QA was expanded to capture command-console initial, route-return, and project-payoff states across desktop, tablet, and mobile. Latest proof path: `test-results/visual-qa/latest/summary.md` and `test-results/visual-qa/latest/screenshots/`.
- Proof run: `npm.cmd test -- App CommandConsole gameController progressionModifiers playtestTelemetry core villageProjects balanceSimulation`, `npm.cmd run build`, `npm.cmd run visual:qa`, in-app browser smoke at `http://127.0.0.1:5173/` and `http://127.0.0.1:5173/?commandConsole=1`.
- Intentionally not copied from Claude: sample mechanics, sample timings, fake economics, extra systems, and placeholder route math. The pass maps Claude's hierarchy and material system onto the current sim/controller surfaces.
- Remaining risk: this is still a local proof pass for the `?commandConsole=1` candidate. Do not promote it as default until the three-session human command-console gate confirms first-route return, project payoff, and equip causality without coaching.

## Rainline Screen Identity Slice - 2026-05-15

Source: Claude Design reference `CLAUDE_DESIGN_SCREEN_IDENTITY_OUTPUT_2026-05-15/Rainline Screen Identity System v1.html`. The HTML is treated as direction only; no Claude export screenshot was mounted as runtime art.

- Implemented the Board 12 first slice as a typed command world-stage binding in the real game: `HUB_COMMONS_FRESH`, `DISPATCH_LANTERN_GATE`, `ROUTE_IN_PROGRESS`, `ROUTE_RETURN`, `PROJECT_BUILD_READY`, and `PROJECT_BUILD`.
- The binding is derived from current `GameState`, objective, selected route, visible return summary, expedition timer, buildable projects, completed project ids, and reduced-motion state. It does not add saved visual-only state and does not move progression math into React/CSS.
- Fresh Commons now has dim glowhouse treatment, sparse lanterns, biomass-tier glow/moss seams, and no decorative element that reads as a button.
- Dispatch-ready now lights the Lantern Gate with amber ring, lantern wire, and tight cord treatment. Dispatch press produces `ROUTE_IN_PROGRESS` world state within the browser smoke window.
- Route-in-progress now adds rain depth, off-frame cord, and pylon/ETA line treatment so the stage reads as active travel instead of just a disabled button.
- Route-return now shows door/crates/puddle/cord-slack cargo cues while the return handoff is visible. Project-ready overlays chalk, ladder, and plans when Skylights is buildable.
- Completed projects render persistent patch overlays from `villageProjects.completedProjectIds`; `patch-glowhouse-skylights` gets a distinct Skylights patch. Unit coverage proves the patch derives from save-backed project completion.
- Visual QA now captures command-console initial, dispatch-ready, route-in-progress, route-return, project-ready, project-built, and mobile variants. Latest report: `test-results/visual-qa/latest/summary.md`; screenshots: `test-results/visual-qa/latest/screenshots/`.
- Proof run: `npm.cmd test -- CommandConsole CommonsPlazaV2Stack CommonsPlazaV2Overlay HubZonePlate qaState reducedMotionVisualContract visualReactivityFanout`; `npm.cmd test -- App CommandConsole gameController progressionModifiers playtestTelemetry core villageProjects balanceSimulation`; `npm.cmd run build`; `npm.cmd run visual:qa`; in-app browser smoke at `http://127.0.0.1:5173/?commandConsole=1`; `git diff --check`.
- Intentionally not implemented: the full 16-screen taxonomy, title-screen continuity polish, final `gate_plate` raster art, final `patch_set_v1` raster art, new mechanics, balance changes, accounts/backend/cloud saves, or any Claude export screenshot as a production background.
- Remaining risk: the proof slice uses CSS/SVG overlays because `gate_plate` and `patch_set_v1` are not runtime-safe final assets yet. Human taste still needs to judge whether the overlays feel like final cozy rainline identity or only a correct proof layer.

## Rainline Screen Identity Slice 2 - 2026-05-15

Source: same Claude Design reference, focused on `TITLE_RAINLINE_COMMONS`, Board 04 title row, Board 05 command-console opening continuity, Board 09 rain-as-material, Board 10 UI/background relationship, Board 11 mobile two-deck rules, Board 13 acceptance criteria, and Board 14 hard no list.

- Consolidated Slice 1 first: committed `90bbd44` (`Implement Rainline command world stage identity`) after `npm.cmd test -- CommandWorldStage CommandConsole qaState`, `npm.cmd run build`, and `git diff --check` passed.
- Committed as `7a47ec1` (`Implement Rainline title continuity`) after confirming the dirty files were task-owned and after `npm.cmd test -- TitleScreen CommandWorldStage CommandConsole qaState reducedMotionVisualContract`, `npm.cmd run build`, and `git diff --check` passed.
- Implemented `TITLE_RAINLINE_COMMONS` as a production title plate slot in `src/ui/TitleScreen.tsx` and `src/ui/TitleScreen.css`. It keeps the existing runtime-safe title plate, logo, and rain ambience, then layers a code-native Rainline Commons proof plate: wet plaza, glowhouse safe-window, mint moss seams, lantern wire, gate ring, cord, pylon distance, two rain depths, and puddle reflections.
- Title state continuity now derives from local save detection only: fresh title keeps the Commons dimmer; returning save lights extra lanterns, a restrained save lantern, and an amber cue on `Continue`. `New Village`, `Continue`, `Settings`, and `Credits` behavior is unchanged.
- Reduced motion still omits the rain video and marks the title Commons plate as a still pose; CSS disables the new wire, rain, lantern, and plaza-pulse animations under both explicit `data-reduced-motion` and `prefers-reduced-motion`.
- Visual QA now captures both `title` and `title-returning` alongside command-console initial, dispatch-ready, route-in-progress, route-return, project-ready, project-built, and mobile variants. Latest report: `test-results/visual-qa/latest/summary.md`; screenshots: `test-results/visual-qa/latest/screenshots/`.
- Proof run: `npm.cmd test -- TitleScreen CommandWorldStage CommandConsole qaState reducedMotionVisualContract`; `npm.cmd test -- App CommandConsole gameController progressionModifiers playtestTelemetry core villageProjects balanceSimulation`; `npm.cmd run build`; `npm.cmd run visual:qa`; in-app browser smoke at `http://127.0.0.1:5173/` and `http://127.0.0.1:5173/?commandConsole=1`, including mobile viewport override.
- Intentionally delayed: final `commons_plate_hero` raster art. This slice uses the current title ambience, existing runtime imagery, and CSS/SVG proof overlays so the continuity contract can be tested without blocking on new art generation.

## Rainline Screen Identity Slice 3 - 2026-05-15

Source: same Claude Design reference, focused on Board 04 handoff cards for `STATION_GLOWHOUSE`, `STATION_WORKSHOP_INTERIOR`, `PROJECT_BOARD_ARCHIVE`, and `DISPATCH_LANTERN_GATE` / route selection, plus Board 06 taxonomy, Board 08 place art direction, Board 09 rain rules, Board 10 UI/background relationship, Board 11 mobile two-deck rules, Board 13 acceptance criteria, and Board 14 hard no list.

- Added a typed command station identity backplate system in `src/ui/CommandStationBackdrop.tsx` and `src/ui/CommandStationBackdrop.css`. The binding derives from active command focus, current `GameState`, selected route readiness, useful Convert/Pack plans, buildable/completed projects, route return visibility, and reduced-motion state.
- Implemented four first-session surface IDs without new mechanics or final raster dependencies: `STATION_GLOWHOUSE`, `STATION_WORKSHOP_INTERIOR`, `PROJECT_BOARD_ARCHIVE`, and `ROUTE_MANIFEST_GATE`.
- Glowhouse now reads as a wet biological station: glass boundary, tray fills, mint mist/drip channel, biomass-tier visual state, and window-only rain.
- Solder Nook now reads as fabrication rather than a generic card: pegboard, solder lamp cone, steam vent, crate/workpiece stack, amber task light, and distinct Convert versus Pack activity states.
- Project Board now reads as civic reconstruction and archive: dry paper board, pinned cards, brass tacks, twine, chalk frame, and project-ready emphasis without rain on the paper surface.
- Route selection now reads as a manifest/gate sign-off: paper table, route stamp, cord, sign-off seal, and amber gate readiness only when the selected route can dispatch.
- The same identity binding also projects a non-clickable low-opacity stage treatment so blurred command-console screenshots distinguish Glowhouse, Workshop, Project Board, and Route Manifest while keeping mechanics and the action queue intact.
- Visual QA now captures command-console Glowhouse station, Solder Nook Convert, Solder Nook Pack, Route Manifest, and Project Board Archive states across desktop, tablet, and mobile. Latest report: `test-results/visual-qa/latest/summary.md`; screenshots: `test-results/visual-qa/latest/screenshots/`.
- Proof run: `npm.cmd test -- TitleScreen CommandWorldStage CommandConsole qaState reducedMotionVisualContract`; `npm.cmd test -- App CommandConsole gameController progressionModifiers playtestTelemetry core villageProjects balanceSimulation`; `npm.cmd run build`; `npm.cmd run visual:qa`; browser smoke at `http://127.0.0.1:5173/` and `http://127.0.0.1:5173/?commandConsole=1`; `git diff --check`.
- Intentionally delayed: Atlas, Dispatch Locker, Rainline Dock, Sister returns, Companion Habitat, Prestige, final station raster plates, `manifest_table`, `project_board`, and station hero plate production. This slice ships runtime-safe CSS/SVG proof layers only.

## AI-Surrogate Project-Effect Repair - 2026-05-15

Source: Opus 4.7 AI-surrogate first-session run after Slice 3 (`e7b40c8`). The surrogate passed first route start, route active, route return, and next-goal handoff, but failed strict project-effect comprehension because the first Project Board card did not visibly show what `Patch Glowhouse Skylights` costs and does before Build.

- Fixed locally in `src/ui/CommandConsole.tsx` and `src/ui/CommandConsole.css`: Project Board focus now prioritizes the Board ledger itself, pins the first buildable project as a civic paper ledger, shows `Cost` and `Effect` before `Build Skylights`, and keeps the Build action visible on desktop and mobile.
- First locked downstream rows now show prerequisite/state copy when space allows, such as `Complete Patch Glowhouse Skylights.` and `Complete Rig Lantern Gate Beacon.`
- Small opening CTA copy fix: the starter objective now says `Open Grow` instead of `Open Glowhouse`, while the actual loop-advancing command remains the highlighted Grow action.
- Follow-up consolidation removed the redundant core-card `Open Grow` panel CTA when an action-queue tile is already the real loop action; the bottom action queue remains canonical.
- Proof run: `npm.cmd test -- CommandConsole CommandConsoleStationBackdrop`; `npm.cmd run build`; `npm.cmd run visual:qa`; `git diff --check`. Manual screenshot check: `test-results/visual-qa/latest/screenshots/desktop-720p__command-console-project.png` and `test-results/visual-qa/latest/screenshots/mobile__command-console-project.png` show Cost, Effect, and Build without row clipping.
- This repair plausibly closes the surrogate's project-effect blocker, but it is still not a human verdict. Rerun the surrogate or the three-session human command-console gate before raster production.

## Signal Crew Trial - 2026-05-16

Manual Signal Crew is under trial inside the active route Crew Lantern block. It is hidden on the first-ever Market Alley shakedown, unlocks after the first route return, and only shortens the active route timer. It does not change rewards, drops, chance rewards, or route costs. Treat it as a feel/attention test, not a first-session pass condition. Stop and revise if testers describe it as another waiting chore or if it distracts from explaining route return, project payoff, equip payoff, or next action.

## Visual Designer Surrogate Pass Repair - 2026-05-17

Source: Claude visual-designer playtest of `?commandConsole=1`, evaluated as external input rather than authority.

- Accepted and fixed locally: the top resource rail now has per-resource identity hooks, CSS-drawn icons, and accent colors; station shortcuts keep their category color while inactive instead of reading disabled; core-loop actions and the bottom action queue now share action accents; completed project world patches get a restrained warm-in payoff; the visible debug caption under the command world stage was removed; Phaser canvas rendering now uses `image-rendering: pixelated`.
- Qualified: the report's "zero motion" claim was stale for the current repo. Command-world, station-backdrop, delta, route-line, and primary-action animations already exist and remain covered by the reduced-motion contract. In the in-app browser proof run, primary-button animation correctly resolved to `none` because the browser reported `prefers-reduced-motion: reduce`.
- Still true: the command-console stage is runtime-safe CSS/SVG proof art, not final raster production art. The `Rainline Commons fallback` label remains intentional until final Commons raster planes are available.
- Proof run: `npm.cmd test -- CommandConsole reducedMotionVisualContract`; `npm.cmd run build`; `npm.cmd run visual:qa`; `git diff --check`; in-app browser DOM/style proof at `http://127.0.0.1:5175/?commandConsole=1` verified five resource identity chips/icons, no debug caption, pixelated canvas rendering, reduced-motion-safe primary action state, and zero browser console errors.
