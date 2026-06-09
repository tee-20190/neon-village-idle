# Playtest Verdict — Active Clicker
## What Turns Above (2026-05-27)

I am an active clicker. I put in 15–20 hours a week across idle games and I play tab-focused with one hand on the keyboard. I came up on Cookie Clicker, Tap Titans 2, and Clicker Heroes — games where active input is mechanically rewarded every 30–60 seconds, not just acknowledged. I quit when the tap surface dries up or when clicking does the same thing for 5 minutes without visible escalation. I stay when tap targets multiply, when sounds pop per click, and when active play delivers a real delta over going idle.

---

## 1. Verdict

**Stay (conditional)** — the tap layer exists and is functional, but the active-vs-idle delta is marginal and the tap surface stops growing after roughly minute 8.

---

## 2. Honeymoon (first 5 min)

**Tap target count at minute 0:** 1 primary tap target — the Hand Crank button in WorksPanel (`WorksPanel.tsx:57`). The Fixer dispatch button exists but only fires once per idle fixer, not rhythmically.

**By minute 3–5 (estimated from content.ts unlock thresholds):**
- Hand Crank — primary loop tap
- Job Dispatch (Pick Scrap → Hot Salvage at 30 Scrap, ~60s) — 1 secondary tap
- Buy Upgrade (Hire Fixer appears immediately; Crank Grip at any scrap; Tempered Picks at 25 Scrap) — up to 3 upgrade buttons

Realistic minute-5 tap count: 4–5 discrete targets. That's workable but thin for an active-clicker persona.

**Feedback per crank tap:**
- State change: `manualWork()` at `engine.ts:679` — `r.scrap` increments immediately, `lastScrap` field updates
- Audio: `audioHooks.ts:70` — fires `manual_crank:{N}` cue on every click. Marked as "Procedural Web Audio bridge; no final crank asset is claimed" (`audioHooks.ts:34`). Audio exists as a hook, not a shipped sound
- Visual: WorksPanel shows `+{fmt(manualPreview.scrap, 1)} Scrap` on the button face and a "Streak x{N}" counter. A "Cadence recovering" line appears when you click frantic (`WorksPanel.tsx:72`). Number jumps on button face — present
- Animation: no pop animation found in the crank button markup. The button is a plain `<button className="wta-clicker-button">` with no CSS class flipping per click. No visible punch feedback

**Streak mechanic:** `engine.ts:648–652` — streak builds up to x25 over 24 taps at a cadence under 1.5s, adding +2.5% per step. After 10 grace pulls, frantic clicking (under 700ms) drops to 0.35x cadence mult (`CRANK_FRANTIC_MULT`). This creates a genuine cadence rhythm — hold a beat, not a mash. That is a good active mechanic. The problem is the streak number goes up in text; there is no sound or animation pop when streak milestones hit.

**Audio gap:** All four audio cues — manual_crank, route_return, project_complete, major_expedition — are procedural Web Audio bridges with no shipped asset (`audioHooks.ts:33–36`). Tapping is silent in practice. For an active clicker this is the single biggest feel failure in the first 5 minutes.

**New unlocks in first 5 min:** Hire Fixer (immediate), Crank Grip upgrade (immediate), Hot Salvage job unlock at 30 Scrap (~60–90s of cranking), Tempered Picks at 25 Scrap (~overlapping). Routes unlock behind `power >= 4` and `height >= 10`, which arrives after at least one fixer job completes and the route returns Height. That first route launch is gated behind `scrap=35 + power=4` (`content.ts:277`). Estimated time to first route launch: 3–5 minutes with active cranking. The first 5 minutes does maintain a trickle of new buttons appearing.

---

## 3. Day 1 (first session ~60 min)

**Active-mode delta vs idle:**

`manualWorkPreview()` at `engine.ts:636–677` shows the formula. At zero ascension and zero upgrades:
- Crank yields `(1.2 + fixers * 0.3) * manualMult * fixerBonus * ...` Scrap per pull
- Idle fixer jobs run in the background regardless

