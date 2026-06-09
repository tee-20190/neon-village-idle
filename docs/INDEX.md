# docs/ — Navigation Index

**Single entry point for the What Turns Above docs tree.** Read this first; every
other doc is reachable from here.

Last updated: 2026-05-26 (**OFFICIAL CURRENT STATE:** the combined **What
Turns Above** prototype is the playable game baseline, and this working tree
includes the expanded local roadmap implementation through Sessions 8-10, the
repo-doable post-10 production checklist, and the 2026-05-26 full game-map lock.
Default runtime enters
`src/reimagined/App.tsx` through `src/main.tsx`; the previous app is legacy
reference through `?legacy=1`. The most important project document is now
[`research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md`](research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md):
the canonical WTA roadmap, identity contract, implementation checklist, and
design guide. The imported full game-map source lives at
[`research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`](research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md),
but the live roadmap remains authoritative. The 2026-05-26 player panel triage
now lives at
[`research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md`](research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md)
and makes first-session sensory/signal repair the next Codex-local remediation
gate. Treat older B5, command-console, walking-hub, and live-link docs as
reference/history unless explicitly reopened or linked from the roadmap.)

---

## Read order for any new session

1. **[`research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md`](research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md)** — canonical WTA roadmap, identity contract, design guide, and implementation checklist.
2. **[`research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`](research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md)** — imported full game-map source input distilled into the roadmap's 2026-05-26 lock.
3. **[`research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md`](research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md)** — official 28-archetype player panel triage and next `/goal` implementation prompt.
4. **[`COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md`](COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md)** — current-state lock for the playable game baseline.
5. **[`STEAM_VISION.md`](STEAM_VISION.md)** — strategy hub. Lane lock, pitch, design north stars, fork resolutions, timeline.
6. **[`PHASE_1_PLAN.md`](PHASE_1_PLAN.md)** — historical slice sequencer plus current baseline update.
7. **[`WORLD_ASCENSION_SPINE.md`](WORLD_ASCENSION_SPINE.md)** — long-arc fiction + save schema v18 + zone-unlock structure.

The roadmap plus this index is the load-bearing product surface. For Codex
execution work, also read `AGENTS.md`, `AI_TEAM_OPERATING_MODEL.md`, and
`CODEX_EXECUTION_CONTRACT.md`.

---

## Current official state (2026-05-26)

The current playable game is the combined What Turns Above prototype in
`src/reimagined/`. This working tree adds the 2026-05-26 full-map roadmap
implementation on top of the earlier accepted `main` baseline.

The code baseline is:

- `src/main.tsx` mounts `src/reimagined/App.tsx` by default.
- `?legacy=1` mounts the previous app for reference and legacy visual QA.
- `src/reimagined/sim/` is the current pure TypeScript sim core.
- `scripts/first-cycle-proof.ts` is the current first-cycle milestone harness.
- `scripts/reimagined-balance-proof.ts` is the current deterministic WTA
  balance/proof harness for the expanded roadmap layer.
- `scripts/visual-qa-reimagined.ts` is the current prototype visual QA matrix.
- `scripts/visual-qa.ts` remains the legacy production matrix through
  `?legacy=1`.

The canonical roadmap and design guide is
[`research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md`](research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md).
It owns the current roadmap ordering, identity contract, missing locks,
standout pattern bank, source-of-truth integrity gate, and implementation
checklist. The 2026-05-26 full game-map plan has been imported as
[`research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`](research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md)
and distilled into the roadmap's Full Game Map Lock. It ranks first-cycle
telemetry and pacing proof ahead of route quantity, Conditions, Watershed, or
Above Engine scope.

Current accepted behavior includes the first-session crank loop, fixer jobs,
above-the-fold upgrades, drops, equipment, loadout frames, routes, Height,
Insight, post-route low-allocation Refinery, Workshop projects, global rigs,
Light, Charge, Cogs, Major Expedition prestige,
offline progress, migration from legacy prototype keys, settings/reduced motion,
Stats, readability cleanup, stabilized next-action guidance, route-return
summary cards and physical Stage handoff, Charge-route Next Action steering,
Route Loop escalation to stronger affordable routes, Max Rate refinery reserves
for route launch costs, equipment/rig/project compare previews, reset confirmation,
early tab simplification, crank anti-spam tuning, a real Turns Above cycle-2
speed hook, the full optional Workbench / Calibration Layer with five short
puzzles, capped route-local speed/quality/choice/stability/preview outcomes,
operator gear identity, prestige memory choices, Atlas fragments, mastery
automation, one bounded Works Posture slot with Balanced, Survey, Lamplight,
and Foundry states after Route Memory proves machine memory, and a
state-reactive Gearwell Stage with route spine, reservoirs,
rig sockets, title art, Pumphouse panel plate, route-return raster backplate,
project plates, route-return stamp, ascend-ready charge posture, and
cycle-memory marks.

The 2026-05-25 expanded roadmap layer adds The Works Ledger, one slow
Calibration Rail, capped expedition residue, bounded Sump mastery, Atlas clue
proof, deterministic anomalies, Gearwell anomaly reflection, manual overclock,
Route Duration Chamber, attention-pressure audit, allocation grammar, formula
source rows, density controls, checksumed save export, Progression Museum,
audio hook keys, first Major Expedition completion report, glossary coverage,
Crown Intake route family, Charge Condenser, Operator / Frame Identity,
automation composer v3, Quiet Hours / Dim Machine Mode, Capture mode,
mobile/Steam Deck readability proof, local QA instrumentation, dark-pattern
audit, and closed-beta readiness truth rows. It remains local-first and does
not claim public deployed URL proof, final external assets, or human fun.

The latest local implementation milestone completes the repo-doable 2026-05-26
full-map lock: first-cycle telemetry export, prototype-compressed pacing
classification, route registry/topology/autopsy, Major Expedition ceremony,
Route Memory primer, second-run comparison, automation audit/reserves/stop
conditions, inventory pressure and auto-salvage spec, Pressure Drain,
Switchback Relay, Gearwell state checklist, Conditions/Seals, Watershed proof,
and an Above Engine BigNumber spike. Current reimagined pacing remains
explicitly classified as prototype-compressed rather than full-game 60-120
minute tuning. The post-proof Echo layer is deliberately narrow: Watershed files
Echoes only after the high-ceiling resource proof passes, and Echoes add small
tier 1-2 route compression rather than a full new economy. The next validation
milestone is still external evidence:
public/live-link smoke on a deployed URL, real human closed-beta playtest
evidence, and final manual visual or audio asset production. Fix only
Codex-verified issues from those gates before adding broader systems.

---

## Tree

```
docs/
├── INDEX.md                                ← you are here
├── STEAM_VISION.md                         ← HUB: strategy
├── PHASE_1_PLAN.md                         ← HUB: slice sequencer
├── WORLD_ASCENSION_SPINE.md                ← HUB: lore + save schema
├── AI_TEAM_OPERATING_MODEL.md              ← LIVE: peer AI collaboration model
├── CODEX_EXECUTION_CONTRACT.md             ← LIVE: Codex proof and workflow contract
├── VISUAL_QA.md                            ← LIVE: screenshot/layout harness
├── STEAM_EA_READINESS_SELF_EVALUATION.md   ← LIVE: Codex EA-blocker iteration log
│
├── slices/                                 ← active slice specs (Codex /goal targets)
├── design/                                 ← active design briefs (Claude.ai + current image/video generation targets)
├── workstreams/                            ← cross-cutting locks (audio, retention, caps, automation)
├── research/                               ← point-in-time analyses + locked decisions
└── archive/                                ← shipped/superseded historical artifacts
    ├── prompts/                            ← briefs sent to other AIs (no longer live)
    └── shipped-slices/                     ← past slice prompts (Codex already executed)
```

---

## Top level (always-loaded reference)

