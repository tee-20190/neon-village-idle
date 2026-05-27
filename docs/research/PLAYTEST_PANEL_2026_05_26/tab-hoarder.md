# Playtest Verdict — Tab Hoarder
**Date:** 2026-05-26
**Archetype:** Tab Hoarder

I am the tab hoarder. I play idle games 15-20 hours a week across three open tabs at once. I quit games that look identical at hour 3 as at hour 1 — no visible drift, no tab signal, no "since you looked" surface.

---

## Verdict

**Bounce — with a clear path to Stay.**

The motion layer is real and surprisingly dense for an early build. The drift problem is one specific missing piece: the document title never updates. For a tab hoarder, that is the lifeline. Without it, the game is dead to me in the background.

---

## Honeymoon (first 5 min)

I open the tab. The SVG stage is immediately alive — six gears rotating at speeds derived from `workIntensity` and `refineryIntensity` (`Stage.tsx` lines 43-50, `gearDuration` computed from `machineSpeed`). The Works floor has a conveyor belt of rect elements scrolling horizontally, speed keyed to `workIntensity` and `state.t` (`Stage.tsx` lines 566-579). The charge battery has particle dots drifting upward using `state.t` as their y-offset driver (lines 811-825). The refinery emits floating motes using the same `state.t` clock (lines 851-867).

This is a good start. The stage is not dead. There is real motion driven by the engine's monotonically increasing `state.t` — not just CSS animations that would play identically whether the game is active or idle.

The `UpperMystery` component has falling rain-line stripes whose x-offset ticks with `state.t / 60` (line 258) — a slow ambient scroll that most players won't consciously register, but which prevents the top of the SVG from being completely static.

Positive first impression. I keep the tab.

---

## Day 1 (first session, ~60 min)

### What moves on screen

At any given moment, assuming at least one fixer is dispatched and the refinery is running:

1. **Gear layer** — six gears rotating continuously via CSS `wta-spin` animation. Speed reflects economic activity (`gearDuration` = `mapRange(visualMachineSpeed, 0.5, 80, 30, 3)` seconds/rotation). An idle game with one fixer and no refinery spins at 30s/rotation; a high-throughput game with active refinery can reach 3s/rotation. Produced by `Stage.tsx` `Gear` component.

2. **Works floor conveyor** — 22 rect elements scrolling right, speed = `state.t / Math.max(12, 42 - model.workIntensity * 26)` mod 440. At `workIntensity` = 1, the divisor is 16 — fast but not frantic. Produced by `Stage.tsx` lines 566-579.

3. **Fixer dots** — each fixer has a pixel figure with a progress bar. The figure wobbles horizontally via `Math.sin(state.t / 220 + i) * 18` while working (line 1087). The progress bar fills visibly each job cycle.

4. **Charge particles** — five dots drifting upward in the charge battery using `state.t` to compute y-position. Active whenever `state.charging && state.rates.charge > 0` (lines 809-825).

5. **Refinery motes** — six particles drifting upward when refinery is active, x-position jittered by `Math.sin(state.t + i * 100) / 200` (lines 851-867).

6. **Route marker** — when a route is active, a crosshair circle moves along the spine path from `ROUTE_BASE` (558) to `ROUTE_TOP` (104) as `model.routeProgress` increases. Near-complete state (>82%) adds a `is-near-complete` CSS class for pulsing (line 335).

7. **Resource numbers** — `ResourceBar.tsx` shows `val` and `delta` fields updated each tick. The delta shows signed rate (e.g., "+2.3/s") via `signedRate()`. These are static text, not animated counters — the number updates each React render cycle but doesn't scroll or tick visibly between renders.

8. **Ticker** — `Ticker.tsx` shows the last 6 log entries in a `<details>` element. The latest event text is always visible in the `<summary>`. Entries are appended by `appendLog()` on job completions, drops, route departures, and route returns. This is the closest thing to a "since you looked" surface.

### What the 4-hour gap produces

After 4 hours away, assuming the game was actively running (tab not frozen):

The engine ticks via `useGame` (not read directly, but `engine.ts` `tick()` is the state mutation function called per interval). Routes complete via `advanceRoute()` → `completeRoute()` which fires `appendLog(..., "milestone", "${route.label} returned with ${formatRewardLine(reward)}")`. Multiple route completions accumulate in `state.log` (trimmed to 80 entries, `trimLog()` at line 861).

**What's specifically different:**

