> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.23 - Sister Recognition Chain

**Status:** SHIPPED 2026-05-09.
**Position in critical path:** Final non-visual hybrid slice after Atlas Evidence + Postcards.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `docs/slices/SLICE_0_22_ATLAS_EVIDENCE_POSTCARDS.md`.
**Execution model:** Codex `/goal` bundled run. Non-visual Sister Recognition behavior only.

---

## Objective

Ship the saved, text-only Sister Recognition Chain that consumes the v22 `sisterScenesSeen` namespace. The chain unlocks after the first Watershed Seal purchase, derives pending recognition scenes from `GameState` + `worldEvidence`, renders queue/dismiss UI inside existing Atlas/Dock surfaces, and updates Sister ambient lines so she reacts to evidence without implying playable Greenline content.

This slice does **not** add final Sister art, portraits, sprites, scenelet illustrations, relationship systems, schedules, romance, new NPCs, Greenline gameplay, new save version, or audio masters.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.23 (Sister Recognition Chain) per docs/slices/SLICE_0_23_SISTER_RECOGNITION_CHAIN.md. Ship text-only scene queue, evidence-reactive Sister lines, save-backed sisterScenesSeen dismissal, Atlas/Dock placeholder UI contracts, no new visual assets, no audio masters, no save-version bump, targeted tests, full suite, build, balance sim, browser boot, docs/INDEX final status, and self-evaluation. Do not stop on missing Sister art, sprites, scenelets, Greenline gameplay, or audio.
```

---

## Iteration floor

The floor is every acceptance criterion in S1-S6 green. Floor = ceiling.

---

## In-scope leverage areas

1. Sister scene definitions and pure eligibility helpers (S1)
2. Save-backed `sisterScenesSeen` acknowledgement/dismissal helpers (S2)
3. Atlas Evidence Ledger text-only Sister queue surface (S3)
4. Rainline Dock / NPC line binding for evidence-reactive Sister copy (S4)
5. Guardrails, audio hook placeholders, and verification gates (S5)
6. Documentation, self-evaluation, commit hygiene, and goal completion audit (S6)

---

## Out-of-scope

- Final Sister art, portraits, sprites, silhouette components, or scenelet illustrations.
- New top-level panels. Extend Atlas Evidence and Rainline Dock surfaces.
- Relationship systems, schedules, gifts, romance, quests, or additional villagers.
- Greenline gameplay or travel. The Greenline remains a locked preview.
- New save schema version. v22 already contains `sisterScenesSeen`.
- Audio files or Lyria masters. Hookable cue keys or TODO wording only.
- Large refactors. Additive only unless an acceptance test cannot pass otherwise.

---

## Asset-path contract

All Sister Recognition surfaces are text-only placeholders: labeled rectangles, plain rows, button-stack panels, initials/stamps, and CSS-only fades. They must expose stable replacement contracts so the visual lane can swap in Sister scenelet art later without changing the sim/data contract. Do not import new images, generate prompts, or add sprite/audio dependencies.

---

## Sub-tasks

### S1. Sister recognition definitions and eligibility

**Spec.** Add a pure content/sim helper layer for the three v22 `SisterSceneId` values: `sister.dock_first_watershed`, `sister.first_evidence_line`, and `sister.greenline_warning`. Eligibility is derived from the first Watershed Seal purchase plus `worldEvidence` state. The first scene is the anchor after the first seal; the evidence scene reacts to filed route evidence; the Greenline warning reacts to the locked Greenline preview.

**Acceptance criteria:**
- [x] Definitions cover all three existing `SisterSceneId` values.
- [x] Each definition has stable ID, title, trigger type, line, body copy, zone target, visual replacement kind, and hookable cue key.
- [x] First recognition remains locked until at least one Watershed Seal has been purchased.
- [x] Evidence scene eligibility depends on saved/derived evidence, not hard-coded elapsed time.
- [x] Greenline scene eligibility depends on the locked Greenline preview and never describes Greenline as playable.
- [x] Helper has no React, Phaser, DOM, asset-loading, or audio imports.

### S2. Save-backed scene queue and dismissal

**Spec.** Consume `sisterScenesSeen` without bumping `SAVE_VERSION`. Add helpers that derive pending scenes and mark a scene seen. Unknown IDs are already dropped in v22 normalization; this slice must prove the seen queue round-trips and duplicates are not stored.

**Acceptance criteria:**
- [x] `SAVE_VERSION` remains 22.
- [x] Initial state still starts with `sisterScenesSeen: []`.
- [x] Pending queue excludes already seen scenes and preserves definition order.
- [x] Acknowledge/dismiss helper only records currently eligible scene IDs.
- [x] Dismissing the same scene twice does not duplicate IDs.
- [x] Save/load tests prove `sisterScenesSeen` round-trips and malformed scene IDs are dropped.

### S3. Text-only Atlas Sister Recognition UI

**Spec.** Extend the existing Atlas Evidence surface with a Sister Recognition block. It should show locked, pending, and seen states; render the current scene as a text-only scenelet placeholder; expose dismiss/replay controls where appropriate; and use CSS-only fade classes that respect reduced-motion.

**Acceptance criteria:**
- [x] Atlas renders a Sister Recognition block without creating a new top-level panel.
- [x] Rows expose stable `data-sister-scene-id`, `data-sister-scene-status`, `data-trigger-type`, and `data-replacement-kind` attributes.
- [x] Pending scene placeholder is text-only and exposes `data-audio-cue-key`.
- [x] Dismiss button calls the save-backed acknowledgement handler for the intended scene only.
- [x] Reduced-motion disables reveal animation while preserving content.
- [x] UI tests cover locked, pending, dismissed/seen, and Greenline warning states.

### S4. Dock and NPC evidence-reactive lines

**Spec.** Update the Rainline Dock and Sister ambient line contract so Sister reacts to the recognition chain and Atlas evidence state. Phaser remains text/rectangle only. Sister must not appear before the first Watershed is complete, and her recognition line must not imply a playable destination.

**Acceptance criteria:**
- [x] Sister anchor remains hidden before first Watershed completion.
- [x] Dock copy reports Sister recognition locked before the first seal purchase.
- [x] Dock copy reports pending/seen Sister recognition after the first seal purchase.
- [x] Sister ambient line changes based on pending scene / evidence / Greenline preview state.
- [x] Existing Miri lines and NPC recognition events remain intact.
- [x] Village tests cover pre-Watershed, post-Watershed-before-seal, post-seal pending, and seen-scene states.

### S5. Guardrails, audio hooks, and balance stability

**Spec.** Add regression guardrails for the non-visual scope and keep the slice behaviorally inert for balance. Recognition scenes may expose cue keys for future `0.8b` audio, but missing audio files must not block. Balance sim should remain unchanged except for textual state fields.

**Acceptance criteria:**
- [x] No new visual asset imports, prompt files, scenelet image dependencies, Sister sprite dependencies, or audio file dependencies are required.
- [x] Sister scene placeholders expose hookable cue keys or documented TODOs for future earcons.
- [x] Source guardrail tests prove Sister recognition helpers have no React/Phaser/DOM imports.
- [x] Balance simulator remains green and aggregate modifier ceiling remains `<= +49%`.
- [x] Existing Atlas Evidence, Dispatch Locker, Companion Habitat, and NPC tests remain green.

### S6. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.23 shipped status and a completion note for the non-visual Codex track. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [x] `docs/INDEX.md` marks 0.23 shipped.
- [x] `docs/INDEX.md` states that the non-visual Codex track through 0.23 is complete, with remaining EA work limited to dev-only or visual/audio lanes.
- [x] Targeted Sister, save, AtlasPanel, and VillageScene tests pass.
- [x] `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] `npm.cmd run balance:sim` passes.
- [x] Browser boot check passes with no console errors.
- [x] Self-evaluation covers iterations, leverage areas, forks, pattern fit, save proof, overpromise guardrail, pre-existing breakage, acceptance count, placeholder surfaces, and cap math.
- [x] Slice commit subject includes `SLICE_0_23`.

