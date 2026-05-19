import type { SaveVersion } from "./saveVersion";
import type { HubZoneId } from "../village/hubZones";

export type ResourceId =
  | "biomass"
  | "parts"
  | "supplies"
  | "scrap"
  | "routeData"
  | "blueprints"
  | "routeMemory"
  | "steam"
  | "charge";

export type BuildingId =
  | "greenhouse"
  | "workshop"
  | "expedition_gate"
  | "project_board";

export type PanelId = BuildingId;

export type UpgradeId =
  | "better_grow_lights"
  | "recycled_tooling"
  | "drone_packing"
  | "village_routing_terminal";

export type RouteMemoryUpgradeId =
  | "remembered_rows"
  | "lantern_recall"
  | "salvage_habits"
  | "skylight_seed_cache"
  | "dockhand_return_drill"
  | "solder_label_habit"
  | "archive_margin_codes"
  | "rainline_postcard_routine"
  | "rain_tick_index"
  | "crew_lantern_checklist"
  | "mudprint_sorting_ritual";

export type WatershedSealId =
  | "rows_under_glass"
  | "gate_afterimage"
  | "dry_salvage_ledger"
  | "seed_cache_vellum"
  | "dock_return_knot"
  | "archive_margin_stamp"
  | "rain_tick_bell"
  | "lantern_checklist_wick"
  | "mudprint_stamp";

export type WatershedUpgradeId = WatershedSealId;

export type SignalArchiveRecordId =
  | "rainline_markers"
  | "dry_map_index"
  | "gate_timing_notes"
  | "switchyard_records"
  | "condition_ledger"
  | "ration_schedule"
  | "floodplain_notches"
  | "backup_beacon_protocol"
  | "causeway_branch_index"
  | "mirror_lane_bracing_notes"
  | "stormglass_departure_slots"
  | "aqueduct_signal_rubrics"
  | "blackout_market_ledgers"
  | "pumpworks_pressure_map"
  | "primer_glyph_rubbing"
  | "seal_carving_index"
  | "glowhouse_seed_rainbook"
  | "dockhand_return_notches"
  | "archive_margin_stampbook"
  | "sump_orchard_waterlist"
  | "kettle_bridge_brace_notes"
  | "ticket_hall_stub_index"
  | "observatory_rainlog"
  | "north_pump_causeway_roll";

export type RainlineConditionId =
  | "switchyard_blackout"
  | "thin_supplies"
  | "flood_season"
  | "no_beacon_run"
  | "mirror_lane_echoes"
  | "pumpworks_backwash"
  | "primer_fog"
  | "seal_weight"
  | "orchard_overflow"
  | "bridge_crosswind"
  | "ticket_static"
  | "observatory_downpour";

export type AchievementId =
  | "first_crew_home"
  | "first_project_built"
  | "first_major_expedition"
  | "route_memory_learned"
  | "first_archive_record"
  | "first_rainline_condition"
  | "all_rainline_conditions"
  | "first_watershed"
  | "first_watershed_mark_spent"
  | "all_routes_logged"
  | "causeway_signal"
  | "greenline_postcard";

export type RouteId =
  | "market_alley_ruins"
  | "rooftop_scrapline"
  | "flooded_server_farm"
  | "canal_relay_rooftops"
  | "neon_drain_switchyard"
  | "old_arcology_door"
  | "signal_lantern_causeway"
  | "mirror_lane_underpass"
  | "stormglass_transit_yard"
  | "aqueduct_signal_spine"
  | "blackout_market_roofs"
  | "civic_pumpworks_gallery"
  | "sump_orchard_walkway"
  | "kettle_bridge_service"
  | "lamplit_ticket_hall"
  | "dripline_observatory_steps"
  | "north_pump_causeway";

export type DropRarity =
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "legendary";

export type DropSlot = "lens" | "kit" | "charm";

export type ModifierChannel =
  | "route_yield"
  | "route_duration"
  | "condition_tolerance"
  | "rare_evidence_chance"
  | "major_expedition_prep"
  | "supply_refund_chance";

export type DropDefId = string;

export type SetId = string;

export type CompanionDefId = string;

export type CompanionAffinity =
  | "glowhouse"
  | "dock"
  | "solder_nook"
  | "archive"
  | "gate";

export type CompanionHabitatId = "glowhouse" | "plaza";

export type CompanionCodexTierId =
  | "tier_25"
  | "tier_50"
  | "tier_75"
  | "tier_100";

export type WorldPostcardId =
  | "destination_postcard_market_alley_terraces"
  | "destination_postcard_server_farm_dome"
  | "destination_postcard_canal_relay_rooftops"
  | "destination_postcard_neon_drain_switchyard"
  | "destination_postcard_old_arcology_threshold"
  | "destination_postcard_signal_lantern_causeway"
  | "atlas_tier_1_greenline_postcard";

