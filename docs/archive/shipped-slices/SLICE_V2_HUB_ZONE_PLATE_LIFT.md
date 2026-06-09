> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V2 - Hub Zone Plate Lift

**Status:** SHIPPED 2026-05-09. Spec/source committed first in `c7928e2`; implementation committed as the V2 follow-up.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `src/village/hubZones.ts`, `src/audio/audioAssetManifest.ts`, `visuals/generated/claude-ai/unified_hub_zone_plate_styleboard_v1_raw.html`.
**Execution model:** Visual/chrome-only Codex slice on `main`. Author spec first, commit spec/source artifact, then implement. No save schema changes. No sim math, balance, audio manifest, or Phaser progression ownership changes.

---

## Objective

Extract the five non-Commons hub zone plates from the unified hub zone plate styleboard into reusable React-backed zone backdrops and mount them behind the existing Phaser village layer. The V2 zones are `lantern-gate-plaza`, `project-board-archive`, `glowhouse-interior`, `solder-nook-interior`, and `rainline-dock`. `commons-plaza` remains on the existing Rainline Plate path until V3.

Each V2 plate supports the state contract `idle | active | event-trigger | condition-applied | reduced-motion`, derived from the existing Hub M3 `VillageVisualState` / hub-zone asset coverage system. Every artifact overlay anchor is preserved with `data-overlay-id`, `data-zone-id`, and percentage bounds, and registry-derived mount anchors fill the later sprite/Codex layering contract without future DOM churn.

---

## /goal directive

```
/goal Implement Slice V2 (Hub Zone Plate Lift) per docs/slices/SLICE_V2_HUB_ZONE_PLATE_LIFT.md. Implement every acceptance criterion green, keep the slice visual/chrome-only, commit the spec/source artifact first, then commit implementation with V2 in the subject. Use visuals/generated/claude-ai/unified_hub_zone_plate_styleboard_v1_raw.html as the flagship source. Do not stop on SVG size, data-region typing, viewport fit, or imperfect animation simplification. Verification: targeted component/hub render tests, full npm test, npm build, and dev boot browser check with one non-Commons zone painting in under one second and no console errors or React warnings.
```

---

## In Scope

1. Extract the five V2 zone SVG plates from the flagship raw HTML into a typed local artifact module.
2. Add `<HubZonePlate zoneId state>` and helpers for plate state derivation from `VillageVisualState`.
3. Mount V2 plates as the `zone-backdrop` layer inside the existing `PhaserVillage` stage for the five non-Commons zones.
4. Preserve the artifact overlay regions and expose them as stable React refs / ref-backed DOM nodes for future Codex sprite mounts.
5. Add focused tests for zone/state coverage, overlay anchor preservation, reduced-motion state, and live `PhaserVillage` selection.

## Out of Scope

- `commons-plaza` plate replacement. That is V3.
- New visual assets, generated rasters, audio masters, or audio manifest IDs.
- Save schema bumps or cosmetic save fields.
- Simulation, balance, resource, route, companion, drop, evidence, or sister logic changes.
- Reworking Phaser movement, collision, panel triggers, or hub zone routing.
- Redesigning panel contents or top-level app shell chrome.

---

## Sub-Tasks

### S1. Artifact Extraction

**Spec:** Add a typed artifact module that contains the five V2 zone plate SVG strings and the overlay-region metadata extracted from `unified_hub_zone_plate_styleboard_v1_raw.html`.

**Acceptance criteria:**
- [x] All five V2 zone IDs are represented exactly.
- [x] Each zone has SVG markup for `idle`, `active`, `event-trigger`, `condition-applied`, and `reduced-motion`.
- [x] SVG `viewBox="0 0 960 540"` is preserved.
- [x] Artifact overlay regions retain `data-overlay-id`, `data-zone-id`, and percentage `left/top/width/height` bounds.
- [x] The artifact prompt/raw HTML files are tracked as source-of-truth inputs.

### S2. HubZonePlate Component

**Spec:** Add `HubZonePlate` as a React component with typed `zoneId`, `state`, and `reducedMotion` props. The component renders the selected SVG, wraps it in an aspect-ratio container, and exposes overlay/mount anchors as stable DOM nodes.

**Acceptance criteria:**
- [x] Component lives under `src/village/` with CSS colocated or imported through the existing village path.
- [x] `data-region="zone-backdrop"` and `data-region="overlay-region"` are present.
- [x] `data-zone-id` and `data-state` reflect the passed props.
- [x] At least 24 total mount anchors exist across the five V2 zones, preserving every artifact overlay anchor and adding registry-derived future mount anchors where needed.
- [x] No `any` casts are introduced for data attributes or refs.

### S3. State Derivation

**Spec:** Add a pure helper that maps `(zoneId, visualState, reducedMotion)` to `HubZonePlateState`. The state is cumulative: reduced motion wins, visible condition assets become `condition-applied`, visible ambient/particle transition assets become `event-trigger`, visible zone progress/objective activity becomes `active`, otherwise `idle`.

