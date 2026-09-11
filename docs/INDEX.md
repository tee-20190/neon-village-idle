# docs/ — Navigation Index

**Single entry point for the What Turns Above docs tree.** Read this first; every
other doc is reachable from here.

Last updated: 2026-06-09 (**canon reset**: 61 pre-pivot / shipped docs moved to
`docs/archive/` with banners; this index rewritten lean. **OFFICIAL CURRENT
STATE:** the combined **What Turns Above** prototype is the playable game
baseline. Default runtime enters `src/reimagined/App.tsx` through
`src/main.tsx`; the previous app is legacy reference through `?legacy=1`.)

---

## Reader entry points

[README](../README.md) explains setup and capabilities.
[Development history](DEVELOPMENT.md) summarizes decisions with commit evidence;
[verification](VERIFICATION.md) records the September 2026 maintenance checks.
This portfolio preparation pass does not change the gameplay roadmap below.

## Read order for any new session

1. **[`research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md`](research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md)** — PRIMARY ROADMAP: canonical WTA identity contract, design guide, implementation checklist.
2. **[`research/PLAYTEST_PANEL_2026_05_27_VS_05_26_DIFF.md`](research/PLAYTEST_PANEL_2026_05_27_VS_05_26_DIFF.md)** — latest playtest-panel evidence: what improved after V26/V27, what still blocks (first-cycle pacing).
3. **[`COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md`](COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md)** — current-state lock for the playable baseline.
4. **[`STEAM_VISION.md`](STEAM_VISION.md)** — strategy hub: lane lock, pitch, north stars, timeline.
5. **[`WORLD_ASCENSION_SPINE.md`](WORLD_ASCENSION_SPINE.md)** — long-arc fiction + save schema + tier structure.

For Codex execution work, also read `AGENTS.md`,
[`AI_TEAM_OPERATING_MODEL.md`](AI_TEAM_OPERATING_MODEL.md), and
[`CODEX_EXECUTION_CONTRACT.md`](CODEX_EXECUTION_CONTRACT.md).

---

## Current official state

- `src/main.tsx` mounts `src/reimagined/App.tsx` by default; `?legacy=1` mounts
  the previous app for reference and legacy visual QA.
- `src/reimagined/sim/` is the current pure TypeScript sim core. There is no
  Phaser in the current baseline (legacy only).
- Proof harnesses: `scripts/first-cycle-proof.ts` (first-cycle milestones),
  `scripts/reimagined-balance-proof.ts` (deterministic balance),
  `scripts/visual-qa-reimagined.ts` (visual QA matrix; `scripts/visual-qa.ts`
  covers legacy via `?legacy=1`).
- For the full inventory of shipped systems, read
  [`COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md`](COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md)
  plus the primary roadmap's implementation checklist — this index no longer
  restates it.
- **Known truth:** first-cycle pacing is explicitly classified
  prototype-compressed (≈4–10 min) rather than the full-game 60–120 minute
  target. This is the standing steam-refunder REFUND blocker per the 05-27
  panel diff.

---

## Current critical path (2026-06-09)

1. **Live-link proof on a deployed URL** — localhost is insufficient for any
   public readiness claim. Gate doc:
   [`LIVE_LINK_PLAYTEST_GATE.md`](LIVE_LINK_PLAYTEST_GATE.md). Push `main`
   first: GPT 5.5 Pro Extended reads `origin/main` only.
2. **First-cycle pacing rebalance** — rebalance first-cycle math until
   `npm.cmd run first-cycle:proof` reports `full-game-target` mode. Evidence:
   [`research/PLAYTEST_PANEL_2026_05_27_VS_05_26_DIFF.md`](research/PLAYTEST_PANEL_2026_05_27_VS_05_26_DIFF.md).
3. **Real human closed-beta playtests** — record friction against the
   Wall → diagnosis → repair → remembered proof contract.
4. **Manual visual/audio asset production** via existing repo hooks and QA
   states.
5. **Keep the automated verification floor green** before any model review,
   deployment, or external-testing claim.