export type WorldEvidenceId =
  | "evidence.market_alley_terraces"
  | "evidence.server_farm_dome"
  | "evidence.canal_relay_rooftops"
  | "evidence.neon_drain_switchyard"
  | "evidence.old_arcology_threshold"
  | "evidence.signal_lantern_causeway"
  | "evidence.greenline_locked_preview";

export type SisterSceneId =
  | "sister.dock_first_watershed"
  | "sister.first_evidence_line"
  | "sister.greenline_warning";

export interface DropInstance {
  instanceId: number;
  defId: DropDefId;
  rolledRarity: DropRarity;
  rolledModifierValue: number;
  refinementLevel: number;
  acquiredAt: number;
  acquiredRoute: RouteId | null;
}

export interface DropLockerState {
  selectedInstanceId: number | null;
  acknowledgedInstanceIds: number[];
  lastRevealInstanceId: number | null;
}

export interface DropsState {
  inventory: DropInstance[];
  equipped: Record<DropSlot, number | null>;
  pity: {
    routeReturnsSinceRare: number;
    nextGuaranteedRareAt: number;
    unlockGuaranteeFired: boolean;
  };
  discoveredDefs: DropDefId[];
  unlocked: boolean;
  nextInstanceId: number;
  locker: DropLockerState;
}

export interface CompanionInstance {
  instanceId: number;
  defId: CompanionDefId;
  bondXp: number;
  bondLevel: number;
  discoveredAt: number;
  discoveredFromRoute: RouteId | null;
  lastBondedAt: number | null;
}

export interface CompanionUiState {
  selectedInstanceId: number | null;
  acknowledgedInstanceIds: number[];
  lastRevealInstanceId: number | null;
  selectedHabitat: CompanionHabitatId | "all";
}

export interface CompanionsState {
  unlocked: boolean;
  inventory: CompanionInstance[];
  discoveredDefs: CompanionDefId[];
  displayed: [number | null, number | null, number | null];
  nextInstanceId: number;
  discovery: {
    routeReturnsSinceDiscovery: number;
    unlockGuaranteeFired: boolean;
  };
  bond: {
    windowStartedAtMs: number;
    progressThisWindow: number;
  };
  codex: {
    claimedTierIds: CompanionCodexTierId[];
  };
  ui: CompanionUiState;
}

export interface WorldEvidenceState {
  discoveredEvidenceIds: WorldEvidenceId[];
  acknowledgedEvidenceIds: WorldEvidenceId[];
  discoveredPostcardIds: WorldPostcardId[];
  acknowledgedPostcardIds: WorldPostcardId[];
  featuredPostcardId: WorldPostcardId | null;
  lastRevealPostcardId: WorldPostcardId | null;
}

export type VillageId =
  | "rainline-commons"
  | "greenline"
  | "lagoon-cradle"
  | "glasswake";

export type VillageProjectId =
  | "patch-glowhouse-skylights"
  | "rig-lantern-gate-beacon"
  | "map-the-switchyard"
  | "archive-departure-plans"
  | "tune-causeway-wind-chimes"
  | "brace-mirror-lane-underpass"
  | "tune-transit-yard-beacons"
  | "fit-aqueduct-signal-gutters"
  | "pin-blackout-market-awnings"
  | "restore-pumpworks-gallery-valves"
  | "stake-sump-orchard-walkway"
  | "brace-kettle-bridge-service"
  | "sort-ticket-hall-stubs"
  | "calibrate-observatory-rainmarks"
  | "seal-north-pump-causeway";

export type RouteCompletionState = Record<RouteId, number>;

export type ResourceBag = Record<ResourceId, number>;

export type GearwellPrototypeSlotId = "workshop_rig";

export type GearwellPrototypeStatId = "biomass_output";

export interface GearwellEquipmentInstance {
  instanceId: number;
  name: string;
  slot: GearwellPrototypeSlotId;
  stat: GearwellPrototypeStatId;
  rolledValue: number;
  acquiredAt: number;
  source: "debug";
}

export interface GearwellEquipmentState {
  inventory: GearwellEquipmentInstance[];
  equipped: Record<GearwellPrototypeSlotId, number | null>;
}

export type ChargeSpendMode = "bank" | "route_memory_catalyst";

export interface ChargePlanState {
  spendMode: ChargeSpendMode;
}

export type WorksSurfaceId =
  | "gearwell_workshop"
  | "glowhouse_lightwells"
  | "solder_nook_presses"
  | "lantern_gate_manifests"
  | "project_board"
  | "pumphouse";

export interface WorksSurfaceState {
  unlocked: boolean;
  level?: number;
  flags?: Record<string, boolean>;
}

