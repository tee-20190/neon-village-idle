> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.7 Visual Asset Deliverables

Final art can replace vector fallbacks without changing code-facing `asset_id` values. Missing external art is expected in this slice; the manifest keeps deterministic fallbacks active until generated assets are available.

| asset_id | asset_kind | trigger_state | source_asset | fallback_type |
| --- | --- | --- | --- | --- |
| building_overlay_skylights_roof_glow | building_overlay | `projects.skylights.completed === true` | `visuals/generated/buildings/glowhouse_t3.png` | vector_glow |
| lighting_change_skylights_lane_reflections | lighting_change | `projects.skylights.completed === true` | new | tint_only |
| particle_skylights_window_motes | particle | `projects.skylights.completed === true` | new | vector_particle |
| building_overlay_beacon_lit_lens | building_overlay | `projects.beacon.completed === true` | `visuals/generated/buildings/lantern_gate_t3.png` | vector_glow |
| ambient_loop_beacon_slow_sweep | ambient_loop | `projects.beacon.completed === true` | new | vector_glow |
| lighting_change_beacon_warm_pool | lighting_change | `projects.beacon.completed === true` | new | tint_only |
| building_overlay_switchyard_map_board | building_overlay | `projects.mapSwitchyard.completed === true` | `visuals/generated/buildings/project_board_t3.png` | vector_glow |
| route_marker_switchyard_stringlines | route_marker | `projects.mapSwitchyard.completed === true` | new | vector_marker |
| particle_switchyard_signal_sparks | particle | `projects.mapSwitchyard.completed === true && unlockedRouteCount >= 3` | new | vector_particle |
| building_overlay_archive_plan_shelves | building_overlay | `projects.archiveDeparturePlans.completed === true` | `visuals/generated/buildings/solder_nook_t3.png` | vector_glow |
| particle_archive_paper_drift | particle | `projects.archiveDeparturePlans.completed === true` | new | vector_particle |
| route_marker_r01_rain_puddle_pin | route_marker | `routes.route01.unlocked === true` | new | vector_marker |
| route_marker_r02_lantern_post | route_marker | `routes.route02.unlocked === true` | new | vector_marker |
| route_marker_r03_switchyard_arrow | route_marker | `routes.route03.unlocked === true` | new | vector_marker |
| route_marker_r04_rooftop_flag | route_marker | `routes.route04.unlocked === true` | new | vector_marker |
| route_marker_r05_departure_waystone | route_marker | `routes.route05.unlocked === true` | new | vector_marker |
| gate_carving_seal_01_leafline | gate_carving | `seals.seal01.purchased === true` | `visuals/generated/buildings/lantern_gate_t3.png` | vector_carving |
| gate_carving_seal_02_circuit | gate_carving | `seals.seal02.purchased === true` | `visuals/generated/buildings/lantern_gate_t3.png` | vector_carving |
| gate_carving_seal_03_rainstar | gate_carving | `seals.seal03.purchased === true` | `visuals/generated/buildings/lantern_gate_t3.png` | vector_carving |
| ambient_loop_major_expedition_homecoming_flags | ambient_loop | `prestige.majorExpeditionCompleteThisWatershed === true` | new | vector_marker |
| lighting_change_major_expedition_dawn_rim | lighting_change | `prestige.majorExpeditionCompleteThisWatershed === true` | new | tint_only |
| lighting_change_watershed_reset_blue_sheen | lighting_change | `prestige.firstWatershedComplete === true` | new | tint_only |
| building_overlay_memory_primer_glyphs | building_overlay | `purchasedPrimerCount > 0` | `visuals/generated/buildings/project_board_t3.png` | vector_carving |
| particle_post_watershed_gold_motes | particle | `prestige.firstWatershedComplete === true && purchasedSealCount >= 1` | new | vector_particle |
