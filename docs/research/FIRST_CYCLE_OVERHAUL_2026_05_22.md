# First-Cycle Overhaul Proof - 2026-05-22

Status: **implemented in current working tree; needs high-volume first-cycle
surrogate playtests, then real human evidence when available.**

Scope: improve the actual `src/reimagined` game, not make it larger. This pass
stayed inside crank/fixers/jobs, scrap, power, refinery, routes, project/gear/rig
payoff, Light, Charge, Major Expedition, and cycle-2 recovery. It did not add
combat, bosses, classes, lore resources, BigNumber, backend, Steam, a world map,
NPC systems, art waves, or old walking/command-console scope.

## Ranked Audit

1. Fresh-start clarity was too weak: title copy still read like a prototype and
   the first 15 seconds depended on the player parsing too much UI.
2. First-minute pacing over-rewarded repeated crank spam and did not frame the
   crank as a bootstrap rather than the whole game.
3. Routes had costs/timers/rewards, but first return payoff was easy to miss and
   the next action did not reliably hand off from route proof.
4. Projects, equipment, and rigs lacked enough before-after proof; some effect
   copy implied more than the engine actually did.
5. Light, Charge, Height, Insight, and Ascend copy was not consistently truthful
   about reset behavior, kept state, and cycle-2 benefit.
6. Early tabs exposed too much surface area before the player had context.
7. Automation and loadout language looked stronger than the actual implemented
   behavior.
8. Cycle 2 existed, but did not immediately feel different enough.
9. Proof was scattered across normal tests and browser smoke; there was no
   first-cycle harness measuring time/clicks through prestige.

## Passes

1. Repo-truth audit: read AGENTS, index/current-state docs, execution contract,
   `src/main.tsx`, `src/reimagined/App.tsx`, hook, sim, components, and style.
   Started from dirty-tree status and preserved incoming unrelated doc work.
2. Opening clarity: removed prototype/meta title copy, kept the public title as
   What Turns Above, simplified opening tab exposure, and added reset
   confirmation.
3. First-minute pacing: added crank cadence softening so frantic pulls lose
   leverage, while steady pulls still make the first minute active.
4. Route payoff: added a save-backed last route return summary with reward,
   first-clear, gear, rig, and next-action handoff.
5. Project/equipment/rig payoff: added compare/previews and made Pumphouse,
   Refinery Throughput, Cog multiplier, both-mult gear, and route memory effects
   change real engine outcomes.
6. Prestige and cycle 2: rewrote Light/Charge/Major Expedition copy, added kept
   and reset lists, added pending Turns Above, and made Turns Above speed fixer
   yields, crank leverage, and routes in cycle 2.
7. Balance/proof harness: added `scripts/first-cycle-proof.ts` and npm script
   `first-cycle:proof` to measure the first hire, refinery, route
   afford/dispatch/return, first project, Light, Charge, Major Expedition, and
   cycle-2 repeat milestones across three profiles.
8. Browser/visual proof: smoked title, crank, route active/returned, Workshop,
   Loadout, Ascend, and cycle 2 in-browser, then ran the reimagined visual QA
   matrix.
9. 2026-05-23 owner first-look correction: promoted Upgrades into the first
   Works viewport, moved Refinery out of the fresh tab row until first route
   proof, and dropped default Refinery allocation from 50% to 20% so early
   Scrap does not vanish behind a systems panel before upgrades/routes teach
   the loop.

## Milestone Evidence

Before this pass there was no repeatable first-cycle timing harness. The
observable repo blockers were qualitative but concrete: no first-route return
summary, fake/overstated automation surfaces, unclear project and loadout deltas,
false or incomplete Light/Charge/Ascend copy, and no explicit cycle-2 speed hook.

After this pass, `npm.cmd run first-cycle:proof` measured:

| Profile | First hire | Route dispatch | Route return | Refinery enabled | First project | Light | Charge | Major Expedition | Cycle-2 first route |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Idle-leaning | 0:08 | 0:24 | 0:36 | 0:36 | 1:34 | 1:48 | 1:20 | 8:49 | 9:16 |
| Moderate-active | 0:04 | 0:21 | 0:33 | 0:33 | 0:53 | 1:10 | 1:10 | 26:35 | 26:57 |
| Spam-active | 0:04 | 0:21 | 0:33 | 0:33 | 1:18 | 1:42 | 1:25 | 41:56 | 42:13 |

Missing milestones: none.

Interpretation: the first five minutes now teach upgrades first, then
crank/fixers/jobs into first-route proof, then low-allocation Refinery as a
post-route bridge instead of a fresh-start trap.
The first prestige can now happen quickly under an idle-leaning proof profile and
later under active profiles that bank more Cogs. That spread is acceptable for a
prototype proof, but it is the main human-playtest tuning risk.

