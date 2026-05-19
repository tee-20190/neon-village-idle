import {
  advanceGame,
  applyRunObjectiveAction,
  buyUpgrade,
  canBuyUpgrade,
  completeMajorExpedition,
  createEmptyRouteCompletions,
  createInitialWatershedState,
  createInitialGameState,
  getAutomationStatus,
  getPrestigePreview,
  getRates,
  getRunObjective,
  getUpgradeCost,
  getWatershedReadiness,
  getWatershedSealStatuses,
  getWatershedStatus,
  purchaseWatershedSeal,
  purchaseMemoryPrimerUpgrade,
  setAutomationConfig
} from "./core";
import {
  ALL_ROUTE_IDS,
  MEMORY_PRIMER_ORDER,
  PRESTIGE_REQUIREMENTS,
  PROJECT_ORDER,
  ROUTES,
  SLICE_0_11A_PROJECT_IDS,
  SLICE_0_11A_ROUTE_IDS,
  SLICE_0_11B_MEMORY_PRIMER_IDS,
  SLICE_0_11B_WATERSHED_SEAL_IDS,
  SLICE_0_11C_MEMORY_PRIMER_IDS,
  SLICE_0_11C_PROJECT_IDS,
  SLICE_0_11C_ROUTE_IDS,
  SLICE_0_11C_WATERSHED_SEAL_IDS,
  SIGNAL_ARCHIVE_RECORDS,
  UPGRADE_DEFS,
  WATERSHED_CONFIG,
  WATERSHED_ORDER,
  WATERSHED_UPGRADES
} from "./balance";
import {
  createFiniteCapSimTracker,
  type FiniteCapSimReport
} from "./finiteCap";
import {
  runB4aSoftCapEscapeProofLadder,
  type B4aEscapeProofReport
} from "./b4aEscapeProof";
import {
  runB4bChargeInterlockLadder,
  type B4bChargeInterlockReport
} from "./b4bChargeInterlock";
import { getActiveDropModifiers } from "./drops";
import {
  getCompanionBalanceReport,
  type CompanionBalanceReport
} from "./companions";
import { cloneState } from "./state";
import { formatDurationCompact } from "./timeFormat";
import { RESOURCE_LABELS, formatResourceAmount } from "../ui/format";
import {
  describeVillageVisualState,
  getVillageVisualTransitionKeys,
  getVillageVisualState
} from "../village/visualState";
import type {
  AutomationState,
  GameState,
  ResourceBag,
  ResourceId,
  RainlineConditionId,
  RouteMemoryUpgradeId,
  RouteId,
  RunObjective,
  SignalArchiveRecordId,
  UpgradeId,
  VillageProjectId,
  WatershedSealId,
  WatershedUpgradeId
} from "./types";
import type { RoutineId } from "./automation";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const STEP_MS = 10 * 1000;
const FIRST_PRESTIGE_MIN_MS = HOUR;
const FIRST_PRESTIGE_MAX_MS = 2 * HOUR;
const FIRST_PRESTIGE_DESIGN_MIN_MS = 75 * MINUTE;
const FIRST_PRESTIGE_DESIGN_MAX_MS = 105 * MINUTE;
const POST_PRESTIGE_RECOVERY_HORIZON_MS = 45 * MINUTE;
const POST_WATERSHED_CYCLE_LIMIT_MS = 6 * HOUR;
const WATERSHED_MIN_MS = 3 * HOUR;
const WATERSHED_MAX_MS = 20 * HOUR;
const WATERSHED_SEARCH_LIMIT_MS = 30 * HOUR;
const FIRST_RUN_REACTION_EVENTS_PER_HOUR_TARGET = 8;
const THEORETICAL_AGGREGATE_MODIFIER_CEILING = 49;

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

const POST_PRESTIGE_RECOVERY_SCENARIOS: Array<{
  id: PostPrestigeRecoveryScenarioId;
  label: string;
  purchasedUpgradeIds: RouteMemoryUpgradeId[];
  automation?: Partial<AutomationState>;
}> = [
  {
    id: "no_primer",
    label: "No primer spend",
    purchasedUpgradeIds: []
  },
  {
    id: "remembered_rows",
    label: "Remembered Rows",
    purchasedUpgradeIds: ["remembered_rows"]
  },
  {
    id: "lantern_recall",
    label: "Lantern Recall",
    purchasedUpgradeIds: ["lantern_recall"]
  },
  {
    id: "salvage_habits",
    label: "Salvage Habits",
    purchasedUpgradeIds: ["salvage_habits"]
  },
  {
    id: "all_primers",
    label: "All affordable primers",
    purchasedUpgradeIds: [...MEMORY_PRIMER_ORDER]
  },
  {
    id: "all_primers_automation",
    label: "All affordable primers + Solder Nook automation",
    purchasedUpgradeIds: [...MEMORY_PRIMER_ORDER],
    automation: {
      autoPressParts: true,
      autoPackSupplies: true,
      supplyTarget: 3,
      autoRepeatRouteId: "market_alley_ruins"
    }
  }
];

