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
      parts: 0,
      supplies: 0,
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
    villageProjects: createInitialVillageProjects(),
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

/**
 * Single source of truth for the player's current primary objective.
 *
 * This intentionally stays in the simulation layer. UI surfaces should render
 * this result, not maintain a separate Agenda or next-action planner.
 */
export function getRunObjective(state: GameState): RunObjective {
  const readiness = getMajorExpeditionReadiness(state);
  if (readiness.isReady) {
    const completedPath = getCompletedPrestigePathLabel(state);
    return {
      id: "launch_major_expedition",
      title: "Launch the Major Expedition",
      description:
        `${completedPath} is complete. Open the plan, confirm what resets and persists, then launch for route memory.`,
      status: "active",
      priority: 100,
      actionLabel: "Review departure",
      availableNow: true,
      targetPanel: "prestige",
      progress: getBestPrestigeProgress(state)
    };
  }

  if (state.expedition.active && state.expedition.routeId) {
    const route = ROUTES[state.expedition.routeId];
    return {
      id: "active_expedition",
      title: `Wait for ${route.name}`,
      description:
        "The crew return is the next progress event.",
      status: "active",
      priority: 95,
      actionLabel: "Watch route",
      availableNow: false,
      missingRequirement: "crew return",
      targetPanel: "expedition_gate",
      targetBuildingId: "expedition_gate",
      targetRouteId: state.expedition.routeId,
      progress: {
        current: state.expedition.durationMs - state.expedition.remainingMs,
        required: state.expedition.durationMs,
        label: "Crew return"
      }
    };
  }

  if (!state.buildings.greenhouse.visited) {
    return {
      id: "visit_greenhouse",
      title: "Visit the Glowhouse",
      description:
        "Biomass grows here. Press it into parts, pack supplies, then send the first Market Alley crew.",
      status: "active",
      priority: 90,
      actionLabel: "Open Glowhouse",
      availableNow: true,
      targetPanel: "greenhouse",
      targetBuildingId: "greenhouse"
    };
  }

  if (!state.buildings.workshop.visited) {
    return {
      id: "visit_workshop",
      title: "Visit the Solder Nook",
      description:
        "Turn biomass into parts and parts into supplies. Supplies are the route ticket.",
      status: "active",
      priority: 89,
      actionLabel: "Open Solder Nook",
      availableNow: true,
      targetPanel: "workshop",
      targetBuildingId: "workshop"
    };
  }

  if (!state.buildings.expedition_gate.visited) {
    return {
      id: "visit_expedition_gate",
      title: "Visit the Lantern Gate",
      description:
        "Spend supplies on timed routes. Routes bring back scrap, route data, and blueprints.",
      status: "active",
      priority: 88,
      actionLabel: "Open Lantern Gate",
      availableNow: true,
      targetPanel: "expedition_gate",
      targetBuildingId: "expedition_gate"
    };
  }

  if (state.prestige.currentRunRouteCompletions.market_alley_ruins <= 0) {
    return getRouteRunObjective(
      state,
      "market_alley_ruins",
      87,
      "Send a crew to Market Alley",
      "Dispatch the first crew. Market Alley returns the scrap/data that starts the Project Board loop."
    );
  }

  if (!state.buildings.project_board.visited) {
    return {
      id: "visit_project_board",
      title: "Visit the Project Board",
      description:
        "Build with route finds. Projects improve home, unlock routes, and prepare the first departure.",
      status: "active",
      priority: 86,
      actionLabel: "Open Project Board",
      availableNow: true,
      targetPanel: "project_board",
      targetBuildingId: "project_board"
    };
  }

  const nextProject = getNextProgressionProjectId(state);
  if (nextProject) {
    return getProjectProgressObjective(state, nextProject);
  }

  const routeId = getBestPrestigeRoute(state);
  if (routeId) {
    return getRouteRunObjective(
      state,
      routeId,
      50,
      getPrestigeRouteTitle(state, routeId),
      routeId === "old_arcology_door"
        ? "Old Arcology Door clears are the first-launch path. Finish 6 returns to unlock the Major Expedition."
        : `${ROUTES[routeId].name} is the next route feeding Major Expedition readiness.`,
      routeId === "old_arcology_door"
        ? getOldArcologyReadinessProgress(state)
        : getBestPrestigeProgress(state)
    );
  }

  return getSupplyObjective(state);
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
    ),
    memoryPrimer: cloneMemoryPrimerState(state.prestige.memoryPrimer)
  };
  next.resources.routeMemory = state.resources.routeMemory + gainedMemory;
  next.resources.blueprints = state.resources.blueprints;
  applyMemoryPrimerRunStart(next);
  next.buildings = cloneBuildings(state.buildings);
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

