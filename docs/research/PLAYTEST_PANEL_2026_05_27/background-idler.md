# Playtest Verdict — Background Idler
**What Turns Above (2026-05-27)**

I am the Background Idler. I open idle games once per day, sometimes every three days, for 3-8 minutes. The 23 hours offline IS the game. I judge by: did the world meaningfully advance, and did the game tell me clearly. I came up on Melvor, AFK Arena, Idle Slayer, NGU. I quit when the cap insults a 24h absence, when gains show raw numbers with no narrative, or when the login summary is a guilt message.

---

## 1. Verdict

**Stay (conditional).** The cap fix lands the core requirement; the "While away" unlock section now exists. Two structural gaps remain that prevent a clean Stay.

---

## 2. Honeymoon (first 5 min)

Load the game. `OfflineModal` fires immediately — modal-gated, not buried in a panel. Kicker line "The Works kept turning" is correct idle-game flavor: signals the world moved without me. Title renders "Away for Xh Ym" — the right dopamine frame.

Resource grid at top of modal (`scrapGained`, `powerGained`, `lightGained`, `chargeGained`, `routesCompleted`) is conditionally rendered — only non-zero rows appear (`OfflineModal.tsx:22-28`). No noise. The `Resume` button is the claim ritual. One tap. Named correctly.

The `diagnosis.headline` gives one sentence of narrative — "Offline route work settled cleanly." or "A full day of offline work settled; the rest waited without penalty." (`offline.ts:168-174`). The cap-hit headline is now accurate and neutral, not accusatory.

**Honeymoon: holds.**

---

## 3. Day 1 (24-hour offline check)

**Cap: fixed.** `MAX_OFFLINE_MS = 24 * 60 * 60 * 1000` at `offline.ts:14`. For a once-per-day player, the cap no longer fires every session. The guilt message ("Cap hit — Xh exceeded the settlement window") stays silent for any absence under 24h. This was the killing blow in the prior panel; it is gone.

**"While away" section: now exists.** `OfflineModal.tsx:40-50` renders `diagnosis.whileAwayUnlocks`. The `deriveWhileAwayUnlocks` function in `offline.ts:215-253` checks three events: route returns filed (`routesCompleted > 0`), route unlocks via `isRouteUnlocked(before, route) vs after` (`offline.ts:228-234`), and ascension readiness crossing (`canAscend` before/after, `offline.ts:239-244`). The modal now says "Route unlocked: [label]" or "Major Expedition: Ready" when these thresholds crossed offline. This is the "X happened while you were away" narrative beat the prior panel said was missing.

Caveat on "While away": the fallback when nothing fires is "Progress still banked; no daily claim or streak window was missed" (`offline.ts:249-252`). This is good — no guilt, no punishment framing. But it also means on a low-progress session the "While away" section is a non-event. The bar for a Background Idler is: something interesting must fire at least once per few sessions. Route unlocks require resource thresholds; early-game sessions may go days without crossing one. The narrative richness is ceiling-gated by actual progress pace, which is appropriate, but the opener loop could feel thin.

**Forward projection: now exists.** `OfflineModal.tsx:53-59` renders `diagnosis.forwardProjection`. `deriveForwardProjection` at `offline.ts:256-295` computes "Next 30 minutes" from `after.rates[resource] * 1800s` for each non-zero rate, plus a route timer countdown if active. This answers the predictability question: after seeing what I earned offline, I can see what the next 30 minutes will produce at current rates. That's not 8h vs 24h comparison, but it closes the "I have no signal" gap.

The 30-minute window is short. A Background Idler logging in once per day would more usefully see an 8h or 24h projection. The 30-min projection is useful for active players context-switching; it tells a once-per-day player very little about whether tonight vs tomorrow morning matters. This is a partial fix, not a full fix.

**Predictability grade: C+.** Better than nothing, weaker than Melvor's rate display or Cookie Clicker's gain trajectory. I can read the rate, but I have to multiply 30-min by 16 myself to get a 8h estimate. Background idlers do not do mental math; they read the screen.

**Bottleneck / decision pointer:** `getNextActionTarget(after)` produces the `bottleneck` field in the modal (`offline.ts:149, 209`). This is the one decision per login. It functions. Whether it's legible depends on the objective text quality, which is sim-state-dependent.

---

## 4. Day 7 / Long-arc

With the 24h cap, the cadence loop normalizes: open, see modal, claim "The Works kept turning", read what unlocked, note the bottleneck, make one decision, close. That is the NGU loop. It works in principle.

By day 7, the "While away" section either fires interesting events (route unlocked, Major Expedition ready) or shows "No new gates." The former is the dopamine moment. The latter is tolerable exactly once; repeated "No new gates" sessions erode engagement. The question is pace: how often does a once-per-day player cross a route unlock or ascension threshold? That depends on balance, not this code pass, so I hold judgment on long-arc retention.

