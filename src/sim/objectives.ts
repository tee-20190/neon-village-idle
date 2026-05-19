import {
  MEMORY_PRIMER_ORDER,
  MEMORY_PRIMER_UPGRADES,
  PRESTIGE_REQUIREMENTS,
  PROJECT_ORDER,
  PROJECTS,
  STARTER_ROUTE_IDS,
  ROUTES,
  WATERSHED_COPY,
  WATERSHED_UPGRADES
} from "./balance";
import {
  canStartExpedition,
  getRouteCost,
  isRouteUnlocked
} from "./expeditions";
import {
  canPurchaseWatershedUpgrade,
  canResetWatershedGeneration,
  getMajorExpeditionReadiness,
  getWatershedReadiness,
  getWatershedSealCost
} from "./majorExpedition";
import {
  getNextPurchasableSignalArchiveRecordId,
  getRainlineConditionStatus
} from "./signalArchive";
import {
  canCompleteVillageProject,
  isVillageProjectCompleted,
  isVillageProjectUnlocked
} from "./projects";
import {
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  getRates
} from "./production";
import { getFirstRouteChoiceOptions } from "./worldAscension";
import { formatResourceAmount } from "../ui/format";
import type {
  GameState,
  RainlineConditionId,
  ResourceId,
  RouteMemoryUpgradeId,
  RouteId,
  RunObjective,
  SignalArchiveRecordId,
  VillageProjectId,
  WatershedUpgradeId
} from "./types";

const RESOURCE_LABELS: Record<ResourceId, string> = {
  biomass: "biomass",
  parts: "parts",
  supplies: "supplies",
  scrap: "scrap",
  routeData: "route data",
  blueprints: "blueprints",
  routeMemory: "route memory",
  steam: "steam",
  charge: "charge"
};

export interface ObjectiveRule {
  id: string;
  priority: number;
  predicate: (state: GameState) => boolean;
  build: (state: GameState) => RunObjective;
}

const INTRO_OBJECTIVES: ObjectiveRule[] = [
  {
    id: "visit_greenhouse",
    priority: 90,
    predicate: (state) => state.onboarding.firstActionAt.greenhouse === null,
    build: () => ({
      id: "visit_greenhouse",
      title: "Grow once in the Glowhouse",
      description:
        "Open the Glowhouse, then press the highlighted Grow once button. Biomass starts the parts-to-supplies route chain.",
      status: "active",
      priority: 90,
      actionLabel: "Open Grow",
      availableNow: true,
      targetPanel: "greenhouse",
      targetBuildingId: "greenhouse"
    })
  },
  {
    id: "visit_workshop",
    priority: 89,
    predicate: (state) =>
      state.onboarding.firstActionAt.workshop === null &&
      getMaxBiomassToPartsBatches(state) > 0,
    build: () => ({
      id: "visit_workshop",
      title: "Press parts at the Solder Nook",
      description:
        "Open the Solder Nook, then press the highlighted parts button. Parts become the first expedition supply.",
      status: "active",
      priority: 89,
      actionLabel: "Open Solder Nook",
      availableNow: true,
      targetPanel: "workshop",
      targetBuildingId: "workshop"
    })
  },
  {
    id: "visit_expedition_gate",
    priority: 88,
    predicate: (state) =>
      state.onboarding.firstActionAt.expedition_gate === null &&
      canStartExpedition(state, "market_alley_ruins"),
    build: () => ({
      id: "visit_expedition_gate",
      title: "Dispatch Market Alley",
      description:
        "Open the Lantern Gate, then send the highlighted Market Alley crew. The return starts the Board loop.",
      status: "active",
      priority: 88,
      actionLabel: "Open Lantern Gate",
      availableNow: true,
      targetPanel: "expedition_gate",
      targetBuildingId: "expedition_gate",
      targetRouteId: "market_alley_ruins"
    })
  }
];

