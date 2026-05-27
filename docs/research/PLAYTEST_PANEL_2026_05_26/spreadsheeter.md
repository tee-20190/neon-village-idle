# Playtest Verdict — Spreadsheeter
## What Turns Above (2026-05-26)

I am the Spreadsheeter. I play idle games 15-25 hours a week. I quit games that hide their math, lock state behind proprietary blobs, or give me nothing to model externally. I built the AD galaxy-farming sheet. I wrote the NGU auto-buyer. If I can't export numbers and put them in a spreadsheet, I'm gone in 20 minutes.

---

## Verdict

**Stay — conditionally.** The save export and formula transparency are genuinely good. The math is real and multivariate. One gap blocks full endorsement: the Stats panel exposes narrative prose where I need raw numerics. Fix that and this earns a long-term spreadsheet relationship.

---

## Honeymoon (first 5 min)

First thing I do in any idle game: look for a save export. Found it in under 30 seconds. `save.ts` exports via `buildSaveExportBundle()` — produces a versioned JSON file with filename `what-turns-above-save-v${CURRENT_SCHEMA}-${date}.json`, schema version, timestamp, FNV-1a checksum, and the full `GameState` tree in stable key-sorted JSON. That is a proper export. Not a base64 blob, not a clipboard hash — actual structured JSON I can parse.

The save shape is flat and human-readable: `state.r.scrap`, `state.r.power`, `state.r.charge`, `state.r.height`, `state.r.insight`, `state.r.cogs`, `state.ascension.turns`, `state.ascension.perks`, `state.workbench.*`, `state.automation.*`, `state.infrastructure.bestRouteReturn`, `state.completedRoutes`, etc. Every field I need to model is a named scalar. No opaque blobs. This is Antimatter Dimensions-tier export discipline.

Second thing I do: look for formula sources. The Stats panel has a "Formula source drawers" section (`StatsPanel.tsx` lines 126-149) that lists route duration, route reward, Light/Charge, and permanence formulas with source file paths. That is extraordinary. The game ships formula citations as UI text. `trust.ts` `deriveFormulaSourceRows()` produces rows like: "Route duration: base route time * loadout * route breakpoints * feed chains * Calibration Rail level * Route Duration Chamber * Works Posture, divided by route speed. Source: src/reimagined/sim/engine.ts routeDurationMs." I have never seen a game ship its own formula breakdown in the stats panel.

Honeymoon rating: I am not leaving.

---

## Day 1 (first session, ~60 min)

The optimization problem becomes clear fast and it is not trivial. Multiple interacting multiplier chains:

- Route duration multiplier: loadout frame (tool/mod/token) * route breakpoints (return-count thresholds) * feed chains (stacked topology bonuses) * Calibration Rail level (persists through ascension) * Route Duration Chamber * Works Posture
- Route reward: base + breakpoints, then directive modifier + Works Posture modifier
- Launch cost: base cost * (1 - routeCompression) where compression comes from certified best-return memory + Workshop projects

That is at minimum 6-8 independent variables to optimize per route decision. I can model this. The `diagnostics.ts` file (`getRouteForecast()`) exposes `durationMs`, `expectedReward`, `bottleneck`, `nextThreshold.current/.target/.after/.progress`, and `loadout` delta text — all as structured data objects, not display strings. I can read these from the save export and reconstruct the optimizer state.

The `deriveFormulaSourceRows()` function names the exact source files with function names. I opened engine.ts in my browser devtools and it matched. This is the transparency bar that kills or saves idle games for me.

The automation surface (`automationComposer.ts`) has 4 scriptable behaviors: Route Loop (locked behind Coil Ledger project), Refinery Max Rate, Auto-Patrol, and Workbench calibration rules. Each has a clear unlock condition, a stop condition, and a status enum (locked/armed/running). This is exactly what I want to script. The Route Loop has `routeLoopMode: "preferredThenFallback" | "bestAffordable"` and `routeLoopStopCondition: "majorExpeditionReady" | "nextBreakpoint" | "never"`. That is a real automation grammar.

What slows me on Day 1: the StatsPanel "This Cycle" section shows `fmt(state.r.charge, 0)` and `fmt(state.r.insight, 0)` — but no raw rates. I want scrap/sec, power/sec, and the exact current refinery output. The "Lifetime" section shows lifetime totals (good), but current production rates are not surfaced as numbers. I have to infer them from the formula rows rather than read them off the panel. That is friction.

---

## Day 7

The ascension system is the long game and it is genuinely interesting. The Calibration Rail carries through Major Expeditions. The `previewAscension()` function in `diagnostics.ts` (lines 944-1096) exposes exact numbers: `pendingCogs(state)`, `pendingTurns(state)`, `requirementRows` with `have/need/missing/ready` per resource, `keptRows/resetRows/convertedRows` with explicit detail text. The ascension preview is fully transparent — I know exactly what I get, what resets, and what carries forward before I commit.

The `secondRunComparisonReport()` function (lines 1131-1200) does a side-by-side first-run vs current-run comparison on starter route cost, route duration, job pace, and Light handling. That is a second-run optimizer's dream. The numbers are exact: `formatRewardLine(baselineCost)` vs `formatRewardLine(currentCost)`, `formatDurationLabel(baselineDuration)` vs `formatDurationLabel(currentDuration)`.

