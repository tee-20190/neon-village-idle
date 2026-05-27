# Playtest Verdict — Marathoner Archetype
## What Turns Above — 2026-05-26

I am the Marathoner. I play idle games 10-20 hours a week in 4-8 hour blocks. I quit games that hit their depth ceiling at hour 3 and pivot to pure grind. I stayed for Factorio's exponential unlock cadence, NGU's rung-after-rung automation ladder, and Slay the Spire's run-length mastery curve. Real-time gates and "come back tomorrow" walls are session-enders.

---

## 1. Verdict

**Stay — conditionally. The depth skeleton is NGU-tier but the content density is prototype-tier.**

The design is correct. The pacing is not yet production-ready for a marathon session. I would keep playing past hour 3, but only because I can read the design doc inside the code and trust it is building toward something. A player without that inside view may not survive to the Hour 3 Surprise because the first-cycle route count is too thin. Call this a "Stay with strong caveats" and not a full endorsement.

---

## 2. Honeymoon (first 5 min)

The hand-crank-to-first-Fixer loop is textbook idle onboarding: one verb, visible threshold, fast early relief. The next-action bar (derived from `src/reimagined/sim/infrastructure.ts` `infrastructureRecommendation`) gives a single canonical sim-derived objective. I would not bounce here.

The Workbench panel's callsign ("Kettle-9"), the operator's hands state ("steady under fresh brass dust"), and the route coat with blank patch rails read as authored texture, not generic idle fluff. These are the cosmetic touches that make me decide a game has a soul. Good sign.

---

## 3. Day 1 (first session, ~60 min)

**What hooks me:**

- The conversion lattice (Scrap → Power → Light → Charge) is the first real optimization puzzle. The Refinery has explicit soft-cap logic (`infrastructure.ts` `applyLightSoftCap`, `effectiveLightCaps`) with tiered retain ratios, and the light softcap lifts via upgrades, ascension perks, and Blackout Seal. That is a Factorio-style "build smarter or build more" tradeoff.
- Route directives (Survey / Material Haul / Route Proof / Expedition Prep) create meaningful per-route decisions before hour 1. These are not cosmetic. `rewardMultipliers` differ: Proof gives +12% Height/Insight/Charge at the cost of -8% Scrap/Power/Light. I care about this choice.
- The Workbench's 5 calibration puzzle types (`workbenchContent.ts` `CALIBRATION_PUZZLE_ORDER`) — Pressure Stabilizer, Charge Routing, Light vs Charge Balance, Route Signal Decode, Kit Packing — are optional active texture during route runs. Each gives a different reward type (speed, stability, quality, preview, choice, mastery). A marathoner who wants active engagement can spreadsheet these. A pure idler can ignore them. This is correct design.
- Route breakpoints (`routeBreakpoints.ts`) give per-route replay value: completing the same route N times improves its duration multiplier and adds flat reward patches. This is the NGU "keep grinding the same thing for rung payoffs" pattern, correctly implemented.

**What bores me:**

- Only 6 routes exist in the prototype: `sump_dive`, `pressure_drain`, `gear_stair`, `switchback_relay`, `riser_echo`, `crown_intake` (`content.ts` `ROUTE_ORDER`). The EA target is 12-16. At 6, I have seen every route by ~hour 2. No new route topology surprise is possible because there are none left.
- The 5 calibration puzzle types are all available at hour 1 (they unlock with any active route). The puzzle unlocks are signal-gated in practice but the mechanic taxonomy is fully exposed immediately. By hour 3, calibration becomes rote: same 5 puzzle types, same gear slots, same scoring formula. The Workbench does not escalate its own depth after the initial reveal.
- Only 2 Refinery recipes (`RECIPE_ORDER`: `scrap_to_power`, `power_to_light`). The conversion lattice is 2-link deep. A 4-6 link chain would keep the optimization puzzle alive through hour 6. As-is, the lattice is fully understood by hour 1.
- Only 6 Workshop projects (`PROJECT_ORDER`: pumphouse_clock, coil_ledger, gearwell_window, pressure_throttle, route_memory, charge_condenser). These gate automation unlocks correctly, but the project list is exhausted before the first Major Expedition. After that, the Workshop panel is dead.

**What saves session 1:**

