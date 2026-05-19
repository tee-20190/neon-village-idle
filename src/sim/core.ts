import {
  BUILDING_ORDER,
  BASE_BIOMASS_PER_PART,
  BASE_PARTS_PER_SUPPLY,
  MIRI_PANEL_DIALOGUE,
  MIRI_PRIMARY_DIALOGUE,
  OFFLINE_CAP_MS,
  PRESTIGE_REQUIREMENTS,
  PROJECT_ORDER,
  PROJECTS,
  ROUTES
} from "./balance";
import {
  canStartExpedition,
  finishExpedition,
  getRouteCost,
  startExpedition
} from "./expeditions";
import {
  applyAutomation,
  getAutomationStatus,
  getAutomationSummary,
  setAutomationConfig
} from "./automation";
import { advanceCompanionBondForElapsed } from "./companions";
import {
  canCompleteMajorExpedition,
  completeWatershed,
  completeMajorExpedition,
  getWatershedReadiness,
  purchaseMemoryPrimerUpgrade,
  purchaseWatershedUpgrade,
  resetWatershedGeneration
} from "./majorExpedition";
import {
  purchaseSignalArchiveRecord,
  startRainlineCondition
} from "./signalArchive";
import {
  chooseFirstRoute,
  getFirstRouteChoiceOptions
} from "./worldAscension";
import { getRunObjective } from "./objectives";
import {
  completeVillageProject,
  canCompleteVillageProject,
  isVillageProjectCompleted,
  isVillageProjectUnlocked
} from "./projects";
import {
  convertBiomassToParts,
  convertPartsToSupplies,
  getUpgradeEffectPreview,
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  getRates
} from "./production";
import { RESOURCE_HARD_CAPS, isResourceAtCap } from "./finiteCap";
import {
  cloneState,
  formatShort,
  formatElapsed,
  getCurrentRunRouteCompletionCount,
  markFirstOnboardingAction,
  roundState,
  summarizeResourceGains
} from "./state";
import { RESOURCE_LABELS, formatResourceAmount } from "../ui/format";
import type { MiriDialogueCondition } from "./balance";
import type {
  BuildingId,
  GameState,
  ResourceId,
  RunObjective,
  RouteId
} from "./types";

const OPENING_GROWHOUSE_BIOMASS_PULSE =
  BASE_BIOMASS_PER_PART * BASE_PARTS_PER_SUPPLY;