export interface BalanceSimulationResult {
  snapshots: BalanceSnapshot[];
  upgradesPurchased: UpgradePurchase[];
  archivePurchases: ArchivePurchase[];
  rainlineConditions: RainlineConditionEvent[];
  watershedEvents: WatershedEvent[];
  expeditionCompletions: Record<RouteId, number>;
  firstRunExpeditionCompletions: Record<RouteId, number>;
  expeditionTimeline: ExpeditionEvent[];
  objectiveTimeline: ObjectiveEvent[];
  bottlenecks: string[];
  idleNoExpeditionMs: number;
  manualConversionActionsBeforeFirstExpedition: number;
  timeToFirstPrestigeEligibilityMs: number | null;
  timeToSignalArchiveUnlockMs: number | null;
  timeToFirstArchivePurchaseMs: number | null;
  timeToSecondMajorExpeditionMs: number | null;
  timeToFirstWatershedResetMs: number | null;
  timeToFirstWatershedMarkSpentMs: number | null;
  prestigeSearchedUntilMs: number;
  finalReadinessPath: ReadinessPathReport | null;
  finalState: GameState;
  milestones: BalanceMilestones;
  watershed: WatershedSimulationReport;
  postPrestigeRecovery: PostPrestigeRecoveryComparison;
  finiteCapReport: FiniteCapSimReport;
  dropModifierCeiling: DropModifierCeilingReport;
  companionBalance: CompanionBalanceReport;
  villageVisualState: VillageVisualSimReport;
  postWatershedCycle: PostWatershedCycleComparison;
  b4aEscapeProof: B4aEscapeProofReport;
  b4bChargeInterlock: B4bChargeInterlockReport;
  repeatedClearStrategicReason: string;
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

export interface ArchivePurchase {
  elapsedMs: number;
  recordId: SignalArchiveRecordId;
  cost: string;
}

export interface RainlineConditionEvent {
  elapsedMs: number;
  conditionId: RainlineConditionId;
  event: "started" | "completed";
}

export interface WatershedEvent {
  elapsedMs: number;
  event: "reset" | "mark_spent";
  generation: number;
  marks: number;
  spentMarks: number;
  upgradeId?: WatershedUpgradeId;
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
  signalArchiveUnlockedMs: number | null;
  firstArchivePurchaseMs: number | null;
  secondMajorExpeditionLaunchedMs: number | null;
  firstWatershedResetMs: number | null;
  firstWatershedRevealedMs: number | null;
  firstWatershedReadyMs: number | null;
  firstWatershedCompletedMs: number | null;
  firstWatershedMarkSpentMs: number | null;
}

export interface WatershedSimulationReport {
  firstRevealedMs: number | null;
  firstReadyMs: number | null;
  firstCompletedMs: number | null;
  firstSealPurchased: WatershedSealId | null;
  majorExpeditionsThisGenerationAtCompletion: number | null;
  marksAfterFirstWatershed: number;
  lifetimeMarksAfterFirstWatershed: number;
  postWatershedRouteMemoryPerMinute: number | null;
  zeroMarkBaselineRouteMemoryPerMinute: number | null;
  improvementRatio: number | null;
}

export interface PostPrestigeRecoveryComparison {
  horizonMs: number;
  scenarios: PostPrestigeRecoveryScenario[];
  purchasedUpgradeIds: RouteMemoryUpgradeId[];
  baselineFirstExpeditionCompletedMs: number | null;
  primerFirstExpeditionCompletedMs: number | null;
  improvementMs: number | null;
  improvementRatio: number | null;
}

export interface PostWatershedCycleComparison {
  measured: boolean;
  horizonMs: number;
  spentMarks: number;
  baseline: WatershedCycleResult | null;
  withMarks: WatershedCycleResult | null;
  routeMemoryPerMinuteLift: number | null;
  passes: boolean;
}

export interface WatershedCycleResult {
  elapsedMs: number | null;
  routeMemoryGained: number;
  routeMemoryPerMinute: number;
}

export type PostPrestigeRecoveryScenarioId =
  | "no_primer"
  | RouteMemoryUpgradeId
  | "all_primers"
  | "all_primers_automation";

export interface PostPrestigeRecoveryScenario {
  id: PostPrestigeRecoveryScenarioId;
  label: string;
  purchasedUpgradeIds: RouteMemoryUpgradeId[];
  automationEnabled: boolean;
  timeToFirstPartsMs: number | null;
  timeToFirstSuppliesMs: number | null;
  timeToFirstExpeditionStartedMs: number | null;
  timeToFirstExpeditionCompletedMs: number | null;
  manualConversionActionsBeforeFirstUsefulExpedition: number;
  firstExpeditionImprovementMs: number | null;
  firstExpeditionImprovementRatio: number | null;
}

export interface ReadinessPathReport {
  id: "oldArcologyDoorCompletions" | "routeData" | "blueprints";
  label: string;
  current: number;
  required: number;
  deterministic: boolean;
}

export interface VillageVisualSimReport {
  readonly initialHash: string;
  readonly finalHash: string;
  readonly hashChangeCount: number;
  readonly uniqueHashCount: number;
  readonly contentHashDeltas: readonly VillageVisualContentHashDelta[];
  readonly firstRunVisibleReactionEventCount: number;
  readonly firstRunVisibleReactionEventsPerHour: number;
  readonly passesFirstRunReactionDensityTarget: boolean;
  readonly maxActiveAssetCount: number;
  readonly firstChangeAtSeconds: number | null;
  readonly finalDescription: string;
}

export interface DropModifierCeilingReport {
  readonly aggregateMaxApplied: number;
  readonly theoreticalCeiling: number;
  readonly passes: boolean;
}

export interface VillageVisualContentHashDelta {
  readonly contentType: "route" | "project" | "primer" | "seal";
  readonly contentId:
    | RouteId
    | VillageProjectId
    | RouteMemoryUpgradeId
    | WatershedSealId;
  readonly beforeHash: string;
  readonly afterHash: string;
  readonly changed: boolean;
  readonly transitionKeys: readonly string[];
}

interface LockedRoutineViolation {
  readonly elapsedMs: number;
  readonly routineId: RoutineId;
}

interface RunOptions {
  startState?: GameState;
  targets?: Array<{ label: string; elapsedMs: number }>;
  prestigeSearchLimitMs?: number;
  forceUpgrades?: boolean;
  initialAutomationOverride?: Partial<AutomationState>;
}

interface SimOptions {
  forceUpgrades?: boolean;
  stopAtPrestige?: boolean;
  stopAfterMajorExpeditionLaunch?: boolean;
  skipMemoryPrimerObjectives?: boolean;
}

interface SimRun {
  state: GameState;
  snapshots: BalanceSnapshot[];
  upgrades: UpgradePurchase[];
  archivePurchases: ArchivePurchase[];
  conditionEvents: RainlineConditionEvent[];
  watershedEvents: WatershedEvent[];
  expeditions: ExpeditionEvent[];
  objectives: ObjectiveEvent[];
  idleWaitMs: number;
  idleWaitBeforeFirstPrestigeMs: number;
  prestigeAtMs: number | null;
  firstPrestigeReadyState: GameState | null;
  milestones: BalanceMilestones;
  manualConversionActionsBeforeFirstUsefulExpedition: number;
  firstWatershedMarkSpentState: GameState | null;
  finiteCapReport: FiniteCapSimReport;
  villageVisualState: VillageVisualSimReport;
}

interface SimCounters {
  manualConversionActionsBeforeFirstUsefulExpedition: number;
}

export function runBalanceSimulation(
  options: RunOptions = {}
): BalanceSimulationResult {
  const targets = [...(options.targets ?? DEFAULT_BALANCE_SIM_TARGETS)].sort(
    (a, b) => a.elapsedMs - b.elapsedMs
  );
  const horizonMs = targets.at(-1)?.elapsedMs ?? 24 * HOUR;
  const baseStartState = options.startState ?? createInitialGameState(0);
  const startState = options.initialAutomationOverride
    ? {
        ...baseStartState,
        automation: {
          ...baseStartState.automation,
          ...options.initialAutomationOverride
        }
      }
    : baseStartState;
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
  const postWatershedCycle = comparePostWatershedCycle(
    main.firstWatershedMarkSpentState
  );
  const watershed = buildWatershedSimulationReport(main, postWatershedCycle);
  const b4aEscapeProof = runB4aSoftCapEscapeProofLadder();
  const b4bChargeInterlock = runB4bChargeInterlockLadder();

  return {
    snapshots: main.snapshots,
    upgradesPurchased: main.upgrades,
    archivePurchases: main.archivePurchases,
    rainlineConditions: main.conditionEvents,
    watershedEvents: main.watershedEvents,
    expeditionCompletions: countCompletions(main.expeditions),
    firstRunExpeditionCompletions: countCompletions(
      proofRun.expeditions.filter((event) => event.elapsedMs <= firstPrestigeCutoff)
    ),
    expeditionTimeline: main.expeditions,
    objectiveTimeline: main.objectives,
    bottlenecks: describeBottlenecks(main, prestigeAtMs),
    idleNoExpeditionMs: proofRun.idleWaitBeforeFirstPrestigeMs,
    manualConversionActionsBeforeFirstExpedition:
      main.manualConversionActionsBeforeFirstUsefulExpedition,
    timeToFirstPrestigeEligibilityMs: prestigeAtMs,
    timeToSignalArchiveUnlockMs: main.milestones.signalArchiveUnlockedMs,
    timeToFirstArchivePurchaseMs: main.milestones.firstArchivePurchaseMs,
    timeToSecondMajorExpeditionMs:
      main.milestones.secondMajorExpeditionLaunchedMs,
    timeToFirstWatershedResetMs: main.milestones.firstWatershedResetMs,
    timeToFirstWatershedMarkSpentMs:
      main.milestones.firstWatershedMarkSpentMs,
    prestigeSearchedUntilMs: searchedUntilMs,
    finalReadinessPath: firstPrestigeReadyState
      ? getReadinessPathReport(firstPrestigeReadyState)
      : null,
    finalState: main.state,
    milestones: main.milestones,
    watershed,
    postPrestigeRecovery: comparePostPrestigeRecovery(),
    finiteCapReport: main.finiteCapReport,
    companionBalance: getCompanionBalanceReport(main.state),
    dropModifierCeiling: getDropModifierCeilingReport(main.state),
    villageVisualState: main.villageVisualState,
    postWatershedCycle,
    b4aEscapeProof,
    b4bChargeInterlock,
    repeatedClearStrategicReason: describeRepeatedClearStrategy(main)
  };
}

export function runForcedUpgradeBalanceSimulation(
  options: Omit<RunOptions, "forceUpgrades"> = {}
): BalanceSimulationResult {
  const targets =
    options.targets && options.targets.length > 0
      ? options.targets
      : [{ label: "2 hours", elapsedMs: 2 * HOUR }];
  return runBalanceSimulation({ ...options, targets, forceUpgrades: true });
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
    "Post-prestige Memory Primer recovery and babysitting:",
    postPrestigeRecoverySummary(result),
    "",
    "Watershed:",
    watershedSummary(result),
    "",
    "B4a soft-cap escape proof:",
    b4aEscapeProofSummary(result.b4aEscapeProof),
    "",
    "B4b Charge interlock proof:",
    b4bChargeInterlockSummary(result.b4bChargeInterlock),
    "",
    "Finite-cap headroom:",
    finiteCapSummary(result.finiteCapReport),
    companionBalanceSummary(result.companionBalance),
    dropModifierCeilingSummary(result.dropModifierCeiling),
    "",
    villageVisualSummary(result.villageVisualState),
    "",
    "Signal Archive and Conditions:",
    signalArchiveSummary(result),
    "",
    "Bottlenecks observed:",
    result.bottlenecks.map((line) => `- ${line}`).join("\n"),
    "",
    "Notes:",
    "- Diagnostic script only; it reads the current content and formulas without tuning them at runtime.",
    "- This is a simple scripted strategy, so bad results indicate balance risk, not perfect-player performance."
  ].join("\n");
}

