import {
  BUILDING_ORDER,
  BUILDINGS,
  BASE_BIOMASS_PER_SECOND,
  BASE_BIOMASS_PER_PART,
  BASE_PARTS_PER_SUPPLY,
  BIOMASS_PER_PART_DISCOUNT_PER_LEVEL,
  BLUEPRINT_BONUS_PER_BLUEPRINT,
  GREENHOUSE_GROWTH_BONUS_PER_LEVEL,
  INITIAL_NOTIFICATIONS,
  MIRI_PANEL_DIALOGUE,
  MIRI_PRIMARY_DIALOGUE,
  MIN_BIOMASS_PER_PART,
  PRESTIGE_CONFIG,
  OFFLINE_CAP_MS,
  PRESTIGE_REQUIREMENTS,
  ROUTE_MEMORY_BONUS_PER_MEMORY,
  ROUTE_ORDER,
  ROUTES,
  SAVE_VERSION,
  UPGRADE_DEFS
} from "./balance";
import { randomFromSeed } from "./rng";
import type {
  BuildingId,
  BuildingState,
  GameState,
  ResourceBag,
  ResourceId,
  RouteId,
  UpgradeId
} from "./types";
import type { MiriDialogueCondition } from "./balance";

const RESOURCE_LABELS: Record<ResourceId, string> = {
  biomass: "biomass",
  parts: "parts",
  supplies: "supplies",
  scrap: "scrap",
  routeData: "route data",
  blueprints: "blueprints",
  routeMemory: "route memory"
};

const emptyResources: ResourceBag = {
  biomass: 0,
  parts: 0,
  supplies: 0,
  scrap: 0,
  routeData: 0,
  blueprints: 0,
  routeMemory: 0
};

export function createInitialGameState(now = Date.now()): GameState {
  return {
    version: SAVE_VERSION,
    createdAt: now,
    totalElapsedMs: 0,
    rngSeed: 424242,
    expeditionCount: 0,
    resources: {
      biomass: 0,
      parts: 8,
      supplies: 10,
      scrap: 0,
      routeData: 0,
      blueprints: 0,
      routeMemory: 0
    },
    upgrades: {
      better_grow_lights: 0,
      recycled_tooling: 0,
      drone_packing: 0,
      village_routing_terminal: 0
    },
    buildings: createInitialBuildingStates(),
    discoveries: ["market_alley_ruins"],
    expedition: {
      active: false,
      routeId: null,
      startedAtMs: 0,
      remainingMs: 0,
      durationMs: 0,
      expectedCompletionAtMs: 0,
      cost: {},
      seed: 0
    },
    prestige: {
      runs: 0,
      currentRunBlueprints: 0,
      currentRunRouteCompletions: createEmptyRouteCompletions(),
      lifetimeRouteCompletions: createEmptyRouteCompletions()
    },
    notifications: INITIAL_NOTIFICATIONS
  };
}

export function getRates(state: GameState) {
  const memoryMultiplier =
    1 +
    state.resources.routeMemory * ROUTE_MEMORY_BONUS_PER_MEMORY +
    state.resources.blueprints * BLUEPRINT_BONUS_PER_BLUEPRINT;
  const greenhouseBiomassPerSecond =
    BASE_BIOMASS_PER_SECOND +
    state.upgrades.better_grow_lights * GREENHOUSE_GROWTH_BONUS_PER_LEVEL;
  const biomassPerPart = Math.max(
    MIN_BIOMASS_PER_PART,
    BASE_BIOMASS_PER_PART -
      state.upgrades.recycled_tooling * BIOMASS_PER_PART_DISCOUNT_PER_LEVEL
  );
  const droneMultiplier = 1 + state.upgrades.drone_packing * 0.18;
  return {
    biomassPerSecond: greenhouseBiomassPerSecond * memoryMultiplier,
    biomassPerPart,
    partsPerSupply: BASE_PARTS_PER_SUPPLY,
    expeditionMultiplier: droneMultiplier * memoryMultiplier,
    expeditionSpeedMultiplier:
      1 + state.upgrades.village_routing_terminal * 0.12
  };
}