export { getRunObjective } from "./objectives";
export {
  getAchievementStatuses,
  syncAchievements
} from "./achievements";
export {
  canStartExpedition,
  getAvailableRoutes,
  getExpeditionSignalStatus,
  getRouteChanceRewardPreview,
  getRouteCost,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getRouteIntelStatus,
  getRouteIntelStatuses,
  getRouteLockReason,
  isRouteUnlocked,
  signalCrew,
  startExpedition
} from "./expeditions";
export {
  getAutomationMaxSupplyTarget,
  getAutomationStatus,
  getAutomationSummary,
  setAutomationConfig
} from "./automation";
export {
  calculateBaseRouteMemoryReward,
  calculateRouteMemoryReward,
  canCompleteMajorExpedition,
  canPurchaseMemoryPrimerUpgrade,
  canPurchaseWatershedSeal,
  canPurchaseWatershedUpgrade,
  canResetWatershedGeneration,
  calculateWatershedMarkReward,
  completeWatershed,
  completeMajorExpedition,
  getArchiveMarginCodesRouteMemoryBonus,
  getCrewLanternChecklistSuppliesFloor,
  getDockhandReturnDrillSpeedBonus,
  getLanternRecallSpeedBonus,
  getMajorExpeditionReadiness,
  getMajorExpeditionPreview,
  getMemoryPrimerUpgradeStatus,
  getMudprintSortingRitualRouteDataMultiplier,
  getMudprintSortingRitualRouteMemoryBonus,
  getPrimerWatershedScale,
  getPrestigePreview,
  getRainTickIndexSpeedBonus,
  getRainlinePostcardRoutineRouteDataMultiplier,
  getRememberedRowsBiomassMultiplier,
  getSalvageHabitsScrapFloor,
  getSkylightSeedCacheBiomassMultiplier,
  getSolderLabelHabitPartsFloor,
  getWatershedGenerationMultiplier,
  getWatershedReadiness,
  getWatershedSealCost,
  getWatershedSealLevel,
  getWatershedSealStatuses,
  getWatershedPrimerEffectMultiplier,
  getWatershedRouteMemoryRewardMultiplier,
  getWatershedStatus,
  getWatershedUpgradeStatus,
  hasMemoryPrimerUpgrade,
  purchaseWatershedSeal,
  purchaseMemoryPrimerUpgrade,
  purchaseWatershedUpgrade,
  resetWatershedGeneration,
  setChargeSpendMode
} from "./majorExpedition";
export {
  canPurchaseSignalArchiveRecord,
  canStartRainlineCondition,
  getActiveRainlineConditionReward,
  getNextPurchasableSignalArchiveRecordId,
  getRainlineConditionStatus,
  getSignalArchiveRecordStatus,
  getSignalArchiveRouteMemoryBonus,
  hasActiveRainlineCondition,
  hasSignalArchiveRecord,
  purchaseSignalArchiveRecord,
  startRainlineCondition
} from "./signalArchive";
export {
  canCompleteVillageProject,
  completeVillageProject,
  getAvailableVillageProjectIds,
  getVillageProjectLockReason,
  isVillageProjectCompleted,
  isVillageProjectUnlocked
} from "./projects";
export {
  buyUpgrade,
  canBuyUpgrade,
  convertBiomassToParts,
  convertPartsToSupplies,
  getMaxPressureAssistedPressBatches,
  getPressureAssistedPressPreview,
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  pressureAssistBiomassToParts,
  getRates,
  getUpgradeEffectPreview,
  getUpgradeCost
} from "./production";
export {
  getPumphouseValveCost,
  getPumphouseValvePreview,
  getRouteSteamReward,
  upgradePumphouseValve
} from "./pumphouse";
export {
  createEmptyRouteCompletions,
  createInitialAchievementState,
  createInitialAutomationState,
  createInitialBuildingStates,
  createInitialChargePlanState,
  createInitialCompanionsState,
  createInitialDropsState,
  createInitialExpeditionSignalState,
  createInitialGearwellEquipmentState,
  createInitialGameState,
  createInitialMemoryPrimerState,
  createInitialOnboardingState,
  createInitialSignalArchiveState,
  createInitialWatershedState,
  createInitialVillageProjects,
  createInitialWorldState,
  createInitialWorldEvidenceState
} from "./state";
export {
  equipGearwellItem,
  getGearwellEquipmentBiomassMultiplier,
  getGearwellEquipmentEffectLabel,
  getGearwellEquipmentView
} from "./gearwellEquipment";
export {
  advanceCompanionBondForElapsed,
  applyCompanionRouteReturn,
  displayCompanion,
  generateCompanionOnRouteReturn,
  getActiveCompanionModifiers,
  getCompanionBalanceReport,
  getCompanionCodexProgress,
  removeDisplayedCompanion,
  unlockCompanionsIfEligible
} from "./companions";
export {
  canChooseFirstRoute,
  chooseFirstRoute,
  getFirstRouteChoiceOptions
} from "./worldAscension";
export {
  acknowledgeAllDropReveals,
  acknowledgeDropReveal,
  equipDropInstance,
  getDispatchLockerView,
  selectDropInstance
} from "./dropLocker";
export {
  acknowledgeAllCompanionReveals,
  acknowledgeCompanionReveal,
  displayCompanionInSlot,
  getCompanionHabitatView,
  removeCompanionFromDisplaySlot,
  selectCompanionHabitat,
  selectCompanionInstance
} from "./companionHabitat";
export { getDropPresentationCopy } from "./dropPresentation";
export {
  acknowledgeWorldEvidence,
  acknowledgeWorldPostcard,
  featureWorldPostcard,
  getWorldEvidenceLedgerView
} from "./worldEvidence";
export {
  acknowledgeSisterScene,
  getSisterRecognitionView
} from "./sisterRecognition";
export type {
  FirstRouteChoiceOption,
  FirstRouteChoiceSort
} from "./worldAscension";

