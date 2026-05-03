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
| `glowhouse_t1` | building | Glowhouse base — patched grow racks, warm window glow | 512×512 PNG | Imagen 4 | pending |
| `glowhouse_t2` | building | Glowhouse + skylights project | 512×512 PNG | Imagen 4 | pending |
| `glowhouse_t3` | building | Glowhouse fully developed (vine canopy, extra pane stack) | 512×512 PNG | Imagen 4 | pending |
| `solder_nook_t1` | building | Solder Nook base — cramped bench, soldering iron, scrap shelf | 512×512 PNG | Imagen 4 | pending |
| `solder_nook_t2` | building | Solder Nook with extra workbench panel + drone-packing rack | 512×512 PNG | Imagen 4 | pending |
| `solder_nook_t3` | building | Solder Nook fully developed (village routing terminal added) | 512×512 PNG | Imagen 4 | pending |
| `lantern_gate_t1` | building | Lantern Gate base — strung lanterns, dispatch arch | 512×512 PNG | Imagen 4 | pending |
| `lantern_gate_t2` | building | Lantern Gate + beacon project | 512×512 PNG | Imagen 4 | pending |
| `lantern_gate_t3` | building | Lantern Gate fully developed (drone pad, signal pylons) | 512×512 PNG | Imagen 4 | pending |
| `project_board_t1` | building | Project Board base — rainproof corkboard, pinned notes | 512×512 PNG | Imagen 4 | pending |
| `project_board_t2` | building | Project Board + switchyard map pinned | 512×512 PNG | Imagen 4 | pending |
| `project_board_t3` | building | Project Board + archive terminal | 512×512 PNG | Imagen 4 | pending |
| **Routes** ||||||
| `market_alley_ruins` | route | Shuttered noodle stalls, vending lights, courier drone | 512×320 PNG | Imagen 4 | pending |
| `flooded_server_farm` | route | Ankle-deep water, humming memory tanks, ozone | 512×320 PNG | Imagen 4 | pending |
| `canal_relay_rooftops` | route | Slick canal roofs, relay boxes, laundry lines | 512×320 PNG | Imagen 4 | pending |
| `neon_drain_switchyard` | route | Drain tunnels, signal pylons, neon runoff | 512×320 PNG | Imagen 4 | pending |
| `old_arcology_door` | route | Megastructure hatch, polite alarm light, scale figure | 512×320 PNG | Imagen 4 | pending |
| **Projects (in-village state icons)** ||||||
| `proj_skylights` | project | Patched skylight panels detail | 128×128 PNG | GPT Image 2 | pending |
| `proj_beacon` | project | Beacon relay atop gate detail | 128×128 PNG | GPT Image 2 | pending |
| `proj_switchyard_map` | project | Switchyard map pinned | 128×128 PNG | GPT Image 2 | pending |
| `proj_archive_terminal` | project | Archive terminal detail | 128×128 PNG | GPT Image 2 | pending |
| **Portraits** ||||||
| `portrait_miri` | portrait | Miri ¾ pose. Practical, dry. Layered raincoat, tool belt | 256×384 PNG | Imagen 4 | pending |
| `portrait_player` | portrait | Player avatar (player has no canon look — generic crew, hooded raincoat) | 256×384 PNG | Imagen 4 | pending |
| **Resources** (HUD icons) ||||||
| `icon_biomass` | icon | Glowing leaf cluster | 64×64 SVG | hand-built / GPT Image | pending |
| `icon_parts` | icon | Pressed metal sheet with rivets | 64×64 SVG | hand-built / GPT Image | pending |
| `icon_supplies` | icon | Crate with cable tie | 64×64 SVG | hand-built / GPT Image | pending |
| `icon_scrap` | icon | Bent rebar + bolt | 64×64 SVG | hand-built / GPT Image | pending |
| `icon_route_data` | icon | Folded paper map with mint pin | 64×64 SVG | hand-built / GPT Image | pending |
| `icon_blueprints` | icon | Rolled blueprint with rubber band | 64×64 SVG | hand-built / GPT Image | pending |
| `icon_route_memory` | icon | Mint-glowing knot of cable | 64×64 SVG | hand-built / GPT Image | pending |
| **Video loops** ||||||
| `vid_gate_dispatch` | video | Lantern Gate sends crew out, lanterns flicker, drone exits | 1024×640 4-6s loop | Veo 3 | pending |
| `vid_gate_return` | video | Lantern Gate, drone arrives, beacon pulses | 1024×640 4-6s loop | Veo 3 | pending |
| `vid_rain_ambience` | video | Wet rooftop tile, rain at angle, gentle puddle ripples | 1024×640 6-10s loop | Sora 2 | pending |
| **Departure ceremony** ||||||
| `ceremony_first_launch` | hero | Wide diorama: village from outside, lanterns lit, crew at rainline edge | 1280×720 PNG | Imagen 4 | pending |
| `ceremony_return` | hero | Wide diorama: returned crew arriving home with route memory | 1280×720 PNG | Imagen 4 | pending |
| **UI illustrations** ||||||
| `ui_no_expedition` | illustration | Empty Lantern Gate state for status dock | 256×128 PNG | GPT Image 2 | pending |
| `ui_route_lock_seal` | illustration | Padlock over route — soft amber wax-seal style | 64×64 SVG | hand-built | pending |
| `ui_objective_chevron` | illustration | Mint chevron arrow for "Next Commons Step" badge | 32×32 SVG | hand-built | pending |

## Generation Order

Recommended order to maximize style coherence:

1. **`glowhouse_t1`** — first hero asset. Iterate until approved. This locks the entire visual family.
2. Run Whisk style-transfer using `glowhouse_t1` as the reference for every subsequent building tier and the 5 route cards.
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
- Composition is centered camera-on (must be 3/4 isometric for buildings/routes).
- Subject < 40% of frame (subject must dominate).
- Style-family drift (compare side-by-side with current approved hero).
