import {
  advanceGame,
  applyRunObjectiveAction,
  buyUpgrade,
  canBuyUpgrade,
  completeMajorExpedition,
  createEmptyRouteCompletions,
  createInitialGameState,
  getPrestigePreview,
  getRates,
  getRunObjective,
  getUpgradeCost,
  purchaseMemoryPrimerUpgrade
} from "./core";
import {
  MEMORY_PRIMER_ORDER,
  PRESTIGE_REQUIREMENTS,
  ROUTE_ORDER,
  ROUTES,
  UPGRADE_DEFS
} from "./balance";
import type {
  GameState,
  ResourceBag,
  RouteMemoryUpgradeId,
  RouteId,
  RunObjective,
  UpgradeId
} from "./types";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const STEP_MS = 10 * 1000;
const FIRST_PRESTIGE_MIN_MS = HOUR;
const FIRST_PRESTIGE_MAX_MS = 2 * HOUR;
const FIRST_PRESTIGE_DESIGN_MIN_MS = 75 * MINUTE;
const FIRST_PRESTIGE_DESIGN_MAX_MS = 105 * MINUTE;
const POST_PRESTIGE_RECOVERY_HORIZON_MS = 45 * MINUTE;

const FORCE_UPGRADE_ORDER: UpgradeId[] = [
  "better_grow_lights",
  "recycled_tooling",
  "drone_packing",
  "village_routing_terminal"
];

const ROUTE_PRIORITY: RouteId[] = [
  "old_arcology_door",
  "neon_drain_switchyard",
  "canal_relay_rooftops",
  "flooded_server_farm",
  "market_alley_ruins"
];

export const DEFAULT_BALANCE_SIM_TARGETS = [
  { label: "5 minutes", elapsedMs: 5 * MINUTE },
  { label: "30 minutes", elapsedMs: 30 * MINUTE },
  { label: "2 hours", elapsedMs: 2 * HOUR },
  { label: "8 hours", elapsedMs: 8 * HOUR },
  { label: "24 hours", elapsedMs: 24 * HOUR }
];

export const BALANCE_SIM_STRATEGY = [
  "Advance the real simulation core in event-aware 10 second steps.",
  "Read getRunObjective from the sim core and execute only that objective's concrete action.",
  "Visit required buildings, complete the targeted board project, dispatch the targeted route, or craft the supplies that route needs.",
  "When the objective is to grow biomass or wait for a crew, advance time without inventing side goals.",
  "Launch the first Major Expedition as soon as getRunObjective points to it."
];

export interface BalanceSimulationResult {
  snapshots: BalanceSnapshot[];
  upgradesPurchased: UpgradePurchase[];
  expeditionCompletions: Record<RouteId, number>;
  firstRunExpeditionCompletions: Record<RouteId, number>;
  expeditionTimeline: ExpeditionEvent[];
  objectiveTimeline: ObjectiveEvent[];
  bottlenecks: string[];
  idleNoExpeditionMs: number;
  timeToFirstPrestigeEligibilityMs: number | null;
  prestigeSearchedUntilMs: number;
  finalReadinessPath: ReadinessPathReport | null;
  finalState: GameState;
  milestones: BalanceMilestones;
  postPrestigeRecovery: PostPrestigeRecoveryComparison;
}

export interface BalanceSnapshot {
  label: string;
  elapsedMs: number;
  resources: ResourceBag;
  activeRoute: RouteId | null;
  activeRemainingMs: number;
}

export interface UpgradePurchase {
  elapsedMs: number;
  upgradeId: UpgradeId;
  level: number;
  cost: string;
}

export interface ExpeditionEvent {
  elapsedMs: number;
  routeId: RouteId;
}

export interface ObjectiveEvent {
  elapsedMs: number;
  id: string;
  title: string;
  targetRouteId: RouteId | null;
  targetProjectId: string | null;
  progressLabel: string | null;
}

export interface BalanceMilestones {
  firstPartsMs: number | null;
  firstSuppliesMs: number | null;
  firstExpeditionStartedMs: number | null;
  firstExpeditionCompletedMs: number | null;
  projectBoardVisitedMs: number | null;
  firstProjectCompletedMs: number | null;
  patchGlowhouseSkylightsCompletedMs: number | null;
  rigLanternGateBeaconCompletedMs: number | null;
  mapTheSwitchyardCompletedMs: number | null;
  neonDrainSwitchyardUnlockedMs: number | null;
  neonDrainSwitchyardFirstCompletedMs: number | null;
  firstBlueprintRecoveredMs: number | null;
  oldArcologyDoorFirstCompletedMs: number | null;
  majorExpeditionReadinessMs: number | null;
  majorExpeditionLaunchedMs: number | null;
}

