import {
  MEMORY_PRIMER_ORDER,
  PROJECT_ORDER,
  ROUTES,
  SAVE_VERSION
} from "./balance";
import {
  applyOfflineProgress,
  createEmptyRouteCompletions,
  createInitialBuildingStates,
  createInitialMemoryPrimerState,
  createInitialGameState
} from "./core";
import type {
  BuildingId,
  BuildingState,
  ExpeditionState,
  GameState,
  MemoryPrimerState,
  RouteMemoryUpgradeId,
  RouteId,
  UpgradeId,
  VillageProjectId,
  VillageProjectState
} from "./types";

interface SavePayload {
  version: number;
  lastSavedAt: number;
  savedAt?: number;
  state: GameState;
}

type LegacyProjectRecord = Partial<
  Record<string, { completed?: boolean; completedAtMs?: number | null }>
>;

type RawGameState = Partial<GameState> & {
  projects?: LegacyProjectRecord;
  villageProjects?: Partial<VillageProjectState>;
};

export function serializeGame(state: GameState, now = Date.now()): string {
  const payload: SavePayload = {
    version: SAVE_VERSION,
    lastSavedAt: now,
    state
  };
  return JSON.stringify(payload);
}

export function deserializeGame(raw: string, now = Date.now()): GameState {
  const payload = JSON.parse(raw) as Partial<SavePayload>;
  if (!payload.state) {
    return createInitialGameState(now);
  }

  const saveVersion = getSaveVersion(payload);
  const lastSavedAt = payload.lastSavedAt ?? payload.savedAt ?? now;
  const elapsedMs = Math.max(0, now - lastSavedAt);
  const loaded = applyOfflineProgress(
    normalizeGameState(payload.state, now),
    elapsedMs
  );
  return appendSaveVersionWarning(loaded, saveVersion);
}

function getSaveVersion(payload: Partial<SavePayload>): number | null {
  const payloadVersion =
    typeof payload.version === "number" ? payload.version : null;
  const stateVersion =
    typeof payload.state?.version === "number" ? payload.state.version : null;
  return payloadVersion ?? stateVersion;
}

function appendSaveVersionWarning(
  state: GameState,
  saveVersion: number | null
): GameState {
  const warning = getSaveVersionWarning(saveVersion);
  if (!warning) return state;

  return {
    ...state,
    notifications: [...state.notifications.slice(0, 7), warning]
  };
}

function getSaveVersionWarning(saveVersion: number | null): string | null {
  if (saveVersion === null) {
    return "Save had no version marker, so it was loaded through the current migration defaults.";
  }
  if (saveVersion < SAVE_VERSION) {
    return `Save v${saveVersion} was migrated to v${SAVE_VERSION}.`;
  }
  if (saveVersion > SAVE_VERSION) {
    return `Save v${saveVersion} is newer than this build; loaded best-effort as v${SAVE_VERSION}.`;
  }
  return null;
}

function normalizeGameState(rawState: RawGameState, now: number): GameState {
  const fresh = createInitialGameState(now);
  const legacyResources = rawState.resources as
    | Partial<GameState["resources"]> & { data?: number }
    | undefined;
  const legacyState = rawState as Partial<GameState> & {
    visitedBuildings?: string[];
    buildings?: Partial<Record<string, Partial<BuildingState>>>;
    projects?: LegacyProjectRecord;
  };
  const {
    visitedBuildings: _legacyVisitedBuildings,
    buildings: _legacyBuildings,
    projects: _legacyProjects,
    ...rawStateWithoutLegacyBuildingShape
  } = legacyState;

  const totalElapsedMs = rawState.totalElapsedMs ?? fresh.totalElapsedMs;

  return {
    ...fresh,
    ...rawStateWithoutLegacyBuildingShape,
    version: SAVE_VERSION,
    totalElapsedMs,
    resources: {
      biomass: legacyResources?.biomass ?? fresh.resources.biomass,
      parts: legacyResources?.parts ?? fresh.resources.parts,
      supplies: legacyResources?.supplies ?? fresh.resources.supplies,
      scrap: legacyResources?.scrap ?? 0,
      routeData:
        legacyResources?.routeData ?? legacyResources?.data ?? fresh.resources.routeData,
      blueprints: legacyResources?.blueprints ?? 0,
      routeMemory: legacyResources?.routeMemory ?? fresh.resources.routeMemory
    },
    upgrades: normalizeUpgrades(rawState.upgrades, fresh.upgrades),
    buildings: normalizeBuildingStates(legacyState),
    discoveries: normalizeDiscoveries(rawState.discoveries, fresh.discoveries),
    villageProjects: normalizeVillageProjects(
      rawState.villageProjects,
      rawState.projects
    ),
    expedition: normalizeExpedition(rawState.expedition, totalElapsedMs, fresh),
    prestige: normalizePrestige(
      rawState.prestige,
      legacyResources?.blueprints,
      fresh.prestige
    ),
    notifications: (rawState.notifications ?? fresh.notifications).map(
      normalizeNotification
    )
  };
}