export function createVillageVisualSimTracker(): {
  readonly report: () => VillageVisualSimReport;
  readonly observe: (state: GameState, elapsedSeconds: number) => void;
} {
  let initialHash: string | null = null;
  let previousHash: string | null = null;
  let previousVisual: ReturnType<typeof getVillageVisualState> | null = null;
  let finalHash = "";
  let hashChangeCount = 0;
  let firstRunVisibleReactionEventCount = 0;
  let firstRunObservedSeconds = 0;
  let firstChangeAtSeconds: number | null = null;
  let maxActiveAssetCount = 0;
  let finalDescription = "";
  const uniqueHashes = new Set<string>();

  return {
    observe(state, elapsedSeconds) {
      const visual = getVillageVisualState(state);
      initialHash ??= visual.hash;
      const transitionKeys =
        previousHash !== null && previousVisual
          ? getVillageVisualTransitionKeys(previousVisual, visual)
          : [];
      if (state.prestige.runs === 0) {
        firstRunObservedSeconds = Math.max(
          firstRunObservedSeconds,
          elapsedSeconds
        );
        firstRunVisibleReactionEventCount += countVisibleReactionEvents(
          transitionKeys
        );
      }
      if (previousHash !== null && previousHash !== visual.hash) {
        hashChangeCount += 1;
        firstChangeAtSeconds ??= elapsedSeconds;
      }
      previousHash = visual.hash;
      previousVisual = visual;
      finalHash = visual.hash;
      uniqueHashes.add(visual.hash);
      maxActiveAssetCount = Math.max(maxActiveAssetCount, visual.activeAssetIds.length);
      finalDescription = describeVillageVisualState(state);
    },
    report() {
      const observedHours = Math.max(firstRunObservedSeconds / 3600, 1 / 3600);
      const firstRunVisibleReactionEventsPerHour =
        firstRunVisibleReactionEventCount / observedHours;
      return {
        initialHash: initialHash ?? finalHash,
        finalHash,
        hashChangeCount,
        uniqueHashCount: uniqueHashes.size,
        contentHashDeltas: createVillageVisualContentHashDeltas(),
        firstRunVisibleReactionEventCount,
        firstRunVisibleReactionEventsPerHour,
        passesFirstRunReactionDensityTarget:
          firstRunVisibleReactionEventsPerHour >=
          FIRST_RUN_REACTION_EVENTS_PER_HOUR_TARGET,
        maxActiveAssetCount,
        firstChangeAtSeconds,
        finalDescription
      };
    }
  };
}

function countVisibleReactionEvents(
  transitionKeys: readonly string[]
): number {
  const ambientCueEvents = new Set(
    transitionKeys.filter((key) => key.startsWith("ambientCue:"))
  );
  const hasNonAmbientSemanticEvent = transitionKeys.some(
    (key) => !key.startsWith("asset:") && !key.startsWith("ambientCue:")
  );
  return ambientCueEvents.size + (hasNonAmbientSemanticEvent ? 1 : 0);
}

function createVillageVisualContentHashDeltas(): VillageVisualContentHashDelta[] {
  let state = createInitialGameState(0);
  const deltas: VillageVisualContentHashDelta[] = [];

  for (const routeId of [...SLICE_0_11A_ROUTE_IDS, ...SLICE_0_11C_ROUTE_IDS]) {
    const before = getVillageVisualState(state);
    state = withRouteVisualContent(state, routeId);
    const after = getVillageVisualState(state);
    deltas.push({
      contentType: "route",
      contentId: routeId,
      beforeHash: before.hash,
      afterHash: after.hash,
      changed: before.hash !== after.hash,
      transitionKeys: getVillageVisualTransitionKeys(before, after)
    });
  }

  for (const projectId of [
    ...SLICE_0_11A_PROJECT_IDS,
    ...SLICE_0_11C_PROJECT_IDS
  ]) {
    const before = getVillageVisualState(state);
    state = withProjectVisualContent(state, projectId);
    const after = getVillageVisualState(state);
    deltas.push({
      contentType: "project",
      contentId: projectId,
      beforeHash: before.hash,
      afterHash: after.hash,
      changed: before.hash !== after.hash,
      transitionKeys: getVillageVisualTransitionKeys(before, after)
    });
  }

  for (const upgradeId of [
    ...SLICE_0_11B_MEMORY_PRIMER_IDS,
    ...SLICE_0_11C_MEMORY_PRIMER_IDS
  ]) {
    const before = getVillageVisualState(state);
    state = withMemoryPrimerVisualContent(state, upgradeId);
    const after = getVillageVisualState(state);
    deltas.push({
      contentType: "primer",
      contentId: upgradeId,
      beforeHash: before.hash,
      afterHash: after.hash,
      changed: before.hash !== after.hash,
      transitionKeys: getVillageVisualTransitionKeys(before, after)
    });
  }

  for (const sealId of [
    ...SLICE_0_11B_WATERSHED_SEAL_IDS,
    ...SLICE_0_11C_WATERSHED_SEAL_IDS
  ]) {
    const before = getVillageVisualState(state);
    state = withWatershedSealVisualContent(state, sealId);
    const after = getVillageVisualState(state);
    deltas.push({
      contentType: "seal",
      contentId: sealId,
      beforeHash: before.hash,
      afterHash: after.hash,
      changed: before.hash !== after.hash,
      transitionKeys: getVillageVisualTransitionKeys(before, after)
    });
  }

  return deltas;
}