export interface PostPrestigeRecoveryComparison {
  horizonMs: number;
  purchasedUpgradeIds: RouteMemoryUpgradeId[];
  baselineFirstExpeditionCompletedMs: number | null;
  primerFirstExpeditionCompletedMs: number | null;
  improvementMs: number | null;
  improvementRatio: number | null;
}

export interface ReadinessPathReport {
  id: "oldArcologyDoorCompletions" | "routeData" | "blueprints";
  label: string;
  current: number;
  required: number;
  deterministic: boolean;
}

interface RunOptions {
  startState?: GameState;
  targets?: Array<{ label: string; elapsedMs: number }>;
  prestigeSearchLimitMs?: number;
  forceUpgrades?: boolean;
}

interface SimOptions {
  forceUpgrades?: boolean;
  stopAtPrestige?: boolean;
  skipMemoryPrimerObjectives?: boolean;
}

interface SimRun {
  state: GameState;
  snapshots: BalanceSnapshot[];
  upgrades: UpgradePurchase[];
  expeditions: ExpeditionEvent[];
  objectives: ObjectiveEvent[];
  idleWaitMs: number;
  idleWaitBeforeFirstPrestigeMs: number;
  prestigeAtMs: number | null;
  firstPrestigeReadyState: GameState | null;
  milestones: BalanceMilestones;
}

export function runBalanceSimulation(
  options: RunOptions = {}
): BalanceSimulationResult {
  const targets = [...(options.targets ?? DEFAULT_BALANCE_SIM_TARGETS)].sort(
    (a, b) => a.elapsedMs - b.elapsedMs
  );
  const horizonMs = targets.at(-1)?.elapsedMs ?? 24 * HOUR;
  const startState = options.startState ?? createInitialGameState(0);
  const simulateOptions = { forceUpgrades: options.forceUpgrades ?? false };
  const main = simulate(startState, horizonMs, targets, simulateOptions);
  const prestigeSearchLimitMs = options.prestigeSearchLimitMs ?? 30 * DAY;

  let prestigeAtMs = main.prestigeAtMs;
  let searchedUntilMs = horizonMs;
  let search: SimRun | null = null;
  if (prestigeAtMs === null && prestigeSearchLimitMs > horizonMs) {
    search = simulate(startState, prestigeSearchLimitMs, [], {
      ...simulateOptions,
      stopAtPrestige: true
    });
    prestigeAtMs = search.prestigeAtMs;
    searchedUntilMs = search.state.totalElapsedMs;
  }
  const proofRun = main.firstPrestigeReadyState ? main : search ?? main;
  const firstPrestigeReadyState = proofRun.firstPrestigeReadyState;
  const firstPrestigeCutoff = prestigeAtMs ?? Number.POSITIVE_INFINITY;

  return {
    snapshots: main.snapshots,
    upgradesPurchased: main.upgrades,
    expeditionCompletions: countCompletions(main.expeditions),
    firstRunExpeditionCompletions: countCompletions(
      proofRun.expeditions.filter((event) => event.elapsedMs <= firstPrestigeCutoff)
    ),
    expeditionTimeline: main.expeditions,
    objectiveTimeline: main.objectives,
    bottlenecks: describeBottlenecks(main, prestigeAtMs),
    idleNoExpeditionMs: proofRun.idleWaitBeforeFirstPrestigeMs,
    timeToFirstPrestigeEligibilityMs: prestigeAtMs,
    prestigeSearchedUntilMs: searchedUntilMs,
    finalReadinessPath: firstPrestigeReadyState
      ? getReadinessPathReport(firstPrestigeReadyState)
      : null,
    finalState: main.state,
    milestones: main.milestones,
    postPrestigeRecovery: comparePostPrestigeRecovery()
  };
}

export function runForcedUpgradeBalanceSimulation(
  options: Omit<RunOptions, "forceUpgrades"> = {}
): BalanceSimulationResult {
  return runBalanceSimulation({ ...options, forceUpgrades: true });
}

