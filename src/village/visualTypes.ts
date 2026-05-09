import type {
  BuildingId,
  GameState,
  RainlineConditionId,
  RouteId,
  RouteMemoryUpgradeId,
  SisterSceneId,
  SignalArchiveRecordId,
  VillageProjectId,
  WatershedSealId
} from "../sim/types";

export type VillageProjectVisualKey =
  | "skylights"
  | "beacon"
  | "mapSwitchyard"
  | "archiveDeparturePlans"
  | "causewayChimes"
  | "mirrorLaneBraces"
  | "transitBeacons"
  | "aqueductGutters"
  | "blackoutAwnings"
  | "pumpworksValves"
  | "sumpOrchardStakes"
  | "kettleBridgeBraces"
  | "ticketHallStubs"
  | "observatoryRainmarks"
  | "northPumpCauseway";

export type VillageRouteVisualKey =
  | "route01"
  | "route02"
  | "route03"
  | "route04"
  | "route05"
  | "route06"
  | "route07"
  | "route08"
  | "route09"
  | "route10"
  | "route11"
  | "route12"
  | "route13"
  | "route14"
  | "route15"
  | "route16";

export type VillageRouteVisualOrder =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16;

export type VillageSealVisualKey =
  | "seal01"
  | "seal02"
  | "seal03"
  | "seal04"
  | "seal05"
  | "seal06"
  | "seal07"
  | "seal08"
  | "seal09";

export type VillagePrimerVisualKey =
  | "primer01"
  | "primer02"
  | "primer03"
  | "primer04"
  | "primer05"
  | "primer06"
  | "primer07"
  | "primer08"
  | "primer09"
  | "primer10"
  | "primer11";

export type VillagePrestigeVisualKey =
  | "majorExpeditionCompleteThisWatershed"
  | "firstWatershedComplete";

export type VillageAmbientCueVisualKey =
  | "greenhouseNearCap"
  | "workshopConversionReady"
  | "gateRouteReady"
  | "crewAlmostHome"
  | "miriObjectiveChanged"
  | "projectBuildReady";

export type VillageAmbientCueIntensity = "low" | "medium" | "high";

export type VillageVisualHomeZoneId =
  | "commons-plaza"
  | "solder-nook-interior"
  | "glowhouse-interior"
  | "project-board-archive"
  | "lantern-gate-plaza"
  | "rainline-dock";

export type VillageVisualToastType =
  | "drop"
  | "companion"
  | "codex"
  | "evidence"
  | "sister";

export type VillageVisualPlateStateIntent =
  | "active"
  | "event-trigger"
  | "condition-applied";

export type VillageVisualReactivitySystemId =
  | "drops"
  | "companions"
  | "evidence"
  | "sisterChain"
  | "watershedSeal"
  | "routeMemory"
  | "automation"
  | "finiteCaps";

export type VillageArchiveVisualKey =
  | "archive01"
  | "archive02"
  | "archive03"
  | "archive04"
  | "archive05"
  | "archive06"
  | "archive07"
  | "archive08"
  | "archive09"
  | "archive10"
  | "archive11"
  | "archive12"
  | "archive13"
  | "archive14"
  | "archive15"
  | "archive16"
  | "archive17"
  | "archive18"
  | "archive19"
  | "archive20"
  | "archive21"
  | "archive22"
  | "archive23"
  | "archive24";

export type VillageConditionVisualKey =
  | "condition01"
  | "condition02"
  | "condition03"
  | "condition04"
  | "condition05"
  | "condition06"
  | "condition07"
  | "condition08"
  | "condition09"
  | "condition10"
  | "condition11"
  | "condition12";

export type VillageArchiveVisualOrder =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24;

export type VillageConditionVisualOrder =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12;

export type VillageLightingMode =
  | "baselineRain"
  | "skylightWarmth"
  | "beaconGold"
  | "postWatershedBlueRim";

export type VillageAssetKind =
  | "building_variant"
  | "building_overlay"
  | "gate_carving"
  | "route_marker"
  | "ambient_loop"
  | "particle"
  | "lighting_change";

