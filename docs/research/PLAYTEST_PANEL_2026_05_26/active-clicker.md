# Playtest Verdict: Active Clicker
## What Turns Above — 2026-05-26

I am an active clicker. I play idle games 15-20 hours/week. I quit games that make me watch numbers tick with nothing to press.

---

## 1. Verdict

**Bounce — with a narrow path to Stay.**

The core loop is coherent and deeper than most idle games in its first cycle. But the active-play surface is thinner than the codebase suggests it should be, and the first 5 minutes are nearly dead on tap targets. I'd close the tab before the first route returns.

---

## 2. Honeymoon (first 5 minutes)

**Tap target count at minute 0:** 1.

The `NextActionBar` (`src/reimagined/components/NextActionBar.tsx`) is a single `<button>` — `onAction` — that navigates you to a panel and highlights a target. It does not produce a resource, fire an animation, or make a sound on press. It is a nav button dressed as a CTA. That is not tapping; that is clicking "next" in a tutorial.

On the Works panel the Hand Crank button (`WorksPanel.tsx:55`, `manualWork` handler) IS a real tap target. Clicking it fires `manualWork` in `engine.ts:646`, which deposits scrap and power immediately. The preview numbers update (`manualWorkPreview`, engine.ts:612). That is the only genuine tap loop available at minute 0.

**Feedback audit for the Hand Crank:**
- Number jump: YES — scrap visible in resource bar updates every RAF frame (useGame.ts:54-71, MAX_TICK_MS=200ms cap, RAF-driven)
- Sound: NO — `audioHooks.ts` defines three cue IDs: `route_return`, `project_complete`, `major_expedition`. Manual crank is absent. `assetStatus` on all three reads "Hook only; no audio asset is claimed." Manual clicking is silent.
- Animation: CSS only (no evidence of a pop/punch animation from the source). The `wta-clicker-button` class exists but no JS-driven animation triggers on click.
- Streak feedback: Streak counter and "Crank recovering" warning ARE present in the UI (`WorksPanel.tsx:61-76`). This is the strongest active-feel signal in the early game.

**Cadence penalty:** `CRANK_RECOVERY_MS = 700` (engine.ts:609). Clicks faster than 700ms receive `CRANK_FRANTIC_MULT = 0.35` on yield (engine.ts:610). This is anti-clicker design — the game penalizes the exact behavior the archetype performs instinctively.

**Tap targets at minute 5:** Realistically 2-3.
- Hand Crank (always present)
- Fixer Dispatch button (visible if a fixer is idle, WorksPanel.tsx:229-238)
- Job Dispatch buttons (1 job card visible at start, more gate on resource thresholds)

**Sound at minute 5:** Still zero. `latestWorksAudioCueKey` (audioHooks.ts:48) only fires on route returns, project completion, and major expeditions. None of those are reachable in 5 minutes.

**Active-bonus delta vs idle-only:**
Manual work adds scrap and power per click. The formula in `manualWorkPreview` (engine.ts:612-643) shows the base yield is `(1.2 + fixers.length * 0.3) * mods.manualMult * ...` modifiers. With 1 fixer and no upgrades this is roughly 1.5 scrap/click at cadence. A dispatched fixer job ("Salvage Run" or equivalent) runs on its own timer — the player who cranks is ahead only on scrap, and only during dead route wait time. The delta is real but purely additive. There is no active-mode multiplier that makes idle play meaningfully slower (the overclock is 10% of route duration, once per cycle — `OVERCLOCK_FRACTION = 0.1`, `activeTexture.ts:7`). This is not an active-mode advantage; it is a marginal speedup.

---

## 3. Day 1 (first session, ~60 min)

**What hooks:** The route system has genuine depth. When the first route returns, the `LastRouteReturn` component (RoutePanel.tsx:286-434) renders a full breakdown — reward chips, calibration grade, feed chains, directive return text. This is the richest feedback moment in the game. First-clear equipment drops are gated here. The `route-return` audio cue hooks exist (audioHooks.ts:23-32) but the asset is "Hook only; no route-return audio asset is claimed." The moment fires visually but is silent.

