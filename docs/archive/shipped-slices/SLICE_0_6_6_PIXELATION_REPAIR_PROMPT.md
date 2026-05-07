> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# SLICE 0.6.6 — Pixelation / Strip Polish Repair

**Target executor:** GPT 5.5 Pro Extended.
**Do NOT route this to Codex.** Prior Codex pass (commit `98d89a7`, "slice 0.6.5 strip-layout polish") is the regression we are repairing.

---

## TL;DR

The strip-layout polish halved the Phaser scene buffer from `960×540` → `480×270` and halved every coordinate / size in `VillageScene` and `BUILDING_RENDER_DEFS`, but kept `pixelArt: true` and kept the rendered CSS canvas size at ~`1305×734`. The result is:

- Internal buffer scaled to display at **2.72×** (non-integer fractional). With `pixelArt: true` Phaser uses nearest-neighbor sampling, so non-integer scaling produces uneven 2-px-wide vs 3-px-wide source pixels — this is the visible "clunky / pixelated" shimmering.
- `pixelArt: true` also disables anti-aliasing on TEXT. All in-scene labels (`fontSize: 12px`–`14px` set in 480-wide scene space, then upscaled 2.72×) render as jaggy, blocky, illegible glyphs.
- `BUILDING_RENDER_DEFS` widths shrank from ~150–204 → 75–102 in scene space. The 512×512 source PNG sprites get nearest-neighbor downsampled to ~86 px in the buffer, then nearest-neighbor upsampled 2.72× to display — two lossy passes on every building.
- A pre-existing bug compounds it: line 437 calls `image.setDisplaySize(def.width, def.width)` (width passed twice). All building sprites are forced to a square aspect ratio.

Goal: restore crisp text, clean sprite scaling, and an integer-multiple display scale, without breaking the strip-layout shape or any currently-passing tests.

---

## Files in scope

Primary:

- `src/village/PhaserVillage.tsx` — Phaser config (resolution, pixelArt, scale mode).
- `src/village/sceneDimensions.ts` — `VILLAGE_SCENE_WIDTH/HEIGHT`, `MIRI_NPC_ANCHOR`, `PLAYER_SPAWN`.
- `src/village/VillageScene.ts` — `BUILDING_RENDER_DEFS`, `drawVillage()`, all hardcoded coordinates, font sizes, `setDisplaySize`, props.
- `src/village/visualAssetManifest.ts` — every `anchor.x` / `anchor.y` is in scene-space and must scale with the buffer.
- `src/phaser/village/villageVisualPositions.ts` — likely scene-space positions, audit and rescale.
- `src/phaser/village/VillageVisualReactionController.ts` — same: anchors, offsets.
- `src/village/VillageScene.test.ts` — references `480×270`. Update.
- `src/village/visualState.projectExpansion.test.ts`, `src/village/visualState.routeExpansion.test.ts` — confirm no scene-space coordinate asserts.

Reference (read, do not change unless forced):

- Pre-regression baseline at commit `5f1e474` — that commit had `width:960, height:540` and the unhalved coordinate set. Use it ONLY as a sanity reference for ratios; do not blindly revert, because slice 0.6.5 also added strip-mode-only logic, settings popover, and other useful changes we want to keep.

---

## Required outcome

1. Phaser scene buffer is **`960×540`** (back to pre-regression resolution). Every coordinate in `VillageScene.ts`, `sceneDimensions.ts`, `visualAssetManifest.ts`, and the visual-reaction controllers must be doubled relative to the current 480×270 values to land back on the 960×540 grid.
2. `pixelArt: true` is **kept**, but `PhaserVillage.tsx` config also sets:
   - `roundPixels: true`
   - `scale.mode: Phaser.Scale.FIT`
   - `scale.zoom: 1` (default)
   - and adds `render: { antialias: false, antialiasGL: false, pixelArt: true, roundPixels: true }` so the GL renderer matches the 2D config.
3. Building sprites stop double-stretching: change `setDisplaySize(def.width, def.width)` → `setDisplaySize(def.width, def.height)`. (This is a real bug — it forces all buildings square. Fix it as part of this slice.)
4. In-scene text is legible. Two acceptable approaches; pick one and justify in the PR description:
   - **A (preferred):** Move the four big text labels (`walkingMomentLabel`, `npcBubble`, `prompt`, building `label`s, `runMarker`, `firstPrestigeMarkerLabel`, the `rainline` and `OPENISH` / `SODA?` / `DRONE DOCK` decorative labels) **out of the Phaser scene** and into a CSS-positioned overlay on top of `.village-canvas`. CSS text is anti-aliased, scales cleanly, and respects the existing app font (`Inter`). Place them with `position: absolute; transform: translate(-50%,-50%);` and convert scene-space coordinates to percentage-of-canvas via the known scene W/H.
   - **B (fallback):** Keep text in Phaser but bump font sizes so they render cleanly at the 960-wide buffer (24–28px instead of 12–14px) AND add `resolution: 2` to each `text(...)` call. Validate at 1280×720, 1440×900, and 1920×1080 viewports that text edges are crisp.
