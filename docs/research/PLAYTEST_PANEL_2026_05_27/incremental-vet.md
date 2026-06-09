# Playtest Verdict — r/incremental_games Vet
## What Turns Above (2026-05-27)

I am the r/incremental_games veteran. I play idle games 15–20 hours a week. I have been on the subreddit since Cookie Clicker was new. I write the launch-week threads. I quit games that are NGU with a skin, derivative prestige loops with no thesis, or prototypes shipped as finished products. My baseline is AD/Synergism/NGU/Melvor/Trimps/Kittens. I know what Condition systems looked like before WTA, I know what BigNumber migrations look like when they go wrong, and I know when a game is reading its genre vs. faking it.

---

## 1. Verdict

**Stay (conditional) — held from 2026-05-26, but one concrete move up.**

The structural novelty is unchanged. The Phase 1+2 player-panel remediation (`84eac37`) added two materially useful signal systems: `playerPanelPhase2.ts` (route net-flow preview, live-rates summary, expedition readiness with one-more-route simulation) and `sessionSignals.ts` (document-title state, unread log count, ticker event tagging). These are not cosmetic — they close two of the three top complaints the genre levels at menu-heavy idlers: "I don't know if this route is worth it" and "I don't know when to check back." The first-cycle proof harness (`test-results/first-cycle-proof/latest/summary.md`) now runs three profiles (idle, moderate, spam) to Cycle 2 with zero missing milestones. That is real harness progress. But pacing is still prototype-compressed (4–7 min to first Major Expedition vs. the 60–120 min full-game target), and the Gearwell stage reactions are still design intent, not verified ship. Conditional hold. Not worse. Not launch-ready.

---

## 2. Honeymoon (first 5 min)

Same opening as 2026-05-26 with one new signal: the document title now reads the actual game state — "Route ready," "Major Expedition ready," "Idle" — via `sessionSignals.ts:deriveDocumentTitle`. This means a browser tab gives a re-engagement cue without the player keeping the tab open. That is a small but real idle-genre courtesy. Chillquarium and Melvor do tab-title state; WTA now does it too. First impression is: the dev is reading the right design checklists.

The opening loop (crank → scrap → fixer → first route) hits the correct verb sequence. First-cycle proof confirms "first route affordable" at 0:17–0:24 across all three profiles. That is fast enough to feel responsive, slow enough to read the tutorial surface. The resource names (Scrap, Power, Light, Charge, Height, Insight, Cogs) are still well-named and each one has a stated role. No junk currencies.

---

## 3. Day 1 (first session, ~60 min)

**What hooks me:**

`deriveExpeditionReadinessSummary` in `playerPanelPhase2.ts:114` now gives the player a one-more-route simulation: it finds the best startable route, runs `completeRoute(startRoute(state, routeId))`, and shows the readiness delta in percent, Cogs delta, and Turns delta. This is the genre's classic "one more run" feedback loop, but implemented as a forward-looking preview rather than a backward-looking summary. Antimatter Dimensions' "Eternity" button shows how much you'll gain; WTA shows that plus what route gets you there fastest. That is a meaningful UX improvement over the genre baseline.

`deriveRouteLaunchNetFlowPreview` in `playerPanelPhase2.ts:172` decomposes a route into cost-now, generated-during-route (current rate × duration seconds), reward-on-return, and net delta per resource. A player can see before launch whether a 12-minute Sump Dive will net positive or negative Scrap given their current refinery allocation. NGU's combat simulator and Synergism's spreadsheet-mode are the closest prior art; WTA puts this inline in the route panel. This is the anti-guide mechanic the gamemap promised. It is now partly shipped.

Route Conditions remain the structural novelty (cited in prior verdict). Nothing here changes that assessment. The composability of Conditions with live automation — `routeConditionDurationMultiplier` and `applyRouteConditionReward` applied inside the normal route tick, not in a paused challenge mode — is still the clearest "this hasn't been done this way" moment in the build.

**What bores me:**

The automation layer (`automationComposer.ts`) has four rows and has not changed. The `workbench_rules` row is still the interesting one (mastery-gated automation), but Workbench calibration puzzle engagement is not surfaced in the first-cycle proof or in any file I can read as shipped content. The 4-7 minute first cycle doesn't have time to show the Workbench arc.

`progressionMuseum.ts` still tracks five milestones and still reads as a directed tutorial checklist with a thematic label rather than a novel presentation layer. No change here from 2026-05-26.

`operatorIdentity.ts` still derives four read-only rows. Still a stats summary, not a build axis.

The first-cycle proof shows Cycle 2 is reached with 1 route since expedition across all three profiles. That is a thin post-reset hook. The compressed second cycle (7 seconds between Major Expedition and Cycle 2 first route return in idle profile) does not give the player time to feel the Watershed-compressed replay arc that is the game's long-arc bet.

---

## 4. Day 7 / Long-arc

The bet is the same as 2026-05-26: Watershed-compressed second cycle + mastery-gated automation + living Gearwell stage. Nothing in this commit changes the long-arc picture materially. The `watershedRouteCompressionMultiplier` formula (`0.88^count * 0.97^echoes` for tier 1-2 routes, `watershed.ts:142`) is still the right mathematical shape — enough compression to feel faster without collapsing the route loop entirely.