| File | Role |
|---|---|
| [`research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md`](research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md) | **PRIMARY ROADMAP** — canonical WTA identity contract, design guide, implementation checklist, missing-locks ledger, standout pattern bank, and roadmap integrity gate. |
| [`research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`](research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md) | Imported source input plus current local implementation status for the full vertical Gearwell map, phase order, route-family expansion plan, BigNumber proof warning, and immediate 15-ticket backlog distilled into the primary roadmap. |
| [`research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md`](research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md) | Official 28-archetype player panel triage, issue disposition matrix, phased remediation roadmap, and paste-ready `/goal` prompt for the next Codex implementation pass. |
| [`STEAM_VISION.md`](STEAM_VISION.md) | Hub — strategy, lane lock, pitch, fork resolutions, realistic timeline. |
| [`PHASE_1_PLAN.md`](PHASE_1_PLAN.md) | Hub — Phase 1 slice sequencing (0.7 → 0.13). Banner at top notes what's shipped. |
| [`WORLD_ASCENSION_SPINE.md`](WORLD_ASCENSION_SPINE.md) | Hub — long-arc fiction, 3-tier roadmap, save schema v18. |
| [`AI_TEAM_OPERATING_MODEL.md`](AI_TEAM_OPERATING_MODEL.md) | Live peer operating model across Codex, GPT 5.5 Pro Extended, Claude Opus 4.7 / Claude Code, Claude.ai Design, and Gemini / Google AI Studio. |
| [`CODEX_EXECUTION_CONTRACT.md`](CODEX_EXECUTION_CONTRACT.md) | Live Codex proof contract: repo truth, dirty-tree consolidation, iteration floors, tool gates, verification ladders, and final reporting. |
| [`VISUAL_QA.md`](VISUAL_QA.md) | Live visual QA harness runbook, failure taxonomy, canonical screenshots/report contract, and limits. |
| [`COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md`](COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md) | **OFFICIAL CURRENT-STATE LOCK** for the combined Codex CLI + Claude Opus 4.7 playable prototype. |
| [`research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md`](research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md) | **LIVE** - high-volume Antigravity / Gemini 3.5 Flash surrogate first-cycle protocol, evidence rules, personas, prompt, and Codex triage threshold. |
| [`LIVE_LINK_PLAYTEST_GATE.md`](LIVE_LINK_PLAYTEST_GATE.md) | **LOCKED** - first external validation milestone. Defines when a public browser link is safe for Feedback Friday-style testing and when the project is still too early. |
| [`EA_FIRST_SESSION_PLAYTEST_PACKET_2026_05_12.md`](EA_FIRST_SESSION_PLAYTEST_PACKET_2026_05_12.md) | **LIVE 2026-05-14** - first-session 15/60/120 minute playtest packet, telemetry export instructions, pass/fail gates before more hub-zone art, and corrected 60-minute Companion Habitat expectations. |
| [`COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md`](COMMAND_CONSOLE_FIRST_SESSION_PLAYTEST_2026_05_12.md) | **HISTORICAL 2026-05-22** - superseded by the reimagined first-cycle gate; retained for `?commandConsole=1` archaeology unless explicitly reopened. |
| [`HYBRID_ROADMAP_2026_05_07.md`](HYBRID_ROADMAP_2026_05_07.md) | **PARTIALLY SUPERSEDED 2026-05-17 (deepened v1.2)** — shipped provenance for Drops + Companions slices 0.14–0.23. **CtS walkable shell framing KILLED v1.2.** Drops + Companions mechanics survive into new direction; hub framing does not. Path B + v1.2 reopen Pure NGU rejection, two-family ceiling, BigNumber rejection, +49% cap, mid-2027 timeline, CtS shell, and cozy lane positioning. |
| [`CREATIVE_DIRECTION_2026_05_17.md`](CREATIVE_DIRECTION_2026_05_17.md) | **LOCKED v1.2 2026-05-17 evening** — Creative direction reboot. Public game title locked: **"What Turns Above."** 6-tier world gradient locked: The Works → The Gears → Risers/Vents → Horizon/Rainline/Mist → Reaches/Crown/Veil → Beyond. Player starts in The Works (industrial slum at bottom of The Gearwell). Walkable hub KILLED; menu-heavy NGU-style interface. Cozy lane dropped as constraint. Path B NGU-depth scope reopened. Next proof = [`slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`](slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md), then Steam capsule master under "What Turns Above" + The Works register. |
| [`CODEX_V12_SYNC_2026_05_17.md`](CODEX_V12_SYNC_2026_05_17.md) | **SYNC LOG 2026-05-17 evening** — Codex read-confirmation, stale-reference scan, six-tier slice-ladder rebuild draft, walkable-hub code disposition recommendation, Phaser ambient-backdrop wording draft, and pending cleanup queue for the v1.2 "What Turns Above" pivot. |
| [`HUB_VISUAL_DESIGN_DIRECTION.md`](HUB_VISUAL_DESIGN_DIRECTION.md) | **SUPERSEDED 2026-05-17** by `CREATIVE_DIRECTION_2026_05_17.md` — was LOCKED 2026-05-09 (side-on parallax outdoors + 3/4 cutaway diorama interiors). Mechanical contracts of shipped V-series slices remain intact; new direction replaces the visual architecture for future work. Retain for "why we pivoted" archaeology. |
| [`STEAM_EA_READINESS_SELF_EVALUATION.md`](STEAM_EA_READINESS_SELF_EVALUATION.md) | Live append-only log of Codex EA-blocker iterations. Latest verdict at bottom. |

---

## `slices/` — active slice specs

Codex `/goal` targets. Each spec is rigorously written: acceptance criteria, in/out of scope, fallback conditions, forbidden stops.

