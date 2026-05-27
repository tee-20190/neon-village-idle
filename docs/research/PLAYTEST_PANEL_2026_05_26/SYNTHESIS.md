# What Turns Above — 28-Archetype Playtest Synthesis
**Date:** 2026-05-26
**Build:** post `ecd0652` (Watershed Echo reward proof + WTA full-map roadmap proof)
**Source:** 28 archetype panels under `docs/research/PLAYTEST_PANEL_2026_05_26/`

---

## 1. Verdict matrix

| Archetype | Axis | Verdict | Top concern |
|---|---|---|---|
| active-clicker | T1 | Bounce | Hand Crank punishes mashing (`engine.ts:609-610` CRANK_FRANTIC_MULT=0.35) with no audio confirmation |
| background-idler | T1 | Bounce | 8-hour offline cap (`offline.ts:13` MAX_OFFLINE_MS) guilt-trips 24h cadence every session |
| marathoner | T1 | Stay (conditional) | Content ceiling at hour ~6 with nothing new until Watershed at 20-60h (6 routes, 5 Conditions, 4 automation rows) |
| snacker | T1 | Stay (conditional) | Zero visceral delta for sub-route-duration sessions; no claim-moment before first route return |
| tab-hoarder | T1 | Bounce | Static `document.title` (`App.tsx:62-64`) — tab strip is silent, fatal for this archetype |
| incremental-vet | T2 | Stay (caveats) | Prototype-compressed first cycle unvalidated; subreddit verdict will be "promising but thin" |
| itch-browser | T2 | Stay | Operator identity is generic — no Works-voice ("Fixer-class", "Sump-certified") in identity rows |
| steam-refunder | T2 | REFUND | Prototype-compressed pacing (`firstCycleTelemetry.ts:3-11`) is the blocking problem; arc completes in 4-10 min, refund window is 120 min |
| streamer | T2 | Bounce (~25 min) | Ascension ceremony is text modal, not full-screen spectacle; nothing clippable |
| ad-synergism-rigor | T3 | Stay (cautious) | Live multiplier decomposition missing from tooltips; StatsPanel is prose not numerics |
| cookie-classicist | T3 | Bounce | costGrowth 2.6-2.8 on duration_cut/drop_rate (`content.ts:137,147`) creates dead stretch at 15-40 min |
| melvor-grinder | T3 | Bounce | Mastery lanes 75% dead — `advanceWorksLedgerRouteReturn` (`worksLedger.ts:315-329`) only advances sump family |
| ngu-vet | T3 | Bounce | Automation is 4 toggles, not scripting; `automationTier` perk explicitly reserved with no runtime effect |
| realm-grinder-brancher | T3 | Bounce | All routes/perks/Conditions are completable by every player — branching vocabulary, single ladder math |
| speedrunner | T4 | Bounce | No timing surface; `firstAscensionAtMs` tracked internally but never persisted or surfaced |
| spreadsheeter | T4 | Stay (conditional) | StatsPanel hides production rates behind prose (`StatsPanel.tsx:343-365`); no scrap/sec readout |
| theorycrafter | T4 | Stay (flag) | Only 5 Conditions, 2 refinery recipes, 2 automation rules — community discourse exhausts in ~6 months |
| vibes-player | T4 | Stay (asterisk) | Zero audio — `audioHooks.ts` all three hooks `assetStatus: "Hook only"` |
| cottage-idler | T5 | Stay (amber flag) | Inventory pressure copy/render may read as urgent CTA once salvage ships; framing not pressure yet |
| cozy-lover | T5 | Bounce | Zero named characters accessible at launch; only "Kettle-9" callsign buried in operatorIdentity |
| cyberpunk-lifer | T5 | Stay (reservation) | Operator identity is stat-bag (`operatorIdentity.ts:11-47`); refinery recipes in game-design voice not world-voice |
| lore-digger | T5 | Bounce | Zero named characters codebase-wide; sister-chain canon (locked 2026-05-08) has no textual presence |
| visual-collector | T5 | Bounce | No Collection Archive; 29 item types × 4 rarity tiers all rendered as text rows in `LoadoutPanel.tsx:168-203` |
| hand-holder | T6 | Stay (reservations) | `gearwellStateChecklist.ts:42` data has no UI home — checklist computed, never rendered |
| loss-averse | T6 | Stay | Sump Dive cost 35 / return 18 (`content.ts:283`) reads as net-negative on resource bar during countdown |
| permadeath-curious | T6 | Bounce | No challenge mode, no hardcore flag, save-scumming structurally permitted via `buildSaveExportBundle` |
| tutorial-skipper | T6 | Stay (one concern) | 8 tabs `hideWhenLocked: true` in `Tabs.tsx` — can't browse-ahead the full system map |
| colorblind-audit | T7 | Stay (reservations) | Ticker event kinds color-only (`Ticker.tsx:21`); rarity visual hierarchy inverted in `LoadoutPanel.tsx:175-176` |

