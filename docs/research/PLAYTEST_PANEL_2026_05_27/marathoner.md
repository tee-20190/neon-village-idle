# Playtest Verdict — Marathoner
## What Turns Above (2026-05-27)

I am the Marathoner. I play idle games in 3-8 hour blocks on Friday nights and Saturday afternoons. I came up on Factorio's exponential unlock cadence, NGU's automation ladder, and Slay the Spire's run-length mastery curve. I quit games that show me everything by hour 3 and then ask me to repeat it with bigger numbers. Real-time gates and daily caps are session-enders.

---

## 1. Verdict

**Stay (conditional) — same verdict as 2026-05-26, but the Phase 1+2 additions close two of the three original concerns.**

The depth skeleton is correct. The content density is still prototype-tier, not EA-tier. The new player-panel phase 2 work (`playerPanelPhase2.ts`, `sessionSignals.ts`) materially improves transparency during the session — net-flow previews, expedition readiness deltas, live rates — but adds no new mechanics or content rungs. The gap between hour 6 and first Watershed (20-60 hr) is unchanged in content terms. The optimization puzzle deepens in the first 6 hours; then it holds pattern until Watershed. That is still the primary risk for my archetype.

---

## 2. Honeymoon (first 5 min)

The hand-crank-to-first-Fixer loop is fast and clear. The next-action bar (derived from `src/reimagined/sim/infrastructure.ts` `infrastructureRecommendation`) gives one canonical sim-derived objective at all times. The Workbench operator identity — callsign "Kettle-9", hands-state text, route coat with patch rails — reads as authored texture. These are the small signals that tell a marathoner this has a soul behind it.

New in this build: `sessionSignals.ts` `deriveDocumentTitle` updates the browser tab to "Route returned" or "Major Expedition ready" when the game is in background. Low-friction attention recovery is a marathoner-positive signal — it means the dev expects long sessions.

---

## 3. Day 1 — first 60 min, depth signal

**What hooks me:**

The conversion lattice (Scrap → Power → Light → Charge) is the first real optimization puzzle. Light has a tiered soft-cap ladder (`infrastructure.ts:337` `applyLightSoftCap`) with explicit retained ratios that lift via upgrades, perks, and Blackout Seal. This is the kind of system I will spreadsheet.

Route directives (Survey / Material Haul / Route Proof / Expedition Prep) create per-route decisions from minute 5. They are not cosmetic — reward multipliers differ by 8-12% across key resources. Choosing the wrong directive for a Crown Intake Sounding burn is a recoverable mistake I will think about for 20 minutes.

The new `deriveRouteLaunchNetFlowPreview` (`playerPanelPhase2.ts:172`) adds cost-now, generation-during-route, reward-on-return, and net-delta rows per resource for the selected route. For a marathoner who wants to model "what does this route actually cost me in terms of opportunity," this is the right information surface. The five-resource net-flow breakdown per route is the first thing I would use to decide whether to optimize for Light or Charge before an expedition.

The expedition readiness summary (`playerPanelPhase2.ts:114` `deriveExpeditionReadinessSummary`) now computes a "one more route" delta — exact before/after percentages for Charge/Height/Insight and cogs/turns deltas. This is the "one more run" clarity that Slay the Spire does with XP bars. It is the kind of display that converts "I'll play one more route" into actual extended sessions.

**What bores me:**

Still 6 routes in `content.ts` `ROUTE_ORDER`: `sump_dive`, `pressure_drain`, `gear_stair`, `switchback_relay`, `riser_echo`, `crown_intake`. The 2026-05-26 build had these. The 2026-05-27 build still has these. No new route topology was added in this commit. I have seen every route by hour 2.

Still 2 Refinery recipes (`scrap_to_power`, `power_to_light`). Still 5 calibration puzzle types all exposed at first route. Still 4 automation rows in `automationComposer.ts`. The mechanic taxonomy is identical to the prior panel.

The `sessionSignals.ts` additions (document-title updates, ticker event tags) improve ambient session feedback but introduce no new optimization puzzle. This is good UX hygiene, not depth expansion.

---

## 4. Day 7 / long-arc — content ceiling at hour 3-8

**What makes me come back:**

Cross-session retention axes are legitimately strong:
- Cogs and Turns Above across Major Expeditions
- 3 memory primer choices (`workbench.ts:583` `applyWorkbenchMemoryChoice`: steady_hands / atlas_listener / route_tailor) that accrue into permanent modifier caps — routeCostBonus 0→8%, routeSpeedBonus 0→12%, lightMemoryBonus 0→18%
- 5 Condition Seals (`routeConditions.ts:65-158`): each is consume-once, each grants a durable route-family modifier
- Watershed proof marks and Echoes (`watershed.ts:142` `watershedRouteCompressionMultiplier` = 0.88^count * 0.97^echoes for tier 1-2 routes)
- Operator identity layer: callsign, equipped gear, rig frames, route-kit memory, atlas annotations all persist and accumulate (`operatorIdentity.ts`)

