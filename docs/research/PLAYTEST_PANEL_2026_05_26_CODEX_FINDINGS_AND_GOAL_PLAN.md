# Playtest Panel 2026-05-26 - Codex Findings And Goal Plan

Status: official player-evidence triage created 2026-05-26.

Source folder: `docs/research/PLAYTEST_PANEL_2026_05_26/`.

Build under review: post `ecd0652`, with the expanded full-map roadmap and Watershed Echo proof present in the local tree.

## Source Set Read

All 28 archetype reports were read, plus the panel `SYNTHESIS.md`: `active-clicker`, `background-idler`, `marathoner`, `snacker`, `tab-hoarder`, `incremental-vet`, `itch-browser`, `steam-refunder`, `streamer`, `ad-synergism-rigor`, `cookie-classicist`, `melvor-grinder`, `ngu-vet`, `realm-grinder-brancher`, `speedrunner`, `spreadsheeter`, `theorycrafter`, `vibes-player`, `cottage-idler`, `cozy-lover`, `cyberpunk-lifer`, `lore-digger`, `visual-collector`, `hand-holder`, `loss-averse`, `permadeath-curious`, `tutorial-skipper`, and `colorblind-audit`.

## Bottom Line

The panel does not say "add random content." It says the current game has a strong architecture and a real identity, but it is not ready for a stranger-facing EA or refund-window test until the first-cycle experience is rebuilt around proof, sound, visible payoff, and persistent orientation.

Do not launch or call the live-link gate passed until these are true:

1. First Major Expedition pacing is no longer prototype-compressed, and `first-cycle:proof` plus browser play shows a deliberate first-cycle arc.
2. The game is not silent: manual crank, route return, project completion, and Major Expedition have working sound under the existing sound setting.
3. First-session feedback has a claim moment before route completion, clearer crank feedback, and a stronger route-return / ascension payoff.
4. Background-tab, short-session, and hand-holder signals persist: dynamic document title, unread event count, Stage Progress checklist, route-return persistence.
5. The Steam-facing proof is on a deployed public URL, not only localhost.

## Verified Load-Bearing Repo Gaps

Targeted source checks confirmed the key claims driving the plan:

- `src/reimagined/sim/firstCycleTelemetry.ts` still defines full-game first expedition as 60-120 minutes and prototype-compressed as 4-10 minutes.
- `src/reimagined/sim/audioHooks.ts` still has only `route_return`, `project_complete`, and `major_expedition`; all are hook-only, and no manual crank cue exists.
- `src/reimagined/App.tsx` sets `document.title = "What Turns Above"` once and auto-dismisses route return notice after `10_000` ms.
- `src/reimagined/components/Tabs.tsx` hides most locked tabs, including Stats.
- Phase 2 raises `src/reimagined/sim/offline.ts` offline settlement to a
  24-hour comfort cap, with while-away unlocks and forward projection surfaced
  in the return modal.
- `src/reimagined/sim/worksLedger.ts` defines mastery slots for sump/gear/riser/crown but only advances sump mastery.
- `src/reimagined/sim/progressionMuseum.ts` has 5 exhibits.
- `src/reimagined/sim/content.ts` still has 6 routes, 2 refinery recipes, 6 projects, and the automation-tier perk still says it has no runtime scripting effect.

## Persona Disposition Matrix

| Persona | Verdict Signal | Must Address |
|---|---|---|
| active-clicker | Bounce | Add manual crank sound, early crank grace or clearer rhythm reward, and make the primary CTA execute obvious actions when already on target. |
| background-idler | Bounce | Raise or reframe the offline cap, surface away-unlocks, and add forward projection so daily cadence does not feel punished. |
| marathoner | Conditional stay | Expand route/content/automation rungs before expecting 6-20 hour sessions to hold. |
| snacker | Conditional stay | Add a sub-route claim moment, preferably a crank milestone, and keep return sessions one-action clean. |
| tab-hoarder | Bounce | Dynamic document title, unread/since-last-look count, and more persistent route-return signal. |
| incremental-vet | Stay with caveats | Prove full first-cycle pacing, living map reactions, and enough density to avoid "promising but thin." |
| itch-browser | Stay with caveat | Close the voice-to-mechanics gap: operator identity and upgrades must read like Works documents. |
| steam-refunder | REFUND | First-cycle pacing, audio, final/deployed proof; no EA claim before these pass. |
| streamer | Bounce after ~25 min | Route return and ascension need clip-worthy visual/audio payoff, not text-card ceremony only. |
| ad-synergism-rigor | Stay cautiously | Add live multiplier decomposition and job/refinery rate math, not only formula source prose. |
| cookie-classicist | Bounce | Smooth 15-40 minute upgrade/cadence dead stretch and add unified Expedition readiness. |
| melvor-grinder | Bounce | Fix dead mastery lanes, expand Museum/checklist, and add completion surfaces. |
| ngu-vet | Bounce | Automation must become scripting/rule composition later; pre-Watershed scale must be visible. |
| realm-grinder-brancher | Bounce | Current branches converge; add soft exclusivity or cycle-bound build identity later. |
| speedrunner | Bounce | Add visible timers, personal bests, run history, and one enforceable challenge category later. |
| spreadsheeter | Conditional stay | Add Live Rates, machine-readable constants, and optional dev/export API. |
| theorycrafter | Stay with depth flag | More Conditions, user-editable automation rules, and real operator/build axes. |
| vibes-player | Stay with serious asterisk | Audio is mandatory; ticker and NextAction need more texture. |
| cottage-idler | Stay with amber flag | Preserve no-FOMO safety; soften inventory/offline copy; Quiet Mode should remain real. |
| cozy-lover | Bounce | Add named people/voice early; the Gearwell has atmosphere but no attachment surface. |
| cyberpunk-lifer | Stay with reservation | Operator identity, refinery labels, directives, and audio need Works-voice. |
| lore-digger | Bounce | Add first-clear lore, at least one named Fixer/contact, and reconcile sister/dock canon. |
| visual-collector | Bounce | Add Collection Archive and drop reveal/card treatment before courting collector audiences. |
| hand-holder | Stay with reservations | Render `gearwellStateChecklist` as Stage Progress; improve wait-state guidance. |
| loss-averse | Stay with concern | Show route net-flow confidence and warn when Route Memory is absent before Major Expedition. |
| permadeath-curious | Bounce | Do not bend the default game toward punishment; address later with optional challenge/ironman lane only. |
| tutorial-skipper | Stay with one concern | Show locked tabs instead of hiding the system map; make Stats visible. |
| colorblind-audit | Stay with reservations | Add ticker text tags, rarity badges, and requirement icons/checkmarks. |