export function formatBalanceSimulationReport(
  result: BalanceSimulationResult
): string {
  return [
    "Balance simulation",
    "",
    "Strategy:",
    ...BALANCE_SIM_STRATEGY.map((line) => `- ${line}`),
    "",
    "Resources over time:",
    snapshotTable(result.snapshots),
    "",
    "Objective path:",
    objectiveTimeline(result),
    "",
    "Milestones:",
    milestoneSummary(result),
    "",
    "First-run route repetitions:",
    firstRunExpeditionSummary(result),
    "",
    "Idle/no-expedition waiting:",
    `- ${duration(result.idleNoExpeditionMs)} before first Major Expedition readiness.`,
    "",
    "Upgrades purchased:",
    upgradeList(result.upgradesPurchased),
    "",
    "Expeditions completed:",
    expeditionSummary(result),
    "",
    "Prestige eligibility:",
    prestigeSummary(result),
    "",
    "Post-prestige Memory Primer recovery:",
    postPrestigeRecoverySummary(result.postPrestigeRecovery),
    "",
    "Bottlenecks observed:",
    result.bottlenecks.map((line) => `- ${line}`).join("\n"),
    "",
    "Notes:",
    "- Diagnostic script only; it reads the current content and formulas without tuning them at runtime.",
    "- This is a simple scripted strategy, so bad results indicate balance risk, not perfect-player performance."
  ].join("\n");
}

export function comparePostPrestigeRecovery(
  horizonMs = POST_PRESTIGE_RECOVERY_HORIZON_MS
): PostPrestigeRecoveryComparison {
  const baseline = createPostFirstPrestigeState();
  const primer = MEMORY_PRIMER_ORDER.reduce(
    (state, upgradeId) => purchaseMemoryPrimerUpgrade(state, upgradeId),
    baseline
  );
  const baselineRun = simulate(
    baseline,
    baseline.totalElapsedMs + horizonMs,
    [],
    { skipMemoryPrimerObjectives: true }
  );
  const primerRun = simulate(primer, primer.totalElapsedMs + horizonMs, []);
  const baselineFirstExpeditionCompletedMs = relativeMilestone(
    baseline,
    baselineRun.milestones.firstExpeditionCompletedMs
  );
  const primerFirstExpeditionCompletedMs = relativeMilestone(
    primer,
    primerRun.milestones.firstExpeditionCompletedMs
  );
  const improvementMs =
    baselineFirstExpeditionCompletedMs !== null &&
    primerFirstExpeditionCompletedMs !== null
      ? baselineFirstExpeditionCompletedMs - primerFirstExpeditionCompletedMs
      : null;
  const improvementRatio =
    improvementMs !== null &&
    baselineFirstExpeditionCompletedMs !== null &&
    baselineFirstExpeditionCompletedMs > 0
      ? improvementMs / baselineFirstExpeditionCompletedMs
      : null;

  return {
    horizonMs,
    purchasedUpgradeIds: [...primer.prestige.memoryPrimer.purchasedUpgradeIds],
    baselineFirstExpeditionCompletedMs,
    primerFirstExpeditionCompletedMs,
    improvementMs,
    improvementRatio
  };
}