export type VillageAssetId =
  | "building_variant_glowhouse_t1"
  | "building_variant_glowhouse_t2"
  | "building_variant_glowhouse_t3"
  | "building_variant_solder_nook_t1"
  | "building_variant_solder_nook_t2"
  | "building_variant_solder_nook_t3"
  | "building_variant_lantern_gate_t1"
  | "building_variant_lantern_gate_t2"
  | "building_variant_lantern_gate_t3"
  | "building_variant_project_board_t1"
  | "building_variant_project_board_t2"
  | "building_variant_project_board_t3"
  | "building_overlay_skylights_roof_glow"
  | "lighting_change_skylights_lane_reflections"
  | "particle_skylights_window_motes"
  | "building_overlay_beacon_lit_lens"
  | "ambient_loop_beacon_slow_sweep"
  | "lighting_change_beacon_warm_pool"
  | "building_overlay_switchyard_map_board"
  | "route_marker_switchyard_stringlines"
  | "particle_switchyard_signal_sparks"
  | "building_overlay_archive_plan_shelves"
  | "building_overlay_causeway_wind_chimes"
  | "building_overlay_mirror_lane_braces"
  | "building_overlay_transit_beacon_labels"
  | "building_overlay_aqueduct_signal_gutters"
  | "building_overlay_blackout_market_awnings"
  | "building_overlay_pumpworks_valve_tags"
  | "building_overlay_sump_orchard_stakes"
  | "building_overlay_kettle_bridge_braces"
  | "building_overlay_ticket_stub_sorter"
  | "building_overlay_observatory_rainmarks"
  | "building_overlay_north_pump_sealant"
  | "particle_archive_paper_drift"
  | "route_marker_r01_rain_puddle_pin"
  | "route_marker_r02_lantern_post"
  | "route_marker_r03_switchyard_arrow"
  | "route_marker_r04_rooftop_flag"
  | "route_marker_r05_departure_waystone"
  | "route_marker_r06_signal_lantern_pin"
  | "route_marker_r07_mirror_underpass_pin"
  | "route_marker_r08_stormglass_yard_pin"
  | "route_marker_r09_aqueduct_spine_pin"
  | "route_marker_r10_blackout_market_pin"
  | "route_marker_r11_pumpworks_gallery_pin"
  | "route_marker_r12_sump_orchard_pin"
  | "route_marker_r13_kettle_bridge_pin"
  | "route_marker_r14_ticket_hall_pin"
  | "route_marker_r15_observatory_steps_pin"
  | "route_marker_r16_north_pump_pin"
  | "gate_carving_seal_01_leafline"
  | "gate_carving_seal_02_circuit"
  | "gate_carving_seal_03_rainstar"
  | "gate_carving_seal_04_seed_cache"
  | "gate_carving_seal_05_dock_knot"
  | "gate_carving_seal_06_margin_stamp"
  | "gate_carving_seal_07_rain_tick"
  | "gate_carving_seal_08_lantern_wick"
  | "gate_carving_seal_09_mudprint"
  | "ambient_loop_major_expedition_homecoming_flags"
  | "lighting_change_major_expedition_dawn_rim"
  | "lighting_change_watershed_reset_blue_sheen"
  | "building_overlay_memory_primer_glyphs"
  | "building_overlay_memory_primer_glyph_04_seed_cache"
  | "building_overlay_memory_primer_glyph_05_dock_drill"
  | "building_overlay_memory_primer_glyph_06_solder_labels"
  | "building_overlay_memory_primer_glyph_07_archive_margin"
  | "building_overlay_memory_primer_glyph_08_postcard_routine"
  | "building_overlay_memory_primer_glyph_09_rain_tick"
  | "building_overlay_memory_primer_glyph_10_lantern_checklist"
  | "building_overlay_memory_primer_glyph_11_mudprint_sorting"
  | "particle_post_watershed_gold_motes"
  | "particle_greenhouse_overgrowth_glimmer"
  | "particle_workshop_conversion_sparks"
  | "ambient_loop_gate_route_ready_flicker"
  | "particle_crew_homecoming_pennant"
  | "particle_miri_objective_wave"
  | "particle_project_board_ready_pulse"
  | "building_overlay_archive_pin_01"
  | "building_overlay_archive_pin_02"
  | "building_overlay_archive_pin_03"
  | "building_overlay_archive_pin_04"
  | "building_overlay_archive_pin_05"
  | "building_overlay_archive_pin_06"
  | "building_overlay_archive_pin_07"
  | "building_overlay_archive_pin_08"
  | "building_overlay_archive_pin_09"
  | "building_overlay_archive_pin_10"
  | "building_overlay_archive_pin_11"
  | "building_overlay_archive_pin_12"
  | "building_overlay_archive_pin_13"
  | "building_overlay_archive_pin_14"
  | "building_overlay_archive_pin_15"
  | "building_overlay_archive_pin_16"
  | "building_overlay_archive_pin_17"
  | "building_overlay_archive_pin_18"
  | "building_overlay_archive_pin_19"
  | "building_overlay_archive_pin_20"
  | "building_overlay_archive_pin_21"
  | "building_overlay_archive_pin_22"
  | "building_overlay_archive_pin_23"
  | "building_overlay_archive_pin_24"
  | "lighting_change_condition_active_01"
  | "lighting_change_condition_active_02"
  | "lighting_change_condition_active_03"
  | "lighting_change_condition_active_04"
  | "lighting_change_condition_active_05"
  | "lighting_change_condition_active_06"
  | "lighting_change_condition_active_07"
  | "lighting_change_condition_active_08"
  | "lighting_change_condition_active_09"
  | "lighting_change_condition_active_10"
  | "lighting_change_condition_active_11"
  | "lighting_change_condition_active_12"
  | "gate_carving_condition_complete_01"
  | "gate_carving_condition_complete_02"
  | "gate_carving_condition_complete_03"
  | "gate_carving_condition_complete_04"
  | "gate_carving_condition_complete_05"
  | "gate_carving_condition_complete_06"
  | "gate_carving_condition_complete_07"
  | "gate_carving_condition_complete_08"
  | "gate_carving_condition_complete_09"
  | "gate_carving_condition_complete_10"
  | "gate_carving_condition_complete_11"
  | "gate_carving_condition_complete_12";

