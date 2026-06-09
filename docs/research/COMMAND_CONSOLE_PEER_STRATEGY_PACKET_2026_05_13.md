# Command Console Peer Strategy Packet - 2026-05-13

Status: ready to paste into GPT 5.5 Pro Extended and Claude Opus 4.7 / Claude Code.

Purpose: run the peer evidence workflow on the current command-console blocker before making the next tuning/design change.

## Decision Question

The current blocker is:

> Route choice technically works, but does the first route decision create real agency?

Ask each model to rank the smallest next change most likely to improve first-session agency:

1. Route pacing.
2. First-return payoff.
3. Project/equip causality.
4. Convert pressure.

The desired output is not a broad redesign. It is one narrow, testable next slice.

## Peer Rule

Codex, GPT, and Claude start as peers. No model wins by role.

Claims win by evidence freshness, repo visibility, reproducibility, tests, browser proof, and alignment with the first-session playtest gate.

Codex usually executes local edits because it has current filesystem, shell, test, build, browser, and git access. That is an access/tooling fact, not an authority hierarchy.

## Current Product Gate

The live first-session question is:

> Does the opening route choice and first route return create real idle-game agency, or does it feel like arbitrary flavor before the game starts?

The command-console candidate must make this loop legible without coaching:

`route -> return -> project/equip -> next route`

Promotion gate for `?commandConsole=1`:

- New player starts Grow or first objective unaided.
- Player understands biomass -> parts -> supplies.
- Player sees route cost, timer, and reward before dispatch.
- Player sees active route timer and expected return.
- Player notices what the route return gave them.
- Player can state what the first project does before building.
- Player can state what equipping does before equipping.
- Player knows the next goal after first route/project/equip handoff.

Hard stop conditions:

- "I cannot tell what equipping does."
- "I cannot tell what building this does."
- "I cannot tell what the route gave me."
- "I do not know what to do next" immediately after the first return/project/equip handoff.

## Current Implementation Facts

Test URL:

`http://127.0.0.1:5173/?commandConsole=1`

Probe URL:

`http://127.0.0.1:5173/?commandConsole=1&playtestProbe=1`

Relevant files:

- `docs/archive/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`
- `docs/LIVE_LINK_PLAYTEST_GATE.md`
- `src/ui/CommandConsole.tsx`
- `src/content/expeditionRoutes.ts`
- `src/content/villageProjects.ts`
- `src/sim/objectives.ts`
- `playtest-artifacts/2026-05-13-route-choice/route-choice-playtest-summary.json`

Current starter routes:

| Route | Cost | Timer | Guaranteed reward | First-clear reward | Current route-tab label |
|---|---:|---:|---:|---:|---|
| Market Alley Ruins | 1 supplies | 1:00 | 8 scrap | 20 scrap, 1 route data | Short repeat |
| Rooftop Scrapline | 2 supplies | 1:30 | 13 scrap | 14 scrap, 1 parts | Steady salvage |
| Flooded Server Farm | 3 supplies | 3:00 | 36 scrap, 2 route data | 10 scrap, 2 route data, 1 blueprint | Richer, longer after starter return |

Current first project:

| Project | Unlock | Cost | Effect |
|---|---|---:|---|
| Patch Glowhouse Skylights | Clear any starter route once | 50 scrap, 600 biomass | Biomass production is 10% higher; adds patched skylights to Glowhouse |

Current command-console route lane shows:

- selected route name;
- cost;
- timer;
- guaranteed reward;
- chance reward;
- first-clear reward;
- dispatch button;
- starter route tabs with short labels.

Current project lane shows:

- project role;
- project name;
- cost;
- effect;
- state copy;
- build button state.

Current locker lane shows:

- empty state until routes return a useful find;
- selected versus equipped comparison once a drop exists;
- modifier impact copy;
- equip action.

## Current Evidence

Owner self-play, 2026-05-12:

- Command-console direction improved NGU-style legibility.
- The route -> wait -> convert -> return loop became easier to follow.
- Converting aggressively while waiting for route return created a small optimization groove.
- First route timer felt long relative to available choices.
- Early play risked reading as "the three-minute route or nothing" rather than an interesting route decision.
- First-return reward did not yet create enough immediate pull to suggest a genuine long playthrough.
- Project Board route unlocks and expedition drops started to create a better loop once discovered, but the payoff needs more tuning.

Tune already applied:

- Market Alley Ruins changed to 60 seconds.
- Market first clear adds 20 scrap and 1 route data.
- Market repeat reward remains 8 scrap.
- Rooftop Scrapline exists as a medium starter route.
- Command console labels first two route choices as short repeat versus steady salvage.
- Convert math intentionally unchanged.

Route-choice harness rerun, 2026-05-13:

- Market-first run stayed clean.
- Rooftop-first run no longer reverted to Market before dispatch.
- Market started at 1:13 and returned at 2:13.
- Rooftop started at 2:25 and returned at 3:55.
- Both runs exported telemetry.
- Both runs had no console or page errors.
- Route choice is technically working.
- Remaining issue: agency is still weak. Rooftop costs more, takes longer, and still needs a clearer first-choice payoff before public live-link testing.

Probe summary from harness:

- Market-first: route started once, finished once, no wait mark, no Flooded affect mark.
- Rooftop-first: route started once, finished once, no wait mark, no Flooded affect mark.
- Harness convert click rate was low, but this was an automated route-choice proof, not a human pressure test.

## Constraints

Do not broaden scope into:

