> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V23 - Rainline Hub Mark Atlas Mount

**Status:** SHIPPED 2026-05-12.
**Spec ID:** `SLICE_V23_RAINLINE_HUB_MARK_ATLAS_MOUNT`
**Depends on:** `SLICE_V22_LANTERN_GATE_BEACON_ART_EVALUATION` and the current Atlas map surface.
**Reference docs:** `docs/INDEX.md`, `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`, `visuals/ASSET_REGISTRY.md`, `src/ui/AtlasPanel.tsx`, `src/ui/AtlasPanel.css`.
**Execution model:** Existing-asset utilization slice on `main`. No save schema, sim math, content balance, audio manifest, or art generation changes.

---

## Objective

Use the approved Rainline Commons hub mark only where it strengthens an existing non-diegetic identity surface: the Atlas map that already labels Tier 0 as Rainline Commons.

The source PNGs stay masters. Runtime imports must use a transparent, cropped, downscaled derivative because the approved 4K alpha source is about 14 MB.

---

## /goal Directive

```
/goal Implement Slice V23 (Rainline Hub Mark Atlas Mount) per docs/slices/SLICE_V23_RAINLINE_HUB_MARK_ATLAS_MOUNT.md. Verify the hub mark is still parked/unused, create a runtime-safe derivative from visuals/generated/hub_marks/rainline_commons_hub_mark_4k_alpha2.png, mount it narrowly inside the existing Atlas map as a non-diegetic Rainline Commons identity stamp, retain the existing text label and image-failure fallback behavior, run targeted Atlas tests, npm.cmd run test, npm.cmd run build, browser proof on a fresh Vite port, then update docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md, docs/INDEX.md, and visuals/ASSET_REGISTRY.md before committing and pushing to main. Do not touch sim files, save schema, balance, audio manifest, or generate new art.
```

---

## In Scope

1. Create a cropped/downscaled transparent runtime derivative of `rainline_commons_hub_mark_4k_alpha2.png`.
2. Import the derivative from the existing `AtlasPanel` surface.
3. Render it as a small Atlas identity stamp, not as in-world signage.
4. Keep the existing `Rainline Commons` text label and all Atlas hotspot behavior intact.
5. Add focused tests for the hub-mark mount and image-failure fallback.
6. Update the unused-asset audit, docs index, and asset registry after verification.

## Out Of Scope

- Replacing the title-screen `Neon Village` logo.
- Replacing TopBar product branding.
- Adding diegetic signage to the Phaser village or hub plates.
- New visual generation or prompt authorship.
- Sim, save, economy, route, drop, companion, prestige, or balance changes.
- Audio manifest changes or new audio IDs.

---

## Acceptance Criteria

- [x] Runtime derivative exists under `visuals/generated/runtime/`.
- [x] `AtlasPanel` renders the hub mark on the Atlas map while keeping the text label visible.
- [x] Image failure leaves the existing label/map intact instead of breaking the Atlas.
- [x] Targeted Atlas/payload tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Browser proof confirms title `Neon Village Idle`, one `#root`, Atlas hub mark rendered, and zero fresh current-port console errors.

---

## Verification Rigor

Run in order:

1. `npm.cmd run test -- src/ui/AtlasPanel.test.tsx src/ui/assetPayload.test.ts`
2. `npm.cmd run test`
3. `npm.cmd run build`
4. Browser smoke on a fresh Vite port.

`npm.cmd run balance:sim` is not required unless this slice unexpectedly touches sim, economy, progression, content balance, route tables, drop tables, or prestige files.

---

## Self-Evaluation - 2026-05-12

Files changed:
- `visuals/generated/runtime/rainline_commons_hub_mark_512.webp`
- `src/ui/AtlasPanel.tsx`
- `src/ui/AtlasPanel.css`
- `src/ui/AtlasPanel.test.tsx`
- `src/ui/assetPayload.test.ts`
- `docs/slices/SLICE_V23_RAINLINE_HUB_MARK_ATLAS_MOUNT.md`
- `docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md`
- `docs/INDEX.md`
- `visuals/ASSET_REGISTRY.md`

Commands run:
- `py -3 -` image derivative script
- `npm.cmd run test -- src/ui/AtlasPanel.test.tsx src/ui/assetPayload.test.ts`
- `npm.cmd run test`
- `npm.cmd run build`
- Browser smoke at `http://127.0.0.1:5187/?qaState=visual-evidence-ledger&v23Smoke=2`

Results:
- Runtime derivative generated: `rainline_commons_hub_mark_4k_alpha2.png` 5504x3072 / 14,159,531 bytes -> cropped 4857x2393 -> `rainline_commons_hub_mark_512.webp` 512x252 / 48,018 bytes.
- Targeted tests passed: 2 files, 12 tests.
- Full suite passed: 87 files, 569 tests.
- Build passed; production bundle includes `rainline_commons_hub_mark_512` at 48.02 KB.
- Browser smoke passed: title `Neon Village Idle`, one `#root`, Atlas map rendered, `data-region="rainline-commons-hub-mark"` visible, derivative image URL mounted, and zero current-port console errors/warnings.
- `npm.cmd run balance:sim` was not run because this slice did not touch sim, economy, progression, route tables, drop tables, prestige, or content-balance files.

Known risks:
- The mark is decorative in the Atlas, with the existing text label retained for readability and fallback. It should not be promoted into diegetic village signage without a new surface-specific reason.
- The source still remains a large 4K master; only the 48 KB WebP derivative should be imported at runtime.

Next target:
- Evaluate `visuals/generated/portraits/portrait_player.jpg` only if a faceless player identity surface actually benefits the game; otherwise move to Commons Plaza raster plane production once the external art inputs exist.
