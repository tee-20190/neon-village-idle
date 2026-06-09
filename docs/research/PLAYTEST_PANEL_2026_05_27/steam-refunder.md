# Playtest Verdict — Steam Refunder
# What Turns Above (2026-05-27)

I am the Steam Refunder. I play idle games 4-6 hours a week. I've refunded 40+ games in three years. I'm inside my 2-hour window right now. The question is binary.

---

## 1. Verdict

REFUND.

Same call as yesterday. The Phase 1+2 player panel remediation added real information architecture — expedition readiness derivations, route net-flow previews, live rate summaries — but none of it moves the blocking variable: prototype-compressed pacing means the entire designed first-arc completes in 4-10 minutes, not 60-120. The panels are more legible; the first hour is still not there.

---

## 2. Honeymoon (first 5 min)

Boot path is clean. `App.tsx` renders `TitleOverlay` synchronously on `!state.hasSeenTitle` — no async splash wall, sub-second to "Enter The Works" button. The title screen (`src/reimagined/components/TitleOverlay.tsx:10-35`) has intentional palette, custom fonts via CSS variables (`src/reimagined/style.css:1-23`), a genuine art asset (`gearwell_works_title_1280.webp`), and a single call-to-action. This is not a default-font, pixel-misaligned student project. UI polish passes the visual sniff test.

The hook problem is unchanged. Flavor text at `TitleOverlay.tsx:26-28`: "You are a Fixer in The Works - the bottom tier of a mechanism that has never stopped turning. Scrap, refine, brighten, charge, ascend." Five verbs and a lore sentence. No number going up. No visible depth gradient. The tab system at `Tabs.tsx:17-98` starts with only "The Works" unlocked — one visible tab, one panel, no structural promise of what comes next. The Phase 1+2 work did not touch TitleOverlay or the initial tab state.

First-5-min pass: visual polish holds. Hook still fails.

---

## 3. Day 1 (first session ~60 min)

**What Phase 1+2 actually shipped.** The commit adds `playerPanelPhase2.ts` — three derivation functions surfaced in real panels: `deriveExpeditionReadinessSummary` (unified Expedition readiness percent + "one more route" delta preview), `deriveRouteLaunchNetFlowPreview` (cost/generated/reward net-flow breakdown per route), and `deriveLiveRatesSummary` (per-second rates + refinery throughput). `AscendPanel.tsx:36` imports `deriveExpeditionReadinessSummary` and `hasAuthoredRouteMemoryPrimer`. `StatsPanel.tsx:29` imports `deriveLiveRatesSummary`. Tests at `src/reimagined/sim/playerPanelPhase2.test.ts` confirm the derivations fire correctly.

Also added: `StageProgress.tsx` (`src/reimagined/components/StageProgress.tsx`) — a `<details>` widget showing stage checklist progress (routes lit / projects lit / resets lit, current blocker label). Rendered between NextActionBar and Tabs in `App.tsx:304`. Session signals (`src/reimagined/sim/sessionSignals.ts`) produce document-title updates keyed to route/ascension state — tab title reads "Route ready" or "Major Expedition ready."

**Does this change the first-hour experience?**

The Expedition readiness panel is a meaningful quality-of-life add. Showing "readiness: 38%, one more Sump Salvage Dive gets you to 51%" is legible signal that NGU players will recognize. StageProgress visible on the main shell makes the tier-1 arc scannable from minute one — player can see the full checklist of routes, projects, and resets without hunting menus.

But the pacing is still explicitly prototype-compressed. `src/reimagined/sim/firstCycleTelemetry.ts:3-11` is unchanged:

```
FULL_GAME_FIRST_EXPEDITION_TARGET_MS: { min: 60 * 60_000, max: 120 * 60_000 }
PROTOTYPE_FIRST_EXPEDITION_TARGET_MS: { min: 4 * 60_000, max: 10 * 60_000 }
```

`STEAM_EA_READINESS_SELF_EVALUATION.md` Iteration 21 verification (unchanged in this build): "classifies the current WTA first cycle as prototype-compressed." The first arc still completes in 4-10 minutes. The player who hits the Ascend tab at minute 10 now has a more legible expedition readiness panel when they get there. They still get there at minute 10.

**Minute-30 depth signal.** Post-first-ascension at minute 10, the StageProgress widget shows them how many checklist marks are lit. The `gearwellStateChecklist.ts:42-54` full list — routes, six projects, major expedition, watershed — is scannable. This is a genuine improvement: the player can see there is more. But seeing a checklist of named items is not the same as the experience of unlocking them. If the second cycle compresses to another 10 minutes, minute 30 is third-cycle territory, not second-cycle revelation.

**Balance proof unchanged.** `balanceProof.ts` 24/24 checks still pass. No bugs introduced. Save integrity, error boundary, all carry forward.

