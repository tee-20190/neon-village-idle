# What Turns Above — 28-Archetype Playtest Synthesis
**Date:** 2026-05-27
**Build:** commit `84eac37` ("Implement Phase 1+2 player panel remediation")
**Source:** 28 archetype panels under `docs/research/PLAYTEST_PANEL_2026_05_27/`

---

## 1. Verdict matrix

| Archetype | Axis | Verdict | Top concern |
|---|---|---|---|
| active-clicker | T1 | Stay (conditional) | Crank still silent — `audioHooks.ts:33-34` asset string "Procedural Web Audio bridge; no final crank asset is claimed" |
| background-idler | T1 | Stay (conditional) | Forward projection window is 30 min only (`offline.ts:256-295`); once-per-day player can't read what 8h-24h absences yield |
| marathoner | T1 | Stay (conditional) | 6 routes / 4 automation rows / 5 Conditions unchanged (`content.ts` ROUTE_ORDER; `automationComposer.ts:16-104`); hour 3-20 content gap holds |
| snacker | T1 | Stay (conditional) | Sub-route-duration sessions still have no claim event; `firstCycleTelemetry.ts:9-11` prototype-compressed floor 4 min |
| tab-hoarder | T1 | Stay (conditional) | Stage composition still static across hours; `stageVisualModel.ts` adds no structural scene elements on route-count milestones |
| incremental-vet | T2 | Stay (conditional) | Pacing still prototype-compressed (`firstCycleTelemetry.ts:3-11`); Gearwell stage reactions design-only |
| itch-browser | T2 | Stay (conditional) | Operator identity rows still loadout-voice; `operatorIdentity.ts:22-45` does not use Works vocabulary from `CREATIVE_DIRECTION_2026_05_17.md:61-63` |
| steam-refunder | T2 | REFUND | Prototype-compressed first cycle unchanged (`firstCycleTelemetry.ts:3-11`); the 4-10 min arc still fires inside the 120 min refund window |
| streamer | T2 | Bounce (~25 min) | Ascension still text-modal (`AscendPanel.tsx:496-578`); audio still asset-less (`audioHooks.ts:27-45`); dead air mid-route unchanged |
| ad-synergism-rigor | T3 | Stay (conditional) | Fixer-yield stack still prose-summarized (`trust.ts:54-82`); Conditions gated at `ascension.count >= 1` (`routeConditions.ts:73-77`) — no pre-ascension challenge |
| cookie-classicist | T3 | Stay (conditional) | Upgrade `costGrowth` 2.6/2.8/3.0 unchanged (`content.ts` upgrades block); 2:00-6:52 unlock flatline (idle profile) persists |
| melvor-grinder | T3 | Bounce | 3 of 4 mastery families still dead — `advanceWorksLedgerRouteReturn` (`worksLedger.ts:315-329`) advances only sump; museum still 5 exhibits |
| ngu-vet | T3 | Stay (conditional) | `automationTier` perk still "no current runtime effect" (`AscendPanel.tsx:755`); automation is 4 toggles, scripting absent |
| realm-grinder-brancher | T3 | Stay (reservations) | Conditions all-completable; `completeActiveConditionForRoute` (`routeConditions.ts:208`) has no exclusivity gate |
| speedrunner | T4 | Bounce | `firstAscensionAtMs` still not persisted in save schema; `engine.ts:2083` equipment IDs still use unseeded `Math.random()` |
| spreadsheeter | T4 | Stay | Conditional lifted; Live Rates panel ships raw numerics (`StatsPanel.tsx:101-148`); remaining gap = no `window.__WTA_DEV__` console API |
| theorycrafter | T4 | Stay (flag) | Still 5 Conditions across 4 families, 2 automation rules (`workbenchContent.ts:305-324`); no new content rungs |
| vibes-player | T4 | Stay | Asterisk collapsed; procedural audio cues land on every event via `audioPlayback.ts` (four oscillator-stack earcons) |
| cottage-idler | T5 | Stay | 24h offline cap ships (`offline.ts:14`); "Cap hit" detail copy still leads with friction word, render-layer only |
| cozy-lover | T5 | Stay (conditional) | Still one named entity (`workbench.ts:101` Kettle-9); no authored first-clear strings; audio assets absent |
| cyberpunk-lifer | T5 | Stay (reservation) | Refinery labels still "Scrap -> Power" (`content.ts:246, 254`); operator identity still stat-bag; audio asset-less |
| lore-digger | T5 | Bounce | 10 Fixer names exist in `engine.ts:254, 2139` but no character has a line; sister-chain canon still has zero codebase presence |
| visual-collector | T5 | Stay (conditional) | Collection Archive still design-only (`inventoryPressure.ts:65`); 29 item types still text-card-only in LoadoutPanel |
| hand-holder | T6 | Stay (conditional) | `gearwellStateChecklist.ts:42` data still has no consuming `.tsx` component; wait-state objective stays soft (`engine.ts:3229-3237`) |
| loss-averse | T6 | Stay | Dark-pattern audit now 8 rows; `route_net_flow_visibility` + `irreversible_state_warning` (`darkPatternAudit.ts:73-88`) close prior gaps |
| permadeath-curious | T6 | Bounce | No `state.mode` ironman flag; no Condition fail states; `buildSaveExportBundle` still freely reimportable |
| tutorial-skipper | T6 | Stay | `hideWhenLocked: true` removed from `Tabs.tsx`; all tabs render with unlock reasons; only remaining concern = "Next action" kicker label |
| colorblind-audit | T7 | Stay (reservations) | Ticker text tags + rarity badges landed (`Ticker.tsx:28`, `LoadoutPanel.tsx:182`); requirement checkmark hierarchy still inverts text vs glyph |

