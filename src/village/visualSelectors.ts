import {
  MEMORY_PRIMER_ORDER,
  PROJECT_ORDER,
  RAINLINE_CONDITION_ORDER,
  ROUTE_ORDER,
  SIGNAL_ARCHIVE_ORDER,
  WATERSHED_ORDER
} from "../sim/balance";
import type {
  BuildingId,
  RainlineConditionId,
  RouteId,
  RouteMemoryUpgradeId,
  SignalArchiveRecordId,
  VillageProjectId,
  WatershedSealId
} from "../sim/types";
import type {
  VillageAssetId,
  VillageAmbientCueVisualKey,
  VillageArchiveVisualKey,
  VillageConditionVisualKey,
  VillagePrimerVisualKey,
  VillageProjectVisualKey,
  VillageRouteVisualKey,
  VillageSealVisualKey
} from "./visualTypes";

export const PROJECT_VISUAL_KEYS = {
  skylights: "skylights",
  beacon: "beacon",
  mapSwitchyard: "mapSwitchyard",
  archiveDeparturePlans: "archiveDeparturePlans",
  causewayChimes: "causewayChimes",
  mirrorLaneBraces: "mirrorLaneBraces",
  transitBeacons: "transitBeacons",
  aqueductGutters: "aqueductGutters",
  blackoutAwnings: "blackoutAwnings",
  pumpworksValves: "pumpworksValves"
} as const;

export const ROUTE_VISUAL_KEYS_BY_ORDER = [
  "route01",
  "route02",
  "route03",
  "route04",
  "route05",
  "route06",
  "route07",
  "route08",
  "route09",
  "route10",
  "route11"
] as const;

export const SEAL_VISUAL_KEYS_BY_ORDER = [
  "seal01",
  "seal02",
  "seal03",
  "seal04",
  "seal05",
  "seal06"
] as const;

export const PRIMER_VISUAL_KEYS_BY_ORDER = [
  "primer01",
  "primer02",
  "primer03",
  "primer04",
  "primer05",
  "primer06",
  "primer07",
  "primer08"
] as const;

export const AMBIENT_CUE_VISUAL_KEYS = [
  "greenhouseNearCap",
  "workshopConversionReady",
  "gateRouteReady",
  "crewAlmostHome",
  "miriObjectiveChanged",
  "projectBuildReady"
] as const satisfies readonly VillageAmbientCueVisualKey[];

export const AMBIENT_CUE_ASSETS: Record<
  VillageAmbientCueVisualKey,
  VillageAssetId
> = {
  greenhouseNearCap: "particle_greenhouse_overgrowth_glimmer",
  workshopConversionReady: "particle_workshop_conversion_sparks",
  gateRouteReady: "ambient_loop_gate_route_ready_flicker",
  crewAlmostHome: "particle_crew_homecoming_pennant",
  miriObjectiveChanged: "particle_miri_objective_wave",
  projectBuildReady: "particle_project_board_ready_pulse"
};

export const ARCHIVE_VISUAL_KEYS_BY_ORDER = [
  "archive01",
  "archive02",
  "archive03",
  "archive04",
  "archive05",
  "archive06",
  "archive07",
  "archive08",
  "archive09",
  "archive10",
  "archive11",
  "archive12",
  "archive13",
  "archive14",
  "archive15",
  "archive16",
  "archive17",
  "archive18",
  "archive19"
] as const satisfies readonly VillageArchiveVisualKey[];

export const CONDITION_VISUAL_KEYS_BY_ORDER = [
  "condition01",
  "condition02",
  "condition03",
  "condition04",
  "condition05",
  "condition06",
  "condition07",
  "condition08"
] as const satisfies readonly VillageConditionVisualKey[];

export const ARCHIVE_RECORD_ASSETS: Record<
  VillageArchiveVisualKey,
  VillageAssetId
> = {
  archive01: "building_overlay_archive_pin_01",
  archive02: "building_overlay_archive_pin_02",
  archive03: "building_overlay_archive_pin_03",
  archive04: "building_overlay_archive_pin_04",
  archive05: "building_overlay_archive_pin_05",
  archive06: "building_overlay_archive_pin_06",
  archive07: "building_overlay_archive_pin_07",
  archive08: "building_overlay_archive_pin_08",
  archive09: "building_overlay_archive_pin_09",
  archive10: "building_overlay_archive_pin_10",
  archive11: "building_overlay_archive_pin_11",
  archive12: "building_overlay_archive_pin_12",
  archive13: "building_overlay_archive_pin_13",
  archive14: "building_overlay_archive_pin_14",
  archive15: "building_overlay_archive_pin_15",
  archive16: "building_overlay_archive_pin_16",
  archive17: "building_overlay_archive_pin_17",
  archive18: "building_overlay_archive_pin_18",
  archive19: "building_overlay_archive_pin_19"
};

export const CONDITION_ACTIVE_ASSETS: Record<
  VillageConditionVisualKey,
  VillageAssetId
