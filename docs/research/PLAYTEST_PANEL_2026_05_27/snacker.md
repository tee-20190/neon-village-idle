# Playtest Verdict — Snacker
**What Turns Above (2026-05-27)**
**Build:** 84eac37 ("Implement Phase 1+2 player panel remediation")

---

I am a Snacker. I play idle games 8-12 hours/week across 20-30 daily micro-sessions of 2-5 minutes. I quit games that give me nothing to claim in 3 minutes, bury the next action behind menus, or block me with an unskippable modal on return. I came up on AFK Arena and Egg Inc.

---

## 1. Verdict

**Stay (conditional — same caveats as yesterday, now stronger floor).**

Boot remains sub-500ms, NextActionBar still surfaces a single instruction, and save is bulletproof. The Phase 1+2 remediation adds two meaningful snacker-facing changes: the document title now broadcasts "Route ready" / "Route returned" as ambient pull between sessions (`sessionSignals.ts:62-65`), and the new `StageProgress` strip (`StageProgress.tsx:8-42`) gives a persistent visible delta counter ("X/Y lit") below the NextActionBar. The pre-route dead zone identified yesterday is narrower. The core concern — no claimable reward in a sub-route-duration session — remains unresolved. This is a better conditional stay, not a flip.

---

## 2. Honeymoon (first 5 min)

Boot path unchanged: synchronous localStorage load in `useGame.ts`, `initialState()` lazy init, no async waterfall. Estimate <500ms. TitleOverlay gate on first-ever save still fires before the NextActionBar (`App.tsx:297-303`, `App.tsx:313`); one click to clear, then the action bar is live. Returning players with a save bypass this entirely — `hasSeenTitle: true` persists.

What is new: the `StageProgress` component (`StageProgress.tsx:11`) renders as `<details open>` between the NextActionBar and the Tabs. On a fresh session a snacker sees: title bar resource numbers, NextActionBar one-liner, then "Stage Progress: X/Y lit / Current blocker: [line]." This is a meaningful addition. Instead of "I cranked and nothing happened," the snacker can read the blocker label and confirm progress is accumulating. The `<details open>` default means no click required — it surfaces passively.

The `deriveDocumentTitle` function (`sessionSignals.ts:44-50`) now prepends unread event count as `(N)` and appends "Route ready" or "Route returned" or "Major Expedition ready" or "Idle." This means a snacker with the tab pinned gets a pull signal without opening the game — same mechanic as a mobile push notification, realized via browser title. This is small but correct design.

---

## 3. Day 1 (per-session, accumulated)

The `getNextActionTarget` waterfall in `engine.ts:3177-3376` is unchanged in structure. Single-decision surface, tone-coded ("reward", "urgent", "normal"), CTA fires via one click. Still correct.

New: `deriveExpeditionReadinessSummary` (`playerPanelPhase2.ts:114-170`) computes a readiness percent and a "one more route" preview: if you dispatch the best available route, readiness goes from X% to Y%. This surfaces in the Ascend panel (once unlocked). Snacker implication: mid-cycle visitors who open the Ascend tab see "one more Sump Trace: 34% → 48%" — a concrete progress bar for the session's contribution. This converts "I did nothing" to "I moved the needle 14%." Valuable.

The `deriveLiveRatesSummary` (`playerPanelPhase2.ts:210-241`) surfaces per-second rates plus refinery throughput. Available from Refinery panel. Snackers rarely read rate tables, but the data is there when a player wants to verify "am I growing."

Sub-route-duration dead zone still exists. First route in prototype-compressed mode is 4-10 minutes (`firstCycleTelemetry.ts:9-11`). A 3-minute session before first route return still yields: scrap ticks, StageProgress count may increment if an upgrade lands, no OfflineModal on next boot (sub-10s threshold at `offline.ts:59`). The StageProgress strip partially mitigates this — "2/18 lit → 3/18 lit" is a visible state change. It is not a claim moment. It is progress evidence. For a snacker this is better than nothing but not equivalent to an Egg Inc. delivery arrival.

Click count from boot to meaningful action on a returning session: **1 click** (NextActionBar CTA). Unchanged.

---

## 4. Day 7 / long-arc