## Conflict Resolutions

These findings cannot all be implemented literally at once. Use these decisions:

- Primary audience remains the optimizer who wants a world to care about. Do not turn WTA into pure cozy, pure hardcore, or pure scripting sandbox.
- Default game stays safe and anti-FOMO. Permadeath, no-auto, and fail-state requests become optional challenge categories later, never default pressure.
- Hand-holder and tutorial-skipper are reconciled by showing the full system map with locked/dim tabs and adding a collapsible Stage Progress checklist. Do not hide the game from veterans; do not remove guidance from new players.
- Math and vibe are reconciled by putting raw rates/decomposition in Stats/tooltips while keeping the main Works/Routes surfaces written in-world.
- Active-clicker and cottage-idler are reconciled by rewarding rhythm and feedback without making frantic vigilance optimal; Quiet Mode must suppress noisy treatment.
- Branching requests are deferred until the first-cycle proof is healthy. Premature exclusivity would make the fragile first run worse.

## Implementation Roadmap

### Phase 0 - Launch Gate Retarget

Goal: stop treating current prototype-compressed pacing as shippable.

Acceptance:

- `npm.cmd run first-cycle:proof` produces telemetry and clearly reports whether the current build is prototype-compressed, full-game target, too slow, or invalid.
- The roadmap and gate docs say the player panel made first-cycle survival the next local remediation gate.
- No live-link or EA wording claims readiness until public deployed proof and first-cycle player evidence pass.

### Phase 1 - First-Session Sensory And Signal Patch

Goal: fix the highest-frequency bounce causes without expanding deep systems.

Implement:

- Working audio layer using the existing sound setting: manual crank click, route-return cue, project-complete cue, Major Expedition sting. Procedural Web Audio is acceptable as a Codex-doable bridge until final assets exist.
- Manual crank feel pass: first-pulls grace or rhythm coaching, stronger visible reward, and a 10-pull snack milestone.
- NextAction direct-action path for unambiguous actions such as crank and recommended affordable route when the player is already on the correct panel.
- Dynamic `document.title` for route returned, route ready, Major Expedition ready, and unread events.
- Persistent unread/since-last-look event count in or near Ticker; ticker event text tags for accessibility.
- Route-return notice persistence or recall, not only a 10-second vanish.
- Requirement checkmarks and rarity badges from the colorblind audit.

Proof:

- Targeted Vitest for audio cue derivation, tab-title derivation, unread event state, and manual crank milestone.
- `npm.cmd run test -- src/reimagined --run`
- `npm.cmd run build`
- `npm.cmd run first-cycle:proof`
- `npm.cmd run visual:qa`
- Browser smoke at `http://127.0.0.1:5173/` for fresh start, manual crank, route return, and Major Expedition ready.

### Phase 2 - Guidance, Math, Offline, And Loss-Aversion

Goal: make the existing systems legible enough for hand-holders, spreadsheet players, and loss-averse players.

Implement:

- Render `gearwellStateChecklist` as a collapsible Stage Progress surface with current blocker text.
- Show locked tabs dimmed with unlock reasons; make Stats visible from start.
- Add unified Expedition readiness percent and "one more route" / multi-resource preview.
- Add route launch net-flow preview at current rates, so launch cost does not read as pure loss.
- Add Route Memory warning in Ascend confirmation.
- Extend dark-pattern audit with loss-aversion rows: route net-flow visibility, irreversible-state warning, and future salvage safety.
- Raise daily offline comfort to 24 hours or, at minimum, make cap-hit copy warm and add "while away" unlocks plus projection.
- Add Live Rates in Stats: scrap/sec, power/sec, light/sec, charge/sec, refinery throughput, selected-route duration/cost decomposition.