- `state.completedRoutes[routeId]` incremented each return — reflected in `routeMemoryMarks` in the visual model, adding marks along the route spine (max 8, lines 396-417 of Stage.tsx)
- `state.r.height` and `state.r.insight` accumulated from route rewards — reflected in reservoir fill heights (`heightFill`, `insightMarks` in stageVisualModel)
- `state.lastRouteReturn` holds the most recent return — drives `RouteReturnNotice` banner in ResourceBar (10-second auto-dismiss timer at App.tsx line 79) and the `RouteReturnStamp` overlay in Stage
- Gear spin speed may have changed if refinery or fixer throughput changed
- `state.t` is 14,400,000ms higher — all `state.t`-driven animations continue from that higher value seamlessly

**Producer of visible 4-hour change:** `src/reimagined/sim/engine.ts` `completeRoute()` (lines 1173-1283) is what accumulates `completedRoutes`, resource rewards, and `lastRouteReturn`. The visual expression is in `stageVisualModel.ts` `deriveStageVisualModel()` — specifically `routeMemoryMarks` (line 150-154) and the phase transitions.

The Ticker at `Ticker.tsx` line 8 shows `state.log.slice(-6).reverse()` — so if I glance back after 4 hours, I see the last 6 events, most likely "X returned with [rewards]" milestone entries. This is a minimal "since you looked" surface. It is collapsed into a `<details>` element and requires a click to expand. The latest event text is visible in the summary without expanding. **Weak but present.**

### What does NOT change visibly between hour 0 and hour 8

The tier labels (The Works, The Gears, etc.) are static. The skyFade gradient is static. The UpperMystery silhouette is static. The TierLabels never change. The SVG background star field is static. The stage scene itself — the diorama setting — does not drift in composition across hours. The Works floor is the same Works floor at hour 8 as at hour 0.

This is the core drift problem: the **scene is fixed**, only the indicators within it change. Cookie Clicker's grandmas evolve. A Dark Room's text drifts to new states. WTA's SVG stage shows the same mechanical diorama at hour 8 — different fill levels in the reservoirs, different number of route memory marks along the spine, but the same composition.

---

## Day 7

### What brings me back

The route memory marks (right-side marks along the route spine) accumulate visibly — at completedRouteTotal=8 the spine has 8 marks, vs 0 at start. That is a real visible artifact of elapsed time. The `cogSeals` counter drives `CycleMemoryMarks` at the bottom of the stage after ascension — cog seal glyphs that persist across cycles and grow in count (max 5 displayed). These are the game's strongest ambient drift signal.

The `RouteReturnNotice` banner in `ResourceBar.tsx` (lines 77-113) fires on route completion with a 10-second visible window showing route label and reward. If I glance back within 10 seconds of a return, I get a clean notification. Outside that window, the notice is already dismissed and I see no indication a return happened.

The `routeReady` state shows a pulsing upward-chevron marker at the bottom of the route spine (`Stage.tsx` lines 327-332) when a route can be launched. That is a visible call-to-action that persists until I launch.

The ascend-ready halo (`ascendReady` phase) fills the entire stage with a warm radial gradient — the most dramatic visual state change in the game. Hard to miss.

### What kills day-7 retention

**No tab title update.** `App.tsx` line 62-64:
```
useEffect(() => {
  document.title = "What Turns Above";
}, []);
```
This runs once on mount. The title is static: "What Turns Above." Always. It never says "Route Ready", "Major Expedition charged", "3 returns filed." For a tab hoarder with 12 tabs open, this is a fatal gap. I cannot see from the tab strip that anything has happened. Cookie Clicker updates its title with cookie count. Antimatter Dimensions flashes notifications in the tab title. WTA is silent.

**The 10-second route return window.** The `RouteReturnNotice` auto-dismisses after 10 seconds (App.tsx line 79). If I glance back at the tab 11 seconds after a route completes, the banner is gone. The Ticker has the log entry but it is behind a click. The stage shows a route-memory mark added. But there is no persistent "hey, something happened" surface. The `lastRouteReturn` is stored in state indefinitely, but `shouldSurfaceRouteReturnNotice()` controls whether it shows — and once dismissed or timed out, it does not resurface.

**No offline modal between sessions.** The `OfflineModal` fires when returning from a completely closed tab. But if the tab stays open across hours (normal tab hoarder behavior), no modal fires — the game just continues ticking. There is no "while you were away" summary on glance-back for an always-open tab.

---

## Top 3 Concerns

### 1. Static document title — fatal for tab hoarders
`src/reimagined/App.tsx` lines 62-64. Single `useEffect` with empty dep array, sets title once to "What Turns Above." Never updates. The fix is a second effect keyed to game state — e.g., `document.title = deriveTabTitle(state)` — where `deriveTabTitle` returns something like "WTA — Route Ready" or "WTA — Major Expedition charged" or "WTA — 2 returns filed." Without this, I cannot be signaled from the tab strip. A tab-hoarder's primary ambient channel is the tab bar itself.

