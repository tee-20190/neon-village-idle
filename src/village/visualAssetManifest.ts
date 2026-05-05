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
  ["building_variant_glowhouse_t1", "building_variant", "visuals/generated/buildings/sprites/glowhouse_t1.png", "tint_only", 246, 214, 1, 1],
  ["building_variant_glowhouse_t2", "building_variant", "visuals/generated/buildings/sprites/glowhouse_t2.png", "tint_only", 246, 214, 1, 1],
  ["building_variant_glowhouse_t3", "building_variant", "visuals/generated/buildings/sprites/glowhouse_t3.png", "tint_only", 246, 214, 1, 1],
  ["building_variant_solder_nook_t1", "building_variant", "visuals/generated/buildings/sprites/solder_nook_t1.png", "tint_only", 714, 214, 1, 1],
  ["building_variant_solder_nook_t2", "building_variant", "visuals/generated/buildings/sprites/solder_nook_t2.png", "tint_only", 714, 214, 1, 1],
  ["building_variant_solder_nook_t3", "building_variant", "visuals/generated/buildings/sprites/solder_nook_t3.png", "tint_only", 714, 214, 1, 1],
  ["building_variant_lantern_gate_t1", "building_variant", "visuals/generated/buildings/sprites/lantern_gate_t1.png", "tint_only", 480, 408, 1, 1],
  ["building_variant_lantern_gate_t2", "building_variant", "visuals/generated/buildings/sprites/lantern_gate_t2.png", "tint_only", 480, 408, 1, 1],
  ["building_variant_lantern_gate_t3", "building_variant", "visuals/generated/buildings/sprites/lantern_gate_t3.png", "tint_only", 480, 408, 1, 1],
  ["building_variant_project_board_t1", "building_variant", "visuals/generated/buildings/sprites/project_board_t1.png", "tint_only", 480, 224, 1, 1],
  ["building_variant_project_board_t2", "building_variant", "visuals/generated/buildings/sprites/project_board_t2.png", "tint_only", 480, 224, 1, 1],
  ["building_variant_project_board_t3", "building_variant", "visuals/generated/buildings/sprites/project_board_t3.png", "tint_only", 480, 224, 1, 1],
  ["building_overlay_skylights_roof_glow", "building_overlay", "visuals/generated/buildings/glowhouse_t3.png", "vector_glow", 246, 154, 1, 0.75],
  ["lighting_change_skylights_lane_reflections", "lighting_change", "visuals/generated/lighting/skylights_lane_reflection.png", "tint_only", 270, 322, 1, 0.2],
  ["particle_skylights_window_motes", "particle", "new", "vector_particle", 246, 184, 1, 0.7],
  ["building_overlay_beacon_lit_lens", "building_overlay", "visuals/generated/buildings/lantern_gate_t3.png", "vector_glow", 480, 326, 1, 0.85],
  ["ambient_loop_beacon_slow_sweep", "ambient_loop", "new", "vector_glow", 480, 326, 1, 0.5],
  ["lighting_change_beacon_warm_pool", "lighting_change", "visuals/generated/lighting/beacon_warm_pool.png", "tint_only", 480, 390, 1, 0.18],
  ["building_overlay_switchyard_map_board", "building_overlay", "visuals/generated/buildings/project_board_t3.png", "vector_glow", 480, 205, 1, 0.8],
  ["route_marker_switchyard_stringlines", "route_marker", "new", "vector_marker", 480, 276, 1, 0.8],
  ["particle_switchyard_signal_sparks", "particle", "new", "vector_particle", 500, 218, 1, 0.75],
  ["building_overlay_archive_plan_shelves", "building_overlay", "visuals/generated/buildings/solder_nook_t3.png", "vector_glow", 714, 215, 1, 0.7],
  ["building_overlay_causeway_wind_chimes", "building_overlay", "new", "tint_only", 526, 382, 1, 0.72],
  ["particle_archive_paper_drift", "particle", "new", "vector_particle", 690, 250, 1, 0.65],
  ["route_marker_r01_rain_puddle_pin", "route_marker", "new", "vector_marker", 404, 456, 1, 0.85],
  ["route_marker_r02_lantern_post", "route_marker", "new", "vector_marker", 442, 456, 1, 0.85],
  ["route_marker_r03_switchyard_arrow", "route_marker", "new", "vector_marker", 480, 456, 1, 0.85],
  ["route_marker_r04_rooftop_flag", "route_marker", "new", "vector_marker", 518, 456, 1, 0.85],
  ["route_marker_r05_departure_waystone", "route_marker", "new", "vector_marker", 556, 456, 1, 0.85],
  ["route_marker_r06_signal_lantern_pin", "route_marker", "new", "vector_marker", 594, 456, 1, 0.85],
  ["gate_carving_seal_01_leafline", "gate_carving", "visuals/generated/seals/seal_01_leafline.png", "vector_carving", 438, 396, 1, 0.9],
  ["gate_carving_seal_02_circuit", "gate_carving", "visuals/generated/seals/seal_02_circuit.png", "vector_carving", 480, 396, 1, 0.9],
  ["gate_carving_seal_03_rainstar", "gate_carving", "visuals/generated/seals/seal_03_rainstar.png", "vector_carving", 522, 396, 1, 0.9],
  ["ambient_loop_major_expedition_homecoming_flags", "ambient_loop", "new", "vector_marker", 392, 352, 1, 0.8],
  ["lighting_change_major_expedition_dawn_rim", "lighting_change", "new", "tint_only", 480, 360, 1, 0.2],
  ["lighting_change_watershed_reset_blue_sheen", "lighting_change", "new", "tint_only", 480, 390, 1, 0.24],
  ["building_overlay_memory_primer_glyphs", "building_overlay", "visuals/generated/buildings/project_board_t3.png", "vector_carving", 318, 372, 1, 0.85],
  ["particle_post_watershed_gold_motes", "particle", "new", "vector_particle", 480, 360, 1, 0.6]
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