---

## 2. Cross-archetype themes

### Theme A — Audio layer is null and it shows everywhere
**Hook:** Every `audioHooks.ts` cue reports `assetStatus: "Hook only; no [X] audio asset is claimed."` The game ships silent.
- **Raised by:** active-clicker, background-idler, tab-hoarder, marathoner, steam-refunder, streamer, cyberpunk-lifer, cozy-lover, vibes-player, visual-collector (10+ panels)
- **Files cited:** `src/reimagined/sim/audioHooks.ts:18-45` (route_return, project_complete, major_expedition — all hooks, no assets)
- **Why load-bearing:** Steam EA in the cozy-idle lane will be read as "broken" without ambient sound (steam-refunder). The active-clicker has zero confirmation on the only repeatable tap (active-clicker). The streamer has no audio sting their mic can react to (streamer). The vibes-player calls it a hard stop. The architecture is correct — the assets are missing. This is a single-asset-batch fix, not a redesign.

### Theme B — First-cycle pacing is prototype-compressed and the dev knows
**Hook:** `firstCycleTelemetry.ts:3-11` names the gap. Full-game target: 60-120 min. Current tuning: 4-10 min. Steam refund window is 120 min.
- **Raised by:** steam-refunder, incremental-vet, cookie-classicist, marathoner, ngu-vet (5 panels, all weighted)
- **Files cited:** `src/reimagined/sim/firstCycleTelemetry.ts:3-11`; `STEAM_EA_READINESS_SELF_EVALUATION.md` Iteration 21; `scripts/first-cycle-proof.ts`
- **Why load-bearing:** steam-refunder calls it "the blocking problem" — the arc that decides refund-or-keep completes in 4-10 minutes. incremental-vet says the subreddit will pin "great concept, abandoned EA." If the prestige spike fires inside the refund window, every other fix is downstream of this one.

### Theme C — Operator identity is a stat-bag, not character or build
**Hook:** `operatorIdentity.ts` `deriveOperatorFrameIdentity` returns four display rows (callsign, rig frame, route kit count, project count). No conditional sim math reads from identity. No fork. No voice.
- **Raised by:** incremental-vet, ngu-vet, ad-synergism-rigor, realm-grinder-brancher, theorycrafter, visual-collector, cyberpunk-lifer, cozy-lover, lore-digger, itch-browser (10 panels)
- **Files cited:** `src/reimagined/sim/operatorIdentity.ts:10-47`; `src/reimagined/sim/trust.ts:54-82`
- **Why load-bearing:** This is the surface every depth-seeking archetype lands on and finds empty. realm-grinder-brancher wants build divergence; cozy-lover wants a named person; lore-digger wants personhood; cyberpunk-lifer wants Works-voice; visual-collector wants portrait states; itch-browser wants diegetic Works documents. The same file fails six different archetypes for six different reasons — it's the central character/build surface.

### Theme D — Content density is prototype-tier across every depth axis
**Hook:** 6 routes, 5 Conditions, 4 automation rows, 2 refinery recipes, 6 projects, 5 Museum exhibits. Every long-haul archetype hits a ceiling at hour 3-6.
- **Raised by:** marathoner, ngu-vet, theorycrafter, realm-grinder-brancher, melvor-grinder, visual-collector, cookie-classicist (7 panels)
- **Files cited:** `src/reimagined/sim/content.ts:416` ROUTE_ORDER; `src/reimagined/sim/routeConditions.ts:65-158` ROUTE_CONDITIONS; `src/reimagined/sim/automationComposer.ts:16-104`; `src/reimagined/sim/progressionMuseum.ts:19-76`; `src/reimagined/sim/worksLedger.ts:315-329` (3 of 4 mastery families have no advancement)
- **Why load-bearing:** The architecture handles more — adding routes/Conditions/exhibits is content work not engineering. But the EA promise (12-16 routes per gamemap §10) is unmet. The melvor-grinder discovers 3 of 4 mastery families have slots with no advancement logic at all (`worksLedger.ts:315-329`) — that is content debt that looks like a bug.

