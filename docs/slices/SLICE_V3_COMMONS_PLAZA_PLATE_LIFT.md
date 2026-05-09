# Slice V3 - Commons Plaza Plate Lift

**Status:** ACTIVE 2026-05-09. Spec to be committed before implementation.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `src/village/hubZones.ts`, `src/audio/audioAssetManifest.ts`, `visuals/generated/claude-ai/rainline_plate_v1_raw.html`, `src/village/RainlinePlate.tsx`, `src/village/rainlinePlateArtifact.ts`.
**Execution model:** Visual/chrome-only Codex slice on `main`. Author spec first, commit spec/index update, then implement. No save schema changes. No sim math, balance, audio manifest, or content roster changes.

---

## Objective

Move `commons-plaza` onto the same `HubZonePlate` backdrop contract as the five V2 hub zones, using Rainline Plate v1 as the Commons plate source. This replaces the current split path where `commons-plaza` renders `RainlinePlate` while every other zone renders `HubZonePlate`.

The live Commons plate must render as `data-region="zone-backdrop"` with `data-zone-id="commons-plaza"`, preserve Rainline Plate v1's existing building anchors, expose registry-derived overlay regions for later Codex sprite mounting, and support the same state vocabulary used by V2: `idle | active | event-trigger | condition-applied | reduced-motion`.

---

## /goal directive

```
/goal Implement Slice V3 (Commons Plaza Plate Lift) per docs/slices/SLICE_V3_COMMONS_PLAZA_PLATE_LIFT.md. Implement every acceptance criterion green, keep the slice visual-only, commit the spec first, then commit implementation with V3 in the subject. Use visuals/generated/claude-ai/rainline_plate_v1_raw.html and the existing RainlinePlate artifact/anchor verifier as source inputs. Do not stop on raw HTML size, viewport fit, CSS scoping, or state vocabulary. Verification: targeted Commons/HubZonePlate/PhaserVillage tests, full npm test, npm build, and dev boot browser check proving commons-plaza paints through HubZonePlate in under one second with no console errors or React warnings.
```

---

## In Scope

1. Extend `HubZonePlate` so `commons-plaza` is a first-class renderable zone.
2. Reuse the existing `RAINLINE_PLATE_BODY_HTML` artifact from Rainline Plate v1 for the Commons backdrop.
3. Preserve the Rainline Plate v1 building anchors and expose registry-derived overlay regions with `data-overlay-id`, `data-zone-id`, percentage bounds, and React refs.
4. Replace the live `PhaserVillage` Commons fallback so all six hub zones render through `HubZonePlate` when the DOM plate feature flag is enabled.
5. Add focused tests for Commons rendering, anchor preservation, state derivation, overlay mounts, and PhaserVillage selection.

## Out of Scope

- Re-extracting or redesigning the five V2 non-Commons SVG plates.
- New visual assets, generated rasters, audio masters, or audio manifest IDs.
- Save schema bumps, cosmetic save fields, or simulation changes.
- Balance, resource, route, companion, drop, evidence, or sister logic changes.
- Redesigning the hub host, player movement, collisions, panel triggers, or Phaser fallback layer.
- Deleting Rainline Plate source utilities while they still provide useful anchor verification.

---

## Sub-Tasks

### S1. Spec and Source Lock

**Spec:** Commit this slice spec before implementation and keep Rainline Plate v1 as the Commons source artifact.

**Acceptance criteria:**
- [ ] `docs/slices/SLICE_V3_COMMONS_PLAZA_PLATE_LIFT.md` is committed before code changes.
- [ ] `docs/INDEX.md` lists V3 as the active visual codex slice.
- [ ] No source artifact is regenerated or simplified.

### S2. Commons HubZonePlate Branch

**Spec:** Extend `HubZonePlate` so it accepts `commons-plaza` and renders the Rainline Plate v1 body inside the shared `zone-backdrop` shell.

