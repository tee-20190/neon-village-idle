# Gearwell Asset Salvage Audit - 2026-05-22

## Verdict

There is a real salvage lane. It is not pointless, and it is not limited to
"mount as-is or throw away."

The strongest existing images can support the current **What Turns Above**
prototype as title/Stage mood plates, Workbench/Pumphouse banners, route-return
postcard references, Major Expedition ceremony references, and future rig/drop
prompt anchors. The correct rule is: if an image cannot be mounted directly,
record the treatment that would make it useful.

Do not route this audit through legacy Rainline, Commons Plaza, walkable hub, or
old cozy-village surfaces. Those files can stay in archive/history. This audit
is only for current Gearwell / The Works / What Turns Above surfaces.

## Scope

Included:

- Current runtime baseline: `src/reimagined/App.tsx`.
- Current public game surface: **What Turns Above**.
- Current place language: Gearwell, The Works, Pumphouse, Workbench, Stage,
  routes, Charge, Light, Major Expedition, cycle memory.
- Current content targets from `src/reimagined/sim/content.ts`: Sump Salvage
  Dive, Gear Stair Survey, Riser Echo Run, Pumphouse Clock, Coil Ledger,
  Gearwell Window, Pressure Throttle, Route Memory, rig/loadout identity.

Excluded:

- Commons Plaza as an active target.
- Rainline hub plates, legacy title rain ambience, old Commons plane packs,
  old Glowhouse/Project Board/Lantern Gate mount decisions, and companion/habitat
  art unless a future current-surface spec explicitly reopens them.
- Screenshots as runtime art. Screenshots are evidence only.
- Browser/cache/profile artifacts as source art.

## Scan Evidence

Generated evidence folder:

- `test-results/asset-salvage-gearwell-2026-05-22/media-inventory.json`
- `test-results/asset-salvage-gearwell-2026-05-22/gearwell-candidates.json`
- `test-results/asset-salvage-gearwell-2026-05-22/gearwell-candidates.tsv`
- `test-results/asset-salvage-gearwell-2026-05-22/summary.json`
- `test-results/asset-salvage-gearwell-2026-05-22/gearwell-art-candidates-contact-sheet.png`
- `test-results/asset-salvage-gearwell-2026-05-22/gearwell-current-surface-screenshots-contact-sheet.png`

Scan summary:

- 2,142 media files scanned after skipping `.git`, `node_modules`, and `dist`.
- 319 keyword candidates matched current Gearwell / What Turns Above surfaces.
- 125 candidates were likely art/reference assets.
- 180 candidates were screenshots or proof artifacts.
- 14 candidates were video assets.
- Top noisy buckets: `visuals/`, `test-results/`, `playtest-artifacts/`,
  `output/`, `.claude/`, `chrome-smoke-profile/`, and old Claude design upload
  folders.

Interpretation: the repo does contain scattered salvageable art, but a broad
filename search also finds duplicate exports, screenshots, browser residue, and
legacy visual work. Treat the generated inventory as a discovery layer, not as a
runtime mount list.

## Decision Rules

Use these labels going forward:

- `SALVAGE_NOW`: suitable for a narrow runtime derivative after crop, downscale,
  compression, overlay, and visual QA.
- `SALVAGE_AFTER_REGEN`: concept is useful, but the actual source needs a new
  transparent, text-safe, or landscape generation.
- `SALVAGE_LATER`: usable, but not tied to the next current-surface mount.
- `REFERENCE_ONLY`: keep for prompt/style/composition guidance; do not mount.
- `EVIDENCE_ONLY`: screenshots, QA captures, and playtest artifacts.
- `LEGACY_EXCLUDED`: Rainline, Commons, old walkable hub, or older cozy shell
  material that does not support the current Gearwell surface.
- `REJECT_CURRENT`: actively harmful to current identity, usually fake text,
  fantasy/gold relic drift, generic idle-game UI, or wrong title/place framing.

Important correction: `REFERENCE_ONLY` is not a failure. It means the image has
salvage value through composition, prompt anchoring, crop tests, style locking,
or future regeneration.

## Current Surface Map

| Current surface | Asset lane | Best existing inputs |
|---|---|---|
| Title / first viewport | Mood plate behind current title copy | `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/_crop-tests/works_mechanical_intimacy_v2_16x9_center.jpg`; `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/heroes/works_vertical_premise_v1.png`; `visuals/generated/heroes/gearwell_hero_v1.png` |
| Gearwell Stage | Low-opacity material/mood backing, not a replacement for SVG state | `works_mechanical_intimacy_v2_16x9_center.jpg`; `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_fresh_entry_cutaway_reference.png`; `gearwell_route_spine_active_reference.png` |
| Route returned | Postcard/return backdrop behind existing handoff grammar | `visuals/generated/runtime/gearwell_route_return_backplate_1280.webp`; source `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_route_return_postcard_reference.png`; source `gearwell_route_returned_1779418602789.png` |
| Major Expedition / Ascend | Ceremony frame and Charge machine reference | `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_major_expedition_ceremony_reference.png`; `gearwell_ascend_ready_machine_reference.png`; `gearwell_cycle2_memory_reference.png` |
| Workbench / Pumphouse | Panel banner or compact plate | `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/_crop-tests/pumphouse_interior_v1_16x9_center.jpg`; source `pumphouse_interior_v1.png` |
| Routes / Atlas fragments | Postcard/reference plates | `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/_crop-tests/gears_postcard_v1_16x9_center.jpg`; Gemini `sump_salvage_dive`, `gearwell_gear_stair`, `gearwell_riser_echo`, `tier_horizon_rainline` |
| Rigs / drops | Prompt anchors only until transparent outputs exist | Gemini `lantern_governor`, `gearwell_arc_lamp_cage`, `gearwell_salvage_yoke`; `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/drops/sump_pressure_regulator_icon_v0.png` |