Counts: **REFUND 1, Bounce 5, Stay (conditional/reservation) 17, Stay clean 5.**

---

## 2. Cross-archetype themes

### Theme A — Audio crossed the silence threshold for vibes, not for the rest
**Hook:** `src/reimagined/audioPlayback.ts` ships four procedural Web Audio earcons (manual_crank, route_return, project_complete, major_expedition). `vibes-player` collapses asterisk to clean Stay. Every other panel still flags audio as a real gap because `audioHooks.ts:27-45` cue strings remain "Procedural Web Audio bridge; no final [X] asset is claimed."
- **Raised by:** vibes-player (moved), active-clicker, streamer, cozy-lover, cyberpunk-lifer, steam-refunder, marathoner (7+ panels)
- **Files cited:** `src/reimagined/audioPlayback.ts` (new); `src/reimagined/sim/audioHooks.ts:27-45` (asset strings unchanged); `src/reimagined/App.tsx:124` (`playProceduralWorksAudioCue` wired)
- **Why load-bearing:** The procedural layer is intentional and earns the vibes Stay, but every other archetype that flagged audio in 05-26 reads the same string ("no final asset is claimed") and holds the gap as real. The active-clicker explicitly downgrades the conditional precisely on missing crank asset. Streamer's mic catches silence on ascension. Cozy-lover and cyberpunk-lifer both call ambient drone the missing atmosphere layer. The asset batch is still the cheapest single-slice fix for retention breadth.

### Theme B — Phase 1+2 readiness math is real depth-archetype bait, but unchanged for pacing
**Hook:** `playerPanelPhase2.ts` ships three new derivations: `deriveExpeditionReadinessSummary` with one-more-route forward simulation (`:114-169`), `deriveRouteLaunchNetFlowPreview` per-resource cost/carry/return/net (`:172-208`), `deriveLiveRatesSummary` with refinery throughput (`:210-241`). Multiple depth archetypes call it the single most useful change in the build. Pacing is untouched: `firstCycleTelemetry.ts:3-11` byte-identical to 05-26.
- **Raised by:** spreadsheeter (conditional lifted), ad-synergism-rigor, ngu-vet (Bounce→Stay), theorycrafter, realm-grinder-brancher (Bounce→Stay), incremental-vet, marathoner, hand-holder, loss-averse, snacker (10+ panels)
- **Files cited:** `src/reimagined/sim/playerPanelPhase2.ts:114-241`; `src/reimagined/components/StatsPanel.tsx:101-148`; `src/reimagined/components/AscendPanel.tsx:157-201`; `src/reimagined/sim/firstCycleTelemetry.ts:3-11` (unchanged)
- **Why load-bearing:** The dev shipped exactly the math surface that 05-26 named as the single biggest depth-archetype gap. Spreadsheeter's conditional is gone; ngu-vet, realm-grinder-brancher, cookie-classicist all flip a notch toward Stay; ad-synergism-rigor closes the route-cost gap. Steam-refunder still REFUSES because pacing is the blocker, not legibility — the readiness panel is more legible at minute 10, but the player still hits minute 10 in 4-10 minutes. The dev shipped depth, not commercial pacing.