| File | Status | Purpose |
|---|---|---|
| [`slices/SLICE_V26_INTRO_AUDIT_REMEDIATION.md`](slices/SLICE_V26_INTRO_AUDIT_REMEDIATION.md) | SHIPPED 2026-05-27 | First-3-min intro fix pass - 17 sub-tasks from 2026-05-27 4-agent playtest swarm (refund/unplayable/colorblind-fail/offensive convergent verdict). |
| [`slices/SLICE_V27_INTRO_VIDEO_GAP_PASS.md`](slices/SLICE_V27_INTRO_VIDEO_GAP_PASS.md) | SHIPPED 2026-05-27 | 8 sub-tasks closing the V26-missed gaps from the 2026-05-27 video-evidence critique (refunder / skipper / streamer / tonal). Ambient motion, world-tonal anchors, feedback-moment animation. |
| [`slices/SLICE_0_13_ASCENSION_SPINE.md`](slices/SLICE_0_13_ASCENSION_SPINE.md) | SHIPPED 2026-05-06 | Save schema v17→v18, full-screen default, diegetic atlas, atlas panel, first-route carryover. Master spec retained as post-ship reference. |
| [`slices/SLICE_0_13_PARALLEL_PROMPTS.md`](slices/SLICE_0_13_PARALLEL_PROMPTS.md) | In flight | Sibling deliverables (Greenline postcard + Miri lines) that ship via panel fallbacks until they land. |
| [`slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md`](slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md) | SHIPPED before 2026-05-08 | First hybrid slice. Save schema v18→v20, drop engine, pity counter, route-return hook, cap-enforced `getActiveDropModifiers`, starter drop defs, and simulator assertions. Implementation evidence: `af8c5ca`. |
| [`SLICE_HUB_M1_ZONE_REGISTRY.md`](SLICE_HUB_M1_ZONE_REGISTRY.md) | SHIPPED 2026-05-07 | Hub Model C M1. Six-zone registry, static fallback plates, current-zone save/load, and panel triggers. |
| [`SLICE_HUB_M2_AVATAR_WALK_INTERACTION.md`](SLICE_HUB_M2_AVATAR_WALK_INTERACTION.md) | SHIPPED 2026-05-08 | Hub Model C M2. Avatar placeholder, click-to-walk, deferred interactable actions, reduced-motion instant path, and one-shot zone labels. |
| [`SLICE_HUB_M3_ZONE_VISUAL_REACTIVITY_BINDING.md`](SLICE_HUB_M3_ZONE_VISUAL_REACTIVITY_BINDING.md) | SHIPPED 2026-05-08 | Hub Model C M3. Zone-scoped visual asset coverage, reaction filtering, and high-risk surface tests. |
| [`SLICE_HUB_M4_NPC_ANCHORS_DOCK_ATLAS_POSTCARDS.md`](SLICE_HUB_M4_NPC_ANCHORS_DOCK_ATLAS_POSTCARDS.md) | SHIPPED 2026-05-08 | Hub Model C M4. Derived NPC recognition, Sister dock gate, and text-only postcard ledger/rack contracts. |
| [`SLICE_HUB_M5_POLISH_PERF_AUDIO_COHABITATION.md`](SLICE_HUB_M5_POLISH_PERF_AUDIO_COHABITATION.md) | SHIPPED 2026-05-08 | Hub Model C M5. Zone lifecycle diagnostics, audio cohabitation contract, and store screenshot candidate metadata. |
| [`slices/SLICE_0_11A_ROUTES_PROJECTS_DENSITY.md`](slices/SLICE_0_11A_ROUTES_PROJECTS_DENSITY.md) | SHIPPED 2026-05-08 | Routes/projects density wave: five routes, five projects, archive/condition support, Miri lines, text-only reactions. |
| [`slices/SLICE_0_11B_PRIMERS_SEALS_DENSITY.md`](slices/SLICE_0_11B_PRIMERS_SEALS_DENSITY.md) | SHIPPED 2026-05-08 | Primers/seals density wave: five primers, three seals, archive/condition support, companion placeholder weights, Miri lines, text-only reactions. |
| [`slices/SLICE_0_11C_CONDITIONS_REMAINDER_DENSITY.md`](slices/SLICE_0_11C_CONDITIONS_REMAINDER_DENSITY.md) | SHIPPED 2026-05-08 | Conditions/remainder density wave: five routes, five projects, three primers, three seals, archive/condition support, hybrid gap-fill data, 50 tagged Miri lines, text-only reactions, cap/balance assertions, and browser boot proof. |
| [`slices/SLICE_0_15_DROP_ROSTER_TABLES.md`](slices/SLICE_0_15_DROP_ROSTER_TABLES.md) | SHIPPED 2026-05-08 | Full non-visual Drops roster: 24 canonical IDs, six set tables, route-specific drop tables, cap assertions, and v20 legacy starter normalization. |
| [`slices/SLICE_0_16_DISPATCH_LOCKER_REVEALS.md`](slices/SLICE_0_16_DISPATCH_LOCKER_REVEALS.md) | SHIPPED 2026-05-08 | Text-only Dispatch Locker and drop reveals: save-backed locker state, pure equip/reveal helpers, placeholder UI, and deferred audio cue hook. |
| [`slices/SLICE_0_17_DROPS_POLISH_QA.md`](slices/SLICE_0_17_DROPS_POLISH_QA.md) | SHIPPED 2026-05-08 | Final non-visual Drops hardening: cozy route-find copy, return-summary integration, reduced-motion variants, and QA guardrails. |
| [`slices/SLICE_0_18_COMPANION_SIM_FOUNDATION.md`](slices/SLICE_0_18_COMPANION_SIM_FOUNDATION.md) | SHIPPED 2026-05-08 | Companion simulation foundation: v21 save namespace, deterministic discovery RNG, capped bond progress, displayed slots, codex completion bonuses, and simulator cap assertions. |
| [`slices/SLICE_0_19_COMPANION_ROSTER_TABLES.md`](slices/SLICE_0_19_COMPANION_ROSTER_TABLES.md) | SHIPPED 2026-05-08 | Companion first-ship roster and tables: 12 companion records, habitat metadata, route-context discovery weights, primer/condition gap-fill coverage, and cap assertions. |
| [`slices/SLICE_0_20_HABITAT_CODEX_UI.md`](slices/SLICE_0_20_HABITAT_CODEX_UI.md) | SHIPPED 2026-05-08 | Text-only Companion Habitat/Codex UI: Glowhouse/Plaza placeholder habitats, displayed companions, codex grid, reveal cards, panel state, and CSS-only reveal fades. |
| [`slices/SLICE_0_21_COMPANION_POLISH_QA.md`](slices/SLICE_0_21_COMPANION_POLISH_QA.md) | SHIPPED 2026-05-08 | Companion polish + QA: cozy copy helper, text-only Habitat/Codex polish, reduced-motion fallback, cap assertions, and final companion-loop QA. |
| [`slices/SLICE_0_22_ATLAS_EVIDENCE_POSTCARDS.md`](slices/SLICE_0_22_ATLAS_EVIDENCE_POSTCARDS.md) | SHIPPED 2026-05-08 | Atlas Evidence + Postcards: v22 worldEvidence/sisterScenesSeen migration, text-only evidence ledger, postcard accumulation, Dock/Atlas handoff, and visual-lane placeholder contract. |
| [`slices/SLICE_0_23_SISTER_RECOGNITION_CHAIN.md`](slices/SLICE_0_23_SISTER_RECOGNITION_CHAIN.md) | SHIPPED 2026-05-09 | Sister Recognition Chain: scene queue, evidence-reactive lines, and v22 `sisterScenesSeen` consumption. |
| [`slices/SLICE_V1_HUD_CHROME_TOKEN_COMPONENT_LIFT.md`](slices/SLICE_V1_HUD_CHROME_TOKEN_COMPONENT_LIFT.md) | SHIPPED 2026-05-09 | Visual codex V1: HUD chrome tokens, shared chrome primitives, live shell replacement, and reveal toast wiring. |
| [`slices/SLICE_V2_HUB_ZONE_PLATE_LIFT.md`](slices/SLICE_V2_HUB_ZONE_PLATE_LIFT.md) | SHIPPED 2026-05-09 | Visual codex V2: five non-Commons hub zone SVG plates, state derivation, and overlay mount anchors. |
| [`slices/SLICE_V3_COMMONS_PLAZA_PLATE_LIFT.md`](slices/SLICE_V3_COMMONS_PLAZA_PLATE_LIFT.md) | SHIPPED 2026-05-09 | Visual codex V3: Commons Plaza Rainline Plate v1 lift into the shared HubZonePlate backdrop system. |
| [`slices/SLICE_V4_TITLE_SCREEN_LOADING_LIFT.md`](slices/SLICE_V4_TITLE_SCREEN_LOADING_LIFT.md) | SKIPPED / ALREADY SHIPPED 2026-05-09 | Visual codex V4 reconciliation: title screen and loading lift already shipped by earlier Claude.ai wire-up plus V3 fallback work. |
| [`slices/SLICE_V5_ATLAS_WORLD_MAP_LIFT.md`](slices/SLICE_V5_ATLAS_WORLD_MAP_LIFT.md) | SKIPPED / ALREADY SHIPPED 2026-05-09 | Visual codex V5 reconciliation: Atlas World Map lift already shipped by earlier Claude.ai wire-up. |
| [`slices/SLICE_V6_DISPATCH_LOCKER_LIFT.md`](slices/SLICE_V6_DISPATCH_LOCKER_LIFT.md) | SHIPPED 2026-05-09 | Visual codex V6: Dispatch Locker flagship lift replacing the 0.16 text-only locker surface. |
| [`slices/SLICE_V7_UNIFIED_REVEAL_FRAME_LIFT.md`](slices/SLICE_V7_UNIFIED_REVEAL_FRAME_LIFT.md) | SHIPPED 2026-05-09 | Visual codex V7: unified rarity frame, drop reveal card, companion reveal card, and App reveal-card mount path. |
| [`slices/SLICE_V8_COMPANION_HABITAT_LIFT.md`](slices/SLICE_V8_COMPANION_HABITAT_LIFT.md) | SHIPPED 2026-05-09 | Visual codex V8: Companion Habitat flagship lift replacing the 0.20 text-only habitat/codex surface. |
| [`slices/SLICE_V9_ATLAS_EVIDENCE_LEDGER_LIFT.md`](slices/SLICE_V9_ATLAS_EVIDENCE_LEDGER_LIFT.md) | SHIPPED 2026-05-09 | Visual codex V9: Atlas Evidence Ledger flagship lift replacing the 0.22 text-only evidence/postcard/sister ledger surface. |
| [`slices/SLICE_V10_SISTER_CHAIN_SCENELET_LIFT.md`](slices/SLICE_V10_SISTER_CHAIN_SCENELET_LIFT.md) | SHIPPED 2026-05-09 | Visual codex V10: Sister-chain anchor scenelet lift mounted at the 0.23 recognition trigger path. |
| [`slices/SLICE_V11_DROP_ICON_MOUNTING_SIZE_PASS.md`](slices/SLICE_V11_DROP_ICON_MOUNTING_SIZE_PASS.md) | SHIPPED 2026-05-09 | Visual codex V11: drop icon runtime mounting plus required icon size pass. |
| [`slices/SLICE_V12_POSTCARD_ART_MOUNTING.md`](slices/SLICE_V12_POSTCARD_ART_MOUNTING.md) | SHIPPED 2026-05-09 | Visual codex V12: Tier 1 postcard raster mounting inside the Atlas Evidence Ledger with blank tier scaffolds. |
| [`slices/SLICE_V13_REDUCED_MOTION_VERIFICATION_PASS.md`](slices/SLICE_V13_REDUCED_MOTION_VERIFICATION_PASS.md) | SHIPPED 2026-05-09 | Visual codex V13: reduced-motion fallback matrix hardening and verification coverage. |
| [`slices/SLICE_V14_VISUAL_REACTIVITY_BINDING_AUDIT.md`](slices/SLICE_V14_VISUAL_REACTIVITY_BINDING_AUDIT.md) | SHIPPED 2026-05-09 | Visual codex V14: visual reactivity fan-out audit across drops, companions, evidence, sister chain, watershed seals, route memory, automation, and finite caps. |
| [`slices/SLICE_V15_COHABITATION_PERF_PASS.md`](slices/SLICE_V15_COHABITATION_PERF_PASS.md) | SHIPPED 2026-05-09 | Visual codex V15: cohabitation, runtime perf, layout-shift, and final visual readiness pass. |
| [`slices/SLICE_V16_COMMONS_PLAZA_BACKDROP_REDO.md`](slices/SLICE_V16_COMMONS_PLAZA_BACKDROP_REDO.md) | SHIPPED 2026-05-11 | Commons Plaza v2 backdrop scaffold: five NB2/Gemini raster plane slots, v1 fallback while planes are missing, lifted state-reactive SVG overlay, Phaser layer cohabitation, and browser smoke proof. |
| [`slices/SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION.md`](slices/SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION.md) | SHIPPED 2026-05-11 | Runtime asset payload optimization: eight drop icons moved to 192/256 WebP derivatives, Tier 1 postcard moved to 384x512 WebP, originals preserved, and V17 target payload reduced by about 81.66 MiB. |
| [`slices/SLICE_V18_FINAL_HOUSEKEEPING.md`](slices/SLICE_V18_FINAL_HOUSEKEEPING.md) | SHIPPED 2026-05-11 | Final reviewability pass: dev-only hub screenshot URL state, repeatable `screenshots:hub` capture script, 30 hub-zone screenshots under `visuals/generated/screenshots/`, stability sweep, build, and browser smoke proof. |
| [`slices/SLICE_V19_TITLE_RAIN_AMBIENCE_MOUNT.md`](slices/SLICE_V19_TITLE_RAIN_AMBIENCE_MOUNT.md) | SHIPPED 2026-05-11 | Existing-asset utilization pass: approved `vid_rain_ambience.webm` mounted on the title screen with Reduced Motion omission, static/SVG fallback retained, targeted/full/build/browser proof. |
| [`slices/SLICE_V20_PROJECT_BOARD_SWITCHYARD_ART_MOUNT.md`](slices/SLICE_V20_PROJECT_BOARD_SWITCHYARD_ART_MOUNT.md) | SHIPPED 2026-05-11 | Existing-asset utilization pass: `project_board_t3_switchyard_active.png` downscaled to a 512 WebP derivative and mounted in the Project Board only after the Switchyard is mapped. |
| [`slices/SLICE_V21_GLOWHOUSE_SKYLIGHTS_ART_MOUNT.md`](slices/SLICE_V21_GLOWHOUSE_SKYLIGHTS_ART_MOUNT.md) | SHIPPED 2026-05-11 | Existing-asset utilization pass: `glowhouse_t3_skylights.png` alpha-recovered/downscaled to a 512 WebP derivative and mounted in the Glowhouse panel only after skylights are patched. |
| [`slices/SLICE_V22_LANTERN_GATE_BEACON_ART_EVALUATION.md`](slices/SLICE_V22_LANTERN_GATE_BEACON_ART_EVALUATION.md) | PARKED 2026-05-11 | Existing-asset utilization evaluation: `lantern_gate_t3_beacon_lit.png` is not runtime-ready because alpha recovery leaves checker artifacts or damages the gate/glow; no mount shipped. |
| [`slices/SLICE_V23_RAINLINE_HUB_MARK_ATLAS_MOUNT.md`](slices/SLICE_V23_RAINLINE_HUB_MARK_ATLAS_MOUNT.md) | SHIPPED 2026-05-12 | Existing-asset utilization pass: `rainline_commons_hub_mark_4k_alpha2.png` cropped/downscaled to a 512 WebP derivative and mounted as a non-diegetic Atlas identity stamp. |
| [`slices/SLICE_V24_PLAYER_PORTRAIT_EVALUATION.md`](slices/SLICE_V24_PLAYER_PORTRAIT_EVALUATION.md) | PARKED 2026-05-12 | Existing-asset utilization evaluation: `portrait_player.jpg` is coherent art but no current surface benefits enough to canonize the player portrait; no mount shipped. |
| [`slices/SLICE_V25_OPENING_CLARITY_COMMAND_CONSOLE_SHELL_LIFT.md`](slices/SLICE_V25_OPENING_CLARITY_COMMAND_CONSOLE_SHELL_LIFT.md) | SHIPPED / FOLLOW-UP TRIAL ACTIVE 2026-05-16 | Opening clarity and command-console shell lift are committed: first Grow pulse, first-ever Market Alley shakedown, Skylights reachability, useful-batch core actions, center-stage hotspot, telemetry probe, and project-effect repair. Follow-up Signal Crew route-check trial is committed as `fd94991`; it is a feel/attention test, not a pass condition. |
| [`slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`](slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md) | IMPLEMENTED 2026-05-17 | First proof gate for the reopened direction: current economy mapping, dual-layer gauges + ledger, one non-combat equipment slot, and number-scale decision report before any new Gearwell hero art. |
| [`slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md`](slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md) | IMPLEMENTED 2026-05-17 | First two-surface Works interlock: route returns store Steam in The Pumphouse, Steam gates a pressure-assisted Workshop conversion, and save v25 persists `steam` plus `works.pumphouse`. |
| [`slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md`](slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md) | PASS WITH FOLLOW-UP RESOLVED 2026-05-19 | One-resource Light/`biomass` soft-cap bridge implemented and curve/legibility reviewed. Follow-up cleanup shipped: Greenhouse effective-rate label, storage-wall reached indicator, and Memory Primer comparison labels. |
| [`slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md`](slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md) | SHIPPED 2026-05-19 | Focused B3 secondary-surface cleanup: effective/raw rate labels, storage-wall escape signal, Memory Primer effective-rate comparisons, Glowhouse preview relabeling, and proof-only QA fixtures. |
| [`slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md`](slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md) | SHIPPED / PASS 2026-05-19 | Numerical soft-cap prestige preview replacing the `"deferred"` placeholder, soft-cap-derived `routeMemory` reward through existing Major Expedition, equipment + Pumphouse branch projection inputs, two-run B4a simulator ladder with deterministic counterfactual at 200m / 480m / 500m, dev-only `qaLight`/`qaRig`/`qaPumphouse` browser-proof fallback. Post-ship grade CLEAN PASS at `docs/research/PATH_B_RECONSULT_2026_05_19.md` turn 6. |
| [`slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md`](slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md) | SHIPPED / PASS 2026-05-19 | First real Charge slice shipped. Adds `charge` as first-class `ResourceId` with v26 → v27 save migration, single-direction Light → Charge generation through existing Major Expedition, Workshop/Gearwell ledger bank-vs-spend choice with observable route-memory reward preview effect, B4a optimizer-choice carryover via equipment, focused two-run simulator ladder + deterministic counterfactual + save/load round-trip. Turn-7 amendments remain honored: no Light-floor bonus, no symmetric Light ↔ Charge loop, and formatter wiring lives at `src/ui/format.ts`. |
| [`slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md`](slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md) | DRAFT 2026-05-19 | Next Path B proof recommended by GPT 5.5 Pro Extended Deep Research: four non-combat rig slots, two saved frames, route-specific manifest drops, compare-to-equipped UI, manifest filter/salvage floor, and deterministic frame-divergence proof before Lore, automation, mandates, deeper Charge, or Decimal migration. |