Routes complete offline (`routesCompleted = next.lifetime.routes - beforeRoutes`, `offline.ts:94`) and route-unlock checks run against `before` vs `after` state — so a threshold crossed offline will surface as a named "While away" unlock. This is the right architecture. Routes completing while away and surfacing as narrative beats is precisely the Melvor/AFK Arena loop that makes offline feel like the game.

**Day 7 verdict: conditional stay.** The loop is structurally sound. Long-term engagement depends on how frequently route unlocks and ascension moments occur at a once-per-day cadence. The code is correct; the balance is TBD.

---

## 5. Cross-archetype Conflicts You Trigger

**vs. Active Clicker:** The active clicker wants something to click every session. The Background Idler wants to be in and out in 5 minutes. The `NextActionBar` and bottleneck pointer serve both — one decision per login satisfies me, and the active clicker can dig deeper. No direct conflict here.

**vs. NGU Vet:** NGU Vet expects offline to run the full session and expects numbers to compound meaningfully across long absences. The 24h cap satisfies this. The 80% efficiency discount (`EFFICIENCY = 0.8`, `offline.ts:15`) is slightly annoying for a NGU Vet who expects full rate, but it's disclosed in the modal ("Offline progress runs at 80% efficiency", `OfflineModal.tsx:67`) and is a mild constraint, not a deal-breaker.

**vs. Loss-Averse:** The Background Idler has overlap with loss-averse players who fear missing daily windows. The `darkPatternAudit.ts:33-37` confirms: "No streaks, daily claims, harvest windows, or calendar rewards exist." The fallback "While away" line explicitly says "no daily claim or streak window was missed" (`offline.ts:250`). This actively defuses loss-aversion guilt. Good design for my archetype.

---

## 6. Recommended Next Move

**Priority 1 (blocking for full Stay):** Extend `forwardProjection` to include an 8h and 24h estimate alongside the 30-min window. One additional row: "8h at current rate: +X scrap, +Y power." This requires no new data — it's `after.rates[resource] * 28800s`. Background idlers plan around their next absence, not their next 30 minutes. The 30-min projection is active-player ergonomics.

**Priority 2 (nice-to-have):** The "While away" section caps at 4 rows (`offline.ts:246`). The cap is fine. But when nothing fires, the fallback is a single-line "No new gates" entry. A session without an interesting "While away" event is a session that reinforces the loop is stalled. Adding one more event class — e.g., a refinery milestone ("First time scrap-to-power was fully productive for 8h") — would give a non-zero event rate even in slow sessions.

**Priority 3 (claim ritual):** `Resume` button at `OfflineModal.tsx:70` is functional but inert. No animation, no sound trigger from the modal itself. A brief visual pulse on dismiss (CSS transition, not a new system) would make "claiming" feel like claiming. Idle Slayer's offline screen is the dopamine moment precisely because it has a claim animation. This is the one remaining ritual gap.

---

## 7. Verdict Shift vs 2026-05-26

Prior verdict: **"Bounce — not yet. The skeleton is correct; the cap is the killing blow."** (`docs/research/PLAYTEST_PANEL_2026_05_26/background-idler.md:8`)

**Verdict moved. Prior: Bounce. Current: Stay (conditional).**

Three changes moved me:

1. `offline.ts:14` — `MAX_OFFLINE_MS` raised from `8 * 60 * 60 * 1000` to `24 * 60 * 60 * 1000`. The daily-guilt branch (`cappedMs > 0`) no longer fires for once-per-day players. This was the single change I said would flip the verdict in the prior panel's "What Would Convert Me" section.

2. `offline.ts:215-253` (`deriveWhileAwayUnlocks`) + `OfflineModal.tsx:40-50` — "While away" section now exists and checks route unlocks and ascension readiness. The prior panel said "the modal cannot show what unlocked because the offline sim doesn't collect it." It now collects it.

3. `offline.ts:256-295` (`deriveForwardProjection`) + `OfflineModal.tsx:53-59` — Forward projection now exists. Prior panel said "predictability is zero." It's now partial (30-min window), which is a material improvement even if not the 8h/24h estimate I'd prefer.

What failed to fully move me to clean Stay: the projection window is 30 minutes, not 8h/24h. A Background Idler planning a 16h absence cannot read the modal and know what they'll come back to. That one gap keeps the conditional.

---

*Evidence files: `src/reimagined/sim/offline.ts`, `src/reimagined/components/OfflineModal.tsx`, `src/reimagined/sim/save.ts`, `src/reimagined/sim/engine.ts` (L1-180), `src/reimagined/sim/firstCycleTelemetry.ts`, `src/reimagined/sim/routeBreakpoints.ts`, `src/reimagined/sim/routeConditions.ts` (L1-60), `src/reimagined/sim/darkPatternAudit.ts`. Verdict date: 2026-05-27.*
