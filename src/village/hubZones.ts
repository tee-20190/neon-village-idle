import type { BuildingId, GameState } from "../sim/types";
import type { VillageAssetId, VillageVisualState } from "./visualTypes";

export type HubZoneId =
  | "commons-plaza"
  | "solder-nook-interior"
  | "glowhouse-interior"
  | "project-board-archive"
  | "lantern-gate-plaza"
  | "rainline-dock";

export const HUB_ZONE_IDS: readonly HubZoneId[] = [
  "commons-plaza",
  "solder-nook-interior",
  "glowhouse-interior",
  "project-board-archive",
  "lantern-gate-plaza",
  "rainline-dock"
] as const;

export const DEFAULT_HUB_ZONE_ID: HubZoneId = "commons-plaza";

export type HubZoneFacing = "up" | "down" | "left" | "right";

export type HubZoneGatingPredicate =
  | { kind: "always" }
  | { kind: "first_watershed_complete" };

export interface HubZoneTransitionTrigger {
  readonly fromZone: HubZoneId;
  readonly toZone: HubZoneId;
  readonly triggerKind:
    | "building_hit_zone"
    | "edge_trigger"
    | "door_trigger"
    | "exit_trigger";
  readonly sourceBuildingId?: BuildingId;
  readonly entryPoint: { x: number; y: number };
  readonly facing: HubZoneFacing;
  readonly reducedMotionTransitionsImmediately: true;
  readonly gating?: HubZoneGatingPredicate;
}

export interface HubZonePanelTrigger {
  readonly zoneId: HubZoneId;
  readonly opensPanelFor: BuildingId;
  readonly anchor: { x: number; y: number };
  readonly label: string;
  readonly interactionPrompt: string;
}

export interface HubZoneNpcAnchor {
  readonly zoneId: HubZoneId;
  readonly npcId: "miri" | "sister";
  readonly anchor: { x: number; y: number };
  readonly facing: HubZoneFacing;
  readonly priority: number;
}

export interface HubZoneRegistryEntry {
  readonly zoneId: HubZoneId;
  readonly displayName: string;
  readonly sceneDimensions: { width: 960; height: 540 };
  readonly defaultSpawnPoint: { x: number; y: number };
  readonly transitions: readonly HubZoneTransitionTrigger[];
  readonly panelTriggers: readonly HubZonePanelTrigger[];
  readonly npcAnchors: readonly HubZoneNpcAnchor[];
  readonly fallbackPlateColor: string;
  readonly audioBedKey: string;
}

export interface HubZoneAssetCoverageEntry {
  readonly primaryZone: HubZoneId;
  readonly echoZones?: readonly HubZoneId[];
}

export type HubZoneHighRiskSurfaceId =
  | "gateCarvings"
  | "boardPins"
  | "glowhouseMotes"
  | "workshopSparks"
  | "dockPostcards";

export const HUB_BUILDING_TARGET_ZONE_IDS = {
  greenhouse: "glowhouse-interior",
  workshop: "solder-nook-interior",
  project_board: "project-board-archive",
  expedition_gate: "lantern-gate-plaza"
} as const satisfies Record<BuildingId, HubZoneId>;

const SCENE_DIMENSIONS = { width: 960, height: 540 } as const;

const always: HubZoneGatingPredicate = { kind: "always" };
const firstWatershedComplete: HubZoneGatingPredicate = {
  kind: "first_watershed_complete"
};

const transition = (
  trigger: Omit<
    HubZoneTransitionTrigger,
    "reducedMotionTransitionsImmediately" | "gating"
  > & {
    readonly gating?: HubZoneGatingPredicate;
  }
): HubZoneTransitionTrigger => ({
  ...trigger,
  reducedMotionTransitionsImmediately: true,
  gating: trigger.gating ?? always
});