- combat;
- equipment as a large system;
- large world map;
- many NPCs;
- relationship systems;
- market simulation;
- backend;
- accounts;
- cloud saves;
- Steam integration;
- multiplayer.

Do not recommend more hub-zone visuals before the first-session loop is coherent unless the visual change directly improves comprehension.

Do not assume the problem is solved by making all timers shorter.

Do not assume the problem is solved by adding more content.

Prefer one small change that can be verified with:

- targeted Vitest where applicable;
- `npm.cmd run test`;
- `npm.cmd run build`;
- browser or Playwright proof at `/?commandConsole=1`;
- the three-session command-console playtest protocol.

## Requested Output Format

Return exactly these sections:

1. **Verdict**
   - One sentence naming the most likely blocker.

2. **Ranked Levers**
   - Rank route pacing, first-return payoff, project/equip causality, and Convert pressure.
   - For each, give a short reason and confidence level.

3. **Smallest Next Slice**
   - Name one concrete change.
   - State why it is smaller and better than the alternatives.
   - Name the files likely touched.

4. **Acceptance Criteria**
   - Give observable criteria for tests/browser/human playtest.

5. **Risks**
   - Name the most likely way this recommendation could be wrong.

6. **Do Not Do Yet**
   - Name changes that would be tempting but premature.

7. **Review Notes For Codex**
   - What should Codex verify before implementing?
   - What should Codex prove after implementing?

## GPT 5.5 Pro Extended Paste Prompt

Paste this into a fresh chat inside the `NEON VILLAGE IDLE` project. Confirm the GitHub repo context is connected if available, but use the packet below as the source of truth for local unpushed evidence.

```text
We are using a peer AI workflow for Neon Village Idle. You, Claude, and Codex start as peers; no model wins by role. Claims win by evidence freshness, repo visibility, reproducibility, tests, browser proof, and alignment with the active playtest gate.

Task: evaluate the current command-console first-session blocker and recommend the smallest next testable slice.

Decision question:
Route choice technically works, but does the first route decision create real agency?

Rank these possible levers:
1. Route pacing.
2. First-return payoff.
3. Project/equip causality.
4. Convert pressure.

Use this evidence packet as source of truth for local/unpushed evidence:

[PASTE THE FULL "Command Console Peer Strategy Packet - 2026-05-13" CONTENT HERE, from Decision Question through Requested Output Format.]

Important constraints:
- Do not broaden into combat, equipment as a large system, large world map, many NPCs, relationship systems, market simulation, backend, accounts, cloud saves, Steam integration, or multiplayer.
- Do not recommend more hub-zone visuals unless the visual directly improves first-session comprehension.
- Do not assume shorter timers alone solve agency.
- Do not assume more content solves agency.
- Prefer one small change that Codex can implement and verify locally.

Return exactly the requested output format from the packet.
```

## Claude Opus 4.7 / Claude Code Paste Prompt

Use this in Claude Code as a review/planning task. If Claude Code is connected to the checkout, ask it to read the named files, but do not let it edit files for this pass.

```text
Review/planning only. Do not edit files. Do not create a branch. Do not run broad refactors.

We are using a peer AI workflow for Neon Village Idle. You, GPT, and Codex start as peers; no model wins by role. Claims win by evidence freshness, repo visibility, reproducibility, tests, browser proof, and alignment with the active playtest gate.

Task: evaluate the current command-console first-session blocker and recommend the smallest next testable slice.

Decision question:
Route choice technically works, but does the first route decision create real agency?

If you can access the repo, read only these files unless you need one narrow follow-up:
- docs/archive/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md
- docs/LIVE_LINK_PLAYTEST_GATE.md
- src/ui/CommandConsole.tsx
- src/content/expeditionRoutes.ts
- src/content/villageProjects.ts
- src/sim/objectives.ts
- playtest-artifacts/2026-05-13-route-choice/route-choice-playtest-summary.json

Rank these possible levers:
1. Route pacing.
2. First-return payoff.
3. Project/equip causality.
4. Convert pressure.

Use this evidence packet as source of truth:

[PASTE THE FULL "Command Console Peer Strategy Packet - 2026-05-13" CONTENT HERE, from Decision Question through Requested Output Format.]

Important constraints:
- Do not broaden into combat, equipment as a large system, large world map, many NPCs, relationship systems, market simulation, backend, accounts, cloud saves, Steam integration, or multiplayer.
- Do not recommend more hub-zone visuals unless the visual directly improves first-session comprehension.
- Do not assume shorter timers alone solve agency.
- Do not assume more content solves agency.
- Prefer one small change that can be implemented and verified locally.

Return exactly the requested output format from the packet. Include file references for any claim about current implementation.
```

## How Codex Should Compare Responses

After GPT and Claude return:

1. Check whether either model used stale or unavailable evidence.
2. Reject any recommendation that broadens forbidden scope.
3. Prefer the recommendation with the clearest first-session player payoff.
4. Prefer the smaller implementation if two recommendations are similarly plausible.
5. Turn the winning recommendation into one implementation slice.
6. Run local tests/build/browser proof before Claude `/review`.
7. If the diff crosses sim, UI, save, and browser behavior, consider Claude `/ultrareview`.

## Likely Files For The Next Slice

Do not treat this as a preselected answer. It is only the likely implementation surface:

- `src/content/expeditionRoutes.ts`
- `src/content/villageProjects.ts`
- `src/sim/objectives.ts`
- `src/ui/CommandConsole.tsx`
- `src/ui/CommandConsole.test.tsx`
- `src/sim/objectives.test.ts`
- `src/sim/expeditions.test.ts`
- `docs/archive/COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`
