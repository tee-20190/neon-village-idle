# Playtest Verdict — Melvor Grinder

I am the Melvor Grinder. I play idle games 20+ hours a week. I quit games that have no completion checklist, no visible mastery axis per system, and no way to know what "100% played" looks like.

---

## 1. Verdict

**Bounce — not yet.**

The bones are right. The systems vocabulary is correct. But the completion surface is embryonic and the mastery axis count is critically low for this archetype. I'd open the game, identify there's nothing to "finish," and be gone within a week.

---

## 2. Honeymoon (first 5 min)

The terminology hooks me immediately. "The Works Ledger," "Calibration Rail," "Route Memory" — this reads like a game that will eventually have depth. The Works Ledger (`src/reimagined/sim/worksLedger.ts`) promises permanent proof that survives resets; that's exactly the kind of "your progress is real" signal that kept me in Melvor through 500 hours.

The gearwellStateChecklist (`src/reimagined/sim/gearwellStateChecklist.ts`) shows as a `marks[]` array with `status: "dark" | "ready" | "active" | "lit"` — that's a checklist structure, visually. Routes tick from dark → ready → lit. That's the OSRS quest log feel. I notice it.

The five-minute honeymoon survives.

---

## 3. Day 1 (first session, ~60 min)

**What hooks me:**

The Calibration Rail is the best thing in the build. It's a persistent XP bar that survives Major Expeditions, levels 1–12, with a disclosed duration multiplier (`WORKS_RAIL_LEVEL_CAP = 12`, `WORKS_RAIL_XP_PER_LEVEL = 100`, multiplier maxes at 6% route duration trim per `worksRailDurationMultiplierFromLevel`). That's a real mastery axis — I can watch it tick. Route returns file Sump Pressure Mastery at levels 1–5 (`WORKS_MASTERY_CAP = 5`). Two leveled, permanent axes. I stay engaged.

The route progression chain is gated correctly: sump_dive → pressure_drain (2 returns), gear_stair (Height 10) → switchback_relay (2 Gear returns), riser_echo (Insight 7), crown_intake (Light 120). That's 6 named routes across 4 families. Each route has a `nextUnlockHint` and a `bottleneckText` — I always know what I'm grinding toward. This is exactly the OSRS "check the quest requirements" loop.

Route breakpoints are a strong Melvor analogue: each route improves on second clear with a permanent bonus (sump light filter, gear switchbacks speed trim, riser echo baffle, crown intake lens — `src/reimagined/sim/content.ts` lines 517–595). Repeating routes has a mechanical reward. I will grind them.

**What loses me:**

By hour 1, I've found the ceiling. 6 routes. 6 projects. 11 upgrades. 2 prestige layers (Major Expedition + Watershed). The `gearwellStateChecklist` covers tier 1 only — `routeCount`, `projectCount`, `resetCount` with `complete: marks.every(...)`. The `complete` flag exists but it's a boolean over a handful of marks. That's not a Melvor-scale checklist. That's a tutorial checklist.

The Progression Museum (`src/reimagined/sim/progressionMuseum.ts`) has exactly 5 exhibits: first_route_return, workshop_station, route_memory, major_expedition, calibration_rail. Five. A "museum" with 5 entries is not a museum. In Melvor the museum/log surfaces have hundreds of entries. This reads like a proof-of-concept placeholder, not a completion surface.

The mastery system is almost exclusively "sump" family. `normalizeRouteFamilyMastery` tracks sump, gear, riser, crown — but `advanceWorksLedgerRouteReturn` in worksLedger.ts only implements advancement for `route.family === "sump"` (lines 315–329). Gear, riser, and crown families have mastery slots but no advancement logic. That's 3 out of 4 mastery lanes that are dead. A Melvor player who grinds Gear Stair for route mastery gets nothing.

---

## 4. Day 7

I don't come back.

Here's the math: 6 routes × 4 directives = 24 "activities," each completable in minutes. 11 upgrades with `maxPurchases` caps (8–12 levels each) — those are the closest thing to skill levels, but they're flat purchases, not leveled axes with XP bars. The Calibration Rail (12 levels) and Sump Mastery (5 levels) are the only true grind axes, and both cap within a single play session given enough route returns.