export const HUB_ZONE_REGISTRY: Readonly<Record<HubZoneId, HubZoneRegistryEntry>> = {
  "commons-plaza": {
    zoneId: "commons-plaza",
    displayName: "Commons Plaza",
    sceneDimensions: SCENE_DIMENSIONS,
    defaultSpawnPoint: { x: 430, y: 390 },
    transitions: [
      transition({
        fromZone: "commons-plaza",
        toZone: "glowhouse-interior",
        triggerKind: "building_hit_zone",
        sourceBuildingId: "greenhouse",
        entryPoint: { x: 480, y: 420 },
        facing: "up"
      }),
      transition({
        fromZone: "commons-plaza",
        toZone: "solder-nook-interior",
        triggerKind: "building_hit_zone",
        sourceBuildingId: "workshop",
        entryPoint: { x: 500, y: 418 },
        facing: "up"
      }),
      transition({
        fromZone: "commons-plaza",
        toZone: "project-board-archive",
        triggerKind: "building_hit_zone",
        sourceBuildingId: "project_board",
        entryPoint: { x: 488, y: 418 },
        facing: "up"
      }),
      transition({
        fromZone: "commons-plaza",
        toZone: "lantern-gate-plaza",
        triggerKind: "building_hit_zone",
        sourceBuildingId: "expedition_gate",
        entryPoint: { x: 480, y: 418 },
        facing: "up"
      })
    ],
    panelTriggers: [],
    npcAnchors: [
      {
        zoneId: "commons-plaza",
        npcId: "miri",
        anchor: { x: 432, y: 389 },
        facing: "down",
        priority: 10
      }
    ],
    fallbackPlateColor: "#16202a",
    audioBedKey: "music_hub_rainline_base"
  },
  "solder-nook-interior": {
    zoneId: "solder-nook-interior",
    displayName: "Solder Nook Interior",
    sceneDimensions: SCENE_DIMENSIONS,
    defaultSpawnPoint: { x: 500, y: 418 },
    transitions: [
      transition({
        fromZone: "solder-nook-interior",
        toZone: "commons-plaza",
        triggerKind: "exit_trigger",
        entryPoint: { x: 182, y: 370 },
        facing: "down"
      })
    ],
    panelTriggers: [
      {
        zoneId: "solder-nook-interior",
        opensPanelFor: "workshop",
        anchor: { x: 480, y: 286 },
        label: "Workbench",
        interactionPrompt: "E - Open Workshop"
      }
    ],
    npcAnchors: [],
    fallbackPlateColor: "#1d2430",
    audioBedKey: "music_hub_rainline_base"
  },
  "glowhouse-interior": {
    zoneId: "glowhouse-interior",
    displayName: "Glowhouse Interior",
    sceneDimensions: SCENE_DIMENSIONS,
    defaultSpawnPoint: { x: 480, y: 420 },
    transitions: [
      transition({
        fromZone: "glowhouse-interior",
        toZone: "commons-plaza",
        triggerKind: "exit_trigger",
        entryPoint: { x: 870, y: 390 },
        facing: "down"
      })
    ],
    panelTriggers: [
      {
        zoneId: "glowhouse-interior",
        opensPanelFor: "greenhouse",
        anchor: { x: 486, y: 282 },
        label: "Planter Table",
        interactionPrompt: "E - Open Glowhouse"
      }
    ],
    npcAnchors: [],
    fallbackPlateColor: "#19302b",
    audioBedKey: "music_hub_rainline_base"
  },
  "project-board-archive": {
    zoneId: "project-board-archive",
    displayName: "Project Board Archive",
    sceneDimensions: SCENE_DIMENSIONS,
    defaultSpawnPoint: { x: 488, y: 418 },
    transitions: [
      transition({
        fromZone: "project-board-archive",
        toZone: "commons-plaza",
        triggerKind: "exit_trigger",
        entryPoint: { x: 728, y: 350 },
        facing: "down"
      })
    ],
    panelTriggers: [
      {
        zoneId: "project-board-archive",
        opensPanelFor: "project_board",
        anchor: { x: 492, y: 252 },
        label: "The Board",
        interactionPrompt: "E - Open Project Board"
      }
    ],
    npcAnchors: [
      {
        zoneId: "project-board-archive",
        npcId: "miri",
        anchor: { x: 620, y: 344 },
        facing: "left",
        priority: 8
      }
    ],
    fallbackPlateColor: "#202338",
    audioBedKey: "music_hub_rainline_base"
  },
  "lantern-gate-plaza": {
    zoneId: "lantern-gate-plaza",
    displayName: "Lantern Gate Plaza",
    sceneDimensions: SCENE_DIMENSIONS,
    defaultSpawnPoint: { x: 480, y: 418 },
    transitions: [
      transition({
        fromZone: "lantern-gate-plaza",
        toZone: "commons-plaza",
        triggerKind: "exit_trigger",
        entryPoint: { x: 490, y: 350 },
        facing: "down"
      }),
      transition({
        fromZone: "lantern-gate-plaza",
        toZone: "rainline-dock",
        triggerKind: "edge_trigger",
        entryPoint: { x: 150, y: 402 },
        facing: "right",
        gating: firstWatershedComplete
      })
    ],
    panelTriggers: [
      {
        zoneId: "lantern-gate-plaza",
        opensPanelFor: "expedition_gate",
        anchor: { x: 480, y: 250 },
        label: "Dispatch Lectern",
        interactionPrompt: "E - Open Lantern Gate"
      }
    ],
    npcAnchors: [
      {
        zoneId: "lantern-gate-plaza",
        npcId: "miri",
        anchor: { x: 604, y: 338 },
        facing: "left",
        priority: 6
      }
    ],
    fallbackPlateColor: "#221d2f",
    audioBedKey: "music_gate_route_planning"
  },
  "rainline-dock": {
    zoneId: "rainline-dock",
    displayName: "Rainline Dock",
    sceneDimensions: SCENE_DIMENSIONS,
    defaultSpawnPoint: { x: 150, y: 402 },
    transitions: [
      transition({
        fromZone: "rainline-dock",
        toZone: "lantern-gate-plaza",
        triggerKind: "exit_trigger",
        entryPoint: { x: 820, y: 402 },
        facing: "left"
      })
    ],
    panelTriggers: [],
    npcAnchors: [
      {
        zoneId: "rainline-dock",
        npcId: "sister",
        anchor: { x: 692, y: 342 },
        facing: "left",
        priority: 10
      }
    ],
    fallbackPlateColor: "#122632",
    audioBedKey: "music_hub_rainline_base"
  }
} as const;

