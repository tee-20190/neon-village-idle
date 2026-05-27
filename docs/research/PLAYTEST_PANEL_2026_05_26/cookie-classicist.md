# Cookie Classicist — What Turns Above Playtest Verdict

I am the Cookie Classicist. I play idle games 10+ hours a week. I quit games that make me wait without giving me something to watch, that drip unlocks too slowly in the first 30 minutes, or that push prestige past hour 6 without introducing it.

---

## 1. Verdict

**Bounce — with a clear path back to Stay.**

The bones are right. The content ladder is real. But the first 30 minutes has a structural gap between job-clicking and the first route that will bleed this exact archetype.

---

## 2. Honeymoon (first 5 min)

You start with `pick_scrap` (4s, 6 scrap base) and a Hand Crank. First upgrade in `UPGRADES` is `fixer_slot` at 8 scrap — reachable in ~2-3 manual clicks. That fires fast. Good.

Second purchase is `hand_crank` at 18 scrap (costGrowth 2.05). Third is `scrap_mult` (Tempered Picks) at 50 scrap with costGrowth 2.25, gated behind 25 scrap. Fourth candidate is `hot_salvage` unlocking at 30 scrap — so the unlock sequencing here is approximately: hire fixer → hot salvage → Tempered Picks, which is 3 distinct "I can afford it" moments in the first ~5 minutes at reasonable tap cadence.

That opening is functional. It is not Cookie Clicker smooth (where cursors then grandmas then farms each land ~90 seconds apart with a satisfaction spike on each), but it is not broken either. The "Hire Fixer" moment is the strongest — it visibly multiplies output. The costGrowth curve on fixer_slot is 1.65, which is gentle. First slot at 8, second at ~13, third at ~22 — manageable in the early window.

The problem: routes don't unlock until `power >= 4` (PROMPT_THRESHOLDS: routes at power 4). Getting from zero power to 4 requires `vent_run` (unlocks at power 15) is too late, `hot_salvage` gives 2 base power (durationMs: 9000). So first power comes from hot_salvage jobs. At 9s/job with base 2 power, reaching power 4 takes 2-3 hot_salvage completions = ~20-27 seconds with one fixer. Fine — that's a minor threshold.

But the first route, `sump_dive`, costs 35 scrap + 4 power. By the time you unlock routes (power >= 4), scrap accumulation from hot_salvage means you probably have that. First route launch should land around 5-8 minutes. That is reasonable. **However: the route takes 14 seconds and returns {scrap: 18, power: 5, height: 12, insight: 2}.** The insight return unlocks `pumphouse_clock` (needs insight 2) — that's a meaningful "filed a return, something new unlocked" moment. This is good Cookie Clicker shape.

Score for first 5 min: 7/10. The fixer purchases fire well. The hand crank click loop is visible. The first route launch is a genuine "I can afford this" moment.

---

## 3. Day 1 (first session, ~60 min)

**Where the shape is good:**

The route ladder in `content.ts` (ROUTE_ORDER: sump_dive → pressure_drain → gear_stair → switchback_relay → riser_echo → crown_intake) provides a clear 6-rung building ladder. Every rung costs a different resource combination, so each one feels like a different economy. sump_dive at {scrap: 35, power: 4} → pressure_drain at {scrap: 70, power: 8} → gear_stair at {scrap: 90, power: 18}. Cost growth is ~2x per rung on the primary resources, which is on the edge of satisfying vs. punishing. Cookie Clicker buildings scale ~15% per purchase; route ladder here scales ~2x per new route, but each new route is gated by distinct unlock resources (height, insight), not just price.

ROUTE_BREAKPOINTS fire after 2 returns on each route. That is an extra "something changed" ping per route — sump gets light sample, gear_stair gets 12% duration cut, etc. Those are small but visible production ticks. In the first hour with 3-4 active routes cycling, that is 6-8 breakpoint fires. Decent unlock cadence contribution.

PROJECTS (pumphouse_clock at insight 2 → coil_ledger at insight 4 → pressure_throttle at charge 80 → route_memory at charge 360) act as milestone unlocks between routes. pumphouse_clock (cost: power 24, insight 2) is the first "I built a thing that isn't a job upgrade" moment. That is important for early variety. Unlocks at insight 2 means it arrives after first sump_dive return — so within the first 10-15 minutes if the route is running.

The Refinery layer (scrap_to_power recipe at height 10, power_to_light at power 40) doesn't open until height >= 10, which requires at least one sump_dive return (height: 12). So refinery opens in the second route cycle. That's another distinct unlock layer landing in the first session. Welcome.

**Where the shape breaks:**

The workbench calibration puzzles (`workbench.ts`, 5 puzzle types: pressure_stabilizer, charge_routing, light_charge_balance, route_signal_decode, kit_packing) are only available "during a route." There is no idle-accel here — calibration is player-active skill expression during the route timer. For a Cookie Classicist this is a texture add, not a cadence driver. The reward caps are tight (speed cap 0.15, quality cap 0.12). In the first hour these bonuses are present but invisible relative to the raw production ramp. This layer doesn't hurt, but it also doesn't give me that "each new building VISIBLY multiplies production" feeling I need from an upgrade purchase.