**Legibility vs. pacing.** The Phase 1+2 work improves legibility of what's coming — the player can now read the arc before living it. That is valuable for retention past the first session. It does not fix the problem that the first session burns through the arc in 10 minutes. A better-labeled sprint is still a sprint.

---

## 4. Day 7 / Long-Arc

Same as 2026-05-26. `closedBetaReadiness.ts:45-52` — final assets remain `status: external`. Audio hooks exist; no audio. Visual cue burst rendering is architecturally present; final asset files are not. A silent, visually sparse game in 2027's idle market accumulates early-negative reviews that compound algorithmically. StageProgress and expedition readiness panels are dev-facing clarity surfaces; they do not substitute for rendered audio/visual payoff that creates the "something new at minute 30" retention hook.

---

## 5. Cross-Archetype Conflicts You Trigger

The StageProgress widget is a double-edged surface. The NGU player reads "routes 2/6 lit, projects 1/6 lit" and immediately understands scale — that's a keep signal. The casual refund-window player reads "routes 2/6 lit" and immediately calculates: "I'm 33% of the way through. How long will the rest take?" If the answer is another 10-15 minutes, they're done in 30. If the answer is hours, the checklist is promising — but the pacing hasn't been calibrated to make that answer true.

The expedition readiness "one more route" preview in `playerPanelPhase2.ts:143-168` is the right NGU-audience surface. It's too advanced for the casual first-hour player who doesn't yet know what Charge, Height, and Insight mean in relation to each other. The panel adds information density without an onboarding ramp — this is fine for the NGU depth audience but risks reading as numeric noise to the player who hasn't internalized the resource grammar yet.

---

## 6. Recommended Next Move (Single Highest-Leverage Slice)

**Ship the 60-120 minute first-cycle pacing.**

Not a new surface. Not more panels. Not more legibility. The sim architecture is proven, the objective band is in place, the tab unlock sequence is correctly graduated, the StageProgress checklist is now visible, the expedition readiness panel is now legible. Every structural piece needed for a retained first session is present. The missing piece is calibration: the first arc needs to take 60-120 minutes, not 4-10.

Until that pacing slice ships and is classified `"full-game-target"` by `firstCycleTelemetry.ts`, no amount of panel work changes the refund-window verdict. The player leaves before the depth becomes visible.

---

## 7. Verdict Shift vs 2026-05-26

Prior verdict line (`docs/research/PLAYTEST_PANEL_2026_05_26/steam-refunder.md:11`):

> REFUND. Not because the game is bad. Because it is not yet a game a stranger can pick up and evaluate.

**Held. REFUND.**

The Phase 1+2 deliverable — `playerPanelPhase2.ts`, `StageProgress.tsx`, `sessionSignals.ts` — addressed player-panel information architecture, not pacing. The specific conversion condition I named yesterday (`docs/research/PLAYTEST_PANEL_2026_05_26/steam-refunder.md:116`): "A single change flips my verdict: ship the 60-120 minute first-cycle pacing." That condition is not met. `firstCycleTelemetry.ts:3-11` is byte-for-byte identical to yesterday's read. `STEAM_EA_READINESS_SELF_EVALUATION.md` Iteration 21 verification line still reads "prototype-compressed." No file:line change in this build addresses that variable.

What moved: StageProgress now makes the tier-1 checklist scannable from the main shell. That is a real improvement to first-hour depth signal and would shift a marginal "Stay (conditional)" verdict toward "Stay." It does not shift a REFUND verdict, because the refund-window player hits the refund button before they have time to appreciate a checklist of systems they haven't experienced. They need the experience first. That experience takes 4-10 minutes when it needs to take 60-120.

The file:line that would move me: `src/reimagined/sim/firstCycleTelemetry.ts:99-104` — when `inPrototypeWindow` is false and the pacing reconciliation reads `"full-game-target"` instead of `"prototype-compressed"`, I keep the game.

---

## Evidence Table

| Question | Answer |
|---|---|
| Boot to playable | Sub-second (synchronous React init; TitleOverlay renders immediately) |
| First 5 min hook | Weak — lore verb list unchanged; one tab visible at game-start |
| UI polish | Passes — intentional palette/type via `style.css:1-23`; no default fonts or pixel gaps |
| First 30 min depth | Architecture is there + now more legible (StageProgress, expedition readiness); pacing still compresses arc to 10 min |
| First 60 min justification | No — prototype-compressed first cycle; final assets absent |
| Bugs in first hour | None visible; balance proof 24/24 passes |
| Dev confidence to ship | Explicit self-assessment: three external blockers remain in `closedBetaReadiness.ts` |
| Phase 1+2 improvement | Real: expedition readiness, route net-flow, StageProgress checklist, session title signals |
| Phase 1+2 changes refund verdict | No — conversion condition (60-120 min pacing) unmet |