## Salvage Queue

| Priority | Asset | Verdict | Required treatment |
|---:|---|---|---|
| 1 | `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/_crop-tests/works_mechanical_intimacy_v2_16x9_center.jpg` | `SALVAGE_NOW` | Promote an optimized WebP/JPG derivative under `visuals/generated/runtime/`; use as a restrained title or Stage mood plate with dark overlay and no functional text dependency. |
| 2 | `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/_crop-tests/pumphouse_interior_v1_16x9_center.jpg` | `SALVAGE_NOW` | Promote as a Workbench/Pumphouse banner or panel-side plate; keep it secondary to controls and ledger readability. |
| 3 | `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_route_return_postcard_reference.png` | `SALVAGE_NOW` only through a text-safe crop derivative; source remains rejected for direct mount | Direct source has generated manifest scribble text. The shipped derivative crops to the left-side shaft/platform region, removes the manifest paper entirely, and mounts only behind the existing route-return handoff/stamp. |
| 4 | `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_major_expedition_ceremony_reference.png` | `SALVAGE_AFTER_REGEN` | Produce a 16:9 ceremony frame; verify mobile crop and reduced-motion still state. |
| 5 | `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_ascend_ready_machine_reference.png` | `REFERENCE_ONLY` | Use to shape the Charge/Ascend machine metaphor; direct mount is too square/object-forward unless a future component needs a small plate. |
| 6 | `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_cycle2_memory_reference.png` | `REFERENCE_ONLY` | Use for cycle-memory visual language and future prestige prompt work. |
| 7 | `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/heroes/works_vertical_premise_v1.png` | `REFERENCE_ONLY` | Strong Gearwell premise image; use for Steam/capsule/title direction after crop and branding checks. |
| 8 | `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/_crop-tests/gears_postcard_v1_16x9_center.jpg` | `SALVAGE_LATER` | Good Atlas/tier postcard candidate; defer until Atlas fragments or upper-tier route cards need images. |
| 9 | `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/drops/sump_pressure_regulator_icon_v0.png` | `SALVAGE_AFTER_REGEN` | Concept fits Sump Salvage Dive / pressure gear, but runtime use needs alpha cleanup or a fresh transparent sprite. |
| 10 | Gemini rig/object concepts: `lantern_governor`, `gearwell_arc_lamp_cage`, `gearwell_salvage_yoke`, `gearwell_route_needle` | `SALVAGE_AFTER_REGEN` | Use as prompt anchors; require transparent PNG, one object, no background, no fake text, 128-256 px derivatives. |
| 11 | `visuals/generated/heroes/gearwell_hero_v1.png` | `REFERENCE_ONLY` | Canonical scale/mood input, but huge and warm/red; avoid direct Stage mount without palette and crop pass. |

## Current Rejections And Deferrals

Reject for current Gearwell runtime:

- `expedition_manifest_1779419025659.png`: fake generated text/numbers.
- `resource_chip_layout_1779419040164.png`: generic idle UI.
- `reaches_crown_veil_1779419052281.png`: labeled concept board.
- `crown_sextant_1779418995603.png` and `veil_gyroscope_1779418982200.png`:
  fantasy/gold relic drift.
- Old Commons Plaza plane packs and Rainline hub marks: `LEGACY_EXCLUDED`, not
  current-surface targets.

Defer:

- `visuals/generated/runtime/ceremony_first_launch_1280.jpg` and
  `ceremony_return_1280.jpg`: visually coherent but still read like older gate /
  Rainline ceremony framing. Keep as historical ceremony references, not active
  What Turns Above surfaces.
- `visuals/generated/video/vid_rain_ambience.webm`: already mounted only in
  legacy `src/ui/TitleScreen.tsx`; not a current `src/reimagined` target.

## Implementation Recommendation

The best first salvage implementation is not another broad art wave. It is one
small mount with proof:

1. Promote `works_mechanical_intimacy_v2_16x9_center.jpg` to an optimized
   runtime derivative, for example
   `visuals/generated/runtime/gearwell_works_title_1280.webp`.
2. Mount it behind the current `TitleOverlay` or as a low-opacity Stage mood
   plate, preserving all existing React/SVG gameplay state.
3. Add a dark overlay and make the title text independent from any image detail.
4. Run the narrow component/build check plus `npm.cmd run visual:qa:reimagined`
   and inspect desktop/mobile captures.