function simulate(
  startState: GameState,
  untilMs: number,
  targets: Array<{ label: string; elapsedMs: number }>,
  options: SimOptions = {}
): SimRun {
  let state = startState;
  let targetIndex = 0;
  let idleWaitMs = 0;
  let idleWaitBeforeFirstPrestigeMs = 0;
  let prestigeAtMs = getPrestigePreview(state).canPrestige
    ? state.totalElapsedMs
    : null;
  let firstPrestigeReadyState = prestigeAtMs !== null ? state : null;
  const snapshots: BalanceSnapshot[] = [];
  const upgrades: UpgradePurchase[] = [];
  const expeditions: ExpeditionEvent[] = [];
  const objectives: ObjectiveEvent[] = [];
  const milestones = createEmptyMilestones();
  updateMilestones(milestones, state, null);

  while (state.totalElapsedMs < untilMs) {
    state = runStrategy(state, objectives, milestones, upgrades, options);
    updateMilestones(milestones, state, null);
    if (prestigeAtMs === null && currentPrestigeTime(state) !== null) {
      prestigeAtMs = state.totalElapsedMs;
      firstPrestigeReadyState = state;
    }
    if (options.stopAtPrestige && prestigeAtMs !== null) break;

    while (
      targetIndex < targets.length &&
      targets[targetIndex].elapsedMs <= state.totalElapsedMs
    ) {
      snapshots.push(snapshot(state, targets[targetIndex]));
      targetIndex += 1;
    }

    const nextTarget = targets[targetIndex]?.elapsedMs ?? Number.POSITIVE_INFINITY;
    const nextExpedition = state.expedition.active
      ? state.totalElapsedMs + state.expedition.remainingMs
      : Number.POSITIVE_INFINITY;
    const nextStop = Math.min(
      untilMs,
      state.totalElapsedMs + STEP_MS,
      nextTarget,
      nextExpedition
    );
    const elapsedMs = nextStop - state.totalElapsedMs;
    if (elapsedMs <= 0) break;

    if (!state.expedition.active) {
      idleWaitMs += elapsedMs;
      if (prestigeAtMs === null) idleWaitBeforeFirstPrestigeMs += elapsedMs;
    }

    const before = { ...state.prestige.currentRunRouteCompletions };
    state = advanceGame(state, elapsedMs);
    for (const routeId of ROUTE_PRIORITY) {
      if (state.prestige.currentRunRouteCompletions[routeId] > before[routeId]) {
        expeditions.push({ elapsedMs: state.totalElapsedMs, routeId });
      }
    }
    updateMilestones(milestones, state, before);
    if (prestigeAtMs === null && currentPrestigeTime(state) !== null) {
      prestigeAtMs = state.totalElapsedMs;
      firstPrestigeReadyState = state;
    }
    if (options.stopAtPrestige && prestigeAtMs !== null) break;
  }

  state = runStrategy(state, objectives, milestones, upgrades, options);
  updateMilestones(milestones, state, null);
  while (
    targetIndex < targets.length &&
    targets[targetIndex].elapsedMs <= state.totalElapsedMs
  ) {
    snapshots.push(snapshot(state, targets[targetIndex]));
    targetIndex += 1;
  }

  return {
    state,
    snapshots,
    upgrades,
    expeditions,
    objectives,
    idleWaitMs,
    idleWaitBeforeFirstPrestigeMs,
    prestigeAtMs,
    firstPrestigeReadyState,
    milestones
  };
}

function runStrategy(
  state: GameState,
  objectives: ObjectiveEvent[],
  milestones: BalanceMilestones,
  upgrades: UpgradePurchase[],
  options: SimOptions = {}
): GameState {
  let next = state;

  for (let guard = 0; guard < 100; guard += 1) {
    if (options.forceUpgrades) {
      const upgraded = forceNextAffordableUpgrade(next);
      if (upgraded) {
        next = upgraded.state;
        upgrades.push(upgraded.purchase);
        updateMilestones(milestones, next, null);
        continue;
      }
    }

    const objective = getStrategyObjective(next, options);
    recordObjective(objectives, next, objective);

    if (objective.id === "active_expedition" || objective.id === "grow_biomass") {
      break;
    }

    const acted = applyRunObjectiveAction(next, objective, {
      allowMajorExpedition: true
    });
    if (acted === next) break;

    if (objective.id === "launch_major_expedition") {
      milestones.majorExpeditionLaunchedMs ??= next.totalElapsedMs;
    }
    if (objective.id === "complete_project" && objective.targetProjectId) {
      milestones.firstProjectCompletedMs ??= acted.totalElapsedMs;
    }
    if (
      (objective.id === "first_market_run" || objective.id === "dispatch_route") &&
      objective.targetRouteId
    ) {
      milestones.firstExpeditionStartedMs ??= acted.totalElapsedMs;
    }

    next = acted;
    updateMilestones(milestones, next, null);
    continue;
  }

  return next;
}

function getStrategyObjective(
  state: GameState,
  options: SimOptions
): RunObjective {
  const objective = getRunObjective(state);
  if (
    !options.skipMemoryPrimerObjectives ||
    objective.id !== "spend_route_memory"
  ) {
    return objective;
  }

  return getRunObjective({
    ...state,
    resources: {
      ...state.resources,
      routeMemory: 0
    },
    prestige: {
      ...state.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: [...MEMORY_PRIMER_ORDER]
      }
    }
  });
}

function forceNextAffordableUpgrade(
  state: GameState
): { state: GameState; purchase: UpgradePurchase } | null {
  const upgradeId = FORCE_UPGRADE_ORDER.find((id) => canBuyUpgrade(state, id));
  if (!upgradeId) return null;

  const cost = getUpgradeCost(state, upgradeId)
    .map((item) => `${fmt(item.amount)} ${item.resource}`)
    .join(", ");
  const next = buyUpgrade(state, upgradeId);
  if (next === state) return null;

  return {
    state: next,
    purchase: {
      elapsedMs: state.totalElapsedMs,
      upgradeId,
      level: next.upgrades[upgradeId],
      cost
    }
  };
}