The `WORKBENCH_ATLAS_TIERS` list (`src/reimagined/sim/workbenchContent.ts` lines 221–228) shows 6 tiers silhouetted: "The Works" active, tiers 2–4 as silhouettes, 5–6 as unknown. This implies content exists above tier 1 — but none of it is implemented. No routes exist for tiers 2–6 in `ROUTES`. The route expansion tests (`routeExpansion.test.ts`) test only sump_dive, pressure_drain, gear_stair, switchback_relay — all tier 1–2. Crown Intake is tier 4 but there's no tier 5 or tier 6 content.

The completion verdict: tier 1 is clearable in under 10 hours. Tiers 2–6 are empty shells. A Melvor player who finishes the checklist and looks for what comes next finds a wall.

**No repeat trigger.** The Works Postures (survey, lamplight, foundry — `worksPosture.ts`) are a soft-modifier system, not a completion axis. They don't tick, don't level, don't mark as "mastered." Choosing a posture is a one-decision event, not a 500-hour grind.

---

## 5. Top 3 Concerns

**Concern 1: Mastery lanes are 75% dead**

`src/reimagined/sim/worksLedger.ts` lines 311–331: `advanceWorksLedgerRouteReturn` only advances `sump` mastery. The type contract in `normalizeRouteFamilyMastery` (lines 518–529) defines sump, gear, riser, crown — but gear/riser/crown have no advancement path. A completionist who sees "Gear Mastery: 0/5" and grinds gear_stair expecting ticks will grind forever and get nothing. That's a quit trigger.

**Concern 2: The Progression Museum is a 5-entry shell**

`src/reimagined/sim/progressionMuseum.ts` lines 19–76: exactly 5 exhibits. In Melvor, the equivalent surface (Combat log, Dungeon log, Skill log) has 100+ entries and grows as you unlock content. The Museum's `complete: boolean` check in `gearwellStateChecklist.ts` is a tier-1 tutorial gate, not a long-haul completion surface. There is no "X/Y milestones" counter surfaced in `StatsPanel.tsx` — `progressionMuseumMilestoneCount` exists (`progressionMuseum.ts` line 79–81) but it's not rendered anywhere visible in the panel.

**Concern 3: No content above tier 2 exists in the build**

`src/reimagined/sim/content.ts` ROUTE_ORDER (line 416–423): 6 routes, highest is crown_intake at tier 4. But the workbench atlas tiers go to tier 6. The road map tiers 5–6 ("Crown/Veil", "Beyond") show "unknown" status. No routes, no projects, no upgrade paths exist for those tiers. The `ASCENSION_PERK_ORDER` only has 5 perks (`content.ts` lines 895–901). After 1–2 prestige cycles there is nothing new to unlock. The "Watershed" second prestige exists (`watershedStageMark` in gearwellStateChecklist.ts) but its content surface is not built.

---

## 6. What Would Convert Me

Three specific changes flip my verdict from Bounce to Stay:

**1. Implement gear/riser/crown mastery advancement.** Mirror the sump pattern in `advanceWorksLedgerRouteReturn` for the other 3 families. Cap each at 5 levels. Each family gets a disclosed effect (gear mastery = charge yield trim, riser mastery = Light launch relief, crown mastery = expedition readiness bonus). Now I have 4 mastery axes to fill across multiple play sessions.

**2. Expand the Progression Museum to 20+ entries with a visible X/Y counter.** Add exhibits for: each route first clear, each route 2-return breakpoint, each project built, each mastery level reached, each prestige layer hit, each Calibration Rail level milestone (5, 10, 12). Render `progressionMuseumMilestoneCount(state) / totalExhibits` in StatsPanel as "Museum: N/Y." That's the checklist. That's what I come back for.

**3. Add tier 3–4 route content** (even 2–3 routes per tier) with their `ROUTE_ORDER` entries, unlock conditions, and breakpoints. The Workbench Atlas already silhouettes tiers 2–4 — populate those silhouettes with real route nodes that I can see are locked but reachable. "Riser Vents: 3 routes, locked until Riser Echo 5 returns" is a reason to stay. An empty tier is a reason to leave.

Without these, WTA is a well-architected demo with one tier of content and a completion surface that takes a weekend, not 500 hours. The Melvor Grinder needs to look at the checklist on day 7 and see 80% unchecked boxes, not 5 exhibit slots.