export type VillageTransitionKey =
  | `project:${VillageProjectVisualKey}`
  | `route:${VillageRouteVisualKey}`
  | `seal:${VillageSealVisualKey}`
  | `primer:${VillagePrimerVisualKey}`
  | `prestige:${VillagePrestigeVisualKey}`
  | `archive:${VillageArchiveVisualKey}`
  | `condition:${VillageConditionVisualKey}`
  | `ambientCue:${VillageAmbientCueVisualKey}`
  | `system:${VillageVisualReactivitySystemId}`
  | `asset:${VillageAssetId}`;

export interface VillageProjectVisualState {
  readonly completed: boolean;
  readonly projectId: VillageProjectId | null;
  readonly assetIds: readonly VillageAssetId[];
}

export interface VillageRouteMarkerVisualState {
  readonly unlocked: boolean;
  readonly routeId: RouteId | null;
  readonly order: VillageRouteVisualOrder;
  readonly markerAssetId: VillageAssetId;
  readonly pulse: boolean;
}

export interface VillageSealCarvingVisualState {
  readonly purchased: boolean;
  readonly sealIndex: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  readonly carvingAssetId: VillageAssetId;
  readonly permanent: true;
}

export interface VillagePrimerGlyphVisualState {
  readonly purchased: boolean;
  readonly primerIndex: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
  readonly glyphAssetId: VillageAssetId;
  readonly permanent: true;
}

export interface VillagePrestigeVisualState {
  readonly majorExpeditionCompleteThisWatershed: boolean;
  readonly firstWatershedComplete: boolean;
  readonly assetIds: readonly VillageAssetId[];
}

export interface VillageAmbientVisualState {
  readonly lightingMode: VillageLightingMode;
  readonly activeParticles: readonly VillageAssetId[];
  readonly activeAmbientLoops: readonly VillageAssetId[];
  readonly activeCueKeys: readonly VillageAmbientCueVisualKey[];
  readonly cues: Readonly<Record<VillageAmbientCueVisualKey, VillageAmbientCueVisualState>>;
}