### Phase 3 - World, Character, And Clip Payoff

Goal: make the Gearwell a place with people and moments.

Implement:

- First-clear route lore lines and at least one named Fixer/contact in the first 15 minutes.
- Operator identity rewrite so callsign/frame/route kit read as Works documents, not stat rows.
- Refinery recipe, directive, upgrade, and NextAction voice pass.
- Ascension ceremony on the Stage: full-screen or full-stage visual event instead of modal-only text.
- Larger route-return payoff with optional route-return backplate prominence.
- Progression Museum narrative lines, not only counts.
- Reconcile sister/dock canon into a small early textual presence or explicitly archive it as no longer live.

### Phase 4 - Completion, Collection, And Content Density

Goal: give long-session players and collectors enough real rungs.

Implement:

- Advance gear/riser/crown mastery lanes, not only sump.
- Expand Progression Museum to at least 20 entries and show `N/Y`.
- Collection Archive for unique drops, rarity variants, held/seen/archived states, route-origin labels, and no silent deletion.
- Drop reveal/card treatment for authored first-clear drops.
- Add 10-12 total routes before broader EA claims; each route needs bottleneck, feed chain, breakpoint, visual hook, and first-clear payoff.
- Add 8-10 Conditions only after Phase 1-3 proof; include family overlap so theorycraft does not solve instantly.
- Add 2 more automation rungs after the current 4-row ceiling.

### Phase 5 - Advanced Build Identity And Challenge Lanes

Goal: serve Realm Grinder, NGU, speedrunner, and permadeath-curious players without damaging the default game.

Implement later:

- User-editable IF/THEN automation grammar with safe stop conditions and shareable rule strings.
- Optional no-automation challenge with timer and PB tracking.
- Visible cycle timer, first-ascension PB, last-5-run history, and export checksum/fingerprint.
- Soft-exclusive route memory primer or cycle-bound Condition choices with a visible switch cost.
- Dev/spreadsheet API behind a flag: `window.__WTA_DEV__ = { getState, dispatch, getFormulaConstants }`.
- Above Engine / layer-3 preview only after BigNumber proof and earlier content density are healthy.

## Immediate `/goal` Prompt

Paste this into a fresh Codex thread rooted at `C:\Users\15516\Desktop\neon-village-idle`:

```text
/goal Work autonomously on the 2026-05-26 player-panel remediation gate for What Turns Above.

Start from repo truth. Read AGENTS.md, docs/AI_TEAM_OPERATING_MODEL.md, docs/CODEX_EXECUTION_CONTRACT.md, docs/INDEX.md, docs/research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md, docs/research/PLAYTEST_PANEL_2026_05_26/SYNTHESIS.md, and docs/research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md. Preserve the untracked raw playtest reports. Run git status --short --branch before editing.

Implement Phase 1 only: First-Session Sensory And Signal Patch. Do not add deep content, routes, Conditions, combat, backend, accounts, cloud saves, or new external dependencies.

Acceptance criteria:
1. Manual crank, route return, project complete, and Major Expedition produce working sound through the existing sound setting. Procedural Web Audio is acceptable as a bridge; no fake asset claims.
2. Manual crank no longer punishes first-minute mashing invisibly: add first-pulls grace or clear rhythm coaching, and add a visible 10-pull snack milestone.
3. NextAction can execute unambiguous current-panel actions directly for crank and recommended affordable route dispatch.
4. document.title reacts to route returned, route ready, Major Expedition ready, and unread events.
5. Ticker or adjacent UI shows persistent unread/since-last-look event count, with text tags for event kind.
6. Route-return payoff can be recalled or remains visible long enough not to vanish after 10 seconds.
7. Colorblind quick fixes ship: ticker tags, requirement checkmarks, and rarity text badges.
8. Tests and browser proof verify fresh start -> crank -> route return -> Major Expedition ready still works.

Verification floor:
- targeted Vitest for new pure helpers
- npm.cmd run test -- src/reimagined --run
- npm.cmd run build
- npm.cmd run first-cycle:proof
- npm.cmd run visual:qa
- in-app browser smoke at http://127.0.0.1:5173/ for fresh start, manual crank sound/key state, route return, unread signal, dynamic title, and ascension-ready state
- git diff --check

Complete at least 3 verified iteration passes unless blocked by an external/manual dependency. After each pass, refresh git status and re-rank remaining Phase 1 gaps. End by reporting files changed, commands run, tests passed/failed, behavior implemented, risks, and next recommended phase.
```

## Recommended Next Human Decision

Confirm whether Phase 1 should use procedural Web Audio as the temporary shipped sound layer. If yes, Codex can close the "silent game" blocker without waiting on external audio masters. Final authored audio can replace the procedural bridge later.
