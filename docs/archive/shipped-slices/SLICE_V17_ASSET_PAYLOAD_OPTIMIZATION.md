> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V17 - Asset Payload Optimization

**Status:** SHIPPED 2026-05-11.
**Spec ID:** `SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION`
**Depends on:** `SLICE_V15_COHABITATION_PERF_PASS`, `SLICE_V16_COMMONS_PLAZA_BACKDROP_REDO`, and the current wired drop/postcard asset mounts.
**Reference docs:** `docs/INDEX.md`, `docs/MEGAGOAL_HUB_REDO_DIRECTIVE.md`, `src/ui/DropIcon.tsx`, `src/ui/TierPostcard.tsx`, `src/ui/AtlasEvidenceLedger.tsx`.
**Execution model:** Asset/runtime-only optimization on `main`. No save schema, sim, balance, route, audio, or hub-zone behavior changes.

---

## Objective

Replace the nine oversized runtime rasters flagged by V15 with small WebP runtime derivatives while preserving the original art in `_originals/` folders for reference.

The current wired drop icons are 4096x4096 PNGs displayed at 96px in the locker grid and 160px in reveal cards. The Tier 1 Greenline postcard is a 4800x3584 JPEG displayed as a small inline card. V17 must reduce the actual assets Vite imports at runtime without changing gameplay, saves, content tables, or visual identity.

---

## /goal Directive

```
/goal Implement Slice V17 (Asset Payload Optimization) per docs/slices/SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION.md. Inventory current raster payload, keep original drop/postcard art under _originals/, generate small WebP runtime derivatives for the eight wired drop icons and Tier 1 postcard, update DropIcon and TierPostcard to import the optimized assets, add focused tests and a payload audit, run targeted tests, full npm.cmd run test, npm.cmd run build, browser smoke, then update docs and commit/push to main. Do not touch sim files, save schema, audio manifest, Commons raster plane placeholders, or non-target art.
```

---

## In Scope

1. Inventory generated raster payload in `visuals/generated/{drops,atlas,capsule,hub_marks,runtime,buildings}`.
2. Optimize the eight wired drop icon assets only:
   - `silt_glass`
   - `canal_spool`
   - `drain_hook`
   - `pebble_knot`
   - `amber_loupe`
   - `wick_trimmer`
   - `match_tin`
   - `lantern_bead`
3. Generate 256x256 and 192x192 WebP derivatives for each wired drop.
4. Optimize `visuals/generated/atlas/tier_1_greenline_postcard.jpg` to a 384x512 WebP derivative.
5. Update runtime imports and tests to prove optimized paths are used.
6. Document before/after source and runtime asset weights.

## Out Of Scope

- Regenerating, repainting, cropping by hand, or visually reauthoring any art.
- Optimizing capsule, hub mark, runtime route, building, lighting, seal, video, or future Commons plane assets.
- Touching `visuals/generated/hub/commons_plaza/plane*.png` paths.
- Save schema, sim, balance, drop tables, route tables, prestige, or audio manifest changes.
- New UI surfaces or gameplay changes.

---

## Sub-Tasks

### S1. Inventory Current Raster Payload

**Acceptance criteria:**
- [x] Produce `docs/research/ASSET_PAYLOAD_AUDIT_2026_05_11.md`.
- [x] Include path, dimensions, byte size, current runtime role, display size, and optimization verdict for the relevant generated raster folders.
- [x] Identify the nine in-scope oversized runtime files and at least the top out-of-scope oversized source/master files.
- [x] Record the pre-optimization runtime target weight for the eight wired drop PNGs plus Tier 1 postcard.

### S2. Preserve Original Art

**Acceptance criteria:**
- [x] Move or copy the eight original wired drop PNGs to `visuals/generated/drops/_originals/`.
- [x] Move or copy the original Tier 1 postcard JPEG to `visuals/generated/atlas/_originals/`.
- [x] Keep provenance clear enough that future art work can find the full-resolution originals.
- [x] Do not delete existing `_raw_*.jpg` prompt/tool outputs.

### S3. Generate Optimized Runtime Derivatives

**Acceptance criteria:**
- [x] Generate 256x256 WebP and 192x192 WebP files for every wired drop icon.
- [x] Generate one 384x512 WebP file for the Tier 1 Greenline postcard.
- [x] Confirm dimensions with `ffprobe` or equivalent.
- [x] Assert total optimized drop WebP weight is <= 200 KiB.
- [x] Assert optimized postcard WebP weight is <= 80 KiB.

### S4. Wire Runtime Imports

**Acceptance criteria:**
- [x] `DropIcon.tsx` imports optimized WebP derivatives, using the 192px asset for grid-like sizes and 256px for hero/detail-sized renders.
- [x] `DropIcon` keeps the existing blank-state behavior for unknown IDs.
- [x] `TierPostcard.tsx` imports the optimized postcard WebP.
- [x] Tests assert `.webp` runtime paths and keep the size-contract coverage.

### S5. Verification And Browser Smoke

**Acceptance criteria:**
- [x] Targeted DropIcon/TierPostcard/Atlas tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Browser smoke confirms Neon Village Idle boots, renders one `#root`, mounts at least one drop icon asset, mounts the Tier 1 postcard asset, and has no fresh current-port console errors.
- [x] `npm.cmd run balance:sim` is not required unless this slice unexpectedly touches sim, economy, route, drop table, prestige, or content-balance files.