function recordObjective(
  timeline: ObjectiveEvent[],
  state: GameState,
  objective: RunObjective
): void {
  const last = timeline.at(-1);
  const nextEvent: ObjectiveEvent = {
    elapsedMs: state.totalElapsedMs,
    id: objective.id,
    title: objective.title,
    targetRouteId: objective.targetRouteId ?? null,
    targetProjectId: objective.targetProjectId ?? null,
    progressLabel: objective.progress?.label ?? null
  };

  if (
    last &&
    last.id === nextEvent.id &&
    last.title === nextEvent.title &&
    last.targetRouteId === nextEvent.targetRouteId &&
    last.targetProjectId === nextEvent.targetProjectId &&
    last.progressLabel === nextEvent.progressLabel
  ) {
    return;
  }

  timeline.push(nextEvent);
}

function createEmptyMilestones(): BalanceMilestones {
  return {
    firstPartsMs: null,
    firstSuppliesMs: null,
    firstExpeditionStartedMs: null,
    firstExpeditionCompletedMs: null,
    projectBoardVisitedMs: null,
    firstProjectCompletedMs: null,
    patchGlowhouseSkylightsCompletedMs: null,
    rigLanternGateBeaconCompletedMs: null,
    mapTheSwitchyardCompletedMs: null,
    neonDrainSwitchyardUnlockedMs: null,
    neonDrainSwitchyardFirstCompletedMs: null,
    firstBlueprintRecoveredMs: null,
    oldArcologyDoorFirstCompletedMs: null,
    majorExpeditionReadinessMs: null,
    majorExpeditionLaunchedMs: null
  };
}

function updateMilestones(
  milestones: BalanceMilestones,
  state: GameState,
  previousCompletions: Record<RouteId, number> | null
): void {
  if (state.resources.parts > 0) milestones.firstPartsMs ??= state.totalElapsedMs;
  if (state.resources.supplies > 0) {
    milestones.firstSuppliesMs ??= state.totalElapsedMs;
  }
  if (state.prestige.currentRunBlueprints > 0 || state.resources.blueprints > 0) {
    milestones.firstBlueprintRecoveredMs ??= state.totalElapsedMs;
  }
  if (state.discoveries.includes("neon_drain_switchyard")) {
    milestones.neonDrainSwitchyardUnlockedMs ??= state.totalElapsedMs;
  }
  if (state.buildings.project_board.visited) {
    milestones.projectBoardVisitedMs ??= state.totalElapsedMs;
  }
  if (state.villageProjects.completedProjectIds.includes("patch-glowhouse-skylights")) {
    milestones.patchGlowhouseSkylightsCompletedMs ??= state.totalElapsedMs;
  }
  if (state.villageProjects.completedProjectIds.includes("rig-lantern-gate-beacon")) {
    milestones.rigLanternGateBeaconCompletedMs ??= state.totalElapsedMs;
  }
  if (state.villageProjects.completedProjectIds.includes("map-the-switchyard")) {
    milestones.mapTheSwitchyardCompletedMs ??= state.totalElapsedMs;
  }
  if (getPrestigePreview(state).canPrestige) {
    milestones.majorExpeditionReadinessMs ??= state.totalElapsedMs;
  }

  if (!previousCompletions) return;
  const completedRoute = ROUTE_ORDER.find(
    (routeId) =>
      state.prestige.currentRunRouteCompletions[routeId] >
      previousCompletions[routeId]
  );
  if (completedRoute) {
    milestones.firstExpeditionCompletedMs ??= state.totalElapsedMs;
  }
  if (
    state.prestige.currentRunRouteCompletions.neon_drain_switchyard >
    previousCompletions.neon_drain_switchyard
  ) {
    milestones.neonDrainSwitchyardFirstCompletedMs ??= state.totalElapsedMs;
  }
  if (
    state.prestige.currentRunRouteCompletions.old_arcology_door >
    previousCompletions.old_arcology_door
  ) {
    milestones.oldArcologyDoorFirstCompletedMs ??= state.totalElapsedMs;
  }
}

function currentPrestigeTime(state: GameState): number | null {
  return getPrestigePreview(state).canPrestige ? state.totalElapsedMs : null;
}