More critical: the **upgrade cost curves**. Looking at `UPGRADES`:

- `duration_cut`: base 120, costGrowth 2.6, max 8 purchases. Purchase 2 costs ~312, purchase 3 ~811, purchase 4 ~2108. With early scrap accumulation in the hundreds, these become very long waits.
- `drop_rate` (Salvager's Eye): base 200, costGrowth 2.8. Purchase 2: ~560, purchase 3: ~1568. The costGrowth 2.6-2.8 on mid-tier upgrades is aggressive.
- `light_softcap`: base 180, costGrowth 3.0, 5 purchases. This is the steepest curve in the upgrade tree. First purchase at 180 power is significant; second is 540 power. Punishing.

By contrast Cookie Clicker's cost multiplier on buildings is ~1.15, and Adventure Capitalist multipliers are 3x per manager but you unlock managers quickly. A costGrowth of 2.6-2.8 means the 3rd upgrade of the same type costs ~7-8x the base. At mid-session production rates with 3-4 fixers, that is 3-5 minutes of waiting per upgrade purchase in the 150-500 scrap range. That is the flat stretch where nothing new happens. **This is the primary cadence break.**

The flat stretch doesn't have a single file location — it emerges from the interaction between costGrowth 2.6+ upgrades and the early production rate. The gap lives in `content.ts` lines 137-143 (duration_cut) and 147-154 (drop_rate), where costGrowth values are 2.6 and 2.8. These need to be 1.8-2.0 to stay in the satisfying window.

**Unlock count for the first 30 simulated minutes:**

Working through what fires in sequence:
1. fixer_slot purchase 1 (~1 min)
2. hand_crank purchase 1 (~2 min)
3. hot_salvage job unlock (scrap >= 30) (~3 min)
4. scrap_mult (Tempered Picks) first purchase (scrap >= 50) (~4 min)
5. First route unlock (power >= 4) + sump_dive launch (~6-7 min)
6. sump_dive first return + pumphouse_clock becomes buildable (~8 min)
7. pressure_drain unlock (sump_dive x2 returns) (~12 min)
8. pumphouse_clock build (power 24, insight 2) (~10-14 min)
9. scrap_to_power refinery unlock (height >= 10, fires after first sump return) (~14 min)
10. sump_dive route breakpoint: Sump Light Filter (2 returns filed) (~15-18 min)
11. vent_run job unlock (power >= 15) (~15-20 min)
12. coil_ledger becomes buildable (insight 4, ~3 route returns) (~18-22 min)
13. power_to_light recipe unlock (power >= 40) (~20-25 min)
14. gear_stair unlock (height >= 10 — fires after first return) (~12-15 min)

That is approximately **11-14 distinct unlock events** in 30 minutes IF production runs without dead waits on the upgrade curve. That is in the 8-12 target window. Cadence is there *in the content*. The risk is the duration_cut and drop_rate cost curves murdering momentum between unlocks.

**First hour "I can afford it" frequency:**

Early game (first 15 min): every 60-90 seconds on job upgrades and early fixers. On target.
Mid-session (15-40 min): drops to ~3-4 min between purchase moments once upgrade costs hit 150-500 scrap range with 2.6-2.8 growth. Below the 30-90 second target.
Late first hour (40-60 min): gear_stair route loop running, refinery online, coil_ledger filed. Probably back to reasonable cadence as route returns pile up resources. But the 15-40 min stretch is the trough.

---

## 4. Day 7

What brings me back: the Atlas fragment system in workbench.ts (`atlasFragmentForSession`, `updateAtlasTiers`) is a slow-burn collection loop that reveals world tiers as you complete calibration sessions. Tier 2-4 silhouettes at fragment count > 0, full reveal at 3 fragments. That is a genuine retention hook — something to discover beyond pure number accumulation. The route family readiness bonuses (ROUTE_FAMILIES: sump gives +18 height/+1 insight on next Major Expedition, gear gives +45 charge) create meaningful route choice that evolves each cycle.

What drops me: prestige (Major Expedition) lands at Charge 300 + Height 120 + Insight 14 (ASCEND_CHARGE_THRESHOLD, ASCEND_HEIGHT_THRESHOLD, ASCEND_INSIGHT_THRESHOLD in content.ts:904-906). Working backward from the route reward table: sump_dive gives 12 height, 2 insight, 0 charge. gear_stair gives 16 charge, 34 height, 5 insight. switchback_relay gives 52 charge, 54 height, 8 insight. riser_echo gives 42 charge per return plus gear_stair cycles building charge.

Charge 300 is only accessible after multiple switchback_relay and/or riser_echo returns. riser_echo unlocks at insight 7, switchback_relay at gear_stair x2 returns. Very roughly: first Major Expedition arrival requires 10-15+ route cycles across the ladder. At 14s-38s per route with cooldown for resource reload, that is 2-4 real hours of play to first prestige. That exceeds the 4-6 hour target from my spec — it's on the slow edge.

The firstCycleTelemetry.ts defines the full-game first expedition target as 60-120 minutes (FULL_GAME_FIRST_EXPEDITION_TARGET_MS: min 60*60_000, max 120*60_000). That implies the actual expedition arrives within 1-2 hours. But the target is "Major Expedition readiness," which requires resetReadinessAtMs to be set — and that only fires when all three thresholds (charge 300, height 120, insight 14) are met simultaneously. The prototype-compressed window is 4-10 minutes, which is dev-mode only.

Taking 60-120 minutes at face value: that is within my "hour 4-6" tolerance zone IF the journey there breathes. The question is whether the 15-40 minute trough from upgrade costs kills the day-7 retention before the expedition ever arrives.

---

## 5. Top 3 Concerns

**Concern 1: costGrowth 2.6-2.8 on mid-tier upgrades creates the dead stretch.**
`src/reimagined/sim/content.ts` lines 137-143 (duration_cut, costGrowth 2.6) and 147-154 (drop_rate, costGrowth 2.8). These are the highest growth rates in the upgrade tree. After 2-3 purchases, costs enter a range that the early production engine cannot service quickly. The flat stretch between ~15-40 minutes is here. Compare light_softcap (costGrowth 3.0, lines 179-188) — that is the worst offender but it's gated behind 80 scrap so it arrives later. Duration_cut and drop_rate hit the wrong window.

Cookie Clicker buildings have ~1.15 cost multiplier per purchase. Adventure Capitalist is steeper but each tier has a visible time-to-next readout. Here the player just waits with no visible progress counter on the next upgrade.

**Concern 2: The workbench calibration layer doesn't register as an "unlock" in the classic sense.**
`src/reimagined/sim/workbench.ts` — the 5 puzzle types (pressure_stabilizer, charge_routing, etc.) are route-duration minigames, not independent upgrades the player buys. Their reward caps are tight: speed cap 0.15, quality cap 0.12 (`workbenchContent.ts` WORKBENCH_REWARD_CAPS). These bonuses are invisible at early game scale. A Cookie Classicist wants to see number go up on purchase. The workbench gives skill-based tunes instead. This isn't a flaw — it's a design choice — but it means the workbench contributes zero "I can afford it" moments. Every session-cadence unlock has to come from routes, projects, and upgrades. That's a thinner pipeline than Cookie Clicker's 14-building ladder.

**Concern 3: The prestige screen reads as a wall, not a door.**
`src/reimagined/components/AscendPanel.tsx` shows 3 hard thresholds simultaneously (Charge 300 / Height 120 / Insight 14). The "Missing X" display is honest but feels punishing — three separate bars, each with its own bottleneck, rather than a single "expedition readiness %" meter that fills continuously. Cookie Clicker's prestige (Sugar Lumps, ascensions) always has a visible progress bar. The multi-threshold display with no unified progress number means the player sees three deficits simultaneously. That reads as "not ready, come back later" rather than "one more route and you're there."

The `preview.oneMoreRoute` logic in AscendPanel.tsx (line 154) partially addresses this — "One more route" hint appears when you're close. But this only shows for one resource at a time. A player missing both Charge and Height sees nothing or generic copy.

---

## 6. What Would Convert Me

Three targeted changes flip this verdict to Stay:

**Fix 1: Cut costGrowth on duration_cut and drop_rate to 1.9-2.0.**
`content.ts` lines 137 and 147. Duration_cut from 2.6 to 1.9, drop_rate from 2.8 to 2.0. This keeps costs meaningful (purchase 5 still costs ~8x base at 1.9) without creating 3-5 minute dead waits in the 15-40 minute window. The upgrade cadence returns to the 60-90 second rhythm.

**Fix 2: Add a unified "Expedition Readiness %" to AscendPanel.**
Composite meter = weighted average of (charge / 300) + (height / 120) + (insight / 14) / 3, shown as a progress bar above the three requirement rows. Player sees "67% expedition ready" rather than three simultaneous deficits. This is a display fix, not a balance change. The exact location is `AscendPanel.tsx` lines 126-143 (the Requirement component block).

**Fix 3: Add one more early unlock in the 5-10 minute window.**
The gap between "first route launch" (~7 min) and "first route return + pumphouse_clock buildable" (~10-14 min) is 6-7 minutes with only active waiting. Add one job unlock or upgrade reveal at the first route launch event (e.g., reveal vent_run as "coming at power 15" with a locked badge) to give the player a visible next target during the route timer. This costs nothing mechanically and fills the earliest flat stretch.

---

*Evidence trail: `src/reimagined/sim/content.ts` (UPGRADES costGrowth values, ROUTES reward tables, ASCEND_*_THRESHOLD constants, PROJECTS unlock chain), `src/reimagined/sim/firstCycleTelemetry.ts` (FULL_GAME_FIRST_EXPEDITION_TARGET_MS), `src/reimagined/sim/gearwellStateChecklist.ts` (tier-1 stage contract), `src/reimagined/components/AscendPanel.tsx` (prestige UX, Requirement component), `src/reimagined/sim/workbenchContent.ts` (WORKBENCH_REWARD_CAPS), `src/reimagined/sim/infrastructure.ts` (cost reducer cap 0.12, refinery batch logic).*