export const HUB_ZONE_ASSET_COVERAGE: Readonly<
  Record<VillageAssetId, HubZoneAssetCoverageEntry>
> = {
  building_variant_glowhouse_t1: { primaryZone: "glowhouse-interior", echoZones: ["commons-plaza"] },
  building_variant_glowhouse_t2: { primaryZone: "glowhouse-interior", echoZones: ["commons-plaza"] },
  building_variant_glowhouse_t3: { primaryZone: "glowhouse-interior", echoZones: ["commons-plaza"] },
  building_variant_solder_nook_t1: { primaryZone: "solder-nook-interior", echoZones: ["commons-plaza"] },
  building_variant_solder_nook_t2: { primaryZone: "solder-nook-interior", echoZones: ["commons-plaza"] },
  building_variant_solder_nook_t3: { primaryZone: "solder-nook-interior", echoZones: ["commons-plaza"] },
  building_variant_lantern_gate_t1: { primaryZone: "lantern-gate-plaza", echoZones: ["commons-plaza"] },
  building_variant_lantern_gate_t2: { primaryZone: "lantern-gate-plaza", echoZones: ["commons-plaza"] },
  building_variant_lantern_gate_t3: { primaryZone: "lantern-gate-plaza", echoZones: ["commons-plaza"] },
  building_variant_project_board_t1: { primaryZone: "project-board-archive", echoZones: ["commons-plaza"] },
  building_variant_project_board_t2: { primaryZone: "project-board-archive", echoZones: ["commons-plaza"] },
  building_variant_project_board_t3: { primaryZone: "project-board-archive", echoZones: ["commons-plaza"] },
  building_overlay_skylights_roof_glow: { primaryZone: "glowhouse-interior" },
  lighting_change_skylights_lane_reflections: { primaryZone: "glowhouse-interior", echoZones: ["commons-plaza"] },
  particle_skylights_window_motes: { primaryZone: "glowhouse-interior" },
  building_overlay_beacon_lit_lens: { primaryZone: "lantern-gate-plaza" },
  ambient_loop_beacon_slow_sweep: { primaryZone: "lantern-gate-plaza" },
  lighting_change_beacon_warm_pool: { primaryZone: "lantern-gate-plaza", echoZones: ["commons-plaza"] },
  building_overlay_switchyard_map_board: { primaryZone: "project-board-archive" },
  route_marker_switchyard_stringlines: { primaryZone: "project-board-archive" },
  particle_switchyard_signal_sparks: { primaryZone: "project-board-archive" },
  building_overlay_archive_plan_shelves: { primaryZone: "solder-nook-interior", echoZones: ["project-board-archive"] },
  building_overlay_causeway_wind_chimes: { primaryZone: "lantern-gate-plaza" },
  building_overlay_mirror_lane_braces: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  building_overlay_transit_beacon_labels: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  building_overlay_aqueduct_signal_gutters: { primaryZone: "project-board-archive", echoZones: ["lantern-gate-plaza"] },
  building_overlay_blackout_market_awnings: { primaryZone: "project-board-archive", echoZones: ["commons-plaza"] },
  building_overlay_pumpworks_valve_tags: { primaryZone: "solder-nook-interior", echoZones: ["project-board-archive"] },
  building_overlay_sump_orchard_stakes: { primaryZone: "glowhouse-interior", echoZones: ["project-board-archive"] },
  building_overlay_kettle_bridge_braces: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  building_overlay_ticket_stub_sorter: { primaryZone: "project-board-archive" },
  building_overlay_observatory_rainmarks: { primaryZone: "project-board-archive", echoZones: ["rainline-dock"] },
  building_overlay_north_pump_sealant: { primaryZone: "solder-nook-interior", echoZones: ["project-board-archive"] },
  particle_archive_paper_drift: { primaryZone: "project-board-archive", echoZones: ["solder-nook-interior"] },
  route_marker_r01_rain_puddle_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r02_lantern_post: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r03_switchyard_arrow: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r04_rooftop_flag: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r05_departure_waystone: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r06_signal_lantern_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r07_mirror_underpass_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r08_stormglass_yard_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r09_aqueduct_spine_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r10_blackout_market_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r11_pumpworks_gallery_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r12_sump_orchard_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r13_kettle_bridge_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r14_ticket_hall_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r15_observatory_steps_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  route_marker_r16_north_pump_pin: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  gate_carving_seal_01_leafline: { primaryZone: "lantern-gate-plaza" },
  gate_carving_seal_02_circuit: { primaryZone: "lantern-gate-plaza" },
  gate_carving_seal_03_rainstar: { primaryZone: "lantern-gate-plaza" },
  gate_carving_seal_04_seed_cache: { primaryZone: "lantern-gate-plaza", echoZones: ["glowhouse-interior"] },
  gate_carving_seal_05_dock_knot: { primaryZone: "lantern-gate-plaza", echoZones: ["rainline-dock"] },
  gate_carving_seal_06_margin_stamp: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  gate_carving_seal_07_rain_tick: { primaryZone: "lantern-gate-plaza" },
  gate_carving_seal_08_lantern_wick: { primaryZone: "lantern-gate-plaza", echoZones: ["rainline-dock"] },
  gate_carving_seal_09_mudprint: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  ambient_loop_major_expedition_homecoming_flags: { primaryZone: "commons-plaza", echoZones: ["lantern-gate-plaza", "rainline-dock"] },
  lighting_change_major_expedition_dawn_rim: { primaryZone: "lantern-gate-plaza" },
  lighting_change_watershed_reset_blue_sheen: { primaryZone: "lantern-gate-plaza", echoZones: ["commons-plaza", "rainline-dock"] },
  building_overlay_memory_primer_glyphs: { primaryZone: "project-board-archive" },
  building_overlay_memory_primer_glyph_04_seed_cache: { primaryZone: "project-board-archive", echoZones: ["glowhouse-interior"] },
  building_overlay_memory_primer_glyph_05_dock_drill: { primaryZone: "project-board-archive", echoZones: ["rainline-dock"] },
  building_overlay_memory_primer_glyph_06_solder_labels: { primaryZone: "project-board-archive", echoZones: ["solder-nook-interior"] },
  building_overlay_memory_primer_glyph_07_archive_margin: { primaryZone: "project-board-archive" },
  building_overlay_memory_primer_glyph_08_postcard_routine: { primaryZone: "project-board-archive", echoZones: ["rainline-dock"] },
  building_overlay_memory_primer_glyph_09_rain_tick: { primaryZone: "project-board-archive", echoZones: ["lantern-gate-plaza"] },
  building_overlay_memory_primer_glyph_10_lantern_checklist: { primaryZone: "project-board-archive", echoZones: ["rainline-dock"] },
  building_overlay_memory_primer_glyph_11_mudprint_sorting: { primaryZone: "project-board-archive" },
  particle_post_watershed_gold_motes: { primaryZone: "commons-plaza", echoZones: ["lantern-gate-plaza"] },
  particle_greenhouse_overgrowth_glimmer: { primaryZone: "glowhouse-interior" },
  particle_workshop_conversion_sparks: { primaryZone: "solder-nook-interior" },
  ambient_loop_gate_route_ready_flicker: { primaryZone: "lantern-gate-plaza" },
  particle_crew_homecoming_pennant: { primaryZone: "rainline-dock", echoZones: ["commons-plaza", "lantern-gate-plaza"] },
  particle_miri_objective_wave: { primaryZone: "commons-plaza", echoZones: ["project-board-archive", "lantern-gate-plaza"] },
  particle_project_board_ready_pulse: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_01: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_02: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_03: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_04: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_05: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_06: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_07: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_08: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_09: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_10: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_11: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_12: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_13: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_14: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_15: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_16: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_17: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_18: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_19: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_20: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_21: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_22: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_23: { primaryZone: "project-board-archive" },
  building_overlay_archive_pin_24: { primaryZone: "project-board-archive" },
  lighting_change_condition_active_01: { primaryZone: "lantern-gate-plaza" },
  lighting_change_condition_active_02: { primaryZone: "solder-nook-interior" },
  lighting_change_condition_active_03: { primaryZone: "commons-plaza", echoZones: ["rainline-dock"] },
  lighting_change_condition_active_04: { primaryZone: "lantern-gate-plaza" },
  lighting_change_condition_active_05: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  lighting_change_condition_active_06: { primaryZone: "solder-nook-interior", echoZones: ["rainline-dock"] },
  lighting_change_condition_active_07: { primaryZone: "project-board-archive", echoZones: ["glowhouse-interior"] },
  lighting_change_condition_active_08: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  lighting_change_condition_active_09: { primaryZone: "glowhouse-interior", echoZones: ["project-board-archive"] },
  lighting_change_condition_active_10: { primaryZone: "lantern-gate-plaza", echoZones: ["project-board-archive"] },
  lighting_change_condition_active_11: { primaryZone: "project-board-archive" },
  lighting_change_condition_active_12: { primaryZone: "rainline-dock", echoZones: ["project-board-archive"] },
  gate_carving_condition_complete_01: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_02: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_03: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_04: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_05: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_06: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_07: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_08: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_09: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_10: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_11: { primaryZone: "lantern-gate-plaza" },
  gate_carving_condition_complete_12: { primaryZone: "lantern-gate-plaza" }
};