**RESUME FROM:** V16 Commons Plaza backdrop redo, V17 asset payload optimization, V18 final housekeeping, V19 title rain ambience mount, V20 Project Board switchyard art mount, V21 Glowhouse skylights art mount, and V23 Rainline hub mark Atlas mount are shipped; V22 Lantern Gate beacon art evaluation and V24 player portrait evaluation are parked with no mounts. The screenshot review matrix lives at `visuals/generated/screenshots/` with 30 captures across all six hub zones and five shared plate states. `visuals/generated/video/vid_rain_ambience.webm` is no longer idle; it is mounted only by `src/ui/TitleScreen.tsx`. `visuals/generated/buildings/project_board_t3_switchyard_active.png` is no longer idle; `visuals/generated/runtime/project_board_switchyard_active_512.webp` mounts only in `src/ui/ProjectBoardPanel.tsx` after `map-the-switchyard` is complete. `visuals/generated/buildings/glowhouse_t3_skylights.png` is no longer idle; `visuals/generated/runtime/glowhouse_skylights_512.webp` mounts only in `src/App.tsx` after `patch-glowhouse-skylights` is complete. `visuals/generated/buildings/lantern_gate_t3_beacon_lit.png` remains parked because source alpha/palette cleanup is not runtime-safe enough. `visuals/generated/hub_marks/rainline_commons_hub_mark_4k_alpha2.png` is no longer idle; `visuals/generated/runtime/rainline_commons_hub_mark_512.webp` mounts only in `src/ui/AtlasPanel.tsx` as a non-diegetic Atlas identity stamp. `visuals/generated/portraits/portrait_player.jpg` remains parked because no current surface benefits enough to canonize the player portrait. The five Commons raster PNGs remain external art inputs at `visuals/generated/hub/commons_plaza/plane{1-5}_*.png`; the current paste-ready NB2 package is `docs/design/COMMONS_PLAZA_V2_GEMINI_RASTER_BRIEF.md`. Until those planes land, the live Commons plate intentionally uses the v1 Rainline Plate fallback behind the overlay. Remaining hub-zone briefs (rainline-dock → lantern-gate-plaza → glowhouse-interior → solder-nook-interior → project-board-archive) stay gated on a human Commons playtest verdict.

**To add a new slice:** write the spec as `slices/SLICE_X_Y_NAME.md` mirroring the 0.13 spec's section structure. Then paste the `/goal` directive from the spec's top into Codex.

---

## `workstreams/` — cross-cutting locks

Workstream locks that govern multiple slices. Read before opening any slice that touches the workstream.

| File | Slice gate | Locks |
|---|---|---|
| [`workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md`](workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md) | 0.8 | No VO ever. Contract-backed final masters (not consumer Ultra). 3-track MVP → 10-track 1.0. State-based crossfade. localStorage prefs. |
| [`workstreams/RETENTION_PLAN_2026_05.md`](workstreams/RETENTION_PLAN_2026_05.md) | 0.7b → 0.10 | Slice sequencing post-retention-teardown. 0.7a/0.7b are shipped; 0.10 automation surface is shipped/executed and retained as the workstream lock. |
| [`workstreams/FINITE_CAP_CEILING_0.9.md`](workstreams/FINITE_CAP_CEILING_0.9.md) | 0.9 | Current shipped cap guardrail. Global BigNumber rejection superseded by Path B; keep tests until a focused number-scale slice changes implementation. |
| [`workstreams/REMEMBERED_ROUTINES_0.10.md`](workstreams/REMEMBERED_ROUTINES_0.10.md) | 0.10 | Automation surface. Routine table, Watershed behavior, non-reset rules. |

---

## `research/` — point-in-time analyses & locked decisions

Read on demand; never act on alone. Each represents a decision moment whose outcome is now baked into the hub docs.