The active bonus is additive on top of idle fixer output. `routeBonus = 0.18` after first route return; `fixerBonus = 1 + (fixers-1) * 0.22`. With 1 fixer, no routes, no upgrades: base crank yield is ~1.5 Scrap/pull. Fixer Pick Scrap job yields 6 Scrap per 4s = 1.5 Scrap/s idle. At one pull per 1.5s cadence (viable streak), crank adds ~1.0 Scrap/s on top. Active bonus vs idle: roughly 60–70% additional Scrap throughput in the first minutes.

That delta is real and measurable. This is better than "+5%." However the delta compresses as you hire fixers: the `fixerBonus` scales idle yield faster than crank scales (you stack more parallel idle workers). By 3–4 fixers, idle Scrap/s from jobs dominates and crank becomes a supplementary tap rather than the primary economic lever.

**Dead air windows:**

Route timers: sump_dive = 14s, pressure_drain = 18s, gear_stair = 24s (`content.ts:275, 299, 325`). Between route dispatches, you are cranking. That's fine — crank fills the gap.

Problem: once auto-patrol is on (`engine.ts:860`) and fixers self-dispatch, and once routes loop (`engine.ts:877`), the game becomes idle with a crank button on the side. The overclock mechanic at `activeTexture.ts:96` — "Shave 10% of route time, once per cycle" — is the only unique active interaction in the RoutePanel after minute 10–15. One button, one use per cycle, 10% shave. That is 1 tap every 14–38s depending on active route. Not a tap rhythm.

The anomaly acknowledge button (`activeTexture.ts:57–73`) fires every 4 routes. It is explicitly labeled "no reward is lost while it waits" and "it does not create a harvest window." In active-clicker terms: it exists, but it doesn't matter if you click it now or in 10 minutes. That removes urgency. This is a mindful anti-dark-pattern choice but it costs me engagement.

**New tap targets, unlock cadence after minute 8:**

After sump_dive first clear: equipment drop lands in inventory (first Mod, LoadoutPanel), first rig recovers (Workshop). So at ~minute 5–8 you gain 2 new panels with click surfaces. LoadoutPanel has 7 `onClick` handlers. WorkshopPanel has 4. That's a burst.

After that burst: no new panels open until gear_stair first clear (first Coil tool drop, stairCompass rig) which requires Height >= 10 and Scrap/Power reserve. That takes another 10–15 minutes of active play. The gap between the initial loadout unlock burst and the Gear Stair burst is the dead zone — roughly minutes 8–20. Crank + auto-dispatch + watch route progress bar. Nothing to click that wasn't there before.

83 total `onClick` handlers across 15 components — but they are concentrated: RoutePanel has 17, AscendPanel has 11, LoadoutPanel has 7. Most of these appear only after progression unlocks them; they are not available in the first 20 minutes.

---

## 4. Day 7 / Long-arc

Route loop automation (`engine.ts:877`, requires `coil_ledger` project) and auto-patrol fully replace active dispatch in the idle baseline by late day 1. By day 7, the active layer is:
- Crank (diminishing economic delta as fixer count grows)
- Overclock (once per cycle)
- Anomaly acknowledge (every 4 routes, no reward pressure)
- Workbench calibration during active routes (WorkbenchPanel, 8 `onClick` handlers) — this is the richest active interaction in the late game

Workbench calibration at `engine.ts:1333` is a mini-game that fires per route, scoring on puzzle inputs, with grade-based rewards and speed bonuses. This is legitimate NGU-depth active interaction. It requires presence during route runs. But it only fires when a route is running, and the signals are not real-time reflex — they are deliberate choices. Interesting for a strategy player, not punchy for an active clicker.

Long-arc verdict: WTA is an idle game that tolerates active presence, not one that rewards it cadence-for-cadence. Day 7 retention for my persona depends on whether the Workbench puzzle loop has enough variety to feel like play. From the code it appears to have 2–3 puzzle types (pressure_stabilizer confirmed at `engine.ts:1329`), which is thin.