**Calibration as an active layer:** The Workbench panel is the closest thing to an active-play rhythm. During a live route, the player can engage up to `slotCapacity` calibration puzzles (pressure slider, charge routing choice, signal decode, kit checkbox selection). This IS interactive and has a real payoff. The slot capacity formula: `WORKBENCH_ROUTE_CALIBRATION_CAPACITY + worksPostureWorkbenchSlotBonus(state)` (engine.ts:1150). I could not find `WORKBENCH_ROUTE_CALIBRATION_CAPACITY` defined in the files read — if it is 1-2 per route, that is 1-2 interactive moments per route cycle, not a sustained tap rhythm.

**Dead air windows:** Routes take minutes. The `getNextActionTarget` function (engine.ts:3136) routes the NextActionBar to "Open Workbench" when a route is active and a calibration slot is open, then falls back to "Watch route" with cta="Watch route". That fallback is an explicit dead-air acknowledgment baked into the guidance system. During route wait time with no open calibration slot, the primary suggestion is "use the wait on refinery, jobs, and loadouts" (engine.ts:3188-3196). All of those are one-shot or slow-loop actions, not tap surfaces.

**Unlock cadence:** First routes unlock the Refinery, which adds toggle buttons (`toggleRecipe`, `setRecipeAllocation` slider). The Refinery panel has allocation sliders — these are interactive but fire once per setup, not repeatedly. The `firstPrompts` system in initialState (engine.ts:362-368) tracks `hireFixer`, `routes`, `refinery`, `workshop`, `ascend`. These gate first-session guidance. The rate at which these unlock depends on scrap accumulation; no hard timestamps are specified in the files read, so I cannot cite exact minute-marks for unlocks 2→3→4.

**Manual Overclock:** `manualOverclockRoute` (activeTexture.ts:129, RoutePanel.tsx:572) is a one-time active button per route cycle. 10% of route duration shaved, once per cycle. This is not a tap loop — it is a single optional button press per route. It disappears after use (`overclockUsedInCycle` tracks this, activeTexture.ts:105).

**Route Anomaly Acknowledge:** Every 4 routes, `ANOMALY_ROUTE_INTERVAL = 4` (activeTexture.ts:5), a "deterministic route anomaly" window appears with a "File anomaly context" button (RoutePanel.tsx:607-614). The anomaly text explicitly states: "Acknowledging it files context only; it does not create a harvest window." This is an informational click, not a power click.

---

## 4. Day 7

The session structure — route out, calibrate if slot open, wait for return, dispatch again — becomes a rhythm. The Watershed Echo system (watershed.ts, just landed ee8321d) adds a "Hold Watershed" button (AscendPanel.tsx:264-269) that fires on a proof-mark cadence. Post-ascension, Works Posture cards (AscendPanel.tsx:329-399) and perk buy buttons add decision points per cycle.

Retention risk: after the first expedition, Auto-Patrol and Route Loop automation reduce active decisions. The game explicitly tells you automation is coming. An active clicker's relevance shrinks with each automation layer. By day 7, the player is in a session-check loop, not an active-play loop. "Come back when the route returns" is the rhythm. I can do this in Egg Inc with better sound design.

---

## 5. Top 3 Concerns

### Concern 1: Hand Crank is penalized for active play

`CRANK_RECOVERY_MS = 700` / `CRANK_FRANTIC_MULT = 0.35` (engine.ts:609-610). A player who clicks every 300ms gets 35% yield vs a player who clicks every 800ms. This is anti-clicker design presented without a visual warning prominent enough to retrain instinct. The "Crank recovering" message exists (WorksPanel.tsx:63-64) but appears after the damage is done, in small text below the button. No active clicker reads recovery text — they just mash. The result: the game's primary tap target punishes the archetype's defining behavior in the first minute.