> = {
  condition01: "lighting_change_condition_active_01",
  condition02: "lighting_change_condition_active_02",
  condition03: "lighting_change_condition_active_03",
  condition04: "lighting_change_condition_active_04",
  condition05: "lighting_change_condition_active_05",
  condition06: "lighting_change_condition_active_06",
  condition07: "lighting_change_condition_active_07",
  condition08: "lighting_change_condition_active_08"
};

export const CONDITION_COMPLETED_ASSETS: Record<
  VillageConditionVisualKey,
  VillageAssetId
> = {
  condition01: "gate_carving_condition_complete_01",
  condition02: "gate_carving_condition_complete_02",
  condition03: "gate_carving_condition_complete_03",
  condition04: "gate_carving_condition_complete_04",
  condition05: "gate_carving_condition_complete_05",
  condition06: "gate_carving_condition_complete_06",
  condition07: "gate_carving_condition_complete_07",
  condition08: "gate_carving_condition_complete_08"
};

export const BUILDING_VARIANT_ASSETS = {
  greenhouse: [
    "building_variant_glowhouse_t1",
    "building_variant_glowhouse_t2",
    "building_variant_glowhouse_t3"
  ],
  workshop: [
    "building_variant_solder_nook_t1",
    "building_variant_solder_nook_t2",
    "building_variant_solder_nook_t3"
  ],
  expedition_gate: [
    "building_variant_lantern_gate_t1",
    "building_variant_lantern_gate_t2",
    "building_variant_lantern_gate_t3"
  ],
  project_board: [
    "building_variant_project_board_t1",
    "building_variant_project_board_t2",
    "building_variant_project_board_t3"
  ]
} as const satisfies Record<BuildingId, readonly VillageAssetId[]>;

export const PROJECT_VISUAL_ID_HINTS = {
  skylights: ["skylights"],
  beacon: ["beacon"],
  mapSwitchyard: ["map_switchyard", "map-the-switchyard", "mapTheSwitchyard"],
  archiveDeparturePlans: [
    "archive_departure_plans",
    "archive-departure-plans",
    "archiveDeparturePlans"
  ],
  causewayChimes: [
    "tune-causeway-wind-chimes",
    "causeway",
    "chime"
  ],
  mirrorLaneBraces: [
    "brace-mirror-lane-underpass",
    "mirror-lane",
    "underpass"
  ],
  transitBeacons: [
    "tune-transit-yard-beacons",
    "transit-yard",
    "beacon"
  ],
  aqueductGutters: [
    "fit-aqueduct-signal-gutters",
    "aqueduct",
    "gutter"
  ],
  blackoutAwnings: [
    "pin-blackout-market-awnings",
    "blackout-market",
    "awning"
  ],
  pumpworksValves: [
    "restore-pumpworks-gallery-valves",
    "pumpworks",
    "valve"
  ]
} as const;

export const PROJECT_IDS_BY_VISUAL_KEY: Record<
  VillageProjectVisualKey,
  VillageProjectId
> = {
  skylights: "patch-glowhouse-skylights",
  beacon: "rig-lantern-gate-beacon",
  mapSwitchyard: "map-the-switchyard",
  archiveDeparturePlans: "archive-departure-plans",
  causewayChimes: "tune-causeway-wind-chimes",
  mirrorLaneBraces: "brace-mirror-lane-underpass",
  transitBeacons: "tune-transit-yard-beacons",
  aqueductGutters: "fit-aqueduct-signal-gutters",
  blackoutAwnings: "pin-blackout-market-awnings",
  pumpworksValves: "restore-pumpworks-gallery-valves"
};

export const PROJECT_ASSETS: Record<VillageProjectVisualKey, VillageAssetId[]> = {
  skylights: [
    "building_overlay_skylights_roof_glow",
    "lighting_change_skylights_lane_reflections",
    "particle_skylights_window_motes"
  ],
  beacon: [
    "building_overlay_beacon_lit_lens",
    "ambient_loop_beacon_slow_sweep",
    "lighting_change_beacon_warm_pool"
  ],
  mapSwitchyard: [
    "building_overlay_switchyard_map_board",
    "route_marker_switchyard_stringlines"
  ],
  archiveDeparturePlans: [
    "building_overlay_archive_plan_shelves",
    "particle_archive_paper_drift"
  ],
  causewayChimes: [
    "building_overlay_causeway_wind_chimes"
  ],
  mirrorLaneBraces: [
    "building_overlay_mirror_lane_braces"
  ],
  transitBeacons: [
    "building_overlay_transit_beacon_labels"
  ],
  aqueductGutters: [
    "building_overlay_aqueduct_signal_gutters"
  ],
  blackoutAwnings: [
    "building_overlay_blackout_market_awnings"
  ],
  pumpworksValves: [
    "building_overlay_pumpworks_valve_tags"
  ]
};