### S6. Docs And Self-Evaluation

**Acceptance criteria:**
- [x] `docs/INDEX.md` marks V17 shipped only after tests/build/browser pass.
- [x] The audit doc records before/after target runtime weight and whether the >= 40 MB reduction was met.
- [x] Self-evaluation below records files changed, commands run, test/build/browser result, behavior, risks, and next target.

---

## Forbidden Stops

- "The source PNGs are already in git history." No. Runtime payload still matters; Vite should import small derivatives.
- "The directive said 1024x1024 but the files are 4096x4096." No. Record the verified dimensions and optimize the real files.
- "A new image library would be convenient." Only add a dependency if `ffmpeg`/existing tooling cannot satisfy the slice.
- "The Commons planes are missing." Irrelevant to V17; do not touch those paths.
- "Other large assets exist." Record them in the audit, but keep implementation scoped to the nine accepted runtime files.

---

## Verification Rigor

Run in order:

1. Targeted UI tests for drop icons, reveal cards if touched, Tier postcard, and Atlas panel/ledger.
2. `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke on a fresh Vite port with current-port console logs only.

`npm.cmd run balance:sim` is not required unless the implementation touches sim, economy, progression, route, drop table, prestige, or content-balance files.

---

## Self-Evaluation - 2026-05-11

**Files changed:**
- `docs/slices/SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION.md` authored and closed.
- `docs/research/ASSET_PAYLOAD_AUDIT_2026_05_11.md` records folder inventory, before/after target payload, and out-of-scope masters.
- `docs/INDEX.md` marks V17 shipped and points the live queue to V18 housekeeping/screenshot capture.
- `src/ui/DropIcon.tsx` now imports 192px WebP derivatives for grid/pedestal icons and 256px WebP derivatives for detail/hero icons.
- `src/ui/TierPostcard.tsx` and `src/village/visualAssetManifest.ts` now use the optimized Tier 1 postcard WebP.
- `src/ui/DropIcon.test.tsx`, `src/ui/TierPostcard.test.tsx`, `src/ui/AtlasPanel.test.tsx`, and `src/ui/assetPayload.test.ts` assert optimized WebP paths and byte budgets.
- `visuals/generated/drops/optimized/*.webp` and `visuals/generated/atlas/optimized/tier_1_greenline_postcard_384.webp` are the new runtime derivatives.
- `visuals/generated/drops/_originals/*.png` and `visuals/generated/atlas/_originals/tier_1_greenline_postcard.jpg` preserve full-resolution source art.

**Commands run:**
- `ffprobe` inventory over `visuals/generated/{drops,atlas,capsule,hub_marks,runtime,buildings}`.
- `ffmpeg` / `libwebp` derivative generation for 16 drop WebPs and one postcard WebP.
- `npm.cmd run test -- src/ui/DropIcon.test.tsx src/ui/TierPostcard.test.tsx src/ui/AtlasPanel.test.tsx src/ui/assetPayload.test.ts` - passed, 4 files / 15 tests.
- `npm.cmd run test` - passed, 85 files / 559 tests.
- `npm.cmd run build` - passed.
- Dev server at `http://127.0.0.1:5178/` for Codex in-app browser smoke - passed.
- `npm.cmd run balance:sim` - not run; this slice did not touch sim, economy, route tables, drop tables, prestige, or content-balance files.

**Payload result:**
- Eight original wired drop PNGs plus the Tier 1 postcard were 85,862,682 bytes.
- Optimized drop WebP derivatives plus optimized postcard WebP are 231,520 bytes.
- Target runtime reduction is 85,631,162 bytes, about 81.66 MiB.
- All sixteen drop WebP derivatives total 200,724 bytes, under 200 KiB.
- The optimized postcard is 30,796 bytes, under 80 KiB.

**Browser result:**
- `?qaState=visual-reveal-cards&v17Smoke=1`: title `Neon Village Idle`, one `#root`, 4 optimized drop asset images, 2 hero icons, 1 detail icon, 1 grid icon, first drop source `lantern_bead_256.webp`, zero current-port console warnings/errors.
- `?qaState=visual-evidence-ledger&v17Smoke=1`: title `Neon Village Idle`, one `#root`, 1 ledger Tier 1 postcard asset, 2 Atlas map postcard images, postcard source `tier_1_greenline_postcard_384.webp`, zero current-port console warnings/errors.

**Behavior implemented:**
- Runtime drop icon imports no longer pull the oversized 4096x4096 PNGs.
- Runtime Tier 1 postcard imports no longer pull the 4800x3584 JPEG.
- Full-resolution originals remain discoverable under `_originals/`.
- Blank drop icons and future blank postcards keep existing fallback behavior.

**Known risks or limitations:**
- The drop WebPs use aggressive lossy compression to satisfy the tiny-display payload budget; the preserved originals are available if a later polish pass chooses gentler derivatives.
- Large store/capsule/hub-mark/building master files remain in the repo by design and are documented as out of scope for V17.

**Recommended next target:** V18 final housekeeping and screenshot capture, because V16/V17 are now shipped and the megagoal's remaining Codex-doable lane is queue reconciliation plus screenshot proof.