export function getUpgradeCost(state: GameState, upgradeId: UpgradeId) {
  const definition = UPGRADE_DEFS[upgradeId];
  const level = state.upgrades[upgradeId];
  return definition.baseCosts.map((cost) => ({
    resource: cost.resource,
    amount: Math.ceil(cost.amount * definition.costGrowth ** level)
  }));
}

export function advanceGame(
  state: GameState,
  elapsedMs: number,
  options: { capOffline?: boolean } = {}
): GameState {
  const clampedMs = Math.max(
    0,
    options.capOffline ? Math.min(elapsedMs, OFFLINE_CAP_MS) : elapsedMs
  );
  if (clampedMs === 0) return state;

  let next = cloneState(state);
  const rates = getRates(next);
  const seconds = clampedMs / 1000;

  const previousElapsedMs = next.totalElapsedMs;
  next.totalElapsedMs += clampedMs;
  next.resources.biomass += rates.biomassPerSecond * seconds;

  if (next.expedition.active) {
    if (next.expedition.expectedCompletionAtMs <= 0) {
      next.expedition.expectedCompletionAtMs =
        previousElapsedMs + next.expedition.remainingMs;
    }
    next.expedition.remainingMs = Math.max(
      0,
      next.expedition.expectedCompletionAtMs - next.totalElapsedMs
    );
    if (
      next.expedition.remainingMs <= 0 &&
      next.expedition.routeId
    ) {
      next = finishExpedition(next, next.expedition.routeId, next.expedition.seed);
    }
  }

  return roundState(next);
}

