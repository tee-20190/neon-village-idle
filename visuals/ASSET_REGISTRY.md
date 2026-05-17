# Asset Registry

Every visual asset planned for Rainline Commons. Status updates here as generations land.

Status legend:
- `pending` — not generated yet
- `wip` — generated, iterating
- `approved` — locked, family-style anchor
- `done` — final, in `generated/{class}/`

| ID | Class | Description | Dimensions | Tool | Status |
|----|-------|-------------|------------|------|--------|
| **Buildings** ||||||
| `glowhouse_t1` | building | Glowhouse base — patched grow racks, warm window glow | 512×512 PNG | GPT Image 2 | **approved (HERO ANCHOR)** |
| `glowhouse_t2` | building | Glowhouse + skylights project | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `glowhouse_t3` | building | Glowhouse fully developed (vine canopy, extra pane stack) | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `glowhouse_t3_skylights` | building alternate | Glowhouse skylights-complete panel state; source master preserved, runtime derivative mounted by V21 at `visuals/generated/runtime/glowhouse_skylights_512.webp` | 1254x1254 PNG master -> 512x512 WebP runtime | GPT Image 2 (thinking) + alpha recovery/downscale | **approved; mounted V21** |
| `solder_nook_t1` | building | Solder Nook base — cramped bench, soldering iron, scrap shelf | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `solder_nook_t2` | building | Solder Nook with extra workbench panel + drone-packing rack | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `solder_nook_t3` | building | Solder Nook fully developed (CRT route terminal + hanging plants) | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `lantern_gate_t1` | building | Lantern Gate base — strung lanterns, dispatch arch | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `lantern_gate_t2` | building | Lantern Gate + beacon project | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `lantern_gate_t3` | building | Lantern Gate fully developed (drone pad, signal pylons) | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `lantern_gate_t3_beacon_lit` | building alternate | Lantern Gate beacon-lit source; evaluated by V22 and parked because baked checkerboard/alpha recovery plus purple lamps are not runtime-safe enough for mounting | 1254x1254 PNG master | GPT Image 2 (thinking) | **parked V22; do not mount until clean alpha/palette pass** |
| `project_board_t1` | building | Project Board base — rainproof corkboard, pinned notes | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `project_board_t2` | building | Project Board + switchyard map pinned | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| `project_board_t3` | building | Project Board + archive terminal + index card binder | 512×512 PNG | GPT Image 2 (thinking) | **approved** |
| **Routes** ||||||
| `market_alley_ruins` | route | Shuttered noodle stalls, vending lights, courier drone | 512×320 PNG | GPT Image 2 (thinking) | **approved** |
| `flooded_server_farm` | route | Ankle-deep water, humming memory tanks, ozone | 512×320 PNG | Gemini Nano Banana | **approved** |
| `canal_relay_rooftops` | route | Slick canal roofs, relay boxes, laundry lines | 512×320 PNG | Gemini Nano Banana | **approved** |
| `neon_drain_switchyard` | route | Drain tunnels, signal pylons, neon runoff | 512×320 PNG | Gemini Nano Banana | **approved** |
| `old_arcology_door` | route | Megastructure hatch, polite alarm light, scale figure | 512×320 PNG | Gemini Nano Banana | **approved** |
| **Projects (in-village state icons)** ||||||
| `proj_skylights` | project | Patched skylight panels detail | 128×128 PNG | GPT Image 2 (thinking) | **approved** |
| `proj_beacon` | project | Beacon relay atop gate detail | 128×128 PNG | Gemini Nano Banana | **approved** |
| `proj_switchyard_map` | project | Switchyard map pinned | 128×128 PNG | GPT Image 2 (thinking) | **approved** |
| `proj_archive_terminal` | project | Archive terminal detail | 128×128 PNG | GPT Image 2 (thinking) | **approved** |
| **Portraits** ||||||
| `portrait_miri` | portrait | Miri ¾ pose. Practical, dry. Layered raincoat, tool belt | 256×384 PNG | GPT Image 2 (thinking) | **approved** |
| `portrait_player` | portrait | Player avatar/crew-operator reference; evaluated by V24 and parked because no current surface benefits enough to canonize the player portrait | 1696×2528 JPG master | Gemini Nano Banana | **approved; parked V24** |
| **Resources** (HUD icons) ||||||
| `icon_biomass` | icon | Glowing leaf cluster | 64×64 SVG | hand-built | **approved** |
| `icon_parts` | icon | Pressed metal sheet with rivets | 64×64 SVG | hand-built | **approved** |
| `icon_supplies` | icon | Crate with cable tie | 64×64 SVG | hand-built | **approved** |
| `icon_scrap` | icon | Bent rebar + bolt | 64×64 SVG | hand-built | **approved** |
| `icon_route_data` | icon | Folded paper map with mint pin | 64×64 SVG | hand-built | **approved** |
| `icon_blueprints` | icon | Rolled blueprint with rubber band | 64×64 SVG | hand-built | **approved** |
| `icon_route_memory` | icon | Mint-glowing knot of cable | 64×64 SVG | hand-built | **approved** |
| **Video loops** ||||||
| `vid_gate_dispatch` | video | Lantern Gate sends crew out, single drone exits left, returns to rest | 1024×576 8s loop, WebM VP9 353KB (3.1MB MP4 master kept) | Veo 3.1 (Google AI Studio) + cap_landscape_master ref + 6-frame crossfade post | **approved 2026-05-05** (3rd attempt; painted-master reference solved subject + frame-0 problem; seam 2.77 post-fix) |
| `vid_gate_return` | video | Lantern Gate, drone arrives, beacon pulses | 1024×640 4-6s loop | Veo 3 | parked (same blocker as vid_gate_dispatch) |
| `vid_rain_ambience` | video | Wet cobblestone, rain at angle, gentle puddle ripples (corner lantern) | 768×432 8s VP9 WebM 387KB (1280×720 MP4 master kept) | Veo 3 | **approved** |
| **Departure ceremony** ||||||
| `ceremony_first_launch` | hero | Wide diorama: village from outside, lanterns lit, crew at rainline edge | 1280×720 PNG | GPT Image 2 (thinking) | **approved** |
| `ceremony_return` | hero | Wide diorama: returned crew arriving home with route memory | 1280×720 PNG | Gemini Nano Banana | **approved** |
| **Steam capsule package** ||||||
| `cap_landscape_master_v1` | capsule master | 16:5 painterly hero — Lantern Gate center, all 4 buildings visible, drone FG, distant pylons | 3168×1344 PNG | NB2 Pro | **approved** |
| `cap_vertical_master_v1` | capsule master | 2:3 painterly hero — Lantern Gate dominant silhouette + dispatch base + cobblestone | 1696×2528 PNG | NB2 Pro (with lantern_gate_t3 ref) | **approved** |
| `cap_library_hero` | Steam library hero (top of game's library page) | 3840×1240 PNG | crop from landscape master | **done** |
| `cap_header` | Steam header capsule (top of store page — primary ad) | 920×430 PNG | crop from landscape master | **done** |
| `cap_main` | Steam main capsule (homepage featured) | 1232×706 PNG | crop from landscape master | **done** |
| `cap_small` | Steam small capsule (search results, lists) | 462×174 PNG | crop from landscape master | **done** (logo overlay needed before Steam upload) |
| `cap_page_background` | Steam store page BG (mostly hidden behind UI) | 1438×810 PNG | crop from landscape master | **done** |
| `cap_library_capsule` | Steam library tile (user's library) | 600×900 PNG | crop from vertical master | **done** |
| `cap_vertical` | Steam vertical capsule (some featured slots) | 374×448 PNG | crop from vertical master | **done** |
| `cap_logo` | Steam library logo (transparent PNG, overlays library hero) — wordmark "NEON VILLAGE" stacked, hand-painted slab-serif amber on transparent BG, mint lantern sub-mark | 1280×720 transparent PNG (5504×3072 4K master kept) | NB2 Pro (Google AI Studio) + alpha-mask post-process | **done** |
| `hub_mark_rainline_commons` | Hub-specific wordmark for Rainline Commons (first hub of Neon Village); source master preserved, runtime derivative mounted by V23 in the Atlas map at `visuals/generated/runtime/rainline_commons_hub_mark_512.webp` | 5504×3072 4K master -> cropped 512×252 WebP runtime | NB2 Pro + crop/downscale | **approved; mounted V23** |
| **UI illustrations** ||||||
| `ui_no_expedition` | illustration | Empty Lantern Gate state for status dock | 1024×512 PNG (master, downscale at runtime) | GPT Image 2 (thinking) | **approved** |
| `ui_route_lock_seal` | illustration | Padlock over route — soft amber wax-seal style | 64×64 SVG | hand-built | **approved** |
| `ui_objective_chevron` | illustration | Mint chevron arrow for "Next Commons Step" badge | 32×32 SVG | hand-built | **approved** |
| **Atlas illustrations** ||||||
| `atlas_tier_1_greenline_postcard` | illustration | Greenline canopy-outpost postcard for atlas panel Tier 1 (locked preview state) — bell-jar silo with living wood scaffolding, bioluminescent moss, amber windows, mint lantern strings, banana-palm fern framing, dusk violet→amber sky, drone with personality. Sourced from moodboard refs 06/07/08/11/15. | ≥1024×768 JPG (8.8 MB master kept) | GPT 5.5 Pro Extended (Imagen) | **approved 2026-05-06 (14/14, ships)** |
| **In-game village backdrop** ||||||
| `village_hero_v2` | backdrop | Rainline Commons village backdrop — rooftop 3/4 view, twin signal pylons, lantern strings, wet cobblestone foreground for sprite overlay; clean center floor (no figure) | 5504×3072 JPG master | NB2 Pro | **approved 2026-05-06 (canonical in-game backdrop)** |
| `village_hero_v3` | backdrop | Same scene as v2 with small luminous figure dead-center cobblestone | 5504×3072 JPG master | NB2 Pro | **archived (marketing alt; figure clashes with sprite layer)** |
| `hub_backdrop_v2_fallback` | backdrop | Closer/lower-angle Rainline Commons hub view — denser foreground, less depth; for narrow-aspect strip layout if village_hero_v2 letterboxes | 5504×3072 JPG master | NB2 Pro | **approved 2026-05-06 (narrow-aspect fallback)** |
| `cap_header_v2` | (rejected) | Flat vector silhouette of single building on cream BG, single antenna | 460×215 PNG (HALF Steam spec 920×430) | unknown | **rejected 2026-05-06** — palette violation (cream/white BG), centered camera, wrong dims, full style-family drift from painterly cozy-cyberpunk lock. Use existing `cap_header` (cropped from `cap_landscape_master_v1`). |
| `cap_small_v2` | (rejected) | Same flat silhouette family as `cap_header_v2` | 231×87 PNG (HALF Steam spec 462×174) | unknown | **rejected 2026-05-06** — same reasons as `cap_header_v2`. Use existing `cap_small`. |
| **Gearwell hero plates (2026-05-17 reboot)** ||||||
| `hero_gearwell_v1` | hero | Gearwell hero plate — Kowloon-dense village wedged between two verdigris-streaked iron pillars at the bottom of a colossal still-running mechanism cavity. Painterly + cinematic-rendering hybrid. Foreground: wet plaza puddles with inverted lantern reflections, paper-lantern strings, warm crew silhouettes, route gate, salvage CRT screens (cool-mint phosphor). Mid-distance: dense hive-city silhouettes with warm window pinpricks, walkway bridges with tiny figures, tall improvised chimney exiting top of frame, drive belts, steam plumes. Background: veiled colossal horizon gear (~75–80% haze, gear discovered-second), secondary smaller gear upper-right, diagonal warm light shaft. First dual-register reference asset (Gearwell mechanism palette dominant + Rainline village accent demoted to lantern/CRT layer). | 5504×3072 PNG | NB2 (Google AI Studio, 7-iteration v1→v5.2 in-chat chain) + Python CRT desat post-process (`scripts/fixup_gearwell_crt_desat.py`) | **approved 2026-05-17** — Claude.ai Design validation REFINE→ship after v5/v5.1/v5.2 surgical batch; manual CRT pixel-mask post-process closed the chord-break that NB2 refused across 3 iterations. Canonical first Gearwell-register hero. |
| `hero_gearwell_v4` | hero archive | v4 plate from the v1→v5.2 iteration chain — preserved at `visuals/generated/heroes/gearwell_hero_v4.jpg`. Cinematic film-still rendering hybrid established at v4 (DOF + specular + lantern bloom + atmospheric particulate) before the four-refinement surgical batch. Superseded by `hero_gearwell_v1`. Historical reference. | 5504×3072 JPG | NB2 (Google AI Studio) | **archived 2026-05-17** — superseded by `hero_gearwell_v1` after Claude.ai Design validation pass (12/15 rubric → 14+/15 target). |
| **Drops — Canal Silt set** ||||||
| `pebble_knot` | drop | Three small mint river-pebbles tied flat in a hand-knotted waxed cord. Charm slot. | 1024×1024 PNG (master + raw JPG kept at `_raw_pebble_knot.jpg`) | NB2 Pro / Nano Banana (Google AI Studio) | **approved 2026-05-08** — round 1 cleared 14/16; post-processed via `scripts/process-drop-icons.py` |
| `silt_glass` | drop | Small antique brass-rimmed magnifier with mint moss + canal silt on the rim, water droplet on the lens, amber pinpoint reflection. Lens slot. | 1024×1024 PNG (master + raw JPG kept) | NB2 Pro / Nano Banana | **approved 2026-05-08 (borderline)** — round 1 cleared 14/16 with corners-only post-process; lens interior has faint grid texture from JPG-baked checkerboard remnants the corner flood couldn't reach (invisible at 96×96 runtime scale). |
| `canal_spool` | drop | Coil of mint-oxidized copper wire wrapped around a small wooden spool, waxed-cord knot, water drip on underside. Kit slot. | 1024×1024 PNG (master + raw JPG kept) | NB2 Pro / Nano Banana | **approved 2026-05-08** — round 1 cleared 15/16 (strongest of the four), post-processed cleanly |
| `drain_hook` | drop | Rusted iron drainage hook with mint moss in the curve, waxed cord at the eye, amber pip at tip, suggestive squiggle script along the body. Kit slot. | 4096×4096 PNG (master + raw JPG kept) | NB2 Pro / Nano Banana | **approved 2026-05-08 (round 2)** — round 1 had palette-swatch row (hard reject); round 2 with anti-swatch reinforcement clause cleared 14/16 cleanly. Set coherence pass: all 4 Canal Silt items SHIP. |
| **Drops — Lantern Watch set** ||||||
| `amber_loupe` | drop | Small amber-tinted jeweler's loupe with matte brass body + hand-tooled chevron pattern, short brown leather strap, single amber highlight caught inside the lens. Lens slot. | 1024×1024 PNG (master + raw JPG kept at `_raw_amber_loupe.jpg`) | NB2 Pro / Nano Banana | **approved 2026-05-08 (round 2)** — round 1 was photoreal/3D-rendered chrome with a transparency hole through the amber lens (HARD reject criteria #10/#12); round 2 with anti-photoreal + glass-interior-fill clauses cleared ~15/16. |
| `wick_trimmer` | drop | Old brass wick scissors with carved bone handles featuring mint-stained inset, waxed wick threaded through one finger-loop, amber-warm metal patina. Kit slot. | 1024×1024 PNG (master + raw JPG kept) | NB2 Pro / Nano Banana | **approved 2026-05-08** — round 1 cleared ~15/16; painterly stroke + bone-handle/mint-inset material vocab landed cleanly. |
| `match_tin` | drop | Small battered painted tin matchbox in warm-amber paint with flaked brass underneath, single matchstick on closed lid with coral matchhead tip, brown waxed cord wrap with knot. Charm slot. | 1024×1024 PNG (master + raw JPG kept) | NB2 Pro / Nano Banana | **approved 2026-05-08 (round 2)** — round 1 painted the tin in cool mint/sky-blue (set-coherence fail vs Lantern Watch warm-amber anchor) + rendered the cord black (palette violation #2); round 2 pinned warm-amber paint + brown cord clauses cleared ~15/16. |
| `lantern_bead` | drop | Single round amber glass bead on frayed brown waxed cord, interior caught reflection (not outward aura), tiny brass bell at one cord end. Charm slot. | 1024×1024 PNG (master + raw JPG kept) | NB2 Pro / Nano Banana | **approved 2026-05-08** — round 1 cleared ~15/16 with preventive `SUBJECT COLOR LOCK` clause active (color-lock prevented the multi-hue-facet failure mode that hit Pebble Knot in Canal Silt round 1). Set coherence pass: all 4 Lantern Watch items SHIP. |

## Generation Order

Recommended order to maximize style coherence:

1. **`glowhouse_t1`** — first hero asset. Iterate until approved. This locks the entire visual family.
2. For variants, use source-image-aware editing with explicit preserve clauses. Whisk is deprecated for new work.
3. **Routes** (5) — Market Alley first since it's the first-run route.
4. **Remaining buildings** (3 buildings × 3 tiers).
5. **Projects** (4 detail icons).
6. **Portraits** (Miri, then player).
7. **Resource icons** (7) — these can be hand-built SVG and don't need style-lock.
8. **Video loops** — last. Cheapest to redo, but they need the building art finalized so motion matches.
9. **Ceremony heroes** — wide shots that depend on every other asset existing.

## Reject Criteria

A generation is rejected if any of:
- Pure white surfaces appear (palette violation).
- A wholly new hue family appears (cyan-green, hot pink, true red).
- Type appears that's a real language word (signs should be suggestive, not legible).
- Composition is centered camera-on (buildings/routes use 3/4 isometric or diorama framing; hub raster planes use the side-on parallax contract in their live package).
- Subject < 40% of frame (subject must dominate).
- Style-family drift (compare side-by-side with current approved hero).