export interface VillageAmbientCueVisualState {
  readonly cueKey: VillageAmbientCueVisualKey;
  readonly active: boolean;
  readonly intensity: VillageAmbientCueIntensity;
  readonly assetId: VillageAssetId;
  readonly sourceLabel: string;
  readonly label: string;
}

export interface VillageArchiveRecordVisualState {
  readonly filed: boolean;
  readonly recordId: SignalArchiveRecordId;
  readonly archiveIndex: VillageArchiveVisualOrder;
  readonly assetId: VillageAssetId;
  readonly permanent: true;
}

export interface VillageConditionVisualState {
  readonly active: boolean;
  readonly completed: boolean;
  readonly conditionId: RainlineConditionId;
  readonly conditionIndex: VillageConditionVisualOrder;
  readonly activeAssetId: VillageAssetId;
  readonly completedAssetId: VillageAssetId;
}

export interface VillageObjectiveVisualState {
  readonly objectiveId: string;
  readonly targetBuildingId: BuildingId | null;
  readonly availableNow: boolean;
  readonly actionLabel: string | null;
}

export interface VillageSisterRecognitionVisualState {
  readonly unlocked: boolean;
  readonly pendingSceneId: SisterSceneId | null;
  readonly pendingSceneTitle: string | null;
  readonly ambientLine: string;
  readonly dockSummary: string;
  readonly seenSceneCount: number;
  readonly pendingSceneCount: number;
}

export interface VillageVisualReactivitySignal {
  readonly systemId: VillageVisualReactivitySystemId;
  readonly active: boolean;
  readonly zoneId: VillageVisualHomeZoneId;
  readonly plateState: VillageVisualPlateStateIntent;
  readonly toastType: VillageVisualToastType;
  readonly label: string;
  readonly count: number;
  readonly sourceKeys: readonly string[];
}

export interface VillageVisualMilestoneSnapshot {
  readonly projectKeys: readonly VillageProjectVisualKey[];
  readonly routeKeys: readonly VillageRouteVisualKey[];
  readonly sealKeys: readonly VillageSealVisualKey[];
  readonly primerKeys: readonly VillagePrimerVisualKey[];
  readonly prestigeKeys: readonly VillagePrestigeVisualKey[];
}

export interface VillageVisualState {
  readonly visualVersion: 1;
  readonly hash: string;
  readonly projects: Readonly<Record<VillageProjectVisualKey, VillageProjectVisualState>>;
  readonly routes: Readonly<Record<VillageRouteVisualKey, VillageRouteMarkerVisualState>>;
  readonly seals: Readonly<Record<VillageSealVisualKey, VillageSealCarvingVisualState>>;
  readonly primers: Readonly<Record<VillagePrimerVisualKey, VillagePrimerGlyphVisualState>>;
  readonly archives: Readonly<Record<VillageArchiveVisualKey, VillageArchiveRecordVisualState>>;
  readonly conditions: Readonly<Record<VillageConditionVisualKey, VillageConditionVisualState>>;
  readonly prestige: VillagePrestigeVisualState;
  readonly ambience: VillageAmbientVisualState;
  readonly objective: VillageObjectiveVisualState;
  readonly sisterRecognition: VillageSisterRecognitionVisualState;
  readonly reactionSignals: readonly VillageVisualReactivitySignal[];
  readonly activeAssetIds: readonly VillageAssetId[];
  readonly activeTransitionKeys: readonly VillageTransitionKey[];
  readonly completedProjectCount: number;
  readonly unlockedRouteCount: number;
  readonly rememberedRoutePostcardCount: number;
  readonly discoveredWorldEvidenceCount: number;
  readonly featuredPostcardTitle: string | null;
  readonly purchasedSealCount: number;
  readonly purchasedPrimerCount: number;
  readonly filedArchiveCount: number;
  readonly activeConditionCount: number;
  readonly completedConditionCount: number;
}

export type VisualProjectId = VillageProjectId;
export type VisualRouteId = RouteId;
export type VisualSealId = WatershedSealId;
export type VisualPrimerId = RouteMemoryUpgradeId;
export type VisualGameState = GameState;
