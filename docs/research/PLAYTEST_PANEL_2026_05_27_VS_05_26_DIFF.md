# What Turns Above — 28-Archetype Playtest Verdict-Shift Diff
**Comparing:** 2026-05-26 panel (build pre-`ecd0652`) vs 2026-05-27 panel (build `84eac37`, Phase 1+2 player-panel remediation)
**Sources:** `docs/research/PLAYTEST_PANEL_2026_05_26/SYNTHESIS.md`, all 28 reports in `docs/research/PLAYTEST_PANEL_2026_05_27/`, `docs/research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md`.

---

## 1. Top-line summary

- **Moved positively (+):** 8 archetypes
- **Held (=):** 20 archetypes
- **Moved negatively (-):** 0 archetypes

Per axis:

| Axis | + | = | - |
|---|---|---|---|
| T1 (commercial/genre) | 3 (active-clicker, background-idler, tab-hoarder) | 2 (marathoner, snacker) | 0 |
| T2 (commercial proxies) | 0 | 4 (incremental-vet, itch-browser, steam-refunder, streamer) | 0 |
| T3 (depth/optimizer) | 3 (cookie-classicist, ngu-vet, realm-grinder-brancher) | 2 (ad-synergism-rigor, melvor-grinder) | 0 |
| T4 (math/long-arc) | 2 (spreadsheeter, vibes-player) | 2 (speedrunner, theorycrafter) | 0 |
| T5 (atmospheric/lore) | 2 (cozy-lover, visual-collector) | 3 (cottage-idler*, cyberpunk-lifer, lore-digger) | 0 |
| T6 (safety/guidance) | 1 (tutorial-skipper) | 3 (hand-holder, loss-averse, permadeath-curious) | 0 |
| T7 (accessibility) | 0 | 1 (colorblind-audit, internal hierarchy shift positive but verdict band held) | 0 |

(*) cottage-idler held the **word** Stay but explicitly dropped the prior amber-flag qualifier — qualitative improvement inside the same verdict band.

Pattern: every shift is upward. The Phase 1+2 deliverables hit highest-leverage on T1 commercial bouncers (audio + cap + title-state) and T3 optimizer surfaces (net-flow preview + readiness percent), and did approximately nothing for T5 atmospherics, T6 challenge-mode requests, or T4 speedrun timing.

---

## 2. Verdict-shift table