function snapshot(
  state: GameState,
  target: { label: string; elapsedMs: number }
): BalanceSnapshot {
  return {
    label: target.label,
    elapsedMs: target.elapsedMs,
    resources: { ...state.resources },
    activeRoute: state.expedition.routeId,
    activeRemainingMs: state.expedition.remainingMs
  };
}

function countCompletions(events: ExpeditionEvent[]): Record<RouteId, number> {
  return Object.fromEntries(
    ROUTE_ORDER.map((routeId) => [
      routeId,
      events.filter((event) => event.routeId === routeId).length
    ])
  ) as Record<RouteId, number>;
}

function describeBottlenecks(run: SimRun, prestigeAtMs: number | null): string[] {
  const completions = countCompletions(run.expeditions);
  const depletedSupplies = run.snapshots.filter(
    (entry) => entry.resources.supplies <= 0
  ).length;
  const notes: string[] = [];

  if (run.idleWaitBeforeFirstPrestigeMs > 0) {
    notes.push(
      `${duration(
        run.idleWaitBeforeFirstPrestigeMs
      )} with no active expedition before first Major Expedition readiness.`
    );
  } else if (run.idleWaitMs > 0) {
    notes.push(`${duration(run.idleWaitMs)} with no active expedition.`);
  }
  if (prestigeAtMs === null) {
    notes.push(
      "First Major Expedition is not reached within the search horizon."
    );
  } else if (prestigeAtMs < FIRST_PRESTIGE_MIN_MS) {
    notes.push(
      "First Major Expedition lands before 1 hour, which is fast for the current north star."
    );
  } else if (prestigeAtMs > FIRST_PRESTIGE_MAX_MS) {
    notes.push(
      "First Major Expedition lands after 2 hours, which is slow for the current north star."
    );
  }
  if (depletedSupplies >= Math.ceil(run.snapshots.length / 2)) {
    notes.push(
      `Supplies are depleted at ${depletedSupplies}/${run.snapshots.length} checkpoints; route launches consume supply production immediately.`
    );
  }
  if (completions.old_arcology_door >= 100) {
    notes.push(
      `Old Arcology Door completes ${completions.old_arcology_door} times by 24 hours once unlocked.`
    );
  }

  return notes.length > 0
    ? notes
    : ["No obvious bottleneck was observed at this resolution."];
}

function snapshotTable(snapshots: BalanceSnapshot[]): string {
  return table(
    [
      "time",
      "biomass",
      "parts",
      "supplies",
      "scrap",
      "routeData",
      "blueprints",
      "routeMemory",
      "active"
    ],
    snapshots.map((entry) => [
      entry.label,
      fmt(entry.resources.biomass),
      fmt(entry.resources.parts),
      fmt(entry.resources.supplies),
      fmt(entry.resources.scrap),
      fmt(entry.resources.routeData),
      fmt(entry.resources.blueprints),
      fmt(entry.resources.routeMemory),
      entry.activeRoute
        ? `${ROUTES[entry.activeRoute].name} (${duration(
            entry.activeRemainingMs
          )} left)`
        : "idle"
    ])
  );
}

function upgradeList(upgrades: UpgradePurchase[]): string {
  if (upgrades.length === 0) return "- None.";
  const rows = upgrades.slice(0, 30).map(
    (upgrade) =>
      `- ${duration(upgrade.elapsedMs)}: ${
        UPGRADE_DEFS[upgrade.upgradeId].displayName
      } level ${upgrade.level} (${upgrade.cost})`
  );
  if (upgrades.length > rows.length) {
    rows.push(`- ...and ${upgrades.length - rows.length} more.`);
  }
  return rows.join("\n");
}

function objectiveTimeline(result: BalanceSimulationResult): string {
  const rows = result.objectiveTimeline.slice(0, 18).map((event) => {
    const target = event.targetRouteId
      ? ` -> ${ROUTES[event.targetRouteId].name}`
      : event.targetProjectId
        ? ` -> ${event.targetProjectId}`
        : "";
    const progress = event.progressLabel ? ` (${event.progressLabel})` : "";
    return `- ${duration(event.elapsedMs)}: ${event.title}${target}${progress}`;
  });

  if (result.objectiveTimeline.length > rows.length) {
    rows.push(
      `- ...and ${result.objectiveTimeline.length - rows.length} more objective changes.`
    );
  }

  return rows.length > 0 ? rows.join("\n") : "- None.";
}