**Path B status:** B1 greybox, B2 Pumphouse interlock, B3 soft-cap bridge (+
legibility cleanup), B4a soft-cap escape, and B4b Charge interlock are all
shipped/passed (2026-05-17 → 05-19).
[`slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md`](slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md)
is the next Path B proof, queued behind items 1–2 above. Detailed B-series
provenance lives in the slice specs and
[`research/PATH_B_RECONSULT_2026_05_19.md`](research/PATH_B_RECONSULT_2026_05_19.md).

---

## Tree

```
docs/
├── INDEX.md                                ← you are here
├── STEAM_VISION.md                         ← HUB: strategy
├── WORLD_ASCENSION_SPINE.md                ← HUB: lore + save schema
├── CREATIVE_DIRECTION_2026_05_17.md        ← LOCKED: WTA direction reboot (v1.2)
├── AI_TEAM_OPERATING_MODEL.md              ← LIVE: peer AI collaboration model
├── CODEX_EXECUTION_CONTRACT.md             ← LIVE: Codex proof and workflow contract
├── VISUAL_QA.md                            ← LIVE: screenshot/layout harness
│
├── slices/                                 ← active slice specs (V26+, B-series)
├── workstreams/                            ← cross-cutting locks
├── research/                               ← point-in-time analyses + locked decisions
└── archive/                                ← shipped/superseded historical artifacts
    └── shipped-slices/                     ← executed slice specs (0.x, V1–V25, …)
```

---

## Top level (live docs)

| File | Role |
|---|---|
| [`STEAM_VISION.md`](STEAM_VISION.md) | Hub — strategy, lane lock, pitch, fork resolutions, timeline. |
| [`WORLD_ASCENSION_SPINE.md`](WORLD_ASCENSION_SPINE.md) | Hub — long-arc fiction, tier roadmap, save schema. |
| [`CREATIVE_DIRECTION_2026_05_17.md`](CREATIVE_DIRECTION_2026_05_17.md) | **LOCKED v1.2** — WTA direction reboot. Title locked "What Turns Above"; 6-tier gradient (The Works → … → Beyond); walkable hub killed; Path B NGU-depth scope reopened. |
| [`AI_TEAM_OPERATING_MODEL.md`](AI_TEAM_OPERATING_MODEL.md) | Live peer operating model: Codex, GPT 5.5 Pro Extended, Claude Code, Claude.ai Design, Gemini. |
| [`CODEX_EXECUTION_CONTRACT.md`](CODEX_EXECUTION_CONTRACT.md) | Live Codex proof contract: repo truth, dirty-tree first, iteration floors, verification ladders. |
| [`VISUAL_QA.md`](VISUAL_QA.md) | Live visual QA harness runbook, failure taxonomy, report contract. |
| [`COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md`](COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md) | **OFFICIAL CURRENT-STATE LOCK** for the combined playable prototype. |
| [`LIVE_LINK_PLAYTEST_GATE.md`](LIVE_LINK_PLAYTEST_GATE.md) | **LOCKED** — first external validation milestone; targets the reimagined WTA first-route loop. |
| [`STEAM_EA_READINESS_SELF_EVALUATION.md`](STEAM_EA_READINESS_SELF_EVALUATION.md) | Live append-only log of Codex EA-blocker iterations. Latest verdict at bottom. |
| [`STEAM_PAGE_READINESS_P0.md`](STEAM_PAGE_READINESS_P0.md) | Steam page readiness P0 checklist. |

---

## `slices/` — active slice specs

Codex `/goal` targets. Executed pre-pivot specs (0.x series, V1–V25, hub M1–M5)
are archived under [`archive/shipped-slices/`](archive/shipped-slices/).