export interface RunObjectiveActionOptions {
  allowMajorExpedition?: boolean;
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
  next = advanceCompanionBondForElapsed(next, clampedMs);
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
    if (next.expedition.remainingMs <= 0 && next.expedition.routeId) {
      next = finishExpedition(
        next,
        next.expedition.routeId,
        next.expedition.seed
      );
    }
  }

  next = applyAutomation(next, getRunObjective(next));

  return roundState(next);
}

export function applyRunObjectiveAction(
  state: GameState,
  objective: RunObjective = getRunObjective(state),
  options: RunObjectiveActionOptions = {}
): GameState {
  if (objective.availableNow === false) return state;

  if (objective.id.startsWith("visit_") && objective.targetBuildingId) {
    const visited = markBuildingVisited(state, objective.targetBuildingId);
    switch (objective.id) {
      case "visit_greenhouse":
        return pressGlowhouseBiomass(visited);
      case "visit_workshop":
        return getMaxBiomassToPartsBatches(visited) > 0
          ? convertBiomassToParts(visited, 1)
          : visited;
      case "visit_expedition_gate":
        return canStartExpedition(visited, "market_alley_ruins")
          ? startExpedition(visited, "market_alley_ruins")
          : visited;
      case "visit_project_board": {
        const projectId = PROJECT_ORDER.find((candidate) =>
          canCompleteVillageProject(visited, candidate)
        );
        return projectId ? completeVillageProject(visited, projectId) : visited;
      }
      default:
        return visited;
    }
  }

  if (objective.id === "launch_major_expedition") {
    return options.allowMajorExpedition ? completeMajorExpedition(state) : state;
  }

  if (objective.id === "complete_watershed" || objective.id === "reset_watershed") {
    return completeWatershed(state);
  }

  if (
    objective.id === "spend_watershed_mark" &&
    objective.targetWatershedUpgradeId
  ) {
    return purchaseWatershedUpgrade(state, objective.targetWatershedUpgradeId);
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

  if (
    objective.id === "study_signal_archive" &&
    objective.targetSignalArchiveRecordId
  ) {
    return purchaseSignalArchiveRecord(
      state,
      objective.targetSignalArchiveRecordId
    );
  }

  if (
    objective.id === "start_rainline_condition" &&
    objective.targetRainlineConditionId
  ) {
    return startRainlineCondition(state, objective.targetRainlineConditionId);
  }

  if (objective.id === "choose_first_route" && objective.targetRouteId) {
    // Sim executors pick the first route as a safe default; players use the Atlas modal.
    return chooseFirstRoute(state, objective.targetRouteId);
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

export function pressGlowhouseBiomass(state: GameState): GameState {
  if (state.onboarding.firstActionAt.greenhouse !== null) return state;

  const advanced = advanceGame(state, 1000);
  const next = cloneState(advanced);
  next.resources.biomass = Math.max(
    next.resources.biomass,
    OPENING_GROWHOUSE_BIOMASS_PULSE
  );
  markFirstOnboardingAction(next, "greenhouse");
  next.notifications = [
    "Glowhouse starter trays opened: enough biomass is ready for the first supply pack.",
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function markPanelViewed(
  state: GameState,
  panelId: BuildingId
): GameState {
  const affordableCount =
    panelId === "project_board" ? getAffordableProjectCount(state) : 0;
  if (
    state.onboarding.viewedPanelIds.includes(panelId) &&
    state.onboarding.dismissedPanelBadgeCounts[panelId] === affordableCount
  ) {
    return state;
  }

  const viewedPanelIds = state.onboarding.viewedPanelIds.includes(panelId)
    ? state.onboarding.viewedPanelIds
    : [...state.onboarding.viewedPanelIds, panelId];

  return {
    ...state,
    onboarding: {
      ...state.onboarding,
      viewedPanelIds,
      dismissedPanelBadgeCounts: {
        ...state.onboarding.dismissedPanelBadgeCounts,
        [panelId]: affordableCount
      }
    }
  };
}

export function dismissOfflineReport(state: GameState): GameState {
  if (!state.offlineReport) return state;
  return {
    ...state,
    offlineReport: null
  };
}

export function getWorkshopSmartPressPlan(state: GameState): {
  label: string;
  batches: number;
  enabled: boolean;
  reason: string;
} {
  const rates = getRates(state);
  const availableProjectId =
    PROJECT_ORDER.find(
      (projectId) =>
        isVillageProjectUnlocked(state, projectId) &&
        !isVillageProjectCompleted(state, projectId)
    ) ?? null;

  if (availableProjectId) {
    const project = PROJECTS[availableProjectId];
    const partsCost =
      project.cost.find((cost) => cost.resource === "parts")?.amount ?? 0;
    if (partsCost > 0) {
      const missingParts = Math.ceil(
        Math.max(0, partsCost - state.resources.parts)
      );
      const directBiomassCost =
        project.cost.find((cost) => cost.resource === "biomass")?.amount ?? 0;
      const biomassReserved = Math.max(
        0,
        directBiomassCost - state.resources.biomass
      );
      const spendableBiomass = Math.max(
        0,
        state.resources.biomass - biomassReserved
      );
      const affordableBatches = Math.floor(
        spendableBiomass / rates.biomassPerPart
      );
      const batches = Math.min(missingParts, affordableBatches);

      return {
        label: "Press all needed for next project",
        batches,
        enabled: batches > 0,
        reason:
          missingParts <= 0
            ? `${project.shortName} already has the parts it needs.`
            : batches > 0
              ? `Press ${batches} part${batches === 1 ? "" : "s"} for ${project.shortName}.`
              : `Need ${formatShort(
                  Math.max(0, rates.biomassPerPart - spendableBiomass)
                )} more spare biomass for ${project.shortName}.`
      };
    }
  }

  const objective = getRunObjective(state);
  const routeId = objective.targetRouteId;
  if (routeId) {
    const suppliesNeeded = Math.ceil(
      Math.max(
        0,
        (getRouteCost(state, routeId).supplies ?? 0) - state.resources.supplies
      )
    );
    const partsNeeded = Math.ceil(
      Math.max(0, suppliesNeeded * rates.partsPerSupply - state.resources.parts)
    );
    const batches = Math.min(partsNeeded, getMaxBiomassToPartsBatches(state));

    return {
      label: "Press all needed for next route",
      batches,
      enabled: batches > 0,
      reason:
        partsNeeded <= 0
          ? `${ROUTES[routeId].name} already has enough parts for supplies.`
          : batches > 0
            ? `Press ${batches} part${batches === 1 ? "" : "s"} toward ${ROUTES[routeId].name}.`
            : `Need ${formatShort(rates.biomassPerPart)} biomass per part for ${ROUTES[routeId].name}.`
    };
  }

  return {
    label: "No pressing needed",
    batches: 0,
    enabled: false,
    reason: "No project or route needs more parts right now."
  };
}

export function pressWorkshopSmartPlan(state: GameState): GameState {
  const plan = getWorkshopSmartPressPlan(state);
  return plan.enabled ? convertBiomassToParts(state, plan.batches) : state;
}

export interface UsefulWorkshopBatchPlan {
  readonly batches: number;
  readonly enabled: boolean;
  readonly reason: string;
}

export interface UsefulWorkshopBatchOptions {
  readonly selectedRouteId?: RouteId;
}

export function applyOfflineProgress(
  state: GameState,
  elapsedMs: number
): GameState {
  const affordableBefore = getAffordableProjectCount(state);
  const appliedMs = Math.min(elapsedMs, OFFLINE_CAP_MS);
  const next = advanceOfflineProgress(state, appliedMs);
  if (elapsedMs <= 0) return next;
  if (appliedMs < 1000) return next;
  const capped = elapsedMs > OFFLINE_CAP_MS;
  const gains = summarizeResourceGains(state.resources, next.resources);
  const gainSummary =
    gains.length > 0 ? `gained ${gains.join(", ")}` : "gained no resources";
  const expeditionsCompleted = Math.max(
    0,
    countRouteCompletions(next) - countRouteCompletions(state)
  );
  const projectsBecameAffordable = Math.max(
    0,
    getAffordableProjectCount(next) - affordableBefore
  );
  const resourcesCappedTo = getOfflineCappedResources(state, next);
  if (
    !shouldShowOfflineReport({
      appliedMs,
      expeditionsCompleted,
      projectsBecameAffordable,
      resourcesCappedTo
    })
  ) {
    return next;
  }
  const summary = getOfflineReportSummary({
    elapsedMs: appliedMs,
    capped,
    biomassGained: Math.max(0, next.resources.biomass - state.resources.biomass),
    expeditionsCompleted,
    resourcesCappedTo
  });

  return {
    ...next,
    offlineReport: {
      id: `offline-${next.totalElapsedMs}`,
      elapsedMs: appliedMs,
      biomassGained: Math.max(0, next.resources.biomass - state.resources.biomass),
      expeditionsCompleted,
      projectsBecameAffordable,
      resourcesCappedTo,
      summary
    },
    notifications: [
      `While you were away for ${formatElapsed(appliedMs)}${
        capped ? " (capped)" : ""
      }, the village ${gainSummary}.`,
      ...next.notifications
    ].slice(0, 8)
  };
}

const OFFLINE_STEP_MS = 10_000;
const OFFLINE_REPORT_MIN_MS = 60_000;

function advanceOfflineProgress(state: GameState, elapsedMs: number): GameState {
  if (elapsedMs <= 0) return advanceGame(state, elapsedMs, { capOffline: true });

  let next = state;
  let remainingMs = elapsedMs;
  while (remainingMs > 0) {
    const segmentMs = Math.min(
      remainingMs,
      OFFLINE_STEP_MS,
      getMsUntilExpeditionReturn(next)
    );
    next = advanceGame(next, segmentMs);
    remainingMs -= segmentMs;
  }
  return next;
}

function getMsUntilExpeditionReturn(state: GameState): number {
  if (!state.expedition.active) return OFFLINE_STEP_MS;
  const expectedRemainingMs =
    state.expedition.expectedCompletionAtMs > 0
      ? state.expedition.expectedCompletionAtMs - state.totalElapsedMs
      : state.expedition.remainingMs;
  return Math.max(1, expectedRemainingMs);
}

function countRouteCompletions(state: GameState): number {
  return Object.values(state.prestige.lifetimeRouteCompletions).reduce(
    (total, completions) => total + completions,
    0
  );
}

function shouldShowOfflineReport({
  appliedMs,
  expeditionsCompleted,
  projectsBecameAffordable,
  resourcesCappedTo
}: {
  appliedMs: number;
  expeditionsCompleted: number;
  projectsBecameAffordable: number;
  resourcesCappedTo: Partial<Record<ResourceId, number>>;
}): boolean {
  return (
    appliedMs >= OFFLINE_REPORT_MIN_MS ||
    expeditionsCompleted > 0 ||
    projectsBecameAffordable > 0 ||
    Object.keys(resourcesCappedTo).length > 0
  );
}

function getOfflineCappedResources(
  before: GameState,
  after: GameState
): Partial<Record<ResourceId, number>> {
  const cappedResources: Partial<Record<ResourceId, number>> = {};
  for (const resource of Object.keys(after.resources) as ResourceId[]) {
    if (
      isResourceAtCap(resource, after.resources[resource]) &&
      before.resources[resource] < RESOURCE_HARD_CAPS[resource]
    ) {
      cappedResources[resource] = after.resources[resource];
    }
  }
  return cappedResources;
}

function getOfflineReportSummary({
  elapsedMs,
  capped,
  biomassGained,
  expeditionsCompleted,
  resourcesCappedTo
}: {
  elapsedMs: number;
  capped: boolean;
  biomassGained: number;
  expeditionsCompleted: number;
  resourcesCappedTo: Partial<Record<ResourceId, number>>;
}): string {
  const parts: string[] = [];
  if (expeditionsCompleted > 0) {
    parts.push(
      `+${expeditionsCompleted} expedition${
        expeditionsCompleted === 1 ? "" : "s"
      } returned`
    );
  }
  if (biomassGained > 0) {
    parts.push(`+${formatResourceAmount("biomass", biomassGained)} biomass`);
  }
  for (const [resource, amount] of Object.entries(resourcesCappedTo)) {
    parts.push(
      `${RESOURCE_LABELS[resource as ResourceId]} capped at ${formatResourceAmount(
        resource as ResourceId,
        amount ?? 0
      )}`
    );
  }

  const changeSummary = parts.length > 0 ? parts.join(", ") : "no resource gain";
  return `While you were away (${formatElapsed(elapsedMs)}${
    capped ? ", capped" : ""
  }): ${changeSummary}.`;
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

export function getUsefulPartsBatchPlan(
  state: GameState,
  objective: RunObjective,
  options: UsefulWorkshopBatchOptions = {}
): UsefulWorkshopBatchPlan {
  const maxBatches = getMaxBiomassToPartsBatches(state);
  if (maxBatches <= 0) {
    return {
      batches: 0,
      enabled: false,
      reason: `Need ${formatShort(
        Math.max(0, getRates(state).biomassPerPart - state.resources.biomass)
      )} more biomass.`
    };
  }

  const directProgressNeeded = getDirectObjectiveProgressNeeded(
    objective,
    "craft_parts"
  );
  if (directProgressNeeded !== null && objective.targetProjectId) {
    return buildUsefulBatchPlan({
      action: "Press",
      unit: "part",
      needed: directProgressNeeded,
      maxBatches,
      targetLabel: PROJECTS[objective.targetProjectId].shortName
    });
  }

  const routeId = options.selectedRouteId ?? objective.targetRouteId ?? null;
  if (routeId) {
    const routeSuppliesNeeded = getRouteSuppliesNeeded(state, routeId);
    const partsNeeded = Math.ceil(
      Math.max(
        0,
        routeSuppliesNeeded * getRates(state).partsPerSupply -
          state.resources.parts
      )
    );
    const targetLabel = getUsefulBatchTargetLabel(
      objective,
      routeId,
      options.selectedRouteId
    );
    if (partsNeeded > 0) {
      return buildUsefulBatchPlan({
        action: "Press",
        unit: "part",
        needed: partsNeeded,
        maxBatches,
        targetLabel
      });
    }
    return {
      batches: 0,
      enabled: false,
      reason:
        routeSuppliesNeeded > 0
          ? `Pack supplies for ${targetLabel}.`
          : `${targetLabel} already has supplies ready.`
    };
  }

  const progressNeeded = getObjectiveProgressNeeded(objective);
  if (progressNeeded !== null) {
    return buildUsefulBatchPlan({
      action: "Press",
      unit: "part",
      needed: progressNeeded,
      maxBatches,
      targetLabel: objective.progress?.label ?? "the objective"
    });
  }

  return buildUsefulBatchPlan({
    action: "Press",
    unit: "part",
    needed: maxBatches,
    maxBatches,
    targetLabel: "safe stock"
  });
}

export function getUsefulSupplyBatchPlan(
  state: GameState,
  objective: RunObjective,
  options: UsefulWorkshopBatchOptions = {}
): UsefulWorkshopBatchPlan {
  const maxBatches = getMaxPartsToSuppliesBatches(state);
  if (maxBatches <= 0) {
    return {
      batches: 0,
      enabled: false,
      reason: `Need ${formatShort(
        Math.max(0, getRates(state).partsPerSupply - state.resources.parts)
      )} more parts.`
    };
  }

  const directProgressNeeded = getDirectObjectiveProgressNeeded(
    objective,
    "craft_supplies"
  );
  if (directProgressNeeded !== null && objective.targetProjectId) {
    return buildUsefulBatchPlan({
      action: "Pack",
      unit: "supply",
      needed: directProgressNeeded,
      maxBatches,
      targetLabel: PROJECTS[objective.targetProjectId].shortName
    });
  }

  const routeId = options.selectedRouteId ?? objective.targetRouteId ?? null;
  if (routeId) {
    const suppliesNeeded = getRouteSuppliesNeeded(state, routeId);
    if (suppliesNeeded > 0) {
      return buildUsefulBatchPlan({
        action: "Pack",
        unit: "supply",
        needed: suppliesNeeded,
        maxBatches,
        targetLabel: getUsefulBatchTargetLabel(
          objective,
          routeId,
          options.selectedRouteId
        )
      });
    }
    return {
      batches: 0,
      enabled: false,
      reason: `${ROUTES[routeId].name} already has supplies ready.`
    };
  }

  const progressNeeded = getObjectiveProgressNeeded(objective);
  if (progressNeeded !== null) {
    return buildUsefulBatchPlan({
      action: "Pack",
      unit: "supply",
      needed: progressNeeded,
      maxBatches
    });
  }

  return buildUsefulBatchPlan({
    action: "Pack",
    unit: "supply",
    needed: maxBatches,
    maxBatches,
    targetLabel: "safe stock"
  });
}

export function getUsefulPartsBatchCount(
  state: GameState,
  objective: RunObjective,
  options: UsefulWorkshopBatchOptions = {}
): number {
  return getUsefulPartsBatchPlan(state, objective, options).batches;
}

export function getUsefulSupplyBatchCount(
  state: GameState,
  objective: RunObjective,
  options: UsefulWorkshopBatchOptions = {}
): number {
  return getUsefulSupplyBatchPlan(state, objective, options).batches;
}

function getRouteSuppliesNeeded(state: GameState, routeId: RouteId): number {
  return Math.ceil(
    Math.max(
      0,
      (getRouteCost(state, routeId).supplies ?? 0) - state.resources.supplies
    )
  );
}

function getObjectiveProgressNeeded(objective: RunObjective): number | null {
  if (!objective.progress) return null;
  return Math.ceil(
    Math.max(0, objective.progress.required - objective.progress.current)
  );
}

function getDirectObjectiveProgressNeeded(
  objective: RunObjective,
  objectiveId: "craft_parts" | "craft_supplies"
): number | null {
  if (objective.id !== objectiveId || objective.targetRouteId) return null;
  return getObjectiveProgressNeeded(objective);
}

function getUsefulBatchTargetLabel(
  objective: RunObjective,
  routeId: RouteId,
  selectedRouteId: RouteId | undefined
): string {
  if (
    objective.targetProjectId &&
    (!selectedRouteId || selectedRouteId === objective.targetRouteId)
  ) {
    return PROJECTS[objective.targetProjectId].shortName;
  }
  return ROUTES[routeId].name;
}

function buildUsefulBatchPlan({
  action,
  unit,
  needed,
  maxBatches,
  targetLabel = "the objective"
}: {
  readonly action: "Pack" | "Press";
  readonly unit: "part" | "supply";
  readonly needed: number;
  readonly maxBatches: number;
  readonly targetLabel?: string;
}): UsefulWorkshopBatchPlan {
  const batches = Math.min(Math.max(0, Math.ceil(needed)), maxBatches);
  return {
    batches,
    enabled: batches > 0,
    reason:
      batches > 0
        ? `${action} ${formatBatchUnits(unit, batches)} for ${targetLabel}.`
        : `No ${formatBatchUnits(unit, 2)} needed for ${targetLabel}.`
  };
}

function formatBatchUnits(unit: "part" | "supply", count: number): string {
  if (unit === "part") return `${count} part${count === 1 ? "" : "s"}`;
  return `${count} suppl${count === 1 ? "y" : "ies"}`;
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
    case "memory_primer":
      return state.prestige.memoryPrimer.purchasedUpgradeIds.includes(
        condition.upgradeId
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
    case "rainline_condition_active":
      return condition.conditionId
        ? state.prestige.signalArchive.activeConditionId === condition.conditionId
        : state.prestige.signalArchive.activeConditionId !== null;
    case "rainline_condition_completed":
      return state.prestige.signalArchive.completedConditionIds.includes(
        condition.conditionId
      );
    case "route_completed":
      return (
        state.prestige.currentRunRouteCompletions[condition.routeId] >=
        condition.min
      );
    case "route_completions":
      return getCurrentRunRouteCompletionCount(state) >= condition.min;
    case "signal_archive_record":
      return state.prestige.signalArchive.purchasedRecordIds.includes(
        condition.recordId
      );
    case "watershed_seal":
      return (state.prestige.watershed.sealLevels[condition.sealId] ?? 0) > 0;
    case "watershed_ready":
      return getWatershedReadiness(state).isReady;
    case "watershed_completed":
      return (
        state.prestige.watershed.generation >=
        (condition.min ?? Number.NEGATIVE_INFINITY)
      );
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
      state.prestige.currentRunBlueprints >=
        PRESTIGE_REQUIREMENTS.blueprints - 1 ||
      state.prestige.currentRunRouteCompletions.old_arcology_door >=
        PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions - 1)
  );
}

function getAffordableProjectCount(state: GameState): number {
  return PROJECT_ORDER.filter((projectId) =>
    canCompleteVillageProject(state, projectId)
  ).length;
}