| File | Date | Conclusion |
|---|---|---|
| [`research/MARKET_SCAN_2026_05.md`](research/MARKET_SCAN_2026_05.md) | 2026-05-04 | Cozy-idle market scan; comp set + pricing context that drove the hybrid pivot. |
| [`research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`](research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md) | 2026-05-26 | Imported full game-map / implementation plan. Distilled into the primary roadmap's Full Game Map Lock; not a competing source of truth. |
| [`research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md`](research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md) | 2026-05-26 | Official 28-archetype player panel triage. Retargets next Codex-local implementation to first-session sensory/signal repair before broad content expansion. |
| [`research/RETENTION_TEARDOWN_2026_05.md`](research/RETENTION_TEARDOWN_2026_05.md) | 2026-05 | Retention failure modes; fed `workstreams/RETENTION_PLAN_2026_05.md`. |
| [`research/VISUAL_STEAM_READINESS_AUDIT.md`](research/VISUAL_STEAM_READINESS_AUDIT.md) | 2026-05-06 | Art-pipeline gap analysis + readiness status. |
| [`research/BACKDROP_PIVOT_DESIGN_VERDICT.md`](research/BACKDROP_PIVOT_DESIGN_VERDICT.md) | 2026-05-06 | Verdict on untracked v2 plates and capsules; locks `village_hero_v2` path. |
| [`research/DESKTOP_HITTEST_RESEARCH_2026_05.md`](research/DESKTOP_HITTEST_RESEARCH_2026_05.md) | 2026-05-06 | Hit-testing addon research (Slice 0.12). Demoted to post-EA. |
| [`research/DESKTOP_HITTEST_GAUNTLET.md`](research/DESKTOP_HITTEST_GAUNTLET.md) | 2026-05-06 | Acceptance-test contract for Slice 0.12. Companion to RESEARCH doc. |
| [`research/FORK_RESOLUTION_BIGNUMBER.md`](research/FORK_RESOLUTION_BIGNUMBER.md) | 2026-05-04 | Finite-cap fork resolution. Reconfirmed in Slice 0.9. |
| [`research/ASSET_PAYLOAD_AUDIT_2026_05_11.md`](research/ASSET_PAYLOAD_AUDIT_2026_05_11.md) | 2026-05-11 | V17 asset payload audit. Records generated raster inventory, originals-preserved paths, WebP derivative sizes, and the about 81.66 MiB target runtime reduction. |
| [`research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`](research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md) | 2026-05-11 | Lead-designer handoff audit. Ranks usable idle visuals/audio, marks rejected/mismatched assets, separates masters from runtime candidates, and names the next visual/audio production gates. |
| [`research/HUB_ZONE_MECHANICAL_ANSWER_AUDIT_2026_05_12.md`](research/HUB_ZONE_MECHANICAL_ANSWER_AUDIT_2026_05_12.md) | 2026-05-12 | Hub-zone mechanical-answer audit that blocks unsupported art before playtest evidence. |
| [`research/NGU_MENU_UI_RESEARCH_2026_05_12.md`](research/NGU_MENU_UI_RESEARCH_2026_05_12.md) | 2026-05-12 | NGU-style menu-screen research. Recommends a fixed command-console prototype before adding more content to scrollable core panels. |
| [`research/AGENT_WORKFLOW_RESEARCH_2026_05_13.md`](research/AGENT_WORKFLOW_RESEARCH_2026_05_13.md) | 2026-05-13 | Codex, Claude, and GPT skill/capability audit. Recommends peer evidence workflows for command-console progression, efficiency, and success. |
| [`research/COMMAND_CONSOLE_PEER_STRATEGY_PACKET_2026_05_13.md`](research/COMMAND_CONSOLE_PEER_STRATEGY_PACKET_2026_05_13.md) | 2026-05-13 | Shared evidence packet and paste prompts for GPT/Claude peer review of the next command-console agency slice. |
| [`research/CREATIVE_DIRECTION_GPT_ADVERSARIAL_2026_05_17.md`](research/CREATIVE_DIRECTION_GPT_ADVERSARIAL_2026_05_17.md) | 2026-05-17 | GPT 5.5 Pro Extended adversarial pass on `CREATIVE_DIRECTION_2026_05_17.md` v1.0. Verdict: REVISE FIRST. 9 of 10 critiques accepted into v1.1; user selected Path B (NGU scope reopen) as the strategic call. |
| [`research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`](research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md) | 2026-05-17 | B1 number-scale decision report. Compares finite-cap raise, soft-cap bridge, and full BigNumber adoption; recommends soft-cap bridge as the next proof before any whole-stack number migration. |
| [`research/INTERLOCK_PROOF_2026_05_18.md`](research/INTERLOCK_PROOF_2026_05_18.md) | 2026-05-18 | PASSED B1/B2 proof packet with stop-rule tests, screenshot inventory, ledger snapshots, risk notes, and B3 soft-cap bridge authorization. |
| [`research/B3_CURVE_REVIEW_2026_05_19.md`](research/B3_CURVE_REVIEW_2026_05_19.md) | 2026-05-19 | PASS WITH FOLLOW-UP verdict on the B3 Light soft-cap curve/legibility review. Runtime probes approved the curve and required the focused secondary-surface cleanup now shipped in `SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md`. |
| [`research/PATH_B_RECONSULT_2026_05_19.md`](research/PATH_B_RECONSULT_2026_05_19.md) | 2026-05-19 | GPT 5.5 Pro Extended four-turn reconsult on the Path B NGU-depth promise after B1+B2+B3+cleanup ship. Verdict REVISE / PROVE NEXT (8/10). Locks B4 split into B4a Soft-cap Escape Proof → B4b Charge Interlock Proof; defines the B4a contract, simulator floor, seven-redline review checklist, scope-armor handoff sentence, and the narrow hero-art unlock conditional on B4a PASS. |
| [`research/B4A_FIBER_HOOK_REGRESSION_2026_05_19.md`](research/B4A_FIBER_HOOK_REGRESSION_2026_05_19.md) | 2026-05-19 | Non-blocking B4a browser-proof follow-up. Tracks the unavailable React fiber dispatch hook separately from B4a, with the dev-only `qaLight` / `qaRig` / `qaPumphouse` URL-param fallback accepted for the shipped proof. |
| [`research/NGU_FAPI_MECHANICS_DECONSTRUCTION_2026_05_19.md`](research/NGU_FAPI_MECHANICS_DECONSTRUCTION_2026_05_19.md) | 2026-05-19 | GPT 5.5 Pro Extended Deep Research synthesis. Verdict: B4b-era foundation is C, make loadout math real next, B5 Multi-Rig Loadout Proof before Lore/automation/mandates/deeper Charge, and prep Decimal seams now while deferring migration until content requires it. |
| [`research/AI_TEAM_USAGE_REVIEW_2026_05_22.md`](research/AI_TEAM_USAGE_REVIEW_2026_05_22.md) | 2026-05-22 | GPT 5.5 Pro Extended consultation plus Codex review of the current AI/tool setup after the combined-prototype reset. Locks near-term model usage: Codex owns repo proof, GPT ranks product/roadmap choices, Claude reviews specs/diffs for stale or fake systems, Gemini/Antigravity scouts friction and visual readability, and first-cycle playtest evidence outranks new roadmap work. |
| [`research/FIRST_CYCLE_OVERHAUL_2026_05_22.md`](research/FIRST_CYCLE_OVERHAUL_2026_05_22.md) | 2026-05-22 | Codex first-cycle overhaul audit and proof packet. Records ranked blockers, implementation passes, first-cycle milestone timings, browser/visual proof, remaining risks, and the next surrogate plus human playtest scripts. |
| [`research/GEARWELL_VISUAL_IDENTITY_PROOF_2026_05_22.md`](research/GEARWELL_VISUAL_IDENTITY_PROOF_2026_05_22.md) | 2026-05-22 | Codex visual-system proof for the reimagined Gearwell Stage. Records the derived `StageVisualModel`, route spine, reservoirs, rig sockets, project plates, route-return stamp, ascend-ready state, cycle-memory marks, QA states, screenshots, proof commands, and remaining art/ceremony risks. |
| [`research/GEARWELL_ASSET_SALVAGE_AUDIT_2026_05_22.md`](research/GEARWELL_ASSET_SALVAGE_AUDIT_2026_05_22.md) | 2026-05-22 | Current-surface salvage audit for existing scattered Gearwell / What Turns Above visuals. Excludes legacy Rainline/Commons targets, records the scan evidence, classifies runtime candidates versus references/evidence, and ranks the next narrow mounts. |
| [`research/ROUTE_RETURN_VISUAL_PASS_2026_05_22.md`](research/ROUTE_RETURN_VISUAL_PASS_2026_05_22.md) | 2026-05-22 | Codex route-return visual pass. Records the Gemini route-return reference decision, SVG/CSS-only implementation, route spine flash, manifest card, reward handoff, persistent memory mark, reduced-motion still proof, visual QA screenshots, commands run, and remaining risks. |
| [`research/WORKBENCH_V0_1_2026_05_22.md`](research/WORKBENCH_V0_1_2026_05_22.md) | 2026-05-22 | Workbench v0.1 implementation record. Adds sim-owned pressure calibration, route-local capped speed reward, Workbench panel, operator/gloves/ledger identity, Atlas teaser, route-return calibration impact, save schema v3, tests, visual QA, and browser proof. |
| [`research/WORKBENCH_FULL_IMPLEMENTATION_2026_05_22.md`](research/WORKBENCH_FULL_IMPLEMENTATION_2026_05_22.md) | 2026-05-22 | Full Workbench / Calibration Layer implementation record. Covers five puzzle types, capped local rewards, operator gear and tool wear, prestige marks and memory choice, Ascension Atlas fragments, mastery automation, proof commands, risks, and the post-implementation human playtest checklist. |

---

## `archive/` — historical artifacts

Read only for "why did we change direction?" archaeology. Do not act on. Each file has an `> **ARCHIVED**` banner at top.

