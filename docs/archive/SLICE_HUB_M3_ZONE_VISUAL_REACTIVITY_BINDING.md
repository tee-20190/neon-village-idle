> **ARCHIVED 2026-06-09** — Superseded by the 2026-05-17 What Turns Above pivot (`docs/CREATIVE_DIRECTION_2026_05_17.md`); walkable-hub direction killed.

# Slice Hub-M3 - Zone Visual Reactivity Binding

**Status:** SHIPPED 2026-05-08.
**Spec ID:** `SLICE_HUB_M3_ZONE_VISUAL_REACTIVITY_BINDING`
**Depends on:** `docs/SLICE_HUB_M1_ZONE_REGISTRY.md`, `docs/SLICE_HUB_M2_AVATAR_WALK_INTERACTION.md`.
**Reference docs:** `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md` (Milestone 3), `docs/PHASE_1_PLAN.md`, `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/INDEX.md`.

---

## Objective

Bind the existing village visual reaction model to the six-zone walkable hub. Every active `VillageAssetId` must resolve to a visible zone or an intentional global/hidden rule, and the runtime reaction controller must render only the assets that belong on the current zone plate. The global sim-derived visual hash remains deterministic and unchanged in meaning; zone filtering is a render/proof layer, not a save schema or simulation mutation.

This slice does **not** ship final zone plates, new pixel art, new visual assets, NPC recognition, Atlas postcards, dock postcard illustrations, audio masters, save migrations, new content systems, or refactors outside the visual binding path.

---

## /goal directive

```
/goal Implement Slice Hub-M3 (Zone Visual Reactivity Binding) per docs/SLICE_HUB_M3_ZONE_VISUAL_REACTIVITY_BINDING.md. Author tests first where practical, then implement every acceptance criterion. Verification per iteration: targeted test, full suite, build, balance simulator, and boot check. Do not stop on missing zone plates or overlay art; use current fallback plates and vector placeholders. Do not change the canonical village visual hash meaning. Do not add save fields or new top-level panels.
```

---

## Iteration floor

Floor = every acceptance criterion in S1-S7 is green. Do not extend into Hub-M4 recognition/postcards, Hub-M5 polish/perf/audio cohabitation, or hybrid Drops/Companions UI.

---

## In Scope

- Zone-visible asset derivation helpers.
- Intentional coverage rules for every `VillageAssetId`.
- Phaser reaction-controller filtering by current `HubZoneId`.
- Zone-scoped fallback overlay drawing for the existing manual reactive graphics.
- Automated early/mid/late six-zone reaction-density proof.
- Tests that preserve visual hash determinism and ambient cue suppression.
- Documentation/status updates and self-evaluation.

## Out Of Scope

- Final zone plates, hub zone art, avatar sprites, NPC sprites, drop icons, companion sprites, or generated images.
- Sister scenelets, recognition queues, dock/Atlas postcards, or destination state changes.
- Audio master assets or Lyria output.
- New save schema fields or migrations.
- New economy/content systems beyond existing visual-state coverage.
- Large renderer refactors or Phaser scene architecture rewrites.

---

## Sub-Tasks

### S1. Coverage Rule Contract

Acceptance criteria:
- [ ] Every key in `VILLAGE_VISUAL_ASSET_MANIFEST` has exactly one primary visible zone or an explicit intentional global/hidden rule.
- [ ] Echo zones are valid `HubZoneId` values and do not include the primary zone.
- [ ] No active `VillageAssetId` can be orphaned when it enters `activeAssetIds`.
- [ ] Coverage remains typed as `Record<VillageAssetId, ...>` with no `any` escape hatch.

### S2. Zone-Visible Asset Helpers

Acceptance criteria:
- [ ] A pure helper returns the assets visible for a supplied `HubZoneId` and `VillageVisualState`.
- [ ] The helper preserves stable sorted order for deterministic draw calls.
- [ ] Global visual hash output from `getVillageVisualState` is unchanged by zone filtering.
- [ ] Tests prove all six zones produce deterministic results for early, mid, and late states.

### S3. Phaser Reaction Controller Binding

Acceptance criteria:
- [ ] `VillageVisualReactionController` accepts an optional current `HubZoneId`.
- [ ] `VillageScene` updates the controller zone whenever the active zone changes.
- [ ] The controller draws only assets visible in the current zone while keeping `currentHash` tied to the canonical global visual state.
- [ ] Transition flashes and ambient cue bursts still use canonical transition keys but render only visible cue assets for the active zone.

### S4. Manual Reactive Overlay Scoping

Acceptance criteria:
- [ ] Objective targets, route memory detail, prestige markers, route pins, board indicators, and gate activity only draw on zones where their target surface exists.
- [ ] Archives and conditions remain visible through project-board pins, route/gate lighting, and gate carvings.
- [ ] High-risk surfaces have explicit coverage/proof: gate carvings, board pins, glowhouse motes, workshop sparks, dock postcards/crew homecoming.
- [ ] No manual overlay appears on an unrelated fallback plate.