**Acceptance criteria:**
- [x] Uses existing `getVisibleVillageAssetIdsForHubZone` / hub coverage data.
- [x] Does not alter `src/sim/*.ts` or save state.
- [x] Derives deterministic states for all five V2 zones.
- [x] Focused tests cover each of the five state values.

### S4. Live Hub Mount

**Spec:** Mount `HubZonePlate` in `PhaserVillage` when `currentZoneId` is one of the five V2 zones. Keep the existing `RainlinePlate` path for `commons-plaza` until V3. Preserve `domBackdropActive` so the Phaser fallback raster stays hidden when a DOM plate is active.

**Acceptance criteria:**
- [x] `commons-plaza` still renders `RainlinePlate`.
- [x] Each non-Commons zone renders `HubZonePlate`.
- [x] `VillageScene` continues to receive `domBackdropActive` and current-zone updates.
- [x] The existing Phaser canvas remains above the backdrop.
- [x] No layout shift occurs from SVG swapping; wrapper remains 16:9.

### S5. Verification and Self-Evaluation

**Spec:** Add focused component/render tests, run the full suite/build, and perform a browser boot check.

**Acceptance criteria:**
- [x] Targeted V2 tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Dev boot at `http://127.0.0.1:5173/` renders a non-Commons zone plate in under 1 second with no console errors or React hydration warnings.
- [x] Self-evaluation block records shipped zones, state coverage, overlay-anchor count, skipped/deferred surfaces, risks, and next slice.

---

## Forbidden Stops

- "The SVG is too large." Extract it into an artifact module and keep runtime component code small.
- "TypeScript does not like data attributes." Type the component props and refs explicitly; do not `any`-cast.
- "960x540 does not fit." Use an aspect-ratio wrapper; the viewBox stays unchanged.
- "Commons should be included for symmetry." No. V3 owns `commons-plaza`.
- "Reduced motion can wait." No. V2 ships the `reduced-motion` state path.
- "Overlay regions are future work." No. The DOM anchors ship now so later Codex layers can mount without churn.
- "A cleaner refactor would help." No. Additive lift only.

---

## Verification Rigor

Run in order:

1. Targeted V2 component/hub tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. `npm.cmd run dev` boot check in the Codex in-app browser at `http://127.0.0.1:5173/`, checking one non-Commons zone plate, DOM contract, and console logs.

Record failures already present on main. Baseline before V2 edits: V1 full suite, production build, and browser boot check passed on 2026-05-09.

---

## Self-Evaluation Report Requirement

Before declaring V2 done, report:

- Files changed.
- Components/artifacts lifted.
- Zone/state coverage.
- Overlay-anchor count and contract.
- Live mount behavior.
- Commands run and pass/fail status.
- Known risks or limitations.
- Recommended next slice.

---

## Self-Evaluation Result

**Files changed:** `src/village/hubZonePlateArtifact.ts`, `src/village/HubZonePlate.tsx`, `src/village/HubZonePlate.css`, `src/village/HubZonePlate.test.tsx`, `src/village/PhaserVillage.tsx`, `src/village/PhaserVillage.test.tsx`, `docs/INDEX.md`, and this spec.

**Components/artifacts lifted:** the five V2 non-Commons SVG plate sets from `visuals/generated/claude-ai/unified_hub_zone_plate_styleboard_v1_raw.html`; `HubZonePlate`; `getHubZonePlateState`; `getHubZonePlateMountRegions`; and the `PhaserVillage` plate selector.

**Zone/state coverage:** `lantern-gate-plaza`, `project-board-archive`, `glowhouse-interior`, `solder-nook-interior`, and `rainline-dock` each have `idle`, `active`, `event-trigger`, `condition-applied`, and `reduced-motion` SVG/state support. `commons-plaza` intentionally remains on `RainlinePlate` until V3.

**Overlay-anchor count and contract:** 22 artifact overlay regions are preserved exactly from the raw HTML. Registry-derived player, panel, transition, and NPC anchors bring the live mount contract to 40 total anchors across V2 zones.

**Live mount behavior:** non-Commons zones render `HubZonePlate` as `data-region="zone-backdrop"` under the Phaser canvas; `commons-plaza` keeps the existing `RainlinePlate`; `domBackdropActive` remains the hiding signal for the Phaser fallback raster.

**Commands run:** targeted V2 Vitest passed, full `npm.cmd run test` passed, `npm.cmd run build` passed with a non-fatal Vite chunk-size warning, and the Vite dev app at `http://127.0.0.1:5173/` mounted `glowhouse-interior` in 496 ms with no console errors or React hydration warnings.

**Known risks or limitations:** V2 uses the detailed base SVG as the primary backdrop and blends the extracted state SVG as a low-alpha state layer so the live plate keeps flagship detail. The artifact adds about 13 kB gzip to the lazy Phaser chunk and triggers the existing Vite large-chunk warning threshold, but remains well under the visual budget.

**Recommended next slice:** V3 commons-plaza plate lift into the same `HubZonePlate` system.
