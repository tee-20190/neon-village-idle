import {
  MEMORY_PRIMER_ORDER,
  MEMORY_PRIMER_UPGRADES,
  PRESTIGE_REQUIREMENTS,
  PROJECT_ORDER,
  PROJECTS,
  ROUTES
} from "./balance";
import {
  canCompleteVillageProject,
  canStartExpedition,
  getMajorExpeditionReadiness,
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  getRates,
  isRouteUnlocked,
  isVillageProjectCompleted,
  isVillageProjectUnlocked
} from "./core";
import type {
  GameState,
  ResourceId,
  RouteMemoryUpgradeId,
  RouteId,
  RunObjective,
  VillageProjectId
} from "./types";

const RESOURCE_LABELS: Record<ResourceId, string> = {
  biomass: "biomass",
  parts: "parts",
  supplies: "supplies",
  scrap: "scrap",
  routeData: "route data",
  blueprints: "blueprints",
  routeMemory: "route memory"
};

type ObjectiveRule = {
  matches: (state: GameState) => boolean;
  build: (state: GameState) => RunObjective;
};

const INTRO_OBJECTIVES: ObjectiveRule[] = [
  {
    matches: (state) => !state.buildings.greenhouse.visited,
    build: () => ({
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
    })
  },
  {
    matches: (state) => !state.buildings.workshop.visited,
    build: () => ({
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
    })
  },
  {
    matches: (state) => !state.buildings.expedition_gate.visited,
    build: () => ({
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
    })
  }
];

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
      description: "The crew return is the next progress event.",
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

  for (const rule of INTRO_OBJECTIVES) {
    if (rule.matches(state)) return rule.build(state);
  }

  const nextMemoryPrimerUpgradeId = getNextMemoryPrimerUpgradeId(state);
  if (nextMemoryPrimerUpgradeId) {
    const upgrade = MEMORY_PRIMER_UPGRADES[nextMemoryPrimerUpgradeId];
    return {
      id: "spend_route_memory",
      title: `Learn ${upgrade.name}`,
      description:
        `${upgrade.effect} Spend route memory before rebuilding the route chain so the return changes the next run.`,
      status: "active",
      priority: 87,
      actionLabel: `Learn ${upgrade.name}`,
      availableNow: true,
      targetPanel: "prestige",
      targetMemoryPrimerUpgradeId: nextMemoryPrimerUpgradeId,
      progress: {
        current: Math.min(state.resources.routeMemory, upgrade.cost.amount),
        required: upgrade.cost.amount,
        label: "Route memory ready"
      }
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

function getNextMemoryPrimerUpgradeId(
  state: GameState
): RouteMemoryUpgradeId | null {
  if (state.prestige.runs <= 0) return null;

  const purchasedUpgradeIds = new Set(
    state.prestige.memoryPrimer?.purchasedUpgradeIds ?? []
  );

  return (
    MEMORY_PRIMER_ORDER.find((upgradeId) => {
      const upgrade = MEMORY_PRIMER_UPGRADES[upgradeId];
      return (
        !purchasedUpgradeIds.has(upgradeId) &&
        state.resources.routeMemory >= upgrade.cost.amount
      );
    }) ?? null
  );
}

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
      description: "The project is ready; open the board and finish this step.",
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
      missingRequirement: formatMissingCost(
        state,
        missingCost.resource,
        missingCost.amount
      ),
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
        isRouteUnlocked(state, routeId) &&
        routeCanProduceResource(state, routeId, resource)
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

function formatShort(value: number): string {
  if (Number.isInteger(value) || value >= 100) return value.toFixed(0);
  return value.toFixed(1);
}