function milestoneSummary(result: BalanceSimulationResult): string {
  const milestones: Array<[string, number | null]> = [
    ["first parts crafted", result.milestones.firstPartsMs],
    ["first supplies crafted", result.milestones.firstSuppliesMs],
    [
      "first Market Alley expedition started",
      result.milestones.firstExpeditionStartedMs
    ],
    [
      "first Market Alley expedition completed",
      result.milestones.firstExpeditionCompletedMs
    ],
    ["Project Board visited", result.milestones.projectBoardVisitedMs],
    ["first project completed", result.milestones.firstProjectCompletedMs],
    [
      "Patch Glowhouse Skylights completed",
      result.milestones.patchGlowhouseSkylightsCompletedMs
    ],
    [
      "Rig Lantern Gate Beacon completed",
      result.milestones.rigLanternGateBeaconCompletedMs
    ],
    [
      "Map the Switchyard completed",
      result.milestones.mapTheSwitchyardCompletedMs
    ],
    [
      "Neon Drain Switchyard unlocked",
      result.milestones.neonDrainSwitchyardUnlockedMs
    ],
    [
      "Neon Drain Switchyard first completed",
      result.milestones.neonDrainSwitchyardFirstCompletedMs
    ],
    ["first blueprint recovered", result.milestones.firstBlueprintRecoveredMs],
    [
      "Old Arcology Door first completed",
      result.milestones.oldArcologyDoorFirstCompletedMs
    ],
    ["Major Expedition ready", result.milestones.majorExpeditionReadinessMs],
    ["Major Expedition launched", result.milestones.majorExpeditionLaunchedMs]
  ];

  return milestones
    .map(([label, elapsedMs]) =>
      elapsedMs === null
        ? `--:--:-- ${label}: not reached`
        : `${timestamp(elapsedMs)} ${label}`
    )
    .join("\n");
}

function expeditionSummary(result: BalanceSimulationResult): string {
  const completionRows = ROUTE_PRIORITY.map((routeId) => [
    ROUTES[routeId].name,
    String(result.expeditionCompletions[routeId])
  ]);
  const timelineRows = result.expeditionTimeline.slice(0, 12).map(
    (event) => `- ${duration(event.elapsedMs)}: ${ROUTES[event.routeId].name}`
  );
  if (result.expeditionTimeline.length > timelineRows.length) {
    timelineRows.push(
      `- ...and ${result.expeditionTimeline.length - timelineRows.length} more.`
    );
  }

  return [
    table(["route", "completed"], completionRows),
    "",
    "First completions:",
    timelineRows.length > 0 ? timelineRows.join("\n") : "- None."
  ].join("\n");
}

function firstRunExpeditionSummary(result: BalanceSimulationResult): string {
  return table(
    ["route", "first-run completions"],
    ROUTE_PRIORITY.map((routeId) => [
      ROUTES[routeId].name,
      String(result.firstRunExpeditionCompletions[routeId])
    ])
  );
}

function prestigeSummary(result: BalanceSimulationResult): string {
  const firstRunRequirement = `${PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions} Old Arcology Door completions`;
  const laterRunRequirements = `${PRESTIGE_REQUIREMENTS.routeData} routeData OR ${PRESTIGE_REQUIREMENTS.blueprints} blueprints OR ${PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions} Old Arcology Door completions`;
  if (result.timeToFirstPrestigeEligibilityMs === null) {
    return `- Not reached within ${duration(
      result.prestigeSearchedUntilMs
    )} under this strategy.\n- 0.3A first-run requirement: ${firstRunRequirement}.\n- Later-run readiness paths: ${laterRunRequirements}.`;
  }

  const projected =
    result.timeToFirstPrestigeEligibilityMs >
    (result.snapshots.at(-1)?.elapsedMs ?? 0);
  const withinTarget =
    result.timeToFirstPrestigeEligibilityMs >= FIRST_PRESTIGE_MIN_MS &&
    result.timeToFirstPrestigeEligibilityMs <= FIRST_PRESTIGE_MAX_MS;
  const withinDesignTarget =
    result.timeToFirstPrestigeEligibilityMs >= FIRST_PRESTIGE_DESIGN_MIN_MS &&
    result.timeToFirstPrestigeEligibilityMs <= FIRST_PRESTIGE_DESIGN_MAX_MS;
  const readinessPath = result.finalReadinessPath
    ? `${result.finalReadinessPath.label}: ${fmt(
        result.finalReadinessPath.current
      )} / ${fmt(result.finalReadinessPath.required)}${
        result.finalReadinessPath.deterministic ? " (deterministic)" : ""
      }`
    : "not reached";
  return `- First eligible at about ${duration(
    result.timeToFirstPrestigeEligibilityMs
  )}${projected ? " when projected beyond 24 hours" : ""}.\n- 0.3A target: ${
    withinTarget ? "PASS" : "FAIL"
  } (60m-120m).\n- Preferred design target: ${
    withinDesignTarget ? "PASS" : "MISS"
  } (75m-105m).\n- Final readiness path used: ${readinessPath}.\n- 0.3A first-run requirement: ${firstRunRequirement}.\n- Later-run readiness paths: ${laterRunRequirements}.`;
}

