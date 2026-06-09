# Playtest Verdict — Spreadsheeter
## What Turns Above (2026-05-27)

I am the Spreadsheeter. I play idle games 15-25 hours a week. I built the AD galaxy-farming sheet. I wrote the NGU auto-buyer. I quit games that hide their math, lock state behind blobs, or give me nothing to model. My bar: export the save, read the formulas, build the spreadsheet, win.

---

## 1. Verdict

**Stay.** The live-rates gap that blocked full endorsement on 2026-05-26 is closed. StatsPanel now surfaces computed production rates as raw numerics. The math is real, the data is accessible, and the optimization problem is still genuinely multivariate.

---

## 2. Honeymoon (first 5 min)

Save export: same as prior build. `save.ts:83-102` `buildSaveExportBundle()` produces a versioned, checksum-validated, key-sorted JSON file. The shape is flat named scalars throughout the `GameState` tree. No blobs, no opacity. Clipboard copy and file download both present in `SettingsMenu.tsx:40-59`.

Formula drawers: still shipping. `trust.ts` `deriveFormulaSourceRows()` produces labeled rows with source function names and file paths. `StatsPanel.tsx:214-226` renders them under "Formula source drawers." The game still documents its own math inside the UI.

New on this build: the "Live Rates" section is present at `StatsPanel.tsx:101-148`. It renders a `wta-stat-grid` of `liveRates.rates` — each row has an `id`, `label`, and `perSec` field. Adjacent to that, a full route net-flow table showing per-resource: cost now, rate carry during route, reward on return, and net delta. That is exactly what was missing. `playerPanelPhase2.ts` (`deriveLiveRatesSummary`) computes these from the live `GameState`. The data is `number`, not display string — `row.perSec` is passed through `formatRateValue()` only at render time.

Honeymoon rating: I am staying. No hesitation.

---

## 3. Day 1 — data export surface, can I scrape

Save is localStorage key `wta_combined_prototype_v2` (`save.ts:29`). Open browser devtools, `JSON.parse(localStorage.getItem('wta_combined_prototype_v2'))` gives the full state tree. Alternatively: Settings → copy export → paste into my sheet. The export JSON includes `schemaVersion`, `exportedAt`, `checksum`, and the full `state` object with all resource scalars, automation flags, route history, ascension perks, infrastructure, and workbench state.

What I can build on Day 1 from the export alone:
- Route return value table (base reward per route × multiplier stack from loadout/breakpoints/feed chains/calibration rail)
- Ascension timing model (`ASCEND_CHARGE_THRESHOLD`, `ASCEND_HEIGHT_THRESHOLD`, `ASCEND_INSIGHT_THRESHOLD` are named constants in `content.ts` — readable from source, not magic numbers in the save)
- Launch cost optimizer: `state.infrastructure.bestRouteReturn.completedCount` × compression formula from `infrastructure.ts` `routeCostReducerBreakdown()`

The `deriveStatsLiveDiffRows()` function (`display.ts:274-304`) produces a "LATEST RETURN" table showing per-resource before/after/delta/source for the last filed route return. That is the scrape surface I need for session-by-session tracking. Each row has a stable `id` field (`return:${resource}`) suitable for automated extraction.

QA instrumentation surface (`qaInstrumentation.ts:9-61`): seven URL param states (`?qaState=works`, `?qaState=route-returned`, etc.) expose deterministic game states for automated testing. I can load `?qaState=closed-beta-ready` and scrape the full rendered stats panel without playing to that state. That is a blessed external-read surface.

Remaining gap: no `window.__WTA_DEV__` console API. I can still write to localStorage directly (the save format is stable and documented), but there is no game-blessed dispatch hook. This matters for writing auto-buyers that interact with the running sim rather than mutating cold save state.

---

## 4. Day 7 / long-arc — external modeling reward

The ascension math rewards modeling. `diagnostics.ts:944-1096` `previewAscension()` computes exact `pendingCogs(state)` and `pendingTurns(state)`, requirement rows with `have/need/missing/ready` per resource, and `keptRows/resetRows/convertedRows` with explicit detail text. I can simulate this from my spreadsheet using the same constants `content.ts` exports.

`secondRunComparisonReport()` (`diagnostics.ts:1131-1200`) runs a live comparison of first-run vs current-run on starter route cost, duration, job pace, and Light handling — each with a before/after pair and delta text. That is a second-run optimizer's dream. The numbers are exact function calls (`routeDurationMs`, `effectiveRouteCost`, `routeCostReducerBreakdown`), not approximations.