5. The pre-existing strip-layout shape stays the same — same building positions relative to the canvas, same Miri / Lantern Gate / Project Board / Solder Nook / Glowhouse layout the user expects from 0.6.5. Coordinates double; layout topology does not change.
6. All vitest suites pass. Specifically `VillageScene.test.ts` `"keeps player spawn and NPC anchor inside the 480 by 270 scene buffer"` must be updated to assert against the new 960×540 buffer (use the `VILLAGE_SCENE_WIDTH/HEIGHT` constants — do not hardcode numbers in tests).

## Non-goals

- Do NOT change the React layout outside `.village-canvas` (no edits to top bar, status dock, objective strip, quickbar, resource cards, settings popover). The 0.6.5 polish for those is fine — the regression is purely the Phaser canvas.
- Do NOT touch `src/sim/*` or `src/ui/*` or `src/App.tsx` shell layout.
- Do NOT introduce a new asset pipeline. Existing 512×512 sprites in `visuals/generated/buildings/sprites/` are the source of truth — they will look much better at 960-wide buffer because each sprite now occupies ~172 buffer px (close to a 1:3 source→buffer downsample) and the buffer→display ratio drops from 2.72× to ~1.36× (closer to integer).

---

## Step-by-step

### Step 1 — Resolution

In `src/village/sceneDimensions.ts`:

- `VILLAGE_SCENE_WIDTH = 960`
- `VILLAGE_SCENE_HEIGHT = 540`
- `MIRI_NPC_ANCHOR = { x: 566, y: 358 }` (double of `283, 179`)
- `PLAYER_SPAWN = { x: 480, y: 318 }` (double of `240, 159`)

In `src/village/PhaserVillage.tsx`:

```ts
gameRef.current = new Phaser.Game({
  type: Phaser.AUTO,
  parent: mountRef.current,
  width: VILLAGE_SCENE_WIDTH,
  height: VILLAGE_SCENE_HEIGHT,
  backgroundColor: "#070b12",
  pixelArt: true,
  roundPixels: true,
  render: { antialias: false, antialiasGL: false, pixelArt: true, roundPixels: true },
  physics: { default: "arcade", arcade: { debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene
});
```

Import `VILLAGE_SCENE_WIDTH/HEIGHT` from `./sceneDimensions` rather than hardcoding `480/270`.

### Step 2 — Double every coordinate in `VillageScene.ts`

Mechanical pass: every literal x/y/width/height/radius in `VillageScene.ts` that is in scene space must double. List of known sites (non-exhaustive — read the file end-to-end):

- `BUILDING_RENDER_DEFS` — all four entries (greenhouse, workshop, project_board, expedition_gate) double `x, y, width, height`. Final values:
  - greenhouse: `x:246, y:214, width:172, height:116`
  - workshop: `x:714, y:214, width:172, height:116`
  - project_board: `x:480, y:224, width:150, height:78`
  - expedition_gate: `x:480, y:408, width:204, height:94`
- `drawVillage()` — every `fillRect/fillRoundedRect/fillEllipse/lineBetween` numeric arg, the `for` loop step constants (24 → 48), all decor calls.
- `createBuildings()` — `def.width + 36` etc. → `def.width + 72`. The label y offset `def.height/2 + 18` becomes `def.height/2 + 36`.
- `createProps()` — every prop's `x, y, width, height`.
- `drawProp()` — every literal in every case branch.
- `createNpc()` — coordinates `283, 177`, `279, 173` etc. all double.
- `createPlayer()` — the canvas texture is generated at `(32, 40)` and is in pixel space; double those to `(64, 80)` for legibility, OR keep at 32×40 and rely on the larger buffer (decide based on legibility).
- `createRain()` — drop length range `(8, 18)` → `(16, 36)`. Drop count `60` is fine.
- `updatePlayer()` — speed `156` → `312` to keep traversal time identical.
- `updateRain()` — `delta * 0.22` → `delta * 0.44`.
- `updateInteractionPrompt()` — `nearestDistance < 64` → `< 128`, `npcDistance < 38` → `< 76`.
- `drawLanternGateActivity / drawProjectBoardIndicator / drawRouteMarkers / drawFirstPrestigeMarker / drawRouteMemoryDetail` — every literal.

### Step 3 — Manifest + reaction-controller anchors