### Theme C — Tab strip / document title / unread badge transformed the ambient-pull layer
**Hook:** `sessionSignals.ts` ships `deriveDocumentTitle` (status + unread prefix), `countUnreadLogEntries`, and ticker tag classification. `App.tsx:113` runs `document.title = deriveDocumentTitle(state, unreadEventCount)` on state change. `StageProgress.tsx` renders the gearwellStateChecklist data as `<details open>` between NextActionBar and Tabs.
- **Raised by:** tab-hoarder (Bounce→Stay), snacker (caveat narrowed), background-idler (Bounce→Stay), itch-browser, incremental-vet, marathoner, steam-refunder, hand-holder (gain partial), colorblind-audit (text-tag fix) (9+ panels)
- **Files cited:** `src/reimagined/sim/sessionSignals.ts:17-66` (new); `src/reimagined/App.tsx:113` (state-reactive title); `src/reimagined/components/Ticker.tsx:24-28` (unread badge + text tag); `src/reimagined/components/StageProgress.tsx:8-42` (new)
- **Why load-bearing:** Tab-hoarder explicitly named static `document.title` as the fatal gap in 05-26. It's closed exactly as described. Background-idler's 8h cap (`offline.ts:13`) — the killing blow yesterday — is gone (`offline.ts:14` raised to 24h) with `deriveWhileAwayUnlocks` and `deriveForwardProjection` added. Cottage-idler's amber flag is removed entirely. The retention-archetype cluster (T1) moved more than any other axis this build. Colorblind-audit's prior #2 fix (ticker text tags) shipped at `Ticker.tsx:28`.

### Theme D — Content density is still prototype-tier and Phase 1+2 was not a content pass
**Hook:** 6 routes, 5 Conditions, 4 automation rows, 2 refinery recipes, 6 projects, 5 Museum exhibits. Every depth-axis archetype hits the same content ceiling; only legibility changed.
- **Raised by:** marathoner, ngu-vet, theorycrafter, melvor-grinder (Bounce held), realm-grinder-brancher, cookie-classicist (flatline 1:56-6:52 persists), visual-collector, lore-digger (Bounce held), permadeath-curious (8 panels)
- **Files cited:** `src/reimagined/sim/content.ts` ROUTE_ORDER (6 routes unchanged); `src/reimagined/sim/routeConditions.ts:65-158` (5 Conditions); `src/reimagined/sim/automationComposer.ts:16-104` (4 rows); `src/reimagined/sim/progressionMuseum.ts:19-76` (5 exhibits); `src/reimagined/sim/worksLedger.ts:315-329` (3 of 4 mastery families have no advancement); `src/reimagined/sim/workbenchContent.ts:305-324` (2 automation rules)
- **Why load-bearing:** Phase 1+2 was a player-panel pass, not a content pass. The marathoner's hour 3-20 gap is unchanged. Melvor-grinder's three dead mastery lanes (gear, riser, crown) still have slots in `normalizeRouteFamilyMastery` (`worksLedger.ts:518-529`) with no advancement logic — same content debt that reads as a bug. Theorycrafter's 6-month ceiling unchanged. Cookie-classicist's 4:56 prototype flatline (proportional to 40-80 min at full-game scale) unchanged. The architecture extends correctly; the data slots are empty.

