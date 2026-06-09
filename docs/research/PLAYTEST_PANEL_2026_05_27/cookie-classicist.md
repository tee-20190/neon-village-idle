# Cookie Classicist — WTA Playtest Verdict
**Date:** 2026-05-27
**Build:** commit `84eac37` — "Implement Phase 1+2 player panel remediation"
**Reviewer:** Cookie Classicist (Orteil-school; Cookie Clicker, AdCap, Idle Slayer, Egg Inc.)

---

## 1. Verdict

**Conditional Stay — with one broken promise remaining.**

The Phase 1+2 remediation lands one of three requested fixes. The prestige screen now reads legibly. The cost curve that produces a 15-40 minute dead stretch is untouched. I stay through the first expedition. I do not promise a second session without Fix 1 shipping.

---

## 2. Honeymoon (First 30 Minutes)

Distinct unlocks fired in the first 30 simulated minutes, idle-leaning profile:

| Time | Event |
|------|-------|
| 0:08 | First extra Fixer hired |
| 0:16 | First gear equipped |
| 0:24 | First route affordable + dispatched |
| 0:36 | Refinery unlocked + Scrap-to-Power enabled + first route rig equipped + first route returned |
| 1:20 | First Workshop project + first Charge made |
| 1:56 | First Light made |

That is **8 distinct unlock moments in under 2 minutes of real play** (0:08 through 1:56), then silence until 6:52. The first 2 minutes are Cookie Clicker dense. The next 5 minutes are Cookie Clicker dead.

Count: 8 unlocks. The Classicist's floor is 5 in 30 minutes — cleared. The Classicist's target is 8-12 at *accelerating* cadence — WTA front-loads everything into the first 2 minutes and then stops.

Source: `test-results/first-cycle-proof/latest/summary.md`, idle-leaning profile.

The cadence shape is inverted. Cookie Clicker accelerates unlock rate into the mid-game. WTA burst-fires 8 events in 2 minutes, then delivers zero new unlocks between 1:56 and 6:52. That is a 4-minute-56-second flatline in a ~7-minute prototype run. Scaled to full-game timing (`FULL_GAME_FIRST_EXPEDITION_TARGET_MS` = 60-120 min, `src/reimagined/sim/firstCycleTelemetry.ts:L18-L21`), this flatline scales proportionally — potentially 40-80 minutes of no new content.

---

## 3. Day 1 (Full First Session)

The route ladder is gated by resource thresholds and proof returns (`src/reimagined/sim/content.ts`, ROUTES section). The cost reducer caps at 12% (`src/reimagined/sim/infrastructure.ts:L — ROUTE_COST_REDUCER_CAP = 0.12`). These are unchanged from the prior panel.

The upgrade cost curve is the structural issue:

```
duration_cut:  baseCost 120, costGrowth 2.6, maxPurchases 8
drop_rate:     baseCost 200, costGrowth 2.8, maxPurchases 6
light_softcap: baseCost 180, costGrowth 3.0, maxPurchases 5
```

Source: `src/reimagined/sim/content.ts`, UPGRADES block (costGrowth values confirmed UNCHANGED from prior panel).

At costGrowth 2.6, purchase 2 costs `120 * 2.6 = 312`. Purchase 3 costs `312 * 2.6 = 811`. Purchase 4 costs `811 * 2.6 = 2109`. These are scrap costs in a system where the first route (`sump_dive`) costs 35 scrap and returns roughly that amount per trip. The "I can afford the next thing" rhythm breaks after the first or second purchase of any upgrade line. This is the flat stretch that the Classicist quits into.

The light soft-cap stages (250: retain 0.5; 1000: retain 0.2; 5000: retain 0.05, `src/reimagined/sim/engine.ts`) add a compounding squeeze. You cannot sprint charge accumulation late in the cycle without paying a retention tax on light.

"I can afford it" cadence in the first hour: dense in the first 2 minutes (8 events), absent from 1:56 to 6:52. The 30-90 second rhythm the Classicist requires does not exist in that window.

---

## 4. Day 7 (Retention Shape)

The ascension thresholds (`ASCEND_CHARGE_THRESHOLD = 300`, `ASCEND_HEIGHT_THRESHOLD = 120`, `ASCEND_INSIGHT_THRESHOLD = 14`, `src/reimagined/sim/playerPanelPhase2.ts:L34-L37`) are meaningful gates. The Major Expedition at ~6:52 idle / ~4:04 spam (prototype-compressed) is the prestige moment.

Post-expedition (`aboveEngineSpike.ts`, echo-scale proof gated behind `watershed.count > 0`) and the Watershed Echo reward are in place. The second cycle (`test-results/first-cycle-proof/latest/summary.md`: Cycle 2 first route returned at 6:59 idle) demonstrates the loop is real.