const OBJECTIVE_ROUTE_PRIORITY: RouteId[] = [
  "old_arcology_door",
  "neon_drain_switchyard",
  "canal_relay_rooftops",
  "flooded_server_farm",
  "rooftop_scrapline",
  "market_alley_ruins"
];

const RESOURCE_ROUTE_PRIORITY: Partial<Record<ResourceId, RouteId[]>> = {
  scrap: [
    "neon_drain_switchyard",
    "flooded_server_farm",
    "canal_relay_rooftops",
    "rooftop_scrapline",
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
  const rule = OBJECTIVE_RULES.filter((candidate) =>
    candidate.predicate(state)
  ).sort((left, right) => right.priority - left.priority)[0];
  return rule.build(state);
}

const OBJECTIVE_RULES: ObjectiveRule[] = [
  {
    id: "choose_first_route",
    priority: 102,
    predicate: (state) =>
      hasCompletedWatershed(state) &&
      state.world.firstRouteId === null &&
      getFirstRouteChoiceOptions(state).length > 0,
    build: buildFirstRouteChoiceObjective
  },
  {
    id: "complete_watershed",
    priority: 101,
    predicate: canResetWatershedGeneration,
    build: buildWatershedResetObjective
  },
  {
    id: "launch_major_expedition",
    priority: 100,
    predicate: (state) => getMajorExpeditionReadiness(state).isReady,
    build: buildMajorExpeditionObjective
  },
  {
    id: "spend_watershed_mark",
    priority: 98,
    predicate: (state) => getNextWatershedUpgradeId(state) !== null,
    build: buildWatershedMarkObjective
  },
  {
    id: "active_expedition",
    priority: 95,
    predicate: (state) => state.expedition.active && Boolean(state.expedition.routeId),
    build: buildActiveExpeditionObjective
  },
  {
    id: "spend_route_memory",
    priority: 94.75,
    predicate: (state) => getNextMemoryPrimerUpgradeId(state) !== null,
    build: buildMemoryPrimerObjective
  },
  {
    id: "study_signal_archive",
    priority: 94.5,
    predicate: (state) => getNextPurchasableSignalArchiveRecordId(state) !== null,
    build: buildSignalArchiveObjective
  },
  {
    id: "start_rainline_condition",
    priority: 93,
    predicate: (state) => getNextStartableRainlineConditionId(state) !== null,
    build: buildRainlineConditionObjective
  },
  ...INTRO_OBJECTIVES,
  {
    id: "first_market_run",
    priority: 87,
    predicate: (state) =>
      getStarterRouteCompletionCount(state) <= 0,
    build: (state) =>
      getRouteRunObjective(
        state,
        "market_alley_ruins",
        87,
        "Choose a starter dispatch",
        "Pick a starter route. Fast, steady, and richer routes trade time, supplies, and payoff without dead-ending Skylights."
      )
  },
  {
    id: "visit_project_board",
    priority: 86,
    predicate: (state) =>
      state.onboarding.firstActionAt.project_board === null &&
      getNextProgressionProjectId(state) === null &&
      !PROJECT_ORDER.some((projectId) =>
        canCompleteVillageProject(state, projectId)
      ),
    build: () => ({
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
    })
  },
  {
    id: "project_progress",
    priority: 80,
    predicate: (state) => getNextProgressionProjectId(state) !== null,
    build: (state) => {
      const nextProject = getNextProgressionProjectId(state);
      if (!nextProject) return getSupplyObjective(state);
      return getProjectProgressObjective(state, nextProject);
    }
  },
  {
    id: "prestige_route",
    priority: 50,
    predicate: (state) => getBestPrestigeRoute(state) !== null,
    build: (state) => {
      const routeId = getBestPrestigeRoute(state);
      if (!routeId) return getSupplyObjective(state);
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
  },
  {
    id: "supply_fallback",
    priority: 0,
    predicate: () => true,
    build: (state) => getSupplyObjective(state)
  }
];

function buildFirstRouteChoiceObjective(state: GameState): RunObjective {
  const options = getFirstRouteChoiceOptions(state);
  return {
    id: "choose_first_route",
    title: "Pin your first route",
    description:
      "Choose one cleared route for the Rainline Atlas to remember as the first permanent path.",
    status: "active",
    priority: 102,
    actionLabel: "Pick first route",
    availableNow: true,
    targetPanel: "atlas",
    targetRouteId: options[0]?.routeId,
    progress: {
      current: 0,
      required: 1,
      label: "First route pinned"
    }
  };
}

function hasCompletedWatershed(state: GameState): boolean {
  return (
    state.prestige.watershed.generation > 0 ||
    state.prestige.watershed.lifetimeMarks > 0
  );
}

function getStarterRouteCompletionCount(state: GameState): number {
  return STARTER_ROUTE_IDS.reduce(
    (total, routeId) =>
      total + (state.prestige.currentRunRouteCompletions[routeId] ?? 0),
    0
  );
}

function buildMajorExpeditionObjective(state: GameState): RunObjective {
  const readiness = getMajorExpeditionReadiness(state);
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
    progress: readiness.isReady
      ? getBestPrestigeProgress(state)
      : getOldArcologyReadinessProgress(state)
  };
}

function buildWatershedResetObjective(state: GameState): RunObjective {
  const watershedReadiness = getWatershedReadiness(state);
  return {
    id: "complete_watershed",
    title: "Hold the Watershed Ceremony",
    description:
      "This generation has enough Major Expeditions to leave a permanent gate mark.",
    status: "active",
    priority: 95,
    actionLabel: "Open ceremony",
    availableNow: true,
    targetPanel: "prestige",
    progress: watershedReadiness.progress
  };
}

function buildWatershedMarkObjective(state: GameState): RunObjective {
  const upgradeId = getNextWatershedUpgradeId(state) ?? "rows_under_glass";
  const upgrade = WATERSHED_UPGRADES[upgradeId];
  const cost = getWatershedSealCost(state, upgradeId);
  return {
    id: "spend_watershed_mark",
    title: WATERSHED_COPY.markName,
    description: WATERSHED_COPY.markTooltip,
    status: "active",
    priority: 98,
    actionLabel: "Spend Watershed Mark",
    availableNow: true,
    targetPanel: "prestige",
    targetWatershedUpgradeId: upgradeId,
    progress: {
      current: Math.min(state.prestige.watershed.marks, cost),
      required: cost,
      label: upgrade.name
    }
  };
}

function buildActiveExpeditionObjective(state: GameState): RunObjective {
  const routeId = state.expedition.routeId ?? "market_alley_ruins";
  const route = ROUTES[routeId];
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
    targetRouteId: routeId,
    progress: {
      current: state.expedition.durationMs - state.expedition.remainingMs,
      required: state.expedition.durationMs,
      label: "Crew return"
    }
  };
}

