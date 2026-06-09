> **ARCHIVED 2026-06-09** — Superseded by the 2026-05-17 What Turns Above pivot (`docs/CREATIVE_DIRECTION_2026_05_17.md`); walkable-hub direction killed.

# Slice Hub-M2 - Avatar Walk + Interaction Contract

**Status:** SHIPPED 2026-05-08.
**Spec ID:** `SLICE_HUB_M2_AVATAR_WALK_INTERACTION`
**Depends on:** `docs/SLICE_HUB_M1_ZONE_REGISTRY.md` shipped on `main`.
**Reference docs:** `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md` (Milestone 2), `docs/PHASE_1_PLAN.md`, `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/INDEX.md`.

---

## Objective

Ship the first real interaction-feel pass for Model C. The player avatar must support click-to-walk and WASD/arrows, then use the same movement contract for buildings, in-zone panel objects, exits, Atlas, and Miri. Normal-motion players should walk to a target, face it, then interact. Reduced-motion players should skip travel and interact instantly. The implementation stays additive: no pathfinding library, no final sprite assets, no new panels, no new save fields, and no visual-lane dependency.

This slice does **not** ship M3 zone-distributed visual reactivity, M4 sister/NPC recognition, M5 audio/perf polish, final avatar sprites, NPC sprites, or hub zone plates.

---

## /goal directive

```
/goal Implement Slice Hub-M2 (Avatar Walk + Interaction Contract) per docs/SLICE_HUB_M2_AVATAR_WALK_INTERACTION.md. Author tests first where practical, then implement every acceptance criterion. Verification per iteration: targeted test, full suite, build, and boot check. Do not stop on missing avatar art; ship the procedural text-only avatar placeholder. Do not stop on pathfinding scope; use deterministic straight-line movement plus existing blockers. Do not add new visual assets, new save fields, or new top-level panels.
```

---

## Iteration floor

Floor = every acceptance criterion in S1-S7 is green. Do not extend beyond this slice; later hub milestones own visual reactivity, recognition, and performance soak.

---

## In Scope

- Procedural placeholder avatar at the runtime contract size.
- Click-to-walk on walkable ground.
- Click/press interactions that walk to the target before firing in normal motion.
- WASD/arrows direct movement.
- Facing-state tracking for the avatar.
- Reduced-motion instant interactions.
- One-shot first-entry zone labels.
- Tests for the input contract and non-regression of M1 routing.

## Out Of Scope

- Final player sprite atlas, walk frames, idle frames, NPC sprites, or generated art.
- A* pathfinding, tile maps, large collision-mask authoring, or scrolling cameras.
- M3 zone-specific visual-asset filtering.
- M4 sister reveal, recognition queue, Atlas postcards, or destination state changes.
- M5 leak soak, audio cohabitation, or frame-time profiling beyond a basic boot check.
- Any new sim economy, save schema, route content, drop roster, or companion system.

---

## Sub-Tasks

### S1. Avatar Placeholder Contract

Acceptance criteria:
- [ ] The runtime avatar texture is 64x96 and uses a small foot collider, not the full body.
- [ ] Placeholder art is procedural and text-free in the game surface.
- [ ] Avatar depth continues to sort above ground objects without covering prompts.
- [ ] Reduced-motion keeps a visible static avatar.

### S2. Click-To-Walk Ground Movement

Acceptance criteria:
- [ ] Pointerdown on non-interactive ground sets a movement target.
- [ ] The avatar moves toward the target at deterministic speed and stops without jitter.
- [ ] WASD/arrows cancel any active click target and keep current direct-control behavior.
- [ ] Movement does not call sim mutation hooks or block idle ticks.

### S3. Deferred Interactable Actions

Acceptance criteria:
- [ ] Clicking a plaza building walks to its `entryPoint`, faces it, then enters the target zone.
- [ ] Clicking an in-zone panel object walks to the object, faces it, then opens the canonical panel.
- [ ] Clicking an exit/edge trigger walks to the trigger, faces it, then transitions when unlocked.
- [ ] Clicking Miri walks to her anchor, faces her, then opens the existing talk flow.
- [ ] Pressing `E` near a target still interacts immediately.