**Acceptance criteria:**
- [ ] `HubZonePlate` accepts all six canonical `HubZoneId` values.
- [ ] `commons-plaza` renders `data-region="zone-backdrop"` and `data-zone-id="commons-plaza"`.
- [ ] `data-state` preserves `idle | active | event-trigger | condition-applied | reduced-motion`.
- [ ] Rainline Plate v1's existing `data-anchor` building anchors remain present in the rendered DOM.
- [ ] Reduced-motion disables Rainline Plate v1 animations through the existing CSS contract.

### S3. Overlay and State Contract

**Spec:** Keep the V2 artifact overlays for V2 zones and add Commons registry-derived mount anchors without changing the registry or save state.

**Acceptance criteria:**
- [ ] V2 artifact overlay counts remain unchanged.
- [ ] Commons exposes registry-derived overlay regions with `data-overlay-id`, `data-zone-id`, `data-overlay-source="registry"`, and percentage bounds.
- [ ] `getHubZonePlateState` works for `commons-plaza` using existing Hub M3 visual-state coverage.
- [ ] Reduced motion still wins over active/event/condition state derivation.

### S4. Live Hub Mount

**Spec:** Remove the runtime split where Commons uses `RainlinePlate` and non-Commons uses `HubZonePlate`; all six zones should use `HubZonePlate` under the existing feature flag.

**Acceptance criteria:**
- [ ] `PhaserVillage` renders `HubZonePlate` for default `commons-plaza`.
- [ ] `PhaserVillage` still renders `HubZonePlate` for the five V2 zones.
- [ ] `VillageScene` still receives `domBackdropActive`, current-zone updates, reduced-motion, and ambient cue flags.
- [ ] The Phaser canvas remains above the DOM backdrop.
- [ ] No save, sim, audio manifest, or balance files are changed.

### S5. Verification and Self-Evaluation

**Spec:** Add focused tests, run the full suite/build, and perform the browser boot smoke required by the visual codex protocol.

**Acceptance criteria:**
- [ ] Targeted V3 tests pass.
- [ ] Full `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] Dev boot at `http://127.0.0.1:5173/` renders `commons-plaza` through `HubZonePlate` in under 1 second with no console errors or React hydration warnings.
- [ ] Self-evaluation block records files changed, behavior shipped, commands run, risks, and next slice.

---

## Iteration Floor

Minimum one implementation pass after this spec commit. If verification fails, continue iterating until the in-scope acceptance criteria are green or the failure is proven unrelated pre-existing main breakage.

---

## Forbidden Stops

- "The Commons raw HTML is already wired." No. It must be wired through `HubZonePlate`.
- "Rainline Plate v1 is not SVG-only." No. V3 uses the existing artifact body and CSS inside the shared plate shell.
- "CSS scoping is awkward." No. Preserve the flagship CSS behavior and scope only what is necessary to host it safely.
- "Commons does not need state vocabulary." No. The shared codex extraction contract requires the same `data-state` values.
- "Overlay regions are only future work." No. Registry-derived mount anchors ship now.
- "The current background is good enough." No. V3 explicitly replaces the current hated Commons background path.
- "A save field would be convenient." No. Save schema stays unchanged.
- "A refactor would be cleaner." No. Additive lift only.

---

## Verification Rigor

Run in order:

1. Targeted V3 component/hub tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. `npm.cmd run dev` boot check in the Codex in-app browser at `http://127.0.0.1:5173/`, checking `commons-plaza` plate DOM contract, mount timing, and console logs.

Record failures already present on main. Baseline before V3 edits: V2 full suite, production build, and browser boot check passed on 2026-05-09.

---

## Self-Evaluation Report Requirement

Before declaring V3 done, report:

- Files changed.
- Components/artifacts lifted.
- Commons anchor and overlay coverage.
- Live mount behavior.
- Commands run and pass/fail status.
- Known risks or limitations.
- Recommended next slice.