| File | Status | Purpose |
|---|---|---|
| [`slices/SLICE_V26_INTRO_AUDIT_REMEDIATION.md`](slices/SLICE_V26_INTRO_AUDIT_REMEDIATION.md) | SHIPPED 2026-05-27 | First-3-min intro fix pass — 17 sub-tasks from the 2026-05-27 4-agent playtest swarm. |
| [`slices/SLICE_V27_INTRO_VIDEO_GAP_PASS.md`](slices/SLICE_V27_INTRO_VIDEO_GAP_PASS.md) | SHIPPED 2026-05-27, awaiting live-link proof | 8 sub-tasks closing V26-missed gaps: ambient motion, world-tonal anchors, feedback-moment animation. |
| [`slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`](slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md) | IMPLEMENTED 2026-05-17 | First Path B proof: economy mapping, dual-layer gauges, one non-combat equipment slot, number-scale decision report. |
| [`slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md`](slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md) | IMPLEMENTED 2026-05-17 | First two-surface Works interlock: Steam storage, pressure-assisted conversion, save v25. |
| [`slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md`](slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md) | PASS W/ FOLLOW-UP RESOLVED 2026-05-19 | One-resource Light soft-cap bridge, curve/legibility reviewed. |
| [`slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md`](slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md) | SHIPPED 2026-05-19 | B3 secondary-surface cleanup: rate labels, storage-wall signal, comparison labels. |
| [`slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md`](slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md) | SHIPPED / PASS 2026-05-19 | Numerical soft-cap prestige preview, routeMemory reward, two-run ladder + counterfactual. GPT post-ship grade: CLEAN PASS. |
| [`slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md`](slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md) | SHIPPED / PASS 2026-05-19 | First-class Charge resource, v26→v27 migration, Light→Charge via Major Expedition, bank-vs-spend catalyst. |
| [`slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md`](slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md) | DRAFT 2026-05-19 | Next Path B proof: four non-combat rig slots, two saved frames, route-specific manifests, frame-divergence proof. |

**To add a new slice:** write the spec as `slices/SLICE_X_Y_NAME.md` mirroring
the archived 0.13 spec's structure
([`archive/shipped-slices/SLICE_0_13_ASCENSION_SPINE.md`](archive/shipped-slices/SLICE_0_13_ASCENSION_SPINE.md)),
then paste the `/goal` directive into Codex. Add a row here in the same commit.

---

## `workstreams/` — cross-cutting locks

| File | Slice gate | Locks |
|---|---|---|
| [`workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md`](workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md) | 0.8 | No VO ever. Contract-backed final masters. 3-track MVP → 10-track 1.0. State-based crossfade. |
| [`workstreams/RETENTION_PLAN_2026_05.md`](workstreams/RETENTION_PLAN_2026_05.md) | 0.7b → 0.10 | Post-retention-teardown sequencing; retained as workstream lock. |
| [`workstreams/FINITE_CAP_CEILING_0.9.md`](workstreams/FINITE_CAP_CEILING_0.9.md) | 0.9 | Shipped cap guardrail. Global BigNumber rejection superseded by Path B; keep tests until a number-scale slice changes implementation. |
| [`workstreams/REMEMBERED_ROUTINES_0.10.md`](workstreams/REMEMBERED_ROUTINES_0.10.md) | 0.10 | Automation surface: routine table, Watershed behavior, non-reset rules. |

---

## `research/` — point-in-time analyses & locked decisions

Read on demand; never act on alone. Each represents a decision moment whose
outcome is baked into the hub docs. Key live entries first:

| File | Date | Conclusion |
|---|---|---|
| [`research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md`](research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md) | LIVE | **PRIMARY ROADMAP** — canonical identity contract, design guide, checklist, roadmap integrity gate. |
| [`research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`](research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md) | 2026-05-26 | Imported full game-map plan, distilled into the roadmap's Full Game Map Lock; not a competing source of truth. |
| [`research/PLAYTEST_PANEL_2026_05_27_VS_05_26_DIFF.md`](research/PLAYTEST_PANEL_2026_05_27_VS_05_26_DIFF.md) | 2026-05-27 | Panel diff after V26/V27: 8 archetypes improved, 0 regressed; first-cycle pacing remains the refund blocker. Per-archetype reports in [`research/PLAYTEST_PANEL_2026_05_27/`](research/PLAYTEST_PANEL_2026_05_27/). |
| [`research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md`](research/PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md) | 2026-05-26 | 28-archetype panel triage that drove V26/V27. |
| [`research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md`](research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md) | 2026-05-22 | Surrogate first-cycle playtest protocol, evidence rules, personas, triage threshold. |
| [`research/AI_TEAM_USAGE_REVIEW_2026_05_22.md`](research/AI_TEAM_USAGE_REVIEW_2026_05_22.md) | 2026-05-22 | Locked near-term model usage: Codex owns repo proof, GPT ranks roadmap, Claude reviews specs/diffs, Gemini scouts friction. |
| [`research/NGU_FAPI_MECHANICS_DECONSTRUCTION_2026_05_19.md`](research/NGU_FAPI_MECHANICS_DECONSTRUCTION_2026_05_19.md) | 2026-05-19 | GPT Deep Research: make loadout math real next (→ B5); prep Decimal seams, defer migration. |
| [`research/PATH_B_RECONSULT_2026_05_19.md`](research/PATH_B_RECONSULT_2026_05_19.md) | 2026-05-19 | GPT four-turn reconsult: REVISE / PROVE NEXT (8/10); locked B4a → B4b split and hero-art unlock conditions. |
| [`research/B4A_FIBER_HOOK_REGRESSION_2026_05_19.md`](research/B4A_FIBER_HOOK_REGRESSION_2026_05_19.md) | 2026-05-19 | Non-blocking: React fiber dispatch hook unavailable; dev-only `qaLight`/`qaRig`/`qaPumphouse` URL fallback accepted. |
| [`research/B3_CURVE_REVIEW_2026_05_19.md`](research/B3_CURVE_REVIEW_2026_05_19.md) | 2026-05-19 | PASS WITH FOLLOW-UP on B3 soft-cap curve/legibility. |
| [`research/INTERLOCK_PROOF_2026_05_18.md`](research/INTERLOCK_PROOF_2026_05_18.md) | 2026-05-18 | PASSED B1/B2 proof packet; B3 authorization. |
| [`research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`](research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md) | 2026-05-17 | B1 number-scale decision: soft-cap bridge before any whole-stack migration. |
| [`research/CREATIVE_DIRECTION_GPT_ADVERSARIAL_2026_05_17.md`](research/CREATIVE_DIRECTION_GPT_ADVERSARIAL_2026_05_17.md) | 2026-05-17 | GPT adversarial pass on direction v1.0 → v1.1; user selected Path B. |
| [`research/FIRST_CYCLE_OVERHAUL_2026_05_22.md`](research/FIRST_CYCLE_OVERHAUL_2026_05_22.md) | 2026-05-22 | First-cycle overhaul audit: ranked blockers, milestone timings, proof packet. |
| [`research/GEARWELL_VISUAL_IDENTITY_PROOF_2026_05_22.md`](research/GEARWELL_VISUAL_IDENTITY_PROOF_2026_05_22.md) | 2026-05-22 | Visual-system proof for the reimagined Gearwell Stage (StageVisualModel, QA states). |
| [`research/GEARWELL_ASSET_SALVAGE_AUDIT_2026_05_22.md`](research/GEARWELL_ASSET_SALVAGE_AUDIT_2026_05_22.md) | 2026-05-22 | Salvage audit of existing WTA visuals; ranks next narrow mounts. |
| [`research/ROUTE_RETURN_VISUAL_PASS_2026_05_22.md`](research/ROUTE_RETURN_VISUAL_PASS_2026_05_22.md) | 2026-05-22 | Route-return visual pass implementation record. |
| [`research/WORKBENCH_V0_1_2026_05_22.md`](research/WORKBENCH_V0_1_2026_05_22.md) | 2026-05-22 | Workbench v0.1 implementation record. |
| [`research/WORKBENCH_FULL_IMPLEMENTATION_2026_05_22.md`](research/WORKBENCH_FULL_IMPLEMENTATION_2026_05_22.md) | 2026-05-22 | Full Workbench / Calibration Layer implementation record. |
| [`research/NGU_MENU_UI_RESEARCH_2026_05_12.md`](research/NGU_MENU_UI_RESEARCH_2026_05_12.md) | 2026-05-12 | NGU-style menu-screen research that fed the menu-heavy direction. |
| [`research/AGENT_WORKFLOW_RESEARCH_2026_05_13.md`](research/AGENT_WORKFLOW_RESEARCH_2026_05_13.md) | 2026-05-13 | Codex/Claude/GPT capability audit; peer evidence workflows. |
| [`research/MARKET_SCAN_2026_05.md`](research/MARKET_SCAN_2026_05.md) | 2026-05-04 | Cozy-idle market scan; comp set + pricing context (pre-pivot input). |
| [`research/RETENTION_TEARDOWN_2026_05.md`](research/RETENTION_TEARDOWN_2026_05.md) | 2026-05 | Retention failure modes; fed the retention workstream. |
| [`research/FORK_RESOLUTION_BIGNUMBER.md`](research/FORK_RESOLUTION_BIGNUMBER.md) | 2026-05-04 | Finite-cap fork resolution (historical; Path B reopened investigation). |
| Older audits (visual readiness, backdrop pivot, desktop hit-test, asset payload, unused assets, hub-zone mechanics, command-console packets) | 2026-05-06 → 05-13 | Pre-pivot / hub-era inputs. Retained in `research/` as point-in-time records; their direction-level conclusions are superseded by `CREATIVE_DIRECTION_2026_05_17.md`. |