export interface PumphouseState {
  unlocked: boolean;
  pressureValveLevel: number;
  lifetimeSteamSpent: number;
  lastPressureSource: string | null;
}

export interface WorksState {
  surfaces: Record<WorksSurfaceId, WorksSurfaceState>;
  pumphouse: PumphouseState;
}

export interface WorldState {
  worldTier: number;
  currentVillageId: VillageId;
  firstRouteId: RouteId | null;
}

export interface ResourceAmount {
  resource: ResourceId;
  amount: number;
}

export interface MajorExpeditionChecklistItem {
  id: string;
  label: string;
  current: number | boolean;
  required: number | boolean;
  complete: boolean;
}

export interface MajorExpeditionReadiness {
  isReady: boolean;
  rewardPreview: ResourceAmount[];
  checklist: MajorExpeditionChecklistItem[];
}

export type RunObjectiveStatus = "active" | "complete" | "locked";

export type RunObjectivePanelId = PanelId | "prestige" | "atlas";

/**
 * Canonical primary player guidance for the current run.
 *
 * React and Phaser may display or route from this shape, but they should not
 * independently decide the next recommended action.
 */
export interface RunObjective {
  id: string;
  title: string;
  description: string;
  status: RunObjectiveStatus;
  priority: number;
  actionLabel?: string;
  availableNow?: boolean;
  missingRequirement?: string;
  targetPanel?: RunObjectivePanelId;
  targetBuildingId?: BuildingId;
  targetRouteId?: RouteId;
  targetProjectId?: VillageProjectId;
  targetMemoryPrimerUpgradeId?: RouteMemoryUpgradeId;
  targetWatershedUpgradeId?: WatershedUpgradeId;
  targetSignalArchiveRecordId?: SignalArchiveRecordId;
  targetRainlineConditionId?: RainlineConditionId;
  progress?: {
    current: number;
    required: number;
    label: string;
  };
}

export interface ResourceDefinition {
  id: ResourceId;
  displayName: string;
  source: string;
}

export interface BuildingDefinition {
  id: BuildingId;
  displayName: string;
  shortName: string;
  description: string;
  panelId: PanelId;
}

export interface BuildingState {
  id: BuildingId;
  displayName: string;
  unlocked: boolean;
  visited: boolean;
  panelId: PanelId;
  quickbarAvailable: boolean;
}

export interface ExpeditionState {
  active: boolean;
  routeId: RouteId | null;
  startedAtMs: number;
  remainingMs: number;
  durationMs: number;
  expectedCompletionAtMs: number;
  cost: Partial<Record<ResourceId, number>>;
  seed: number;
  signal: ExpeditionSignalState;
}

export interface ExpeditionSignalState {
  checksThisRoute: number;
  bonusMsApplied: number;
  lastCheckedAtMs: number;
  nextReadyAtMs: number;
}

export interface GameState {
  version: SaveVersion;
  createdAt: number;
  totalElapsedMs: number;
  rngSeed: number;
  expeditionCount: number;
  currentZoneId: HubZoneId;
  resources: ResourceBag;
  upgrades: Record<UpgradeId, number>;
  buildings: Record<BuildingId, BuildingState>;
  onboarding: OnboardingState;
  world: WorldState;
  discoveries: RouteId[];
  villageProjects: VillageProjectState;
  expedition: ExpeditionState;
  drops: DropsState;
  companions: CompanionsState;
  gearwellEquipment: GearwellEquipmentState;
  chargePlan: ChargePlanState;
  works: WorksState;
  worldEvidence: WorldEvidenceState;
  sisterScenesSeen: SisterSceneId[];
  automation: AutomationState;
  achievements: AchievementState;
  prestige: {
    runs: number;
    currentRunBlueprints: number;
    currentRunRouteCompletions: RouteCompletionState;
    lifetimeRouteCompletions: RouteCompletionState;
    memoryPrimer: MemoryPrimerState;
    watershed: WatershedState;
    signalArchive: SignalArchiveState;
  };
  notifications: string[];
  offlineReport: OfflineCatchupReport | null;
}

export interface VillageProjectState {
  completedProjectIds: VillageProjectId[];
}

export interface MemoryPrimerState {
  purchasedUpgradeIds: RouteMemoryUpgradeId[];
}

export interface WatershedState {
  generation: number;
  marks: number;
  lifetimeMarks: number;
  majorExpeditionsThisGeneration: number;
  sealLevels: Record<WatershedSealId, number>;
  lastCompletedAtMs: number | null;
}

export interface WatershedReadiness {
  isRevealed: boolean;
  isReady: boolean;
  progress: {
    current: number;
    required: number;
    label: string;
  };
  rewardPreview: {
    marks: number;
    lifetimeMarksAfter: number;
  };
  resetSummary: string[];
  effectPreview: string[];
  lockReason: string | null;
}