The route-cost reducer accumulates from multiple independent sources: best-return score, Pumphouse Clock, Coil Ledger, Workbench "Remembered Route" modifier (`infrastructure.ts` `routeCostReducerBreakdown`). Each source is visible with its contribution labeled. This is satisfying feedback and rewards sustained play. It is the kind of system that makes me go "let me optimize that 12% reducer."

---

## 4. Day 7 — Do I come back?

**What makes me come back:**

The progression axes that survive across Major Expeditions are legitimately compelling:
- Cogs (perk currency)
- Turns Above (run-compression scaler — the title mechanic)
- Workbench mastery and persistent modifiers (`workbench.ts` `applyWorkbenchMemoryChoice` — steady_hands / atlas_listener / route_tailor)
- Route Memory and Rail XP
- Condition Seals (5 implemented: blackout, no_crank, heavy_gear, quiet_refinery, thin_air — all in `routeConditions.ts`)
- Watershed proof marks and Echoes (post-second-prestige route compression `watershed.ts` `watershedRouteCompressionMultiplier`)

The memory choice system (`WORKBENCH_MEMORY_CHOICES`) after each Major Expedition is a mini-build decision that accrues over multiple cycles. By cycle 3, a player who consistently picked "Remembered Route" has `routeCostBonus` at cap (8%), `routeSpeedBonus` at cap (12%), and a noticeably different run profile. That is cross-session depth.

**What kills day 7:**

The Above Engine spike (`aboveEngineSpike.ts`) proves BigNumber works at 1e420 scale. The Watershed system (`watershed.ts`) gates it behind 2 Major Expeditions + 4 route-family completions + 2 Seals. Per the roadmap table (§2), the first Watershed is 20-60 hours in. That is correct for a marathon game. But between hour ~6 (when automation is earned) and hour 20-60 (when Watershed opens), the content budget is: 6 routes, 5 Conditions, 2 Refinery recipes, 6 projects. That is not enough rungs for a 14-54 hour stretch. An NGU marathoner during binge phase gets new automation tiers every few hours. WTA in its current state has one automation ladder (4 rows in `automationComposer.ts`: Route Loop, Refinery Max Rate, Auto-Patrol, Workbench Rules) and stops adding new automation rungs after those 4 are unlocked.

The hour 3-20 range risks becoming exactly what I quit games for: same loop, bigger numbers, no new mechanics.

---

## 5. Top 3 Concerns

### Concern 1: Depth ceiling at hour ~3-6, with nothing new until Watershed at 20-60 hrs

Evidence: The full implemented mechanic set is visible by hour 6:
- 6 routes (`content.ts:416`)
- 5 puzzle types (all unlocked with any active route, `workbenchContent.ts:26`)
- 4 automation rows (`automationComposer.ts:16-104`)
- 6 projects (`content.ts:648`)
- 5 Conditions (`routeConditions.ts:65-158`)
- 2 Refinery recipes (`content.ts:265`)

After hour 6, the optimization puzzle does not escalate. It repeats at higher numbers. The roadmap acknowledges this: §10 says EA needs 12-16 routes, 12-18 projects, 8-12 route memory choices, 5-8 Conditions. None of that extra content exists yet. For a marathoner, this is a session-ender between hour 6 and hour 20 while waiting for Watershed.

The fix is route count before EA gate, not architecture changes. The architecture handles it; the content is missing.

### Concern 2: Automation escalation stops after 4 rows

`automationComposer.ts` defines exactly 4 automation rows. After all 4 are unlocked (Route Loop via Coil Ledger, Refinery Max Rate via Pumphouse Clock, Auto-Patrol via first Major Expedition, Workbench Rules via calibration mastery), the automation surface is complete. There is no 5th or 6th rung. NGU's automation ladder has ~15 rungs. FAPI's scripting keeps adding verbs for 40+ hours. WTA's current automation is NGU-early-game tier.

The roadmap (§5.6) specifies Cycle Script (Watershed+), Auto-Salvage, and Auto-Loadout as future rungs. None appear in `automationComposer.ts` or any sim file. The automation surface as shipped in code has no escalation past hour 6. A marathoner who has all 4 rows running will feel the ceiling.

### Concern 3: Route condition depth is correct in design, thin in content

