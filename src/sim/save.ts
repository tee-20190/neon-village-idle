import { ROUTES, SAVE_VERSION } from "./balance";
import {
  applyOfflineProgress,
  createEmptyRouteCompletions,
  createInitialBuildingStates,
  createInitialGameState
} from "./core";
import type {
  BuildingId,
  BuildingState,
  ExpeditionState,
  GameState,
  RouteId,
  UpgradeId
} from "./types";

interface SavePayload {
  version: number;
  lastSavedAt: number;
  savedAt?: number;
  state: GameState;
}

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

  const lastSavedAt = payload.lastSavedAt ?? payload.savedAt ?? now;
  const elapsedMs = Math.max(0, now - lastSavedAt);
  return applyOfflineProgress(normalizeGameState(payload.state, now), elapsedMs);
}

function normalizeGameState(rawState: Partial<GameState>, now: number): GameState {
  const fresh = createInitialGameState(now);
  const legacyResources = rawState.resources as
    | Partial<GameState["resources"]> & { data?: number }
    | undefined;
  const legacyState = rawState as Partial<GameState> & {
    visitedBuildings?: string[];
    buildings?: Partial<Record<string, Partial<BuildingState>>>;
  };
  const {
    visitedBuildings: _legacyVisitedBuildings,
    buildings: _legacyBuildings,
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
    upgrades: normalizeUpgrades(rawState.upgrades),
    buildings: normalizeBuildingStates(legacyState),
    discoveries: normalizeDiscoveries(rawState.discoveries),
    expedition: normalizeExpedition(rawState.expedition, totalElapsedMs, fresh),
    prestige: normalizePrestige(rawState.prestige, legacyResources?.blueprints),
    notifications: (rawState.notifications ?? fresh.notifications).map(
      normalizeNotification
    )
  };
}

function normalizeUpgrades(
  rawUpgrades: Partial<Record<UpgradeId | LegacyUpgradeId, number>> | undefined
): GameState["upgrades"] {
  const fresh = createInitialGameState().upgrades;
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
  rawDiscoveries: readonly string[] | undefined
): RouteId[] {
  const fresh = createInitialGameState().discoveries;
  const normalized = (rawDiscoveries ?? fresh)
    .map(normalizeRouteId)
    .filter((routeId): routeId is RouteId => Boolean(routeId));

  return Array.from(new Set<RouteId>(["market_alley_ruins", ...normalized]));
}

function normalizePrestige(
  rawPrestige: Partial<GameState["prestige"]> | undefined,
  legacyBlueprints = 0
): GameState["prestige"] {
  const fresh = createInitialGameState().prestige;
  return {
    runs: rawPrestige?.runs ?? fresh.runs,
    currentRunBlueprints:
      rawPrestige?.currentRunBlueprints ?? legacyBlueprints ?? fresh.currentRunBlueprints,
    currentRunRouteCompletions: normalizeRouteCompletions(
      rawPrestige?.currentRunRouteCompletions
    ),
    lifetimeRouteCompletions: normalizeRouteCompletions(
      rawPrestige?.lifetimeRouteCompletions
    )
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
    case "old_arcology_door":
      return routeId;
    case "drizzle_market":
      return "market_alley_ruins";
    case "underpass_orchard":
      return "flooded_server_farm";
    case "server_farm_ruins":
      return "old_arcology_door";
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