For Day 7 retention, the critical variable is whether cycle 2 feels faster than cycle 1. The simulation shows cycle 2 entry at 6:53 with a hired fixer and route returned at 6:59 — 6 seconds of cycle-2 simulation in the proof run. The proof does not model cycle 2 acceleration. The Classicist needs to believe cycle 2 is visibly faster. The proof does not demonstrate this yet.

---

## 5. Cross-Archetype Conflicts

The Cookie Classicist and NGU Veteran want different things from the same curve. NGU depth requires the costGrowth values that are punishing this archetype — a slow exponential is depth for one persona and a dead stretch for the other.

WTA is targeting both (`docs/research/PLAYTEST_SUBSTRATE_2026_05_26.md`, §Game Identity). The 2.6-3.0 costGrowth range serves the NGU player's expectation of long investment arcs. It breaks the Classicist's 30-90 second affordability rhythm.

The Workbench puzzle system (`src/reimagined/sim/workbench.ts`, 5 puzzle types) does not register as a classic unlock. It is a calibration UI, not a "new building" moment. The prior panel named this as Concern 2 and it remains unaddressed: there is no tactile "I built a new thing" reward attached to workbench interaction.

The route ladder (`sump_dive → pressure_drain → gear_stair → switchback_relay → riser_echo → crown_intake`, `src/reimagined/sim/content.ts`) is a 6-rung ladder where each rung requires resource proof from the prior rung. This is sound idle design — but the rungs after sump_dive require charge and height that only accumulate after the flatline. The Classicist does not reach the second rung during the honeymoon window where they decide to stay.

---

## 6. Recommended Next Move

Priority order:

**Fix 1 (NOT YET DONE — critical):** Cut `duration_cut.costGrowth` from 2.6 to 1.9, `drop_rate.costGrowth` from 2.8 to 2.0 in `src/reimagined/sim/content.ts`. This is the single change with the highest impact on the flatline. The prior panel named this Fix 1 for a reason. Until it lands, the 4:56 dead stretch (prototype scale) / 40-80 min dead stretch (full-game scale) exists.

**Fix 3 (NOT YET DONE — important):** Add one unlock event in the 2:00-4:00 window (prototype scale). A second Workshop project unlock, a new route rig tier, a refinery recipe upgrade, or an automation toggle that fires in this window would break the flatline. The `src/reimagined/sim/gearwellStateChecklist.ts` stage marks show 6 routes and 6 projects as the first-cycle content pool — something from that pool needs to arrive between 2:00 and 4:00.

**Fix 2 (DONE):** The unified Expedition Readiness % bar is live. `AscendPanel.tsx` imports `deriveExpeditionReadinessSummary` from `src/reimagined/sim/playerPanelPhase2.ts` and renders `expeditionReadiness.percent`% (line 164 of AscendPanel.tsx). The `oneMoreRoute` hint with cogsDelta and turnsDelta projection is also live. This was the prestige-screen legibility fix. It works. The Classicist can now see a single number counting up toward 100% rather than three independent deficit readouts.

---

## 7. Verdict Shift vs 2026-05-26

Prior verdict (read post-analysis, `docs/research/PLAYTEST_PANEL_2026_05_26/cookie-classicist.md`):

> **Bounce — with a clear path back to Stay.**

Verdict now: **Conditional Stay.**

What moved it: `AscendPanel.tsx` now imports `deriveExpeditionReadinessSummary` from `src/reimagined/sim/playerPanelPhase2.ts` and renders a unified expedition readiness meter. The prior panel's Concern 3 ("prestige screen shows 3 simultaneous deficits with no unified %") is resolved. When the Classicist reaches the expedition gate, they see one number. That is a real improvement.

What held the verdict back from a full Stay: Fix 1 did not land. The `costGrowth` values in `src/reimagined/sim/content.ts` are identical to the prior panel. `duration_cut` is still 2.6. `drop_rate` is still 2.8. `light_softcap` is still 3.0. The dead stretch between 1:56 and 6:52 (prototype scale) exists in the simulation data. The prior panel named this the structural problem. It remains the structural problem.

Fix 3 also did not land. There is no new unlock in the 2:00-4:00 window.

The score: 1 of 3 fixes shipped. The 1 that shipped (Fix 2) moves a Bounce to a Conditional Stay. The 2 that didn't ship (Fix 1, Fix 3) keep "Conditional" in the verdict. Ship Fix 1 and the condition drops. Then this is a clean Stay.

---

*Word count: ~1150*
