import {
  ARCHIVE_DEPARTURE_ROUTE_MEMORY_BONUS,
  MEMORY_PRIMER_EFFECTS,
  MEMORY_PRIMER_ORDER,
  MEMORY_PRIMER_UPGRADES,
  MAJOR_EXPEDITION_COPY,
  PRESTIGE_CONFIG,
  PRESTIGE_REQUIREMENTS,
  ALL_ROUTE_IDS,
  ROUTES,
  WATERSHED_COPY,
  WATERSHED_CONFIG,
  WATERSHED_ORDER,
  WATERSHED_SEAL_ORDER,
  WATERSHED_SEALS,
  WATERSHED_UPGRADES
} from "./balance";
import { isVillageProjectCompleted } from "./projects";
import {
  completeActiveRainlineCondition,
  getActiveRainlineConditionReward,
  getSignalArchiveRouteMemoryBonus,
  isRainlineConditionRunSatisfied
} from "./signalArchive";
import { unlockCompanionsIfEligible } from "./companions";
import {
  getChargeProjection,
  getLightSoftCapPrestigePreview,
  type ChargeProjection
} from "./lightSoftCap";
import { discoverGreenlineWorldEvidence } from "./worldEvidence";
import {
  cloneMemoryPrimerState,
  cloneRouteCompletions,
  cloneSignalArchiveState,
  cloneWatershedState,
  cloneState,
  createEmptyRouteCompletions,
  createInitialExpeditionState,
  createInitialMemoryPrimerState,
  createInitialResources,
  createInitialUpgrades,
  createInitialVillageProjects,
  formatShort,
  getCurrentRunRouteCompletionCount,
  roundState,
  spendCosts
} from "./state";
import { formatResourceAmount } from "../ui/format";
import type {
  GameState,
  ChargeSpendMode,
  MajorExpeditionReadiness,
  MemoryPrimerState,
  RouteMemoryUpgradeId,
  WatershedSealId,
  WatershedSealStatus,
  WatershedReadiness,
  WatershedUpgradeId
} from "./types";

const WATERSHED_PROGRESS_LABEL = "Major Expeditions this generation";
const WATERSHED_RESET_SUMMARY = [
  "Route memory is washed clean.",
  "Memory Primer purchases are cleared.",
  "Local run resources, normal upgrades, projects, discoveries, and active expeditions reset.",
  "Blueprints, lifetime route records, visited quick access, and Watershed Marks persist."
] as const;

export function getMemoryPrimerUpgradeStatus(state: GameState) {
  return MEMORY_PRIMER_ORDER.map((upgradeId) => {
    const upgrade = MEMORY_PRIMER_UPGRADES[upgradeId];
    const purchased = hasMemoryPrimerUpgrade(state, upgradeId);
    const canPurchase = canPurchaseMemoryPrimerUpgrade(state, upgradeId);
    return {
      ...upgrade,
      effect: getCompoundedMemoryPrimerEffectText(state, upgradeId),
      purchased,
      canPurchase,
      lockReason: purchased ? null : getMemoryPrimerLockReason(state, upgradeId)
    };
  });
}

export function getWatershedStatus(state: GameState): WatershedReadiness & {
  generation: number;
  majorExpeditionsThisGeneration: number;
  revealMajorExpeditions: number;
  requiredMajorExpeditions: number;
  marks: number;
  lifetimeMarks: number;
  canReset: boolean;
} {
  const readiness = getWatershedReadiness(state);
  const watershed = state.prestige.watershed;
  const required = WATERSHED_CONFIG.requiredMajorExpeditions;
  const revealAt = WATERSHED_CONFIG.revealMajorExpeditions;
  return {
    ...readiness,
    generation: watershed.generation,
    majorExpeditionsThisGeneration: watershed.majorExpeditionsThisGeneration,
    revealMajorExpeditions: revealAt,
    requiredMajorExpeditions: required,
    marks: watershed.marks,
    lifetimeMarks: watershed.lifetimeMarks,
    canReset: readiness.isReady
  };
}

export function getWatershedUpgradeStatus(state: GameState) {
  return getWatershedSealStatuses(state);
}