const OBJECTIVE_ROUTE_PRIORITY: RouteId[] = [
  "old_arcology_door",
  "neon_drain_switchyard",
  "canal_relay_rooftops",
  "flooded_server_farm",
  "market_alley_ruins"
];

const RESOURCE_ROUTE_PRIORITY: Partial<Record<ResourceId, RouteId[]>> = {
  scrap: [
    "neon_drain_switchyard",
    "flooded_server_farm",
    "canal_relay_rooftops",
    "market_alley_ruins",
    "old_arcology_door"
  ],
  routeData: [
    "neon_drain_switchyard",
    "canal_relay_rooftops",
    "flooded_server_farm",
    "old_arcology_door",
    "market_alley_ruins"
  ],
  blueprints: [
    "old_arcology_door",
    "neon_drain_switchyard",
    "flooded_server_farm"
  ]
};

function getNextProgressionProjectId(
  state: GameState
): VillageProjectId | null {
  const firstPrestigeProjectOrder =
    state.prestige.runs === 0
      ? PROJECT_ORDER.filter((projectId) => projectId !== "archive-departure-plans")
      : PROJECT_ORDER;

  return (
    firstPrestigeProjectOrder.find(
      (projectId) =>
        isVillageProjectUnlocked(state, projectId) &&
        !isVillageProjectCompleted(state, projectId)
    ) ?? null
  );
}

function getProjectProgressObjective(
  state: GameState,
  projectId: VillageProjectId
): RunObjective {
  const project = PROJECTS[projectId];

  if (canCompleteVillageProject(state, projectId)) {
    return {
      id: "complete_project",
      title: `Build ${project.name}`,
      description:
        "Spend these materials now; this project is the next village change on the departure path.",
      status: "active",
      priority: 80,
      actionLabel: "Build project",
      availableNow: true,
      targetPanel: "project_board",
      targetBuildingId: "project_board",
      targetProjectId: projectId,
      progress: {
        current: project.cost.length,
        required: project.cost.length,
        label: `${project.shortName} ready`
      }
    };
  }

  const missingCost = project.cost.find(
    (cost) => state.resources[cost.resource] < cost.amount
  );

  if (!missingCost) {
    return {
      id: "complete_project",
      title: `Build ${project.name}`,
      description:
        "The project is ready; open the board and finish this step.",
      status: "active",
      priority: 80,
      actionLabel: "Build project",
      availableNow: true,
      targetPanel: "project_board",
      targetBuildingId: "project_board",
      targetProjectId: projectId
    };
  }

  const progress = {
    current: state.resources[missingCost.resource],
    required: missingCost.amount,
    label: `${RESOURCE_LABELS[missingCost.resource]} for ${project.shortName}`
  };

  if (missingCost.resource === "biomass") {
    return {
      id: "grow_project_resource",
      title: `Grow biomass for ${project.shortName}`,
      description: `${project.name} is the next board project. Let the Glowhouse finish the biomass cost.`,
      status: "active",
      priority: 70,
      actionLabel: "View Glowhouse",
      availableNow: false,
      missingRequirement: formatMissingCost(state, missingCost.resource, missingCost.amount),
      targetPanel: "greenhouse",
      targetBuildingId: "greenhouse",
      targetProjectId: projectId,
      progress
    };
  }

  if (missingCost.resource === "parts" && getMaxBiomassToPartsBatches(state) > 0) {
    return {
      id: "craft_parts",
      title: `Press parts for ${project.shortName}`,
      description: `${project.name} needs more parts. Convert biomass at the Solder Nook.`,
      status: "active",
      priority: 70,
      actionLabel: "Press parts",
      availableNow: true,
      targetPanel: "workshop",
      targetBuildingId: "workshop",
      targetProjectId: projectId,
      progress
    };
  }

  if (
    missingCost.resource === "supplies" &&
    getMaxPartsToSuppliesBatches(state) > 0
  ) {
    return {
      id: "craft_supplies",
      title: `Pack supplies for ${project.shortName}`,
      description: `${project.name} needs packed supplies. Convert parts at the Solder Nook.`,
      status: "active",
      priority: 70,
      actionLabel: "Pack supplies",
      availableNow: true,
      targetPanel: "workshop",
      targetBuildingId: "workshop",
      targetProjectId: projectId,
      progress
    };
  }

  const routeId = getBestRouteForResource(state, missingCost.resource);
  if (routeId) {
    return getRouteRunObjective(
      state,
      routeId,
      70,
      `Run ${ROUTES[routeId].name} for ${project.shortName}`,
      `${project.name} needs more ${RESOURCE_LABELS[missingCost.resource]}. This route is the concrete source.`,
      progress
    );
  }

  return getSupplyObjective(state);
}

