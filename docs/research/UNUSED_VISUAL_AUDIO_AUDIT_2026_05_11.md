# Unused Visual And Audio Audit - 2026-05-11

**Status:** Lead-designer handoff note.
**Scope:** `visuals/`, `public/audio/`, `audio-staging/`, runtime source imports, asset registry, and design/history docs.
**Purpose:** identify which produced visual/audio assets are still usable, which are already consumed through derivatives, which should stay parked or rejected, and when new production should resume.

---

## Executive Verdict

The project is not out of art.

Most large "unused" files are source masters, rejected variants, screenshot evidence, or originals whose optimized derivatives are already wired. The actually actionable unused bucket is smaller and should be handled deliberately.

Highest-leverage existing assets still worth evaluating after V23:

1. `visuals/generated/portraits/portrait_player.jpg`
2. Old whole-village runtime backdrops as fallback/reference only:
   - `visuals/generated/runtime/village_hero_v2_runtime.jpg`
   - `visuals/generated/runtime/hub_backdrop_v2_fallback_runtime.jpg`

The next new visual production should not be broad. It should be the missing Commons Plaza raster plane set at `visuals/generated/hub/commons_plaza/plane{1-5}_*.png`, then a human playtest verdict before producing more hub zones.

Audio is different: the production audio set is largely wired. The remaining high-value audio production is the three reserved silent reveal cues, not random extra beds:

- `sfx_drop_reveal`
- `sfx_companion_reveal`
- `sfx_sister_recognition`

---

## Ranking: Usable Idle Candidates

| Rank | Asset | Usable? | Leverage | Why |
|---:|---|---|---|---|
| 1 | `visuals/generated/video/vid_rain_ambience.webm` | Shipped V19 | High | Mounted on the title screen by `src/ui/TitleScreen.tsx` as a muted ambience layer. Reduced Motion omits the video element and keeps the existing static/SVG title fallback. Verified 2026-05-11 with targeted tests, full suite, build, and browser smoke. |
| 2 | `visuals/generated/buildings/project_board_t3_switchyard_active.png` | Shipped V20 | High | Runtime derivative `visuals/generated/runtime/project_board_switchyard_active_512.webp` now mounts in `src/ui/ProjectBoardPanel.tsx` only after `map-the-switchyard` is completed. Source master remains preserved. |
| 3 | `visuals/generated/buildings/glowhouse_t3_skylights.png` | Shipped V21 | Medium-high | Runtime derivative `visuals/generated/runtime/glowhouse_skylights_512.webp` now mounts in `src/App.tsx` inside `GreenhousePanel` only after `patch-glowhouse-skylights` is completed. Source master remains preserved. |
| 4 | `visuals/generated/buildings/lantern_gate_t3_beacon_lit.png` | Parked V22 | Medium if repaired | Source is visually strong but not runtime-ready: opaque baked checkerboard persists through enclosed arch/cable regions, aggressive alpha cleanup damages glow/detail, and purple lamps need palette correction. Do not mount until a clean alpha/mask pass is approved. |
| 5 | `visuals/generated/hub_marks/rainline_commons_hub_mark_4k_alpha*.png` | Shipped V23 | Medium | Runtime derivative `visuals/generated/runtime/rainline_commons_hub_mark_512.webp` now mounts in `src/ui/AtlasPanel.tsx` as a small non-diegetic Atlas identity stamp. Existing text label/fallback remains. Do not reuse as diegetic signage inside the world. |
| 6 | `visuals/generated/portraits/portrait_player.jpg` | Yes, optional | Medium-low | Approved and visually coherent. Use only where a faceless/player-projection identity helps. Do not over-canonize the player. |
| 7 | `visuals/generated/runtime/village_hero_v2_runtime.jpg` and `hub_backdrop_v2_fallback_runtime.jpg` | Usable fallback | Low | Runtime-sized and valid, but the hub-redo direction supersedes this whole-village backdrop grammar. Keep for fallback, marketing comparison, or regression reference. |

---

## Do Not Promote

| Asset | Verdict | Reason |
|---|---|---|
| `visuals/generated/capsule/cap_header_v2.png` | Hard no | Already rejected: wrong dimensions, cream/white palette drift, flat silhouette style, weaker than canonical capsule set. |
| `visuals/generated/capsule/cap_small_v2.png` | Hard no | Same rejection as `cap_header_v2`; half-spec dimensions and wrong style family. |
| `visuals/generated/heroes/village_hero_v3.jpg` | Do not wire in-game | Archived marketing alt. The center figure conflicts with the sprite/player layer. |
| `visuals/_parking_lot/vid_gate_dispatch_attempt1_2026-05-04.mp4` | Do not wire | Parking-lot attempt. Current `vid_gate_dispatch.webm` is the approved/runtime asset and is already referenced. |
| `visuals/generated/chrome/*.png` and `visuals/generated/runtime/chrome/*.png` | Reference only for now | The chrome lift is CSS/component-driven. Mounting these PNGs would add payload and complexity with little gain unless a specific chrome regression demands it. |
| Full-size source/original folders such as `_originals`, `_raw_*`, `*_master*`, and `visuals/generated/screenshots/` | Not runtime candidates | These are masters, raw generation outputs, or review evidence. Keep for provenance; do not treat as idle art. |