What is new in this commit that affects Day 7: the `deriveDocumentTitleStatus` function correctly surfaces "Major Expedition ready" as the document title, which means returning players who have been away for hours get an immediate re-engagement signal. That is the passive hook that Melvor and NGU rely on. Operational but not yet validated against a real returning-player scenario.

What still drops me at Day 7: the Above Engine Echo economy. One Echo per Watershed, applying `0.97^echoes` compression to tier 1-2 route costs, is still thin. The `darkPatternAudit.ts` correctly confirms the system passes its own audit (`no_hidden_odds`, `no_daily_pressure`, `deterministic_anomalies` all pass), but audit-passing is not the same as engaging content. An Echo reward that moves route timers by ~3% per Echo is a placeholder economy, not a second prestige layer.

---

## 5. Cross-archetype conflicts

**Against cozy/snacker:** The route net-flow preview (`playerPanelPhase2.ts:172`) that the optimizer loves is information density the snacker does not want. The panel shows cost-now, generated-during-route, reward-on-return, and net-delta for every resource on every route. This is the right tool for a 150-hour optimization arc. For someone who wants to check in every 30 minutes, it is a spreadsheet in a game. The gamemap gambles that the panel can be ignored by cozy players while being available for optimizers. That gamble is not yet tested.

**Against streamer:** The document title state surfacing (`sessionSignals.ts:deriveDocumentTitle`) is good for the snacker returning to a tab. It is noise for a streamer who wants visible-from-the-stream feedback — a browser tab title does not show on stream. The Ticker is the correct stream-facing surface and it is present (`Ticker.tsx`), but the ticker event tagging in `sessionSignals.ts` (`route`, `drop`, `milestone`, `ascend`, `action`, `system`) is not yet driving a visually prominent enough ticker for stream legibility. Streamers will look at the main stage and miss events.

---

## 6. Recommended next move

**One-more-route preview → first-cycle pacing validation.**

`deriveExpeditionReadinessSummary` is shipped and correct. The next action is to wire it into a validated 60–120 minute first-cycle run — not the prototype-compressed harness, but a deliberately paced full run — and confirm the one-more-route preview feels accurate rather than optimistic. The harness (`scripts/first-cycle-proof.ts`) already has the telemetry shape; the gap is that `prototype-compressed` is the labeled mode and the `full-game` mode is not yet parameterized. A single harness run with slower tick multipliers that hits the 60-minute target is the highest-leverage proof artifact the project does not yet have. It gates every "is this ready for human playtest" decision downstream.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26): **"Stay — with serious caveats about prototype gap."**

Current verdict: **Stay (conditional)** — same verdict, slightly more confident, one concern resolved.

**File:line that moved me:** `src/reimagined/sim/playerPanelPhase2.ts:114–170` — `deriveExpeditionReadinessSummary` with `oneMoreRoute` simulation. This closed my Concern 1 from 2026-05-26 partially: the "before/after compare" UX guarantee from the gamemap §7 is now partly in the codebase rather than purely in the design doc. The route net-flow preview at `playerPanelPhase2.ts:172` closes the "no hidden odds" dark-pattern concern at runtime (`darkPatternAudit.ts:74`).

**File:line that failed to move me:** `src/reimagined/sim/progressionMuseum.ts:15–76` — still 5 milestones, still a tutorial checklist. `src/reimagined/sim/operatorIdentity.ts:10–46` — still four read-only rows, still no mechanical bite. Neither changed in this commit.

**Net:** The Phase 1+2 remediation did the right things — signal surface, net-flow transparency, document-title hooks — but left the three structural caveats (pacing unvalidated, Gearwell stage unreacted, Operator Identity cosmetic) untouched. Verdict holds. Movement is within the "Stay" band, not across it.

The top Reddit comment on launch day, if launched from this state:

> WTA finally has the one-more-route preview that AD has wanted since 2016 — you can see your expedition readiness percentage move before you commit. Route Conditions composing with live automation instead of pausing it is still the cleanest challenge-system design I've seen in this genre. But the first cycle is still a 7-minute sprint in the prototype and the Gearwell stage doesn't react to what you've built yet. Design bones: best I've seen this year. Ship state: not yet. Wishlist and check back at EA with a real 90-minute first climb.

---

*Verdict filed 2026-05-27. Build commit `84eac37`. Source files evaluated: `src/reimagined/sim/playerPanelPhase2.ts`, `src/reimagined/sim/sessionSignals.ts`, `src/reimagined/sim/darkPatternAudit.ts`, `src/reimagined/sim/watershed.ts`, `src/reimagined/sim/aboveEngineSpike.ts`, `src/reimagined/sim/aboveNumbers.ts`, `src/reimagined/sim/automationComposer.ts`, `src/reimagined/sim/routeConditions.ts`, `src/reimagined/sim/progressionMuseum.ts`, `src/reimagined/sim/operatorIdentity.ts`, `src/reimagined/sim/trust.ts`, `src/reimagined/sim/worksLedger.ts`, `test-results/first-cycle-proof/latest/summary.md`, `docs/research/PLAYTEST_PANEL_2026_05_26/incremental-vet.md`.*