The AboveNumber system (`aboveNumbers.ts`) is mantissa/exponent pairs, properly normalized, with finite-check guards. Scale to 1e420 is already proven by the spike test in `aboveEngineSpike.ts`. That tells me the game is thinking about BigNumber scale before it ships it — the dev has done the math.

Day 7 concern: the `deriveAutomationComposerRows()` function describes automation state but I cannot yet write custom rule scripts from outside the game. The Workbench calibration rules exist as an internal automation grammar, but there is no external scripting hook (no save-state mutation endpoint, no JS console API exposed as a dev mode). My NGU auto-buyer worked because I could write to localStorage directly — that is still possible here since the save is plain localStorage JSON, but there is no blessed scripting surface. That is a gap, not a dealbreaker.

---

## Top 3 Concerns

**1. StatsPanel hides production rates behind prose** (`src/reimagined/components/StatsPanel.tsx` lines 343-365)

The "This Cycle" and "Lifetime" sections show `fmt(state.r.charge, 0)` and `fmt(state.r.insight, 0)` — two raw resource values — but no current rates (scrap/sec, power/sec, light/sec, charge/sec, current refinery throughput). The "Formula source drawers" section cites the formula but does not display the current computed values. I need a row like: "Scrap rate: 12.4/s (3 fixers x 4.1 avg base + 0.8 crank)." Without production rates as numbers I cannot validate my external model against live play. This is the single largest gap between WTA's data surface and spreadsheet-ready.

**2. Automation grammar is in-game only; no external scripting endpoint** (`src/reimagined/sim/automationComposer.ts` entire file)

The Route Loop, Refinery Max Rate, Auto-Patrol, and Workbench rules are solid as in-game automation. But I cannot script them externally. There is no `window.wtaState` or `window.wtaDispatch` exposed in dev mode. I can write to localStorage directly (the save format is documented and human-readable — that is a genuine workaround), but the game does not bless external tooling. For the NGU-depth audience this game targets, a `window.__WTA_DEV__` object with `getState()` / `dispatch(action)` would be the difference between a game I script and a game I merely optimize manually.

**3. Balance proof checks behavior but not formula constants** (`src/reimagined/sim/balanceProof.ts` lines 34-90)

The `runWtaBalanceProof()` checks that resources are non-negative, objectives name repairs, save export checksums are valid, and route durations are >= 4000ms across 6 QA snapshots. That proves correctness but does not publish the formula constants (base route rewards, multiplier caps, breakpoint thresholds, calibration rail tiers). A spreadsheeter needs those numbers in a stable, machine-readable form — ideally a `getFormulaConstants()` export that ships the same data the `trust.ts` formula rows describe as prose. Right now I have to read `content.ts` to find `ASCEND_CHARGE_THRESHOLD`, route base rewards, job base scrap, etc. They are there — but they are scattered across content.ts, not consolidated in an exported constants surface.

---

## What Would Convert Me Fully

Two changes flip this from "conditionally stay" to "I am building the community spreadsheet":

1. Add a "Live Rates" section to StatsPanel that shows current computed production values as raw numbers: scrap/sec, power/sec, light/sec, charge fill rate, refinery throughput per enabled line, and the current routeDurationMs for the selected route. The formula rows already cite the sources — just evaluate them and display the result. 10 stat cards, all numeric.

2. Expose `window.__WTA_DEV__ = { getState, dispatch, getFormulaConstants }` behind a dev flag or URL parameter (e.g., `?devMode=true`). The QA instrumentation already uses `?qaState=` URL params — this is the same pattern. With a blessed console API I can write auto-buyer scripts in 30 minutes and post them to the community. That is free marketing to exactly the NGU-depth audience this game is targeting.

Both are low-risk additions: the data already exists in the sim. It is a question of surface, not architecture.

---

## Evidence Summary

| Question | Answer | Evidence |
|---|---|---|
| Save export as JSON? | Yes, full structured export with checksum | `save.ts:83-102` `buildSaveExportBundle()` |
| Human-readable save? | Yes, stable key-sorted JSON, all scalars named | `save.ts:242-254` `stableReplacer()` |
| StatsPanel: full numerics or prose? | Partial — 2 raw resource values, rest is prose | `StatsPanel.tsx:343-365` |
| Formula accessible in-game? | Yes, formula source drawers with file paths | `StatsPanel.tsx:126-149`, `trust.ts:54-82` |
| Dev/debug mode? | QA state snapshots via URL params; no console API | `qaInstrumentation.ts:9-54` |
| Optimization problem hard? | Yes — 6+ multiplier chains, non-trivial ascension tradeoffs | `diagnostics.ts:944-1096` `previewAscension()` |
| Can I build an external spreadsheet? | Yes from save export; rates require inference | `save.ts`, `content.ts`, `trust.ts` |
| Would the spreadsheet help? | Yes — ascension timing, route selection, loadout delta are all modelable | `diagnostics.ts` `getRouteForecast()`, `secondRunComparisonReport()` |
| Number type for BigNumber scale? | Custom mantissa/exponent pairs, validated to 1e420 | `aboveNumbers.ts:1-168`, `aboveEngineSpike.ts:30-41` |
| Automation scripting? | In-game grammar only; no external API | `automationComposer.ts:1-109` |