| Archetype | 05-26 verdict | 05-27 verdict | Move | Attribution (Phase 1+2 deliverable + file:line) |
|---|---|---|---|---|
| active-clicker | Bounce — with narrow path to Stay (`PLAYTEST_PANEL_2026_05_26/active-clicker.md`) | Stay (conditional) | **+** | `manual_crank` cue wired in `audioHooks.ts:7` + `audioPlayback.ts:17-19` (procedural square+triangle bridge); streak feedback context now reinforces tap. |
| background-idler | Bounce — cap is the killing blow | Stay (conditional) | **+** | 24h offline cap (`offline.ts:14`); `deriveWhileAwayUnlocks` (`offline.ts:215-253`); `deriveForwardProjection` (`offline.ts:256-295`); `OfflineModal.tsx:40-59`. |
| marathoner | Stay (conditional) | Stay (conditional) | **=** | `playerPanelPhase2.ts:114-170` readiness delta + net-flow preview improved transparency; content ceiling (6 routes, 4 automation rows, 5 conditions) unchanged. |
| snacker | Stay (conditional) | Stay (conditional) | **=** | `sessionSignals.ts:44` document-title pull + `StageProgress.tsx:11` `<details open>` strip narrow the pain; sub-route claim moment still missing (`firstCycleTelemetry.ts:9-11`). |
| tab-hoarder | Bounce — with clear path to Stay | Stay (conditional) | **+** | Dynamic `document.title` via `App.tsx:113` + `sessionSignals.ts:44`; Ticker unread badge (`Ticker.tsx:24-26`). Both prior-named fatal gaps closed. |
| incremental-vet | Stay (caveats) | Stay (conditional) | **=** | Same verdict word, marginally more confident on `playerPanelPhase2.ts:114-170` one-more-route projection; pacing still prototype-compressed (`firstCycleTelemetry.ts:9-11`). |
| itch-browser | Stay (one caveat) | Stay (conditional) | **=** | `sessionSignals.ts:52-66` document-title diegetic pull; operator-identity Works-voice gap unchanged (`operatorIdentity.ts:11-47`). |
| steam-refunder | REFUND | REFUND | **=** | Conversion condition (60-120 min first-cycle pacing) unmet — `firstCycleTelemetry.ts:3-11` byte-identical. Phase 1+2 added legibility (StageProgress, readiness %), not pacing. |
| streamer | Bounce (~25 min) | Bounce (~25 min) | **=** | Ceremony still text-modal (`AscendPanel.tsx:496-578`); audio assets still procedural placeholders (`audioHooks.ts:23-45`); no `ascending` stage phase. |
| ad-synergism-rigor | Stay (cautious) | Stay (conditional) | **=** | `playerPanelPhase2.ts:172-208` net-flow table partially addressed multiplier decomposition at route level; fixer-yield stack (`engine.ts:412-495`) still not decomposed in UI; conditions still gated `ascension.count >= 1`. |
| cookie-classicist | Bounce — with clear path to Stay | Conditional Stay | **+** | `AscendPanel.tsx:164` unified readiness % from `playerPanelPhase2.ts` resolves Fix 2. costGrowth (2.6/2.8/3.0) untouched in `content.ts:137,147` — Fix 1 + Fix 3 still gating full Stay. |
| melvor-grinder | Bounce — not yet | Bounce | **=** | `advanceWorksLedgerRouteReturn` (`worksLedger.ts:315-329`) still only advances sump family. `progressionMuseum.ts` still 5 exhibits. Phase 1+2 added stats dashboards, not completion surfaces. |
| ngu-vet | Bounce — one design decision away | Stay (conditional) | **+** | `playerPanelPhase2.ts:172` route net-flow + `:114` readiness delta proved dev is building toward optimization gradient; `automationTier` perk still "no current runtime effect" (`AscendPanel.tsx:755`). |
| realm-grinder-brancher | Bounce | Stay (with reservations) | **+** | `playerPanelPhase2.ts:58-72` `oneMoreRoute` projection signals dev is instrumenting the fork-point seam. Conditions still all-completable (`routeConditions.ts:208`). |
| speedrunner | Bounce | Bounce | **=** | Phase 1+2 added zero timing surface. `firstAscensionAtMs` still in telemetry only (`firstCycleTelemetry.ts:52-62`), not persisted in `save.ts`. Equipment RNG still uses `Math.random()` (`engine.ts:2083`). |
| spreadsheeter | Stay (conditional) | Stay (clean) | **+** | "Live Rates" section (`StatsPanel.tsx:101-148`) renders raw `perSec` numerics + route net-flow table from `playerPanelPhase2.ts`. `display.ts:274-304` `deriveStatsLiveDiffRows` provides scrape-friendly row IDs. Conditional dropped. |
| theorycrafter | Stay (depth flag) | Stay (flag) | **=** | `playerPanelPhase2.ts` floor for theorycraft improved; condition count (5) and automation rule count (2 in `workbenchContent.ts:305-324`) unchanged. |
| vibes-player | Stay (serious asterisk — silent game) | Stay | **+** | `audioPlayback.ts` ships four procedural Web Audio cues (170 Hz crank, 220→520 Hz route return ascent, etc.). Asterisk collapsed; Ticker animation still flat (concern #2 unchanged). |
| cottage-idler | Stay (amber flag) | Stay (no qualifier) | **+** | `offline.ts:14` raised to 24h removes the structural anxiety surface. Inventory pressure copy still amber-watch (`inventoryPressure.ts:97-106`). |
| cozy-lover | Bounce | Stay (conditional) | **+** | No new cozy content shipped. Movement is from increased *legibility* of ceremony infrastructure (`diagnostics.ts:1108-1110` fallback string "Turn N is remembered" felt one edit away from character voice); zero authored first-clear strings; audio still procedural placeholder. |
| cyberpunk-lifer | Stay (reservation) | Stay (reservation) | **=** | Refinery labels (`content.ts:246,254`) unchanged. Operator identity still stat-bag (`operatorIdentity.ts:11-47`). Audio still hook-only. `display.ts:50-83` route-family color tokens added — quiet atmospheric upside. |
| lore-digger | Bounce | Bounce | **=** | Named Fixers added in `engine.ts:2139` (Tib, Renn, Mira, Osk, Jule, Pell, Sora, Klin, Voss, Yara) but as cosmetic labels with zero accompanying fiction. Sister-chain canon (locked 2026-05-08 per `MEMORY.md`) still has zero textual presence. |
| visual-collector | Bounce | Stay (conditional) | **+** | No new collection surface; the move is one notch from `playerPanelPhase2.ts` + `display.ts` signaling dev trajectory toward player-facing feedback. `progressionMuseum.ts` still 5 exhibits; `inventoryPressure.ts:65` Collection Archive note unchanged. |
| hand-holder | Stay (reservations) | Stay (conditional) | **=** | `playerPanelPhase2.ts:114-201` readiness rows + `oneMoreRoute` + Route Memory primer warning are real wins. **Hand-holder's claim that `gearwellStateChecklist` still has no rendering component is incorrect on this build** — see §4. Wait-state objective still soft (`engine.ts:3229-3237`). |
| loss-averse | Stay (one concern) | Stay (confident) | **=** | New `route_net_flow_visibility` + `irreversible_state_warning` + `future_salvage_safety` audit rows (`darkPatternAudit.ts:73-97`). Mid-run countdown still not audited for net flow. Same verdict word, higher confidence. |
| permadeath-curious | Bounce | Bounce | **=** | Zero ironman flag in `save.ts`/`engine.ts`/`types.ts`. No `failCondition` in `routeConditions.ts`. `buildSaveExportBundle` (`save.ts:83`) still freely reimportable. Phase 1+2 deliberately did not address this archetype. |
| tutorial-skipper | Stay (one concern) | Stay (high confidence) | **+** | `Tabs.tsx:175-179` — `hideWhenLocked` removed everywhere. All 10 tabs visible from boot, locked tabs render `disabled` with `unlockReason` tooltip. Stats always visible (`Tabs.tsx:91-96`). Three concerns → one. |
| colorblind-audit | Stay (reservations) | Stay (conditional/reservations) | **=** | Ticker text tags (`Ticker.tsx:28`) + rarity badges (`LoadoutPanel.tsx:81-83,182-184`) — 2 of 3 prior fixes shipped. Requirement-check text hierarchy still subordinate (`AscendPanel.tsx:733-743`). |

---

## 3. Phase 1+2 attribution map

Which deliverables actually moved verdicts (cited by archetype):

- **Procedural Web Audio (`audioPlayback.ts` + `audioHooks.ts`)** — credited by: **active-clicker** (cue wired, asset still procedural), **vibes-player** (the change that collapsed the asterisk and converted Stay-with-asterisk → Stay). Acknowledged-but-not-moved by: cyberpunk-lifer, cozy-lover, streamer (procedural is the wrong shape for their archetypes).
- **Manual crank feel pass + 10-pull milestone** — *partial credit only*. active-clicker still notes "tap surface stops expanding after roughly minute 8" and snacker still calls out missing pre-route claim moment; the 10-pull milestone is **not visibly cited as shipped** in any 05-27 report. Verify: no archetype quotes a code path implementing the milestone. See §4.
- **NextAction direct-action path** — no archetype credited this as moving their verdict. active-clicker still calls NextActionBar "a 22-line nav wrapper" with "nav-only behavior." See §4.
- **Dynamic `document.title` (`sessionSignals.ts`)** — credited by: **tab-hoarder** (the single fatal gap closed, Bounce → Stay), **snacker** (ambient pull between sessions), **itch-browser** (diegetic browser-tab status), **marathoner** (low-friction attention recovery), **incremental-vet** (genre-standard re-engagement cue), **theorycrafter** (micro-optimization discourse fuel).
- **Persistent unread events + ticker text tags** — credited by: **tab-hoarder** (Ticker unread badge closes the since-you-looked gap), **colorblind-audit** (ticker tags close Failure 2). Ticker animation/entry-flash still flagged by vibes-player.
- **Route-return persistence (no more 10s auto-dismiss)** — *not cited as moved* by any archetype. tab-hoarder's 05-27 report still flags "route return notice is still ephemeral... `App.tsx:157-165` — the `routeReturnNoticeOpen` dismisses once seen or timed out and will not resurface for the same return key." See §4.
- **Requirement checkmarks + rarity text badges** — credited by: **colorblind-audit** (rarity badge fully closed; requirement check partial — text hierarchy still subordinate at `AscendPanel.tsx:733-743`).
- **Stage Progress (`StageProgress.tsx` rendering `gearwellStateChecklist`)** — credited by: **snacker** (`<details open>` strip narrows pre-route pain), **tab-hoarder** (currentBlocker field gives glance-back orientation), **steam-refunder** (checklist makes tier-1 scannable but doesn't fix pacing), **tutorial-skipper** (correctly notes diorama marks have `<title>` tooltips). **Hand-holder did not credit it — their report says "no `.tsx` component renders the data." This is incorrect.** See §4.
- **Locked-dim tabs + Stats visible from start (`Tabs.tsx`)** — credited by: **tutorial-skipper** (primary verdict move, 3 concerns → 1). Also acknowledged by hand-holder (locked tabs render reason inline).
- **Unified Expedition readiness percent (`playerPanelPhase2.ts`)** — credited by: **cookie-classicist** (resolves Fix 2 → Conditional Stay), **ngu-vet** (proves optimization gradient), **realm-grinder-brancher** (instruments the fork seam), **ad-synergism-rigor** (route-level decomposition partially addressed), **marathoner** (the "one more run" framing), **streamer** (readable progress bar at 720p), **incremental-vet** (one-more-route as forward preview is novel), **theorycrafter** (Cogs/Turns delta enables ascension-timing debates), **hand-holder** (numeric readiness rows + per-resource missing lines).
- **Route launch net-flow preview (RoutePanel via `playerPanelPhase2.ts:172-208`)** — credited by: **loss-averse** (resolves prior Concern #1 mid-run-scrap-tick alarm), **ngu-vet** (spreadsheet-builder bait), **spreadsheeter** (closes the Live Rates gap), **marathoner** (cost-modeling per route), **theorycrafter** (forum-thread fuel), **melvor-grinder** (welcomed but secondary to completion surface), **ad-synergism-rigor** (the AD-style decomposition at route level).
- **Route Memory warning in Ascend (`AscendPanel.tsx:519-527`)** — credited by: **loss-averse** (resolves prior Concern #2 ascend-without-Route-Memory loss), **hand-holder** (warning placement before irreversible action is correct), **streamer** (good UX, invisible to viewers).
- **Dark-pattern audit loss-aversion rows (`darkPatternAudit.ts:73-97`)** — credited by: **loss-averse** (3 new rows directly address 3 prior concerns; row count 5 → 8). **marathoner** notes the `route_net_flow_visibility` row as confirmation. Background-idler notes the `no_daily_pressure` row stayed pass.
- **24-hour offline + while-away unlocks + projection (`offline.ts`, `OfflineModal`)** — credited by: **background-idler** (the cap fix is the conversion the prior panel named; Bounce → Stay), **cottage-idler** (24h cap removes the amber-flag structural anxiety surface; matches one human day), **tab-hoarder** (acknowledged for multi-session players when tab is closed/reopened), **snacker** (no blocking, but detail density acknowledged).
- **Live Rates in Stats (`StatsPanel.tsx:101-148` + `display.ts`)** — credited by: **spreadsheeter** (closes the prior conditional; raw `perSec` numerics + scrape-friendly row IDs), **ad-synergism-rigor** (five-column net-flow table is AD-standard decomposition at route level), **melvor-grinder** (welcomed but does not address mastery gap), **ngu-vet** (Synergism-level transparency).

---

## 4. Phase 1+2 deliverables nobody (or wrongly) credited

The most actionable section: each entry is a delivery gap, a wiring miss, or a panel-report consistency failure.

### Delivery gaps (deliverable claimed in plan; not visible in panel reports)

1. **Manual crank 10-pull milestone.** Promised in `PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md:103` ("Manual crank feel pass: first-pulls grace or rhythm coaching, stronger visible reward, and a 10-pull snack milestone"). Snacker's 05-27 §6 still recommends it as a future fix: "at `state.manual.clicks % 10 === 0`... emit a log entry tagged `milestone`." No archetype quotes a shipped implementation. Active-clicker calls out streak feedback context but no milestone event. Verification status: **likely not shipped to a player-visible surface**; possibly exists in engine.ts streak tracking but not surfaced as a discrete claim moment. Action: read `src/reimagined/sim/engine.ts` manual-crank handler and `WorksPanel.tsx` to confirm whether a 10-pull snack milestone fires as a visible ticker/log/UI event. If not shipped, this is the missing snacker-conversion piece.

2. **NextAction direct-action path.** Promised in `PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md:104` ("NextAction direct-action path for unambiguous actions such as crank and recommended affordable route when the player is already on the correct panel"). Active-clicker 05-27 §7 says NextActionBar "remains a 22-line nav wrapper" and is still "a nav button, not a tap surface." No archetype confirms the direct-action path landed. Verification: read `NextActionBar.tsx` to check whether it can execute crank/route-dispatch directly when on the right panel. **High risk this did not ship as specified.**

3. **Route-return notice persistence (no 10s auto-dismiss).** Promised in `PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md:106` ("Route-return notice persistence or recall, not only a 10-second vanish"). Tab-hoarder 05-27 §4 explicitly notes: "Route return notice is still ephemeral... dismisses once seen or timed out and will not resurface for the same return key." Streamer §3 says route-return stamp is unchanged from 2026-05-26. Verification: read `App.tsx:71-84` (prior 10s dismiss path) and `App.tsx:157-165` (new dismiss logic). **Either not shipped or did not resolve the prior `RouteReturnNotice` 10s auto-dismiss complaint.**

### Wrongly attributed gap (panel report is incorrect)

4. **Hand-holder's claim that `gearwellStateChecklist` has no rendering component is wrong.** Hand-holder 05-27 §3 says: *"`gearwellStateChecklist.ts:42` computes `GearwellStageMark[]` with `dark/ready/active/lit` statuses and `source` text... No component in `src/reimagined/components/` renders this data. Grepping for `gearwellStateChecklist` in `.tsx` files returns zero hits."* This is incorrect on build `84eac37`. Verification:
    - `src/reimagined/components/StageProgress.tsx:1` imports `deriveStageProgressSurface` from `../display`.
    - `src/reimagined/components/StageProgress.tsx:9` calls `deriveStageProgressSurface(state)` and renders `progress.completeCount`/`totalCount`/`currentBlocker`/`sections`/`marks` in a `<details open>` block.
    - `src/reimagined/display.ts:306-330` `deriveStageProgressSurface` calls `gearwellStateChecklist(state)` and projects it into the UI surface, including `currentBlocker` from the first non-`lit` mark.
    - `src/reimagined/App.tsx:31,304` imports and renders `<StageProgress state={state} />` between NextActionBar and Tabs.
    - Snacker, tab-hoarder, tutorial-skipper, steam-refunder all independently confirm StageProgress's existence in their 05-27 reports.

    The grep hand-holder ran (for `gearwellStateChecklist` directly in `.tsx` files) misses the indirection through `display.ts`. The checklist IS rendered. Hand-holder's verdict still held at Stay (conditional) because they continue to flag wait-state objective ambiguity (`engine.ts:3229-3237`) as the other open gap, which is real — but the §3 "checklist invisible" claim is fact-incorrect and should not block the Stay-Stay-conditional shift.

### Deliverables that landed with no archetype crediting them (acknowledgment gaps, not delivery gaps)

5. **Ticker event text tags** — colorblind-audit credited; no other archetype explicitly called the text-tag classification a verdict mover beyond tab-hoarder's broader unread-badge attribution.
6. **Document-title unread prefix `(N)`** — tab-hoarder credited; otherwise treated as part of the broader title-state shift.

---

## 5. What still blocks each held-verdict archetype

Held = same verdict word as 05-26 (either + within-band shift or true =). The 14 archetypes whose verdicts genuinely held (excluding the 6 within-band positive shifts) name these blockers:

- **marathoner (= Stay conditional)** — content density. `content.ts:416` ROUTE_ORDER still 6 routes; `automationComposer.ts:16-104` still 4 rows; `routeConditions.ts:65-158` still 5 Conditions. Hour 3-6 ceiling unchanged.
- **snacker (= Stay conditional)** — sub-route-duration claim moment. `firstCycleTelemetry.ts:9-11` still 4-10 min first-route floor. 10-pull milestone not visibly shipped (see §4).
- **incremental-vet (= Stay caveats)** — pacing not validated. `firstCycleTelemetry.ts:3-11` byte-identical; full-game-mode harness parameter still not exposed.
- **itch-browser (= Stay caveat)** — operator-identity voice. `operatorIdentity.ts:11-47` still four read-only stat rows; refinery labels `Scrap -> Power` (`content.ts:246,254`) unchanged.
- **steam-refunder (= REFUND)** — `firstCycleTelemetry.ts:3-11` prototype-compressed window unchanged. Conversion condition explicit and unmet. See §6.
- **streamer (= Bounce ~25 min)** — `AscendPanel.tsx:496-578` ceremony still text-modal; `audioHooks.ts:23-45` still procedural placeholders; no `ascending` phase in `Stage.tsx` `StageVisualPhase` union.
- **ad-synergism-rigor (= Stay cautious)** — `engine.ts:412-495` fixer-yield scrapMult stack still not decomposed in UI; `trust.ts:54-82` still prose summaries. `routeConditions.ts:73-77` still gates all conditions behind `ascension.count >= 1`.
- **melvor-grinder (= Bounce)** — `worksLedger.ts:315-329` `advanceWorksLedgerRouteReturn` still only ticks sump family. Gear, riser, crown mastery slots have no advancement logic. `progressionMuseum.ts:19-76` still 5 exhibits; no aggregate counter rendered.
- **speedrunner (= Bounce)** — `save.ts:274-281` still no `bestCycleMs` field. `firstAscensionAtMs` from `firstCycleTelemetry.ts:52-62` not persisted. `engine.ts:2083` equipment ID still uses `Math.random()` not seeded RNG.
- **theorycrafter (= Stay flag)** — `workbenchContent.ts:305-324` still 2 automation rules. `routeConditions.ts:161-167` still 5 conditions across 4 families with only Riser holding two competing conditions.
- **cyberpunk-lifer (= Stay reservation)** — refinery labels (`content.ts:246,254`), `audioHooks.ts:23-45` no shipped assets, `operatorIdentity.ts:11-47` stat-bag. All three are unchanged surfaces.
- **lore-digger (= Bounce)** — named Fixers exist (`engine.ts:2139`) but as cosmetic labels with zero per-character fiction. Zero codex/lore-log surface. Sister-chain canon still absent across all `content.ts`/`operatorIdentity.ts`/`worksLedger.ts`/route descriptions.
- **hand-holder (= Stay conditional)** — wait-state objective ambiguity `engine.ts:3229-3237` (priority: "wait" with vague "use the wait on refinery, jobs, and loadouts"). The other prior blocker (checklist rendering) is incorrectly flagged — see §4.
- **loss-averse (= Stay confident)** — mid-run countdown screen not yet audited for net flow visibility (only pre-launch confirmation). `engine.ts:2912-2919` Route Memory ascend conditional unchanged in behavior (mitigation is the new warning).
- **permadeath-curious (= Bounce)** — no `mode: "ironman"` field in `types.ts`. No `failCondition` in `routeConditions.ts` schema. `save.ts:83` `buildSaveExportBundle` still freely reimportable.
- **colorblind-audit (= Stay reservations)** — `AscendPanel.tsx:733-743` requirement-check still has text in subordinate `<small>` rather than at primary label weight.
- **cottage-idler (= Stay, qualifier dropped)** — inventory-pressure copy (`inventoryPressure.ts:97-106`) still amber-watch; Quiet Mode toggle not yet surfaced in tutorial flow.

---

## 6. steam-refunder REFUND conversion gate

Verbatim 05-26 conversion condition (`docs/research/PLAYTEST_PANEL_2026_05_26/steam-refunder.md:116`):

> *"A single change flips my verdict: ship the 60-120 minute first-cycle pacing. The architecture is solid. The sim is correct. The tab unlock progression is graduated correctly... The engineering is not the problem. The problem is that the first arc — the one the player uses to decide whether to refund — completes in 4-10 minutes, not 60-120."*

05-27 status: **Unmet.** Quoting the 05-27 report directly (`PLAYTEST_PANEL_2026_05_27/steam-refunder.md:85`): *"`firstCycleTelemetry.ts:3-11` is byte-for-byte identical to yesterday's read. `STEAM_EA_READINESS_SELF_EVALUATION.md` Iteration 21 verification line still reads 'prototype-compressed.' No file:line change in this build addresses that variable."*

Minimum slice that flips the verdict: a balance-tuning slice that re-parameterizes the first-cycle pacing math (route timer scaling, upgrade cost slopes, project unlock thresholds, ascension threshold values) until `npm.cmd run first-cycle:proof` reports `inPrototypeWindow: false` and the pacing reconciliation field reads `"full-game-target"` rather than `"prototype-compressed"` for all three profiles (idle / moderate / spam). The target gate is `src/reimagined/sim/firstCycleTelemetry.ts:99-104`. No new content, no new surfaces — calibration of existing knobs against the existing harness. Note that this slice must also revalidate the marathoner content ceiling (now hit at ~hour 6) does not collapse the post-first-cycle arc to a similar dead stretch; the calibration target is "first Major Expedition in 60-120 min," not "stretch everything proportionally."

---

## 7. Recommended next slice priorities

Ranked by (a) held-verdicts addressed, (b) movement on steam-refunder, (c) Phase 1+2 delivery-gap closure.

### Priority 1 — First-cycle pacing calibration slice
**Addresses:** steam-refunder (the only path off REFUND), incremental-vet ("not yet a Day 1 buy" pacing concern), cookie-classicist Fix 1 (costGrowth 2.6/2.8/3.0 dead-stretch), marathoner (validates that post-first-cycle ceiling is reached at proper pacing rather than 6 hours), ad-synergism-rigor (gives challenge-mode reveal more session room), cozy-lover (more session minutes per cycle = more attachment chance), and **closes the remaining Phase 1+2 implicit blocker that the contract plan named** (`...:90-93` — "First Major Expedition pacing is no longer prototype-compressed"). Single highest-leverage slice in the entire diff. The architecture work to get here is already done; this is balance calibration against `firstCycleTelemetry.ts:99-104`.

### Priority 2 — Phase 1+2 delivery-gap closure slice (NextAction direct-action + 10-pull milestone + route-return persistence)
**Addresses:** snacker (10-pull milestone is their named conversion piece), active-clicker (direct-action crank affordance + reinforces audio cue work already shipped), tab-hoarder (closes the route-return notice 10s vanish prior tab-hoarder concern that the Phase 1+2 commit was supposed to fix), hand-holder (direct-action wait-state replacement). Importantly: this is *finishing the Phase 1 patch the plan named, not a new phase*. The plan asked for these three deliverables; the reports cannot find them. The skeptic posture is to verify in source whether they shipped to a player-visible surface or only as helpers, then either ship the wiring or surface the missing implementation as a real gap.

### Priority 3 — Dead mastery lane + content density quick-win slice (gear/riser/crown mastery advancement + 4-6 new locked-but-visible tier-3+ routes + 1 automation rule expansion)
**Addresses:** melvor-grinder (the named Bounce blocker `worksLedger.ts:315-329` extension to all four families), marathoner (4-6 new routes is exactly the marathoner's named conversion piece, the candidate route map from `WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §4 is content-only work), theorycrafter (one extra competing Condition per family is the named flag-lift piece; an extra automation rule is the named depth flag), ngu-vet (a minimal IF/THEN automation row converts the `automationTier` perk from dead-slot to meaningful), realm-grinder-brancher (Route Memory primer with genuine exclusivity gating which Conditions unlock — uses content infrastructure already present). Largest count of held-verdict archetypes addressed by a single content slice; per AGENTS.md these are all data work, not architecture work.

### Slices to defer

- **T5 atmospherics (Operator identity Works-voice, cozy-lover first-clear strings, refinery label rewrites)** — small effort each but mostly text passes; cyberpunk-lifer, cozy-lover, itch-browser, lore-digger all gate on these. Bundle as a "voice pass" slice after Priority 1 ships.
- **Speedrunner / permadeath-curious lanes** — each is a save-schema bump + new mode flag. Per `CLAUDE.md` hard rules, schema changes need explicit slice specs. These are intentionally deferred per `PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md:78` ("Permadeath, no-auto, and fail-state requests become optional challenge categories later, never default pressure"). Defer to Phase 5.
- **Streamer ascension Stage phase** — real visual work; defer to a polish slice after content density lands. Streamer also benefits from real audio assets — bundle with the audio-asset replacement slice (which itself waits on Lyria / asset pipeline per `MEMORY.md` reference_lyria_music_resource).
- **Visual-collector Collection Archive** — `inventoryPressure.ts:65` explicitly defers this ("future salvage should feed a Collection Archive before deleting anything"). Defer to a dedicated Collection slice after content density.

---

*Filed 2026-05-27 against build `84eac37` (Phase 1+2 player panel remediation), comparing to 2026-05-26 panel reads of build pre-`ecd0652`. Source files verified in this analysis: `src/reimagined/audioPlayback.ts`, `src/reimagined/components/StageProgress.tsx`, `src/reimagined/display.ts`, `src/reimagined/sim/playerPanelPhase2.ts`, `src/reimagined/sim/sessionSignals.ts`, `src/reimagined/sim/offline.ts`, `src/reimagined/App.tsx`, `src/reimagined/components/StatsPanel.tsx`. All 28 reports in `docs/research/PLAYTEST_PANEL_2026_05_27/` read in full. Word count ~3050.*