export function getWatershedSealStatuses(
  state: GameState
): WatershedSealStatus[] {
  return WATERSHED_ORDER.map((upgradeId) => {
    const upgrade = WATERSHED_UPGRADES[upgradeId];
    const level = state.prestige.watershed.sealLevels[upgradeId] ?? 0;
    const cost = getWatershedSealCost(state, upgradeId);
    const canPurchase = canPurchaseWatershedSeal(state, upgradeId);
    return {
      ...upgrade,
      level,
      cost,
      purchased: level > 0,
      canPurchase,
      lockReason:
        state.prestige.watershed.lifetimeMarks <= 0
          ? "Hold a Watershed Ceremony first."
          : state.prestige.watershed.marks < cost
            ? `Needs ${cost} Watershed Mark${cost === 1 ? "" : "s"}.`
            : null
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
  let next = cloneState(state);
  const companionsUnlockedBefore = next.companions.unlocked;
  spendCosts(next.resources, [upgrade.cost]);
  next.prestige.memoryPrimer = completeMemoryPrimerUpgrade(
    next.prestige.memoryPrimer,
    upgradeId
  );
  applyMemoryPrimerRunStart(next);
  next = unlockCompanionsIfEligible(next);
  next.notifications = [
    `Route memory learned: ${upgrade.name}. ${getCompoundedMemoryPrimerEffectText(
      next,
      upgradeId
    )}`,
    getMemoryPrimerVisibleEffectNotification(next, upgradeId),
    ...(!companionsUnlockedBefore && next.companions.unlocked
      ? ["Companion habitat awake: Remembered Rows gives visitors a place to return."]
      : []),
    "Route memory is permanent, spendable, and now changes the next run.",
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function canResetWatershedGeneration(state: GameState): boolean {
  return getWatershedReadiness(state).isReady;
}

export function resetWatershedGeneration(state: GameState): GameState {
  return completeWatershed(state);
}

export function completeWatershed(state: GameState): GameState {
  if (!getWatershedReadiness(state).isReady) return state;

  const next = cloneState(state);
  const earnedMarks = calculateWatershedMarkReward(state);
  const watershed = cloneWatershedState(state.prestige.watershed);

  next.resources = {
    ...createInitialResources(),
    routeMemory: 0,
    blueprints: state.resources.blueprints
  };
  next.upgrades = createInitialUpgrades();
  next.discoveries = ["market_alley_ruins"];
  next.villageProjects = createInitialVillageProjects();
  next.expedition = createInitialExpeditionState();
  next.prestige = {
    ...next.prestige,
    currentRunBlueprints: 0,
    currentRunRouteCompletions: createEmptyRouteCompletions(),
    lifetimeRouteCompletions: cloneRouteCompletions(
      state.prestige.lifetimeRouteCompletions
    ),
    memoryPrimer: createInitialMemoryPrimerState(),
    watershed: {
      ...watershed,
      generation: watershed.generation + 1,
      majorExpeditionsThisGeneration: 0,
      marks: watershed.marks + earnedMarks,
      lifetimeMarks: watershed.lifetimeMarks + earnedMarks,
      lastCompletedAtMs: state.totalElapsedMs
    },
    signalArchive: cloneSignalArchiveState(state.prestige.signalArchive)
  };
  const withEvidence =
    state.prestige.watershed.lifetimeMarks <= 0
      ? discoverGreenlineWorldEvidence(next)
      : next;
  withEvidence.notifications = [
    `Watershed Ceremony complete. The Lantern Gate keeps ${earnedMarks} new Watershed Mark${
      earnedMarks === 1 ? "" : "s"
    }.`,
    "Route memory washed clean. The generation mark remains.",
    ...state.notifications
  ].slice(0, 8);
  withEvidence.automation = {
    ...withEvidence.automation,
    autoPressParts: false,
    autoPackSupplies: false,
    autoRepeatRouteId: null
  };
  return roundState(withEvidence);
}

export function canPurchaseWatershedUpgrade(
  state: GameState,
  upgradeId: WatershedUpgradeId
): boolean {
  return canPurchaseWatershedSeal(state, upgradeId);
}

export function canPurchaseWatershedSeal(
  state: GameState,
  sealId: WatershedSealId
): boolean {
  return (
    state.prestige.watershed.lifetimeMarks > 0 &&
    state.prestige.watershed.marks >= getWatershedSealCost(state, sealId)
  );
}

export function purchaseWatershedUpgrade(
  state: GameState,
  upgradeId: WatershedUpgradeId
): GameState {
  return purchaseWatershedSeal(state, upgradeId);
}

export function purchaseWatershedSeal(
  state: GameState,
  sealId: WatershedSealId
): GameState {
  if (!canPurchaseWatershedSeal(state, sealId)) return state;

  const seal = WATERSHED_SEALS[sealId];
  const cost = getWatershedSealCost(state, sealId);
  const next = cloneState(state);
  next.prestige.watershed = {
    ...next.prestige.watershed,
    marks: next.prestige.watershed.marks - cost,
    sealLevels: {
      ...next.prestige.watershed.sealLevels,
      [sealId]: (next.prestige.watershed.sealLevels[sealId] ?? 0) + 1
    }
  };
  next.notifications = [
    `Watershed Mark set: ${seal.name}. ${seal.effect}`,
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

export function getWatershedPrimerEffectMultiplier(state: GameState): number {
  return getWatershedGenerationMultiplier(state);
}

export function getWatershedRouteMemoryRewardMultiplier(
  state: GameState
): number {
  return getWatershedGenerationMultiplier(state);
}

export function getRememberedRowsBiomassMultiplier(state: GameState): number {
  if (!hasMemoryPrimerUpgrade(state, "remembered_rows")) return 1;
  return (
    1 +
    (MEMORY_PRIMER_EFFECTS.rememberedRowsBiomassMultiplier - 1) *
      getWatershedPrimerEffectMultiplierForUpgrade(state, "remembered_rows")
  );
}

export function getLanternRecallSpeedBonus(state: GameState): number {
  return hasMemoryPrimerUpgrade(state, "lantern_recall")
    ? MEMORY_PRIMER_EFFECTS.lanternRecallSpeedBonus *
        getWatershedPrimerEffectMultiplierForUpgrade(state, "lantern_recall")
    : 0;
}

export function getSkylightSeedCacheBiomassMultiplier(
  state: GameState
): number {
  if (!hasMemoryPrimerUpgrade(state, "skylight_seed_cache")) return 1;
  return (
    1 +
    (MEMORY_PRIMER_EFFECTS.skylightSeedCacheBiomassMultiplier - 1) *
      getBoundedSlice011BPrimerScale(state, "skylight_seed_cache")
  );
}

export function getDockhandReturnDrillSpeedBonus(state: GameState): number {
  return hasMemoryPrimerUpgrade(state, "dockhand_return_drill")
    ? MEMORY_PRIMER_EFFECTS.dockhandReturnDrillSpeedBonus *
        getBoundedSlice011BPrimerScale(state, "dockhand_return_drill")
    : 0;
}

export function getSalvageHabitsScrapFloor(state: GameState): number {
  return hasMemoryPrimerUpgrade(state, "salvage_habits")
    ? Math.ceil(
        MEMORY_PRIMER_EFFECTS.salvageHabitsScrap *
          getWatershedPrimerEffectMultiplierForUpgrade(state, "salvage_habits")
      )
    : 0;
}

export function getSolderLabelHabitPartsFloor(state: GameState): number {
  return hasMemoryPrimerUpgrade(state, "solder_label_habit")
    ? Math.ceil(
        MEMORY_PRIMER_EFFECTS.solderLabelHabitParts *
          getBoundedSlice011BPrimerScale(state, "solder_label_habit")
      )
    : 0;
}

export function getArchiveMarginCodesRouteMemoryBonus(
  state: GameState
): number {
  return hasMemoryPrimerUpgrade(state, "archive_margin_codes")
    ? Math.max(
        1,
        Math.floor(
          MEMORY_PRIMER_EFFECTS.archiveMarginCodesRouteMemory *
            getBoundedSlice011BPrimerScale(state, "archive_margin_codes")
        )
      )
    : 0;
}

export function getRainlinePostcardRoutineRouteDataMultiplier(
  state: GameState
): number {
  if (!hasMemoryPrimerUpgrade(state, "rainline_postcard_routine")) return 1;
  return (
    1 +
    (MEMORY_PRIMER_EFFECTS.rainlinePostcardRoutineRouteDataMultiplier - 1) *
      getBoundedSlice011BPrimerScale(state, "rainline_postcard_routine")
  );
}

export function getRainTickIndexSpeedBonus(state: GameState): number {
  return hasMemoryPrimerUpgrade(state, "rain_tick_index")
    ? MEMORY_PRIMER_EFFECTS.rainTickIndexSpeedBonus *
        getBoundedLatePrimerScale(state, "rain_tick_index")
    : 0;
}

export function getCrewLanternChecklistSuppliesFloor(
  state: GameState
): number {
  return hasMemoryPrimerUpgrade(state, "crew_lantern_checklist")
    ? Math.ceil(
        MEMORY_PRIMER_EFFECTS.crewLanternChecklistSupplies *
          getBoundedLatePrimerScale(state, "crew_lantern_checklist")
      )
    : 0;
}

export function getMudprintSortingRitualRouteDataMultiplier(
  state: GameState
): number {
  if (!hasMemoryPrimerUpgrade(state, "mudprint_sorting_ritual")) return 1;
  return (
    1 +
    (MEMORY_PRIMER_EFFECTS.mudprintSortingRitualRouteDataMultiplier - 1) *
      getBoundedLatePrimerScale(state, "mudprint_sorting_ritual")
  );
}

export function getMudprintSortingRitualRouteMemoryBonus(
  state: GameState
): number {
  return hasMemoryPrimerUpgrade(state, "mudprint_sorting_ritual")
    ? Math.max(
        1,
        Math.floor(
          MEMORY_PRIMER_EFFECTS.mudprintSortingRitualRouteMemory *
            getBoundedLatePrimerScale(state, "mudprint_sorting_ritual")
        )
      )
    : 0;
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
    (routeDataComplete || blueprintsComplete || oldArcologyDoorComplete) &&
    isRainlineConditionRunSatisfied(state);
  const conditionReward = getActiveRainlineConditionReward(state);
  const chargeProjection = getChargeProjection(state);

  return {
    isReady,
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: isReady ? calculateRouteMemoryReward(state) : 0
      },
      {
        resource: "charge",
        amount: isReady ? chargeProjection.projectedMint : 0
      },
      ...conditionReward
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
      },
      {
        id: "rainlineCondition",
        label: "Active Rainline Condition constraint",
        current: isRainlineConditionRunSatisfied(state),
        required: true,
        complete: isRainlineConditionRunSatisfied(state)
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

export function getMajorExpeditionPreview(state: GameState) {
  return getPrestigePreview(state);
}

export function canCompleteMajorExpedition(state: GameState): boolean {
  if (state.prestige.runs === 0) {
    return (
      state.prestige.currentRunRouteCompletions.old_arcology_door >=
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
    );
  }

  return isRainlineConditionRunSatisfied(state) && (
    state.resources.routeData >= PRESTIGE_REQUIREMENTS.routeData ||
    state.prestige.currentRunBlueprints >= PRESTIGE_REQUIREMENTS.blueprints ||
    state.prestige.currentRunRouteCompletions.old_arcology_door >=
      PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
  );
}

export function calculateRouteMemoryReward(
  state: GameState,
  options: { readonly chargeSpendMode?: ChargeSpendMode } = {}
): number {
  const rewardBeforeCharge =
    calculateBaseRouteMemoryReward(state) +
    getLightSoftCapPrestigePreview(state).projectedReward;
  const chargeProjection = getChargeProjection(state, {
    spendMode: options.chargeSpendMode
  });
  return Math.max(
    1,
    Math.floor(rewardBeforeCharge * chargeProjection.routeMemoryRewardMultiplier)
  );
}

export function calculateBaseRouteMemoryReward(state: GameState): number {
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

  const baseReward =
    reward.baseRouteMemory +
    Math.floor(state.resources.routeData / reward.routeDataPerMemory) +
    Math.floor(state.prestige.currentRunBlueprints * reward.blueprintValue) +
    Math.floor(currentRunCompletions / reward.routeCompletionsPerMemory) +
    Math.floor(
      arcologyDoorCompletions / reward.oldArcologyDoorCompletionsPerMemory
    ) +
    archiveBonus +
    getArchiveMarginCodesRouteMemoryBonus(state) +
    getMudprintSortingRitualRouteMemoryBonus(state) +
    getSignalArchiveRouteMemoryBonus(state);

  return Math.max(
    1,
    Math.floor(baseReward * getWatershedRouteMemoryRewardMultiplier(state))
  );
}

export function completeMajorExpedition(state: GameState): GameState {
  if (!canCompleteMajorExpedition(state)) {
    return state;
  }

  const gainedMemory = calculateRouteMemoryReward(state);
  const chargeProjection = getChargeProjection(state);
  const isFirstMajorExpedition = state.prestige.runs === 0;
  let next = clearRunScopedStateForMajorExpedition(
    state,
    gainedMemory,
    chargeProjection
  );
  const completedConditionId = state.prestige.signalArchive.activeConditionId;
  next = completeActiveRainlineCondition(next);
  const watershedReady = canResetWatershedGeneration(next);

  next.notifications = [
    MAJOR_EXPEDITION_COPY.departureNotification,
    ...(completedConditionId
      ? ["The active Rainline Condition paid out through the Signal Archive."]
      : []),
    ...(next.prestige.watershed.majorExpeditionsThisGeneration ===
    WATERSHED_CONFIG.revealMajorExpeditions
      ? [
          `The Watershed ledger appears above the route-memory notes. ${formatShort(
            WATERSHED_CONFIG.requiredMajorExpeditions -
              WATERSHED_CONFIG.revealMajorExpeditions
          )} more Major Expeditions can close this generation.`
        ]
      : []),
    ...(isFirstMajorExpedition
      ? [
          `First Major Expedition returned with ${formatResourceAmount(
            "routeMemory",
            gainedMemory
          )} route memory remembered by Rainline Commons.`,
          chargeReturnMarkerText(chargeProjection),
          routeMemoryReadyNotification(),
          firstMajorExpeditionSummary(state),
          firstMajorExpeditionReturnMarkerText(gainedMemory)
        ]
      : [
          `Major Expedition returned with ${formatResourceAmount(
            "routeMemory",
            gainedMemory
          )} route memory remembered by Rainline Commons.`,
          chargeReturnMarkerText(chargeProjection),
          routeMemoryReadyNotification(),
          "Rainline Commons folds the new route memory into the gate map.",
          ...(watershedReady
            ? [
                "The Watershed ledger is full: close this generation before spending the next route-memory routine."
              ]
            : [])
        ]),
    "Blueprints stayed pinned under waterproof magnets while local projects, route data, and normal upgrades reset.",
    ...state.notifications
  ].slice(0, 8);
  return roundState(next);
}

function clearRunScopedStateForMajorExpedition(
  state: GameState,
  gainedMemory: number,
  chargeProjection: ChargeProjection
): GameState {
  const next = cloneState(state);

  next.resources = {
    ...createInitialResources(),
    routeMemory: state.resources.routeMemory + gainedMemory,
    blueprints: state.resources.blueprints,
    charge: chargeProjection.retainedChargeAfterReset
  };
  next.upgrades = createInitialUpgrades();
  next.discoveries = ["market_alley_ruins"];
  next.villageProjects = createInitialVillageProjects();
  next.expedition = createInitialExpeditionState();
  next.prestige = {
    ...next.prestige,
    runs: state.prestige.runs + 1,
    currentRunBlueprints: 0,
    currentRunRouteCompletions: createEmptyRouteCompletions(),
    lifetimeRouteCompletions: cloneRouteCompletions(
      state.prestige.lifetimeRouteCompletions
    ),
    memoryPrimer: cloneMemoryPrimerState(state.prestige.memoryPrimer),
    watershed: {
      ...cloneWatershedState(state.prestige.watershed),
      majorExpeditionsThisGeneration:
        state.prestige.watershed.majorExpeditionsThisGeneration + 1
    },
    signalArchive: cloneSignalArchiveState(state.prestige.signalArchive)
  };
  applyMemoryPrimerRunStart(next);
  return next;
}

export function setChargeSpendMode(
  state: GameState,
  spendMode: ChargeSpendMode
): GameState {
  if (state.chargePlan.spendMode === spendMode) return state;
  const next = cloneState(state);
  next.chargePlan = { spendMode };
  next.notifications = [
    spendMode === "route_memory_catalyst"
      ? "Charge plan set: spend departure Charge through the route-memory catalyst."
      : "Charge plan set: bank departure Charge after the Major Expedition.",
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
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
    return `Need ${formatResourceAmount("routeMemory", cost)} route memory.`;
  }
  return null;
}

function completeMemoryPrimerUpgrade(
  memoryPrimer: MemoryPrimerState,
  upgradeId: RouteMemoryUpgradeId
): MemoryPrimerState {
  return cloneMemoryPrimerState({
    purchasedUpgradeIds: [...memoryPrimer.purchasedUpgradeIds, upgradeId]
  });
}

function applyMemoryPrimerRunStart(state: GameState): void {
  const scrapFloor = getSalvageHabitsScrapFloor(state);
  if (scrapFloor > 0) {
    state.resources.scrap = Math.max(state.resources.scrap, scrapFloor);
  }

  const partsFloor = getSolderLabelHabitPartsFloor(state);
  if (partsFloor > 0) {
    state.resources.parts = Math.max(state.resources.parts, partsFloor);
  }

  const suppliesFloor = getCrewLanternChecklistSuppliesFloor(state);
  if (suppliesFloor > 0) {
    state.resources.supplies = Math.max(state.resources.supplies, suppliesFloor);
  }
}

function getMemoryPrimerVisibleEffectNotification(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): string {
  switch (upgradeId) {
    case "remembered_rows":
      return "Visible now: Glowhouse biomass production is higher, and Solder Nook can auto-press needed parts.";
    case "lantern_recall":
      return "Visible now: Lantern Gate route timers are shorter for every crew.";
    case "salvage_habits":
      return `Visible now: the run recovers to at least ${formatResourceAmount(
        "scrap",
        getSalvageHabitsScrapFloor(state)
      )} scrap, and Solder Nook can auto-pack supplies.`;
    case "skylight_seed_cache":
      return "Visible now: Glowhouse seed trays keep a small growth advantage after each return.";
    case "dockhand_return_drill":
      return "Visible now: Lantern Gate crews keep a modest route-timer advantage after each return.";
    case "solder_label_habit":
      return `Visible now: future runs recover to at least ${formatResourceAmount(
        "parts",
        getSolderLabelHabitPartsFloor(state)
      )} parts.`;
    case "archive_margin_codes":
      return "Visible now: Major Expedition route-memory rewards keep a small archive-margin bonus.";
    case "rainline_postcard_routine":
      return "Visible now: route-data returns keep a small postcard-planning bonus.";
    case "rain_tick_index":
      return "Visible now: Lantern Gate crews keep a small rain-tick route-timer advantage.";
    case "crew_lantern_checklist":
      return `Visible now: future runs recover to at least ${formatResourceAmount(
        "supplies",
        getCrewLanternChecklistSuppliesFloor(state)
      )} supplies.`;
    case "mudprint_sorting_ritual":
      return "Visible now: route-data returns and Major Expedition rewards keep a small mudprint-sorting bonus.";
  }
}

function routeMemoryReadyNotification(): string {
  return "Route memory is ready at the Lantern Gate. Spend it before the next run settles into routine.";
}

function chargeReturnMarkerText(chargeProjection: ChargeProjection): string {
  if (chargeProjection.projectedMint <= 0) {
    return "Charge stayed quiet because Light pressure was below the soft-cap bridge.";
  }

  const spendCopy =
    chargeProjection.catalystChargeSpent > 0
      ? `; ${formatResourceAmount(
          "charge",
          chargeProjection.catalystChargeSpent
        )} routed through the route-memory catalyst`
      : "";
  return `Charge minted: +${formatResourceAmount(
    "charge",
    chargeProjection.projectedMint
  )}${spendCopy}. Banked Charge after return: ${formatResourceAmount(
    "charge",
    chargeProjection.retainedChargeAfterReset
  )}.`;
}

function firstMajorExpeditionSummary(state: GameState): string {
  const completedRouteNames = ALL_ROUTE_IDS.filter(
    (routeId) => state.prestige.currentRunRouteCompletions[routeId] > 0
  ).map((routeId) => ROUTES[routeId].name);
  const routeList =
    completedRouteNames.length > 0
      ? completedRouteNames.join(", ")
      : "the routes that got you here";

  return `First return summary: ${formatShort(
    getCurrentRunRouteCompletionCount(state)
  )} route clears, ${formatResourceAmount(
    "blueprints",
    state.prestige.currentRunBlueprints
  )} blueprints, and ${formatResourceAmount(
    "routeData",
    state.resources.routeData
  )} route data turned into a remembered path through ${routeList}.`;
}

function firstMajorExpeditionReturnMarkerText(gainedMemory: number): string {
  return `A rainline marker now burns beside the Lantern Gate with ${formatResourceAmount(
    "routeMemory",
    gainedMemory
  )} route memory etched into permanent village remembrance. The next run starts familiar, not empty.`;
}

function getCompoundedMemoryPrimerEffectText(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): string {
  if (getWatershedSealLevelTotal(state) <= 0) {
    return MEMORY_PRIMER_UPGRADES[upgradeId].effect;
  }

  switch (upgradeId) {
    case "remembered_rows":
      return `Biomass production is ${formatShort(
        (getRememberedRowsBiomassMultiplier({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "remembered_rows"
            )
          }
        }) -
          1) *
          100
      )}% stronger on future runs and Solder Nook can auto-press needed parts.`;
    case "lantern_recall":
      return `Expedition crews are ${formatShort(
        getLanternRecallSpeedBonus({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "lantern_recall"
            )
          }
        }) * 100
      )}% faster on future runs.`;
    case "salvage_habits":
      return `Each run starts with ${formatResourceAmount(
        "scrap",
        getSalvageHabitsScrapFloor({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "salvage_habits"
            )
          }
        })
      )} scrap and Solder Nook can keep supplies packed to a target.`;
    case "skylight_seed_cache":
      return `Biomass production is ${formatShort(
        (getSkylightSeedCacheBiomassMultiplier({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "skylight_seed_cache"
            )
          }
        }) -
          1) *
          100
      )}% stronger on future runs.`;
    case "dockhand_return_drill":
      return `Expedition crews are ${formatShort(
        getDockhandReturnDrillSpeedBonus({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "dockhand_return_drill"
            )
          }
        }) * 100
      )}% faster on future runs.`;
    case "solder_label_habit":
      return `Each run starts with ${formatResourceAmount(
        "parts",
        getSolderLabelHabitPartsFloor({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "solder_label_habit"
            )
          }
        })
      )} parts.`;
    case "archive_margin_codes":
      return `Major Expedition route-memory rewards gain ${formatResourceAmount(
        "routeMemory",
        getArchiveMarginCodesRouteMemoryBonus({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "archive_margin_codes"
            )
          }
        })
      )}.`;
    case "rainline_postcard_routine":
      return `Route-data rewards are ${formatShort(
        (getRainlinePostcardRoutineRouteDataMultiplier({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "rainline_postcard_routine"
            )
          }
        }) -
          1) *
          100
      )}% stronger on future runs.`;
    case "rain_tick_index":
      return `Expedition crews are ${formatShort(
        getRainTickIndexSpeedBonus({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "rain_tick_index"
            )
          }
        }) * 100
      )}% faster on future runs.`;
    case "crew_lantern_checklist":
      return `Each run starts with ${formatResourceAmount(
        "supplies",
        getCrewLanternChecklistSuppliesFloor({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "crew_lantern_checklist"
            )
          }
        })
      )} supplies.`;
    case "mudprint_sorting_ritual":
      return `Route-data rewards are ${formatShort(
        (getMudprintSortingRitualRouteDataMultiplier({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "mudprint_sorting_ritual"
            )
          }
        }) -
          1) *
          100
      )}% stronger and Major Expedition rewards gain ${formatResourceAmount(
        "routeMemory",
        getMudprintSortingRitualRouteMemoryBonus({
          ...state,
          prestige: {
            ...state.prestige,
            memoryPrimer: completeMemoryPrimerUpgrade(
              state.prestige.memoryPrimer,
              "mudprint_sorting_ritual"
            )
          }
        })
      )}.`;
  }
}

export function getWatershedSealCost(
  state: GameState,
  sealId: WatershedSealId
): number {
  return (state.prestige.watershed.sealLevels[sealId] ?? 0) + 1;
}

export function getWatershedGenerationMultiplier(state: GameState): number {
  return (
    1 +
    state.prestige.watershed.lifetimeMarks *
      WATERSHED_CONFIG.generationMultiplierPerLifetimeMark
  );
}

export function getPrimerWatershedScale(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): number {
  const matchingSealId = WATERSHED_SEAL_ORDER.find(
    (sealId) => WATERSHED_SEALS[sealId].primerId === upgradeId
  );
  const sealLevel = matchingSealId
    ? getWatershedSealLevel(state, matchingSealId)
    : 0;

  return (
    getWatershedGenerationMultiplier(state) *
    (1 + sealLevel * WATERSHED_CONFIG.sealPrimerBonusPerLevel)
  );
}

function getWatershedPrimerEffectMultiplierForUpgrade(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): number {
  return getPrimerWatershedScale(state, upgradeId);
}

function getBoundedSlice011BPrimerScale(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): number {
  return Math.min(2.25, getWatershedPrimerEffectMultiplierForUpgrade(state, upgradeId));
}

function getBoundedLatePrimerScale(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): number {
  return Math.min(2.25, getWatershedPrimerEffectMultiplierForUpgrade(state, upgradeId));
}

export function getWatershedSealLevel(
  state: GameState,
  sealId: WatershedSealId
): number {
  return state.prestige.watershed.sealLevels[sealId] ?? 0;
}

export function calculateWatershedMarkReward(state: GameState): number {
  return Math.floor(
    state.prestige.watershed.majorExpeditionsThisGeneration /
      WATERSHED_CONFIG.requiredMajorExpeditions
  );
}

export function getWatershedReadiness(state: GameState): WatershedReadiness {
  const current = state.prestige.watershed.majorExpeditionsThisGeneration;
  const required = WATERSHED_CONFIG.requiredMajorExpeditions;
  const isRevealed =
    state.prestige.watershed.generation > 0 ||
    state.prestige.watershed.lifetimeMarks > 0 ||
    current >= WATERSHED_CONFIG.revealMajorExpeditions;
  const marks = calculateWatershedMarkReward(state);
  const isReady = isRevealed && marks > 0 && !state.expedition.active;

  return {
    isRevealed,
    isReady,
    progress: {
      current: Math.min(current, required),
      required,
      label: WATERSHED_PROGRESS_LABEL
    },
    rewardPreview: {
      marks,
      lifetimeMarksAfter: state.prestige.watershed.lifetimeMarks + marks
    },
    resetSummary: [...WATERSHED_RESET_SUMMARY],
    effectPreview: [
      `Generation multiplier: x${formatShort(
        getWatershedGenerationMultiplier(state)
      )}`,
      `After ceremony: x${formatShort(
        1 +
          (state.prestige.watershed.lifetimeMarks + marks) *
            WATERSHED_CONFIG.generationMultiplierPerLifetimeMark
      )}`
    ],
    lockReason: isReady
      ? null
      : isRevealed
        ? `${Math.max(0, required - current)} more Major Expedition${
            required - current === 1 ? "" : "s"
          } to mark this Watershed.`
        : "Keep launching Major Expeditions."
  };
}

function getWatershedSealLevelTotal(state: GameState): number {
  return WATERSHED_ORDER.reduce(
    (sum, sealId) => sum + (state.prestige.watershed.sealLevels[sealId] ?? 0),
    0
  );
}
