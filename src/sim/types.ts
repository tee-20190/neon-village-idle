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
  | "expedition_gate";

export type PanelId = BuildingId;

export type UpgradeId =
  | "better_grow_lights"
  | "recycled_tooling"
  | "drone_packing"
  | "village_routing_terminal";

export type RouteId =
  | "market_alley_ruins"
  | "flooded_server_farm"
  | "old_arcology_door";

export type ResourceBag = Record<ResourceId, number>;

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
  version: 7;
  createdAt: number;
  totalElapsedMs: number;
  rngSeed: number;
  expeditionCount: number;
  resources: ResourceBag;
  upgrades: Record<UpgradeId, number>;
  buildings: Record<BuildingId, BuildingState>;
  discoveries: RouteId[];
  expedition: ExpeditionState;
  prestige: {
    runs: number;
    currentRunBlueprints: number;
    currentRunRouteCompletions: Record<RouteId, number>;
    lifetimeRouteCompletions: Record<RouteId, number>;
  };
  notifications: string[];
}

export interface Cost {
  resource: ResourceId;
  amount: number;
}

export interface RouteDefinition {
  id: RouteId;
  name: string;
  description: string;
  durationMs: number;
  unlock?: {
    resource?: ResourceId;
    amount?: number;
    discovery?: RouteId;
    description: string;
  };
  cost: Partial<Record<ResourceId, number>>;
  guaranteedRewards: Partial<Record<ResourceId, number>>;
  chanceRewards: Array<{
    resource: ResourceId;
    amount: number;
    chance: number;
    notification?: string;
  }>;
}
