> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V3 - Commons Plaza Plate Lift

**Status:** SHIPPED 2026-05-09. Spec committed first in `47f8c67`; implementation committed as the V3 follow-up.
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
- [x] `docs/slices/SLICE_V3_COMMONS_PLAZA_PLATE_LIFT.md` is committed before code changes.
- [x] `docs/INDEX.md` lists V3 as the active visual codex slice.
- [x] No source artifact is regenerated or simplified.

### S2. Commons HubZonePlate Branch

**Spec:** Extend `HubZonePlate` so it accepts `commons-plaza` and renders the Rainline Plate v1 body inside the shared `zone-backdrop` shell.

**Acceptance criteria:**
- [x] `HubZonePlate` accepts all six canonical `HubZoneId` values.
- [x] `commons-plaza` renders `data-region="zone-backdrop"` and `data-zone-id="commons-plaza"`.
- [x] `data-state` preserves `idle | active | event-trigger | condition-applied | reduced-motion`.
- [x] Rainline Plate v1's existing `data-anchor` building anchors remain present in the rendered DOM.
- [x] Reduced-motion disables Rainline Plate v1 animations through the existing CSS contract.

### S3. Overlay and State Contract

**Spec:** Keep the V2 artifact overlays for V2 zones and add Commons registry-derived mount anchors without changing the registry or save state.

**Acceptance criteria:**
- [x] V2 artifact overlay counts remain unchanged.
- [x] Commons exposes registry-derived overlay regions with `data-overlay-id`, `data-zone-id`, `data-overlay-source="registry"`, and percentage bounds.
- [x] `getHubZonePlateState` works for `commons-plaza` using existing Hub M3 visual-state coverage.
- [x] Reduced motion still wins over active/event/condition state derivation.

### S4. Live Hub Mount

**Spec:** Remove the runtime split where Commons uses `RainlinePlate` and non-Commons uses `HubZonePlate`; all six zones should use `HubZonePlate` under the existing feature flag.

**Acceptance criteria:**
- [x] `PhaserVillage` renders `HubZonePlate` for default `commons-plaza`.
- [x] `PhaserVillage` still renders `HubZonePlate` for the five V2 zones.
- [x] `VillageScene` still receives `domBackdropActive`, current-zone updates, reduced-motion, and ambient cue flags.
- [x] The Phaser canvas remains above the DOM backdrop.
- [x] No save, sim, audio manifest, or balance files are changed.

### S5. Verification and Self-Evaluation

**Spec:** Add focused tests, run the full suite/build, and perform the browser boot smoke required by the visual codex protocol.

**Acceptance criteria:**
- [x] Targeted V3 tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Dev boot at `http://127.0.0.1:5173/` renders `commons-plaza` through `HubZonePlate` in under 1 second with no console errors or React hydration warnings.
- [x] Self-evaluation block records files changed, behavior shipped, commands run, risks, and next slice.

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

---

## Self-Evaluation Result

**Files changed:** `src/App.tsx`, `src/village/HubZonePlate.tsx`, `src/village/PhaserVillage.tsx`, `src/village/HubZonePlate.test.tsx`, `src/village/PhaserVillage.test.tsx`, `docs/INDEX.md`, and this spec.

**Components/artifacts lifted:** `HubZonePlate` now accepts all six canonical hub zones. `commons-plaza` reuses `RAINLINE_PLATE_BODY_HTML` from Rainline Plate v1 inside the shared `data-region="zone-backdrop"` shell. The old `RainlinePlate` component remains as source/verifier utility, not as the live `PhaserVillage` fallback path.

**Commons anchor and overlay coverage:** the four Rainline Plate v1 building anchors remain present (`solder-nook`, `lantern-gate`, `project-board`, `glowhouse`). Commons exposes six registry-derived overlay regions with `data-overlay-source="registry"`. V2 artifact overlays remain unchanged at 22 artifact regions across the five V2 zones.

**Live mount behavior:** `PhaserVillage` renders `HubZonePlate` for `commons-plaza` and the five V2 zones. `App` also renders the same `HubZonePlate` in the Suspense fallback so the Commons backdrop paints during village chunk loading instead of showing a blank/loading-only gap.

**Commands run:** targeted V3/App tests passed; full `npm.cmd run test` passed with 75 files and 515 tests; `npm.cmd run build` passed; browser smoke at `http://127.0.0.1:5173/` attached `commons-plaza` backdrop in 776 ms, then mounted one Phaser canvas with one Commons backdrop and zero console warnings/errors.

**Bundle/perf note:** the final build moved the plate code from the lazy `PhaserVillage` chunk into the main app path for the fallback. Main JS gzip rose to 200.16 kB while the PhaserVillage JS gzip fell to 354.97 kB; the prior large-chunk warning disappeared and total JS/CSS gzip stayed effectively flat against the V2 build.

**Known risks or limitations:** Rainline Plate v1 CSS still contains broad class selectors inherited from the flagship artifact. The live wrapper scopes the plate by class and data attributes, but a later visual cleanup should not rename those selectors until V13 reduced-motion coverage is complete.

**Recommended next slice:** V4 title screen and loading lift reconciliation. Confirm whether the existing `TitleScreen` and new plate-backed loading fallback satisfy flagship #1 before deciding whether V4 is a skip-with-proof or an implementation slice.
