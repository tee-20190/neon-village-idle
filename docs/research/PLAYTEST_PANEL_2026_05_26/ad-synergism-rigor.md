# Playtest Verdict — AD/Synergism Math Lover

I am the math lover. I play idle games 10–15 hours/week. I quit games that hide formulas behind "this number goes up."

---

## 1. Verdict

**Stay — cautiously. The formula spine is present and mostly readable, but the tooltip decomposition layer is a docs drawer, not an inline tooltip. Fix that and I'm in for the long haul.**

---

## 2. Honeymoon (first 5 min)

The unlock thresholds are named and explicit. `content.ts` shows every job at its `unlockResource`/`unlockAmount` value — I can see that `hot_salvage` unlocks at 30 Scrap, `vent_run` at 15 Power, `deep_haul` at 250 Scrap (`src/reimagined/sim/content.ts` L34–83). That alone is better than 80% of idle games on Steam right now.

The ascension thresholds are three hard numbers: `ASCEND_CHARGE_THRESHOLD = 300`, `ASCEND_HEIGHT_THRESHOLD = 120`, `ASCEND_INSIGHT_THRESHOLD = 14` (`content.ts` L903–906). I can write those on a sticky note. This is AD-level legibility for the prestige gate.

The refinery ratios are explicit: `scrap_to_power` is 4 in → 1 out, `power_to_light` is 2 in → 0.75 out (`content.ts` L248–263). The refinery preview string in `infrastructure.ts` even spells out the batch formula in its `ratioLine` field: `"N scrap -> N power per second before batch efficiency"` (L289). That is a tooltip I will read.

First impression: the dev thinks in formulas. The data is there.

---

## 3. Day 1 (~60 min)

**What hooks me:**

Route directives are a genuine optimization surface. The four directive modes — survey, materials, proof, expeditionPrep — each show exact multipliers in `content.ts` L432–487. "Materials" is +20% scrap/power/light and -8% height/insight/charge. "Proof" is the inverse. I can build a spreadsheet from this immediately. The readiness stacks cap at 2, consumed on Major Expedition — that's a real timing decision I can plan.

The upgrade cost formula is transparent: each upgrade has `baseCost` and `costGrowth` in the definition (`content.ts` L93–226). `scrap_mult` starts at 50 with growth 2.25, capped at 12 purchases. I can derive the total investment cost of a full upgrade line by hand.

Route breakpoints fire on exact thresholds and grant named bonuses. Six breakpoints are defined, each triggering at `threshold: 2` route returns and producing specific effects — e.g. `sump_light_filter` adds +2 Light on future returns, `gear_stair_switchbacks` cuts route time by 12% (`content.ts` L517–595). These are milestones I can plan toward.

The `routeCostReducerBreakdown` function in `infrastructure.ts` L143–196 decomposes route cost reduction into named contributions: best certified return (capped at 8%), Pumphouse Clock (+2%), Coil Ledger (+2%), and Workbench Memory (variable). The cap is 12%. StatsPanel actually renders this breakdown (`StatsPanel.tsx` L185–190): the "Machine Remembers" card shows the certified route and the compression percentage. That is multiplier decomposition done right.

The Watershed compression formula is readable: `Math.pow(0.88, state.watershed.count) * Math.pow(0.97, state.watershed.echoes)` applied to tier-1 and tier-2 route durations (`watershed.ts` L142). Two parameters, explicit exponents, I can compute cycle-by-cycle compression in a spreadsheet.

**What starts to worry me:**

The per-job yield math — how `baseScrap: 6` on `pick_scrap` becomes actual scrap in my inventory — is not visible here. I can see the multiplier effects in the upgrade `effect` strings ("+15% Scrap from all jobs"), but the composition function that adds them up is in `engine.ts`, not surfaced in UI as a decomposed display. The "Source math" card in StatsPanel (`StatsPanel.tsx` L77–83) renders `works.sourceLines`, which comes from `getWorksDiagnostics` in `diagnostics.ts` — I'd need to read that file to know if it shows me "6 base * 1.15 (Tempered Picks) * 1.35 (Salvage Yoke rig) = 9.2" or just "current scrap rate: 9.2."