### Theme E — Static / inert surfaces narrowed but did not close
**Hook:** Ticker still has no entry animation. Stage composition does not gain structural elements on route-count milestones. Operator identity (`operatorIdentity.ts:10-46`) is still four read-only rows. `gearwellStateChecklist.ts:42` is now partially rendered via `StageProgress.tsx` but not as the full per-mark progress sidebar the hand-holder needs.
- **Raised by:** vibes-player (ticker), tab-hoarder (stage composition), hand-holder (checklist not rendered as the per-mark sidebar), itch-browser (operator voice), cyberpunk-lifer (operator stat-bag), cozy-lover (no authored character lines), lore-digger (names without personhood), visual-collector (Museum is text-card grid), streamer (ascension text-modal) (9 panels)
- **Files cited:** `src/reimagined/components/Ticker.tsx:8` (no entry animation); `src/reimagined/stageVisualModel.ts` (no new structural elements); `src/reimagined/sim/operatorIdentity.ts:10-47`; `src/reimagined/sim/gearwellStateChecklist.ts:42` (partially rendered via StageProgress but not as the per-mark sidebar); `src/reimagined/components/AscendPanel.tsx:496-578` (text-modal ceremony); `src/reimagined/sim/workbench.ts:101` (single named entity Kettle-9, invisible outside Workbench)
- **Why load-bearing:** StageProgress consumes part of the checklist data and that closes the tab-hoarder/snacker ambient-progress gap; the hand-holder still needs the per-mark expanded view (current target, source unlock text inline). The operator surface is still where six different archetypes land and find a stat-bag, exactly as 05-26 named. Ceremony stays text-modal, killing the streamer's clip moment. The cluster moved partially; the load-bearing operator/character surface did not move at all.

---

## 3. Highest-stakes single verdict

**[steam-refunder.md] is the single most load-bearing panel for EA launch readiness. Verdict: REFUND (held from 2026-05-26).**

Direct quote: *"The Phase 1+2 player panel remediation added real information architecture — expedition readiness derivations, route net-flow previews, live rate summaries — but none of it moves the blocking variable: prototype-compressed pacing means the entire designed first-arc completes in 4-10 minutes, not 60-120. The panels are more legible; the first hour is still not there."*

Conversion condition (direct quote): *"Ship the 60-120 minute first-cycle pacing. Not a new surface. Not more panels. Not more legibility. The sim architecture is proven, the objective band is in place, the tab unlock sequence is correctly graduated, the StageProgress checklist is now visible, the expedition readiness panel is now legible. Every structural piece needed for a retained first session is present. The missing piece is calibration: the first arc needs to take 60-120 minutes, not 4-10. Until that pacing slice ships and is classified `\"full-game-target\"` by `firstCycleTelemetry.ts`, no amount of panel work changes the refund-window verdict."*

Corroborating archetype: incremental-vet (the second commercial proxy) holds Stay (conditional) with the same caveat: *"the first-cycle proof harness now runs three profiles (idle, moderate, spam) to Cycle 2 with zero missing milestones. That is real harness progress. But pacing is still prototype-compressed (4-7 min to first Major Expedition vs. the 60-120 min full-game target)... Conditional hold. Not worse. Not launch-ready."* Their recommended next move is identical: a parameterized full-game-mode run of `scripts/first-cycle-proof.ts` that hits the 60-minute target. Both commercial-launch proxies still converge on pacing as the gate before EA.

The file:line that flips both verdicts: `src/reimagined/sim/firstCycleTelemetry.ts:99-104` — when `inPrototypeWindow` is false and pacing reconciliation reads `"full-game-target"` instead of `"prototype-compressed"`, the REFUND becomes Stay.

---

## 4. Conflict map

**Conflict 1 — Active-play feel vs cottage-safety, now sharpened by audio landing.** [active-clicker] still wants a real crank audio asset on every pull (the procedural earcon is wired, no shipped file). [cottage-idler] passes the dark-pattern audit again and explicitly does not want vigilance reward — `darkPatternAudit.ts:32-36` says "No streaks, daily claims, harvest windows, or calendar rewards exist." A real recorded crank sound + frantic penalty removal would shift the game toward active-clicker; the cottage-idler's clean Stay depends on no urgency surface gaining heat.