| Subfolder | Contents |
|---|---|
| [`archive/prompts/`](archive/prompts/) | Briefs sent to other AIs. Mixed live + archived history remains here, but do not treat this folder as the current work queue; use the live slice table and `RESUME FROM` pointer above. |
| [`archive/prompts/artifacts/`](archive/prompts/artifacts/) | Historical Claude.ai design HTML artifacts. Title screen and Atlas wire-up were reconciled by V4/V5 as already shipped/skipped; these artifacts are reference material, not pending work. |
| [`archive/shipped-slices/`](archive/shipped-slices/) | Past slice prompts (0.6, 0.6.5, 0.6.6, 0.7, 0.9, 0.10, 0.11.1, 0.11.2, visual A) — Codex already executed these. Retained for spec-pattern reference when authoring new slices. |
| [`archive/shipped-slices/SLICE_0_14_CLAUDE_AI_WIREUP.md`](archive/shipped-slices/SLICE_0_14_CLAUDE_AI_WIREUP.md) | **ARCHIVED 2026-05-17** — Superseded planning spec; actual 0.14 shipped as `slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md`, and Claude.ai title/Atlas/plate work shipped through V3/V4/V5. |
| [`archive/shipped-slices/SLICE_0_15_AUDIO_ACTIVATION.md`](archive/shipped-slices/SLICE_0_15_AUDIO_ACTIVATION.md) | **ARCHIVED 2026-05-17** — Superseded planning spec; actual 0.15 shipped as `slices/SLICE_0_15_DROP_ROSTER_TABLES.md`, and audio activation shipped through `src/audio/`. |
| [`archive/`](archive/) (top) | `QA_0.7_MAKE_HOME_REACT.md`, `WALKING_LAYER_AUDIT.md`, `STABILIZATION_STRESS_LOG.md` — point-in-time artifacts from earlier slices. |

---

## Current critical path (2026-05-25)

**OFFICIAL BASELINE:** the combined What Turns Above prototype is the current
game. Work from `src/reimagined/` first. The near-term critical path is:

1. Run public/live-link proof on a deployed URL; localhost proof is not enough
   for a public readiness claim.
2. Run real closed-beta human playtests and record friction against the
   deterministic Wall -> diagnosis -> repair -> remembered proof contract.
3. Produce or approve the remaining manual visual/audio assets using the
   existing repo hooks and QA states.
4. Keep the automated verification floor green before any model review,
   deployment, or external testing claim.

## Historical critical path (2026-05-19)

**PATH B NGU DEPTH IS NOW REOPENED. THE GEARWELL NGU GREYBOX AND B2 PUMPHOUSE STEAM INTERLOCK PASSED REVIEW 2026-05-18; B3 LIGHT SOFT-CAP BRIDGE PASSED CURVE/LEGIBILITY REVIEW 2026-05-19 WITH FOLLOW-UP; THE B3 LEGIBILITY CLEANUP SHIPPED 2026-05-19; B4a SOFT-CAP ESCAPE PROOF PASSED 2026-05-19; B4b CHARGE INTERLOCK PROOF SHIPPED / PASS 2026-05-19; GPT 5.5 PRO EXTENDED DEEP RESEARCH LOCKS B5 MULTI-RIG LOADOUT PROOF AS THE NEXT RECOMMENDED PATH B SLICE.** Non-visual Codex track remains complete through 0.23 and visual track through V24/V25-era command-console work; those shipped contracts still matter. B4b (Charge Interlock Proof) is shipped at [`slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md`](slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md): save-backed first-class Charge, v26 → v27 migration, single-direction Light → Charge generation through Major Expedition, Workshop/Gearwell bank-vs-spend route-memory catalyst, equipment carryover into Charge projection, and deterministic two-run ladder proof at 200m / 480m / 500m. Next proof is [`slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md`](slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md): four non-combat rig slots, two saved frames, route-specific manifests, compare UI, and frame-divergence proof. Hero-art gate remains unchanged: B4a PASS unlocks exactly two contrasting Tier-1 / The Works hero composition variants (inside-the-Works mechanical intimacy + vertical Works premise) — capsule master, broad "NGU-tier" marketing claims, tier-4 vista, store-page hero lock, and Charge/Lore canon art remain gated. The old live-link/playtest and Commons art gates still matter but are not the next proof. Older finite-cap, two-family, pure-NGU-rejected, and mid-2027 constraints are historical for shipped work only.

Interlock proof PASSED 2026-05-18 — user verdict on the amended packet at [`research/INTERLOCK_PROOF_2026_05_18.md`](research/INTERLOCK_PROOF_2026_05_18.md) (verdict slot filled at :105; status line at :5) and committed as `46e6fc4`. B3 narrow soft-cap bridge IMPLEMENTED 2026-05-19 (`86e0ac6`) per [`slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md`](slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md) and PASSED CURVE/LEGIBILITY REVIEW WITH FOLLOW-UP 2026-05-19 per [`research/B3_CURVE_REVIEW_2026_05_19.md`](research/B3_CURVE_REVIEW_2026_05_19.md). The focused B3 follow-up cleanup shipped 2026-05-19 (`6892671`) via [`slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md`](slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md): Greenhouse rate label, storage-wall reached indicator, Memory Primer comparison labels, and Glowhouse preview semantics are now explicit. GPT 5.5 Pro Extended four-turn reconsult 2026-05-19 ([`research/PATH_B_RECONSULT_2026_05_19.md`](research/PATH_B_RECONSULT_2026_05_19.md)) returned **REVISE / PROVE NEXT (8/10)** and locked B4 split into B4a (Soft-cap Escape Proof) → B4b (Charge Interlock Proof). B4a shipped and passed post-Codex repo-truth review, and GPT 5.5 Pro Extended turn 6 graded it CLEAN PASS across the seven-redline checklist. B4b is now shipped/pass in repo truth: save-backed first-class Charge, v26 → v27 migration, single-direction Light → Charge minting via Major Expedition, Workshop/Gearwell route-memory catalyst bank/spend surface, equipment projection carryover, deterministic two-run ladder proof, and browser proof through the accepted dev-only `qaLight` / `qaRig` / `qaPumphouse` URL fallback. The React fiber dispatch-hook regression remains tracked separately at [`research/B4A_FIBER_HOOK_REGRESSION_2026_05_19.md`](research/B4A_FIBER_HOOK_REGRESSION_2026_05_19.md) and is not a B4 blocker. Lore/BigNumber remain deferred.

**NON-VISUAL CODEX TRACK COMPLETE THROUGH 0.23. VISUAL CODEX TRACK COMPLETE THROUGH V24. VISUAL QA HARNESS LIVE. COMMAND-CONSOLE USEFUL-BATCH CORE ACTIONS, OPENING ACTION-CLARITY FIXES, CLAUDE DESIGN SHELL LIFT, RAINLINE SCREEN IDENTITY SLICES 1-3, TITLE CONTINUITY, STATION IDENTITIES, PROJECT-EFFECT REPAIR, AND SIGNAL CREW TRIAL ARE COMMITTED ON `main` AS HISTORICAL SHIPPED WORK. LIVE-LINK PLAYTEST GATE REMAINS THE FIRST EXTERNAL VALIDATION MILESTONE AND NOW TARGETS THE REIMAGINED WHAT TURNS ABOVE FIRST-ROUTE LOOP.** Drops, Companions, Atlas Evidence/Postcards, Sister Recognition, flagship visual replacements, chrome, reduced-motion coverage, reactivity fan-out, final cohabitation/perf proof, the Commons Plaza v2 backdrop scaffold, V17 runtime asset optimization, V18 screenshot/reviewability housekeeping, V19 title rain ambience, V20 Project Board switchyard art, V21 Glowhouse skylights art, V22 Lantern Gate beacon art evaluation, V23 Rainline hub mark Atlas mount, V24 player portrait evaluation, and the whole-app `npm.cmd run visual:qa` screenshot/report harness are complete. Remaining EA work: run repeated Antigravity / Gemini 3.5 Flash surrogate first-cycle batches against the current reimagined build, watch whether active-vs-idle prestige feel, mobile Ascend readability, route-return payoff, or Workbench/automation timing fail, apply only the sharpest Codex-verified first-cycle fixes, finish the live-link gate against `LIVE_LINK_PLAYTEST_GATE.md`, audio masters / 0.8b hybrid earcons, final `commons_plate_hero`, `gate_plate`, `patch_set_v1`, station hero plates, `manifest_table`, and `project_board` raster production if the CSS/SVG proof layers pass taste review, Commons raster plane generation from the current NB2 package, Commons human playtest, Steamworks setup, store assets, desktop packaging, content approval, and only surface-specific future asset utilization.

