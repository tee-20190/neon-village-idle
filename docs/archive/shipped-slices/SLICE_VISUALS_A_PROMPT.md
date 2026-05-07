> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice Visuals-A — Manifest PNG Loader (Seals + Lighting Pools)

## Goal

Make `VillageVisualReactionController` actually render the painted PNGs whose paths are stored in `VILLAGE_VISUAL_ASSET_MANIFEST`. Today the controller ignores `entry.path` and only draws Phaser vector primitives via `entry.fallback`. After this slice, when an entry has a real path it shows the painted PNG; when `path === "new"` it keeps the vector fallback exactly as today.

First two consumers of the new loader: the three Lantern Gate seal carvings and the two project lighting overlays. Both are alpha-clean drop-ins.

## Why

Painted assets exist for ~80 visuals but only the 12 building sprites are visible in-game. The renderer is the single bottleneck. Solving it once unlocks Slices B-G (route cards, portraits, ceremony heroes, project detail icons, video loops). Seals + lighting picked first because the PNGs are small (80×80, 320×100, 256×80), already RGBA with transparent corners, and anchor coordinates already exist in the manifest.

## In scope

1. Extend `src/phaser/village/VillageVisualReactionController.ts` to:
   - Preload PNG textures listed in the manifest (any entry where `path !== "new"` and `path` does not equal a building-variant sprite path that's already loaded by `VillageScene.preload()`).
   - In `drawAsset`, when the entry's `path !== "new"`, draw a `Phaser.GameObjects.Image` at `entry.anchor` with the manifest `scale` and an alpha that uses the same "isNew → +0.12" boost the vector code uses. When `path === "new"`, keep the existing vector fallback path verbatim — no behavior change.
   - When swapping between path-backed and vector-backed entries during a single visual state, ensure stale images from the previous frame are cleared (e.g. keep them parented to a container that gets `removeAll(true)` on each draw, or pool them by assetId and `setVisible(false)` for inactive ones — pick whichever fits the existing graphics-clear pattern).
   - PNGs render at the correct depth — above buildings (which use `add.image` without explicit depth) but below the `debugLabel` at depth 30. The current `graphics` is at depth 8; image layer should sit just above buildings and below or equal to graphics, e.g. depth 7 for images so vector fallbacks (graphics at 8) overlay them when both fire on the same anchor.
   - Texture key convention: `village-asset:${assetId}` so it's globally unique and trivially debuggable.

2. Fix manifest paths in `src/village/visualAssetManifest.ts` — these five entries currently point at the wrong file:

   | assetId | current path | correct path |
   |---|---|---|
   | `gate_carving_seal_01_leafline` | `visuals/generated/buildings/lantern_gate_t3.png` | `visuals/generated/seals/seal_01_leafline.png` |
   | `gate_carving_seal_02_circuit` | `visuals/generated/buildings/lantern_gate_t3.png` | `visuals/generated/seals/seal_02_circuit.png` |
   | `gate_carving_seal_03_rainstar` | `visuals/generated/buildings/lantern_gate_t3.png` | `visuals/generated/seals/seal_03_rainstar.png` |
   | `lighting_change_skylights_lane_reflections` | `new` | `visuals/generated/lighting/skylights_lane_reflection.png` |
   | `lighting_change_beacon_warm_pool` | `new` | `visuals/generated/lighting/beacon_warm_pool.png` |

   Do NOT touch any other manifest entry. `building_overlay_skylights_roof_glow`, `building_overlay_beacon_lit_lens`, `building_overlay_switchyard_map_board`, `building_overlay_archive_plan_shelves`, and `building_overlay_memory_primer_glyphs` still point at full building PNGs — leave those alone in this slice. They need alpha-cut variants generated first; that's Slice E.

## File-by-file change list

| file | change |
|---|---|
| `src/village/visualAssetManifest.ts` | Update 5 path strings per table above. No type changes. |
| `src/phaser/village/VillageVisualReactionController.ts` | Add manifest-PNG preload + per-asset Image rendering. Vector fallback paths stay byte-identical. |
| `src/phaser/village/VillageVisualReactionController.test.ts` | Add tests covering loader behavior — see Test plan. |

No other files should change. If you find yourself editing `VillageScene.ts`, `visualState.ts`, `visualSelectors.ts`, `visualTypes.ts`, or any sim file, stop and reconsider — those are out of scope for Slice A.

## Loader behavior (pseudocode)

```ts
// At controller construction, after `this.root = scene.add.container(...)`:
const imageLayer = scene.add.container(0, 0).setName("village-visual-reactions:images").setDepth(7);
this.root.add(imageLayer);
this.images = new Map<VillageAssetId, Phaser.GameObjects.Image>();

// One-time load for every manifest entry that points at a real file.
for (const [assetId, entry] of Object.entries(VILLAGE_VISUAL_ASSET_MANIFEST)) {
  if (entry.path === "new") continue;
  // Skip building variant sprites — VillageScene already loaded them under their own keys.
  if (entry.assetKind === "building_variant") continue;
  const key = `village-asset:${assetId}`;
  if (!scene.textures.exists(key) && !scene.load.isLoading()) {
    scene.load.image(key, entry.path);
  }
}
// scene.load.start() if not already running, plus a "complete" listener that flushes the queue
// before applyVisualState runs. Use the same load-start pattern VillageScene.preload uses.
```

```ts
// Inside drawAsset, BEFORE the switch on entry.fallback:
if (entry.path !== "new" && entry.assetKind !== "building_variant") {
  const key = `village-asset:${assetId}`;
  if (this.scene.textures.exists(key)) {
    let img = this.images.get(assetId);
    if (!img) {
      img = this.scene.add.image(entry.anchor.x, entry.anchor.y, key).setDepth(7);
      imageLayer.add(img);
      this.images.set(assetId, img);
    }
    img.setVisible(true).setAlpha(alpha).setScale(entry.scale).setPosition(entry.anchor.x, entry.anchor.y);
    return; // skip vector fallback
  }
  // texture not yet loaded — fall through to vector fallback for this frame
}
```

```ts
// At the top of draw(), after graphics.clear():
for (const img of this.images.values()) img.setVisible(false);
// Then drawAsset re-shows the active ones.
```

This keeps a stable per-asset Image, hides everything by default each frame, and re-shows actives. No memory churn, no flicker.

## Test plan

Extend `VillageVisualReactionController.test.ts`. The test file already mocks `phaser` minimally — extend the mock to capture `scene.load.image` calls and `scene.textures.exists`. Add these cases:

1. **Manifest pre-registration** — every non-`"new"` non-`building_variant` manifest entry results in a `load.image(key, path)` call where key matches `village-asset:${assetId}` and path matches `entry.path`. Iterate the manifest, count expected calls, assert exact match.
2. **Building variants are not double-loaded** — none of the 12 `building_variant_*` entries appear in `load.image` calls (they're loaded by `VillageScene` under different keys).
3. **Path correctness for the 5 fixed entries** — assert the manifest entries for `gate_carving_seal_01_leafline`, `gate_carving_seal_02_circuit`, `gate_carving_seal_03_rainstar`, `lighting_change_skylights_lane_reflections`, `lighting_change_beacon_warm_pool` resolve to the seal/lighting paths above. One assertion per entry.
4. **Fallback unchanged for `path === "new"`** — pick a `path === "new"` asset (e.g. `route_marker_r01_rain_puddle_pin` or `particle_skylights_window_motes`), assert no `load.image` call is made for it.
5. **Active asset list governs visibility** — given a state where `activeAssetIds` contains seal_01 but not seal_02, after `applyVisualState` the test mock should record that the seal_01 image is `setVisible(true)` and seal_02 is either never created or `setVisible(false)`.

Each test should follow the project's one-assertion-per-test convention. Use `vi.fn()` to capture loader calls; do not fake real Phaser texture loading.

If extending the existing phaser mock is awkward, factor the loader into a small helper `registerManifestTextures(scene, manifest)` and unit-test the helper in isolation. Keep the helper exported so the test can call it directly.

## Validation suite (must run clean)

- `npm run test` — full vitest suite. All existing tests must still pass; specifically `villageProjects.test.ts`, `visualState.test.ts`, `projectExpansion0_11_2.test.ts`, `visualState.projectExpansion.test.ts`.
- `npm run typecheck` (or whatever the project's TS check command is) — no new errors.
- `npm run build` (Vite) — must succeed; new image URLs must resolve via the bundler. If the manifest paths are static strings the bundler doesn't rewrite, verify the runtime resolution works (manual smoke).
- Save reload smoke (`scripts/...` if it exists, or just open the village scene in dev) — load a save with `patch-glowhouse-skylights` complete, confirm the lane reflection PNG renders at anchor (270, 322); load a save with all three watershed seals, confirm three seals render on the gate at (438,396), (480,396), (522,396).

## Stop criteria

Stop when ALL of these are true:

- The 5 manifest paths are corrected (verified by reading the diff).
- The renderer loads PNGs from the manifest and blits them at anchors with correct alpha and scale.
- All vitest tests pass, including the 5 new ones above.
- `npm run typecheck` and `npm run build` pass.
- Manual smoke confirms seals visible on gate after watershed and lighting pool visible after skylights project.

If a test fails after 2 fix attempts on the same root cause, stop and write the failure mode + suspected cause into `docs/SLICE_VISUALS_A_BLOCKERS.md` rather than guessing further. Do not bypass tests with `it.skip` or modify assertions to make them pass.

## Out of scope (do not touch)

- Project detail icon overlays (proj_skylights/beacon/switchyard_map/archive_terminal) — they're RGB without alpha, will look like opaque squares. Slice E.
- Route card PNGs — they go in the expedition picker UI, not the village scene. Slice B.
- Portraits, ceremony heroes, video loops, ui_no_expedition, hub mark, rainline_map. Slices C/D/F/G/H.
- The v2 SVG capsules at `visuals/generated/capsule/cap_small_v2.png` and `cap_header_v2.png` — these are inferior to the existing approved set. Leave them.
- Any change to manifest schema, types, or selector logic.
- Any sim/balance change.
- Any save version bump.

## Fallback behavior (if you can't do something)

- If Vite fails to resolve manifest paths at build time and you can't fix it within the slice budget, switch the manifest paths to `new URL("../../visuals/generated/seals/seal_01_leafline.png", import.meta.url).href` style at the import site (matching the existing pattern in `App.tsx:73-79`). Document the deviation in the commit message — do not invent a new asset registry.
- If `scene.load.image` doesn't expose a synchronous-enough API for the test, fall back to making `registerManifestTextures` a pure function that returns the list of (key, path) pairs, then test the pure function and trust Phaser to load.
- If the seal PNGs visually look wrong on the gate (too small, wrong position, wrong color blend), do NOT re-anchor or re-scale — file the visual bug in `docs/SLICE_VISUALS_A_BLOCKERS.md` and ship the loader. Anchor tuning is a follow-up slice that needs eyes-on iteration.

## Task budget

This is a small slice. Roughly: 5 string edits, ~60 lines of TypeScript renderer changes, ~5 unit tests. If you've spent more than 90 minutes of edit time without all stop criteria green, stop and write the blocker doc.

## Open questions (decide and document, do not block on)

- Phaser's `Loader` is async. The existing controller is constructed inside the village scene's `create()` after `preload()` finishes, so `scene.load.image` from the constructor needs an explicit `start()` + `once('complete', ...)` cycle, OR the texture registration needs to happen during the scene's preload phase. Pick whichever keeps the diff small. If you change `VillageScene.preload()` to call a new `registerManifestTextures` helper, that's allowed — it's a one-line addition, not an out-of-scope refactor.
- Image scale: manifest entries use `scale: 1`. Seals are 80×80 PNGs anchored at points where the vector carving was a 26×26 rounded rect. At scale 1, seals will appear ~3× larger than the vector placeholder. That's likely correct (they're meant to be visible carvings). Do not adjust scales speculatively — ship at scale 1 and let the user judge.
- Alpha: the manifest seal entries use `alpha: 0.9`. PNG-blit at alpha 0.9 will look slightly translucent. That's likely intentional (matches the "carving glows when active" semantics). Keep it.

## Commit message

`feat(visuals): slice A manifest PNG loader (seals + lighting)`

Body bullets: what the loader does, which 5 manifest paths were corrected, which slices it unblocks (B/C/D/E/F/G), test count delta.
