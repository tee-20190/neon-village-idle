# Playtest Verdict — Tab Hoarder
**What Turns Above (2026-05-27)**
**Build:** commit `84eac37` — "Implement Phase 1+2 player panel remediation"

I am the tab hoarder. I play idle games 15-20 hours a week across three open tabs. I quit games that look identical at hour 3 as at hour 1 — no visible drift, no tab-strip signal, no "since you looked" surface. I came up on Cookie Clicker (the canonical tab toy), A Dark Room, Universal Paperclips, Candy Box.

---

## 1. Verdict

**Stay (conditional).**

The two fatal gaps from 2026-05-26 are both closed: the document title is now state-reactive, and an unread-count badge is live in the Ticker. The stage composition drift problem remains, and the route-return notice is still ephemeral, but the minimum tab-hoarder lifeline is now present. I keep this tab.

---

## 2. Honeymoon (first 5 min)

Tab opens. The SVG stage moves immediately — gears rotating at a speed derived from `model.workIntensity` and `model.refineryIntensity` (`Stage.tsx:54-62`, `machineSpeed` → `gearDuration`). The conveyor belt on the Works floor scrolls. Fixer dots wobble. The ticker shows "Latest event" in the always-visible summary. Immediately below that, `StageProgress.tsx` renders a `<details>` block open by default, showing the current blocker and a checklist of section counts.

The tab title on mount reads "Idle - What Turns Above" (no seen-title yet) via `sessionSignals.ts:deriveDocumentTitle`. Within 30 seconds after the title overlay is dismissed, it shifts to "Route ready - What Turns Above" if a route can be launched, or remains "Idle - What Turns Above" while cranking. That title update alone is the signal I spend weeks looking for in new idle games.

I keep the tab. No reservations at the 5-minute mark.

---

## 3. Day 1 (first session, ~60 min)

### What moves on screen at any moment

Assuming one fixer dispatched and refinery inactive:

1. **Gear layer** — CSS `wta-spin` animation, speed reactive to `machineSpeed` (`Stage.tsx:55-62`). At workIntensity=0.1, gears spin at ~27s/rotation. At full throughput, 3s/rotation. Visibly different — motion communicates economic state.

2. **Works floor conveyor** — 22 rect elements scrolling; speed tied to `state.t` and `model.workIntensity`. The conveyor is never fully still while a fixer works.

3. **Fixer dot progress bars** — fill continuously per job. The wobble (`Math.sin(state.t / 220 + i) * 18`) gives each fixer a live position feel.

4. **Ticker unread badge** — `Ticker.tsx:24-26` shows `{unreadCount} unread` or "read" next to "Latest event." The count is computed by `countUnreadLogEntries()` (`sessionSignals.ts:17-26`) keyed to `lastSeenLogId`. On a route return, this badge increments immediately. This is the "since you looked" surface I needed.

5. **Document title** — `App.tsx:113` runs `document.title = deriveDocumentTitle(state, unreadEventCount)` on every state change. The full chain: `deriveDocumentTitleStatus()` checks `canAscend` → "Major Expedition ready", then `lastRouteReturn` (same-cycle, surfaceable) → "Route returned", then any launchable route → "Route ready", else "Idle". The unread prefix `(N)` prepends when `unreadEventCount > 0`. So the tab strip can show "(2) Route returned - What Turns Above." This is Cookie Clicker-tier tab signaling.

6. **StageProgress block** — `StageProgress.tsx:11-41` renders `deriveStageProgressSurface(state)` as a default-open `<details>`. It shows completeCount/totalCount lit, current blocker text, section breakdown, and individual mark statuses. This is the "what happened while I was gone" surface I described as absent in the prior panel. On glance-back: the completeCount will have changed if any route returned or project built.

### What a 4-hour gap produces

The engine keeps ticking via `useGame.ts`: `requestAnimationFrame` loop foreground, `setInterval(catchUp, 1000)` (`HIDDEN_TAB_TICK_MS`) background (`useGame.ts:12,75`). The tab is never frozen as long as the browser keeps the interval alive.

After 4 hours away (tab open, hidden):

- Routes complete via `engine.ts:tick()` → `completeRoute()`. Each return fires `appendLog()` with a "milestone" entry, increments `state.completedRoutes[routeId]`, updates `state.lastRouteReturn`.
- `countUnreadLogEntries` (`sessionSignals.ts:17-26`) computes entries since `lastSeenLogId`. If I left the ticker collapsed, unreadCount could be 8-12 for an active 4-hour stretch.
- Tab title will read "(8) Route returned - What Turns Above" (or Route ready, or Major Expedition ready, depending on state at the moment I look).
- `routeMemoryMarks` in `stageVisualModel.ts:162-165` increments per return (capped at 8) — visible marks added along the route spine.
- `StageProgress` completeCount will have moved if new routes returned or projects completed.
- If ascension threshold crossed, title becomes "Major Expedition ready - What Turns Above" — the strongest possible tab-strip signal.

**File producing visible 4-hour change:** `src/reimagined/sim/engine.ts` `completeRoute()` (the accumulating function). Visual expression: `src/reimagined/stageVisualModel.ts` `routeMemoryMarks` and `phase` transitions. Tab-strip signal: `src/reimagined/sim/sessionSignals.ts` `deriveDocumentTitle()`.

---

## 4. Day 7 / Long-arc — does ambient drift hold over a working day

### What keeps me returning

The tab title is now the anchor. On any 30-90 minute gap, I can see from the strip whether WTA has something ready. "(2) Route ready" means I should switch over and launch. "Major Expedition ready" is a drop-everything moment. Previously, I had no channel. Now I have the channel Cookie Clicker built its retention on.