export interface SignalArchiveState {
  purchasedRecordIds: SignalArchiveRecordId[];
  activeConditionId: RainlineConditionId | null;
  completedConditionIds: RainlineConditionId[];
}

export interface AutomationState {
  autoPressParts: boolean;
  autoPackSupplies: boolean;
  supplyTarget: number;
  autoRepeatRouteId: RouteId | null;
  routinesOnboardingDismissed: boolean;
}

export interface AchievementState {
  unlockedIds: AchievementId[];
}

export interface AchievementDefinition {
  id: AchievementId;
  steamKey: string;
  name: string;
  description: string;
}

export interface AchievementStatus extends AchievementDefinition {
  unlocked: boolean;
}

export interface OnboardingState {
  firstActionAt: Record<BuildingId, number | null>;
  viewedPanelIds: PanelId[];
  dismissedPanelBadgeCounts: Record<PanelId, number>;
}

export interface OfflineCatchupReport {
  id: string;
  elapsedMs: number;
  biomassGained: number;
  expeditionsCompleted: number;
  projectsBecameAffordable: number;
  resourcesCappedTo: Partial<Record<ResourceId, number>>;
  summary: string;
}

export interface Cost {
  resource: ResourceId;
  amount: number;
}

export interface RouteMemoryUpgradeDefinition {
  id: RouteMemoryUpgradeId;
  name: string;
  description: string;
  effect: string;
  cost: Cost;
}

export interface WatershedSealDefinition {
  id: WatershedSealId;
  name: string;
  primerId: RouteMemoryUpgradeId;
  description: string;
  effect: string;
}

export interface WatershedSealStatus extends WatershedSealDefinition {
  level: number;
  cost: number;
  purchased: boolean;
  canPurchase: boolean;
  lockReason: string | null;
}

export type WatershedUpgradeDefinition = WatershedSealDefinition;
export type WatershedUpgradeStatus = WatershedSealStatus;

export interface SignalArchiveRecordDefinition {
  id: SignalArchiveRecordId;
  name: string;
  description: string;
  effect: string;
  cost: Cost[];
  requires: {
    prestigeRuns?: number;
    routeIntel?: RouteId[];
    lifetimeRouteCompletions?: Partial<Record<RouteId, number>>;
    completedConditionIds?: RainlineConditionId[];
    memoryPrimers?: RouteMemoryUpgradeId[];
    watershedSeals?: WatershedSealId[];
    recordId?: SignalArchiveRecordId;
  };
  unlocksConditionId?: RainlineConditionId;
}

export interface SignalArchiveRecordStatus extends SignalArchiveRecordDefinition {
  purchased: boolean;
  canPurchase: boolean;
  lockReason: string | null;
}

export interface RainlineConditionDefinition {
  id: RainlineConditionId;
  name: string;
  description: string;
  constraint: string;
  reward: string;
  rewardPreview: Cost[];
  requiresRecordId: SignalArchiveRecordId;
}

export interface RainlineConditionStatus extends RainlineConditionDefinition {
  unlocked: boolean;
  active: boolean;
  completed: boolean;
  canStart: boolean;
  lockReason: string | null;
}

export interface RewardDefinition {
  resource: ResourceId;
  amount: number;
  notification?: string;
}

export interface RouteDefinition {
  id: RouteId;
  name: string;
  glyph: string;
  description: string;
  returnFlavor: string;
  firstClearIntel: string;
  durationMs: number;
  unlock?: {
    resource?: ResourceId;
    amount?: number;
    discovery?: RouteId;
    project?: VillageProjectId;
    description: string;
  };
  cost: Partial<Record<ResourceId, number>>;
  guaranteedRewards: Partial<Record<ResourceId, number>>;
  firstClearRewards?: RewardDefinition[];
  chanceRewards: Array<{
    resource: ResourceId;
    amount: number;
    chance: number;
    notification?: string;
  }>;
}

export interface RouteIntelStatus {
  routeId: RouteId;
  routeName: string;
  unlocked: boolean;
  intel: string;
  lockReason: string;
}

export interface ProjectDefinition {
  id: VillageProjectId;
  name: string;
  shortName: string;
  role:
    | "Home upgrade"
    | "Route unlock"
    | "Route upgrade"
    | "Expedition upgrade"
    | "Major Expedition prep";
  boardPurpose: string;
  description: string;
  completionFeedLine: string;
  cost: Cost[];
  unlock?: {
    project?: VillageProjectId;
    routeId?: RouteId;
    routeIds?: RouteId[];
    routeCompletions?: number;
    description: string;
  };
  effects: string[];
  unlocksRoute?: RouteId;
}