---

## Forbidden stops

- "Sister art is missing." No. Ship text-only placeholders.
- "Scenelet illustrations are missing." No. Use labeled rectangles and copy.
- "Greenline is not playable." Correct, and the copy must say so.
- "Audio masters are missing." No. Wire cue keys or TODOs only.
- "A new panel would be cleaner." No. Use existing Atlas/Dock surfaces.
- "Save schema needs v23." No. Use v22 `sisterScenesSeen`.
- "Refactor would be cleaner." No. Additive only unless an acceptance test cannot pass.

---

## Verification rigor

1. Targeted Vitest files for Sister recognition, save/load, AtlasPanel, and VillageScene.
2. Full suite: `npm.cmd run test`.
3. Build: `npm.cmd run build`.
4. Balance report: `npm.cmd run balance:sim`.
5. Browser boot: in-app browser at `http://127.0.0.1:5173/`, console error count zero.

`pnpm` is preferred by project docs, but this Windows PATH currently uses `npm.cmd run ...` scripts unless the environment changes.

---

## Completion self-evaluation template

Before declaring done, produce:

1. **Iterations used.**
2. **Distinct leverage areas.**
3. **Forks encountered.**
4. **Honesty check on pattern fit.**
5. **Save proof.**
6. **Destination-overpromise guardrail.**
7. **Pre-existing breakage.**
8. **Final acceptance count.**
9. **Placeholder surfaces awaiting visual lane.**
10. **Cap math sanity.**

---

## Completion self-evaluation

1. **Iterations used.** One implementation iteration after the spec commit.
2. **Distinct leverage areas.** Sister scene definitions, pure eligibility/queue helpers, save-backed acknowledgement, Atlas text-only scenelet UI, Dock summary binding, NPC ambient line binding, source guardrails, and verification docs.
3. **Forks encountered.** No product forks. Kept the chain as text-only scene state; did not introduce a relationship system, schedule, portrait, sprite, new panel, or Greenline gameplay.
4. **Honesty check on pattern fit.** Content definitions live in `src/content`, sim derives the queue from `GameState`, React consumes the derived view, and Phaser consumes `VillageVisualState`. Only `sisterScenesSeen` is saved.
5. **Save proof.** `SAVE_VERSION` remains 22; `src/sim/saveLoad.test.ts` proves `sisterScenesSeen` round-trip and malformed/duplicate scene ID normalization.
6. **Destination-overpromise guardrail.** Greenline copy says sealed/not a door; guardrail tests reject playable/travel-now/open-Greenline wording.
7. **Pre-existing breakage.** None observed. `src/App.css` remains an unrelated pre-existing uncommitted change and was not touched.
8. **Final acceptance count.** 38/38 criteria complete.
9. **Placeholder surfaces awaiting visual lane.** Sister Recognition Atlas block, text-only sister scenelet placeholder, Dock recognition line, and future Sister scenelet art/sprite replacements.
10. **Cap math sanity.** `npm.cmd run balance:sim` reports aggregate modifier ceiling observed `+15% / +49% PASS`, companion displayed `+7% / +9%`, codex `+8% / +8%`, and bond window `120 / 120 PASS`.