Auto-save fires every 5s (`useGame.ts` SAVE_INTERVAL_MS) plus on `visibilitychange` / `beforeunload`. Close at any moment: at most 5s loss. Still the correct answer.

Route-return loop at Day 7+: document title signals "Route returned" between sessions. Snacker opens tab, sees modal, claims numbers, NextActionBar says "Route returned. [payoff line]" with `tone: "reward"`. Re-dispatches automated route. Closes. Session: ~30-45 seconds. This is the mature snacker loop and it works.

The `deriveRouteLaunchNetFlowPreview` function (`playerPanelPhase2.ts:172-208`) gives a net-flow table per route (cost vs. reward per resource). Day 7 snackers who want to optimize route selection in a 2-minute session can open Routes, read the net-flow preview, dispatch the best route, close. No panel-diving required — the data is in the route selection surface.

Automation gates unchanged. First auto-route unlock still requires `coil_ledger` project. No regression.

---

## 5. Cross-archetype conflicts

**Snacker vs. Marathoner:** The StageProgress `<details open>` strip takes vertical real estate between the NextActionBar and Tabs. For snackers this is fine — one glance reads "current blocker." For a Marathoner running a complex mid-cycle analysis, the open strip adds scroll before reaching the tab row. Minor tension; `<details>` collapse is available.

**Snacker vs. Background Idler:** The document-title signals ("Route ready") benefit both. The OfflineModal detail density (bottleneck, forward projection, whileAway unlocks — `OfflineModal.tsx:21-58`) is more than a snacker needs but doesn't block dismissal. One "Resume" button, no required reads. No conflict.

**Snacker vs. NGU Optimizer:** The `deriveLiveRatesSummary` and `deriveExpeditionReadinessSummary` surfaces are optimizer candy that snackers walk past. No problem — these panels are unlocked progressively and don't surface on boot.

---

## 6. Recommended next move

The one surviving gap is the pre-route claim moment (Day 1-3). The StageProgress strip narrows the pain — "3/18 lit" is visible delta. It is not a claim event.

Lowest-cost fix remains the crank milestone: at `state.manual.clicks % 10 === 0` (already tracked, `engine.ts` manual crank handler), emit a log entry tagged `"milestone"` with a small scrap surge. The session loop becomes: open → crank 10 times → milestone toast in Ticker → StageProgress increments → close. Snacker has a claim moment in 90 seconds, before the route loop begins. No new systems, no scope creep.

Secondary: the `StageProgress` current-blocker string should surface on the NextActionBar when the blocker changes — e.g., "Blocker cleared: Scrap proof. Pull the crank." This turns blocker-clear into a snacker reward moment. The data already exists in `deriveStageProgressSurface` (`display.ts:306`); it just needs a condition in `getNextActionTarget`.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (05-26, build ecd0652): **"Conditional Stay. Boot is fast, the NextActionBar is correct in design, and save is bulletproof. But...the game respects short sessions structurally; it does not yet reward them viscerally."**

**Held. Conditional Stay.**

What moved in the right direction:
- `src/reimagined/components/StageProgress.tsx` (new file) — the "X/Y lit + current blocker" strip is the strongest snacker-facing addition. Converts "nothing happened" to "progress evidence." `StageProgress.tsx:11` (`<details open>`) is the load-bearing line — passive exposure, zero clicks.
- `src/reimagined/sim/sessionSignals.ts` (new file) — `deriveDocumentTitle` at `:44` with unread count prefix and status string is a genuine ambient pull mechanic between sessions.
- `src/reimagined/sim/playerPanelPhase2.ts` — `deriveExpeditionReadinessSummary:167` ("readiness 34% → 48%") gives mid-cycle sessions a concrete delta framing.

What failed to move me to full Stay:
- `src/reimagined/sim/firstCycleTelemetry.ts:9-11` — prototype first-route floor still 4 minutes. Sub-route-duration sessions still have no claim moment. The StageProgress strip mitigates but does not resolve this. Until a claimable event exists inside a 3-minute window regardless of route state, the "visceral reward" gap named 05-26 stands.

The build is better. The category is the same. The evidence for full Stay requires either (a) crank milestone claim events or (b) a proof that the StageProgress blocker-clear is surfaced loudly enough to function as a session reward. Neither is present in this build.