The workbench calibration scoring is the most formula-rich system in the game, and the formulas are transparent in code. `scorePressure` at `workbench.ts` L631–672 shows: `score = accuracy * 0.7 + stability * 0.16 + routeRelevance + toolAffinity - overheat`, where `accuracy = 100 - distance * 3.2`. That is beautiful. The question is whether the game shows me that formula or just shows me the score. The `generatedModifiers` array ("Canvas gloves widened the safe band", "Pressure drift stayed readable") is surfaced — that's partial decomposition — but the raw scoring coefficients are not.

---

## 4. Day 7

**What brings me back:**

The Condition system (`routeConditions.ts`) is a genuine challenge layer with five named modes, each with an explicit rule and reward. Blackout cuts Light from Riser routes to 35% and extends duration 12%, sealed by +1 Light soft-cap tier. Heavy Gear raises Gear launch costs 35% but doubles loadout effects. No Crank disables the manual crank. Thin Air extends Crown route time 18% and reduces Height reward to 72%. These are optimization puzzles: run Blackout and lose current-cycle Light income in exchange for a permanent soft-cap raise. That is Trimps Z-zone logic. I will plan this in a spreadsheet.

Watershed is the deep loop. Two Major Expeditions + 4 route families + 2 Condition Seals = readiness. The kept/reset/converted contracts are spelled out explicitly in `watershed.ts` L98–113. I know what survives (Cogs, route records, Workbench mastery, Seals) and what resets (current resources, active route, readiness stacks). That is a prestige loop I can optimize.

The ascension perk tree in `content.ts` L862–901 has explicit Cog costs: scrap_bonus costs 1 Cog for +25%, fixer_slots costs 2 Cogs for +1 slot, light_softcap costs 3 Cogs for +1 tier, automation_tier costs 5 Cogs. That's a Synergism-style spend allocation with real tradeoffs. With Cogs as a rate-limited prestige currency, this becomes a multi-cycle optimization problem.

**What might lose me:**

If the per-fixer yield decomposition never surfaces in UI, I'll eventually feel like I'm optimizing blind. I can read the code to find the formulas, but that's wiki-diving, which means the game failed to surface its own math. The "Formula source drawers" in StatsPanel (`StatsPanel.tsx` L126–149) are `<details>` elements — they exist, they name sources correctly ("src/reimagined/sim/engine.ts routeDurationMs"), but they point to files, not to the formula itself. For route duration, the trust row says: "base route time * loadout * route breakpoints * feed chains * Calibration Rail level * Route Duration Chamber * Works Posture, divided by route speed." That is a factor list, not a decomposed display with live numbers. The difference: AD shows me "(x5.2 from dimension boosts) * (x3.1 from tickspeed) = x16.1". WTA shows me "duration = base * loadout * breakpoints * ..." with no live values attached.

---

## 5. Top 3 Concerns

**Concern 1: Live multiplier decomposition is missing from tooltips.**

The formula structure exists in code (`routeDurationMs` composes ~6 multiplicative factors in `engine.ts`; `effectiveRouteCost` composes reducer + mastery multiplier + condition multiplier + posture multiplier at `infrastructure.ts` L198–227). The `deriveFormulaSourceRows` function in `trust.ts` L54–82 surfaces factor *lists* but not live values. StatsPanel renders these as `<details>` drawers. What I want: hover a route duration and see "38s base * 0.88 (breakpoint) * 0.93 (Quicker Hands x1) * 0.92 (Quiet Refinery Condition) = 28.5s." I don't get that. File: `src/reimagined/components/StatsPanel.tsx` (no dedicated tooltip component with live factor breakdowns found).