### S5. Ambient Cue Suppression Non-Regression

Acceptance criteria:
- [ ] Modal suppression still prevents cue burst tweens.
- [ ] Reduced motion still prevents transient cue bursts and scene flashes.
- [ ] Zone filtering does not resurrect suppressed cues.
- [ ] Existing ambient cue tests stay green and at least one new test covers zone-filtered cue visibility.

### S6. Six-Zone Density Matrix

Acceptance criteria:
- [ ] Automated proof covers all 6 hub zones at early, mid, and late visual states.
- [ ] Each zone has at least one visible asset in mid or late state, or an explicit intentional hidden/global rule.
- [ ] The matrix shows visible differences across early/mid/late for the hub as a whole.
- [ ] Balance simulator visible reaction density remains above target and aggregate modifier ceiling is unaffected.

### S7. Tests And Verification

Acceptance criteria:
- [ ] `src/village/hubZoneAssetCoverage.test.ts` covers coverage, determinism, high-risk surfaces, and six-zone density.
- [ ] `src/phaser/village/VillageVisualReactionController.test.ts` covers zone-filtered rendering and cue suppression.
- [ ] `src/village/VillageScene.test.ts` covers zone updates into the controller or manual overlay scoping.
- [ ] Targeted tests pass.
- [ ] `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] `npm.cmd run balance:sim` passes.
- [ ] Dev server boot check renders the app with no console errors.

---

## Forbidden Stops

- "Zone plates are missing." No. Use current fallback plates and current vector/image fallback overlays.
- "Visual assets are missing." No. Bind existing manifest IDs and placeholders only.
- "Screenshots would be nicer after art." No. Prove the six-zone reaction matrix through current render contracts and browser boot.
- "The visual hash should include zone." No. Zone filtering is a render layer; canonical visual hash remains global and deterministic.
- "Audio assets are not ready." No. Hub-M3 does not require new audio assets.
- "Refactor would be cleaner." No. Additive binding only unless a narrow change is required for an acceptance criterion.

---

## Verification Rigor

Each implementation iteration runs:
1. Targeted test for the changed contract.
2. `npm.cmd run test`.
3. `npm.cmd run build`.
4. `npm.cmd run balance:sim`.
5. Boot check: open `http://127.0.0.1:5173/`, confirm the app renders and console error count is zero.

`pnpm` is preferred by project docs, but this Windows PATH currently lacks `pnpm.cmd`; use the equivalent `npm.cmd run ...` scripts unless the environment changes.

---

## Self-Evaluation Report Requirement

Before declaring this slice done, produce a markdown self-evaluation block with:
- Iterations used.
- Leverage areas covered.
- Forks encountered and decisions made.
- Honesty check on fallback plates versus final art.
- Visual hash and zone-filtering determinism result.
- Balance simulator density/ceiling result.
- Pre-existing breakage encountered.
- Final acceptance status.
- Verification commands and boot result.

---

## Completion Self-Evaluation - 2026-05-08

- **Iterations used:** 2 implementation passes after the spec commit. Pass 1 added zone-visible helpers, controller filtering, overlay scoping, and tests. Pass 2 fixed strict TypeScript test typing caught by `tsc -b`.
- **Leverage areas covered:** S1 coverage rules; S2 zone-visible asset helpers; S3 Phaser reaction-controller binding; S4 manual overlay scoping; S5 ambient cue suppression and zone-filtered cue visibility; S6 six-zone early/mid/late density matrix; S7 targeted/full/build/balance/browser verification.
- **Forks encountered:** Kept the canonical visual hash global and filtered only render-time assets, because the hash represents sim progression rather than current camera/room state. Used tests as the static screenshot proof because final zone plates are out of scope and current fallback plates are intentionally text/vector placeholders.
- **Honesty check:** This slice proves correct zone binding and placeholder composition, not final art quality. Dock postcard proof is represented by the existing crew-homecoming pennant placeholder until Hub-M4 owns Atlas/dock postcard state.
- **Visual hash and determinism:** `getVillageVisualState` hash semantics are unchanged. The new six-zone visible-asset matrix is deterministic across repeated early/mid/late fixtures.
- **Balance simulator:** `npm.cmd run balance:sim` passed. Visible reaction density remained above target: first-run visible reaction events per hour reported 207 against target >= 8. Drop aggregate-modifier ceiling was not affected by this visual-only slice; drop cap tests remained green in the full suite.
- **Pre-existing breakage encountered:** None. The only known pre-existing dirty file remains `src/App.css`, unrelated and unstaged.
- **Final acceptance status:** S1-S7 green. No save schema, sim economy, generated art, audio assets, or top-level panels were added.
- **Verification:** `npm.cmd run test -- src/village/hubZoneAssetCoverage.test.ts src/phaser/village/VillageVisualReactionController.test.ts src/village/VillageScene.test.ts`, `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, and in-app browser boot at `http://127.0.0.1:5173/` all passed. Browser title was `Neon Village Idle`; `Rainline Commons` rendered; console error count was 0.