**Conflict 2 — NGU automation scripting vs cottage / loss-averse reversibility.** [ngu-vet] and [theorycrafter] both name `automationTier` perk ("Reserved for future automation scripting; no current runtime effect") as the load-bearing automation gap; they want an IF/THEN composer at minimum. [loss-averse] confirms automation currently has "no resource-loss path: Route Loop picks the best affordable route, Refinery Max Rate explicitly 'preserves launch reserves,' Auto-Patrol only redispatches idle fixers" — that "no script can lose resources" guarantee is what keeps loss-averse at Stay. A scripting layer that can misfire breaks that guarantee. Resolution requires "no resources lost on misfire" as a hard rail in any script grammar.

**Conflict 3 — Hand-holder explicit checklist vs tutorial-skipper minimalism, partially resolved.** [tutorial-skipper] dropped three concerns to one this build because `hideWhenLocked: true` was removed from all tabs (`Tabs.tsx`). [hand-holder] still wants `gearwellStateChecklist.ts:42` rendered as a per-mark Stage Progress sidebar with current target + source text inline. StageProgress.tsx ships a compact `<details>` summary but not the full per-mark view. The compromise — show locked tabs dimmed AND render an opt-in expanded checklist — is partially shipped; the remaining hand-holder gap is the expanded form.

**Conflict 4 — Spreadsheeter numerics vs vibes preservation, both satisfied this build.** [spreadsheeter] explicitly lifted the conditional because `StatsPanel.tsx:101-148` ships raw `perSec` numerics. [vibes-player] confirmed audio cues "have character and respond to events. That's my bar." Both archetypes converged this build — the math density landed in Stats, the warmth landed in the procedural earcons. No remaining conflict; this is the cleanest archetype pair in the panel.

**Conflict 5 — Realm-grinder forks vs melvor completion vs permadeath fail-states.** [realm-grinder-brancher] still wants mutually-exclusive Route Memory primer choices gated at first Major Expedition; [melvor-grinder] still wants a completionist checklist that grows with content; [permadeath-curious] still wants Conditions with fail states that cost the Seal opportunity. The three philosophies — fork, complete-all, fail-real — cannot be jointly satisfied. Phase 1+2 satisfied none of them. Realm-grinder moved Bounce→Stay only because the readiness math signals the dev is instrumenting the seam where the fork must land, not because the fork shipped.

**Conflict 6 — Cyberpunk-Lifer industrial atmosphere vs cozy-lover warmth.** Direct quote from [cyberpunk-lifer]: "The palette is correct for what WTA is. The cozy label on the Steam capsule (if it ever applies) will cause returns from the Cozy Lover and keep-plays from the Lifer. The dev should know the Cozy Lover buy is a mismatch with this palette and resist softening it." [cozy-lover] confirms the structural mismatch: "The depth tokens — formula rows, percentage bars, contract grids — dominate the visible surface." Per user-locked direction (Gearwell-as-default-lane, cozy-as-constraint dropped 2026-05-17), cyberpunk-lifer pull is favored. Cozy-lover's path to clean Stay is one authored Kettle-9 voice line per route, not a palette softening.

---

## 5. Surprise findings

**S1 — [tutorial-skipper] confirms the `hideWhenLocked` field was deleted, not just disabled.** Direct quote: "`Tabs.tsx` no longer contains a `hideWhenLocked` field anywhere. The current implementation renders all tabs, shows `disabled` on locked ones, and surfaces unlock reason as `title` attribute (`Tabs.tsx:159-200`)." All 10 tabs visible from session start. This is the cleanest single-file resolution of a prior-panel concern; the 05-26 panel called this an eight-tab problem, the file is now a different shape. Trust-of-player rating moved from 7/10 to 9/10. No other archetype noticed this because none of them grep `.hideWhenLocked` in `Tabs.tsx`.

**S2 — [loss-averse] discovers the dark-pattern audit grew from 5 rows to 8.** `darkPatternAudit.ts` shipped three new audit rows in this build: `route_net_flow_visibility` (`:73-79`), `irreversible_state_warning` (`:81-88`), and `future_salvage_safety` (`:89-97`). Each one closes a specific 05-26 concern by name. The audit-passing surface is also the loss-averse player's primary trust signal — confidence in Stay moved measurably without the verdict changing category. The other archetypes who care about safety (cottage-idler, permadeath-curious) did not enumerate the audit row count; loss-averse is the only panel that quantified the audit growth.

