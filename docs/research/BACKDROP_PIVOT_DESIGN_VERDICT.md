# Backdrop Pivot — Design Verdict

Date: 2026-05-06
Author: Visual design pass (parallel to codex implementation)
Status: **Verdict locked.** Use as spec for backdrop integration into Phaser scene.

## Summary

Five untracked assets sat in the workspace at the time of the 2026-05-06 visual readiness audit. This doc resolves all five so codex can wire what's canonical and skip what's rejected.

| Asset | Path | Verdict | Use |
|---|---|---|---|
| `village_hero_v2.jpg` | `visuals/generated/heroes/village_hero_v2.jpg` | **APPROVED — canonical** | In-game village backdrop (Phaser scene plate behind sprite layer) |
| `village_hero_v3.jpg` | `visuals/generated/heroes/village_hero_v3.jpg` | **ARCHIVED** | Marketing alt only. Do NOT wire in-game. |
| `hub_backdrop_v2_fallback.jpg` | `visuals/generated/backdrops/hub_backdrop_v2_fallback.jpg` | **APPROVED — fallback** | Use only when v2 letterboxes badly at narrow strip aspect |
| `cap_header_v2.png` | `visuals/generated/capsule/cap_header_v2.png` | **REJECTED** | Do not use. Existing `cap_header.png` stays canonical. |
| `cap_small_v2.png` | `visuals/generated/capsule/cap_small_v2.png` | **REJECTED** | Do not use. Existing `cap_small.png` stays canonical. |

## Why village_hero_v2 over v3

Side-by-side: same scene, same palette, same lantern strings, same twin signal pylons, same painterly rain. **The only difference: v3 has a small luminous human figure dead-center on the cobblestone where v2 has a clean reflective puddle.** That figure clashes with the Phaser sprite layer the backdrop sits behind — the player and Miri sprites will overlap or contradict it. v2's clean center floor is a better plate.

v3 is preserved (not deleted) because the figure makes it better as a marketing/key art alt — file under heroes for that purpose; don't wire into the scene.

## Why both v2 capsules are rejected

1. **Style-family drift** — flat black silhouette buildings on cream/warm background. The locked family is painterly cozy cyberpunk: wet cobblestone, mint+amber lanterns, atmospheric rain. The v2 capsules are a different family entirely.
2. **Pure-white surface** (palette violation per `visuals/ASSET_REGISTRY.md` reject criteria).
3. **Centered camera-on** — must be 3/4 isometric per the same criteria.
4. **Half-spec dimensions** — `cap_header_v2` is 460×215 vs Steam's 920×430 requirement; `cap_small_v2` is 231×87 vs the 462×174 requirement. Even if the style were right, they're unusable as Steam capsules.

The existing `cap_header.png` and `cap_small.png` (cropped from approved `cap_landscape_master_v1.png`) stay canonical. No regeneration needed.

## CRITICAL pre-integration question (resolve before wiring)

The painted backdrop has buildings already rendered in the foreground at positions that overlap with `BUILDING_RENDER_DEFS` anchors. Mapped in 960×540 buffer space (post-Slice 0.6.6):

| Sprite anchor | BBox in 960×540 | Painted backdrop content at that bbox |
|---|---|---|
| Glowhouse (`greenhouse`) | x:160→332, y:156→272 | **Conflict** — painted house with awnings + windows in lower-left covers most of this region |
| Solder Nook (`workshop`) | x:628→800, y:156→272 | **Conflict** — painted green-roof greenhouse-style structure in lower-right covers this region |
| Project Board (`project_board`) | x:405→555, y:185→263 | **Partial conflict** — distant central building visible at this depth, but smaller and recessed |
| Lantern Gate (`expedition_gate`) | x:378→582, y:361→455 | **Clean** — open wet cobblestone, sprite will read clearly |
| Center cobblestone (player walk area, expanded mode) | x:300→700, y:300→500 | **Clean** — this is the painted plaza floor |

Two architectures resolve the conflict; pick one before wiring:

**A) Sprite-on-top (current code architecture)** — needs a backdrop regen with foreground building positions cleared. Glowhouse and Solder Nook spots become open cobblestone in the painted plate; sprites place on top.
- Pro: zero code refactor; existing 12 tier sprites and tier-swap logic stay valid.
- Con: requires a new NB2 Pro generation. 1-2 hours of design iteration.