| # | Item | Status |
|---|---|---|
| 1 | Slice 0.13 — Ascension Spine | SHIPPED `6f1ccc3` |
| 2 | EA shipping-blocker hardening pass (Codex /goal, 16 iterations) | SHIPPED through `5778d75` |
| 3 | Slice 0.7a (ambient cadence) | SHIPPED — cues render, suppress, and count in balance |
| 4 | Slice 0.7b (archive/condition visuals) | SHIPPED — code at `src/village/visualState.ts` already derives archives/conditions into visual state hash + asset list (verified 2026-05-07 via subagent audit) |
| 5 | Greenline postcard + Miri lines | Visual/dialogue workstream — fallbacks already shipped (postcard SHIPPED `b9c46ee`) |
| 6 | Audio activation (Slice 0.8) | Locked but not started — see [`workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md`](workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md) |
| 7 | Title screen v1 — Claude.ai artifact | RECONCILED / ALREADY SHIPPED 2026-05-09 by V4; no current codex wire-up is pending. `title_screen_v1_patched.html` remains archive reference only. |
| 8 | Atlas world map v1 — Claude.ai artifact | RECONCILED / ALREADY SHIPPED 2026-05-09 by V5; no current codex wire-up is pending. `atlas_map_v1_raw.html` remains archive reference only. |
| 9 | **Hybrid roadmap LOCKED 2026-05-07** | Drops + Companions hybrid pivot. See [`HYBRID_ROADMAP_2026_05_07.md`](HYBRID_ROADMAP_2026_05_07.md). Triggers revisions to STEAM_VISION/PHASE_1_PLAN/WORLD_ASCENSION_SPINE/FINITE_CAP_CEILING (subagent in flight 2026-05-07). |
| 10 | Slice 0.14 — Drops Sim Foundation | SHIPPED before 2026-05-08 - implementation evidence `af8c5ca`; current drop and cap tests pass. See [`slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md`](slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md). |
| 11 | 5 flagship Claude.ai design prompts | HISTORICAL visual-codex pacing. Runtime lifts shipped through V15; future design work is gated by Commons/playtest verdict rather than this old prompt queue. |
| 12 | Slice 0.11a - Routes + Projects Density | SHIPPED 2026-05-08 - added five routes, five projects, six archive records, two Rainline Conditions, 50 tagged Miri lines, route drop hooks, text-only visual-state markers, cap/balance assertions, and browser boot proof. See [`slices/SLICE_0_11A_ROUTES_PROJECTS_DENSITY.md`](slices/SLICE_0_11A_ROUTES_PROJECTS_DENSITY.md). |
| 13 | Slice 0.11b - Primers + Seals Density | SHIPPED 2026-05-08 - added five Memory Primers, three Watershed Seals, five Signal Archive records, two Rainline Conditions, companion placeholder weights, 50 tagged Miri lines, text-only visual-state markers, cap/balance assertions, and browser boot proof. See [`slices/SLICE_0_11B_PRIMERS_SEALS_DENSITY.md`](slices/SLICE_0_11B_PRIMERS_SEALS_DENSITY.md). |
| 14 | Slice 0.11c - Conditions + Remainder Density | SHIPPED 2026-05-08 - added five routes, five projects, three Memory Primers, three Watershed Seals, five Signal Archive records, four Rainline Conditions, 0.11a-0.11c drop-hook coverage, 0.11b-0.11c companion placeholder weights, 50 tagged Miri lines, text-only visual-state markers, cap/balance assertions, and browser boot proof. See [`slices/SLICE_0_11C_CONDITIONS_REMAINDER_DENSITY.md`](slices/SLICE_0_11C_CONDITIONS_REMAINDER_DENSITY.md). |
| 15 | Slice 0.15 - Drop Roster + Tables | SHIPPED 2026-05-08 - 24 canonical Drop IDs, six sets, route drop-table differentiation, cap assertions, no-bump v20 legacy starter normalization, full suite/build/balance/browser proof. See [`slices/SLICE_0_15_DROP_ROSTER_TABLES.md`](slices/SLICE_0_15_DROP_ROSTER_TABLES.md). |
| 16 | Slice 0.16 - Dispatch Locker + Reveals | SHIPPED 2026-05-08 - text-only locker/reveal UI, additive v20 locker state, pure helpers, CSS-only fades, deferred silent audio hook, full suite/build/balance/browser proof. See [`slices/SLICE_0_16_DISPATCH_LOCKER_REVEALS.md`](slices/SLICE_0_16_DISPATCH_LOCKER_REVEALS.md). |
| 17 | Slice 0.17 - Drops polish + QA | SHIPPED 2026-05-08 - cozy route-find copy, drop-found return-summary integration, explicit reduced-motion locker behavior, focused QA tests, full suite/build/balance/browser proof. See [`slices/SLICE_0_17_DROPS_POLISH_QA.md`](slices/SLICE_0_17_DROPS_POLISH_QA.md). |
| 18 | Slice 0.18 - Companion Sim Foundation | SHIPPED 2026-05-08 - v21 save namespace, deterministic starter discovery RNG, anti-AFK bond cap, three displayed slots, codex completion bonuses, and simulator cap assertions. See [`slices/SLICE_0_18_COMPANION_SIM_FOUNDATION.md`](slices/SLICE_0_18_COMPANION_SIM_FOUNDATION.md). |
| 19 | Slice 0.19 - Companion Roster + Tables | SHIPPED 2026-05-08 - 12 companion records, habitat metadata, route-context discovery weights, primer/condition gap-fill coverage, cap assertions, full suite/build/balance/browser proof. See [`slices/SLICE_0_19_COMPANION_ROSTER_TABLES.md`](slices/SLICE_0_19_COMPANION_ROSTER_TABLES.md). |
| 20 | Slice 0.20 - Habitat/Codex UI | SHIPPED 2026-05-08 - text-only Glowhouse/Commons Plaza habitats, three displayed companion placeholders, codex grid, reveal cards, save-backed companion UI state, full suite/build/balance/browser proof. See [`slices/SLICE_0_20_HABITAT_CODEX_UI.md`](slices/SLICE_0_20_HABITAT_CODEX_UI.md). |
| 21 | Slice 0.21 - Companion Polish + QA | SHIPPED 2026-05-08 - cozy companion presentation helper, text-only Habitat/Codex polish, reduced-motion CSS fallback, static placeholder guardrails, cap assertions, full suite/build/balance/browser proof. See [`slices/SLICE_0_21_COMPANION_POLISH_QA.md`](slices/SLICE_0_21_COMPANION_POLISH_QA.md). |
| 22 | Slice 0.22 - Atlas Evidence + Postcards | SHIPPED 2026-05-08 - v22 world evidence migration, text-only evidence ledger/postcard surfaces, Dock/Atlas handoff, full suite/build/balance/browser proof. See [`slices/SLICE_0_22_ATLAS_EVIDENCE_POSTCARDS.md`](slices/SLICE_0_22_ATLAS_EVIDENCE_POSTCARDS.md). |
| 23 | Slice 0.23 - Sister Recognition Chain | SHIPPED 2026-05-09 - text-only scene queue, evidence-reactive Sister lines, save-backed `sisterScenesSeen` dismissal, Atlas/Dock placeholder contracts, full suite/build/balance/browser proof. See [`slices/SLICE_0_23_SISTER_RECOGNITION_CHAIN.md`](slices/SLICE_0_23_SISTER_RECOGNITION_CHAIN.md). |
| 24 | Slice V16 - Commons Plaza Backdrop Redo | SHIPPED 2026-05-11 - feature-flagged Commons v2 stack, five pending NB2/Gemini raster plane slots, v1 fallback, lifted SVG overlay, Phaser layer cohabitation, full suite/build/browser proof. See [`slices/SLICE_V16_COMMONS_PLAZA_BACKDROP_REDO.md`](slices/SLICE_V16_COMMONS_PLAZA_BACKDROP_REDO.md). |
| 25 | Slice V17 - Asset Payload Optimization | SHIPPED 2026-05-11 - eight wired drop PNGs replaced by 192/256 WebP runtime derivatives, Tier 1 postcard replaced by a 384x512 WebP, originals preserved under `_originals/`, payload audit filed, full suite/build/browser proof. See [`slices/SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION.md`](slices/SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION.md). |
| 26 | Slice V18 - Final Housekeeping And Screenshot Capture | SHIPPED 2026-05-11 - dev-only hub screenshot query overrides, repeatable `npm.cmd run screenshots:hub` script, 30 screenshot artifacts under `visuals/generated/screenshots/`, three full-suite stability passes, build proof, and browser smoke proof. See [`slices/SLICE_V18_FINAL_HOUSEKEEPING.md`](slices/SLICE_V18_FINAL_HOUSEKEEPING.md). |
| 27 | Slice V19 - Title Rain Ambience Mount | SHIPPED 2026-05-11 - mounted approved `vid_rain_ambience.webm` on the title screen as a muted ambience layer, omitted it under Reduced Motion, retained static/SVG fallback, and verified targeted/full/build/browser proof. See [`slices/SLICE_V19_TITLE_RAIN_AMBIENCE_MOUNT.md`](slices/SLICE_V19_TITLE_RAIN_AMBIENCE_MOUNT.md). |
| 28 | Slice V20 - Project Board Switchyard Art Mount | SHIPPED 2026-05-11 - downscaled `project_board_t3_switchyard_active.png` from 2.5 MB to a 46 KB 512 WebP derivative, mounted it only after `map-the-switchyard` completes, retained image-failure fallback, and verified targeted/full/build/browser proof. See [`slices/SLICE_V20_PROJECT_BOARD_SWITCHYARD_ART_MOUNT.md`](slices/SLICE_V20_PROJECT_BOARD_SWITCHYARD_ART_MOUNT.md). |
| 29 | Slice V21 - Glowhouse Skylights Art Mount | SHIPPED 2026-05-11 - alpha-recovered/downscaled `glowhouse_t3_skylights.png` from 2.7 MB to a 36 KB 512 WebP derivative, mounted it only after `patch-glowhouse-skylights` completes, retained image-failure fallback, and verified targeted/full/build/browser proof. See [`slices/SLICE_V21_GLOWHOUSE_SKYLIGHTS_ART_MOUNT.md`](slices/SLICE_V21_GLOWHOUSE_SKYLIGHTS_ART_MOUNT.md). |
| 30 | Slice V22 - Lantern Gate Beacon Art Evaluation | PARKED 2026-05-11 - evaluated `lantern_gate_t3_beacon_lit.png`; no mount because derivative probes either retained baked checkerboard in enclosed arch/cable regions or damaged glow/detail during alpha cleanup. See [`slices/SLICE_V22_LANTERN_GATE_BEACON_ART_EVALUATION.md`](slices/SLICE_V22_LANTERN_GATE_BEACON_ART_EVALUATION.md). |
| 31 | Slice V23 - Rainline Hub Mark Atlas Mount | SHIPPED 2026-05-12 - cropped/downscaled `rainline_commons_hub_mark_4k_alpha2.png` from 14.2 MB to a 48 KB 512 WebP derivative, mounted it as a non-diegetic Atlas map identity stamp, retained text/failure fallback, and verified targeted/full/build/browser proof. See [`slices/SLICE_V23_RAINLINE_HUB_MARK_ATLAS_MOUNT.md`](slices/SLICE_V23_RAINLINE_HUB_MARK_ATLAS_MOUNT.md). |
| 32 | Slice V24 - Player Portrait Evaluation | PARKED 2026-05-12 - evaluated `portrait_player.jpg`; no mount because Settings/Credits/title/avatar surfaces do not currently need a player identity portrait and mounting it would over-canonize the player. See [`slices/SLICE_V24_PLAYER_PORTRAIT_EVALUATION.md`](slices/SLICE_V24_PLAYER_PORTRAIT_EVALUATION.md). |
| 33 | Command-console useful-batch core actions | SHIPPED 2026-05-15 `cef81dc` - Core Convert/Pack now requests useful objective/route/project batches, helper text states the actual click result, telemetry records requested batches and delivered units, Workshop max actions remain intact, and the next proof is the three-session human command-console gate. |
| 34 | Claude Design command-console shell lift + opening action clarity | SHIPPED 2026-05-15 `cef81dc` + repair `9b933b0` - `?commandConsole=1` uses the accepted Claude Design "rainproof community dispatch desk" hierarchy: compact resource rail, large village stage, contextual right panel, bottom action queue, slate station shortcuts, manifest route card, crew-lantern in-progress state, return causality chain, civic project payoff, and mobile two-deck layout. The opening shell carries the action-clarity fixes: bottom action queue as canonical loop surface, station shortcuts separated from core actions, starter biomass from first Grow, first-ever Market Alley shakedown, first Skylights reachability, and project-effect Cost/Effect/Build readability. |
| 35 | Claude Rainline Screen Identity first slice | SHIPPED 2026-05-15 `90bbd44` - `?commandConsole=1` now derives a typed world-stage identity from existing state for fresh Commons, dispatch-ready Lantern Gate, route-in-progress cord/pylons/rain, route-return crates/door/puddle, project-ready chalk/ladder/plans, and completed-project patches from save-backed project ids. Proof: `test-results/visual-qa/latest/summary.md`, `test-results/visual-qa/latest/screenshots/`, focused derivation/reduced-motion tests, in-app browser smoke, and build. Remaining dependency: final `gate_plate` and `patch_set_v1` raster assets are not mounted yet; this pass ships CSS/SVG proof overlays instead. |
| 36 | Claude Rainline Screen Identity title continuity | SHIPPED 2026-05-15 `7a47ec1` - title/start now declares `TITLE_RAINLINE_COMMONS`, layers a code-native Rainline Commons plate over the existing runtime title/rain ambience, keeps New/Continue behavior unchanged, lights restrained extra lantern/amber cues for returning saves, preserves reduced-motion still identity, and adds fresh/returning title captures to visual QA. Proof: `test-results/visual-qa/latest/summary.md`, `test-results/visual-qa/latest/screenshots/desktop-720p__title.png`, `test-results/visual-qa/latest/screenshots/desktop-720p__title-returning.png`, mobile title capture, browser smoke, focused tests, broader tests, build, and `git diff --check`. Remaining dependency: final `commons_plate_hero` raster art is not mounted yet; this pass ships the faithful CSS/SVG proof layer. |
| 37 | Claude Rainline Screen Identity first-session station identities | SHIPPED 2026-05-15 `e7b40c8` - command-console station focus derives typed backplates for `STATION_GLOWHOUSE`, `STATION_WORKSHOP_INTERIOR`, `PROJECT_BOARD_ARCHIVE`, and `ROUTE_MANIFEST_GATE`. Glowhouse uses wet glass/trays/mint biological cues; Solder Nook uses pegboard, solder lamp, steam vent, and crate stack for Convert/Pack; Project Board uses dry paper, tacks, twine, and chalk; Route Manifest uses table, route stamp, cord, gate ring, and amber sign-off only when ready. Visual QA captures station identity states across desktop/tablet/mobile. Remaining dependency: final station and surface raster plates are not mounted yet; this pass ships CSS/SVG proof layers only. |
| 38 | Signal Crew route-check trial | SHIPPED AS TRIAL 2026-05-16 `fd94991` - Manual Signal Crew / Lantern Check is mounted inside the active-route Crew Lantern block after the first route return. It is hidden on the first-ever Market Alley shakedown, only shortens the active route timer, records playtest telemetry, persists active-route state in save v23, and does not change rewards, drops, chance rewards, or route costs. It is a feel/attention test, not a first-session pass condition. |
| 39 | Slice B4a - Soft-cap Escape Proof | SHIPPED / PASS 2026-05-19 - Numerical soft-cap prestige preview, soft-cap-derived `routeMemory` reward through Major Expedition, equipment and Pumphouse branch projection inputs, two-run B4a ladder with counterfactual, QA URL-param browser-proof fallback, and post-Codex F1/F3/S2 fixes are in repo truth. GPT 5.5 Pro Extended turn 6 (2026-05-19) post-ship grade: CLEAN PASS across all seven redlines and seven failure patterns. B4b is now shipped/pass in row 40. |
| 40 | Slice B4b - Charge Interlock Proof | SHIPPED / PASS 2026-05-19 - First real Charge slice is in repo truth: `charge` is a first-class `ResourceId`/`ResourceBag`/finite-cap/formatter resource, save schema is v27 with v26 migration, Major Expedition mints Charge from Light soft-cap pressure, Workshop/Gearwell shows current/projected Charge with bank-vs-spend controls, route-memory catalyst spend changes the projected reward, equipment affects the Charge projection, and the B4b two-run ladder passes deterministic counterfactual + save/load persistence at 200m / 480m / 500m Light. Scope armor held: no Light-floor bonus, no Charge-driven Light feedback, no new reset verb, no Lore, no BigNumber, and no global strategy optimization. |
| 41 | Slice B5 - Multi-Rig Loadout Proof | DRAFT 2026-05-19 - Next Path B proof from `research/NGU_FAPI_MECHANICS_DECONSTRUCTION_2026_05_19.md`: make loadout math real with four non-combat rig slots, two saved frames, route-specific manifest drops, compare UI, and deterministic frame-divergence proof before Lore, Work Orders, Mandates, deeper Charge, or Decimal migration. |