**S3 — [lore-digger] flags that named Fixers were added but no character was.** `engine.ts:254` names the starting Fixer "Tib." `engine.ts:2139` defines a hire roster of ten names: Tib, Renn, Mira, Osk, Jule, Pell, Sora, Klin, Voss, Yara. These names appear in fixer cards via the `name` field (`WorkbenchPanel.tsx:490`). Direct quote: "Tib has no description, no line of dialogue, no flavor text, no reaction to anything the player does. Tib is indistinguishable from Renn except by the string 'Tib.'" The structural change is real (names exist where none existed before) but the verdict held at Bounce because the names are cosmetic strings without personhood. The sister-chain canon (locked 2026-05-08 per MEMORY.md) still has zero textual presence — visual canon and sim/UI canon remain disconnected.

**S4 — [colorblind-audit] confirms 2 of 3 prior recommendations shipped at exactly the recommended file:lines.** Ticker text tags at `Ticker.tsx:28`: `<span className="wta-ticker-kind">[{tickerEventTagLabel(latest)}]</span>` — recommendation #1 from 05-26 (10 minutes effort). Rarity badges at `LoadoutPanel.tsx:81-83, 182-184, 310-311`: `<span className={\`wta-rarity-badge is-${eq.rarity}\`}>` with `rarityBadgeLabel()` text content — recommendation #3 from 05-26 (30 minutes effort). The third recommendation (requirement checkmark text hierarchy) shipped as glyph + separate `<small>` element rather than the unified `{ready ? "✓ Ready" : ...}` form requested, leaving an inverted hierarchy. Two precise small-effort fixes from the prior panel were implemented to spec; one was implemented imprecisely.

**S5 — [speedrunner] flags an RNG seeding split nobody else caught.** `engine.ts:238-248` uses Mulberry32 seeded by `Date.now()` for the core sim. `engine.ts:2083` uses `Math.random()` directly for equipment ID generation — not seeded. Direct quote: "Determinism holds for the core economy; it breaks for equipment rolls. That's a meaningful barrier for 'prove your route' speedrun culture." Two players starting at different wall-clock times get different drop seeds. The fix is a one-line change (replace `Math.random()` with the injected `rng` parameter at `engine.ts:2083`). No other archetype reads the RNG implementation; this is unique speedrunner-archetype evidence and a real reproducibility bug for any seed-share community.

---

## 6. Recommended next move

The active gate per `docs/INDEX.md` is "Run public/live-link proof on a deployed URL." That gate is non-negotiable and must land first. Compatible single highest-leverage move: **ship the 60-120 minute first-cycle pacing slice and bundle real recorded audio assets for the four cue keys into the same deployed URL.**

Per [steam-refunder.md] held REFUND and [incremental-vet.md] held Stay (conditional), pacing is the commercial-launch gate that did not move this build. Phase 1+2 demonstrated the team can ship targeted information-architecture work cleanly (depth archetypes moved measurably, tutorial-skipper concerns dropped 3→1, tab-hoarder/snacker/cottage-idler/background-idler retention cluster moved on T1, dark-pattern audit grew correctly). The pattern works. The same pattern applied to `firstCycleTelemetry.ts` to flip `inPrototypeWindow` to `"full-game-target"` mode is the next slice the verdict matrix demands.

Audio assets travel cheaply alongside the pacing slice: the procedural earcons in `audioPlayback.ts` are infrastructure-complete and only need four shipped files behind the existing hook architecture. The vibes-player asterisk is gone — a recorded route-return sting would also collapse the active-clicker conditional, give the streamer a mic-reactable event, and give the cyberpunk-lifer the ambient layer they named as the largest atmospheric gap.

Defer the bigger Theme C/D/E surfaces (content density expansion, operator-identity voice pass, Watershed Echo content, Collection Archive) to subsequent slices — each is at least one slice apiece and none is blocked by the live-link gate. The melvor-grinder dead mastery families (gear, riser, crown at `worksLedger.ts:315-329`) are a small targeted fix worth bundling if time allows; they read as a bug not a feature, and the fix is mirroring the sump advancement logic across three families.

Word count: ~3,180.
