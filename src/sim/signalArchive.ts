import {
  RAINLINE_CONDITIONS,
  RAINLINE_CONDITION_ORDER,
  MEMORY_PRIMER_UPGRADES,
  SIGNAL_ARCHIVE_EFFECTS,
  SIGNAL_ARCHIVE_ORDER,
  SIGNAL_ARCHIVE_RECORDS,
  WATERSHED_SEALS
} from "./balance";
import {
  canAffordCosts,
  cloneSignalArchiveState,
  cloneState,
  formatShort,
  getCurrentRunRouteCompletionCount,
  roundState,
  spendCosts
} from "./state";
import { formatResourceAmount } from "../ui/format";
import type {
  GameState,
  RainlineConditionId,
  RainlineConditionStatus,
  ResourceId,
  RouteId,
  SignalArchiveRecordId,
  SignalArchiveRecordStatus
} from "./types";

export function getSignalArchiveRecordStatus(
  state: GameState
): SignalArchiveRecordStatus[] {
  return SIGNAL_ARCHIVE_ORDER.map((recordId) => {
    const record = SIGNAL_ARCHIVE_RECORDS[recordId];
    const purchased = hasSignalArchiveRecord(state, recordId);
    const lockReason = purchased
      ? null
      : getSignalArchiveRecordLockReason(state, recordId);
    return {
      ...record,
      purchased,
      canPurchase: !purchased && lockReason === null,
      lockReason
    };
  });
}

export function canPurchaseSignalArchiveRecord(
  state: GameState,
  recordId: SignalArchiveRecordId
): boolean {
  return getSignalArchiveRecordLockReason(state, recordId) === null;
}