**Manual/external blockers** (not Codex-doable without new inputs): Antigravity / Gemini 3.5 Flash surrogate run artifacts from the current reimagined build, later real human first-cycle verdict when available, deployed public live link for Feedback Friday-style testing, fresh-profile deployed-link smoke, audio masters / 0.8b hybrid earcons, final `commons_plate_hero` / `gate_plate` / `patch_set_v1` / station hero / `manifest_table` / `project_board` raster production, Commons raster plane generation, Commons human playtest verdict, Steamworks setup, store assets, desktop packaging, and content approval. Companion Habitat should be treated as long-tail/post-Memory-Primer evidence, not a normal 60-minute gate. See [`LIVE_LINK_PLAYTEST_GATE.md`](LIVE_LINK_PLAYTEST_GATE.md), [`research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md`](research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md), [`research/FIRST_CYCLE_OVERHAUL_2026_05_22.md`](research/FIRST_CYCLE_OVERHAUL_2026_05_22.md), and the last section of [`STEAM_EA_READINESS_SELF_EVALUATION.md`](STEAM_EA_READINESS_SELF_EVALUATION.md).

---

## Conventions

- **New slice spec** → write to `slices/SLICE_X_Y_NAME.md`. Add an entry in this index under `slices/`.
- **New workstream lock** → write to `workstreams/`. Add an entry under `workstreams/`.
- **New research / audit / decision lock** → write to `research/`. Add an entry under `research/`.
- **Demoting a doc** → move its body to `archive/` (use `git mv` to preserve history); strip the body from the live doc, leave a one-paragraph banner pointing at the archive path.
- **Hub doc structural change** → update this index in the same commit.
- **Cross-references** are repo-relative paths (e.g., `docs/slices/SLICE_X.md`), not relative-to-current-file paths. Keeps Codex grep-friendly.
- **Never delete a superseded doc.** Archive it. The "why we pivoted" trail is cheap context.
- **No file over 300 lines** (project rule). Long specs split into a parent + child sections.

---

## For Codex /goal authors

When writing a new `slices/SLICE_X.md` spec, mirror the structure of [`slices/SLICE_0_13_ASCENSION_SPINE.md`](slices/SLICE_0_13_ASCENSION_SPINE.md):

1. `/goal` directive at the top, ready to paste.
2. **Reference docs** line listing the hub docs plus `docs/CODEX_EXECUTION_CONTRACT.md`.
3. Sub-tasks numbered S1, S2, … with explicit acceptance criteria each.
4. **In-scope** and **Out-of-scope** sections (the latter is a guardrail).
5. **Iteration floor** (minimum number of /goal passes).
6. **Forbidden stops** (e.g., "good enough", "design work needed", "test infra too complex").
7. **Verification rigor** mapped to the contract's proof ladder (tests, build, balance, browser, `visual:qa`, live-link proof, or `git diff --check` as relevant).
8. **Self-evaluation report requirement** at end of run.

The spec doc plus `docs/CODEX_EXECUTION_CONTRACT.md` IS the contract. Codex will iterate against it until every acceptance criterion is green or only named external/manual blockers remain.