function getReadinessPathReport(state: GameState): ReadinessPathReport {
  const paths: ReadinessPathReport[] = [
    {
      id: "oldArcologyDoorCompletions",
      label: "Old Arcology Door completions",
      current: state.prestige.currentRunRouteCompletions.old_arcology_door,
      required: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions,
      deterministic: true
    },
    {
      id: "routeData",
      label: "Route data",
      current: state.resources.routeData,
      required: PRESTIGE_REQUIREMENTS.routeData,
      deterministic: true
    },
    {
      id: "blueprints",
      label: "Blueprints",
      current: state.prestige.currentRunBlueprints,
      required: PRESTIGE_REQUIREMENTS.blueprints,
      deterministic: false
    }
  ];
  return (
    paths.find((path) => path.current >= path.required) ??
    [...paths].sort(
      (left, right) =>
        right.current / Math.max(1, right.required) -
        left.current / Math.max(1, left.required)
    )[0]
  );
}

function postPrestigeRecoverySummary(
  comparison: PostPrestigeRecoveryComparison
): string {
  const baseline = comparison.baselineFirstExpeditionCompletedMs;
  const primer = comparison.primerFirstExpeditionCompletedMs;
  if (baseline === null || primer === null || comparison.improvementMs === null) {
    return `- First recovery expedition was not completed within ${duration(
      comparison.horizonMs
    )}.`;
  }

  return [
    `- Baseline first post-prestige expedition completion: ${duration(baseline)}.`,
    `- With ${comparison.purchasedUpgradeIds.length} Memory Primer upgrades: ${duration(
      primer
    )}.`,
    `- Improvement: ${duration(comparison.improvementMs)} faster (${Math.round(
      (comparison.improvementRatio ?? 0) * 100
    )}%).`
  ].join("\n");
}

function createPostFirstPrestigeState(): GameState {
  const ready = {
    ...createInitialGameState(0),
    resources: {
      ...createInitialGameState(0).resources,
      routeData: PRESTIGE_REQUIREMENTS.routeData
    },
    prestige: {
      ...createInitialGameState(0).prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    },
    buildings: Object.fromEntries(
      Object.entries(createInitialGameState(0).buildings).map(
        ([buildingId, building]) => [
          buildingId,
          {
            ...building,
            visited: true,
            quickbarAvailable: true
          }
        ]
      )
    ) as GameState["buildings"]
  };

  const postPrestige = completeMajorExpedition(ready);
  return {
    ...postPrestige,
    resources: {
      ...postPrestige.resources,
      routeMemory: MEMORY_PRIMER_ORDER.length
    }
  };
}

function relativeMilestone(
  startState: GameState,
  milestoneMs: number | null
): number | null {
  return milestoneMs === null ? null : milestoneMs - startState.totalElapsedMs;
}

function table(headers: string[], rows: string[][]): string {
  const widths = headers.map((header, index) =>
    Math.max(header.length, ...rows.map((row) => row[index]?.length ?? 0))
  );
  const row = (cells: string[]) =>
    cells.map((cell, index) => cell.padEnd(widths[index])).join(" | ");

  return [
    row(headers),
    widths.map((width) => "-".repeat(width)).join("-|-"),
    ...rows.map(row)
  ].join("\n");
}

function fmt(value: number): string {
  if (Math.abs(value) >= 100 || Number.isInteger(value)) return value.toFixed(0);
  return value.toFixed(1).replace(/\.0$/, "");
}

function duration(ms: number): string {
  const totalSeconds = Math.round(ms / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const parts: string[] = [];

  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 && parts.length < 2) parts.push(`${minutes}m`);
  if (seconds > 0 && parts.length === 0) parts.push(`${seconds}s`);
  return parts.join(" ") || "0s";
}

function timestamp(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((part) => part.toString().padStart(2, "0"))
    .join(":");
}
