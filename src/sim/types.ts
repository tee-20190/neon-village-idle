export type ResourceId =
  | "biomass"
  | "parts"
  | "supplies"
  | "scrap"
  | "routeData"
  | "blueprints"
  | "routeMemory";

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
  | "salvage_habits";

export type RouteId =
  | "market_alley_ruins"
  | "flooded_server_farm"
  | "canal_relay_rooftops"
  | "neon_drain_switchyard"
  | "old_arcology_door";

export type VillageProjectId =
  | "patch-glowhouse-skylights"
  | "rig-lantern-gate-beacon"
  | "map-the-switchyard"
  | "archive-departure-plans";

export type RouteCompletionState = Record<RouteId, number>;

export type ResourceBag = Record<ResourceId, number>;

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

export type RunObjectivePanelId = PanelId | "prestige";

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
}

export interface GameState {
  version: 10;
  createdAt: number;
  totalElapsedMs: number;
  rngSeed: number;
  expeditionCount: number;
  resources: ResourceBag;
  upgrades: Record<UpgradeId, number>;
  buildings: Record<BuildingId, BuildingState>;
  discoveries: RouteId[];
  villageProjects: VillageProjectState;
  expedition: ExpeditionState;
  prestige: {
    runs: number;
    currentRunBlueprints: number;
    currentRunRouteCompletions: RouteCompletionState;
    lifetimeRouteCompletions: RouteCompletionState;
    memoryPrimer: MemoryPrimerState;
  };
  notifications: string[];
}

export interface VillageProjectState {
  completedProjectIds: VillageProjectId[];
}

export interface MemoryPrimerState {
  purchasedUpgradeIds: RouteMemoryUpgradeId[];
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

export interface RewardDefinition {
  resource: ResourceId;
  amount: number;
  notification?: string;
}

export interface RouteDefinition {
  id: RouteId;
  name: string;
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
  description: string;
  cost: Cost[];
  unlock?: {
    project?: VillageProjectId;
    routeId?: RouteId;
    routeCompletions?: number;
    description: string;
  };
  effects: string[];
  unlocksRoute?: RouteId;
}