export const HUB_ZONE_HIGH_RISK_SURFACE_ASSETS = {
  gateCarvings: [
    "gate_carving_seal_01_leafline",
    "gate_carving_seal_02_circuit",
    "gate_carving_seal_03_rainstar",
    "gate_carving_seal_04_seed_cache",
    "gate_carving_seal_05_dock_knot",
    "gate_carving_seal_06_margin_stamp",
    "gate_carving_seal_07_rain_tick",
    "gate_carving_seal_08_lantern_wick",
    "gate_carving_seal_09_mudprint",
    "gate_carving_condition_complete_01",
    "gate_carving_condition_complete_02",
    "gate_carving_condition_complete_03",
    "gate_carving_condition_complete_04",
    "gate_carving_condition_complete_05",
    "gate_carving_condition_complete_06",
    "gate_carving_condition_complete_07",
    "gate_carving_condition_complete_08",
    "gate_carving_condition_complete_09",
    "gate_carving_condition_complete_10",
    "gate_carving_condition_complete_11",
    "gate_carving_condition_complete_12"
  ],
  boardPins: [
    "building_overlay_archive_pin_01",
    "building_overlay_archive_pin_02",
    "building_overlay_archive_pin_03",
    "building_overlay_archive_pin_04",
    "building_overlay_archive_pin_05",
    "building_overlay_archive_pin_06",
    "building_overlay_archive_pin_07",
    "building_overlay_archive_pin_08",
    "building_overlay_archive_pin_09",
    "building_overlay_archive_pin_10",
    "building_overlay_archive_pin_11",
    "building_overlay_archive_pin_12",
    "building_overlay_archive_pin_13",
    "building_overlay_archive_pin_14",
    "building_overlay_archive_pin_15",
    "building_overlay_archive_pin_16",
    "building_overlay_archive_pin_17",
    "building_overlay_archive_pin_18",
    "building_overlay_archive_pin_19",
    "building_overlay_archive_pin_20",
    "building_overlay_archive_pin_21",
    "building_overlay_archive_pin_22",
    "building_overlay_archive_pin_23",
    "building_overlay_archive_pin_24"
  ],
  glowhouseMotes: [
    "particle_skylights_window_motes",
    "particle_greenhouse_overgrowth_glimmer"
  ],
  workshopSparks: ["particle_workshop_conversion_sparks"],
  dockPostcards: ["particle_crew_homecoming_pennant"]
} as const satisfies Readonly<
  Record<HubZoneHighRiskSurfaceId, readonly VillageAssetId[]>