---

## `archive/` — historical artifacts

Read only for "why did we change direction?" archaeology. Do not act on. Each
file has an `> **ARCHIVED**` banner at top.

**2026-06-09 canon-reset sweep:** 61 docs archived — all 0.x and V1–V25 slice
specs (→ [`archive/shipped-slices/`](archive/shipped-slices/)), the five
walkable-hub M-slices, hub/Rainline direction docs, command-console playtest
packets, sync logs, the Phase 1 sequencer, the hybrid roadmap, and the Commons
Plaza design briefs (→ [`archive/`](archive/)).

| Subfolder | Contents |
|---|---|
| [`archive/shipped-slices/`](archive/shipped-slices/) | Executed slice specs (0.x series, V1–V25, and older). Spec-pattern reference when authoring new slices. |
| [`archive/prompts/`](archive/prompts/) | Briefs sent to other AIs; historical Claude.ai design artifacts under `prompts/artifacts/`. Not a work queue. |
| [`archive/`](archive/) (top) | Superseded direction docs, hub-era gameplans, sync logs, point-in-time QA artifacts. |

---

## Conventions

- **New slice spec** → write to `slices/SLICE_X_Y_NAME.md`. Add an entry in this index under `slices/`.
- **New workstream lock** → write to `workstreams/`. Add an entry under `workstreams/`.
- **New research / audit / decision lock** → write to `research/`. Add an entry under `research/`.
- **Demoting a doc** → `git mv` to `archive/` (preserves history); prepend an `> **ARCHIVED <date>** — <reason>` banner; fix inbound links outside `archive/`.
- **Hub doc structural change** → update this index in the same commit.
- **Cross-references** are repo-relative paths (e.g., `docs/slices/SLICE_X.md`), not relative-to-current-file paths. Keeps Codex grep-friendly.
- **Never delete a superseded doc.** Archive it. The "why we pivoted" trail is cheap context.
- **No file over 300 lines** (project rule). Long specs split into a parent + child sections.

---

## For Codex /goal authors

When writing a new `slices/SLICE_X.md` spec, mirror the structure of
[`archive/shipped-slices/SLICE_0_13_ASCENSION_SPINE.md`](archive/shipped-slices/SLICE_0_13_ASCENSION_SPINE.md):

1. `/goal` directive at the top, ready to paste.
2. **Reference docs** line listing the hub docs plus `docs/CODEX_EXECUTION_CONTRACT.md`.
3. Sub-tasks numbered S1, S2, … with explicit acceptance criteria each.
4. **In-scope** and **Out-of-scope** sections (the latter is a guardrail).
5. **Iteration floor** (minimum number of /goal passes).
6. **Forbidden stops** (e.g., "good enough", "design work needed", "test infra too complex").
7. **Verification rigor** mapped to the contract's proof ladder (tests, build, balance, browser, `visual:qa`, live-link proof, or `git diff --check` as relevant).
8. **Self-evaluation report requirement** at end of run.

The spec doc plus `docs/CODEX_EXECUTION_CONTRACT.md` IS the contract. Codex
will iterate against it until every acceptance criterion is green or only named
external/manual blockers remain.