export function purchaseSignalArchiveRecord(
  state: GameState,
  recordId: SignalArchiveRecordId
): GameState {
  if (!canPurchaseSignalArchiveRecord(state, recordId)) return state;

  const record = SIGNAL_ARCHIVE_RECORDS[recordId];
  const next = cloneState(state);
  spendCosts(next.resources, record.cost);
  next.prestige.signalArchive = cloneSignalArchiveState({
    ...next.prestige.signalArchive,
    purchasedRecordIds: [
      ...next.prestige.signalArchive.purchasedRecordIds,
      recordId
    ]
  });
  next.notifications = [
    `Signal Archive filed: ${record.name}. ${record.effect}`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function hasSignalArchiveRecord(
  state: GameState,
  recordId: SignalArchiveRecordId
): boolean {
  return (
    state.prestige.signalArchive?.purchasedRecordIds.includes(recordId) ?? false
  );
}

export function getNextPurchasableSignalArchiveRecordId(
  state: GameState
): SignalArchiveRecordId | null {
  return (
    getSignalArchiveRecordStatus(state).find((record) => record.canPurchase)
      ?.id ?? null
  );
}

export function getRainlineConditionStatus(
  state: GameState
): RainlineConditionStatus[] {
  return RAINLINE_CONDITION_ORDER.map((conditionId) => {
    const condition = RAINLINE_CONDITIONS[conditionId];
    const unlocked = hasSignalArchiveRecord(state, condition.requiresRecordId);
    const active = state.prestige.signalArchive.activeConditionId === conditionId;
    const completed =
      state.prestige.signalArchive.completedConditionIds.includes(conditionId);
    const lockReason = getRainlineConditionLockReason(state, conditionId);
    return {
      ...condition,
      unlocked,
      active,
      completed,
      canStart: lockReason === null,
      lockReason
    };
  });
}

export function canStartRainlineCondition(
  state: GameState,
  conditionId: RainlineConditionId
): boolean {
  return getRainlineConditionLockReason(state, conditionId) === null;
}

export function startRainlineCondition(
  state: GameState,
  conditionId: RainlineConditionId
): GameState {
  if (!canStartRainlineCondition(state, conditionId)) return state;

  const condition = RAINLINE_CONDITIONS[conditionId];
  const next = cloneState(state);
  next.prestige.signalArchive = cloneSignalArchiveState({
    ...next.prestige.signalArchive,
    activeConditionId: conditionId
  });
  next.notifications = [
    `Rainline Condition set: ${condition.name}. ${condition.constraint}`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function hasActiveRainlineCondition(
  state: GameState,
  conditionId: RainlineConditionId
): boolean {
  return state.prestige.signalArchive.activeConditionId === conditionId;
}

export function getActiveRainlineConditionReward(state: GameState) {
  const conditionId = state.prestige.signalArchive.activeConditionId;
  if (!conditionId) return [];
  return RAINLINE_CONDITIONS[conditionId].rewardPreview;
}

export function completeActiveRainlineCondition(
  state: GameState
): GameState {
  const conditionId = state.prestige.signalArchive.activeConditionId;
  if (!conditionId) return state;

  const next = cloneState(state);
  const condition = RAINLINE_CONDITIONS[conditionId];
  for (const reward of condition.rewardPreview) {
    next.resources[reward.resource] += reward.amount;
  }
  next.prestige.signalArchive = cloneSignalArchiveState({
    ...next.prestige.signalArchive,
    activeConditionId: null,
    completedConditionIds: [
      ...next.prestige.signalArchive.completedConditionIds,
      conditionId
    ]
  });
  next.notifications = [
    `Rainline Condition mastered: ${condition.name}. ${condition.reward}`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function getSignalArchiveRouteMemoryBonus(state: GameState): number {
  if (!hasSignalArchiveRecord(state, "rainline_markers")) return 0;

  return (
    SIGNAL_ARCHIVE_EFFECTS.rainlineMarkersFlatRouteMemory +
    Math.floor(
      getLifetimeRouteCompletionCount(state) /
        SIGNAL_ARCHIVE_EFFECTS.rainlineMarkersLifetimeClearsPerMemory
    ) +
    getConditionLedgerRouteMemoryBonus(state)
  );
}

export function getSignalArchiveAutomationSupplyTargetBonus(
  state: GameState
): number {
  return hasSignalArchiveRecord(state, "ration_schedule")
    ? SIGNAL_ARCHIVE_EFFECTS.rationScheduleSupplyTargetBonus
    : 0;
}

export function getSignalArchiveRouteDataRewardMultiplier(
  state: GameState
): number {
  return hasSignalArchiveRecord(state, "floodplain_notches")
    ? SIGNAL_ARCHIVE_EFFECTS.floodplainNotchesRouteDataMultiplier
    : 1;
}

export function getSignalArchiveExpeditionSpeedBonus(state: GameState): number {
  return hasSignalArchiveRecord(state, "backup_beacon_protocol")
    ? SIGNAL_ARCHIVE_EFFECTS.backupBeaconProtocolSpeedBonus
    : 0;
}

export function getSignalArchiveReadinessLabel(state: GameState): string {
  if (hasSignalArchiveRecord(state, "dry_map_index")) {
    return "Archive-backed paths: route data, blueprints, or Old Arcology clears.";
  }
  return "Later-run paths: route data, blueprints, or Old Arcology clears.";
}

export function getRainlineConditionOldDoorLockReason(
  state: GameState
): string | null {
  if (!hasActiveRainlineCondition(state, "switchyard_blackout")) return null;

  const required =
    SIGNAL_ARCHIVE_EFFECTS.switchyardBlackoutRequiredSwitchyardClears;
  const current =
    state.prestige.currentRunRouteCompletions.neon_drain_switchyard;
  if (current >= required) return null;

  return `Switchyard Blackout needs ${formatShort(
    required - current
  )} more Neon Drain Switchyard clears before Old Arcology Door.`;
}

export function getRainlineConditionSupplyCostMultiplier(
  state: GameState
): number {
  if (hasActiveRainlineCondition(state, "mirror_lane_echoes")) {
    return SIGNAL_ARCHIVE_EFFECTS.mirrorLaneEchoesSupplyMultiplier;
  }

  if (hasActiveRainlineCondition(state, "seal_weight")) {
    return SIGNAL_ARCHIVE_EFFECTS.sealWeightSupplyMultiplier;
  }

  if (hasActiveRainlineCondition(state, "orchard_overflow")) {
    return SIGNAL_ARCHIVE_EFFECTS.orchardOverflowSupplyMultiplier;
  }

  return hasActiveRainlineCondition(state, "thin_supplies")
    ? SIGNAL_ARCHIVE_EFFECTS.thinSuppliesSupplyMultiplier
    : 1;
}

export function getRainlineConditionRouteDurationMultiplier(
  state: GameState
): number {
  if (hasActiveRainlineCondition(state, "pumpworks_backwash")) {
    return SIGNAL_ARCHIVE_EFFECTS.pumpworksBackwashDurationMultiplier;
  }

  if (hasActiveRainlineCondition(state, "primer_fog")) {
    return SIGNAL_ARCHIVE_EFFECTS.primerFogDurationMultiplier;
  }

  if (hasActiveRainlineCondition(state, "bridge_crosswind")) {
    return SIGNAL_ARCHIVE_EFFECTS.bridgeCrosswindDurationMultiplier;
  }

  if (hasActiveRainlineCondition(state, "observatory_downpour")) {
    return SIGNAL_ARCHIVE_EFFECTS.observatoryDownpourDurationMultiplier;
  }

  return hasActiveRainlineCondition(state, "flood_season")
    ? SIGNAL_ARCHIVE_EFFECTS.floodSeasonDurationMultiplier
    : 1;
}

export function getRainlineConditionRouteRewardMultiplier(
  state: GameState,
  resource: ResourceId
): number {
  return resource === "routeData" &&
    hasActiveRainlineCondition(state, "flood_season")
    ? SIGNAL_ARCHIVE_EFFECTS.floodSeasonRouteDataMultiplier
    : resource === "routeData" &&
        hasActiveRainlineCondition(state, "pumpworks_backwash")
      ? SIGNAL_ARCHIVE_EFFECTS.pumpworksBackwashRouteDataMultiplier
      : resource === "routeData" && hasActiveRainlineCondition(state, "primer_fog")
        ? SIGNAL_ARCHIVE_EFFECTS.primerFogRouteDataMultiplier
      : resource === "routeData" && hasActiveRainlineCondition(state, "ticket_static")
        ? SIGNAL_ARCHIVE_EFFECTS.ticketStaticRouteDataMultiplier
      : resource === "routeData" &&
          hasActiveRainlineCondition(state, "observatory_downpour")
        ? SIGNAL_ARCHIVE_EFFECTS.observatoryDownpourRouteDataMultiplier
      : 1;
}

export function isRainlineConditionRunSatisfied(state: GameState): boolean {
  if (!hasActiveRainlineCondition(state, "switchyard_blackout")) return true;

  return (
    state.prestige.currentRunRouteCompletions.neon_drain_switchyard >=
    SIGNAL_ARCHIVE_EFFECTS.switchyardBlackoutRequiredSwitchyardClears
  );
}

function getSignalArchiveRecordLockReason(
  state: GameState,
  recordId: SignalArchiveRecordId
): string | null {
  const record = SIGNAL_ARCHIVE_RECORDS[recordId];
  if (hasSignalArchiveRecord(state, recordId)) return "Filed.";
  if (state.prestige.runs < (record.requires.prestigeRuns ?? 0)) {
    return "Return from a Major Expedition first.";
  }
  if (
    record.requires.recordId &&
    !hasSignalArchiveRecord(state, record.requires.recordId)
  ) {
    return `File ${SIGNAL_ARCHIVE_RECORDS[record.requires.recordId].name} first.`;
  }

  const missingIntel = (record.requires.routeIntel ?? []).find(
    (routeId) => state.prestige.lifetimeRouteCompletions[routeId] <= 0
  );
  if (missingIntel) {
    return `Recover first-clear intel from ${routeName(missingIntel)}.`;
  }

  const missingCondition = (record.requires.completedConditionIds ?? []).find(
    (conditionId) =>
      !state.prestige.signalArchive.completedConditionIds.includes(conditionId)
  );
  if (missingCondition) {
    return `Master ${RAINLINE_CONDITIONS[missingCondition].name} first.`;
  }

  const missingPrimer = (record.requires.memoryPrimers ?? []).find(
    (upgradeId) =>
      !state.prestige.memoryPrimer.purchasedUpgradeIds.includes(upgradeId)
  );
  if (missingPrimer) {
    return `Learn ${MEMORY_PRIMER_UPGRADES[missingPrimer].name} first.`;
  }

  const missingSeal = (record.requires.watershedSeals ?? []).find(
    (sealId) => (state.prestige.watershed.sealLevels[sealId] ?? 0) <= 0
  );
  if (missingSeal) {
    return `Set ${WATERSHED_SEALS[missingSeal].name} first.`;
  }

  for (const [routeId, required] of Object.entries(
    record.requires.lifetimeRouteCompletions ?? {}
  )) {
    const typedRouteId = routeId as RouteId;
    const current = state.prestige.lifetimeRouteCompletions[typedRouteId] ?? 0;
    if (current < (required ?? 0)) {
      return `Need ${formatShort(
        (required ?? 0) - current
      )} more lifetime ${routeName(typedRouteId)} clear${
        (required ?? 0) - current === 1 ? "" : "s"
      }.`;
    }
  }

  if (!canAffordCosts(state.resources, record.cost)) {
    const missing = record.cost.find(
      (cost) => state.resources[cost.resource] < cost.amount
    );
    return missing
      ? `Need ${formatResourceAmount(
          missing.resource,
          missing.amount - state.resources[missing.resource]
        )} more ${missing.resource}.`
      : "Need archive materials.";
  }

  return null;
}

function getRainlineConditionLockReason(
  state: GameState,
  conditionId: RainlineConditionId
): string | null {
  const condition = RAINLINE_CONDITIONS[conditionId];
  if (!hasSignalArchiveRecord(state, condition.requiresRecordId)) {
    return `File ${SIGNAL_ARCHIVE_RECORDS[condition.requiresRecordId].name} first.`;
  }
  if (state.prestige.signalArchive.completedConditionIds.includes(conditionId)) {
    return "Condition mastered.";
  }
  if (state.prestige.signalArchive.activeConditionId) {
    return state.prestige.signalArchive.activeConditionId === conditionId
      ? "Condition is active."
      : "Finish the active Rainline Condition first.";
  }
  if (state.expedition.active || getCurrentRunRouteCompletionCount(state) > 0) {
    return "Start a condition before dispatching the first crew of a run.";
  }
  return null;
}

function getLifetimeRouteCompletionCount(state: GameState): number {
  return Object.values(state.prestige.lifetimeRouteCompletions).reduce(
    (sum, count) => sum + count,
    0
  );
}

function getConditionLedgerRouteMemoryBonus(state: GameState): number {
  if (!hasSignalArchiveRecord(state, "condition_ledger")) return 0;

  return (
    state.prestige.signalArchive.completedConditionIds.length *
    SIGNAL_ARCHIVE_EFFECTS.conditionLedgerRouteMemoryPerCondition
  );
}

function routeName(routeId: RouteId): string {
  return routeId
    .split("_")
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}