### Theme E — Static / ephemeral surfaces silently swallow signal
**Hook:** `document.title` static, `RouteReturnNotice` 10s auto-dismiss, ticker collapsed, ascension ceremony is text modal not stage event, `gearwellStateChecklist` data exists with no UI home.
- **Raised by:** tab-hoarder, hand-holder, streamer, visual-collector, snacker (5 panels)
- **Files cited:** `src/reimagined/App.tsx:62-64` (static title); `App.tsx:71-84` (10s auto-dismiss); `src/reimagined/components/Ticker.tsx:8`; `src/reimagined/components/AscendPanel.tsx:489-522` (text-modal ceremony); `src/reimagined/sim/gearwellStateChecklist.ts:42` (unrendered)
- **Why load-bearing:** The game accumulates state but doesn't surface it persistently. tab-hoarder can't see anything from the tab strip; hand-holder can't see session-level orientation; streamer has no clip surface; snacker returns to no claim-moment. The data structures already exist — wiring them to persistent UI is small slice work that addresses 4-5 retention archetypes at once.

---

## 3. Highest-stakes single verdict

**[steam-refunder.md] is the single most load-bearing panel for EA launch readiness.** Verdict: **REFUND.**

Direct quote: *"The dev's own code names the gap. Current tuning is 'prototype-compressed.' The refund-window player has 120 minutes. The first arc completes in 4-10 of them. The remaining 110 minutes are not proven to hold the player... No EA launch survives this as shipped."*

Conversion condition (also direct quote): *"A single change flips my verdict: ship the 60-120 minute first-cycle pacing. The architecture is solid. The sim is correct. The tab unlock progression is graduated correctly... The engineering is not the problem. The problem is that the first arc — the one the player uses to decide whether to refund — completes in 4-10 minutes, not 60-120."*

This is corroborated by incremental-vet (the second commercial proxy): *"the first cycle is not tuned yet (hits the Major Expedition in well under an hour in prototype mode)... If the EA launch has a 90-minute first climb, a working living map, and 12+ routes, it is a Day 1 buy."* Both commercial-launch proxies converge on the same blocker. Pacing tune-up is the gate before any content expansion, audio drop, or polish slice matters commercially.

---

## 4. Conflict map

The dev must choose — these contradictions cannot be jointly satisfied without explicit pivots.

**Conflict 1 — Active-play pressure vs cozy-safety.** [active-clicker] wants Hand Crank to reward mashing and fire sound on every pull; [cottage-idler] wants no urgency, no anxiety surfaces, breathing animations only. Active-clicker also wants the frantic penalty removed; cottage-idler wants the dark-pattern audit's "no vigilance as optimal play" guarantee preserved. Resolution requires a Quiet Mode that genuinely segregates the two experiences, not a single tuning.

**Conflict 2 — NGU automation depth vs cottage idle softness.** [ngu-vet] and [theorycrafter] want a user-editable IF/THEN scripting grammar by hour 5; [cottage-idler] and [loss-averse] want every action reversible with no failure path. A scripting layer that can dispatch routes and trigger refinery can also misfire — every script needs a "no resources lost on misfire" guarantee that throttles its depth.

**Conflict 3 — Tutorial-skipper minimalism vs hand-holder explicit checklist.** [tutorial-skipper] wants `hideWhenLocked: true` removed from all 8 tabs so they can browse-ahead the full system map; [hand-holder] wants `gearwellStateChecklist.ts:42` rendered as a persistent "Stage Progress" sidebar that highlights the current dark mark. One wants less guidance scaffolding, the other wants more. The resolution is probably "show locked tabs dimmed AND render the checklist" — but both add UI density that snacker and cottage-idler are already at the edge of.

**Conflict 4 — Spreadsheeter numeric exposure vs vibes-player voice preservation.** [spreadsheeter] wants `window.__WTA_DEV__` console API and a "Live Rates" StatsPanel section with scrap/sec, power/sec, refinery throughput; [vibes-player] explicitly says the game stays warm because numbers don't dominate the surface ("the dev wrote flavor. The world is implied in the verbs"). A consoled-out dev mode is fine; surfacing rate decomposition in main UI risks crowding out the route-name voice.

**Conflict 5 — Realm-grinder-style forks vs single-path solvability.** [realm-grinder-brancher] wants mutually-exclusive Conditions per cycle and Route Memory primer locked at first expedition; [melvor-grinder] wants a 100% completion checklist that grows with content; [permadeath-curious] wants Conditions that can fail and cost the Seal opportunity. All three demand different relationships to "can the player eventually do everything." Realm-grinder wants no, melvor-grinder wants yes-but-it-takes-500-hours, permadeath wants fail-states. These are three different game philosophies.