Second implementation candidate:

1. Promote `pumphouse_interior_v1_16x9_center.jpg` to a runtime derivative.
2. Mount it as a Workbench/Pumphouse banner only where it improves place
   recognition without crowding controls.

Route-return source art should not be mounted directly from the square opaque
image, but the left-side crop is text-safe enough for a restrained Stage
backplate. Major Expedition ceremony art should still be regenerated from the
best references, not mounted directly from square opaque images.

## First Salvage Mount - 2026-05-22

Implemented as the first narrow runtime salvage pass:

- Source:
  `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/_crop-tests/works_mechanical_intimacy_v2_16x9_center.jpg`.
- Runtime derivative:
  `visuals/generated/runtime/gearwell_works_title_1280.webp`.
- Mounted only in current `src/reimagined/components/TitleOverlay.tsx` as a
  background mood plate behind the existing **What Turns Above** title copy.
- Readability treatment lives in `src/reimagined/style.css`: the art remains
  clearly visible at title scale, while a lighter page overlay, edge vignette,
  and local title-text scrim keep the title/button readable.
- Stage, route-return handoff, reservoirs, rig sockets, project plates, and
  gameplay-readable React/SVG grammar were not replaced.
- Next candidate was:
  `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/_crop-tests/pumphouse_interior_v1_16x9_center.jpg`
  for a Workbench/Pumphouse banner or restrained panel plate.

## Second Salvage Mount - 2026-05-22

Implemented as the second narrow runtime salvage pass:

- Source:
  `CLAUDE_DESIGN_FULL_SCREEN_SYSTEM_UPLOAD_2026-05-20/visuals/scratch/_crop-tests/pumphouse_interior_v1_16x9_center.jpg`.
- Runtime derivative:
  `visuals/generated/runtime/gearwell_pumphouse_panel_1280.webp`.
- Treatment:
  1280x720 WebP derivative generated from the selected 16:9 source with ffmpeg
  `libwebp` quality 82.
- Mounted only in current
  `src/reimagined/components/WorkbenchPanel.tsx` as a compact Pumphouse visual
  banner at the top of the Workbench panel.
- Readability and visibility treatment lives in `src/reimagined/style.css`: the
  art remains visible at panel scale with only a light edge wash and a small
  local label scrim.
- Stage state, route-return handoff, reservoirs, rig sockets, project plates,
  puzzle controls, route impact, operator cards, automation, Atlas fragments,
  and gameplay-readable React/SVG grammar were not replaced.
- Exact next salvage candidate:
  `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_route_return_postcard_reference.png`.
  At that point it remained `SALVAGE_AFTER_REGEN` for direct use; the following
  pass tested whether a text-safe landscape crop could sit behind the existing
  route-return handoff.

## Third Salvage Mount - 2026-05-22

Implemented as a narrow Route Return / Gearwell Stage backplate:

- Source:
  `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_route_return_postcard_reference.png`.
- Direct-source verdict:
  rejected for direct runtime promotion because the right-side manifest paper
  contains generated readable-looking scribble text.
- Runtime derivative:
  `visuals/generated/runtime/gearwell_route_return_backplate_1280.webp`.
- Treatment:
  1280x720 WebP derivative generated with ffmpeg `crop=720:405:0:180`,
  `scale=1280:720`, `libwebp` quality 82. The crop excludes the manifest paper
  entirely and keeps only the left-side shaft/platform/return-light composition.
- Mounted only in current `src/reimagined/components/Stage.tsx` as a
  route-return backplate behind the existing SVG route-return flash, handoff
  rail, reward bundle/tokens, route-memory mark, and manifest/stamp card.
- Readability and visibility treatment lives in `src/reimagined/style.css`: the
  art is visible but washed behind the gameplay grammar, not a replacement for
  Stage state.
- RoutePanel reward card, ResourceBar route-return notice, reservoirs, rig
  sockets, project plates, Crank control, and route-return controls remain
  primary.
- Exact next salvage candidate:
  `visuals/generated/reference/gemini_3_5_flash_collab_2026_05_22/gearwell_major_expedition_ceremony_reference.png`.
  This remains `SALVAGE_AFTER_REGEN`; it needs a text-safe 16:9 ceremony frame
  before any runtime promotion.

## Risks

- The working tree already has unrelated dirty `src/reimagined` files; this
  audit does not modify or normalize them.
- Several image folders are handoff/export snapshots. Before mounting from a
  non-`visuals/generated` source folder, promote a derivative into
  `visuals/generated/runtime/` and record source provenance in the implementation
  doc.
- Some useful references contain generated text. Do not ship readable generated
  text in runtime UI.
- A human playtest can still overrule the priority order. This audit proves
  salvageability and names the next mounts; it does not prove the images improve
  first-cycle fun.

## Bottom Line

The project has usable Gearwell art. The failure mode was treating every file as
either a direct runtime mount or waste. The practical salvage lane is:

`inventory -> classify -> crop/regenerate -> promote runtime derivative -> mount
behind existing gameplay grammar -> visual QA -> keep or revert by evidence`.