### 2. Route return notice is ephemeral, not persistent
`src/reimagined/App.tsx` lines 71-84. The `RouteReturnNotice` auto-dismisses after 10,000ms. After dismissal, `dismissedRouteReturnKey` is set and the notice will not re-show for that return. The Ticker (`Ticker.tsx`) has the log entry, but requires expanding the `<details>` to see more than the single latest event. There is no persistent "N routes returned since last viewed" counter anywhere. The `state.lastRouteReturn` data structure has everything needed to build one. This is the "since you looked" gap.

### 3. Stage scene is compositionally static across hours
`src/reimagined/stageVisualModel.ts` — `derivePhase()` (lines 240-279) drives the `visualPhase` which switches between ~11 states, but the SVG diorama layout itself never changes. The same buildings, the same gradient sky, the same tier label layout from `TierLabels()`. Fill levels in the Light/Height reservoirs change. Route memory marks accumulate. But the scene is the same scene. The reservoir fills and mark accumulation (produced by `stageVisualModel.ts` lines 150-160) are subtle — a small change in a narrow column on the left edge of the stage. At a glance from across a room or through a tab-strip thumbnail, I cannot see that anything has changed. Compare to A Dark Room where text content itself mutates, or Cookie Clicker where the number of grandmas physically grows on screen.

---

## What Would Convert Me

Three targeted changes, in priority order:

**1. Dynamic document title.** In `App.tsx`, replace the static `useEffect` with a state-reactive one:
```
useEffect(() => {
  document.title = deriveTabTitle(state);
}, [state]);
```
Where `deriveTabTitle` checks `canAscend` → "WTA — Expedition Ready", `state.lastRouteReturn` (unfiled) → "WTA — Route returned", `model.routeReady` → "WTA — Route Ready", else cycle count or resource summary. This alone would make me keep the tab for weeks.

**2. Persistent "since you last looked" counter.** The Ticker currently shows the latest event and collapses the history behind a click. Add a visible unread-count badge that increments on any `milestone` or `drop` log entry and resets when the user opens the tab (via visibility API or focus event). Even "3 events" in small text next to the Ticker label is enough to answer "did anything happen?"

**3. One stage element that drifts compositionally across hours.** Not a fill level — a structural change. The `ProjectPlates` component in `Stage.tsx` (lines 947-990) already does this: the CLOCK, LEDGER, WINDOW, THROTTLE, MEMORY plates appear as projects are built. This is the right idea, but projects are built early and stop appearing. Extending this pattern — adding a visible stage element for every 5 route completions, or a new background detail unlocked at each ascension — would make the stage at hour 8 look observably different from hour 0 without a side-by-side comparison.

---

## Audio Assessment

`src/reimagined/sim/audioHooks.ts` — the audio layer is hooks only. All three cue hooks (`route_return`, `project_complete`, `major_expedition`) have `assetStatus: "Hook only"`. No audio assets are actually played. The `latestWorksAudioCueKey()` function computes a key that is placed on `data-audio-cue-key` in the root div (`App.tsx` line 158) — the pattern suggests CSS or a future audio manager would listen to this attribute change. For a tab hoarder, the absence of audio is actually fine — ambient audio that plays while I am in another tab would be intrusive. The hook architecture is correct for the archetype: fire on events, not continuously. When assets land, they should be short earcons (sub-2s), not ambient loops.

---

## Summary Table

| Surface | Status | Tab-Hoarder Impact |
|---|---|---|
| Gear animation | Live, speed-reactive | Strong — motion is visible |
| Conveyor belt scroll | Live, speed-reactive | Moderate — subtle floor detail |
| Fixer dot wobble + progress | Live per fixer | Moderate — reads as activity |
| Charge particles | Live when charging | Moderate — ambient |
| Route spine marker progress | Live during routes | Strong — clear progress read |
| Route memory marks | Accumulate per return | Strong — visible drift artifact |
| Reservoir fill levels | Update per tick | Weak — small, left-edge, easy to miss at tab scale |
| Route return notice | 10s auto-dismiss | Weak — ephemeral, misses tab-hoarder |
| Document title | Static "What Turns Above" | Fatal — tab strip is silent |
| "Since you looked" counter | Absent | Fatal — no ambient signal |
| Stage scene composition | Static | Weak — no structural drift |
| Audio | Hooks only, no assets | Neutral — correct posture for archetype |