function withRouteVisualContent(state: GameState, routeId: RouteId): GameState {
  const next = cloneState(state);
  if (!next.discoveries.includes(routeId)) {
    next.discoveries.push(routeId);
  }
  next.prestige.currentRunRouteCompletions[routeId] = Math.max(
    1,
    next.prestige.currentRunRouteCompletions[routeId] ?? 0
  );
  next.prestige.lifetimeRouteCompletions[routeId] = Math.max(
    1,
    next.prestige.lifetimeRouteCompletions[routeId] ?? 0
  );
  return next;
}

function withProjectVisualContent(
  state: GameState,
  projectId: VillageProjectId
): GameState {
  const completedProjectIds = new Set(state.villageProjects.completedProjectIds);
  completedProjectIds.add(projectId);
  return {
    ...cloneState(state),
    villageProjects: {
      completedProjectIds: PROJECT_ORDER.filter((id) =>
        completedProjectIds.has(id)
      )
    }
  };
}

function withMemoryPrimerVisualContent(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): GameState {
  const purchasedUpgradeIds = new Set(
    state.prestige.memoryPrimer.purchasedUpgradeIds
  );
  purchasedUpgradeIds.add(upgradeId);
  const next = cloneState(state);
  next.prestige.memoryPrimer = {
    purchasedUpgradeIds: MEMORY_PRIMER_ORDER.filter((id) =>
      purchasedUpgradeIds.has(id)
    )
  };
  return next;
}

function withWatershedSealVisualContent(
  state: GameState,
  sealId: WatershedSealId
): GameState {
  const next = cloneState(state);
  next.prestige.watershed = {
    ...next.prestige.watershed,
    sealLevels: {
      ...next.prestige.watershed.sealLevels,
      [sealId]: Math.max(1, next.prestige.watershed.sealLevels[sealId] ?? 0)
    }
  };
  return next;
}

export function comparePostPrestigeRecovery(
  horizonMs = POST_PRESTIGE_RECOVERY_HORIZON_MS
): PostPrestigeRecoveryComparison {
  const baseline = createPostFirstPrestigeState();
  const rawScenarios = POST_PRESTIGE_RECOVERY_SCENARIOS.map((scenario) =>
    runPostPrestigeRecoveryScenario(baseline, scenario, horizonMs)
  );
  const baselineFirstExpeditionCompletedMs =
    rawScenarios[0].timeToFirstExpeditionCompletedMs;
  const scenarios = rawScenarios.map((scenario) =>
    withRecoveryImprovement(scenario, baselineFirstExpeditionCompletedMs)
  );
  const allPrimerScenario = scenarios.find(
    (scenario) => scenario.id === "all_primers"
  );
  const primerFirstExpeditionCompletedMs =
    allPrimerScenario?.timeToFirstExpeditionCompletedMs ?? null;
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
    scenarios,
    purchasedUpgradeIds: allPrimerScenario?.purchasedUpgradeIds ?? [],
    baselineFirstExpeditionCompletedMs,
    primerFirstExpeditionCompletedMs,
    improvementMs,
    improvementRatio
  };
}

function runPostPrestigeRecoveryScenario(
  baseline: GameState,
  scenario: {
    id: PostPrestigeRecoveryScenarioId;
    label: string;
    purchasedUpgradeIds: RouteMemoryUpgradeId[];
    automation?: Partial<AutomationState>;
  },
  horizonMs: number
): Omit<
  PostPrestigeRecoveryScenario,
  "firstExpeditionImprovementMs" | "firstExpeditionImprovementRatio"
> {
  const primerState = scenario.purchasedUpgradeIds.reduce(
    (state, upgradeId) => purchaseMemoryPrimerUpgrade(state, upgradeId),
    baseline
  );
  const startState = scenario.automation
    ? setAutomationConfig(primerState, scenario.automation)
    : primerState;
  const run = simulate(
    startState,
    startState.totalElapsedMs + horizonMs,
    [],
    { skipMemoryPrimerObjectives: true }
  );

  return {
    id: scenario.id,
    label: scenario.label,
    purchasedUpgradeIds: [...startState.prestige.memoryPrimer.purchasedUpgradeIds],
    automationEnabled:
      startState.automation.autoPressParts || startState.automation.autoPackSupplies,
    timeToFirstPartsMs: relativeMilestone(
      startState,
      run.milestones.firstPartsMs
    ),
    timeToFirstSuppliesMs: relativeMilestone(
      startState,
      run.milestones.firstSuppliesMs
    ),
    timeToFirstExpeditionStartedMs: relativeMilestone(
      startState,
      run.milestones.firstExpeditionStartedMs
    ),
    timeToFirstExpeditionCompletedMs: relativeMilestone(
      startState,
      run.milestones.firstExpeditionCompletedMs
    ),
    manualConversionActionsBeforeFirstUsefulExpedition:
      run.manualConversionActionsBeforeFirstUsefulExpedition
  };
}

function withRecoveryImprovement(
  scenario: Omit<
    PostPrestigeRecoveryScenario,
    "firstExpeditionImprovementMs" | "firstExpeditionImprovementRatio"
  >,
  baselineFirstExpeditionCompletedMs: number | null
): PostPrestigeRecoveryScenario {
  const firstExpeditionImprovementMs =
    baselineFirstExpeditionCompletedMs !== null &&
    scenario.timeToFirstExpeditionCompletedMs !== null
      ? baselineFirstExpeditionCompletedMs -
        scenario.timeToFirstExpeditionCompletedMs
      : null;
  const firstExpeditionImprovementRatio =
    firstExpeditionImprovementMs !== null &&
    baselineFirstExpeditionCompletedMs !== null &&
    baselineFirstExpeditionCompletedMs > 0
      ? firstExpeditionImprovementMs / baselineFirstExpeditionCompletedMs
      : null;

  return {
    ...scenario,
    firstExpeditionImprovementMs,
    firstExpeditionImprovementRatio
  };
}

export function comparePostWatershedCycle(
  firstMarkSpentState: GameState | null,
  horizonMs = POST_WATERSHED_CYCLE_LIMIT_MS
): PostWatershedCycleComparison {
  if (!firstMarkSpentState) {
    return {
      measured: false,
      horizonMs,
      spentMarks: 0,
      baseline: null,
      withMarks: null,
      routeMemoryPerMinuteLift: null,
      passes: false
    };
  }

  const withMarks = runWatershedMajorExpeditionCycle(
    firstMarkSpentState,
    horizonMs
  );
  const baseline = runWatershedMajorExpeditionCycle(
    zeroWatershedMarkClone(firstMarkSpentState),
    horizonMs
  );
  const lift =
    baseline.routeMemoryPerMinute > 0
      ? (withMarks.routeMemoryPerMinute - baseline.routeMemoryPerMinute) /
        baseline.routeMemoryPerMinute
      : null;

  return {
    measured: true,
    horizonMs,
    spentMarks: getWatershedSpentMarkCount(firstMarkSpentState),
    baseline,
    withMarks,
    routeMemoryPerMinuteLift: lift,
    passes: lift !== null && lift >= 0.1
  };
}

