import type { VillageAssetId, VillageAssetKind } from "./visualTypes";

export interface VillageVisualAssetManifestEntry {
  readonly assetId: VillageAssetId;
  readonly assetKind: VillageAssetKind;
  readonly path: string;
  readonly fallback:
    | "vector_glow"
    | "vector_marker"
    | "vector_carving"
    | "vector_particle"
    | "tint_only";
  readonly anchor: {
    readonly x: number;
    readonly y: number;
  };
  readonly scale: number;
  readonly alpha: number;
}

const entries = [
  ["building_variant_glowhouse_t1", "building_variant", "visuals/generated/buildings/sprites/glowhouse_t1.png", "tint_only", 869, 278, 1, 1],
  ["building_variant_glowhouse_t2", "building_variant", "visuals/generated/buildings/sprites/glowhouse_t2.png", "tint_only", 869, 278, 1, 1],
  ["building_variant_glowhouse_t3", "building_variant", "visuals/generated/buildings/sprites/glowhouse_t3.png", "tint_only", 869, 278, 1, 1],
  ["building_variant_solder_nook_t1", "building_variant", "visuals/generated/buildings/sprites/solder_nook_t1.png", "tint_only", 182, 275, 1, 1],
  ["building_variant_solder_nook_t2", "building_variant", "visuals/generated/buildings/sprites/solder_nook_t2.png", "tint_only", 182, 275, 1, 1],
  ["building_variant_solder_nook_t3", "building_variant", "visuals/generated/buildings/sprites/solder_nook_t3.png", "tint_only", 182, 275, 1, 1],
  ["building_variant_lantern_gate_t1", "building_variant", "visuals/generated/buildings/sprites/lantern_gate_t1.png", "tint_only", 490, 219, 1, 1],
  ["building_variant_lantern_gate_t2", "building_variant", "visuals/generated/buildings/sprites/lantern_gate_t2.png", "tint_only", 490, 219, 1, 1],
  ["building_variant_lantern_gate_t3", "building_variant", "visuals/generated/buildings/sprites/lantern_gate_t3.png", "tint_only", 490, 219, 1, 1],
  ["building_variant_project_board_t1", "building_variant", "visuals/generated/buildings/sprites/project_board_t1.png", "tint_only", 727, 254, 1, 1],
  ["building_variant_project_board_t2", "building_variant", "visuals/generated/buildings/sprites/project_board_t2.png", "tint_only", 727, 254, 1, 1],
  ["building_variant_project_board_t3", "building_variant", "visuals/generated/buildings/sprites/project_board_t3.png", "tint_only", 727, 254, 1, 1],
  ["building_overlay_skylights_roof_glow", "building_overlay", "visuals/generated/buildings/glowhouse_t3.png", "vector_glow", 875, 205, 1, 0.75],
  ["lighting_change_skylights_lane_reflections", "lighting_change", "visuals/generated/lighting/skylights_lane_reflection.png", "tint_only", 830, 380, 1, 0.2],
  ["particle_skylights_window_motes", "particle", "new", "vector_particle", 870, 295, 1, 0.7],
  ["building_overlay_beacon_lit_lens", "building_overlay", "visuals/generated/buildings/lantern_gate_t3.png", "vector_glow", 490, 198, 1, 0.85],
  ["ambient_loop_beacon_slow_sweep", "ambient_loop", "new", "vector_glow", 490, 198, 1, 0.5],
  ["lighting_change_beacon_warm_pool", "lighting_change", "visuals/generated/lighting/beacon_warm_pool.png", "tint_only", 490, 310, 1, 0.18],
  ["building_overlay_switchyard_map_board", "building_overlay", "visuals/generated/buildings/project_board_t3.png", "vector_glow", 736, 250, 1, 0.8],
  ["route_marker_switchyard_stringlines", "route_marker", "new", "vector_marker", 688, 276, 1, 0.8],
  ["particle_switchyard_signal_sparks", "particle", "new", "vector_particle", 748, 240, 1, 0.75],
  ["building_overlay_archive_plan_shelves", "building_overlay", "visuals/generated/buildings/solder_nook_t3.png", "vector_glow", 178, 302, 1, 0.7],
  ["building_overlay_causeway_wind_chimes", "building_overlay", "new", "tint_only", 514, 230, 1, 0.72],
  ["building_overlay_mirror_lane_braces", "building_overlay", "new", "tint_only", 552, 248, 1, 0.72],
  ["building_overlay_transit_beacon_labels", "building_overlay", "new", "tint_only", 576, 258, 1, 0.7],
  ["building_overlay_aqueduct_signal_gutters", "building_overlay", "new", "tint_only", 604, 268, 1, 0.7],
  ["building_overlay_blackout_market_awnings", "building_overlay", "new", "tint_only", 714, 268, 1, 0.68],
  ["building_overlay_pumpworks_valve_tags", "building_overlay", "new", "tint_only", 208, 316, 1, 0.68],
  ["building_overlay_sump_orchard_stakes", "building_overlay", "new", "tint_only", 842, 318, 1, 0.66],
  ["building_overlay_kettle_bridge_braces", "building_overlay", "new", "tint_only", 524, 286, 1, 0.66],
  ["building_overlay_ticket_stub_sorter", "building_overlay", "new", "tint_only", 764, 348, 1, 0.64],
  ["building_overlay_observatory_rainmarks", "building_overlay", "new", "tint_only", 804, 260, 1, 0.64],
  ["building_overlay_north_pump_sealant", "building_overlay", "new", "tint_only", 236, 334, 1, 0.64],
  ["particle_archive_paper_drift", "particle", "new", "vector_particle", 236, 288, 1, 0.65],
  ["route_marker_r01_rain_puddle_pin", "route_marker", "new", "vector_marker", 340, 438, 1, 0.85],
  ["route_marker_r02_lantern_post", "route_marker", "new", "vector_marker", 378, 438, 1, 0.85],
  ["route_marker_r03_switchyard_arrow", "route_marker", "new", "vector_marker", 416, 438, 1, 0.85],
  ["route_marker_r04_rooftop_flag", "route_marker", "new", "vector_marker", 454, 438, 1, 0.85],
  ["route_marker_r05_departure_waystone", "route_marker", "new", "vector_marker", 492, 438, 1, 0.85],
  ["route_marker_r06_signal_lantern_pin", "route_marker", "new", "vector_marker", 530, 438, 1, 0.85],
  ["route_marker_r07_mirror_underpass_pin", "route_marker", "new", "vector_marker", 568, 438, 1, 0.85],
  ["route_marker_r08_stormglass_yard_pin", "route_marker", "new", "vector_marker", 606, 438, 1, 0.85],
  ["route_marker_r09_aqueduct_spine_pin", "route_marker", "new", "vector_marker", 644, 438, 1, 0.85],
  ["route_marker_r10_blackout_market_pin", "route_marker", "new", "vector_marker", 682, 438, 1, 0.85],
  ["route_marker_r11_pumpworks_gallery_pin", "route_marker", "new", "vector_marker", 720, 438, 1, 0.85],
  ["route_marker_r12_sump_orchard_pin", "route_marker", "new", "vector_marker", 758, 438, 1, 0.83],
  ["route_marker_r13_kettle_bridge_pin", "route_marker", "new", "vector_marker", 796, 438, 1, 0.83],
  ["route_marker_r14_ticket_hall_pin", "route_marker", "new", "vector_marker", 834, 438, 1, 0.83],
  ["route_marker_r15_observatory_steps_pin", "route_marker", "new", "vector_marker", 872, 438, 1, 0.83],
  ["route_marker_r16_north_pump_pin", "route_marker", "new", "vector_marker", 910, 438, 1, 0.83],
  ["gate_carving_seal_01_leafline", "gate_carving", "visuals/generated/seals/seal_01_leafline.png", "vector_carving", 572, 438, 1, 0.9],
  ["gate_carving_seal_02_circuit", "gate_carving", "visuals/generated/seals/seal_02_circuit.png", "vector_carving", 612, 438, 1, 0.9],
  ["gate_carving_seal_03_rainstar", "gate_carving", "visuals/generated/seals/seal_03_rainstar.png", "vector_carving", 652, 438, 1, 0.9],
  ["gate_carving_seal_04_seed_cache", "gate_carving", "new", "vector_carving", 572, 466, 1, 0.86],
  ["gate_carving_seal_05_dock_knot", "gate_carving", "new", "vector_carving", 612, 466, 1, 0.86],
  ["gate_carving_seal_06_margin_stamp", "gate_carving", "new", "vector_carving", 652, 466, 1, 0.86],
  ["gate_carving_seal_07_rain_tick", "gate_carving", "new", "vector_carving", 692, 466, 1, 0.84],
  ["gate_carving_seal_08_lantern_wick", "gate_carving", "new", "vector_carving", 812, 466, 1, 0.84],
  ["gate_carving_seal_09_mudprint", "gate_carving", "new", "vector_carving", 852, 466, 1, 0.84],
  ["ambient_loop_major_expedition_homecoming_flags", "ambient_loop", "new", "vector_marker", 490, 300, 1, 0.8],
  ["lighting_change_major_expedition_dawn_rim", "lighting_change", "new", "tint_only", 480, 348, 1, 0.2],
  ["lighting_change_watershed_reset_blue_sheen", "lighting_change", "new", "tint_only", 480, 390, 1, 0.24],
  ["building_overlay_memory_primer_glyphs", "building_overlay", "visuals/generated/buildings/project_board_t3.png", "vector_carving", 744, 278, 1, 0.85],
  ["building_overlay_memory_primer_glyph_04_seed_cache", "building_overlay", "new", "vector_carving", 764, 306, 1, 0.74],
  ["building_overlay_memory_primer_glyph_05_dock_drill", "building_overlay", "new", "vector_carving", 784, 320, 1, 0.74],
  ["building_overlay_memory_primer_glyph_06_solder_labels", "building_overlay", "new", "vector_carving", 804, 306, 1, 0.72],
  ["building_overlay_memory_primer_glyph_07_archive_margin", "building_overlay", "new", "vector_carving", 824, 320, 1, 0.72],
  ["building_overlay_memory_primer_glyph_08_postcard_routine", "building_overlay", "new", "vector_carving", 844, 306, 1, 0.72],
  ["building_overlay_memory_primer_glyph_09_rain_tick", "building_overlay", "new", "vector_carving", 864, 320, 1, 0.7],
  ["building_overlay_memory_primer_glyph_10_lantern_checklist", "building_overlay", "new", "vector_carving", 884, 306, 1, 0.7],
  ["building_overlay_memory_primer_glyph_11_mudprint_sorting", "building_overlay", "new", "vector_carving", 904, 320, 1, 0.7],
  ["particle_post_watershed_gold_motes", "particle", "new", "vector_particle", 540, 388, 1, 0.6],
  ["particle_greenhouse_overgrowth_glimmer", "particle", "new", "vector_particle", 870, 260, 1, 0.58],
  ["particle_workshop_conversion_sparks", "particle", "new", "vector_particle", 182, 268, 1, 0.62],
  ["ambient_loop_gate_route_ready_flicker", "ambient_loop", "new", "vector_glow", 490, 218, 1, 0.42],
  ["particle_crew_homecoming_pennant", "particle", "new", "vector_marker", 430, 438, 1, 0.64],
  ["particle_miri_objective_wave", "particle", "new", "vector_glow", 566, 330, 1, 0.44],
  ["particle_project_board_ready_pulse", "particle", "new", "vector_glow", 736, 250, 1, 0.48],
  ["building_overlay_archive_pin_01", "building_overlay", "new", "vector_marker", 684, 236, 1, 0.68],
  ["building_overlay_archive_pin_02", "building_overlay", "new", "vector_marker", 704, 250, 1, 0.68],
  ["building_overlay_archive_pin_03", "building_overlay", "new", "vector_marker", 724, 236, 1, 0.68],
  ["building_overlay_archive_pin_04", "building_overlay", "new", "vector_marker", 744, 250, 1, 0.68],
  ["building_overlay_archive_pin_05", "building_overlay", "new", "vector_marker", 684, 278, 1, 0.62],
  ["building_overlay_archive_pin_06", "building_overlay", "new", "vector_marker", 704, 292, 1, 0.62],
  ["building_overlay_archive_pin_07", "building_overlay", "new", "vector_marker", 724, 278, 1, 0.62],
  ["building_overlay_archive_pin_08", "building_overlay", "new", "vector_marker", 744, 292, 1, 0.62],
  ["building_overlay_archive_pin_09", "building_overlay", "new", "vector_marker", 764, 278, 1, 0.6],
  ["building_overlay_archive_pin_10", "building_overlay", "new", "vector_marker", 784, 292, 1, 0.6],
  ["building_overlay_archive_pin_11", "building_overlay", "new", "vector_marker", 804, 278, 1, 0.58],
  ["building_overlay_archive_pin_12", "building_overlay", "new", "vector_marker", 824, 292, 1, 0.58],
  ["building_overlay_archive_pin_13", "building_overlay", "new", "vector_marker", 844, 278, 1, 0.56],
  ["building_overlay_archive_pin_14", "building_overlay", "new", "vector_marker", 864, 292, 1, 0.56],
  ["building_overlay_archive_pin_15", "building_overlay", "new", "vector_marker", 684, 320, 1, 0.54],
  ["building_overlay_archive_pin_16", "building_overlay", "new", "vector_marker", 704, 334, 1, 0.54],
  ["building_overlay_archive_pin_17", "building_overlay", "new", "vector_marker", 724, 320, 1, 0.54],
  ["building_overlay_archive_pin_18", "building_overlay", "new", "vector_marker", 744, 334, 1, 0.54],
  ["building_overlay_archive_pin_19", "building_overlay", "new", "vector_marker", 764, 320, 1, 0.54],
  ["building_overlay_archive_pin_20", "building_overlay", "new", "vector_marker", 784, 334, 1, 0.52],
  ["building_overlay_archive_pin_21", "building_overlay", "new", "vector_marker", 804, 320, 1, 0.52],
  ["building_overlay_archive_pin_22", "building_overlay", "new", "vector_marker", 824, 334, 1, 0.52],
  ["building_overlay_archive_pin_23", "building_overlay", "new", "vector_marker", 844, 320, 1, 0.52],
  ["building_overlay_archive_pin_24", "building_overlay", "new", "vector_marker", 864, 334, 1, 0.52],
  ["lighting_change_condition_active_01", "lighting_change", "new", "tint_only", 490, 346, 1, 0.16],
  ["lighting_change_condition_active_02", "lighting_change", "new", "tint_only", 182, 326, 1, 0.14],
  ["lighting_change_condition_active_03", "lighting_change", "new", "tint_only", 420, 410, 1, 0.16],
  ["lighting_change_condition_active_04", "lighting_change", "new", "tint_only", 490, 218, 1, 0.14],
  ["lighting_change_condition_active_05", "lighting_change", "new", "tint_only", 552, 248, 1, 0.14],
  ["lighting_change_condition_active_06", "lighting_change", "new", "tint_only", 208, 316, 1, 0.14],
  ["lighting_change_condition_active_07", "lighting_change", "new", "tint_only", 744, 278, 1, 0.14],
  ["lighting_change_condition_active_08", "lighting_change", "new", "tint_only", 572, 466, 1, 0.14],
  ["lighting_change_condition_active_09", "lighting_change", "new", "tint_only", 842, 318, 1, 0.13],
  ["lighting_change_condition_active_10", "lighting_change", "new", "tint_only", 524, 286, 1, 0.13],
  ["lighting_change_condition_active_11", "lighting_change", "new", "tint_only", 764, 348, 1, 0.13],
  ["lighting_change_condition_active_12", "lighting_change", "new", "tint_only", 804, 260, 1, 0.13],
  ["gate_carving_condition_complete_01", "gate_carving", "new", "vector_carving", 692, 438, 1, 0.86],
  ["gate_carving_condition_complete_02", "gate_carving", "new", "vector_carving", 732, 438, 1, 0.86],
  ["gate_carving_condition_complete_03", "gate_carving", "new", "vector_carving", 772, 438, 1, 0.86],
  ["gate_carving_condition_complete_04", "gate_carving", "new", "vector_carving", 812, 438, 1, 0.86],
  ["gate_carving_condition_complete_05", "gate_carving", "new", "vector_carving", 852, 438, 1, 0.84],
  ["gate_carving_condition_complete_06", "gate_carving", "new", "vector_carving", 892, 438, 1, 0.84],
  ["gate_carving_condition_complete_07", "gate_carving", "new", "vector_carving", 732, 466, 1, 0.82],
  ["gate_carving_condition_complete_08", "gate_carving", "new", "vector_carving", 772, 466, 1, 0.82],
  ["gate_carving_condition_complete_09", "gate_carving", "new", "vector_carving", 732, 492, 1, 0.8],
  ["gate_carving_condition_complete_10", "gate_carving", "new", "vector_carving", 772, 492, 1, 0.8],
  ["gate_carving_condition_complete_11", "gate_carving", "new", "vector_carving", 812, 492, 1, 0.8],
  ["gate_carving_condition_complete_12", "gate_carving", "new", "vector_carving", 852, 492, 1, 0.8]
] as const;