## Sim Summary

- `npm.cmd run test -- src/reimagined --run`: 39 passed.
- `npm.cmd run test`: 100 files passed, 749 tests passed.
- `npm.cmd run build`: passed.
- `npm.cmd run balance:sim`: passed. Existing Major Expedition, Watershed,
  finite-cap, B4a, and B4b proof windows remained in target.
- `npm.cmd run first-cycle:proof`: all three profiles reached every milestone.

## Browser And Visual Proof

Local browser proof used `http://127.0.0.1:5173/` against the current checkout.

Covered states:

- Title: What Turns Above identity and Enter The Works.
- Fresh crank: next action, Hand Crank, Fixers, Jobs, and early tabs.
- Active route: cost, timer, expected haul, active state, and no console errors.
- Returned route: Last return summary, crew reward, new gear, new rig, and route
  proof handoff.
- Workshop: project effects, Refinery Max Rate preview, rig compare copy.
- Loadout: equipment compare preview.
- Ascend: requirements, reward, kept/reset/cycle-2 contract.
- Cycle 2: Turns visible and early loop still playable.

`npm.cmd run visual:qa:reimagined` produced 55 captures with 0 errors, 0
warnings, 0 console errors, and 0 page errors. Representative screenshots
inspected: desktop title, desktop/mobile Works, mobile active route, desktop
Workshop, desktop Loadout, desktop Ascend, mobile Workshop, and mobile Ascend.

## Remaining Risks

- The proof harness is deterministic and useful, but it is not a substitute for
  a human first-cycle playtest.
- Active profiles can take longer to prestige while earning more Cogs. That may
  feel smart, or it may feel like the game is punishing engagement.
- Mobile Ascend passes visual QA, but the kept/reset/cycle-2 contract sits below
  the first viewport. Watch whether a player scrolls naturally.
- Route Loop is implemented but intentionally narrow. Do not expand automation
  until playtest proves the current route loop is worth automating.
- The SVG/React Gearwell identity is serviceable for proof, but it is not final
  art and should not trigger an art wave before the playtest.

## Next Surrogate Batch

Use `docs/research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md`
for repeated Antigravity / Gemini 3.5 Flash blind browser runs before spending
scarce real human attention.

The surrogate batch should not be treated as human proof. Its job is to find
recurring first-cycle friction cheaply:

- first action in the first 15 seconds;
- crank, visible upgrades, jobs, first route proof, and post-route Refinery
  comprehension;
- first route affordance, dispatch, timer, and return payoff;
- project, gear, and rig payoff;
- Light, Charge, and Major Expedition kept/reset/cycle-2 contract;
- first two minutes of cycle 2;
- mobile Ascend readability and Workbench/automation timing.

Codex should patch only browser-evidenced P0 blockers or repeated P1 blockers,
then rerun the relevant tests and visual/browser proof.

## Human Playtest Script

1. Start from a fresh save at the current `src/reimagined` runtime.
2. Do not explain anything for the first 15 seconds. Record whether the player
   enters The Works, sees the Hand Crank, and knows the next action.
3. First minute: record crank clicks, first hire timing, whether the player
   notices jobs, and whether they try to spam the crank.
4. Minutes 1-5: record whether the player sees Upgrades without scrolling,
   understands route cost/dispatch/timer/return, and treats post-route Refinery
   as a low-allocation bridge rather than the first priority.
5. Continue to first Light and Charge. Ask the player to explain what they think
   those resources do before correcting them.
6. Continue to Major Expedition readiness. Before clicking it, ask what they
   think will be kept, reset, and improved in cycle 2.
7. After Major Expedition, play the first two minutes of cycle 2. Record whether
   it feels faster or different without being told why.
8. Stop immediately if the player is confused for more than 10 seconds on what
   to do next. Mark the exact screen and text that failed.

Pass criteria:

- Player knows the first action within 15 seconds.
- Player reaches route dispatch and return without external explanation.
- Player can describe at least one project, gear, or rig payoff in plain words.
- Player understands that Major Expedition resets the run but keeps Cogs, perks,
  inventory/loadout frames, rigs, Workshop projects, preferred route, automation
  toggles, settings, and lifetime stats.
- Cycle 2 feels faster or more capable within two minutes.

Do not build next:

- No combat, boss layer, classes, lore resource, BigNumber migration, backend,
  Steam work, world map, NPC system, art wave, or old walking/command-console
  revival until this playtest produces a sharper blocker.