export const ROUTE_MARKER_ASSETS: Record<VillageRouteVisualKey, VillageAssetId> = {
  route01: "route_marker_r01_rain_puddle_pin",
  route02: "route_marker_r02_lantern_post",
  route03: "route_marker_r03_switchyard_arrow",
  route04: "route_marker_r04_rooftop_flag",
  route05: "route_marker_r05_departure_waystone",
  route06: "route_marker_r06_signal_lantern_pin",
  route07: "route_marker_r07_mirror_underpass_pin",
  route08: "route_marker_r08_stormglass_yard_pin",
  route09: "route_marker_r09_aqueduct_spine_pin",
  route10: "route_marker_r10_blackout_market_pin",
  route11: "route_marker_r11_pumpworks_gallery_pin"
};

export const SEAL_CARVING_ASSETS: Record<VillageSealVisualKey, VillageAssetId> = {
  seal01: "gate_carving_seal_01_leafline",
  seal02: "gate_carving_seal_02_circuit",
  seal03: "gate_carving_seal_03_rainstar",
  seal04: "gate_carving_seal_04_seed_cache",
  seal05: "gate_carving_seal_05_dock_knot",
  seal06: "gate_carving_seal_06_margin_stamp"
};

export const PRIMER_GLYPH_ASSETS: Record<VillagePrimerVisualKey, VillageAssetId> = {
  primer01: "building_overlay_memory_primer_glyphs",
  primer02: "building_overlay_memory_primer_glyphs",
  primer03: "building_overlay_memory_primer_glyphs",
  primer04: "building_overlay_memory_primer_glyph_04_seed_cache",
  primer05: "building_overlay_memory_primer_glyph_05_dock_drill",
  primer06: "building_overlay_memory_primer_glyph_06_solder_labels",
  primer07: "building_overlay_memory_primer_glyph_07_archive_margin",
  primer08: "building_overlay_memory_primer_glyph_08_postcard_routine"
};

export function getProjectVisualKey(
  projectId: VillageProjectId
): VillageProjectVisualKey {
  if (projectId === "patch-glowhouse-skylights") return "skylights";
  if (projectId === "rig-lantern-gate-beacon") return "beacon";
  if (projectId === "map-the-switchyard") return "mapSwitchyard";
  if (projectId === "tune-causeway-wind-chimes") return "causewayChimes";
  if (projectId === "brace-mirror-lane-underpass") return "mirrorLaneBraces";
  if (projectId === "tune-transit-yard-beacons") return "transitBeacons";
  if (projectId === "fit-aqueduct-signal-gutters") return "aqueductGutters";
  if (projectId === "pin-blackout-market-awnings") return "blackoutAwnings";
  if (projectId === "restore-pumpworks-gallery-valves") {
    return "pumpworksValves";
  }
  return "archiveDeparturePlans";
}

export function getProjectIdForVisualKey(
  key: VillageProjectVisualKey
): VillageProjectId | null {
  const explicitProjectId = PROJECT_IDS_BY_VISUAL_KEY[key];
  if (PROJECT_ORDER.includes(explicitProjectId)) return explicitProjectId;

  const hints = PROJECT_VISUAL_ID_HINTS[key];
  return (
    PROJECT_ORDER.find((projectId) =>
      hints.some((hint) => projectId.includes(hint))
    ) ?? null
  );
}

export function getRouteVisualKey(routeId: RouteId): VillageRouteVisualKey {
  return ROUTE_VISUAL_KEYS_BY_ORDER[ROUTE_ORDER.indexOf(routeId)];
}

export function getRouteIdForOrder(order: number): RouteId | null {
  return ROUTE_ORDER[order - 1] ?? null;
}

export function getSealVisualKey(
  sealId: WatershedSealId
): VillageSealVisualKey {
  return SEAL_VISUAL_KEYS_BY_ORDER[WATERSHED_ORDER.indexOf(sealId)];
}

export function getPrimerVisualKey(
  primerId: RouteMemoryUpgradeId
): VillagePrimerVisualKey {
  return PRIMER_VISUAL_KEYS_BY_ORDER[MEMORY_PRIMER_ORDER.indexOf(primerId)];
}

export function getArchiveVisualKey(
  recordId: SignalArchiveRecordId
): VillageArchiveVisualKey {
  return ARCHIVE_VISUAL_KEYS_BY_ORDER[SIGNAL_ARCHIVE_ORDER.indexOf(recordId)];
}

export function getSignalArchiveRecordIdForVisualKey(
  key: VillageArchiveVisualKey
): SignalArchiveRecordId {
  return SIGNAL_ARCHIVE_ORDER[ARCHIVE_VISUAL_KEYS_BY_ORDER.indexOf(key)];
}

export function getConditionVisualKey(
  conditionId: RainlineConditionId
): VillageConditionVisualKey {
  return CONDITION_VISUAL_KEYS_BY_ORDER[
    RAINLINE_CONDITION_ORDER.indexOf(conditionId)
  ];
}

export function getRainlineConditionIdForVisualKey(
  key: VillageConditionVisualKey
): RainlineConditionId {
  return RAINLINE_CONDITION_ORDER[CONDITION_VISUAL_KEYS_BY_ORDER.indexOf(key)];
}