export const VILLAGE_VISUAL_ASSET_MANIFEST = Object.fromEntries(
  entries.map(([assetId, assetKind, path, fallback, x, y, scale, alpha]) => [
    assetId,
    {
      assetId,
      assetKind,
      path,
      fallback,
      anchor: { x, y },
      scale,
      alpha
    }
  ])
) as Readonly<Record<VillageAssetId, VillageVisualAssetManifestEntry>>;

export interface AtlasVisualAssetManifestEntry {
  readonly assetId: "atlas_tier_1_greenline_postcard";
  readonly path: "visuals/generated/atlas/optimized/tier_1_greenline_postcard_384.webp";
  readonly fallback: "locked_postcard";
}

const GREENLINE_POSTCARD_ASSET_URL = new URL(
  "../../visuals/generated/atlas/optimized/tier_1_greenline_postcard_384.webp",
  import.meta.url
).href;

export const ATLAS_VISUAL_ASSET_MANIFEST = {
  greenlinePostcard: {
    assetId: "atlas_tier_1_greenline_postcard",
    path: "visuals/generated/atlas/optimized/tier_1_greenline_postcard_384.webp",
    fallback: "locked_postcard"
  }
} as const satisfies Readonly<
  Record<"greenlinePostcard", AtlasVisualAssetManifestEntry>
>;

export function getAtlasVisualAssetUrl(
  entry: AtlasVisualAssetManifestEntry
): string {
  if (entry.assetId === "atlas_tier_1_greenline_postcard") {
    return GREENLINE_POSTCARD_ASSET_URL;
  }

  return `/${entry.path}`;
}
