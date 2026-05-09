# Slice 0.23 - Sister Recognition Chain

**Status:** /goal-ready master spec. Created 2026-05-09.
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
- [ ] Definitions cover all three existing `SisterSceneId` values.
- [ ] Each definition has stable ID, title, trigger type, line, body copy, zone target, visual replacement kind, and hookable cue key.
- [ ] First recognition remains locked until at least one Watershed Seal has been purchased.
- [ ] Evidence scene eligibility depends on saved/derived evidence, not hard-coded elapsed time.
- [ ] Greenline scene eligibility depends on the locked Greenline preview and never describes Greenline as playable.
- [ ] Helper has no React, Phaser, DOM, asset-loading, or audio imports.

### S2. Save-backed scene queue and dismissal

**Spec.** Consume `sisterScenesSeen` without bumping `SAVE_VERSION`. Add helpers that derive pending scenes and mark a scene seen. Unknown IDs are already dropped in v22 normalization; this slice must prove the seen queue round-trips and duplicates are not stored.

**Acceptance criteria:**
- [ ] `SAVE_VERSION` remains 22.
- [ ] Initial state still starts with `sisterScenesSeen: []`.
- [ ] Pending queue excludes already seen scenes and preserves definition order.
- [ ] Acknowledge/dismiss helper only records currently eligible scene IDs.
- [ ] Dismissing the same scene twice does not duplicate IDs.
- [ ] Save/load tests prove `sisterScenesSeen` round-trips and malformed scene IDs are dropped.

### S3. Text-only Atlas Sister Recognition UI

**Spec.** Extend the existing Atlas Evidence surface with a Sister Recognition block. It should show locked, pending, and seen states; render the current scene as a text-only scenelet placeholder; expose dismiss/replay controls where appropriate; and use CSS-only fade classes that respect reduced-motion.

**Acceptance criteria:**
- [ ] Atlas renders a Sister Recognition block without creating a new top-level panel.
- [ ] Rows expose stable `data-sister-scene-id`, `data-sister-scene-status`, `data-trigger-type`, and `data-replacement-kind` attributes.
- [ ] Pending scene placeholder is text-only and exposes `data-audio-cue-key`.
- [ ] Dismiss button calls the save-backed acknowledgement handler for the intended scene only.
- [ ] Reduced-motion disables reveal animation while preserving content.
- [ ] UI tests cover locked, pending, dismissed/seen, and Greenline warning states.

### S4. Dock and NPC evidence-reactive lines

**Spec.** Update the Rainline Dock and Sister ambient line contract so Sister reacts to the recognition chain and Atlas evidence state. Phaser remains text/rectangle only. Sister must not appear before the first Watershed is complete, and her recognition line must not imply a playable destination.

**Acceptance criteria:**
- [ ] Sister anchor remains hidden before first Watershed completion.
- [ ] Dock copy reports Sister recognition locked before the first seal purchase.
- [ ] Dock copy reports pending/seen Sister recognition after the first seal purchase.
- [ ] Sister ambient line changes based on pending scene / evidence / Greenline preview state.
- [ ] Existing Miri lines and NPC recognition events remain intact.
- [ ] Village tests cover pre-Watershed, post-Watershed-before-seal, post-seal pending, and seen-scene states.

### S5. Guardrails, audio hooks, and balance stability

**Spec.** Add regression guardrails for the non-visual scope and keep the slice behaviorally inert for balance. Recognition scenes may expose cue keys for future `0.8b` audio, but missing audio files must not block. Balance sim should remain unchanged except for textual state fields.

**Acceptance criteria:**
- [ ] No new visual asset imports, prompt files, scenelet image dependencies, Sister sprite dependencies, or audio file dependencies are required.
- [ ] Sister scene placeholders expose hookable cue keys or documented TODOs for future earcons.
- [ ] Source guardrail tests prove Sister recognition helpers have no React/Phaser/DOM imports.
- [ ] Balance simulator remains green and aggregate modifier ceiling remains `<= +49%`.
- [ ] Existing Atlas Evidence, Dispatch Locker, Companion Habitat, and NPC tests remain green.

### S6. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.23 shipped status and a completion note for the non-visual Codex track. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [ ] `docs/INDEX.md` marks 0.23 shipped.
- [ ] `docs/INDEX.md` states that the non-visual Codex track through 0.23 is complete, with remaining EA work limited to dev-only or visual/audio lanes.
- [ ] Targeted Sister, save, AtlasPanel, and VillageScene tests pass.
- [ ] `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] `npm.cmd run balance:sim` passes.
- [ ] Browser boot check passes with no console errors.
- [ ] Self-evaluation covers iterations, leverage areas, forks, pattern fit, save proof, overpromise guardrail, pre-existing breakage, acceptance count, placeholder surfaces, and cap math.
- [ ] Slice commit subject includes `SLICE_0_23`.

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