function normalizeUpgrades(
  rawUpgrades: Partial<Record<UpgradeId | LegacyUpgradeId, number>> | undefined,
  fresh: GameState["upgrades"]
): GameState["upgrades"] {
  return {
    better_grow_lights:
      rawUpgrades?.better_grow_lights ??
      rawUpgrades?.greenhouse_growth ??
      fresh.better_grow_lights,
    recycled_tooling:
      rawUpgrades?.recycled_tooling ??
      rawUpgrades?.workshop_recycler ??
      fresh.recycled_tooling,
    drone_packing:
      rawUpgrades?.drone_packing ??
      rawUpgrades?.drone_frames ??
      fresh.drone_packing,
    village_routing_terminal:
      rawUpgrades?.village_routing_terminal ?? fresh.village_routing_terminal
  };
}

function normalizeDiscoveries(
  rawDiscoveries: readonly string[] | undefined,
  fresh: GameState["discoveries"]
): RouteId[] {
  const normalized = (rawDiscoveries ?? fresh)
    .map(normalizeRouteId)
    .filter((routeId): routeId is RouteId => Boolean(routeId));

  return Array.from(new Set<RouteId>(["market_alley_ruins", ...normalized]));
}

function normalizePrestige(
  rawPrestige: Partial<GameState["prestige"]> | undefined,
  legacyBlueprints = 0,
  fresh: GameState["prestige"]
): GameState["prestige"] {
  return {
    runs: rawPrestige?.runs ?? fresh.runs,
    currentRunBlueprints:
      rawPrestige?.currentRunBlueprints ?? legacyBlueprints ?? fresh.currentRunBlueprints,
    currentRunRouteCompletions: normalizeRouteCompletions(
      rawPrestige?.currentRunRouteCompletions
    ),
    lifetimeRouteCompletions: normalizeRouteCompletions(
      rawPrestige?.lifetimeRouteCompletions
    ),
    memoryPrimer: normalizeMemoryPrimer(rawPrestige?.memoryPrimer)
  };
}

function normalizeRouteCompletions(
  rawCompletions: Partial<Record<RouteId, number>> | undefined
): Record<RouteId, number> {
  const completions = createEmptyRouteCompletions();
  for (const routeId of Object.keys(completions) as RouteId[]) {
    completions[routeId] = rawCompletions?.[routeId] ?? 0;
  }
  return completions;
}

function normalizeVillageProjects(
  rawVillageProjects: Partial<VillageProjectState> | undefined,
  legacyProjects: LegacyProjectRecord | undefined
): GameState["villageProjects"] {
  const completedProjectIds = new Set<VillageProjectId>();
  const rawCompletedProjectIds = Array.isArray(
    rawVillageProjects?.completedProjectIds
  )
    ? rawVillageProjects.completedProjectIds
    : [];

  for (const projectId of rawCompletedProjectIds) {
    const normalized = normalizeVillageProjectId(projectId);
    if (normalized) completedProjectIds.add(normalized);
  }

  for (const [projectId, projectState] of Object.entries(legacyProjects ?? {})) {
    if (!projectState?.completed) continue;
    const normalized = normalizeVillageProjectId(projectId);
    if (normalized) completedProjectIds.add(normalized);
  }

  return {
    completedProjectIds: PROJECT_ORDER.filter((projectId) =>
      completedProjectIds.has(projectId)
    )
  };
}