### Concern 2: Sound is absent across the entire early game

`audioHooks.ts` defines exactly 3 audio cues: route return, project complete, major expedition. The Hand Crank — the only repeatable tap in the first 5 minutes — has no sound cue. All three defined hooks report `assetStatus: "Hook only; no audio asset is claimed."` Even the hooks with assets in scope cannot fire until the player completes their first route. Cookie Clicker's first 30 seconds are defined by the click sound. Without audio feedback on the primary tap target, the active clicker archetype receives zero sensory confirmation that anything happened. The number jump alone is not sufficient for this archetype.

### Concern 3: NextActionBar is a navigation button, not a tap surface

`NextActionBar.tsx` is 22 lines. It renders a single `<button>` with `onClick={onAction}`. The `onAction` handler in the parent changes the active panel and scrolls to a target element — it does not produce a resource, fire an effect, or change game state directly. The active clicker's primary CTA is a menu link. The distinction matters: a tap that produces a number is emotionally different from a tap that opens a panel. The bar's design assumes the real interaction is in the panel, not the bar itself. For this archetype, the bar IS the interaction — it needs to do something.

---

## 6. What Would Convert Me

Three changes flip this to Stay:

**1. Make the Hand Crank sound.**
Any click earcon on `manualWork`. It does not need to be complex. The cue infrastructure already exists in `audioHooks.ts` — add a 4th cue id `"manual_crank"` and wire it to `latestWorksAudioCueKey`. A satisfying mechanical click on every pull is worth more first-session retention than the entire Workbench panel.

**2. Remove or soften the frantic penalty for the first 20 clicks.**
`CRANK_FRANTIC_MULT = 0.35` is brutal and invisible. Either gate it behind a prompt ("steady beats hit harder than frantic pulls — find the rhythm") or give a grace window of 20 clicks before the penalty activates. The streak mechanic already rewards rhythmic play; the penalty is redundant and punishing.

**3. Make the NextActionBar fire a micro-action, not just navigation.**
When the priority is "crank" or "route" and the player is already on the correct panel, the NextActionBar button should execute the action directly (fire `manualWork`, or `startRoute` for the recommended route) rather than scrolling to it. One fewer click between intent and impact. This is how Cookie Clicker's golden cookie works — the CTA IS the action, not a pointer to the action.

---

## Evidence Index

| Claim | Source |
|---|---|
| NextActionBar is a nav button | `src/reimagined/components/NextActionBar.tsx:16` — `onClick={onAction}` dispatches panel change only |
| Hand Crank no audio | `src/reimagined/sim/audioHooks.ts:18-45` — 3 cues defined, none is manual_crank |
| All audio hooks assets missing | `audioHooks.ts` — `assetStatus: "Hook only; no ... asset is claimed."` on all 3 |
| Frantic penalty | `src/reimagined/sim/engine.ts:609-610` — CRANK_RECOVERY_MS=700, CRANK_FRANTIC_MULT=0.35 |
| Overclock is once-per-cycle | `src/reimagined/sim/activeTexture.ts:5,7,105-106` — ANOMALY_ROUTE_INTERVAL=4, OVERCLOCK_FRACTION=0.1, overclockUsedInCycle guard |
| Route-wait dead air acknowledged in guidance | `src/reimagined/sim/engine.ts:3187-3196` — "Watch route" fallback CTA during active route |
| RAF tick loop, MAX_TICK_MS=200ms | `src/reimagined/useGame.ts:11,54-56` — tick called per RAF frame, max 200ms step |
| First-cycle pacing target | `src/reimagined/sim/firstCycleTelemetry.ts:3-11` — full game: 60-120 min; prototype: 4-10 min |
| Anomaly is informational, no reward | `src/reimagined/sim/activeTexture.ts:70-72` — ceiling: "does not create a harvest window" |