function getRouteRunObjective(
  state: GameState,
  routeId: RouteId,
  priority: number,
  title: string,
  description: string,
  progress?: RunObjective["progress"]
): RunObjective {
  if (canStartExpedition(state, routeId)) {
    return {
      id:
        routeId === "market_alley_ruins" &&
        state.prestige.currentRunRouteCompletions.market_alley_ruins <= 0
          ? "first_market_run"
          : "dispatch_route",
      title,
      description,
      status: "active",
      priority,
      actionLabel: "Dispatch crew",
      availableNow: true,
      targetPanel: "expedition_gate",
      targetBuildingId: "expedition_gate",
      targetRouteId: routeId,
      progress: progress ?? getRouteSupplyProgress(state, routeId)
    };
  }

  return getSupplyObjective(state, routeId, priority - 1);
}

function getSupplyObjective(
  state: GameState,
  routeId?: RouteId,
  priority = 20
): RunObjective {
  const route = routeId ? ROUTES[routeId] : null;
  const rates = getRates(state);
  const requiredSupplies = route ? route.cost.supplies ?? 0 : 1;
  const suppliesNeeded = Math.ceil(
    Math.max(0, requiredSupplies - state.resources.supplies)
  );
  const partsRequiredForRoute = suppliesNeeded * rates.partsPerSupply;
  const missingParts = Math.max(0, partsRequiredForRoute - state.resources.parts);
  const routeLabel = routeId === "market_alley_ruins" ? "Market Alley" : route?.name;
  const routeSuffix = routeLabel ? ` for ${routeLabel}` : "";

  if (suppliesNeeded > 0 && getMaxPartsToSuppliesBatches(state) > 0) {
    return {
      id: "craft_supplies",
      title: `Pack supplies${routeSuffix}`,
      description: routeId === "market_alley_ruins"
        ? "Convert parts into the first expedition supply."
        : route
        ? `Convert parts into supplies so ${route.name} can leave immediately.`
        : "Turn parts into expedition supplies so the Lantern Gate can keep crews moving.",
      status: "active",
      priority,
      actionLabel: "Pack supplies",
      availableNow: true,
      targetPanel: "workshop",
      targetBuildingId: "workshop",
      targetRouteId: routeId,
      progress: getRouteSupplyProgress(state, routeId)
    };
  }

  if (missingParts > 0 && getMaxBiomassToPartsBatches(state) > 0) {
    return {
      id: "craft_parts",
      title: `Press parts${routeSuffix}`,
      description: routeId === "market_alley_ruins"
        ? "Convert biomass into the parts needed for supplies."
        : route
        ? `Convert biomass into enough parts to pack ${route.name}'s supplies.`
        : "Convert Glowhouse biomass into parts, then pack those parts into supplies.",
      status: "active",
      priority,
      actionLabel: "Press parts",
      availableNow: true,
      targetPanel: "workshop",
      targetBuildingId: "workshop",
      targetRouteId: routeId,
      progress: {
        current: state.resources.parts,
        required: partsRequiredForRoute,
        label: routeLabel ? `Parts for ${routeLabel}` : "Parts for supplies"
      }
    };
  }

  return {
    id: "grow_biomass",
    title: `Grow biomass${routeSuffix}`,
    description: routeId === "market_alley_ruins"
      ? "Let Glowhouse reach enough biomass to press parts."
      : route
      ? `Let the Glowhouse build enough biomass to press parts for ${route.name}.`
      : "Let the Glowhouse build the first resource. Biomass starts the supplies-to-expeditions chain.",
    status: "active",
    priority,
    actionLabel: "View Glowhouse",
    availableNow: false,
    missingRequirement: `${formatShort(
      Math.max(
        0,
        Math.max(rates.biomassPerPart, missingParts * rates.biomassPerPart) -
          state.resources.biomass
      )
    )} more biomass`,
    targetPanel: "greenhouse",
    targetBuildingId: "greenhouse",
    targetRouteId: routeId,
    progress: {
      current: state.resources.biomass,
      required: Math.max(rates.biomassPerPart, missingParts * rates.biomassPerPart),
      label: routeLabel ? `Biomass for ${routeLabel}` : "Biomass for parts"
    }
  };
}

