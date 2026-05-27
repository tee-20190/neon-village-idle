# Playtest Verdict — Realm Grinder Brancher

I am the Realm Grinder Brancher. I play idle games 15+ hours a week. I quit games where every player ends up playing the same way, where "choices" are reversible with no real cost, and where factions or identities are cosmetic labels on a single ladder.

---

## Verdict

**Bounce — not a refund, but a frustrated hold.** WTA has the language of branching but not the math. The bones for real forks are visible in the roadmap and partially in the Conditions system. The live code is a single ladder. I would drop it at hour 6 and check back in six months.

---

## Honeymoon (first 5 min)

The terminology signals depth. "Route families," "directives," "Works Posture," "Conditions," "Seals" — these are the words I want to see. The callsign system in `operatorIdentity.ts` implies I'll have a named character with a specific loadout identity. The rig frame system (lamp/press/compass slots from `content.ts` lines 657–730) looks like a loadout builder.

Then I read the code.

`deriveOperatorFrameIdentity` in `operatorIdentity.ts` is a display function. It derives rows from state — callsign, gear, route kit count, projects online — and formats them for a UI panel. There is no fork here. Every player's "identity" is generated from the same state fields in the same way. The callsign is a string in `state.workbench.operator.callsign`. There is no branching logic anywhere in this file: no conditional math path, no mechanical consequence from identity choice, no "if your callsign is X then formula changes." It is a label.

---

## Day 1 (first session, ~60 min)

I find the route system and it looks promising. Six routes in `ROUTES` (`content.ts` lines 267–413), four route families (sump, gear, riser, crown). Each family has a distinct primary reward identity:

- Sump: Scrap/Power/Height starter proof
- Gear: Power/Charge/Height
- Riser: Light/Charge/Insight
- Crown: Charge/Height/Insight/Cogs

I try to find a fork. Is there a point where I choose a family and commit to it? No. The route unlock chain is strictly sequential by resource threshold:

1. Power ≥ 4 → sump_dive
2. 2 sump returns → pressure_drain
3. Height ≥ 10 → gear_stair
4. 2 gear returns → switchback_relay
5. Insight ≥ 7 → riser_echo
6. Light ≥ 120 → crown_intake

Every player unlocks all six routes in the same order. There is no gate that says "choose sump mastery or gear mastery." There is no point where running one family locks or penalizes another. The route families are **districts on a ladder**, not branches.

The four route directives (`ROUTE_DIRECTIVES`, `content.ts` lines 432–487) look like a fork: Survey vs Material Haul vs Route Proof vs Expedition Prep. But these are per-dispatch choices with different reward multipliers — +20% Scrap/Power/Light at -8% Height/Charge/Insight for Material Haul, etc. You can change directive every single run at zero cost. That is the Realm Grinder equivalent of respeccing for free after every crank. Not a fork; a slider.

The ascension perk tree (`ASCENSION_PERKS`, `content.ts` lines 862–901) has six perks: scrap_bonus, power_bonus, fixer_slots, light_softcap, charge_rate, automation_tier. These are additive stat boosts with Cog costs. There is no mutually exclusive perk, no faction-gated perk, no "pick this path and lose access to that path." Every player can eventually buy all perks. The perk tree is a queue, not a tree.

---

## Day 7

I come back to see if the Conditions system saves it. This is the most interesting thing in the codebase.

`routeConditions.ts` defines five Conditions:
- `blackout` (riser family): -65% light rewards, +12% duration; Seal = +1 light soft-cap tier
- `no_crank` (sump family): manual crank disabled; Seal = -4% sump route duration
- `heavy_gear` (gear family): +35% launch cost, loadout effects doubled; Seal = -4% gear route duration
- `quiet_refinery` (riser family): -30% charge rewards, -8% duration; Seal = -3% riser route duration
- `thin_air` (crown family): -28% height rewards, +18% duration; Seal = -5% crown route duration

These are constraints that mutate live math. `heavy_gear` actually doubles loadout effects (`applyRouteConditionLoadoutEffects`, line 268–284) — that is a real mechanical change. `blackout` tanks light rewards to 35% of base. These feel like Antimatter Dimensions challenges: you accept a penalty to earn a permanent reward.

But here is the critical problem: **all five Conditions can be completed.** There is no "pick two of five" gate. No exclusion. `completeActiveConditionForRoute` marks a condition as completed and awards its Seal (`completed: { ...state.conditions.completed, [activeId]: true }`). The player can eventually hold all five Seals. The Conditions are a checklist, not a fork.

Worse: the Seal rewards are compression bonuses on specific route families. Getting all five Seals makes every route family slightly faster. A player who chooses to do `blackout` first vs `heavy_gear` first is not playing a different build at hour 100. They are completing the same checklist in a different order, converging to the same endpoint.

The route kit memory system (`routeLoadoutMemory` in `operatorIdentity.ts` line 13) saves loadout presets per route. This is quality-of-life, not identity. Every player can save kits for every route.

The `automationComposer.ts` rows (route_loop, refinery_max, auto_patrol, workbench_rules) unlock sequentially by project/expedition/mastery. They are comfort unlocks, not forking choices. No automation path excludes another. The workbench rules gate on `puzzleMastery` threshold matching per rule — this is a progressive unlock, not a branch.