>;

export function getHubZoneTransitionsFrom(
  zoneId: HubZoneId
): readonly HubZoneTransitionTrigger[] {
  return HUB_ZONE_REGISTRY[zoneId].transitions;
}

export function getPanelTriggerForBuilding(
  zoneId: HubZoneId,
  buildingId: BuildingId
): HubZonePanelTrigger | undefined {
  return HUB_ZONE_REGISTRY[zoneId].panelTriggers.find(
    (trigger) => trigger.opensPanelFor === buildingId
  );
}

export function getHubZoneForBuilding(buildingId: BuildingId): HubZoneId {
  return HUB_BUILDING_TARGET_ZONE_IDS[buildingId];
}

export function isHubZoneId(value: unknown): value is HubZoneId {
  return (
    typeof value === "string" &&
    (HUB_ZONE_IDS as readonly string[]).includes(value)
  );
}

export function getHubZoneAssetCoverage(
  assetId: VillageAssetId
): HubZoneAssetCoverageEntry {
  return HUB_ZONE_ASSET_COVERAGE[assetId];
}

export function isVillageAssetVisibleInHubZone(
  assetId: VillageAssetId,
  zoneId: HubZoneId
): boolean {
  const coverage = getHubZoneAssetCoverage(assetId);
  return (
    coverage.primaryZone === zoneId ||
    Boolean(coverage.echoZones?.includes(zoneId))
  );
}