function buildMemoryPrimerObjective(state: GameState): RunObjective {
  const nextMemoryPrimerUpgradeId = getNextMemoryPrimerUpgradeId(state);
  const upgradeId = nextMemoryPrimerUpgradeId ?? "remembered_rows";
  const upgrade = MEMORY_PRIMER_UPGRADES[upgradeId];
  return {
    id: "spend_route_memory",
    title: "Spend route memory",
    description:
      "The village remembered useful route habits from the last departure. Open Route Memory before the next run settles into routine.",
    status: "active",
    priority: 94.75,
    actionLabel: "Open Route Memory",
    availableNow: true,
    targetPanel: "prestige",
    targetMemoryPrimerUpgradeId: upgradeId,
    progress: {
      current: Math.min(state.resources.routeMemory, upgrade.cost.amount),
      required: upgrade.cost.amount,
      label: `${upgrade.name} memory`
    }
  };
}

function buildSignalArchiveObjective(state: GameState): RunObjective {
  const recordId =
    getNextPurchasableSignalArchiveRecordId(state) ?? "rainline_markers";
  const recordName = getSignalArchiveRecordName(recordId);
  return {
    id: "study_signal_archive",
    title: `File ${recordName}`,
    description:
      "Signal Archive turns route intel, blueprints, and route memory into permanent planning for later departures.",
    status: "active",
    priority: 94.5,
    actionLabel: "Open Signal Archive",
    availableNow: true,
    targetPanel: "prestige",
    targetSignalArchiveRecordId: recordId
  };
}