Every `anchor.x / anchor.y` in `src/village/visualAssetManifest.ts` is in scene space and MUST double. Same for any hardcoded anchor in `src/phaser/village/villageVisualPositions.ts` and `src/phaser/village/VillageVisualReactionController.ts`. Search-and-verify, do not assume.

If a manifest entry has `scale: 1` and the source PNG is much larger than the new target footprint, you may want `scale: 0.5` so the building footprint matches `BUILDING_RENDER_DEFS[id].width`. Audit each entry; do not blanket-set.

### Step 4 — Sprite display-size bug

In `VillageScene.ts` `createBuildings()`, change:

```ts
.setDisplaySize(def.width, def.width)
```

to:

```ts
.setDisplaySize(def.width, def.height)
```

### Step 5 — Text legibility (pick A or B from §Required outcome §4)

If A: create `src/village/VillageCanvasOverlay.tsx` (a sibling to `PhaserVillage.tsx`) that consumes `visualState` and renders absolutely-positioned `<div>`s on top of `.village-canvas` for: building labels, Miri name + bubble, walking moment, run marker, prestige return-marker, rainline label, prompt. Use `pointer-events: none` except on the Miri bubble. Position via percent-of-scene math.

If B: bump every Phaser `text(...)` `fontSize` to roughly `2× current`, add `resolution: 2`, and re-test.

### Step 6 — Tests

Update `src/village/VillageScene.test.ts`:
- Replace the `480 by 270` assertion with constants from `sceneDimensions`.
- Add a smoke test asserting `BUILDING_RENDER_DEFS.greenhouse.x + BUILDING_RENDER_DEFS.greenhouse.width / 2` stays inside `[0, VILLAGE_SCENE_WIDTH]`.

If any other test references `480` or `270` directly, replace with the constants. Run the full vitest suite and fix anything that breaks.

### Step 7 — Manual verification

The author of the change must run:

```
npm run dev
```

…and at viewport widths **1280, 1440, 1920** confirm:

1. Building sprites have crisp pixel edges (no shimmering uneven pixels).
2. All in-scene text is readable (no jaggy 1-bit glyphs).
3. The four buildings are positioned in the same relative layout as the 0.6.5 strip view (Glowhouse left, Project Board center-top, Solder Nook right, Lantern Gate center-bottom, Miri to the right of the Lantern Gate).
4. Rain still falls, beacon pulses if `beacon.completed`, switchyard / archive overlays still appear when their projects complete.
5. Canvas internal-to-display ratio reported by `document.querySelector('.village-canvas canvas').width / canvas.getBoundingClientRect().width` is closer to integer (≥0.7 fractional → ≤0.4 fractional, ideally landing near 1.33× or 1.5× depending on viewport).

Capture before/after screenshots of the canvas at 1440×900 and attach to the PR description.

---

## Acceptance criteria

- [ ] `VILLAGE_SCENE_WIDTH = 960`, `VILLAGE_SCENE_HEIGHT = 540` everywhere they're sourced from.
- [ ] `PhaserVillage.tsx` config uses constants, `roundPixels: true`, and explicit `render` block.
- [ ] `BUILDING_RENDER_DEFS` matches the doubled values listed in Step 1.
- [ ] `setDisplaySize(def.width, def.height)` (not `def.width, def.width`).
- [ ] `manifest.anchor.{x,y}` for every entry doubled and visually verified by the manual smoke.
- [ ] All in-scene text is either DOM-overlay (option A) or scaled+resolution-2 Phaser text (option B). User judges legibility on the dev build.
- [ ] `npm test` and `npm run build` both pass.
- [ ] Manual smoke at 1280 / 1440 / 1920 captured in PR description with screenshots.

## Out of scope (do NOT touch)

- Resource icons, settings popover, top bar, objective strip, status dock, quickbar, save/load, simulation, projects, automation, balance, prestige.
- Any work in `desktop/`.
- Any new asset generation. Use the existing 512×512 building PNGs and 1024×1024 capsule PNGs as-is.

## If you get stuck

If doubling every literal turns into a sea of churn, add a private `s2(n)` helper in `VillageScene.ts` that returns `n * 2` and use it inline at the call sites — but the FINAL committed code must NOT use a helper; do an explicit search-replace pass to inline the doubled literals before commit. Helper exists only as a safety net during the edit.

If a coordinate doesn't double cleanly (e.g. asymmetric prop placement), trust the pre-regression `5f1e474` source as the canonical layout. Do not invent new positions.

If `pixelArt: true` + `roundPixels: true` + new resolution still produces visible shimmering at 1440 width (1.5× scale, integer boundary), check that no parent CSS is applying `transform: scale(...)` to `.village-canvas` and that `image-rendering: pixelated;` is set on the `<canvas>` element via CSS in `App.css`. Add it if missing:

```css
.village-canvas canvas {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}
```