function buildWatershedSimulationReport(
  run: SimRun,
  comparison: PostWatershedCycleComparison
): WatershedSimulationReport {
  const firstReset = run.watershedEvents.find((event) => event.event === "reset");
  const firstSpend = run.watershedEvents.find(
    (event) => event.event === "mark_spent"
  );

  return {
    firstRevealedMs: run.milestones.firstWatershedRevealedMs,
    firstReadyMs: run.milestones.firstWatershedReadyMs,
    firstCompletedMs:
      run.milestones.firstWatershedCompletedMs ??
      run.milestones.firstWatershedResetMs,
    firstSealPurchased: firstSpend?.upgradeId ?? null,
    majorExpeditionsThisGenerationAtCompletion: firstReset
      ? WATERSHED_CONFIG.requiredMajorExpeditions
      : null,
    marksAfterFirstWatershed: firstReset?.marks ?? 0,
    lifetimeMarksAfterFirstWatershed: firstReset
      ? firstReset.marks + firstReset.spentMarks
      : 0,
    postWatershedRouteMemoryPerMinute:
      comparison.withMarks?.routeMemoryPerMinute ?? null,
    zeroMarkBaselineRouteMemoryPerMinute:
      comparison.baseline?.routeMemoryPerMinute ?? null,
    improvementRatio: comparison.routeMemoryPerMinuteLift
  };
}

function runWatershedMajorExpeditionCycle(
  startState: GameState,
  horizonMs: number
): WatershedCycleResult {
  const startRouteMemory = startState.resources.routeMemory;
  const run = simulate(
    startState,
    startState.totalElapsedMs + horizonMs,
    [],
    {
      stopAfterMajorExpeditionLaunch: true
    }
  );
  const elapsedMs =
    run.milestones.majorExpeditionLaunchedMs === null
      ? null
      : run.milestones.majorExpeditionLaunchedMs - startState.totalElapsedMs;
  const routeMemoryGained = Math.max(
    0,
    run.state.resources.routeMemory - startRouteMemory
  );
  const routeMemoryPerMinute =
    elapsedMs && elapsedMs > 0
      ? routeMemoryGained / (elapsedMs / MINUTE)
      : 0;

  return {
    elapsedMs,
    routeMemoryGained,
    routeMemoryPerMinute
  };
}

function zeroWatershedMarkClone(state: GameState): GameState {
  const baseline = cloneState(state);
  baseline.prestige.watershed = {
    ...baseline.prestige.watershed,
    marks: 0,
    lifetimeMarks: 0,
    sealLevels: createInitialWatershedState().sealLevels
  };
  return baseline;
}