**Concern 2: Per-job yield math is opaque at the UI layer.**

The upgrade effects are defined as strings like `"scrapMult+0.15"` and `"durationMult*0.93"` (`content.ts` L104–225). The rig `salvageYoke` gives `value: 0.22` to `salvageYield`. How these stack — additive or multiplicative — and what my current combined multiplier is, appears nowhere in UI based on the files read. The "Source math" section in StatsPanel (`StatsPanel.tsx` L77–83) shows `works.sourceLines` from `diagnostics.ts`, which I haven't read in full, but the pattern is narrative lines ("best return seeds X% compression"), not a live multiplicative breakdown. This is the primary quit risk for my archetype.

**Concern 3: The Workbench calibration scoring is formula-rich but the coefficients aren't shown in-game.**

`scorePressure` in `workbench.ts` L631–672 uses a scoring formula with coefficients (0.7 accuracy weight, 0.16 stability weight, instability penalty, tool affinity bonus). These are correct and interesting. But the player sees a score (0–100) and a grade label, not the decomposed formula. The `generatedModifiers` array provides partial explanation but not the math. I will eventually want to know why I scored 74 and not 85, and the current surface won't fully answer that.

---

## 6. What Would Convert Me

**Single change that flips to Stay Without Reservation:** Add a live multiplier decomposition tooltip to route duration and route cost. Show the actual computed factor for each contributor at the time of launch. Model it exactly on the `routeCostReducerBreakdown` function in `infrastructure.ts` L143–196 — that function already produces named contributions with values; the "Machine Remembers" StatsPanel card renders one of them. Extend that pattern to a hover tooltip on every route card: "Base 38s * breakpoint 0.88 * loadout 0.93 * posture 1.0 = 31.0s." The code already computes this; it just doesn't format it for the player.

**Secondary request:** Surface the stacking rule for upgrade effects. Is `scrapMult+0.15` from `scrap_mult` x10 = +150% Scrap additive or does it compound? The effect string in `content.ts` implies additive (+0.15 per purchase), but a player shouldn't need to read the source to know this. One sentence in the tooltip — "Stacks additively: 10 purchases = +150% Scrap" — satisfies me entirely.

---

## Evidence Summary

| Claim | Evidence |
|---|---|
| Ascension thresholds are explicit | `content.ts` L903–906: `ASCEND_CHARGE_THRESHOLD = 300`, `ASCEND_HEIGHT_THRESHOLD = 120`, `ASCEND_INSIGHT_THRESHOLD = 14` |
| Upgrade formulas are readable | `content.ts` L93–226: each upgrade has `baseCost`, `costGrowth`, `maxPurchases`, `effect` string |
| Route directives show exact multipliers | `content.ts` L432–487: "materials" +20%/-8%, "proof" +12%/-8% |
| Route breakpoints are milestone-style with specific effects | `content.ts` L517–595: 6 breakpoints, each at `threshold: 2`, named effects |
| Route cost decomposition exists in code and StatsPanel | `infrastructure.ts` L143–196 `routeCostReducerBreakdown`; `StatsPanel.tsx` L185–190 "Machine Remembers" |
| Watershed compression formula is readable | `watershed.ts` L142: `Math.pow(0.88, count) * Math.pow(0.97, echoes)` |
| Conditions are a genuine challenge layer | `routeConditions.ts` L65–158: 5 named conditions, explicit rule/reward/seal contracts |
| Perk tree has explicit Cog costs | `content.ts` L862–901 |
| Live multiplier decomposition not found in tooltips | `StatsPanel.tsx` "Formula source drawers" = factor lists, no live values |
| Workbench scoring formula exists but not shown to player | `workbench.ts` L649: `accuracy * 0.7 + stability * 0.16 + ...` |
| `balanceProof` checks correctness, not optimization surface | `balanceProof.ts` L34–90: verifies non-negative resources, finite durations, valid checksums — no formula exposure |
