# Playtest Verdict — Melvor Grinder
## What Turns Above (2026-05-27)

I am the Melvor Grinder. I play idle games 20+ hours a week. I left 800+ hours in Melvor and thousands in OSRS. I quit games that have no completion checklist, no visible mastery axis per system, and no way to answer "what does 100% played look like?"

---

## 1. Verdict

**Bounce — held from prior panel. Phase 1+2 did not move the needle for this archetype.**

The new work lands in the stats/diagnostics layer — live rates, live diff table, expedition readiness rows (`src/reimagined/sim/playerPanelPhase2.ts`). That's transparency. Transparency is not completion surface. The mastery gap and museum thinness that caused my 2026-05-26 bounce are structurally unchanged.

---

## 2. Honeymoon (first 5 min)

The new StatsPanel (`src/reimagined/components/StatsPanel.tsx` lines 67–99) now leads with a "Live Diff" table and "Live Rates" section showing per-second rates for Scrap/Power/Light/Charge and a full route net-flow decomposition (cost, rate carry, return, net). For a Melvor player that's readable and reassuring — I can see exactly what each route costs me. The route net-flow table (`playerPanelPhase2.ts` lines 172–208) is genuinely useful for deciding which route to grind.

The gearwellStateChecklist marks (dark/ready/active/lit per route and project) still look like the OSRS quest log. That first-minute impression holds.

Honeymoon survives. The first 5 minutes feel better than yesterday because the stats are richer.

---

## 3. Day 1 (first session ~60 min) — mastery advancement

**What hooks me:**

Live Rates + route net-flow table (`StatsPanel.tsx` lines 101–148) means I now see "Crown Intake costs 70 Light at launch and generates 28 Light on return — net -42 Light per run." That's exactly how a Melvor player evaluates grind loops. The expedition readiness summary in `playerPanelPhase2.ts` (lines 114–169) shows percent-to-readiness and a "one more route" delta — that ticks visibly and drives grind decisions.

The Calibration Rail still works. Twelve levels, each giving a 0.5% route duration trim, XP visible in the Ledger (`worksLedger.ts` lines 213–227, `WORKS_RAIL_LEVEL_CAP = 12`). Sump Pressure Mastery still ticks (level 1–5, `WORKS_MASTERY_CAP = 5`, advances every 2 returns at `worksLedger.ts` lines 315–329).

**What loses me:**

Same wall as yesterday, now confirmed with fresh eyes.

`advanceWorksLedgerRouteReturn` (`worksLedger.ts` lines 309–331): the only mastery advancement in the codebase. It gates on `route.family === "sump"`. Gear (gear_stair, switchback_relay), Riser (riser_echo), Crown (crown_intake) have mastery slots in `normalizeRouteFamilyMastery` (`worksLedger.ts` lines 518–529) but zero advancement code. I grind gear_stair for 2 hours expecting a mastery tick. I get nothing. That is a quit trigger.

The Progression Museum (`src/reimagined/sim/progressionMuseum.ts` lines 19–76): still exactly 5 exhibits. The Phase 1+2 commits added zero new exhibits. `progressionMuseumMilestoneCount` (`progressionMuseum.ts` lines 79–81) counts unlocked exhibits, but StatsPanel still doesn't render "Museum: N/Y" — the count function is called nowhere in the panel render path. The museum section (`StatsPanel.tsx` lines 340–373) maps museumRows but shows no aggregate counter.

---

## 4. Day 7 / long-arc — completion checklists, mastery depth

I do not return on day 7.

Content count, unchanged from yesterday: 6 routes across 4 families (`content.ts` lines 267–423), 6 projects (`content.ts` lines 597–655), 11 upgrades (`content.ts` lines 93–240), 5 ascension perks (`content.ts` lines 862–901). Tier 5 and 6 ("Reaches/Crown/Veil", "Beyond") have no routes, no projects, no upgrade entries in any of these registries. The WORKBENCH_ATLAS tiers silhouette tiers 2–6 but tiers 5–6 are explicitly "unknown" in workbenchContent.ts.

The gearwellStateChecklist `complete` flag (`gearwellStateChecklist.ts` line 53): `marks.every(mark => mark.hook.startsWith("stage."))`. This boolean covers all current marks — routes, 6 projects, and 2 reset marks (major_expedition + watershed). Watershed (`watershedStageMark`) is the second prestige layer. Its content surface — what routes and projects exist post-Watershed — is absent from any content registry. There is no reason to grind toward Watershed if the tier behind it is empty.

Works Postures remain 3 options (survey/lamplight/foundry, `worksPosture.ts` lines 43–103). They are not a progression axis. Choosing "Foundry Posture" is a 5-second decision, not a 50-hour grind. They do not tick, do not level, do not mark as mastered.

The long-arc verdict is the same as prior panel: tier 1 completable in under 10 hours, tiers 2–6 are empty shells. A Melvor player looks at the completion surface on day 7 and finds a wall.

---

## 5. Cross-archetype conflicts

The new Live Rates and expedition readiness work (`playerPanelPhase2.ts`) clearly targets the Optimizer archetype — they want net-flow tables and readiness percentages. For the Melvor Grinder, this information is welcome but secondary. The grinder wants a checklist, not a dashboard. Phase 1+2 delivered a dashboard.

The StatsPanel is now diagnostically rich but completion-surface thin. That's a correct direction for beta transparency. It does not serve the grinder's core loop.

---

## 6. Recommended next move

The three changes that flip my verdict are unchanged from the prior panel, because Phase 1+2 did not address them:

**1. Implement gear/riser/crown mastery advancement.** Mirror the sump logic in `worksLedger.ts:advanceWorksLedgerRouteReturn` for the other 3 families. Each gets a distinct disclosed effect: gear mastery = charge yield trim, riser mastery = Light launch relief, crown mastery = expedition readiness bonus. Cap each at 5. Now there are 4 mastery axes that tick across multiple sessions.

**2. Expand the Progression Museum from 5 to 20+ entries. Render the aggregate counter.** Add exhibits for: each route first clear, each route 2-return breakpoint unlock, each project built, each mastery level milestone (sump L3, sump L5, etc.), each Calibration Rail milestone (L6, L12), each prestige layer hit. Render `progressionMuseumMilestoneCount(state) / totalExhibits` as "Museum: N/Y" in StatsPanel. That counter is the Melvor kill screen — I come back to move it.

**3. Add 2–3 locked-but-visible tier 3–4 route entries to ROUTE_ORDER.** Even entries with `unlockResource` gates and `bottleneckText` — no reward logic required yet — give the grinder a visible horizon. An empty tier 5 is a quit trigger. A labeled-but-locked tier 5 is a reason to stay.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26): **"Bounce — not yet."**

Held. **Verdict is unchanged: Bounce.**

The Phase 1+2 commit (`84eac37`) added: `playerPanelPhase2.ts` (live rates, expedition readiness), `sessionSignals.ts`, `display.ts`, StatsPanel live diff table, and numeric rate rows in StatsPanel. None of these touch `progressionMuseum.ts`, `worksLedger.ts:advanceWorksLedgerRouteReturn`, or the content registry in `content.ts`.

The exact file:line changes that would have moved me:
- `src/reimagined/sim/worksLedger.ts:315–329` — the `shouldAdvanceSump` block extended to handle gear, riser, crown families
- `src/reimagined/sim/progressionMuseum.ts:19–76` — exhibit count expanded beyond 5
- `src/reimagined/components/StatsPanel.tsx` — `progressionMuseumMilestoneCount` rendered as "Museum: N/Y"

None of those changed. Same data. Same verdict.