function getWatershedSpentMarkCount(state: GameState): number {
  return WATERSHED_ORDER.reduce(
    (sum, sealId) => sum + (state.prestige.watershed.sealLevels[sealId] ?? 0),
    0
  );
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
  const archivePurchases: ArchivePurchase[] = [];
  const conditionEvents: RainlineConditionEvent[] = [];
  const watershedEvents: WatershedEvent[] = [];
  const expeditions: ExpeditionEvent[] = [];
  const objectives: ObjectiveEvent[] = [];
  let firstWatershedMarkSpentState: GameState | null = null;
  const milestones = createEmptyMilestones();
  const counters: SimCounters = {
    manualConversionActionsBeforeFirstUsefulExpedition: 0
  };
  const finiteCapTracker = createFiniteCapSimTracker();
  const visualTracker = createVillageVisualSimTracker();
  const observeFrame = (observedState: GameState) => {
    assertNoLockedRoutineViolations(observedState);
    finiteCapTracker.observe(
      observedState,
      observedState.totalElapsedMs / 1000
    );
  };
  observeFrame(state);
  visualTracker.observe(state, state.totalElapsedMs / 1000);
  updateMilestones(milestones, state, null);

  while (state.totalElapsedMs < untilMs) {
    state = runStrategy(
      state,
      objectives,
      milestones,
      upgrades,
      archivePurchases,
      conditionEvents,
      watershedEvents,
      (captureState) => {
        firstWatershedMarkSpentState ??= captureState;
      },
      options,
      counters,
      observeFrame
    );
    observeFrame(state);
    visualTracker.observe(state, state.totalElapsedMs / 1000);
    updateMilestones(milestones, state, null);
    if (
      options.stopAfterMajorExpeditionLaunch &&
      milestones.majorExpeditionLaunchedMs !== null
    ) {
      break;
    }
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
    observeFrame(state);
    visualTracker.observe(state, state.totalElapsedMs / 1000);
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

  if (
    !options.stopAfterMajorExpeditionLaunch ||
    milestones.majorExpeditionLaunchedMs === null
  ) {
    state = runStrategy(
      state,
      objectives,
      milestones,
      upgrades,
      archivePurchases,
      conditionEvents,
      watershedEvents,
      (captureState) => {
        firstWatershedMarkSpentState ??= captureState;
      },
      options,
      counters,
      observeFrame
    );
    observeFrame(state);
    visualTracker.observe(state, state.totalElapsedMs / 1000);
    updateMilestones(milestones, state, null);
  }
  while (
    targetIndex < targets.length &&
    targets[targetIndex].elapsedMs <= state.totalElapsedMs
  ) {
    snapshots.push(snapshot(state, targets[targetIndex]));
    targetIndex += 1;
  }

  const finiteCapReport = finiteCapTracker.report();
  const villageVisualState = visualTracker.report();
  if (
    milestones.firstProjectCompletedMs !== null &&
    villageVisualState.hashChangeCount === 0
  ) {
    throw new Error(
      "Village visual state did not change during a run that completed at least one project."
    );
  }

  return {
    state,
    snapshots,
    upgrades,
    archivePurchases,
    conditionEvents,
    watershedEvents,
    expeditions,
    objectives,
    idleWaitMs,
    idleWaitBeforeFirstPrestigeMs,
    prestigeAtMs,
    firstPrestigeReadyState,
    milestones,
    manualConversionActionsBeforeFirstUsefulExpedition:
      counters.manualConversionActionsBeforeFirstUsefulExpedition,
    firstWatershedMarkSpentState,
    finiteCapReport,
    villageVisualState
  };
}

function runStrategy(
  state: GameState,
  objectives: ObjectiveEvent[],
  milestones: BalanceMilestones,
  upgrades: UpgradePurchase[],
  archivePurchases: ArchivePurchase[],
  conditionEvents: RainlineConditionEvent[],
  watershedEvents: WatershedEvent[],
  captureFirstWatershedMarkSpentState: (state: GameState) => void,
  options: SimOptions = {},
  counters?: SimCounters,
  observeState?: (state: GameState) => void
): GameState {
  let next = state;

  for (let guard = 0; guard < 100; guard += 1) {
    if (options.forceUpgrades && milestones.majorExpeditionLaunchedMs === null) {
      const upgraded = forceNextAffordableUpgrade(next);
      if (upgraded) {
        next = upgraded.state;
        observeState?.(next);
        upgrades.push(upgraded.purchase);
        updateMilestones(milestones, next, null);
        continue;
      }
    }

    const sealed = purchaseBestWatershedSeal(next);
    if (sealed !== next) {
      const purchasedSeal = getPurchasedWatershedSealId(next, sealed);
      const watershed = getWatershedStatus(sealed);
      watershedEvents.push({
        elapsedMs: next.totalElapsedMs,
        event: "mark_spent",
        generation: watershed.generation,
        marks: watershed.marks,
        spentMarks: watershed.lifetimeMarks - watershed.marks,
        upgradeId: purchasedSeal ?? undefined
      });
      milestones.firstWatershedMarkSpentMs ??= next.totalElapsedMs;
      captureFirstWatershedMarkSpentState(sealed);
      next = sealed;
      observeState?.(next);
      updateMilestones(milestones, next, null);
      continue;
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

    if (
      counters &&
      milestones.firstExpeditionStartedMs === null &&
      (objective.id === "craft_parts" || objective.id === "craft_supplies")
    ) {
      counters.manualConversionActionsBeforeFirstUsefulExpedition += 1;
    }

    if (objective.id === "launch_major_expedition") {
      milestones.majorExpeditionLaunchedMs ??= next.totalElapsedMs;
      if (next.prestige.runs >= 1) {
        milestones.secondMajorExpeditionLaunchedMs ??= next.totalElapsedMs;
      }
      if (next.prestige.signalArchive.activeConditionId) {
        conditionEvents.push({
          elapsedMs: next.totalElapsedMs,
          conditionId: next.prestige.signalArchive.activeConditionId,
          event: "completed"
        });
      }
    }
    if (objective.id === "complete_watershed" || objective.id === "reset_watershed") {
      const watershed = getWatershedStatus(acted);
      watershedEvents.push({
        elapsedMs: next.totalElapsedMs,
        event: "reset",
        generation: watershed.generation,
        marks: watershed.marks,
        spentMarks: watershed.lifetimeMarks - watershed.marks
      });
      milestones.firstWatershedResetMs ??= next.totalElapsedMs;
      milestones.firstWatershedCompletedMs ??= next.totalElapsedMs;
    }
    if (
      objective.id === "spend_watershed_mark" &&
      objective.targetWatershedUpgradeId
    ) {
      const watershed = getWatershedStatus(acted);
      watershedEvents.push({
        elapsedMs: next.totalElapsedMs,
        event: "mark_spent",
        generation: watershed.generation,
        marks: watershed.marks,
        spentMarks: watershed.lifetimeMarks - watershed.marks,
        upgradeId: objective.targetWatershedUpgradeId
      });
      milestones.firstWatershedMarkSpentMs ??= next.totalElapsedMs;
      captureFirstWatershedMarkSpentState(acted);
    }
    if (
      objective.id === "study_signal_archive" &&
      objective.targetSignalArchiveRecordId
    ) {
      const record = SIGNAL_ARCHIVE_RECORDS[objective.targetSignalArchiveRecordId];
      const purchase = {
        elapsedMs: next.totalElapsedMs,
        recordId: objective.targetSignalArchiveRecordId,
        cost: record.cost
          .map(
            (item) =>
              `${formatResourceAmount(item.resource, item.amount)} ${
                RESOURCE_LABELS[item.resource]
              }`
          )
          .join(", ")
      };
      archivePurchases.push(purchase);
      milestones.firstArchivePurchaseMs ??= purchase.elapsedMs;
    }
    if (
      objective.id === "start_rainline_condition" &&
      objective.targetRainlineConditionId
    ) {
      conditionEvents.push({
        elapsedMs: next.totalElapsedMs,
        conditionId: objective.targetRainlineConditionId,
        event: "started"
      });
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
    observeState?.(next);
    updateMilestones(milestones, next, null);
    continue;
  }

  return next;
}

function collectLockedRoutineViolations(
  state: GameState
): LockedRoutineViolation[] {
  const status = getAutomationStatus(state);
  const violations: LockedRoutineViolation[] = [];

  if (!status.autoPressPartsUnlocked && state.automation.autoPressParts) {
    violations.push({
      elapsedMs: state.totalElapsedMs,
      routineId: "auto_press_parts"
    });
  }
  if (!status.autoPackSuppliesUnlocked && state.automation.autoPackSupplies) {
    violations.push({
      elapsedMs: state.totalElapsedMs,
      routineId: "auto_pack_supplies"
    });
  }
  if (
    !status.autoRepeatRouteUnlocked &&
    state.automation.autoRepeatRouteId !== null
  ) {
    violations.push({
      elapsedMs: state.totalElapsedMs,
      routineId: "auto_repeat_route"
    });
  }

  return violations;
}

function assertNoLockedRoutineViolations(state: GameState): void {
  const violations = collectLockedRoutineViolations(state);
  if (violations.length === 0) return;

  throw new Error(
    `Locked routine active at ${violations
      .map((violation) => `${violation.routineId}@${violation.elapsedMs}`)
      .join(", ")}`
  );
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

function purchaseBestWatershedSeal(state: GameState): GameState {
  const priority: WatershedSealId[] = [
    "gate_afterimage",
    "rows_under_glass",
    "dry_salvage_ledger"
  ];

  const sealId = priority.find((id) =>
    getWatershedSealStatuses(state).find(
      (status) => status.id === id && status.canPurchase
    )
  );

  return sealId ? purchaseWatershedSeal(state, sealId) : state;
}

function getPurchasedWatershedSealId(
  before: GameState,
  after: GameState
): WatershedSealId | null {
  return (
    WATERSHED_ORDER.find(
      (sealId) =>
        (after.prestige.watershed.sealLevels[sealId] ?? 0) >
        (before.prestige.watershed.sealLevels[sealId] ?? 0)
    ) ?? null
  );
}

function forceNextAffordableUpgrade(
  state: GameState
): { state: GameState; purchase: UpgradePurchase } | null {
  const upgradeId = FORCE_UPGRADE_ORDER.find((id) => canBuyUpgrade(state, id));
  if (!upgradeId) return null;

  const cost = getUpgradeCost(state, upgradeId)
    .map(
      (item) =>
        `${formatResourceAmount(item.resource, item.amount)} ${
          RESOURCE_LABELS[item.resource]
        }`
    )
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
    majorExpeditionLaunchedMs: null,
    signalArchiveUnlockedMs: null,
    firstArchivePurchaseMs: null,
    secondMajorExpeditionLaunchedMs: null,
    firstWatershedResetMs: null,
    firstWatershedRevealedMs: null,
    firstWatershedReadyMs: null,
    firstWatershedCompletedMs: null,
    firstWatershedMarkSpentMs: null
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
  if (state.expedition.active) {
    milestones.firstExpeditionStartedMs ??= state.totalElapsedMs;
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
  if (state.prestige.runs > 0) {
    milestones.signalArchiveUnlockedMs ??= state.totalElapsedMs;
  }
  const watershedReadiness = getWatershedReadiness(state);
  if (watershedReadiness.isRevealed) {
    milestones.firstWatershedRevealedMs ??= state.totalElapsedMs;
  }
  if (watershedReadiness.isReady) {
    milestones.firstWatershedReadyMs ??= state.totalElapsedMs;
  }

  if (!previousCompletions) return;
  const completedRoute = ALL_ROUTE_IDS.find(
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
    ALL_ROUTE_IDS.map((routeId) => [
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
      formatResourceAmount("biomass", entry.resources.biomass),
      formatResourceAmount("parts", entry.resources.parts),
      formatResourceAmount("supplies", entry.resources.supplies),
      formatResourceAmount("scrap", entry.resources.scrap),
      formatResourceAmount("routeData", entry.resources.routeData),
      formatResourceAmount("blueprints", entry.resources.blueprints),
      formatResourceAmount("routeMemory", entry.resources.routeMemory),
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

  if (result.timeToFirstPrestigeEligibilityMs !== null) {
    rows.push(
      `- ${duration(
        result.timeToFirstPrestigeEligibilityMs
      )}: Major Expedition ready (${readinessPathSummary(result)}).`
    );
  }

  return rows.length > 0 ? rows.join("\n") : "- None.";
}

function readinessPathSummary(result: BalanceSimulationResult): string {
  if (!result.finalReadinessPath) return "readiness path not recorded";

  return `${result.finalReadinessPath.label}: ${fmt(
    result.finalReadinessPath.current
  )} / ${fmt(result.finalReadinessPath.required)}${
    result.finalReadinessPath.deterministic ? ", deterministic" : ""
  }`;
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
    ["Major Expedition launched", result.milestones.majorExpeditionLaunchedMs],
    ["Signal Archive unlocked", result.milestones.signalArchiveUnlockedMs],
    ["first Signal Archive record filed", result.milestones.firstArchivePurchaseMs],
    [
      "second Major Expedition launched",
      result.milestones.secondMajorExpeditionLaunchedMs
    ],
    ["first Watershed reset", result.milestones.firstWatershedResetMs],
    [
      "first Watershed Mark spent",
      result.milestones.firstWatershedMarkSpentMs
    ]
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

function postPrestigeRecoverySummary(result: BalanceSimulationResult): string {
  const comparison = result.postPrestigeRecovery;
  const rows = [
    [
      "First run",
      "n/a",
      "off",
      durationOrDash(result.milestones.firstPartsMs),
      durationOrDash(result.milestones.firstSuppliesMs),
      durationOrDash(result.milestones.firstExpeditionStartedMs),
      durationOrDash(result.milestones.firstExpeditionCompletedMs),
      String(result.manualConversionActionsBeforeFirstExpedition),
      "n/a"
    ],
    ...comparison.scenarios.map((scenario) => [
      scenario.label,
      scenario.purchasedUpgradeIds.length > 0
        ? scenario.purchasedUpgradeIds.length.toString()
        : "0",
      scenario.automationEnabled
        ? scenario.id === "all_primers_automation"
          ? "on + repeat"
          : "on"
        : "off",
      durationOrDash(scenario.timeToFirstPartsMs),
      durationOrDash(scenario.timeToFirstSuppliesMs),
      durationOrDash(scenario.timeToFirstExpeditionStartedMs),
      durationOrDash(scenario.timeToFirstExpeditionCompletedMs),
      String(scenario.manualConversionActionsBeforeFirstUsefulExpedition),
      recoveryImprovementLabel(scenario)
    ])
  ];

  return [
    `Recovery horizon: ${duration(comparison.horizonMs)} after the first Major Expedition.`,
    "Manual is the count of player conversion/crafting actions before the first useful expedition.",
    table(
      [
        "scenario",
        "spent",
        "auto",
        "parts",
        "supplies",
        "dispatch",
        "return",
        "manual",
        "return faster"
      ],
      rows
    )
  ].join("\n");
}

function watershedSummary(result: BalanceSimulationResult): string {
  const comparison = result.postWatershedCycle;
  const report = result.watershed;
  const eventRows =
    result.watershedEvents.length > 0
      ? [
          ...result.watershedEvents.slice(0, 12).map((event) =>
            event.event === "reset"
              ? `- ${duration(event.elapsedMs)}: Watershed reset to generation ${event.generation}; ${fmt(event.marks)} Mark ready.`
              : `- ${duration(event.elapsedMs)}: spent ${WATERSHED_UPGRADES[
                  event.upgradeId ?? "rows_under_glass"
                ].name}; ${fmt(event.spentMarks)} Mark spent.`
          ),
          ...(result.watershedEvents.length > 12
            ? [
                `- ...and ${result.watershedEvents.length - 12} more Watershed events.`
              ]
            : [])
        ].join("\n")
      : "- No Watershed reset reached.";
  const cycleRows =
    comparison.measured && comparison.baseline && comparison.withMarks
      ? [
          `- Zero-Mark clone: ${fmt(
            comparison.baseline.routeMemoryGained
          )} route memory over ${durationOrDash(
            comparison.baseline.elapsedMs
          )} (${fmt(comparison.baseline.routeMemoryPerMinute)} / min).`,
          `- Spent-Mark cycle: ${fmt(
            comparison.withMarks.routeMemoryGained
          )} route memory over ${durationOrDash(
            comparison.withMarks.elapsedMs
          )} (${fmt(comparison.withMarks.routeMemoryPerMinute)} / min).`,
          `- Route memory per minute lift: ${formatPercent(
            comparison.routeMemoryPerMinuteLift
          )} (${comparison.passes ? "PASS" : "FAIL"}; target >= 10%).`
        ].join("\n")
      : `- Post-Watershed cycle comparison not measured within ${duration(
          comparison.horizonMs
        )}.`;

  return [
    `- Revealed: ${durationOrDash(report.firstRevealedMs)}.`,
    `- Ready: ${durationOrDash(report.firstReadyMs)}.`,
    `- Completed: ${durationOrDash(report.firstCompletedMs)}.`,
    `- Hard window: ${duration(WATERSHED_MIN_MS)}-${duration(WATERSHED_MAX_MS)}.`,
    `- Search limit: ${duration(WATERSHED_SEARCH_LIMIT_MS)}.`,
    `- Major Expeditions this generation at completion: ${
      report.majorExpeditionsThisGenerationAtCompletion ?? "--"
    }.`,
    `- Marks after first Watershed: ${fmt(report.marksAfterFirstWatershed)}.`,
    `- First seal purchased: ${report.firstSealPurchased ?? "--"}.`,
    `- Post-Watershed route memory/min: ${
      report.postWatershedRouteMemoryPerMinute === null
        ? "--"
        : fmt(report.postWatershedRouteMemoryPerMinute)
    }.`,
    `- Zero-mark baseline route memory/min: ${
      report.zeroMarkBaselineRouteMemoryPerMinute === null
        ? "--"
        : fmt(report.zeroMarkBaselineRouteMemoryPerMinute)
    }.`,
    `- Improvement: ${formatPercent(report.improvementRatio)}.`,
    "",
    "Watershed events:",
    eventRows,
    "",
    "Post-Watershed Major Expedition cycle:",
    cycleRows
  ].join("\n");
}

function b4aEscapeProofSummary(report: B4aEscapeProofReport): string {
  const rows = report.runs.map((run) => {
    const routeMemoryDelta =
      run.routeMemoryAfterReset - run.counterfactualRouteMemoryAfterReset;
    return `- Light ${formatResourceAmount(
      "biomass",
      run.probeRawLight
    )}: +${formatResourceAmount(
      "routeMemory",
      run.preview.projectedReward
    )} projected route memory, run-2 metric ${fmt(run.run2Metric)} vs ${fmt(
      run.counterfactualRun2Metric
    )}, reward delta ${fmt(routeMemoryDelta)} (${run.improved ? "PASS" : "FAIL"}).`;
  });

  return [
    `- Metric: ${report.passMetric}.`,
    `- Counterfactual: ${report.counterfactualName}.`,
    `- Result: ${report.passes ? "PASS" : "FAIL"}.`,
    ...rows
  ].join("\n");
}

function b4bChargeInterlockSummary(report: B4bChargeInterlockReport): string {
  const rows = report.runs.map((run) => {
    const routeMemoryDelta =
      run.routeMemoryReward - run.counterfactualRouteMemoryReward;
    return `- Light ${formatResourceAmount(
      "biomass",
      run.probeRawLight
    )}: +${formatResourceAmount(
      "charge",
      run.chargeProjection.projectedMint
    )} projected Charge, spends ${formatResourceAmount(
      "charge",
      run.chargeProjection.catalystChargeSpent
    )}, route-memory reward delta ${fmt(routeMemoryDelta)}, run-2 metric ${fmt(
      run.run2Metric
    )} vs ${fmt(run.counterfactualRun2Metric)} (${run.improved ? "PASS" : "FAIL"}).`;
  });

  return [
    `- Metric: ${report.passMetric}.`,
    `- Counterfactual: ${report.counterfactualName}.`,
    `- Result: ${report.passes ? "PASS" : "FAIL"}.`,
    ...rows
  ].join("\n");
}

function villageVisualSummary(report: VillageVisualSimReport): string {
  const firstChange =
    report.firstChangeAtSeconds === null
      ? "--"
      : formatDurationCompact(report.firstChangeAtSeconds);
  const passedContentDeltas = report.contentHashDeltas.filter(
    (delta) => delta.changed
  ).length;
  const firstContentDelta = report.contentHashDeltas[0];
  const contentDeltaSummary = firstContentDelta
    ? `${passedContentDeltas}/${report.contentHashDeltas.length} first=${firstContentDelta.contentType}:${firstContentDelta.contentId}`
    : "0/0";
  return `Village visual state: hashChanges=${report.hashChangeCount} unique=${report.uniqueHashCount} contentDeltas=${contentDeltaSummary} firstRunVisibleEvents=${report.firstRunVisibleReactionEventCount} firstRunEventsPerHour=${fmt(report.firstRunVisibleReactionEventsPerHour)} target>=${FIRST_RUN_REACTION_EVENTS_PER_HOUR_TARGET} ${report.passesFirstRunReactionDensityTarget ? "PASS" : "FAIL"} maxAssets=${report.maxActiveAssetCount} firstChange=${firstChange} final="${report.finalDescription}"`;
}

function getDropModifierCeilingReport(
  state: GameState
): DropModifierCeilingReport {
  const dropModifiers = getActiveDropModifiers(state);
  const companionModifiers = getCompanionBalanceReport(state);
  const aggregateMaxApplied =
    dropModifiers.aggregateMaxApplied + companionModifiers.aggregateMaxApplied;
  return {
    aggregateMaxApplied,
    theoreticalCeiling: THEORETICAL_AGGREGATE_MODIFIER_CEILING,
    passes: aggregateMaxApplied <= THEORETICAL_AGGREGATE_MODIFIER_CEILING
  };
}

function companionBalanceSummary(report: CompanionBalanceReport): string {
  return `Companion caps: displayed +${fmt(
    report.displayedTotal
  )}% / +9%, codex +${fmt(
    report.codexCompletionBonus
  )}% / +8%, bond window ${fmt(report.bondWindowProgress)} / ${fmt(
    report.bondWindowCap
  )} ${report.passes ? "PASS" : "FAIL"}.`;
}

function dropModifierCeilingSummary(
  report: DropModifierCeilingReport
): string {
  return `Aggregate modifier ceiling: observed +${fmt(
    report.aggregateMaxApplied
  )}% / +${fmt(report.theoreticalCeiling)}% ${
    report.passes ? "PASS" : "FAIL"
  }.`;
}

function finiteCapSummary(report: FiniteCapSimReport): string {
  const entries = Object.entries(report.perResource) as Array<
    [ResourceId, FiniteCapSimReport["perResource"][ResourceId]]
  >;
  const highest = entries.sort(
    (left, right) => right[1].peakFractionOfCap - left[1].peakFractionOfCap
  )[0];
  const capHits = entries
    .filter(([, entry]) => entry.framesAtCap > 0)
    .map(([resource]) => resource)
    .join(", ");
  const highestResource = highest?.[0] ?? "biomass";
  const highestEntry = highest?.[1] ?? report.perResource.biomass;

  return `Finite caps: worst headroom ${formatPercent(
    report.worstHeadroomFraction
  )}; highest peak ${highestResource} at ${formatPercent(
    highestEntry.peakFractionOfCap
  )} of cap (${formatResourceAmount(
    highestResource,
    highestEntry.peak
  )}); cap hits ${capHits || "none"}.`;
}

function recoveryImprovementLabel(
  scenario: PostPrestigeRecoveryScenario
): string {
  if (scenario.id === "no_primer") return "baseline";
  if (scenario.firstExpeditionImprovementMs === null) return "--";

  const faster = scenario.firstExpeditionImprovementMs >= 0;
  const amount = duration(Math.abs(scenario.firstExpeditionImprovementMs));
  const ratio = Math.round((scenario.firstExpeditionImprovementRatio ?? 0) * 100);
  return `${faster ? "" : "-"}${amount} (${ratio}%)`;
}

function signalArchiveSummary(result: BalanceSimulationResult): string {
  const archiveRows =
    result.archivePurchases.length > 0
      ? result.archivePurchases
          .map(
            (purchase) =>
              `- ${duration(purchase.elapsedMs)}: ${
                SIGNAL_ARCHIVE_RECORDS[purchase.recordId].name
              } (${purchase.cost})`
          )
          .join("\n")
      : "- No Signal Archive records filed.";
  const conditionRows =
    result.rainlineConditions.length > 0
      ? result.rainlineConditions
          .map(
            (event) =>
              `- ${duration(event.elapsedMs)}: ${event.conditionId} ${event.event}`
          )
          .join("\n")
      : "- No Rainline Conditions started.";

  return [
    `- Signal Archive unlock: ${durationOrDash(
      result.timeToSignalArchiveUnlockMs
    )}.`,
    `- First archive purchase: ${durationOrDash(
      result.timeToFirstArchivePurchaseMs
    )}.`,
    `- Second Major Expedition: ${durationOrDash(
      result.timeToSecondMajorExpeditionMs
    )}.`,
    `- Repeated clears: ${result.repeatedClearStrategicReason}`,
    "",
    "Archive purchases:",
    archiveRows,
    "",
    "Conditions:",
    conditionRows
  ].join("\n");
}

function describeRepeatedClearStrategy(run: SimRun): string {
  const final = run.state;
  if (
    final.prestige.signalArchive.purchasedRecordIds.includes(
      "switchyard_records"
    )
  ) {
    return "Switchyard lifetime clears unlocked Switchyard Records and the first Rainline Condition.";
  }
  if (
    final.prestige.signalArchive.purchasedRecordIds.includes(
      "rainline_markers"
    )
  ) {
    return "Rainline Markers turns lifetime route clears into extra route memory on later Major Expeditions.";
  }
  if (run.archivePurchases.length > 0) {
    return "Archive costs are consuming route memory, blueprints, and current-run route data.";
  }
  return "No repeat-clear Archive reason emerged within this horizon.";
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

function formatPercent(value: number | null): string {
  return value === null ? "--" : `${Math.round(value * 100)}%`;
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
  if (seconds > 0 && days === 0 && hours === 0 && minutes > 0) {
    parts.push(`${seconds}s`);
  }
  if (seconds > 0 && parts.length === 0) parts.push(`${seconds}s`);
  return parts.join(" ") || "0s";
}

function durationOrDash(ms: number | null): string {
  return ms === null ? "--" : duration(ms);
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
