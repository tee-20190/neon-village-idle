# Slice Hub-M5 - Polish, Performance, Audio Cohabitation

**Status:** /goal-ready master spec. Created 2026-05-08.
**Spec ID:** `SLICE_HUB_M5_POLISH_PERF_AUDIO_COHABITATION`
**Depends on:** `docs/SLICE_HUB_M1_ZONE_REGISTRY.md`, `docs/SLICE_HUB_M2_AVATAR_WALK_INTERACTION.md`, `docs/SLICE_HUB_M3_ZONE_VISUAL_REACTIVITY_BINDING.md`, `docs/SLICE_HUB_M4_NPC_ANCHORS_DOCK_ATLAS_POSTCARDS.md`.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`.

---

## Objective

Ship the non-visual Model C Hub-M5 stability pass: zone transitions do not accumulate Phaser objects, audio remains global/state-based while coexisting with six hub zones, reduced-motion and modal suppression paths stay predictable, old saves still enter the plaza with equivalent panel access, and store-screenshot candidate states are defined as text-only metadata.

This slice does **not** ship final zone plates, final avatar/NPC sprites, final Atlas stand art, Lyria masters, Phaser-owned audio, VO, companion habitats, drops UI, evidence save fields, or destination art.

---

## /goal directive

```
/goal Implement Slice Hub-M5 (Polish, Performance, Audio Cohabitation) per docs/SLICE_HUB_M5_POLISH_PERF_AUDIO_COHABITATION.md. Author tests first where practical, then implement every acceptance criterion. Verification per iteration: targeted test, full suite, build, balance simulator, and boot check. Do not stop on missing final zone plates, player/Miri sprites, Atlas stand art, or Lyria masters; ship diagnostics, state contracts, and silent/audio-fallback hooks only. Keep global music authoritative; no Phaser audio and no VO.
```

---

## Iteration floor

Floor = every acceptance criterion in S1-S8 is green. Do not extend into optional Veo ambient loops, final asset compositing, drop/companion UI, 0.8b hybrid SFX, or Steam store copy.

---

## In Scope

- Repeated zone-switch lifecycle regression coverage.
- Test-facing scene diagnostics for tracked zone objects and zone-only references.
- Audio cohabitation helper/tests covering zone x music state, modal suppression, and reduced motion.
- App wiring that passes current zone, modal suppression, and reduced-motion context to audio without changing the three-state music model.
- Store-screenshot candidate metadata for plaza, gate, board, and dock.
- Old-save plaza/default-zone guardrail confirmation.
- Boot/runtime console-error verification.

## Out Of Scope

- New visual assets, generated images, final plates, sprites, postcards, or Veo loops.
- New audio masters, Lyria prompt authoring, VO, mouth sounds, or Phaser audio.
- New save fields or migrations.
- New gameplay systems, route content, drops UI, companions UI, evidence ledger, or sister scene queues.
- Long-running real 10-minute wall-clock soak inside unit tests. Use deterministic repeated-transition stress tests plus browser boot proof.

---

## Sub-Tasks

### S1. Zone Lifecycle Diagnostics

Acceptance criteria:
- [ ] Add a small test-facing diagnostics surface for `VillageScene` that reports current zone, tracked zone object count, and mounted zone-only references.
- [ ] Diagnostics do not expose or mutate save state.
- [ ] The diagnostics surface is stable enough for tests and does not become user-facing UI.

### S2. Repeated Zone-Switch Regression

Acceptance criteria:
- [ ] Add a deterministic test that cycles all six hub zones repeatedly.
- [ ] Tracked zone objects are torn down between zone builds rather than accumulating unboundedly.
- [ ] Zone-only refs such as Atlas, dock rack, and tooltip are cleared when leaving their zone.
- [ ] Reduced-motion transitions remain instant during the stress path.

### S3. Audio Cohabitation Contract

Acceptance criteria:
- [ ] Add a pure audio cohabitation helper or equivalent exported contract.
- [ ] The helper covers every `HubZoneId` x `hub | planning | ceremony` music state combination.
- [ ] Zone audio-bed keys are advisory metadata; final selected music remains one of the three existing global music states.
- [ ] Modal suppression and reduced motion do not create new music states.
- [ ] No Phaser audio imports or scene-owned audio logic are introduced.

### S4. App Audio Context Wiring

Acceptance criteria:
- [ ] `App` passes current hub zone, modal suppression, and reduced-motion context to the music controller.
- [ ] Existing music state behavior remains unchanged for hub, planning, and ceremony.
- [ ] Existing sting suppression still follows modal suppression.
- [ ] Tests assert duplicate music-loop suppression still works.

### S5. Save And Panel Access Guardrails

Acceptance criteria:
- [ ] Missing or malformed legacy `currentZoneId` still defaults to `commons-plaza`.
- [ ] Pre-Watershed dock saves still normalize back to `commons-plaza`.
- [ ] Equivalent panel access from old saves remains available through existing quickbar/zone-jump behavior.
- [ ] No new save fields are added.

### S6. Store Screenshot Candidate Metadata

Acceptance criteria:
- [ ] Add text-only store-screenshot candidate definitions for `commons-plaza`, `lantern-gate-plaza`, `project-board-archive`, and `rainline-dock`.
- [ ] Each candidate includes zone ID, label, purpose, and required state beat.
- [ ] Candidates do not require final art assets.
- [ ] Tests confirm all candidate zones exist in the hub registry.

### S7. Console And Runtime Flow Proof

Acceptance criteria:
- [ ] Browser boot check renders `Rainline Commons` with zero console errors.
- [ ] Browser or unit proof covers zone change, Atlas open path, NPC talk path, and reduced-motion toggle path.
- [ ] Any existing console error introduced by this slice is fixed before shipping.

### S8. Tests And Verification

Acceptance criteria:
- [ ] Targeted M5 tests pass.
- [ ] `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] `npm.cmd run balance:sim` passes.
- [ ] Dev server boot check renders the app with no console errors.
- [ ] `docs/INDEX.md` resume note advances to the next unshipped slice.

---

## Forbidden Stops

- "Final zone plates are missing." No. Validate fallback plates and lifecycle contracts.
- "Audio masters are missing." No. Use existing silent/fallback audio hooks and state contracts.
- "A real 10-minute soak is too slow for tests." No. Ship deterministic repeated-transition stress coverage and browser boot proof.
- "Zone-specific music needs more tracks." No. Zone beds are advisory; global three-state music remains authoritative.
- "Phaser could own zone audio more directly." No. Audio stays in React/audio controllers, not Phaser scenes.
- "Reduced-motion users need separate music states." No. Reduced motion changes visuals/transitions, not the global music-state model.

---

## Verification Rigor

Each implementation iteration runs:
1. Targeted test for the changed M5 contract.
2. `npm.cmd run test`.
3. `npm.cmd run build`.
4. `npm.cmd run balance:sim`.
5. Boot check: open `http://127.0.0.1:5173/`, confirm the app renders and console error count is zero.

`pnpm` is preferred by project docs, but this Windows PATH currently lacks `pnpm.cmd`; use the equivalent `npm.cmd run ...` scripts unless the environment changes.

---

## Self-Evaluation Report Requirement

Before declaring this slice done, produce a markdown self-evaluation block with:
- Iterations used.
- Lifecycle/performance guardrails covered.
- Audio cohabitation guardrails covered.
- Forks encountered and decisions made.
- Honesty check on missing visual/audio assets.
- Save/no-migration guardrail result.
- Pre-existing breakage encountered.
- Final acceptance status.
- Verification commands and boot result.