function buildRainlineConditionObjective(state: GameState): RunObjective {
  const conditionId =
    getNextStartableRainlineConditionId(state) ?? "switchyard_blackout";
  const condition = getRainlineConditionStatus(state).find(
    (entry) => entry.id === conditionId
  );
  return {
    id: "start_rainline_condition",
    title: `Set ${condition?.name ?? "Rainline Condition"}`,
    description:
      condition?.constraint ??
      "Start a constrained route plan before the first crew leaves this run.",
    status: "active",
    priority: 93,
    actionLabel: "Open Conditions",
    availableNow: true,
    targetPanel: "prestige",
    targetRainlineConditionId: conditionId
  };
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

function getNextWatershedUpgradeId(
  state: GameState
): WatershedUpgradeId | null {
  const priority: WatershedUpgradeId[] = [
    "gate_afterimage",
    "rows_under_glass",
    "dry_salvage_ledger",
    "seed_cache_vellum",
    "dock_return_knot",
    "archive_margin_stamp",
    "rain_tick_bell",
    "lantern_checklist_wick",
    "mudprint_stamp"
  ];
  return (
    priority.find(
      (upgradeId) => canPurchaseWatershedUpgrade(state, upgradeId)
    ) ?? null
  );
}

function getNextStartableRainlineConditionId(
  state: GameState
): RainlineConditionId | null {
  return (
    getRainlineConditionStatus(state).find((condition) => condition.canStart)
      ?.id ?? null
  );
}

function getSignalArchiveRecordName(recordId: SignalArchiveRecordId): string {
  switch (recordId) {
    case "rainline_markers":
      return "Rainline Markers";
    case "dry_map_index":
      return "Dry Map Index";
    case "gate_timing_notes":
      return "Gate Timing Notes";
    case "switchyard_records":
      return "Switchyard Records";
    case "condition_ledger":
      return "Condition Ledger";
    case "ration_schedule":
      return "Ration Schedule";
    case "floodplain_notches":
      return "Floodplain Notches";
    case "backup_beacon_protocol":
      return "Backup Beacon Protocol";
    case "causeway_branch_index":
      return "Causeway Branch Index";
    case "mirror_lane_bracing_notes":
      return "Mirror Lane Bracing Notes";
    case "stormglass_departure_slots":
      return "Stormglass Departure Slots";
    case "aqueduct_signal_rubrics":
      return "Aqueduct Signal Rubrics";
    case "blackout_market_ledgers":
      return "Blackout Market Ledgers";
    case "pumpworks_pressure_map":
      return "Pumpworks Pressure Map";
    case "primer_glyph_rubbing":
      return "Primer Glyph Rubbing";
    case "seal_carving_index":
      return "Seal Carving Index";
    case "glowhouse_seed_rainbook":
      return "Glowhouse Seed Rainbook";
    case "dockhand_return_notches":
      return "Dockhand Return Notches";
    case "archive_margin_stampbook":
      return "Archive Margin Stampbook";
    case "sump_orchard_waterlist":
      return "Sump Orchard Waterlist";
    case "kettle_bridge_brace_notes":
      return "Kettle Bridge Brace Notes";
    case "ticket_hall_stub_index":
      return "Ticket Hall Stub Index";
    case "observatory_rainlog":
      return "Observatory Rainlog";
    case "north_pump_causeway_roll":
      return "North Pump Causeway Roll";
  }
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
    return getProjectRouteRunObjective(
      state,
      routeId,
      projectId,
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

function getProjectRouteRunObjective(
  state: GameState,
  routeId: RouteId,
  projectId: VillageProjectId,
  priority: number,
  title: string,
  description: string,
  progress: RunObjective["progress"]
): RunObjective {
  if (canStartExpedition(state, routeId)) {
    return {
      id: "dispatch_route",
      title,
      description,
      status: "active",
      priority,
      actionLabel: "Dispatch crew",
      availableNow: true,
      targetPanel: "expedition_gate",
      targetBuildingId: "expedition_gate",
      targetRouteId: routeId,
      targetProjectId: projectId,
      progress
    };
  }

  return getProjectRouteSupplyObjective(
    state,
    routeId,
    projectId,
    priority - 1,
    progress
  );
}

function getProjectRouteSupplyObjective(
  state: GameState,
  routeId: RouteId,
  projectId: VillageProjectId,
  priority: number,
  progress: RunObjective["progress"]
): RunObjective {
  const project = PROJECTS[projectId];
  const route = ROUTES[routeId];
  const rates = getRates(state);
  const requiredSupplies = getRouteCost(state, routeId).supplies ?? 0;
  const suppliesNeeded = Math.ceil(
    Math.max(0, requiredSupplies - state.resources.supplies)
  );
  const partsRequiredForRoute = suppliesNeeded * rates.partsPerSupply;
  const missingParts = Math.max(0, partsRequiredForRoute - state.resources.parts);

  if (suppliesNeeded > 0 && getMaxPartsToSuppliesBatches(state) > 0) {
    return {
      id: "craft_supplies",
      title: `Pack supplies for ${project.shortName}`,
      description: `${project.name} is the next board project. Pack supplies so ${route.name} can bring back the missing materials.`,
      status: "active",
      priority,
      actionLabel: "Pack supplies",
      availableNow: true,
      targetPanel: "workshop",
      targetBuildingId: "workshop",
      targetRouteId: routeId,
      targetProjectId: projectId,
      progress
    };
  }

  if (missingParts > 0 && getMaxBiomassToPartsBatches(state) > 0) {
    return {
      id: "craft_parts",
      title: `Press parts for ${project.shortName}`,
      description: `${project.name} is the next board project. Press parts, pack supplies, then run ${route.name} for the missing materials.`,
      status: "active",
      priority,
      actionLabel: "Press parts",
      availableNow: true,
      targetPanel: "workshop",
      targetBuildingId: "workshop",
      targetRouteId: routeId,
      targetProjectId: projectId,
      progress
    };
  }

  return {
    id: "grow_biomass",
    title: `Grow biomass for ${project.shortName}`,
    description: `${project.name} is the next board project. Let the Glowhouse build enough biomass to supply ${route.name}.`,
    status: "active",
    priority,
    actionLabel: "View Glowhouse",
    availableNow: false,
    missingRequirement: `${formatResourceAmount(
      "biomass",
      Math.max(
        0,
        Math.max(rates.biomassPerPart, missingParts * rates.biomassPerPart) -
          state.resources.biomass
      )
    )} more biomass`,
    targetPanel: "greenhouse",
    targetBuildingId: "greenhouse",
    targetRouteId: routeId,
    targetProjectId: projectId,
    progress
  };
}

function getSupplyObjective(
  state: GameState,
  routeId?: RouteId,
  priority = 20
): RunObjective {
  const route = routeId ? ROUTES[routeId] : null;
  const rates = getRates(state);
  const requiredSupplies = routeId
    ? getRouteCost(state, routeId).supplies ?? 0
    : 1;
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
    missingRequirement: `${formatResourceAmount(
      "biomass",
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
    required: getRouteCost(state, routeId).supplies ?? 0,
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
  return `${formatResourceAmount(
    resource,
    Math.max(0, required - state.resources[resource])
  )} more ${RESOURCE_LABELS[resource]}`;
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