---

## 5. Cross-archetype Conflicts

**vs. Cottage Idler:** The anomaly system (`activeTexture.ts:57–73`) is designed for the cottage idler — persistent, no timer, no stage click pressure. Its explicit restraint ("optional, no reward pressure") makes it a non-event for me. I want timed windows. The cottage idler wants calm persistence. This is a genuine conflict: the anomaly is tuned away from active play.

**vs. Optimizer / NGU player:** The workbench calibration system, works postures, loadout kits, and route directives are all optimizer surfaces. These generate the most `onClick` density in panels. My archetype and theirs converge in the Workbench panel, but differ in that I want real-time reaction windows; they want deliberate parameter tuning. The shared surface mostly serves optimizers.

**vs. idle-only:** The idle-only player gets 60–70% of active-player Scrap output in early game (from fixer jobs alone), and by the automation tier (auto-patrol + route loop) essentially matches active output minus the minor overclock shave. The game is not punishing idle play. That is a design choice that is defensible for retention but specifically undercuts my case for staying.

---

## 6. Recommended Next Move

Ship a real per-click audio asset for the Hand Crank — a single mechanical thunk/click sound delivered through the existing `deriveWorksAudioCueKey` path (`audioHooks.ts:70`). Right now every crank tap fires a `manual_crank:{N}` cue key but all four audio cues are described as "Procedural Web Audio bridge; no final crank asset is claimed" (`audioHooks.ts:33–34`). The hook architecture is wired and correct; the missing piece is an actual audio file behind it. The crank already has the right mechanical design — streak, cadence, grace pulls, frantic penalty — but zero tactile feedback because the sound never plays. A real audio hit per pull would lift session-opening feel from "functional but silent" to "satisfying to spam." Highest-leverage single change for active-clicker retention in the first 5 minutes.

Secondary: add a CSS class toggle on crank button press — a 100ms scale pop or border flash on `.wta-clicker-button`. The button (`WorksPanel.tsx:54`) has no state class flip on click. A single CSS rule keyed to a `data-active` attr set in the `onClick` handler and cleared via `requestAnimationFrame` would cover it.

---

## 7. Verdict Shift vs 2026-05-26

Prior verdict (2026-05-26): **"Bounce — with a narrow path to Stay."**

Current verdict (2026-05-27): **Stay (conditional)**

**Moved: Bounce → Stay (conditional).** The shift is driven by two concrete changes discovered in the cold read of this build:

1. The Hand Crank audio cue is now wired as `manual_crank` in `audioHooks.ts:7` — the cue ID exists in the type and is returned from `deriveWorksAudioCueKey` (`audioHooks.ts:70`). The prior panel reported "manual crank is absent" from the cue list (`prior:26`). This build added it. The audio is still a procedural bridge with no shipped asset (`audioHooks.ts:33–34`), but the hook is now present where it previously was not.

2. The prior panel flagged the NextActionBar as "a nav button, not a tap surface" (`prior:80`). That critique still holds — `NextActionBar.tsx` remains a 22-line nav wrapper. However in this build the context around it — the crank streak display, the cadence warning, the `lastScrap` readout — provides enough in-panel feedback that the bar's nav-only behavior is less egregious. The primary tap target now shows more live feedback per pull.

**What did not move me:** Audio is still not shipped. All four cue hooks are still marked as "Procedural Web Audio bridge; no final ... asset is claimed." The frantic penalty (`CRANK_FRANTIC_MULT = 0.35`, `engine.ts:611`) is unchanged. The tap surface still stops expanding after roughly minute 8–20. The overclock remains once per cycle at 10%. The anomaly remains an informational click with no reward pressure.

The verdict move from Bounce to Stay (conditional) is narrow. One shipped audio asset for the crank pull would make it unconditional. One more unlock burst in the minute-8–20 window would reinforce it. Without those, "conditional" means "I stay through the first ascension because the route return feedback is rich, then evaluate."