export function getVisibleVillageAssetIdsForHubZone(
  visualState: Pick<VillageVisualState, "activeAssetIds">,
  zoneId: HubZoneId
): readonly VillageAssetId[] {
  return visualState.activeAssetIds
    .filter((assetId) => isVillageAssetVisibleInHubZone(assetId, zoneId))
    .sort();
}

export function getVisibleVillageAssetIdsByHubZone(
  visualState: Pick<VillageVisualState, "activeAssetIds">
): Readonly<Record<HubZoneId, readonly VillageAssetId[]>> {
  return Object.fromEntries(
    HUB_ZONE_IDS.map((zoneId) => [
      zoneId,
      getVisibleVillageAssetIdsForHubZone(visualState, zoneId)
    ])
  ) as Readonly<Record<HubZoneId, readonly VillageAssetId[]>>;
}

export function hasCompletedFirstWatershed(state: GameState): boolean {
  return (
    state.prestige.watershed.lifetimeMarks > 0 ||
    state.prestige.watershed.generation > 0
  );
}

export function isTransitionUnlocked(
  trigger: HubZoneTransitionTrigger,
  state: GameState
): boolean {
  switch (trigger.gating?.kind ?? "always") {
    case "always":
      return true;
    case "first_watershed_complete":
      return hasCompletedFirstWatershed(state);
  }
}