5 Conditions are implemented and their mechanic is solid — they mutate route behavior (costs, durations, reward multipliers, manual crank) and award permanent Seals. But:
- All 5 unlock post-first-Major-Expedition (`routeConditions.ts` unlock functions all check `state.ascension.count >= 1`)
- All 5 are consume-once (sealed after completion: `routeConditions.ts:185-231` `completeActiveConditionForRoute`)
- After all 5 are sealed, the Condition panel is exhausted

The roadmap (§5.7) lists candidates like Narrow Rail, Flooded Sump, Static Crown — none are implemented. Five sealed Conditions gives maybe 2-5 hours of varied play. For a 20-60 hour pre-Watershed stretch, this is 1/5 the needed content.

There are no real-time gates found in the codebase. No cooldown timers, no daily caps. The `darkPatternAudit.ts` (referenced in substrate but not read — file exists per glob) presumably enforces this. Clean on the gate front.

---

## 6. What Would Convert Me

One concrete change that flips my verdict from "conditional stay" to "strong stay":

**Expand the route list to 10-12 before any other work.** The roadmap's full 16-route target is correct but distant. A mid-point of 10-12 routes — one per planned slot in §4's Candidate Route Map — would fill the hour 6-20 gap. The architecture already handles it: `content.ts` `ROUTE_ORDER` is a flat array, `isRouteUnlocked` in `infrastructure.ts` already reads `unlockResource`, `unlockAmount`, `unlockRouteId`, `unlockRouteReturns`. Adding routes is content work, not architecture work.

The second concrete change: **add 2 more automation rows that unlock at post-Condition and post-Watershed checkpoints.** The current 4-row ceiling leaves the automation ladder feeling like a demo. One row that unlocks after 3 Seals (e.g., Auto-Condition: re-activates a sealed Condition variant on the next cycle), and one that unlocks after Watershed (Cycle Script preview), would extend the automation escalation meaningfully.

Neither change requires BigNumber work, architecture changes, or major design decisions. Both are content and config within the existing sim.

---

## Mechanic Unlock Timeline (file pointers)

| Hour band | Mechanic | File |
|---|---|---|
| 0-5 min | Hand Crank, first Fixer, Pick Scrap | `engine.ts` |
| 5-20 min | First route (sump_dive), first route directive | `content.ts:416`, `routeConditions.ts` |
| 20-75 min | Refinery (2 recipes), Light softcap ladder, Workbench calibration (5 puzzle types) | `infrastructure.ts:337`, `workbenchContent.ts:26` |
| 60-120 min | First Major Expedition — Auto-Patrol unlocks, memory primer choice (3 options), Cogs/Turns Above | `automationComposer.ts:62`, `workbench.ts:583` |
| 2-6 hr | Route Loop (Coil Ledger), Auto-Refinery (Pumphouse Clock), Workbench Rules (mastery threshold) | `automationComposer.ts:26-104` |
| 4-8 hr | Conditions (5 total), each consume-once, unlock post-ascension | `routeConditions.ts:65-158` |
| 20-60 hr | Watershed (2 Major Expeditions + 4 family completions + 2 Seals), Echoes | `watershed.ts:5-12` |
| 60-150 hr | Above Engine BigNumber (proof layer in `aboveEngineSpike.ts`); Cycle Script (roadmap §7, no sim file yet) | `aboveEngineSpike.ts`, roadmap §7 |

**Real-time gates:** None found. No cooldowns, no daily caps in implemented code.

**Progression axes operating simultaneously:** 7 — Resources (Scrap/Power/Light/Charge/Height/Insight), Cogs budget, Turns Above curve, Workbench mastery (5 types), Route Memory modifiers (3 choice types), Condition Seals (5), Watershed proof marks/Echoes.

**Hour 3 surprise:** The Condition system. After the first Major Expedition (60-120 min), with Coil Ledger built (automation unlocked), the 5 Conditions become available. Each one mutates how a route family plays and is a meaningful optimization decision. This is the correct "depth escalation after sustained play" beat — but it is consume-once with 5 entries, so it exhausts quickly.

**Does the dev design for 6-hour sessions or 6 ten-minute sessions?** The design intent is 6-hour sessions. The roadmap (§2, Band 4-6) maps out 2-60 hour content. The current implementation only fills the first 6-8 hours before the next escalation layer (Watershed) requires content that does not exist yet. For today's build, the honest answer is: the first 6 hours are designed for a marathoner; hours 6-20 are currently a holding pattern.
