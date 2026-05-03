import {
  BUILDING_ORDER,
  BUILDINGS,
  BASE_BIOMASS_PER_SECOND,
  BASE_BIOMASS_PER_PART,
  BASE_PARTS_PER_SUPPLY,
  BIOMASS_PER_PART_DISCOUNT_PER_LEVEL,
  BLUEPRINT_BONUS_PER_BLUEPRINT,
  ARCHIVE_DEPARTURE_ROUTE_MEMORY_BONUS,
  GREENHOUSE_GROWTH_BONUS_PER_LEVEL,
  INITIAL_NOTIFICATIONS,
  LANTERN_GATE_BEACON_SPEED_BONUS,
  MIRI_PANEL_DIALOGUE,
  MIRI_PRIMARY_DIALOGUE,
  MIN_BIOMASS_PER_PART,
  MEMORY_PRIMER_EFFECTS,
  MEMORY_PRIMER_ORDER,
  MEMORY_PRIMER_UPGRADES,
  PRESTIGE_CONFIG,
  OFFLINE_CAP_MS,
  PATCH_GLOWHOUSE_BIOMASS_MULTIPLIER,
  PRESTIGE_REQUIREMENTS,
  PROJECT_ORDER,
  PROJECTS,
  ROUTE_MEMORY_BONUS_PER_MEMORY,
  ROUTE_ORDER,
  ROUTES,
  SAVE_VERSION,
  UPGRADE_DEFS
} from "./balance";
import { getRunObjective } from "./objectives";
import { randomFromSeed } from "./rng";
import type {
  BuildingId,
  BuildingState,
  GameState,
  MajorExpeditionReadiness,
  MemoryPrimerState,
  RunObjective,
  RouteCompletionState,
  RouteIntelStatus,
  RouteMemoryUpgradeId,
  ResourceBag,
  ResourceId,
  RouteId,
  VillageProjectState,
  VillageProjectId,
  UpgradeId
} from "./types";
import type { MiriDialogueCondition } from "./balance";

export { getRunObjective } from "./objectives";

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

function createInitialResources(): ResourceBag {
  return { ...emptyResources };
}

function createInitialUpgrades(): GameState["upgrades"] {
  return {
    better_grow_lights: 0,
    recycled_tooling: 0,
    drone_packing: 0,
    village_routing_terminal: 0
  };
}

function createInitialExpeditionState(): GameState["expedition"] {
  return {
    active: false,
    routeId: null,
    startedAtMs: 0,
    remainingMs: 0,
    durationMs: 0,
    expectedCompletionAtMs: 0,
    cost: {},
    seed: 0
  };
}

export function createInitialGameState(now = Date.now()): GameState {
  return {
    version: SAVE_VERSION,
    createdAt: now,
    totalElapsedMs: 0,
    rngSeed: 424242,
    expeditionCount: 0,
    resources: createInitialResources(),
    upgrades: createInitialUpgrades(),
    buildings: createInitialBuildingStates(),
    discoveries: ["market_alley_ruins"],
    villageProjects: createInitialVillageProjects(),
    expedition: createInitialExpeditionState(),
    prestige: {
      runs: 0,
      currentRunBlueprints: 0,
      currentRunRouteCompletions: createEmptyRouteCompletions(),
      lifetimeRouteCompletions: createEmptyRouteCompletions(),
      memoryPrimer: createInitialMemoryPrimerState()
    },
    notifications: INITIAL_NOTIFICATIONS
  };
}