The `aboveEngineSpike.ts` file is an engineering proof, not player-facing branching. It tests BigNumber math at 1e420 scale after Watershed. The Watershed prerequisite (`state.watershed.count > 0`) is a gate, not a fork — every player passes through it or doesn't.

The roadmap (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §5.5) describes a "Route Memory primer" with three post-first-Expedition choices: Remembered Hands, Remembered Route, Remembered Light. That is one real fork. But it exists only in the roadmap, not in any current code file. It is planned, not built.

---

## Top 3 Concerns

**1. operatorIdentity.ts is a display function, not a branch.**

`deriveOperatorFrameIdentity` (`operatorIdentity.ts` lines 10–47) reads state and formats labels. The callsign, rig frame, route kit memory, and project list are all player-readable summaries. None of these feed back into the sim engine with conditional math. There is no `if (operator.identity === 'x') then routeDuration *= 0.9` anywhere in the codebase. The "operator identity" surface is cosmetic.

Realm Grinder's factions are the inverse: faction choice at game start changes which multipliers exist, which upgrades are available, which spells fire, which math applies. WTA's operator identity changes nothing about how the sim runs.

**2. Route families are sequential tiers, not parallel branches.**

`ROUTE_ORDER` in `content.ts` line 416: `["sump_dive", "pressure_drain", "gear_stair", "switchback_relay", "riser_echo", "crown_intake"]`. Every route unlocks from the previous one by resource threshold. The families (sump, gear, riser, crown) are named zones of a ladder. A player who "specializes in Sump" still unlocks Gear Stair, Riser Echo, and Crown Intake; they are not locked out of those families by their Sump investment.

The route directives appear to offer build identity but are free to change each dispatch. There is no persistent "I am a Material Haul operator" state that gates anything downstream.

**3. All Conditions eventually complete; no fork, no exclusion.**

`ROUTE_CONDITIONS` in `routeConditions.ts` lines 65–158: five conditions, each completable once for a Seal. The Seals stack additively: `routeSealDurationMultiplier` (line 243) multiplies together all earned seals that apply to a given route family. A player who does all five ends up with compressed timers on every family. A player who does three ends up with compressed timers on three families. At hour 100 both players have the same perk tree, the same route unlocks, the same automation. Build A vs Build B cannot be drawn here because there is no exclusion mechanic.

---

## What Would Convert Me

Three concrete changes, any one of which would make me stay:

**A. Make the Route Memory primer exclusive.** The roadmap already plans three choices (Remembered Hands / Remembered Route / Remembered Light). Lock each player to one at first Expedition, with a high Watershed cost to switch. Now Build A (route-speed specialist) and Build B (light-memory specialist) diverge mechanically. Hour-100 builds differ. Community makes guides per build.

**B. Make two Conditions mutually exclusive per cycle.** If completing `blackout` locks out `quiet_refinery` for this Watershed cycle (both are riser-family), the player must choose which riser buff they want permanently. That creates a "which Seal do I commit to this run" decision that echoes Realm Grinder's faction draft. The exclusion doesn't need to be permanent — it can reset at Watershed — but it needs to exist within a cycle.

**C. Make the rig frame slots fork the route math, not just buff it.** Currently rigs are stat sticks (lightRate, salvageYield, routeSpeed from `content.ts` lines 657–730). If a specific rig frame combination changed which route directive was available, or gated a Condition, or modified how a specific family behaved (e.g., arcLamp + stairCompass = riser routes generate Condition-ready charge faster), then loadout choices would create build identity. The math would differ between a lamp-heavy build and a compass-heavy build.

Without at least option A or B, WTA is a single-path optimizer dressed in branching vocabulary. The community will have one "optimal route order" guide, not multiple "Build A vs Build B" threads. That is the Realm Grinder anti-pattern, and it is why I bounce.

---

## Evidence summary

| Question | Answer | File |
|---|---|---|
| Mutually-exclusive paths in code? | No. All routes, perks, and Conditions are completable by every player. | `content.ts` `ROUTE_ORDER`, `ASCENSION_PERKS`; `routeConditions.ts` `completeActiveConditionForRoute` |
| operatorIdentity forks behavior? | No. Display function only; no conditional sim math. | `operatorIdentity.ts` lines 10–47 |
| Commitment cost anywhere? | Route directives change per-dispatch for free. Conditions are one-time challenges but all can be completed. | `routeConditions.ts`; `content.ts` `ROUTE_DIRECTIVES` |
| Two players diverge at hour 100? | No. Same perks, same routes, same Seals (order may differ). | All of the above |
| Where to draw Build A vs Build B? | Not drawable yet. Route Memory primer (roadmap §5.5) would be the first real fork if built with exclusivity. | `WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §5.5 |
| routeNodeRegistry.ts exists? | File not found. Does not exist in repo. | — |

Note: `routeNodeRegistry.ts` (listed in the agent definition's evaluation order) does not exist in the repo. The route registry lives in `content.ts` under `ROUTES`.