The new Phase 1+2 work adds the live-rates panel and expedition readiness delta. These improve mid-session decision quality but do not change the post-hour-6 content availability.

**What kills day 7:**

The hour 3-20 gap is unchanged. Between the point when all 4 automation rows are unlocked (post-Coil Ledger + Pumphouse Clock + first Major Expedition + calibration mastery) and the point when Watershed opens (requires 2 Major Expeditions + 4 route-family completions + 2 Seals, per `watershed.ts:5-12`), the player has:
- 6 routes
- 5 consume-once Conditions
- 2 Refinery recipes
- 6 projects (exhausted before first Major Expedition)
- 4 automation rows (all running)

That is a 14-54 hour content gap with no new mechanic unlocks. The roadmap (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §2) plans Band 5 (6-20 hr) and Band 6 (20-60 hr) content, but none of it exists in the current sim. The architecture handles it correctly; the content is absent.

The automation ceiling at 4 rows (`automationComposer.ts:16-104`) is the sharpest pain point for my archetype. NGU unlocks new automation categories every few hours into binge play. WTA's automator is done after hour 6.

---

## 5. Cross-archetype conflicts (you vs snacker)

The snacker gets a clean session: fast first verb, visible threshold, quick first Fixer, route returns in 14 seconds, next-action bar always visible. The snacker may never hit the content ceiling because they play in 10-minute bursts across 2 weeks.

I hit the ceiling at hour 6 and want new rungs that do not exist yet. The conflict is not mechanical — the same systems serve both archetypes correctly in the first 2 hours. The conflict is pacing: the snacker's weekly progress through 6 routes feels like discovery; my 6-hour Friday night exhausts the same 6 routes by midnight.

The new net-flow preview helps me more than the snacker: I will model opportunity cost across a 45-minute route; a snacker just dispatches. The expedition readiness delta is similarly marathoner-targeted. These are correct additions for my archetype but they expose more clearly that the content ceiling is real — now I can calculate exactly how close I am to the automation plateau.

---

## 6. Recommended next move

The Phase 1+2 additions (net-flow preview, expedition readiness delta, live rates, document title updates) are the right transparency layer. They did not change my verdict because the verdict was always about content density, not information visibility.

The one change that converts my verdict to full "Stay":

**Add 4-6 new routes using the candidate route map** (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §4): Black Sluice (Sump mastery 2 unlock), Drain Choir (post-expedition Sump), Meridian Teeth (Charge 120), Chimney Mirror (Light 80), Rainline Vent Crown (Rail level 2), Aural Intake (Condition unlock). These are all content slots in the existing `content.ts` `ROUTE_ORDER` array. The architecture in `infrastructure.ts` `isRouteUnlocked` already handles `unlockRouteId`, `unlockRouteReturns`, `unlockResource`. This is data work, not architecture work.

The second change: **add one automation row that unlocks after 3 Seals** — even a trivial one (Auto-Condition: re-queues a sealed Condition variant on the next cycle). This extends the automation escalation past the current 4-row ceiling and signals to the marathoner that the ladder continues.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26 `docs/research/PLAYTEST_PANEL_2026_05_26/marathoner.md:10`):

> **Stay — conditionally. The depth skeleton is NGU-tier but the content density is prototype-tier.**

Current verdict: **Stay (conditional) — same verdict.**

The verdict held. The Phase 1+2 commit (`84eac37`, "Implement Phase 1+2 player panel remediation") added:
- `playerPanelPhase2.ts`: net-flow preview, expedition readiness delta with one-more-route projection, live rates summary
- `sessionSignals.ts`: document-title updates, ticker event tagging, unread log count
- `darkPatternAudit.ts`: route-net-flow-visibility guardrail (`route_net_flow_visibility` row), irreversible-state warning row

None of these added new route content, new automation rungs, new Refinery recipes, or new Conditions. The three concerns from the prior panel remain:

1. **Depth ceiling at hour 3-6** — unchanged. 6 routes, 5 puzzle types, 4 automation rows, 5 Conditions: same as 2026-05-26.
2. **Automation escalation stops at 4 rows** — unchanged. `automationComposer.ts` is unmodified in structure; same 4 rows.
3. **Route condition depth thin in content** — unchanged. Still 5 consume-once Conditions, no new Conditions in this commit.

What moved: the information quality during a session improved materially. The expedition readiness delta and net-flow preview are transparency wins that reduce "why am I doing this" dead air. The dark-pattern audit now flags if net-flow visibility is absent (`darkPatternAudit.ts:75` `route_net_flow_visibility` row with `status: "blocked"` fallback). These are improvements to the experience of playing, not to the depth ceiling.

File:line that moved the information quality bar: `playerPanelPhase2.ts:114-170` `deriveExpeditionReadinessSummary` with `oneMoreRoute` projection. This is the display a marathoner needs mid-session to stay engaged. It did not move the verdict because the verdict was conditional on content density, not on information displays.

File:line that failed to move the depth ceiling: `automationComposer.ts:16-104` — structure unchanged, 4 rows, same unlock gates as 2026-05-26.
