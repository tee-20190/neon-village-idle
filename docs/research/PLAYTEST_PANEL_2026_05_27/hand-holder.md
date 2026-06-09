# Playtest Verdict — Hand Holder
## What Turns Above (2026-05-27)

I am the Hand-Holder. I play idle games 5-10 hours a week with the wiki open. I quit games the moment I don't know what button to press. I stayed in Stardew because the TV told me what to plant. I stayed in Hades because Zagreus narrated every decision. Give me explicit sequencing or lose me in the first ten minutes.

---

## 1. Verdict

**Stay (conditional) — same as 2026-05-26.**

The `NextActionBar` remains the strongest single guidance surface in any idle prototype I've reviewed. The Phase 1+2 remediation (`playerPanelPhase2.ts`, `sessionSignals.ts`) added measurable new surface — expedition readiness rows, route memory primer warnings, net-flow preview — but the core gap from the prior panel persists: `gearwellStateChecklist` data is still computed and not rendered as a player-facing "Stage Progress" panel.

---

## 2. Honeymoon (first 5 min)

`TitleOverlay.tsx:29` — unchanged from prior panel. One flavor line ("You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning"), one button. No sequential onboarding.

`getNextActionTarget` (`engine.ts:3177`) fires immediately on entry. Sequence is deterministic:
- `manual.clicks < 3 && scrap < 8` → "Pull the Hand Crank" (line 3348)
- `lifetime.routes === 0` → "Buy early upgrades, dispatch Fixers, then bank Scrap and Power for the first route." (line 3359)

These two branches cover the full cold-start window. The `NextActionBar` (`NextActionBar.tsx:10`) renders `objective.text` + `objective.cta` as a persistent button; clicking routes to the correct panel and target. The first five minutes have a clear arrow at each step.

Tab locks have explicit `unlockReason` strings (`Tabs.tsx:30-97`): "Reach 4 Power or return a route" (Routes), "Launch or return any route" (Workbench), "Bank 100 Charge to preview the climb" (Ascend). Locked tabs render the reason inline via `wta-tab-unlock` span (line 189). This is the right pattern — empty is explained.

**Honeymoon: strong, no regressions from prior panel.**

---

## 3. Day 1 — wait-state behavior, "what now"

### What works

The `getNextActionTarget` waterfall (`engine.ts:3177–3378`) has 17+ named branches. Every major state is covered: title entry, post-ascension cog-spend, ascend-ready, active route (open Workbench slot vs. full), route return notice, affordable perk, buildable project, new gear, route kit, infrastructure, hire, works upgrade, route dispatch, refinery unlock, crank.

Phase 1+2 additions visible in code:

- `deriveExpeditionReadinessSummary` (`playerPanelPhase2.ts:114`) computes per-resource readiness rows with `percent`, `missing`, and a `oneMoreRoute` projection. This renders in `AscendPanel.tsx:157–201` as a live progress bar + per-resource "missing N" lines. A Hand-Holder can now see exactly how far they are from ascension without guessing.
- `hasAuthoredRouteMemoryPrimer` (`playerPanelPhase2.ts:243`) gates a warning in the ascension confirm dialog (`AscendPanel.tsx:519–527`): "Route Memory primer not authored — this climb can still proceed, but…" That warning appears before the irreversible action. Correct placement.
- `oneMoreRoute` advisory in `AscendPanel.tsx:186–201` shows the Cog/Turn delta and per-resource delta for running one more route before ascending. A Hand-Holder who sees "+3 readiness percent; +2 Cogs" will run the route. This converts hesitation into action.

### Where I still get lost

**The gearwellStateChecklist is still not rendered.** `gearwellStateChecklist.ts:42` computes `GearwellStageMark[]` with `dark/ready/active/lit` statuses and `source` text (e.g., "Two filed Sump returns," "Charge, Height, and Insight reset threshold"). No component in `src/reimagined/components/` renders this data. Grepping for `gearwellStateChecklist` in `.tsx` files returns zero hits. The checklist is the Cozy Grove daily-quest list. It exists only as a data artifact.

Without it, a player in the mid-cycle — routes filed, no project buildable, no gear — sees the fallback objective: "Optimize jobs, refinery, routes, and loadouts for the next climb" (`engine.ts:3370`). That is a status display. It does not name a next action.