**B) Painted-backdrop-as-village + tier overlays** — keep village_hero_v2 as-is; refactor sprite layer to render only *tier-delta overlays* (skylights, beacon, switchyard map, archive terminal) on top of the painted buildings.
- Pro: no regen; the painted backdrop is the village.
- Con: existing 12 tier sprites become obsolete. The 4 project state icons (`proj_skylights`, `proj_beacon`, `proj_switchyard_map`, `proj_archive_terminal`) become the only tier-visible deltas. Significant code refactor in `VillageScene.ts` `createBuildings()` + new alpha-cut overlay generation pipeline. Asset bank shrinks from 12 building tiers to 4 project overlays — visual progression depth drops with it.

**Recommendation: A.** The 12 tier sprites cost the bulk of the visual budget and ship the visible-progression rule (`project_visual_reactivity_rule.md`). Throwing them out for cleaner integration is bad ROI. Regen the backdrop with cleared foreground anchors instead.

If A is selected, the regen prompt should target NB2 Pro with this brief: "same scene, same palette, same lantern strings + signal pylons + distant rooftops, but the lower-left and lower-right foreground building positions are open wet cobblestone with subtle puddle reflections — leave room for separate building sprites at those anchors. Center cobblestone plaza stays clean. Crate prop in lower-left corner (outside the building anchor) is fine to keep."

Until the regen lands, **do not wire the painted backdrop into the village scene**. The current programmatic `drawVillage()` chrome stays canonical.

## Integration spec for codex (assuming Architecture A + regen completes)

When wiring `village_hero_v2_cleared.jpg` (post-regen) into the Phaser scene as a background plate:

1. **Source resolution**: 5504×3072 JPG master. Do NOT load this raw — Phaser/Vite will choke and the GPU upload is wasteful. The pre-processed runtime version is already at `visuals/generated/runtime/village_hero_v2_runtime.jpg` (960×540, 127KB) — but this is from the current uncleared master. After regen, replace the runtime file via the same pipeline: `Image.open(master).convert('RGB').resize((960, 540), LANCZOS).save(out, 'JPEG', quality=88, optimize=True)`.
2. **Aspect ratio**: source is 5504:3072 ≈ 1.79. Target is 960:540 = 1.78. **Letterbox is negligible (<1% on horizontal)**, so a flat scale-to-fit works. No crop decisions needed.
3. **Depth**: render below all building sprites and the existing programmatic chrome. Suggested depth: `-10` (background tier; current building chrome and sprites use `0` and above).
4. **Color tint at runtime**: keep neutral (`0xffffff`) initially. If sprites read too cold against the painted backdrop, drop a `setTint(0xeef0f4)` on the backdrop image to lift contrast for foreground sprites.
5. **What to remove from `drawVillage()`**: once the painted backdrop is wired, the `fillRect` cobblestone tile pattern, the strung-lantern vector decoration, and the distant pylon vectors all become redundant. Keep them gated behind a `hasPaintedBackdrop` boolean for one slice in case the wire-up fails QA, then delete in the next slice.
6. **Manifest anchors**: `src/village/visualAssetManifest.ts` anchors are scene-space. Per Slice 0.6.6, those scale with the buffer. The painted backdrop changes nothing about anchor math — it's a separate layer.
7. **Fallback**: if the runtime backdrop fails to load (Vite resolution edge case), fall back to `hub_backdrop_v2_fallback_runtime.jpg` (960×540, 140KB, also pre-processed). If both fail, fall back to the existing programmatic `drawVillage()` chrome (this is the `hasPaintedBackdrop = false` path).

## Out of scope

- The Steam capsule package is locked. Do not regenerate or replace `cap_header.png`, `cap_small.png`, `cap_main.png`, `cap_library_hero.png`, `cap_library_capsule.png`, `cap_vertical.png`, `cap_page_background.png`. All seven are derived from the locked masters.
- `village_hero_v2` is for the **village hub backdrop only**. It is NOT a substitute for `cap_landscape_master_v1` (Lantern Gate hero composition for Steam marketing).
- v3 figure cleanup, alt color grades, parallax depth-pass — not in scope for this slice. Single static plate ships first, motion/depth waits.

## Done definition

- `village_hero_v2_runtime.jpg` exists at the right size.
- Phaser scene shows painted backdrop below building sprites at every tested viewport (1280, 1440, 1920).
- Manual smoke confirms no flicker, no blur from non-integer scaling, no z-fighting with vector chrome during the gated-removal window.
- `cap_header_v2.png` and `cap_small_v2.png` remain on disk but are documented as rejected; no code references them.