The Ticker unread badge gives me a secondary ambient signal when I do switch to the tab. "6 unread" means the game was active while I was away. I open the `<details>` and see the last 6 log entries — route returns, drops, milestones. This is a minimal but functional "since you looked" summary.

The `StageProgress` block's `currentBlocker` field (`display.ts` `deriveStageProgressSurface`) tells me what I need to do next without hunting through panels. On glance-back, I read the blocker and either act or re-hide.

The audio layer is now wired: `App.tsx:124` calls `playProceduralWorksAudioCue(cueKey)` via `audioPlayback.ts`. For a tab hoarder, this is **correct behavior only if I am actively in the tab**. The `deriveWorksAudioCueKey()` function (`audioHooks.ts:65-84`) fires on manual crank, route return, project complete, major expedition — all event-based, not ambient. No audio plays in the background when I am in another tab (the browser mutes hidden-tab audio, and the cue only fires on state diff). This is the right posture for the archetype. When I do switch back and a route has just returned, the earcon fires on the state diff. Clean.

### What still concerns me after a working day

**Stage composition is still static.** The SVG diorama — the Works floor, the gradient sky, the tier silhouettes, the UpperMystery — does not change compositionally across hours. The fill levels in the Light/Height reservoirs change. Route memory marks accumulate. The `StageVisualPhase` can be in 12 different states. But the scene is still the same scene. At hour 8 vs hour 0, the composition is identical. `stageVisualModel.ts:derivePhase()` switches phase but does not unlock new scene elements. Compare: Cookie Clicker's grandma count visually grows on screen; A Dark Room's entire text content rewrites itself. WTA shows the same diorama with different dial readings.

The `ProjectPlates` pattern in Stage.tsx is the germ of a solution — plates appear as projects are built. But projects cap out early. There is no structural scene element unlocked by route count milestones or ascension count beyond cycle 1. `stageVisualModel.ts:cogSeals` drives `CycleMemoryMarks` (cog seal glyphs appearing after ascension), which is the best multi-cycle drift signal in the game. First-cycle players have nothing equivalent.

**Route return notice is still ephemeral.** `App.tsx:157-165` — the `routeReturnNoticeOpen` dismisses once seen or timed out and will not resurface for the same return key. The Ticker has the log entry, but it is behind a click. The unread badge (`Ticker.tsx:24-26`) now gives the count, which partially mitigates. The notice itself disappearing is still a tab-hoarder penalty — if I glance back 30 seconds after a return and the notice auto-dismissed, I see "read" in the ticker and no banner. The unread badge will show `0` if I opened the ticker to mark-read on a prior glance. Medium severity.

---

## 5. Cross-archetype Conflicts I Trigger

- **The active clicker vs me:** I keep the tab with minimal interaction. The manual crank audio cue (`audioHooks.ts:70-72`) fires on each click. When I do interact (launching a route), the audio fires once. No conflict — the audio is event-gated, not continuous.
- **The marathoner vs me:** I reopen the tab after 8 hours and the `OfflineModal` fires (if the tab was closed and reopened). The `OfflineDiagnosis` ledger (`offline.ts:167-213`) is detailed — "2 routes returned," production summary, forward projection. Good "since you were away" surface for multi-session players. If the tab stays open continuously (my normal behavior), this modal never fires. The `StageProgress` block and Ticker badge carry the ambient signal load instead.

---

## 6. Recommended Next Move

Priority order for tab-hoarder retention:

1. **Keep the title update exactly as built.** `sessionSignals.ts:deriveDocumentTitle` is complete. The `(N) Route ready - What Turns Above` format is right. Ship this.

2. **Persistent "since you last looked" route count.** The Ticker unread badge is a count of log entries, not a semantic summary. A player who sees "6 unread" still has to expand the ticker to learn "3 routes returned." Add a dedicated "N routes returned" line visible in the ticker summary (not behind the expand), or surface it in `StageProgress`. One sentence: "3 routes returned while the ticker was closed." The data is in `state.log` filtered by `kind === "milestone"` and not-yet-seen. `countUnreadLogEntries` already does the counting.

3. **One structural stage element that drifts on route count.** The `routeMemoryMarks` marks along the spine (max 8) are the right idea but are small. At every 8-route milestone, unlock a new visible element in the diorama — not a fill indicator, a structural element. Analogous to `ProjectPlates` but route-count-gated. Source: `stageVisualModel.ts` `routeMemoryMarks`, currently max 8 marks; extend the pattern into the scene layer.

---

## 7. Verdict Shift vs 2026-05-26

Prior verdict (2026-05-26 panel): **"Bounce — with a clear path to Stay."**

Key quote: *"The motion layer is real and surprisingly dense for an early build. The drift problem is one specific missing piece: the document title never updates. For a tab hoarder, that is the lifeline. Without it, the game is dead to me in the background."*

**I moved: Bounce → Stay (conditional).**

The change that moved me: `src/reimagined/App.tsx:113` — `document.title = deriveDocumentTitle(state, unreadEventCount)` in a state-reactive `useEffect([state, unreadEventCount])`. This was the single fatal gap I named. It is now closed exactly as I described in the prior panel's "What Would Convert Me" section.

Secondary change that reinforced the move: `src/reimagined/components/Ticker.tsx:24-26` — `unreadCount > 0 ? "{unreadCount} unread" : "read"`. This closes the "since you looked" gap I named as concern #2 (no persistent counter). It is the Ticker badge, not a dedicated surface, but it is sufficient for the archetype.

What failed to move me to a full "Stay" (unconditional): the stage composition issue (`src/reimagined/stageVisualModel.ts` — no new structural scene elements unlocked by route count or first-cycle ascension) remains unaddressed. The `Stay (conditional)` reservation is pinned there.