function getRouteSupplyProgress(
  state: GameState,
  routeId?: RouteId
): RunObjective["progress"] {
  if (!routeId) {
    return {
      current: state.resources.supplies,
      required: 1,
      label: "Supplies ready"
    };
  }

  return {
    current: state.resources.supplies,
    required: ROUTES[routeId].cost.supplies ?? 0,
    label: `Supplies for ${
      routeId === "market_alley_ruins" ? "Market Alley" : ROUTES[routeId].name
    }`
  };
}

function formatMissingCost(
  state: GameState,
  resource: ResourceId,
  required: number
): string {
  return `${formatShort(Math.max(0, required - state.resources[resource]))} more ${
    RESOURCE_LABELS[resource]
  }`;
}

function getBestPrestigeRoute(state: GameState): RouteId | null {
  if (
    isRouteUnlocked(state, "old_arcology_door") &&
    state.prestige.currentRunRouteCompletions.old_arcology_door <
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
  ) {
    return "old_arcology_door";
  }

  if (
    isRouteUnlocked(state, "neon_drain_switchyard") &&
    !state.discoveries.includes("neon_drain_switchyard")
  ) {
    return "neon_drain_switchyard";
  }

  return (
    getBestRouteForResource(state, "routeData") ??
    getBestRouteForResource(state, "blueprints") ??
    getBestObjectiveRoute(state)
  );
}

function getPrestigeRouteTitle(state: GameState, routeId: RouteId): string {
  if (
    routeId === "neon_drain_switchyard" &&
    !state.discoveries.includes("neon_drain_switchyard")
  ) {
    return "Run Neon Drain Switchyard";
  }

  if (
    routeId === "old_arcology_door" &&
    state.prestige.currentRunRouteCompletions.old_arcology_door <
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
  ) {
    return "Complete Old Arcology Door";
  }

  return `Run ${ROUTES[routeId].name} for route data`;
}

function getBestPrestigeProgress(state: GameState): RunObjective["progress"] {
  if (state.prestige.runs === 0) {
    return getOldArcologyReadinessProgress(state);
  }

  return [
    {
      current: state.resources.routeData,
      required: PRESTIGE_REQUIREMENTS.routeData,
      label: "Route data readiness"
    },
    {
      current: state.prestige.currentRunBlueprints,
      required: PRESTIGE_REQUIREMENTS.blueprints,
      label: "Blueprint readiness"
    },
    {
      current: state.prestige.currentRunRouteCompletions.old_arcology_door,
      required: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions,
      label: "Old Arcology completions"
    }
  ].sort(
    (left, right) =>
      right.current / Math.max(1, right.required) -
      left.current / Math.max(1, left.required)
  )[0];
}

function getOldArcologyReadinessProgress(
  state: GameState
): RunObjective["progress"] {
  return {
    current: state.prestige.currentRunRouteCompletions.old_arcology_door,
    required: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions,
    label: "Old Arcology returns"
  };
}

function getCompletedPrestigePathLabel(state: GameState): string {
  if (state.prestige.runs === 0) {
    return "Old Arcology Door completion path";
  }

  if (
    state.prestige.currentRunRouteCompletions.old_arcology_door >=
    PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
  ) {
    return "Old Arcology Door completion path";
  }
  if (state.resources.routeData >= PRESTIGE_REQUIREMENTS.routeData) {
    return "Route data path";
  }
  if (state.prestige.currentRunBlueprints >= PRESTIGE_REQUIREMENTS.blueprints) {
    return "Blueprint path";
  }
  return "Major Expedition readiness";
}

function getBestRouteForResource(
  state: GameState,
  resource: ResourceId
): RouteId | null {
  const priority = RESOURCE_ROUTE_PRIORITY[resource] ?? OBJECTIVE_ROUTE_PRIORITY;
  return (
    priority.find(
      (routeId) =>
        isRouteUnlocked(state, routeId) && routeCanProduceResource(state, routeId, resource)
    ) ?? null
  );
}

function routeCanProduceResource(
  state: GameState,
  routeId: RouteId,
  resource: ResourceId
): boolean {
  const route = ROUTES[routeId];
  const firstClearCanReward =
    state.prestige.lifetimeRouteCompletions[routeId] <= 0 &&
    (route.firstClearRewards ?? []).some(
      (reward) => reward.resource === resource && reward.amount > 0
    );

  return (
    (route.guaranteedRewards[resource] ?? 0) > 0 ||
    firstClearCanReward ||
    route.chanceRewards.some(
      (reward) => reward.resource === resource && reward.amount > 0
    )
  );
}

function getBestObjectiveRoute(state: GameState): RouteId | null {
  return (
    OBJECTIVE_ROUTE_PRIORITY.find((routeId) => isRouteUnlocked(state, routeId)) ??
    null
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