### S4. Reduced-Motion Instant Contract

Acceptance criteria:
- [ ] With reduced motion enabled, building, panel, transition, Atlas, and Miri clicks fire instantly.
- [ ] Normal-motion camera flashes stay suppressed when reduced motion is active.
- [ ] No gameplay action is gated behind watching traversal.

### S5. Facing And Prompt Coherence

Acceptance criteria:
- [ ] The avatar records one of `up/down/left/right` based on movement or target interaction.
- [ ] Prompt copy distinguishes ground movement from interactable actions without explaining implementation.
- [ ] Keyboard focus and modal behavior remain contained; existing panels still receive focus normally.

### S6. First-Entry Zone Labels

Acceptance criteria:
- [ ] First arrival in a zone shows one concise one-shot zone label.
- [ ] Re-entering the same zone in the same scene does not repeat the label.
- [ ] Labels are suppressed or shortened under reduced motion.
- [ ] The label system does not add save state.

### S7. Tests And Verification

Acceptance criteria:
- [ ] `src/village/VillageScene.test.ts` covers click target creation, keyboard cancellation, deferred building entry, deferred panel open, and reduced-motion instant behavior.
- [ ] Existing M1 zone routing tests still pass.
- [ ] `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] Dev server boot check renders the app with no console errors.

---

## Forbidden Stops

- "Avatar art is missing." No. Use the procedural placeholder.
- "Pathfinding would be cleaner." No. Straight-line movement plus current blockers is enough for M2.
- "Reduced-motion makes walking unnecessary." No. It defines the instant fallback, not the normal path.
- "Existing tests are slow." No. Run the full suite before declaring done.
- "This should wait for M3 plates." No. Fallback plates are the current M2 surface.

---

## Verification Rigor

Each implementation iteration runs:
1. Targeted test for the changed contract.
2. `npm.cmd run test`.
3. `npm.cmd run build`.
4. Boot check: start dev server, open `http://127.0.0.1:5173/`, confirm no console errors.

`pnpm` is preferred by project docs, but this Windows PATH currently lacks `pnpm.cmd`; use the equivalent `npm.cmd run ...` scripts unless the environment changes.

---

## Self-Evaluation Report Requirement

Before declaring this slice done, produce a markdown self-evaluation block with:
- Iterations used.
- Leverage areas covered.
- Forks encountered and decisions made.
- Honesty check on the procedural avatar and straight-line movement.
- Pre-existing breakage encountered.
- Final acceptance status.
- Verification commands and boot result.

---

## Completion Self-Evaluation - 2026-05-08

- **Iterations used:** 2 implementation passes after the spec commit. Pass 1 added the movement/interaction contract and targeted tests. Pass 2 fixed TypeScript-only build gaps caught after Vitest passed.
- **Leverage areas covered:** S1 avatar placeholder contract; S2 click-to-walk; S3 deferred building/panel/transition/Atlas/Miri actions; S4 reduced-motion instant path; S5 facing/prompt coherence; S6 one-shot zone labels; S7 targeted/full/build/browser verification.
- **Forks encountered:** Chose deterministic straight-line movement over pathfinding because M2 only needs interaction feel on static 960x540 plates. Chose procedural 64x96 avatar canvas over new assets to keep the visual lane unblocked.
- **Honesty check:** The avatar is a placeholder silhouette with left/right flip only; it satisfies the code contract but is not final animation. Straight-line movement can still bump against current blockers rather than routing around them; that is acceptable until authored collision masks or pathfinding are justified.
- **Pre-existing breakage encountered:** None. Baseline `npm.cmd run test`, `npm.cmd run build`, and `npm.cmd run balance:sim` were green before implementation. `pnpm.cmd` was unavailable on PATH, so npm script equivalents were used.
- **Final acceptance status:** S1-S7 green. No new save schema, sim economy, visual assets, or top-level panels were added.
- **Verification:** `npm.cmd run test -- src/village/VillageScene.test.ts`, `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, and in-app browser boot at `http://127.0.0.1:5173/` all passed. Browser title was `Neon Village Idle`; game view rendered `Rainline Commons`; console error count was 0.