**Active-route wait state is still soft.** When a route is active and Workbench is full, objective degrades to `priority: "wait"` with text "Use the wait on refinery, jobs, and loadouts" (`engine.ts:3229–3237`). The tab badge system correctly dims this (softObjective check at `Tabs.tsx:163–165`), but no sub-objective fires for the wait window. Which of refinery/jobs/loadouts is the right click right now? The bar goes quiet precisely when I most want instruction.

---

## 4. Day 7 / long-arc — does it scaffold deeper systems

**Ascension moment: the clearest the game gets.** `getNextActionTarget` switches to `tone: "urgent"` and fires exact reward counts when `canAscend` is true (`engine.ts:3200–3208`). The ceremony dialog (`AscendPanel.tsx:545–578`) sequences steps with "Filed / Now / Next" labels. Post-ascension: "Turn N remembered. Spend Cogs, then restart The Works" (`engine.ts:3189–3198`). Two-step instruction. Perfect.

**Watershed: readable but requires Ascend tab.** `watershedReadinessReport` renders in `AscendPanel.tsx:254–313` with requirement rows and "Reset contract" collapsible. The player must visit Ascend tab to find it — there is no cross-panel pointer until `watershedReport.ready` fires. Mid-game, the Watershed section sits behind a tab click with no bar-level prompt pointing there until readiness is met. A Hand-Holder may never find the Watershed requirement list until the bar says "Hold Watershed." That is late.

**Works Posture: post-ascension, explained.** `AscendPanel.tsx:360–447` renders Posture cards with `effectText`, `changesNow`, and `doesNotChange` contract lists. A `WorksPostureDial` with `aria-label` and active-state tracking is present. The comprehension check (`wta-posture-qa details`) acts as an in-panel FAQ. This is good hand-holding for an advanced feature.

---

## 5. Cross-archetype conflicts (you vs tutorial-skipper)

The tutorial-skipper will find the `NextActionBar` patronizing and the tab unlock reasons condescending. They want to click freely; the bar is always in the way as a visual anchor.

For me, the bar is the only reason I stay. The conflict is real: the bar's persistence is a Hand-Holder necessity and a tutorial-skipper irritant. The dev cannot satisfy both archetypes with a single surface. The bar needs to exist; the tutorial-skipper needs an option to minimize it without hiding it entirely. Currently no such option exists in `SettingsMenu.tsx`.

The `gearwellStateChecklist` gap hurts me and is invisible to the tutorial-skipper. They navigate by smell; I navigate by lists. Rendering the checklist as an opt-in sidebar panel would satisfy me without forcing it on the tutorial-skipper.

---

## 6. Recommended next move

Render `gearwellStateChecklist` in a collapsible "Stage Progress" card within the Works panel. Show the first non-`lit` mark as the current target with its `source` text as the unlock condition. Something like:

> **Stage Progress — The Works**
> [lit] Sump Salvage Dive — 1 filed return
> [ready] Pressure Drain — Two filed Sump returns (you have 1)  ← highlighted as current
> [dark] Gear Stair — needs 10 Height

The `source` field is already populated in `gearwellStateChecklist.ts:73–76` (route) and `gearwellStateChecklist.ts:87` (project). This requires a display component reading the computed checklist and a single entry in `qaInstrumentation.ts` to probe its presence. Estimated scope: small. Impact: closes the single biggest gap between "bar tells me next click" and "I know where I am in the overall sequence."

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26, `docs/research/PLAYTEST_PANEL_2026_05_26/hand-holder.md:9`):

> **Stay — with reservations on Day 1 mid-session and the checklist's UI invisibility.**

Current verdict: **Stay (conditional) — same reservations, no movement on the primary gap.**

The Phase 1+2 remediation improved ascension guidance materially: `deriveExpeditionReadinessSummary` now gives numeric readiness rows with per-resource gaps (new in `playerPanelPhase2.ts`), the `oneMoreRoute` projection converts wait-state ambiguity into a concrete action at the ascension threshold, and the Route Memory primer warning prevents a silent pre-ascension mistake. These are real wins.

The change that would have moved my verdict — rendering `gearwellStateChecklist` as a player-facing Stage Progress surface — did not land. `src/reimagined/sim/gearwellStateChecklist.ts` is unchanged and still has no consuming `.tsx` component. The `qaInstrumentation.ts` probe list (`qaInstrumentation.ts:9–61`) still does not include a "checklist visible" selector. The two active-route wait-state objective branches (`engine.ts:3216–3237`, `priority: "wait"`) are also unchanged.

**Held: Stay (conditional).** The bar is excellent. The checklist gap and wait-state precision gap are the remaining blockers for a clean Stay verdict from this archetype.
