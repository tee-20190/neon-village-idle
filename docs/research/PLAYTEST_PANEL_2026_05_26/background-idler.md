# Playtest Verdict — Background Idler
**Archetype:** Background Idler. I play idle games 10-15 min/day across 2-3 sessions. I quit games that cap offline at less than 2 hours, show only raw numbers on login, or require active play to keep up.

---

## 1. Verdict

**Bounce — not yet.** The skeleton is correct; the cap is the killing blow.

---

## 2. Honeymoon (first 5 min)

I load the game. The `OfflineModal` fires immediately — it's modal-gated, not buried. The kicker line "The Works kept turning" is good flavor; it signals the world moved without me. The title line "Away for Xh Ym" is the right dopamine framing.

The resource grid (`scrapGained`, `powerGained`, `lightGained`, `chargeGained`, `routesCompleted`) is clean at a glance. No wall of numbers — just the deltas that were non-zero (`src/reimagined/components/OfflineModal.tsx` L18–25, conditional rendering).

The `diagnosis.headline` gives exactly one sentence of narrative: "Offline route work settled cleanly." or "The Works had little queued work to settle." That's a functional story beat.

The `Resume` button is the claim ritual. It exists, it's named correctly, it's one tap. Good.

**Honeymoon holds.**

---

## 3. Day 1 (first session, ~60 min)

The offline loop fires at boot via `initialBootState` in `src/reimagined/useGame.ts` L138–158. The threshold is 10 seconds (`elapsedMs >= 10_000` at L156), which is sensible — no spurious popups for tab reloads.

The `simulateOffline` function in `src/reimagined/sim/offline.ts` runs a real tick-loop fast-forward (L83–88): 5-second steps at 80% efficiency. Routes complete mid-loop — `routesCompleted` is `next.lifetime.routes - beforeRoutes` (L91). This is correct: things actually happen offline, not just resources ticking.

**The cap is the problem.** `MAX_OFFLINE_MS = 8 * 60 * 60 * 1000` — 8 hours (L13). For a player who logs in once a day (24h gap), the cap fires every single session. The modal tells me this explicitly: "Cap hit — Xh Ym exceeded the 8 hour settlement window." That's not dopamine; it's friction. I'm being told I left money on the table, daily.

The predictability question: can I forecast 8h vs 24h gain? No. The modal shows what happened, not what would have happened uncapped. There's no "you earned 8h but 24h would have given Y" line. The `nextThreshold` field (`src/reimagined/sim/offline.ts` L201–204) tells me either "Major Expedition ready" or echoes the current objective — it doesn't project forward. Transparent math requires a forward projection line; this only has a backward summary.

**Day 1 hook holds because the modal is well-structured, but I feel the cap cut me off.**

---

## 4. Day 7

The daily loop for this archetype is: open game, see modal, claim resources, make one decision, log out. The "one decision" question: `getNextActionTarget` produces the `bottleneck` field shown in the modal (`src/reimagined/sim/offline.ts` L147, L165). That's the decision pointer. It works in principle.

But by day 7 with a 24h cadence, I'm hitting the 8h cap every session. The `cappedMs` line in the ledger is a persistent guilt message. After a week, I associate opening the game with "you played wrong." That's the quit trigger for this archetype. AFK Arena caps at 12h but never guilt-trips you about it — the UI just says "full" cheerfully. NGU doesn't cap at all for the offline baseline.

Route completion offline is real (`routeBreakpointsCrossedByReturn` in `src/reimagined/sim/routeBreakpoints.ts` L53–65), which is the right call — thresholds can cross while I'm away. But the modal has no "unlocked while you were away" section. The `ledger` array in `diagnoseOffline` has five fixed entries (productive uptime, cap, routes, production, refinery) — none surfaces a breakpoint crossing or project unlock as a named event. The moment of "Y unlocked" never fires as a headline.

**Day 7: I'm bouncing.** The cap guilt + no unlock narrative = feels like the game is punishing my cadence.

---

## 5. Top 3 Concerns

### Concern 1 — 8h offline cap insults a 24h cadence
**File:** `src/reimagined/sim/offline.ts` L13
```
const MAX_OFFLINE_MS = 8 * 60 * 60 * 1000;
```
8 hours fails the 24h-absence test by definition. The modal then actively tells me I was capped (`cappedMs > 0` L178–179). For background idlers who open once per day, this fires every session. The reference bar is 24-48h. 8h is a mobile-game relic cap that assumes daily pressure; it's wrong for this archetype.

### Concern 2 — No unlock narrative in the modal
**File:** `src/reimagined/components/OfflineModal.tsx` L27–34
The `ledger` section renders exactly five fixed categories. There is no slot for "breakpoint crossed," "project unlocked," or "threshold reached while away." The `routeBreakpointsCrossedByReturn` function in `src/reimagined/sim/routeBreakpoints.ts` L53 tracks crossings per route-return, but `simulateOffline` accumulates `routesCompleted` (a count) without recording which breakpoints fired (see `src/reimagined/sim/offline.ts` L91–113 — no breakpoint collection). The modal cannot show what unlocked because the offline sim doesn't collect it.

### Concern 3 — No forward projection; predictability is zero
**File:** `src/reimagined/sim/offline.ts` L163–204 (`diagnoseOffline`)
The modal shows what happened, not what a longer session would yield. The `nextThreshold` field is either "Major Expedition ready" (ascension check) or the current objective text — it does not say "8h gave you X scrap; 24h would give Y." Melvor shows the rate; Cookie Clicker shows the gain trajectory. Without a projection, the only way I can predict 8h vs 24h gain is to do the mental math on rates myself. Background idlers do not do mental math; they read the screen.

---

## 6. What Would Convert Me

**One change flips the verdict:** raise `MAX_OFFLINE_MS` to `24 * 60 * 60 * 1000` (24h, `src/reimagined/sim/offline.ts` L13). The guilt message disappears; the cap-hit branch (`cappedMs > 0`) never fires for daily players; the 80% efficiency rate already handles the math conservatively.

**Second-order fixes that turn Bounce into Stay:**

1. Collect breakpoints crossed during offline fast-forward and surface them as a "While you were away:" named list in the modal, above the ledger. Requires `simulateOffline` to return `breakpointsCrossed: string[]` and `OfflineModal` to render them.

2. Add a two-line projection to the modal: "At current rates, 8h gives ~X scrap / 24h gives ~Y scrap." Even a static rate-times-hours approximation is enough. Idle Slayer does this with a simple rate display; it makes the 23 hours offline feel purposeful.

3. The "claim ritual" (`Resume` button) is there but underpowered. A brief animation or sound on dismiss would signal that offline gains are being applied. Currently gains just appear silently in the resource bar.

Without the cap fix, I open the game each day to a guilt message. That's a clean bounce condition.

---

*Evidence files read: `src/reimagined/sim/offline.ts`, `src/reimagined/components/OfflineModal.tsx`, `src/reimagined/sim/save.ts`, `src/reimagined/sim/engine.ts` (L1–240), `src/reimagined/useGame.ts`, `src/reimagined/sim/routeBreakpoints.ts`, `src/reimagined/sim/routeConditions.ts` (L1–80), `src/reimagined/sim/firstCycleTelemetry.ts`. Verdict date: 2026-05-26.*