The Works Ledger (`worksLedger.ts`) persists the Calibration Rail level across ascensions. That gives me a permanent compound interest variable to model — rail level raises the duration multiplier floor each cycle. Combined with the `secondRunComparisonReport()` delta rows, I can track run-over-run efficiency improvement in my sheet.

The live rates panel (`playerPanelPhase2.ts`) computes refinery throughput per-line: `inputPerSec`, `outputPerSec`, allocation fraction, enabled status. Combined with the route net-flow table (cost / rate carry / reward / net delta per resource), I have the full resource flow model surfaced as UI-readable data. I can validate my spreadsheet against the live panel on every session.

The AboveNumber system (`aboveNumbers.ts`) uses mantissa/exponent pairs scaling to 1e420. The spike test in `aboveEngineSpike.ts` proves the engine is already thinking about post-first-cycle scale. My spreadsheet needs to handle this — I will use logarithmic columns from the start.

Day 7 verdict: the math is deep enough to model. There is a community spreadsheet waiting to be built here.

---

## 5. Cross-archetype conflicts

Vibes player: the Trust Drawers (`StatsPanel.tsx:200-238`) expose formula source rows, save/export trust rows, and allocation grammar rows by default — all visible in the Stats tab. A vibes player will see walls of mechanical text. The density mode toggle (`settings.densityMode`) exists but the Stats panel does not suppress the Trust Drawers in compact mode — `details` elements default to `open={state.settings.densityMode !== "compact"}` for the shared allocation grammar, but other drawers are always visible. That tension is real: the math transparency that makes me stay is the same wall that bounces the vibes player who just wants to see numbers go up.

Casual check-in player: the "Live Rates" and "LATEST RETURN" live diff sections at the top of Stats are dense tables. A player who checks in twice a day does not need per-resource net flow on every visit. This is the right data for me; it may feel like a spreadsheet *inside* the game for someone who just wants the next bottleneck.

The Bottleneck Roadmap section (`StatsPanel.tsx:175-198`) mediates this well — it gives three horizon modes (Short / Away / Climb) with a single action recommendation and a source citation. That is a low-density entry point to the same data. The conflict is manageable because the Stats tab is opt-in.

---

## 6. Recommended next move

Ship `window.__WTA_DEV__ = { getState, dispatch }` behind `?devMode=true`. The QA instrumentation already uses URL params (`qaInstrumentation.ts:9-61`) — this is the same pattern. With a blessed console API I can write auto-buyer scripts in 30 minutes and post them to the NGU-depth community. That is free marketing to exactly the audience this game is targeting. The data exists in the sim. It is a surface decision, not an architecture one.

Secondary: consolidate the formula constants (`ASCEND_CHARGE_THRESHOLD`, route base rewards, breakpoint tables) into a single exported `getFormulaConstants()` function in `content.ts` or a new `constants.ts`. Right now they are scattered across `content.ts` and readable only from source. A machine-readable constants export lets me build the community spreadsheet without reading TypeScript.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict line (`docs/research/PLAYTEST_PANEL_2026_05_26/spreadsheeter.md`, line 10):

> **Stay — conditionally.** The save export and formula transparency are genuinely good. The math is real and multivariate. One gap blocks full endorsement: the Stats panel exposes narrative prose where I need raw numerics. Fix that and this earns a long-term spreadsheet relationship.

**Held and moved: conditional lifted.**

The file:line change that moved me: `StatsPanel.tsx:101-148` — the "Live Rates" section is new in this build. It renders `liveRates.rates` (each with `perSec` as a raw number) and a full route net-flow table (cost / rate carry / reward / net delta per resource). This was the exact gap named in §Concern 1 of the prior report: "scrap/sec, power/sec, and the exact current refinery output" were absent. They are present now.

The `display.ts` file (`deriveStatsLiveDiffRows()`, lines 274-304) is also new — it produces a structured "LATEST RETURN" table with stable row IDs, before/after/delta/source per resource. That closes the session-scrape gap I noted for Day 1.

The two remaining gaps from the prior report (no `window.__WTA_DEV__` console API; formula constants scattered across `content.ts`) are still open. Neither is a dealbreaker at this depth. The conditional is removed. The verdict is a clean Stay.
