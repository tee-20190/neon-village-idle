import {
  MEMORY_PRIMER_ORDER,
  PROJECT_ORDER,
  ROUTE_ORDER,
  WATERSHED_ORDER
} from "../sim/balance";
import type {
  BuildingId,
  RouteId,
  RouteMemoryUpgradeId,
  VillageProjectId,
  WatershedSealId
} from "../sim/types";
import type {
  VillageAssetId,
  VillageAmbientCueVisualKey,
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
  causewayChimes: "causewayChimes"
} as const;

export const ROUTE_VISUAL_KEYS_BY_ORDER = [
  "route01",
  "route02",
  "route03",
  "route04",
  "route05",
  "route06"
] as const;

export const SEAL_VISUAL_KEYS_BY_ORDER = [
  "seal01",
  "seal02",
  "seal03"
] as const;

export const PRIMER_VISUAL_KEYS_BY_ORDER = [
  "primer01",
  "primer02",
  "primer03"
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
  ]
} as const;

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
  ]
};

export const ROUTE_MARKER_ASSETS: Record<VillageRouteVisualKey, VillageAssetId> = {
  route01: "route_marker_r01_rain_puddle_pin",
  route02: "route_marker_r02_lantern_post",
  route03: "route_marker_r03_switchyard_arrow",
  route04: "route_marker_r04_rooftop_flag",
  route05: "route_marker_r05_departure_waystone",
  route06: "route_marker_r06_signal_lantern_pin"
};

export const SEAL_CARVING_ASSETS: Record<VillageSealVisualKey, VillageAssetId> = {
  seal01: "gate_carving_seal_01_leafline",
  seal02: "gate_carving_seal_02_circuit",
  seal03: "gate_carving_seal_03_rainstar"
};

export function getProjectVisualKey(
  projectId: VillageProjectId
): VillageProjectVisualKey {
  if (projectId === "patch-glowhouse-skylights") return "skylights";
  if (projectId === "rig-lantern-gate-beacon") return "beacon";
  if (projectId === "map-the-switchyard") return "mapSwitchyard";
  if (projectId === "tune-causeway-wind-chimes") return "causewayChimes";
  return "archiveDeparturePlans";
}

export function getProjectIdForVisualKey(
  key: VillageProjectVisualKey
): VillageProjectId | null {
  const hints = PROJECT_VISUAL_ID_HINTS[key];
  return PROJECT_ORDER.find((projectId) =>
    hints.some((hint) => projectId.includes(hint))
  ) ?? null;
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