function normalizeMemoryPrimer(
  rawMemoryPrimer: Partial<MemoryPrimerState> | undefined
): MemoryPrimerState {
  const fresh = createInitialMemoryPrimerState();
  const purchasedUpgradeIds = new Set<RouteMemoryUpgradeId>();
  for (const upgradeId of rawMemoryPrimer?.purchasedUpgradeIds ?? []) {
    const normalized = normalizeRouteMemoryUpgradeId(upgradeId);
    if (normalized) purchasedUpgradeIds.add(normalized);
  }

  return {
    ...fresh,
    purchasedUpgradeIds: MEMORY_PRIMER_ORDER.filter((upgradeId) =>
      purchasedUpgradeIds.has(upgradeId)
    )
  };
}

function normalizeRouteMemoryUpgradeId(
  upgradeId: string | null | undefined
): RouteMemoryUpgradeId | null {
  switch (upgradeId) {
    case "remembered_rows":
    case "lantern_recall":
    case "salvage_habits":
      return upgradeId;
    default:
      return null;
  }
}

function normalizeExpedition(
  rawExpedition: Partial<ExpeditionState> | undefined,
  totalElapsedMs: number,
  fresh: GameState
): ExpeditionState {
  const routeId = normalizeRouteId(rawExpedition?.routeId ?? null);
  if (!rawExpedition?.active || !routeId) {
    return fresh.expedition;
  }

  const route = ROUTES[routeId];
  const durationMs = rawExpedition.durationMs ?? route.durationMs;
  const legacyRemainingMs = rawExpedition.remainingMs ?? durationMs;
  const startedAtMs =
    rawExpedition.startedAtMs ??
    Math.max(0, totalElapsedMs - Math.max(0, durationMs - legacyRemainingMs));
  const expectedCompletionAtMs =
    rawExpedition.expectedCompletionAtMs ?? startedAtMs + durationMs;

  return {
    active: true,
    routeId,
    startedAtMs,
    remainingMs: Math.max(0, expectedCompletionAtMs - totalElapsedMs),
    durationMs,
    expectedCompletionAtMs,
    cost: rawExpedition.cost ?? { ...route.cost },
    seed: rawExpedition.seed ?? 0
  };
}

function normalizeRouteId(routeId: string | null | undefined): RouteId | null {
  switch (routeId) {
    case "market_alley_ruins":
    case "flooded_server_farm":
    case "canal_relay_rooftops":
    case "neon_drain_switchyard":
    case "old_arcology_door":
      return routeId;
    case "drizzle_market":
      return "market_alley_ruins";
    case "underpass_orchard":
      return "flooded_server_farm";
    case "server_farm_ruins":
      return "old_arcology_door";
    case "switchyard":
    case "neon_switchyard":
      return "neon_drain_switchyard";
    default:
      return null;
  }
}

function normalizeVillageProjectId(
  projectId: string | null | undefined
): VillageProjectId | null {
  switch (projectId) {
    case "patch-glowhouse-skylights":
    case "rig-lantern-gate-beacon":
    case "map-the-switchyard":
    case "archive-departure-plans":
      return projectId;
    case "market_string_lights":
      return "patch-glowhouse-skylights";
    case "canal_relay_beacon":
      return "rig-lantern-gate-beacon";
    case "arcology_go_bag":
      return "archive-departure-plans";
    default:
      return null;
  }
}

type LegacyUpgradeId =
  | "greenhouse_growth"
  | "workshop_recycler"
  | "drone_frames";

function normalizeBuildingStates(
  rawState: Partial<GameState> & {
    visitedBuildings?: string[];
    buildings?: Partial<Record<string, Partial<BuildingState>>>;
  }
): GameState["buildings"] {
  const buildings = createInitialBuildingStates();

  for (const buildingId of Object.keys(buildings) as BuildingId[]) {
    const legacyBuilding = rawState.buildings?.[buildingId];
    const legacyVisited =
      legacyBuilding?.visited ?? rawState.visitedBuildings?.includes(buildingId);
    const visited = Boolean(legacyVisited);
    const quickbarAvailable =
      visited || Boolean(legacyBuilding?.quickbarAvailable);

    buildings[buildingId] = {
      ...buildings[buildingId],
      unlocked: legacyBuilding?.unlocked ?? true,
      visited,
      quickbarAvailable
    };
  }

  return buildings;
}

function normalizeNotification(notification: string): string {
  return notification
    .replace("returned with parts and route data", "returned with scrap and route data")
    .replace("data and 120 parts", "route data, supplies, and scrap");
}