export function getRates(state: GameState) {
  const memoryPrimerSpeedBonus = hasMemoryPrimerUpgrade(state, "lantern_recall")
    ? MEMORY_PRIMER_EFFECTS.lanternRecallSpeedBonus
    : 0;
  const rememberedRowsBiomassMultiplier = hasMemoryPrimerUpgrade(
    state,
    "remembered_rows"
  )
    ? MEMORY_PRIMER_EFFECTS.rememberedRowsBiomassMultiplier
    : 1;
  const memoryMultiplier =
    1 +
    state.resources.routeMemory * ROUTE_MEMORY_BONUS_PER_MEMORY +
    state.resources.blueprints * BLUEPRINT_BONUS_PER_BLUEPRINT;
  const glowhouseProjectMultiplier = isVillageProjectCompleted(
    state,
    "patch-glowhouse-skylights"
  )
    ? PATCH_GLOWHOUSE_BIOMASS_MULTIPLIER
    : 1;
  const beaconSpeedBonus = isVillageProjectCompleted(
    state,
    "rig-lantern-gate-beacon"
  )
    ? LANTERN_GATE_BEACON_SPEED_BONUS
    : 0;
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
    biomassPerSecond:
      greenhouseBiomassPerSecond *
      memoryMultiplier *
      glowhouseProjectMultiplier *
      rememberedRowsBiomassMultiplier,
    biomassPerPart,
    partsPerSupply: BASE_PARTS_PER_SUPPLY,
    expeditionMultiplier: droneMultiplier * memoryMultiplier,
    expeditionSpeedMultiplier:
      1 +
      state.upgrades.village_routing_terminal * 0.12 +
      beaconSpeedBonus +
      memoryPrimerSpeedBonus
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

export function canBuyUpgrade(state: GameState, upgradeId: UpgradeId): boolean {
  return canAffordCosts(state.resources, getUpgradeCost(state, upgradeId));
}

export function getAvailableVillageProjectIds(
  state: GameState
): VillageProjectId[] {
  return PROJECT_ORDER.filter((projectId) =>
    isVillageProjectUnlocked(state, projectId)
  );
}

export function isVillageProjectUnlocked(
  state: GameState,
  projectId: VillageProjectId
): boolean {
  const unlock = PROJECTS[projectId].unlock;
  if (!unlock) return true;

  const hasProject =
    unlock.project && isVillageProjectCompleted(state, unlock.project);
  const hasRouteCompletions =
    unlock.routeId &&
    (state.prestige.currentRunRouteCompletions[unlock.routeId] ?? 0) >=
      (unlock.routeCompletions ?? 1);

  return Boolean(hasProject || hasRouteCompletions);
}

export function getVillageProjectLockReason(
  state: GameState,
  projectId: VillageProjectId
): string | null {
  if (isVillageProjectUnlocked(state, projectId)) return null;
  return PROJECTS[projectId].unlock?.description ?? "Project locked.";
}

export function canCompleteVillageProject(
  state: GameState,
  projectId: VillageProjectId
): boolean {
  return (
    isVillageProjectUnlocked(state, projectId) &&
    !isVillageProjectCompleted(state, projectId) &&
    canAffordCosts(state.resources, PROJECTS[projectId].cost)
  );
}

export function completeVillageProject(
  state: GameState,
  projectId: VillageProjectId
): GameState {
  if (!canCompleteVillageProject(state, projectId)) return state;

  const next = cloneState(state);
  const project = PROJECTS[projectId];
  spendCosts(next.resources, project.cost);
  next.villageProjects = completeVillageProjectState(
    next.villageProjects,
    projectId
  );
  next.notifications = [
    `${project.name} completed on the Rainline Commons Project Board.`,
    ...(project.unlocksRoute ? [`New route plotted: ${ROUTES[project.unlocksRoute].name}.`] : []),
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function getMemoryPrimerUpgradeStatus(state: GameState) {
  return MEMORY_PRIMER_ORDER.map((upgradeId) => {
    const upgrade = MEMORY_PRIMER_UPGRADES[upgradeId];
    const purchased = hasMemoryPrimerUpgrade(state, upgradeId);
    const canPurchase = canPurchaseMemoryPrimerUpgrade(state, upgradeId);
    return {
      ...upgrade,
      purchased,
      canPurchase,
      lockReason: purchased ? null : getMemoryPrimerLockReason(state, upgradeId)
    };
  });
}

export function canPurchaseMemoryPrimerUpgrade(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): boolean {
  const upgrade = MEMORY_PRIMER_UPGRADES[upgradeId];
  return (
    state.prestige.runs > 0 &&
    !hasMemoryPrimerUpgrade(state, upgradeId) &&
    state.resources.routeMemory >= upgrade.cost.amount
  );
}

export function purchaseMemoryPrimerUpgrade(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): GameState {
  if (!canPurchaseMemoryPrimerUpgrade(state, upgradeId)) return state;

  const upgrade = MEMORY_PRIMER_UPGRADES[upgradeId];
  const next = cloneState(state);
  spendCosts(next.resources, [upgrade.cost]);
  next.prestige.memoryPrimer = completeMemoryPrimerUpgrade(
    next.prestige.memoryPrimer,
    upgradeId
  );
  applyMemoryPrimerRunStart(next);
  next.notifications = [
    `Route memory learned: ${upgrade.name}. ${upgrade.effect}`,
    "Route memory is permanent, spendable, and now changes the next run.",
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function hasMemoryPrimerUpgrade(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): boolean {
  return (
    state.prestige.memoryPrimer?.purchasedUpgradeIds.includes(upgradeId) ??
    false
  );
}

export function getMaxBiomassToPartsBatches(state: GameState): number {
  return Math.max(
    0,
    Math.floor(state.resources.biomass / getRates(state).biomassPerPart)
  );
}

export function getMaxPartsToSuppliesBatches(state: GameState): number {
  return Math.max(
    0,
    Math.floor(state.resources.parts / getRates(state).partsPerSupply)
  );
}

export function canStartExpedition(
  state: GameState,
  routeId: RouteId
): boolean {
  const route = ROUTES[routeId];
  return (
    !state.expedition.active &&
    isRouteUnlocked(state, routeId) &&
    canAfford(state.resources, route.cost)
  );
}

export function getRouteDurationMs(state: GameState, routeId: RouteId): number {
  return Math.ceil(
    ROUTES[routeId].durationMs / getRates(state).expeditionSpeedMultiplier
  );
}

export function getRouteGuaranteedRewardPreview(
  state: GameState,
  routeId: RouteId
): Partial<Record<ResourceId, number>> {
  const multiplier = getRates(state).expeditionMultiplier;
  return Object.fromEntries(
    Object.entries(ROUTES[routeId].guaranteedRewards).map(
      ([resource, amount]) => [resource, (amount ?? 0) * multiplier]
    )
  ) as Partial<Record<ResourceId, number>>;
}

export function getRouteChanceRewardPreview(
  state: GameState,
  routeId: RouteId
) {
  const multiplier = getRates(state).expeditionMultiplier;
  return ROUTES[routeId].chanceRewards.map((reward) => ({
    ...reward,
    amount: reward.amount * multiplier
  }));
}

export function getRouteIntelStatus(
  state: GameState,
  routeId: RouteId
): RouteIntelStatus {
  const route = ROUTES[routeId];
  const unlocked = state.prestige.lifetimeRouteCompletions[routeId] > 0;
  return {
    routeId,
    routeName: route.name,
    unlocked,
    intel: route.firstClearIntel,
    lockReason: `Recover first-clear intel from ${route.name}.`
  };
}

export function getRouteIntelStatuses(state: GameState): RouteIntelStatus[] {
  return ROUTE_ORDER.map((routeId) => getRouteIntelStatus(state, routeId));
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
  if (!canBuyUpgrade(state, upgradeId)) return state;

  const next = cloneState(state);
  const cost = getUpgradeCost(next, upgradeId);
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
    Math.min(Math.floor(batches), getMaxBiomassToPartsBatches(state))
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
    Math.min(Math.floor(batches), getMaxPartsToSuppliesBatches(state))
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
  const hasProject =
    unlock.project && isVillageProjectCompleted(state, unlock.project);
  return Boolean(hasResource || hasDiscovery || hasProject);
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
  if (!canStartExpedition(state, routeId)) return state;

  const next = cloneState(state);
  spendResources(next.resources, route.cost);
  const seed = nextSeedForExpedition(next);
  const durationMs = getRouteDurationMs(next, routeId);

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

export function getMajorExpeditionReadiness(
  state: GameState
): MajorExpeditionReadiness {
  const firstMajorExpedition = state.prestige.runs === 0;
  const routeDataThresholdMet =
    state.resources.routeData >= PRESTIGE_REQUIREMENTS.routeData;
  const blueprintsThresholdMet =
    state.prestige.currentRunBlueprints >= PRESTIGE_REQUIREMENTS.blueprints;
  const oldArcologyDoorComplete =
    state.prestige.currentRunRouteCompletions.old_arcology_door >=
    PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions;
  const routeDataComplete = !firstMajorExpedition && routeDataThresholdMet;
  const blueprintsComplete = !firstMajorExpedition && blueprintsThresholdMet;
  const archiveDeparturePlansComplete = isVillageProjectCompleted(
    state,
    "archive-departure-plans"
  );
  const isReady =
    routeDataComplete || blueprintsComplete || oldArcologyDoorComplete;

  return {
    isReady,
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: isReady ? calculateRouteMemoryReward(state) : 0
      }
    ],
    checklist: [
      {
      id: "routeData",
      label: firstMajorExpedition
        ? "Later-run path: Route Data collected"
        : "Route Data collected",
      current: state.resources.routeData,
      required: PRESTIGE_REQUIREMENTS.routeData,
      complete: routeDataComplete
      },
      {
      id: "blueprints",
      label: firstMajorExpedition
        ? "Later-run path: blueprints recovered"
        : "Blueprints recovered this run",
      current: state.prestige.currentRunBlueprints,
      required: PRESTIGE_REQUIREMENTS.blueprints,
      complete: blueprintsComplete
      },
      {
      id: "oldArcologyDoorCompletions",
      label: firstMajorExpedition
        ? "First launch path: Old Arcology Door completions"
        : "Old Arcology Door completions",
      current: state.prestige.currentRunRouteCompletions.old_arcology_door,
      required: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions,
      complete: oldArcologyDoorComplete
      },
      {
        id: "archiveDeparturePlans",
        label: "Optional prep: Archive Departure Plans completed",
        current: archiveDeparturePlansComplete,
        required: true,
        complete: archiveDeparturePlansComplete
      }
    ]
  };
}

export function getPrestigePreview(state: GameState) {
  const readiness = getMajorExpeditionReadiness(state);
  const routeMemoryReward =
    readiness.rewardPreview.find((reward) => reward.resource === "routeMemory")
      ?.amount ?? 0;
  return {
    canPrestige: readiness.isReady,
    routeMemoryGained: routeMemoryReward,
    rewardPreview: readiness.rewardPreview,
    requirements: PRESTIGE_REQUIREMENTS,
    checklist: readiness.checklist
  };
}

export interface RunObjectiveActionOptions {
  allowMajorExpedition?: boolean;
}

export function applyRunObjectiveAction(
  state: GameState,
  objective: RunObjective = getRunObjective(state),
  options: RunObjectiveActionOptions = {}
): GameState {
  if (objective.availableNow === false) return state;

  if (objective.id.startsWith("visit_") && objective.targetBuildingId) {
    return markBuildingVisited(state, objective.targetBuildingId);
  }

  if (objective.id === "launch_major_expedition") {
    return options.allowMajorExpedition ? completeMajorExpedition(state) : state;
  }

  if (
    objective.id === "spend_route_memory" &&
    objective.targetMemoryPrimerUpgradeId
  ) {
    return purchaseMemoryPrimerUpgrade(
      state,
      objective.targetMemoryPrimerUpgradeId
    );
  }

  if (objective.id === "complete_project" && objective.targetProjectId) {
    return completeVillageProject(state, objective.targetProjectId);
  }

  if (
    (objective.id === "first_market_run" || objective.id === "dispatch_route") &&
    objective.targetRouteId
  ) {
    return startExpedition(state, objective.targetRouteId);
  }

  if (objective.id === "craft_parts") {
    const batches = getUsefulPartsBatchCount(state, objective);
    return batches > 0 ? convertBiomassToParts(state, batches) : state;
  }

  if (objective.id === "craft_supplies") {
    const batches = getUsefulSupplyBatchCount(state, objective);
    return batches > 0 ? convertPartsToSupplies(state, batches) : state;
  }

  return state;
}

export function canCompleteMajorExpedition(state: GameState): boolean {
  if (state.prestige.runs === 0) {
    return (
      state.prestige.currentRunRouteCompletions.old_arcology_door >=
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
    );
  }

  return (
    state.resources.routeData >= PRESTIGE_REQUIREMENTS.routeData ||
    state.prestige.currentRunBlueprints >= PRESTIGE_REQUIREMENTS.blueprints ||
    state.prestige.currentRunRouteCompletions.old_arcology_door >=
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
  );
}

function getUsefulPartsBatchCount(
  state: GameState,
  objective: RunObjective
): number {
  const maxBatches = getMaxBiomassToPartsBatches(state);
  if (maxBatches <= 0) return 0;

  if (objective.targetRouteId) {
    const routeSuppliesNeeded = getRouteSuppliesNeeded(
      state,
      objective.targetRouteId
    );
    const partsNeeded = Math.ceil(
      Math.max(
        0,
        routeSuppliesNeeded * getRates(state).partsPerSupply -
          state.resources.parts
      )
    );
    return Math.min(partsNeeded, maxBatches);
  }

  const progressNeeded = getObjectiveProgressNeeded(objective);
  return Math.min(progressNeeded ?? maxBatches, maxBatches);
}

function getUsefulSupplyBatchCount(
  state: GameState,
  objective: RunObjective
): number {
  const maxBatches = getMaxPartsToSuppliesBatches(state);
  if (maxBatches <= 0) return 0;

  if (objective.targetRouteId) {
    return Math.min(
      getRouteSuppliesNeeded(state, objective.targetRouteId),
      maxBatches
    );
  }

  const progressNeeded = getObjectiveProgressNeeded(objective);
  return Math.min(progressNeeded ?? maxBatches, maxBatches);
}

function getRouteSuppliesNeeded(state: GameState, routeId: RouteId): number {
  return Math.ceil(
    Math.max(0, (ROUTES[routeId].cost.supplies ?? 0) - state.resources.supplies)
  );
}

function getObjectiveProgressNeeded(objective: RunObjective): number | null {
  if (!objective.progress) return null;
  return Math.ceil(
    Math.max(0, objective.progress.required - objective.progress.current)
  );
}

export function calculateRouteMemoryReward(state: GameState): number {
  const reward = PRESTIGE_CONFIG.reward;
  const currentRunCompletions = getCurrentRunRouteCompletionCount(state);
  const arcologyDoorCompletions =
    state.prestige.currentRunRouteCompletions.old_arcology_door;
  const archiveBonus = isVillageProjectCompleted(
    state,
    "archive-departure-plans"
  )
    ? ARCHIVE_DEPARTURE_ROUTE_MEMORY_BONUS
    : 0;

  return (
    reward.baseRouteMemory +
    Math.floor(state.resources.routeData / reward.routeDataPerMemory) +
    Math.floor(state.prestige.currentRunBlueprints * reward.blueprintValue) +
    Math.floor(currentRunCompletions / reward.routeCompletionsPerMemory) +
    Math.floor(
      arcologyDoorCompletions / reward.oldArcologyDoorCompletionsPerMemory
    ) +
    archiveBonus
  );
}

export function completeMajorExpedition(state: GameState): GameState {
  if (!canCompleteMajorExpedition(state)) {
    return state;
  }

  const gainedMemory = calculateRouteMemoryReward(state);
  const isFirstMajorExpedition = state.prestige.runs === 0;
  const next = cloneState(state);
  next.resources = {
    ...createInitialResources(),
    routeMemory: state.resources.routeMemory + gainedMemory,
    blueprints: state.resources.blueprints
  };
  next.upgrades = createInitialUpgrades();
  next.discoveries = ["market_alley_ruins"];
  next.villageProjects = createInitialVillageProjects();
  next.expedition = createInitialExpeditionState();
  next.prestige = {
    ...state.prestige,
    runs: state.prestige.runs + 1,
    currentRunBlueprints: 0,
    currentRunRouteCompletions: createEmptyRouteCompletions(),
    lifetimeRouteCompletions: cloneRouteCompletions(
      state.prestige.lifetimeRouteCompletions
    ),
    memoryPrimer: cloneMemoryPrimerState(state.prestige.memoryPrimer)
  };
  applyMemoryPrimerRunStart(next);
  next.notifications = [
    ...(isFirstMajorExpedition
      ? [
          `First Major Expedition returned with ${gainedMemory} route memory.`,
          firstMajorExpeditionSummary(state),
          firstMajorExpeditionReturnMarkerText(gainedMemory)
        ]
      : [
          `Major expedition returned with ${gainedMemory} route memory.`,
          "Rainline Commons folds the new route memory into the gate map."
        ]),
    "Blueprints stayed pinned under waterproof magnets while local projects, route data, and normal upgrades reset.",
    ...state.notifications
  ].slice(0, 8);
  return roundState(next);
}

function firstMajorExpeditionSummary(state: GameState): string {
  const completedRouteNames = ROUTE_ORDER.filter(
    (routeId) => state.prestige.currentRunRouteCompletions[routeId] > 0
  ).map((routeId) => ROUTES[routeId].name);
  const routeList =
    completedRouteNames.length > 0
      ? completedRouteNames.join(", ")
      : "the routes that got you here";

  return `First return summary: ${formatShort(
    getCurrentRunRouteCompletionCount(state)
  )} route clears, ${formatShort(
    state.prestige.currentRunBlueprints
  )} blueprints, and ${formatShort(
    state.resources.routeData
  )} route data turned into a remembered path through ${routeList}.`;
}

function firstMajorExpeditionReturnMarkerText(gainedMemory: number): string {
  return `A rainline marker now burns beside the Lantern Gate with ${formatShort(
    gainedMemory
  )} route memory etched into it. The next run starts familiar, not empty.`;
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
  const routeNotes: string[] = [];
  const firstClearNotes: string[] = [];
  let chanceSeed = expeditionSeed;
  const previousCompletionCount =
    state.prestige.lifetimeRouteCompletions[routeId] ?? 0;
  const firstClear = previousCompletionCount <= 0;

  const addReward = (resource: ResourceId, amount: number) => {
    next.resources[resource] += amount;
    if (resource === "blueprints") {
      next.prestige.currentRunBlueprints += amount;
    }
  };

  for (const [resource, amount] of Object.entries(route.guaranteedRewards)) {
    addReward(resource as ResourceId, (amount ?? 0) * multiplier);
  }

  for (const reward of route.chanceRewards) {
    const roll = randomFromSeed(chanceSeed);
    chanceSeed = roll.seed;
    if (roll.value <= reward.chance) {
      addReward(reward.resource, reward.amount * multiplier);
      if (reward.notification) {
        routeNotes.push(reward.notification);
      }
    }
  }

  const normalRewardSummary = summarizeResourceGains(
    state.resources,
    next.resources
  );

  if (firstClear && route.firstClearRewards) {
    const beforeFirstClearRewards = { ...next.resources };
    for (const reward of route.firstClearRewards) {
      addReward(reward.resource, reward.amount);
      if (reward.notification) {
        firstClearNotes.push(reward.notification);
      }
    }
    const firstClearSummary = summarizeResourceGains(
      beforeFirstClearRewards,
      next.resources
    );
    if (firstClearSummary.length > 0) {
      firstClearNotes.unshift(
        `First clear of ${route.name}: ${formatGainSummary(firstClearSummary)}.`
      );
    }
  }
  if (firstClear && route.firstClearIntel) {
    firstClearNotes.push(`Recovered intel: ${route.firstClearIntel}`);
  }

  if (!next.discoveries.includes(routeId)) {
    next.discoveries.push(routeId);
    routeNotes.push(`${route.name} added to the village route board.`);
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
  const returnSummary =
    normalRewardSummary.length > 0
      ? formatGainSummary(normalRewardSummary)
      : "no recoverable supplies";
  next.notifications = [
    `Crew returned from ${route.name}: ${returnSummary}. Miri stamps the map before anyone can call it luck.`,
    ...(firstClear ? [route.returnFlavor] : []),
    ...firstClearNotes,
    ...routeNotes,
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
    villageProjects: cloneVillageProjects(state.villageProjects),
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
      ),
      memoryPrimer: cloneMemoryPrimerState(state.prestige.memoryPrimer)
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

export function createInitialVillageProjects(): VillageProjectState {
  return {
    completedProjectIds: []
  };
}

export function createInitialMemoryPrimerState(): MemoryPrimerState {
  return {
    purchasedUpgradeIds: []
  };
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

function cloneVillageProjects(
  projects: Partial<VillageProjectState>
): VillageProjectState {
  return {
    completedProjectIds: [...(projects.completedProjectIds ?? [])]
  };
}

function cloneMemoryPrimerState(
  memoryPrimer: Partial<MemoryPrimerState> | undefined
): MemoryPrimerState {
  const purchasedUpgradeIds = new Set<RouteMemoryUpgradeId>();
  for (const upgradeId of memoryPrimer?.purchasedUpgradeIds ?? []) {
    if (MEMORY_PRIMER_ORDER.includes(upgradeId)) {
      purchasedUpgradeIds.add(upgradeId);
    }
  }

  return {
    purchasedUpgradeIds: MEMORY_PRIMER_ORDER.filter((upgradeId) =>
      purchasedUpgradeIds.has(upgradeId)
    )
  };
}

function completeMemoryPrimerUpgrade(
  memoryPrimer: MemoryPrimerState,
  upgradeId: RouteMemoryUpgradeId
): MemoryPrimerState {
  return cloneMemoryPrimerState({
    purchasedUpgradeIds: [...memoryPrimer.purchasedUpgradeIds, upgradeId]
  });
}

function completeVillageProjectState(
  projects: VillageProjectState,
  projectId: VillageProjectId
): VillageProjectState {
  const completedProjectIds = new Set(projects.completedProjectIds);
  completedProjectIds.add(projectId);
  return {
    completedProjectIds: PROJECT_ORDER.filter((id) => completedProjectIds.has(id))
  };
}

export function isVillageProjectCompleted(
  state: GameState,
  projectId: VillageProjectId
): boolean {
  return state.villageProjects.completedProjectIds.includes(projectId);
}

export function createEmptyRouteCompletions(): RouteCompletionState {
  return Object.fromEntries(ROUTE_ORDER.map((routeId) => [routeId, 0])) as
    RouteCompletionState;
}

function getMemoryPrimerLockReason(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): string | null {
  if (state.prestige.runs <= 0) {
    return "Return from the first Major Expedition before spending route memory.";
  }
  const cost = MEMORY_PRIMER_UPGRADES[upgradeId].cost.amount;
  if (state.resources.routeMemory < cost) {
    return `Need ${formatShort(cost)} route memory.`;
  }
  return null;
}

function applyMemoryPrimerRunStart(state: GameState): void {
  if (hasMemoryPrimerUpgrade(state, "salvage_habits")) {
    state.resources.scrap = Math.max(
      state.resources.scrap,
      MEMORY_PRIMER_EFFECTS.salvageHabitsScrap
    );
  }
}

function cloneRouteCompletions(
  completions: Partial<Record<RouteId, number>>
): RouteCompletionState {
  const empty = createEmptyRouteCompletions();
  return Object.fromEntries(
    ROUTE_ORDER.map((routeId) => [
      routeId,
      completions[routeId] ?? empty[routeId]
    ])
  ) as RouteCompletionState;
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
    case "all":
      return condition.conditions.every((nestedCondition) =>
        isMiriDialogueConditionMet(state, nestedCondition)
      );
    case "building_visited":
      return Boolean(state.buildings[condition.buildingId]?.visited);
    case "blueprints":
      return state.resources.blueprints >= condition.min;
    case "expedition_count":
      return (
        state.expeditionCount >= (condition.min ?? Number.NEGATIVE_INFINITY) &&
        state.expeditionCount <= (condition.max ?? Number.POSITIVE_INFINITY)
      );
    case "prestige_nearly_ready":
      return isMajorExpeditionNearlyReady(state);
    case "prestige_ready":
      return canCompleteMajorExpedition(state);
    case "prestige_runs":
      return (
        state.prestige.runs >= (condition.min ?? Number.NEGATIVE_INFINITY) &&
        state.prestige.runs <= (condition.max ?? Number.POSITIVE_INFINITY)
      );
    case "project_affordable":
      return canCompleteVillageProject(state, condition.projectId);
    case "project_available":
      return (
        isVillageProjectUnlocked(state, condition.projectId) &&
        !isVillageProjectCompleted(state, condition.projectId)
      );
    case "project_completed":
      return isVillageProjectCompleted(state, condition.projectId);
    case "project_count":
      return (
        state.villageProjects.completedProjectIds.length >=
          (condition.min ?? Number.NEGATIVE_INFINITY) &&
        state.villageProjects.completedProjectIds.length <=
          (condition.max ?? Number.POSITIVE_INFINITY)
      );
    case "resource":
      return state.resources[condition.resource] >= condition.min;
    case "route_completed":
      return (
        state.prestige.currentRunRouteCompletions[condition.routeId] >=
        condition.min
      );
    case "route_completions":
      return getCurrentRunRouteCompletionCount(state) >= condition.min;
  }
}

function isMajorExpeditionNearlyReady(state: GameState): boolean {
  if (state.prestige.runs === 0) {
    return (
      !canCompleteMajorExpedition(state) &&
      state.prestige.currentRunRouteCompletions.old_arcology_door >=
        PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions - 1
    );
  }

  return (
    !canCompleteMajorExpedition(state) &&
    (state.resources.routeData >= PRESTIGE_REQUIREMENTS.routeData * 0.8 ||
      state.prestige.currentRunBlueprints >= PRESTIGE_REQUIREMENTS.blueprints - 1 ||
      state.prestige.currentRunRouteCompletions.old_arcology_door >=
        PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions - 1)
  );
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

function formatGainSummary(gains: string[]): string {
  return gains.map((gain) => `+${gain}`).join(", ");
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
  if (Number.isInteger(value) || value >= 100) return value.toFixed(0);
  return value.toFixed(1);
}