export function buyUpgrade(state: GameState, upgradeId: UpgradeId): GameState {
  const cost = getUpgradeCost(state, upgradeId);
  if (!canAffordCosts(state.resources, cost)) return state;

  const next = cloneState(state);
  spendCosts(next.resources, cost);
  next.upgrades[upgradeId] += 1;
  next.notifications = [
    `${upgradeLabel(upgradeId)} upgraded to level ${next.upgrades[upgradeId]}.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function convertBiomassToParts(
  state: GameState,
  batches = 1
): GameState {
  const biomassPerPart = getRates(state).biomassPerPart;
  const batchCount = Math.max(
    0,
    Math.min(
      Math.floor(batches),
      Math.floor(state.resources.biomass / biomassPerPart)
    )
  );
  if (batchCount <= 0) return state;

  const next = cloneState(state);
  const spend = biomassPerPart * batchCount;
  next.resources.biomass -= spend;
  next.resources.parts += batchCount;
  next.notifications = [
    `Workshop pressed ${formatShort(spend)} biomass into ${formatShort(
      batchCount
    )} part${batchCount === 1 ? "" : "s"}.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function convertPartsToSupplies(
  state: GameState,
  batches = 1
): GameState {
  const partsPerSupply = getRates(state).partsPerSupply;
  const batchCount = Math.max(
    0,
    Math.min(
      Math.floor(batches),
      Math.floor(state.resources.parts / partsPerSupply)
    )
  );
  if (batchCount <= 0) return state;

  const next = cloneState(state);
  const spend = partsPerSupply * batchCount;
  next.resources.parts -= spend;
  next.resources.supplies += batchCount;
  next.notifications = [
    `Workshop packed ${formatShort(spend)} parts into ${formatShort(
      batchCount
    )} suppl${batchCount === 1 ? "y" : "ies"}.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function getAvailableRoutes(state: GameState): RouteId[] {
  return ROUTE_ORDER.filter((routeId) => isRouteUnlocked(state, routeId));
}

export function isRouteUnlocked(state: GameState, routeId: RouteId): boolean {
  if (state.discoveries.includes(routeId)) return true;
  const unlock = ROUTES[routeId].unlock;
  if (!unlock) return true;

  const hasResource =
    unlock.resource &&
    (state.resources[unlock.resource] ?? 0) >= (unlock.amount ?? 0);
  const hasDiscovery =
    unlock.discovery && state.discoveries.includes(unlock.discovery);
  return Boolean(hasResource || hasDiscovery);
}

export function getRouteLockReason(
  state: GameState,
  routeId: RouteId
): string | null {
  if (isRouteUnlocked(state, routeId)) return null;
  return ROUTES[routeId].unlock?.description ?? "Route locked.";
}

export function startExpedition(state: GameState, routeId: RouteId): GameState {
  const route = ROUTES[routeId];
  if (!route || state.expedition.active) return state;
  if (!isRouteUnlocked(state, routeId)) return state;
  if (!canAfford(state.resources, route.cost)) return state;

  const next = cloneState(state);
  spendResources(next.resources, route.cost);
  const seed = nextSeedForExpedition(next);
  const durationMs = Math.ceil(
    route.durationMs / getRates(next).expeditionSpeedMultiplier
  );

  next.expedition = {
    active: true,
    routeId,
    startedAtMs: next.totalElapsedMs,
    remainingMs: durationMs,
    durationMs,
    expectedCompletionAtMs: next.totalElapsedMs + durationMs,
    cost: { ...route.cost },
    seed
  };
  next.rngSeed = seed;
  next.expeditionCount += 1;
  next.notifications = [
    `${route.name} crew rolled out through the blue gate.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function getPrestigePreview(state: GameState) {
  return {
    canPrestige: canCompleteMajorExpedition(state),
    routeMemoryGained: canCompleteMajorExpedition(state)
      ? calculateRouteMemoryReward(state)
      : 0,
    requirements: PRESTIGE_REQUIREMENTS
  };
}

export function canCompleteMajorExpedition(state: GameState): boolean {
  return (
    state.resources.routeData >= PRESTIGE_REQUIREMENTS.routeData ||
    state.prestige.currentRunBlueprints >= PRESTIGE_REQUIREMENTS.blueprints ||
    state.prestige.currentRunRouteCompletions.old_arcology_door >=
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
  );
}

export function calculateRouteMemoryReward(state: GameState): number {
  const reward = PRESTIGE_CONFIG.reward;
  const currentRunCompletions = getCurrentRunRouteCompletionCount(state);
  const arcologyDoorCompletions =
    state.prestige.currentRunRouteCompletions.old_arcology_door;

  return (
    reward.baseRouteMemory +
    Math.floor(state.resources.routeData / reward.routeDataPerMemory) +
    Math.floor(state.prestige.currentRunBlueprints * reward.blueprintValue) +
    Math.floor(currentRunCompletions / reward.routeCompletionsPerMemory) +
    Math.floor(
      arcologyDoorCompletions / reward.oldArcologyDoorCompletionsPerMemory
    )
  );
}

export function completeMajorExpedition(state: GameState): GameState {
  if (!canCompleteMajorExpedition(state)) {
    return state;
  }

  const gainedMemory = calculateRouteMemoryReward(state);
  const next = createInitialGameState(state.createdAt);
  next.totalElapsedMs = state.totalElapsedMs;
  next.rngSeed = state.rngSeed;
  next.expeditionCount = state.expeditionCount;
  next.prestige = {
    runs: state.prestige.runs + 1,
    currentRunBlueprints: 0,
    currentRunRouteCompletions: createEmptyRouteCompletions(),
    lifetimeRouteCompletions: cloneRouteCompletions(
      state.prestige.lifetimeRouteCompletions
    )
  };
  next.resources.routeMemory = state.resources.routeMemory + gainedMemory;
  next.resources.blueprints = state.resources.blueprints;
  next.buildings = cloneBuildings(state.buildings);
  next.notifications = [
    `Major expedition returned with ${gainedMemory} route memory.`,
    "Blueprints stayed pinned under waterproof magnets.",
    "Rainline Commons feels smaller now, in a useful way.",
    ...state.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function applyOfflineProgress(state: GameState, elapsedMs: number): GameState {
  const next = advanceGame(state, elapsedMs, { capOffline: true });
  if (elapsedMs <= 0) return next;
  const appliedMs = Math.min(elapsedMs, OFFLINE_CAP_MS);
  if (appliedMs < 1000) return next;
  const capped = elapsedMs > OFFLINE_CAP_MS;
  const gains = summarizeResourceGains(state.resources, next.resources);
  const gainSummary =
    gains.length > 0 ? `gained ${gains.join(", ")}` : "gained no resources";

  return {
    ...next,
    notifications: [
      `While you were away for ${formatElapsed(appliedMs)}${
        capped ? " (capped)" : ""
      }, the village ${gainSummary}.`,
      ...next.notifications
    ].slice(0, 8)
  };
}

export function markBuildingVisited(
  state: GameState,
  buildingId: BuildingId
): GameState {
  const building = state.buildings[buildingId];
  if (!building || !building.unlocked || building.visited) return state;
  return {
    ...state,
    buildings: {
      ...state.buildings,
      [buildingId]: {
        ...building,
        visited: true,
        quickbarAvailable: true
      }
    }
  };
}

export function getQuickbarBuildingIds(state: GameState): BuildingId[] {
  return BUILDING_ORDER.filter(
    (buildingId) => state.buildings[buildingId]?.quickbarAvailable
  );
}

export function getMiriDialogue(state: GameState): string {
  return (
    MIRI_PRIMARY_DIALOGUE.find((line) =>
      isMiriDialogueConditionMet(state, line.condition)
    )?.text ?? "Miri: I can fix anything here except the rain's attitude."
  );
}

export function getMiriPanelLines(state: GameState): string[] {
  const lines = [
    getMiriDialogue(state),
    ...MIRI_PANEL_DIALOGUE.filter((line) =>
      isMiriDialogueConditionMet(state, line.condition)
    ).map((line) => line.text)
  ];

  return Array.from(new Set(lines)).slice(0, 5);
}

export function talkToMiri(state: GameState): GameState {
  return {
    ...state,
    notifications: [getMiriDialogue(state), ...state.notifications].slice(0, 8)
  };
}

function finishExpedition(
  state: GameState,
  routeId: RouteId,
  expeditionSeed: number
): GameState {
  const route = ROUTES[routeId];
  const multiplier = getRates(state).expeditionMultiplier;

  const next = cloneState(state);
  const rewardNotes: string[] = [];
  let chanceSeed = expeditionSeed;

  for (const [resource, amount] of Object.entries(route.guaranteedRewards)) {
    next.resources[resource as ResourceId] += (amount ?? 0) * multiplier;
  }

  for (const reward of route.chanceRewards) {
    const roll = randomFromSeed(chanceSeed);
    chanceSeed = roll.seed;
    if (roll.value <= reward.chance) {
      next.resources[reward.resource] += reward.amount * multiplier;
      if (reward.resource === "blueprints") {
        next.prestige.currentRunBlueprints += reward.amount * multiplier;
      }
      if (reward.notification) {
        rewardNotes.push(reward.notification);
      }
    }
  }

  if (!next.discoveries.includes(routeId)) {
    next.discoveries.push(routeId);
    rewardNotes.push(`${route.name} added to the village route board.`);
  }

  next.prestige.currentRunRouteCompletions[routeId] += 1;
  next.prestige.lifetimeRouteCompletions[routeId] += 1;

  next.expedition = {
    active: false,
    routeId: null,
    startedAtMs: 0,
    remainingMs: 0,
    durationMs: 0,
    expectedCompletionAtMs: 0,
    cost: {},
    seed: 0
  };
  next.notifications = [
    route.guaranteedRewards.routeData
      ? `${route.name} returned with scrap and route data.`
      : `${route.name} returned with useful scrap.`,
    ...rewardNotes,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

function cloneState(state: GameState): GameState {
  return {
    ...state,
    resources: { ...state.resources },
    upgrades: { ...state.upgrades },
    buildings: cloneBuildings(state.buildings),
    discoveries: [...state.discoveries],
    expedition: {
      ...state.expedition,
      cost: { ...state.expedition.cost }
    },
    prestige: {
      ...state.prestige,
      currentRunBlueprints: state.prestige.currentRunBlueprints,
      currentRunRouteCompletions: cloneRouteCompletions(
        state.prestige.currentRunRouteCompletions
      ),
      lifetimeRouteCompletions: cloneRouteCompletions(
        state.prestige.lifetimeRouteCompletions
      )
    },
    notifications: [...state.notifications]
  };
}

export function createInitialBuildingStates(): Record<BuildingId, BuildingState> {
  return Object.fromEntries(
    BUILDING_ORDER.map((buildingId) => {
      const definition = BUILDINGS[buildingId];
      return [
        buildingId,
        {
          id: definition.id,
          displayName: definition.displayName,
          unlocked: true,
          visited: false,
          panelId: definition.panelId,
          quickbarAvailable: false
        }
      ];
    })
  ) as Record<BuildingId, BuildingState>;
}

function cloneBuildings(
  buildings: Record<BuildingId, BuildingState>
): Record<BuildingId, BuildingState> {
  return Object.fromEntries(
    BUILDING_ORDER.map((buildingId) => [
      buildingId,
      { ...buildings[buildingId] }
    ])
  ) as Record<BuildingId, BuildingState>;
}

export function createEmptyRouteCompletions(): Record<RouteId, number> {
  return Object.fromEntries(ROUTE_ORDER.map((routeId) => [routeId, 0])) as Record<
    RouteId,
    number
  >;
}

function cloneRouteCompletions(
  completions: Partial<Record<RouteId, number>>
): Record<RouteId, number> {
  const empty = createEmptyRouteCompletions();
  return Object.fromEntries(
    ROUTE_ORDER.map((routeId) => [
      routeId,
      completions[routeId] ?? empty[routeId]
    ])
  ) as Record<RouteId, number>;
}

function getCurrentRunRouteCompletionCount(state: GameState): number {
  return ROUTE_ORDER.reduce(
    (sum, routeId) =>
      sum + state.prestige.currentRunRouteCompletions[routeId],
    0
  );
}

function isMiriDialogueConditionMet(
  state: GameState,
  condition: MiriDialogueCondition
): boolean {
  switch (condition.kind) {
    case "active_expedition":
      return state.expedition.active;
    case "all_buildings_quickbar":
      return getQuickbarBuildingIds(state).length >= BUILDING_ORDER.length;
    case "always":
      return true;
    case "building_visited":
      return Boolean(state.buildings[condition.buildingId]?.visited);
    case "blueprints":
      return state.resources.blueprints >= condition.min;
    case "expedition_count":
      return (
        state.expeditionCount >= (condition.min ?? Number.NEGATIVE_INFINITY) &&
        state.expeditionCount <= (condition.max ?? Number.POSITIVE_INFINITY)
      );
    case "prestige_ready":
      return canCompleteMajorExpedition(state);
    case "resource":
      return state.resources[condition.resource] >= condition.min;
    case "route_completions":
      return getCurrentRunRouteCompletionCount(state) >= condition.min;
  }
}

function roundState(state: GameState): GameState {
  const next = cloneState(state);
  for (const key of Object.keys(next.resources) as ResourceId[]) {
    next.resources[key] = Math.round(next.resources[key] * 1000) / 1000;
  }
  return next;
}

function canAfford(
  resources: ResourceBag,
  cost: Partial<Record<ResourceId, number>>
): boolean {
  return Object.entries(cost).every(
    ([resource, amount]) => resources[resource as ResourceId] >= (amount ?? 0)
  );
}

function spendResources(
  resources: ResourceBag,
  cost: Partial<Record<ResourceId, number>>
): void {
  for (const [resource, amount] of Object.entries(cost)) {
    resources[resource as ResourceId] -= amount ?? 0;
  }
}

function canAffordCosts(
  resources: ResourceBag,
  costs: Array<{ resource: ResourceId; amount: number }>
): boolean {
  return costs.every((cost) => resources[cost.resource] >= cost.amount);
}

function spendCosts(
  resources: ResourceBag,
  costs: Array<{ resource: ResourceId; amount: number }>
): void {
  for (const cost of costs) {
    resources[cost.resource] -= cost.amount;
  }
}

function nextSeedForExpedition(state: GameState): number {
  return (
    (state.rngSeed + state.expeditionCount * 2654435761 + state.totalElapsedMs) >>>
    0
  );
}

function upgradeLabel(upgradeId: UpgradeId): string {
  return UPGRADE_DEFS[upgradeId].displayName;
}

function summarizeResourceGains(
  before: ResourceBag,
  after: ResourceBag
): string[] {
  return (Object.keys(after) as ResourceId[])
    .map((resource) => ({
      resource,
      gained: after[resource] - before[resource]
    }))
    .filter((entry) => entry.gained > 0)
    .map((entry) => `${formatShort(entry.gained)} ${RESOURCE_LABELS[entry.resource]}`);
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  if (minutes > 0) {
    return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
  }
  return `${seconds}s`;
}

function formatShort(value: number): string {
  return value >= 100 ? value.toFixed(0) : value.toFixed(1);
}