---

## Already Consumed Through Derivatives

Do not count these as unused just because the masters are not imported directly.

| Source family | Runtime use |
|---|---|
| Route masters in `visuals/generated/routes/` | Downscaled runtime imports in `src/App.tsx` from `visuals/generated/runtime/route_*_720.jpg`. |
| Project masters in `visuals/generated/projects/` | Downscaled runtime imports in `src/ui/ProjectBoardPanel.tsx`. |
| Drop originals/raws in `visuals/generated/drops/` | Optimized 192/256 WebP derivatives in `src/ui/DropIcon.tsx`. |
| Tier 1 Greenline postcard original | Optimized `tier_1_greenline_postcard_384.webp` in `src/ui/TierPostcard.tsx` and `src/village/visualAssetManifest.ts`. |
| Building base sprites | `visuals/generated/buildings/sprites/*.png` are loaded by `src/village/VillageScene.ts`. |
| `project_board_t3_switchyard_active.png` | Downscaled to `visuals/generated/runtime/project_board_switchyard_active_512.webp` and mounted in `src/ui/ProjectBoardPanel.tsx` for the mapped Switchyard board state. |
| `glowhouse_t3_skylights.png` | Downscaled/alpha-recovered to `visuals/generated/runtime/glowhouse_skylights_512.webp` and mounted in `src/App.tsx` for the completed Glowhouse skylights panel state. |
| `hub_mark_rainline_commons` | Cropped/downscaled from `rainline_commons_hub_mark_4k_alpha2.png` to `visuals/generated/runtime/rainline_commons_hub_mark_512.webp` and mounted in `src/ui/AtlasPanel.tsx` as the Atlas map's Rainline Commons identity stamp. |
| Miri portrait master | Runtime derivative `visuals/generated/runtime/portrait_miri_256.png` is imported by `src/App.tsx`. |
| `vid_gate_dispatch.webm` | Runtime referenced by `src/App.tsx`. |
| Steam canonical capsule family | Store/upload assets, not general in-game idle art. Title currently uses `cap_header.png` and `cap_logo.png`. |
| `vid_rain_ambience.webm` | Mounted in `src/ui/TitleScreen.tsx` by Slice V19 as the title rain ambience layer. |

---

## Audio Audit

Production audio is not sitting around unused in the same way visuals are.

`public/audio/` contains the 14 canonical assets from `src/audio/audioAssetManifest.ts`:

- 3 music assets
- 3 ambient loop assets
- 8 SFX/sting assets

`audio-staging/sfx-raws-elevenlabs/_raw_sfx_*.mp3` are source raws for the existing OGG stings. They should not be reconverted or promoted unless the audio lane explicitly reopens mastering.

The high-value audio gap is missing reveal-cue masters for already-wired silent IDs:

| Cue | Current state | Recommendation |
|---|---|---|
| `sfx_drop_reveal` | UI metadata/test contract exists; no manifest asset | Produce as next SFX batch when reveal feel becomes priority. |
| `sfx_companion_reveal` | UI metadata/test contract exists; no manifest asset | Produce with `sfx_drop_reveal` to keep reveal family coherent. |
| `sfx_sister_recognition` | Sister scene/toast metadata exists; no manifest asset | Produce as a restrained recognition cue, not VO. |

Do not add new manifest IDs casually. The manifest intentionally has 14 canonical entries plus silent reserved cue contracts.

---

## When To Produce More Visual Design

Start new visual production only when one of these is true:

1. **Commons Plaza raster planes are being produced.** This is the current highest-priority new art need because V16 already scaffolded the plane slots and fallback.
2. **Human Commons playtest says the side-on/parallax + SVG overlay pattern works.** Then produce the next hub-zone raster/SVG pairs in the locked order: rainline-dock, lantern-gate-plaza, glowhouse-interior, solder-nook-interior, project-board-archive.
3. **A specific mounted surface has no suitable existing asset.** Check this audit and `visuals/ASSET_REGISTRY.md` before generating.
4. **Steam/store packaging starts.** Use the existing canonical capsule package first; only regenerate if Steam upload specs or crop checks fail.

Do not produce more random route cards, project icons, chrome pieces, title art, Atlas art, or general village hero art right now. The repo already has enough of that for the current implementation track.

---

## Lead-Designer Operating Rule

Codex is now the source-of-truth owner for design triage as well as engineering execution.

Claude/GPT outputs should be treated as inputs, not authority. Before asking for more art, Codex should:

1. Check `visuals/ASSET_REGISTRY.md`.
2. Check this audit.
3. Check runtime imports/manifests.
4. Decide whether an existing approved asset can be mounted or optimized first.
5. Only then author a new prompt using `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md`.

The practical next design slice is now one of:

- evaluate `visuals/generated/portraits/portrait_player.jpg` only if a faceless player identity surface actually benefits the game;
- produce and land the Commons Plaza raster planes, then playtest before continuing hub-zone production.