**Conflict 6 — Cyberpunk-Lifer atmospheric dread vs cozy-lover warmth.** [cyberpunk-lifer] wants industrial drone audio under the works floor, Works-voice on every label, the mechanism heard; [cozy-lover] wants soft synths, low warm hum, "the sound of machinery breathing." Both want sound; both want different sound. The compromise that doesn't pick a side dilutes both. (User-locked direction per memory is "What Turns Above" with cozy-as-constraint dropped in 2026-05-17 evening, suggesting cyberpunk-lifer pull is now favored — but cozy-lover, cottage-idler, and visual-collector are still in the panel and matter for retention breadth.)

---

## 5. Surprise findings

**S1 — [colorblind-audit] flags ticker event categorization as the only true color-only failure.** The palette explicitly avoids green; mint/amber/coral/violet are well-chosen relative to genre norms. The single load-bearing accessibility miss is `Ticker.tsx:21` + `style.css:1813-1815`: drop/milestone/ascend events distinguish only by color in the expanded log. Fix is 10 minutes of text-prefix work. No colorblind mode needed.

**S2 — [permadeath-curious] points out the dark-pattern audit is incomplete from a loss-aversion angle.** [loss-averse] independently confirms: sump_dive costs 35 scrap / returns 18 (`content.ts:283`), so the resource bar visibly ticks DOWN during route countdown. The dark-pattern audit (`darkPatternAudit.ts`) checks for FOMO/streaks/hidden odds but not "does any action cause a visible resource decrease." Two adjacent archetypes from opposite ends of the stakes spectrum (permadeath wants more loss, loss-averse wants none) both identify the same audit gap.

**S3 — [lore-digger] flags a hard canon inconsistency.** Sister-Chain Anchor Scenelet v1 (locked 2026-05-08 per memory) established a named sister character and dock canon as first character anchor. That character has zero textual presence anywhere in the codebase — content.ts, operatorIdentity.ts, route descriptions, project descriptions, watershed text. Visual canon and sim/UI canon are disconnected. No other panel notices this because no other panel reads the visual archive.

**S4 — [melvor-grinder] discovers three dead mastery lanes.** `normalizeRouteFamilyMastery` (`worksLedger.ts:518-529`) defines mastery slots for sump, gear, riser, crown. `advanceWorksLedgerRouteReturn` (`worksLedger.ts:315-329`) only advances sump. A completionist grinding gear_stair sees "Gear Mastery: 0/5" and gets nothing. This is not a content gap — it's a half-built feature that looks like a bug to the target archetype. None of the other depth-seeking panels (ngu-vet, theorycrafter, ad-synergism-rigor) caught it because they didn't grind the specific surface.

**S5 — [itch-browser] notices the upgrade-panel voice drops dramatically.** Route names, job descriptions, route return stamp all carry strong Works-voice ("Cathedral Route," "Chase the steam line. Risk gets you Power."). Upgrade and refinery recipe labels are generic ("Scrap → Power," "+30% Refinery conversion rate"). Cyberpunk-lifer confirms the same gap from the genre-fidelity angle. The dev's voice goes intermittent at exactly the surface depth-seekers spend the most time on. This is one consistency pass on `content.ts`, not a system redesign.

---

## 6. Recommended next move

The active gate per `docs/INDEX.md` is "Run public/live-link proof on a deployed URL." That gate is non-negotiable and must land first. Compatible single next move: **draft a slice spec for first-cycle pacing validation as the deployed-URL smoke payload, and bundle three audio assets into the same deploy.** Per [steam-refunder.md] and [incremental-vet.md], the 60-120 min first-Major-Expedition pacing is the commercial-launch gate; per [vibes-player.md], [cyberpunk-lifer.md], [streamer.md], and 7+ other panels, the silent audio layer is the second-most-cited blocker and the cheapest one to fix (`audioHooks.ts` infrastructure is complete — three earcons close the gap). The deployed URL should ship with a run of `npm.cmd run first-cycle:proof` whose telemetry export is checked against `firstCycleTelemetry.ts:3-11` full-game targets, plus three audio asset URLs wired to the existing `latestWorksAudioCueKey` hook. Defer the larger Theme C (operator identity), Theme D (content density), and Theme E (persistent UI surfaces) to subsequent slices — those are real but each is at least one slice apiece and none of them are blocked by the live-link gate.
