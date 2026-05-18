import { ALL_ROUTE_IDS, ROUTES } from "./balance";
import { getRates } from "./production";
import {
  getMudprintSortingRitualRouteDataMultiplier,
  getRainlinePostcardRoutineRouteDataMultiplier
} from "./majorExpedition";
import {
  getProjectAdjustedRouteRewardAmount,
  isVillageProjectCompleted
} from "./projects";
import {
  applyConditionToleranceToPenaltyMultiplier,
  getEffectiveProgressionModifiers,
  rollSupplyRefundAmount
} from "./progressionModifiers";
import { generateDropOnRouteReturn } from "./drops";
import { getDropPresentationCopy } from "./dropPresentation";
import { applyCompanionRouteReturn } from "./companions";
import { applyPumphouseRouteReturn } from "./pumphouse";
import { discoverRouteWorldEvidence } from "./worldEvidence";
import { randomFromSeed } from "./rng";
import {
  getRainlineConditionOldDoorLockReason,
  getRainlineConditionRouteDurationMultiplier,
  getRainlineConditionRouteRewardMultiplier,
  getRainlineConditionSupplyCostMultiplier,
  getSignalArchiveRouteDataRewardMultiplier
} from "./signalArchive";
import {
  canAfford,
  cloneState,
  createInitialExpeditionState,
  createInitialExpeditionSignalState,
  formatGainSummary,
  markFirstOnboardingAction,
  roundState,
  spendResources,
  summarizeResourceGains
} from "./state";
import type {
  GameState,
  ResourceId,
  RouteId,
  RouteIntelStatus
} from "./types";

export const OPENING_MARKET_ALLEY_DURATION_MS = 15_000;
export const SIGNAL_CREW_MIN_ROUTE_MS = 45_000;
export const SIGNAL_CREW_MAX_CHECKS = 4;
export const SIGNAL_CREW_BONUS_FRACTION = 0.08;
export const SIGNAL_CREW_MAX_BONUS_FRACTION = 0.32;
export const SIGNAL_CREW_MIN_COOLDOWN_MS = 8_000;
export const SIGNAL_CREW_MAX_COOLDOWN_MS = 45_000;

export type ExpeditionSignalBlockReason =
  | "no_active_route"
  | "locked"
  | "short_route"
  | "cooldown"
  | "capped";

export interface ExpeditionSignalStatus {
  eligible: boolean;
  ready: boolean;
  capped: boolean;
  blockReason: ExpeditionSignalBlockReason | null;
  checksThisRoute: number;
  checksRemaining: number;
  cooldownMs: number;
  nextReadyInMs: number;
  bonusPerCheckMs: number;
  bonusMsApplied: number;
  maxBonusMs: number;
}

export function canStartExpedition(
  state: GameState,
  routeId: RouteId
): boolean {
  return (
    !state.expedition.active &&
    isRouteUnlocked(state, routeId) &&
    canAfford(state.resources, getRouteCost(state, routeId))
  );
}

export function getRouteCost(
  state: GameState,
  routeId: RouteId
): Partial<Record<ResourceId, number>> {
  const baseCost = ROUTES[routeId].cost;
  const supplyCost = baseCost.supplies ?? 0;
  if (supplyCost <= 0) return { ...baseCost };
  const progressionModifiers = getEffectiveProgressionModifiers(state);
  const conditionSupplyMultiplier = applyConditionToleranceToPenaltyMultiplier(
    getRainlineConditionSupplyCostMultiplier(state),
    progressionModifiers.conditionPenaltyReliefPercent
  );

  return {
    ...baseCost,
    supplies: Math.ceil(supplyCost * conditionSupplyMultiplier)
  };
}

export function getRouteDurationMs(state: GameState, routeId: RouteId): number {
  const progressionModifiers = getEffectiveProgressionModifiers(state);
  const conditionDurationMultiplier = applyConditionToleranceToPenaltyMultiplier(
    getRainlineConditionRouteDurationMultiplier(state),
    progressionModifiers.conditionPenaltyReliefPercent
  );
  const baseDurationMs = isOpeningMarketAlleyShakedown(state, routeId)
    ? OPENING_MARKET_ALLEY_DURATION_MS
    : ROUTES[routeId].durationMs;
  return Math.ceil(
    (baseDurationMs *
      conditionDurationMultiplier *
      progressionModifiers.routeDurationMultiplier) /
      getRates(state).expeditionSpeedMultiplier
  );
}

export function getSignalCrewCooldownMs(durationMs: number): number {
  return Math.min(
    SIGNAL_CREW_MAX_COOLDOWN_MS,
    Math.max(SIGNAL_CREW_MIN_COOLDOWN_MS, Math.ceil(durationMs / 8))
  );
}

export function getExpeditionSignalStatus(
  state: GameState
): ExpeditionSignalStatus {
  const signal = state.expedition.signal ?? createInitialExpeditionSignalState();
  const durationMs = Math.max(0, state.expedition.durationMs);
  const bonusPerCheckMs = Math.ceil(durationMs * SIGNAL_CREW_BONUS_FRACTION);
  const maxBonusMs = Math.ceil(durationMs * SIGNAL_CREW_MAX_BONUS_FRACTION);
  const checksThisRoute = Math.min(
    SIGNAL_CREW_MAX_CHECKS,
    Math.max(0, Math.floor(signal.checksThisRoute))
  );
  const bonusMsApplied = Math.min(
    maxBonusMs,
    Math.max(0, signal.bonusMsApplied)
  );
  const checksRemaining = Math.max(0, SIGNAL_CREW_MAX_CHECKS - checksThisRoute);
  const nextReadyInMs = Math.max(0, signal.nextReadyAtMs - state.totalElapsedMs);
  const hasActiveRoute = Boolean(
    state.expedition.active && state.expedition.routeId
  );
  const unlocked = hasSignalCrewUnlocked(state);
  const longEnough = durationMs >= SIGNAL_CREW_MIN_ROUTE_MS;
  const capped = checksRemaining <= 0 || bonusMsApplied >= maxBonusMs;
  const eligible = hasActiveRoute && unlocked && longEnough;
  const blockReason: ExpeditionSignalBlockReason | null = !hasActiveRoute
    ? "no_active_route"
    : !unlocked
      ? "locked"
      : !longEnough
        ? "short_route"
        : capped
          ? "capped"
          : nextReadyInMs > 0
            ? "cooldown"
            : null;

  return {
    eligible,
    ready: eligible && !capped && nextReadyInMs <= 0,
    capped,
    blockReason,
    checksThisRoute,
    checksRemaining,
    cooldownMs: getSignalCrewCooldownMs(durationMs),
    nextReadyInMs,
    bonusPerCheckMs,
    bonusMsApplied,
    maxBonusMs
  };
}

function isOpeningMarketAlleyShakedown(
  state: GameState,
  routeId: RouteId
): boolean {
  return (
    routeId === "market_alley_ruins" &&
    (state.prestige.currentRunRouteCompletions.market_alley_ruins ?? 0) <= 0 &&
    (state.prestige.lifetimeRouteCompletions.market_alley_ruins ?? 0) <= 0
  );
}

function hasSignalCrewUnlocked(state: GameState): boolean {
  return ALL_ROUTE_IDS.some(
    (routeId) =>
      (state.prestige.currentRunRouteCompletions[routeId] ?? 0) > 0 ||
      (state.prestige.lifetimeRouteCompletions[routeId] ?? 0) > 0
  );
}

export function getRouteGuaranteedRewardPreview(
  state: GameState,
  routeId: RouteId
): Partial<Record<ResourceId, number>> {
  const baseMultiplier = getRates(state).expeditionMultiplier;
  const progressionModifiers = getEffectiveProgressionModifiers(state);
  return Object.fromEntries(
    Object.entries(ROUTES[routeId].guaranteedRewards).map(
      ([resource, amount]) => [
        resource,
        getAdjustedRouteRewardAmount(
          state,
          resource as ResourceId,
          (amount ?? 0) *
            baseMultiplier *
            getCollectionYieldMultiplierForResource(
              progressionModifiers.routeYieldMultiplier,
              resource as ResourceId
            )
        )
      ]
    )
  ) as Partial<Record<ResourceId, number>>;
}

export function getRouteChanceRewardPreview(
  state: GameState,
  routeId: RouteId
) {
  const baseMultiplier = getRates(state).expeditionMultiplier;
  const progressionModifiers = getEffectiveProgressionModifiers(state);
  return ROUTES[routeId].chanceRewards.map((reward) => ({
    ...reward,
    amount: getAdjustedRouteRewardAmount(
      state,
      reward.resource,
      reward.amount *
        baseMultiplier *
        getCollectionYieldMultiplierForResource(
          progressionModifiers.routeYieldMultiplier,
          reward.resource
        )
    )
  }));
}

function getCollectionYieldMultiplierForResource(
  routeYieldMultiplier: number,
  resource: ResourceId
): number {
  return resource === "routeData" || resource === "routeMemory"
    ? 1
    : routeYieldMultiplier;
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
  return ALL_ROUTE_IDS.map((routeId) => getRouteIntelStatus(state, routeId));
}

export function getAvailableRoutes(state: GameState): RouteId[] {
  return ALL_ROUTE_IDS.filter((routeId) => isRouteUnlocked(state, routeId));
}

export function isRouteUnlocked(state: GameState, routeId: RouteId): boolean {
  if (routeId === "old_arcology_door" && getRainlineConditionOldDoorLockReason(state)) {
    return false;
  }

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
  if (routeId === "old_arcology_door") {
    const conditionLock = getRainlineConditionOldDoorLockReason(state);
    if (conditionLock) return conditionLock;
  }

  if (isRouteUnlocked(state, routeId)) return null;
  return ROUTES[routeId].unlock?.description ?? "Route locked.";
}

export function startExpedition(state: GameState, routeId: RouteId): GameState {
  const route = ROUTES[routeId];
  if (!canStartExpedition(state, routeId)) return state;

  const next = cloneState(state);
  markFirstOnboardingAction(next, "expedition_gate");
  const routeCost = getRouteCost(next, routeId);
  spendResources(next.resources, routeCost);
  const seed = nextSeedForExpedition(next);
  const durationMs = getRouteDurationMs(next, routeId);
  const signal = createInitialExpeditionSignalState();
  if (hasSignalCrewUnlocked(next) && durationMs >= SIGNAL_CREW_MIN_ROUTE_MS) {
    signal.nextReadyAtMs = next.totalElapsedMs + getSignalCrewCooldownMs(durationMs);
  }

  next.expedition = {
    active: true,
    routeId,
    startedAtMs: next.totalElapsedMs,
    remainingMs: durationMs,
    durationMs,
    expectedCompletionAtMs: next.totalElapsedMs + durationMs,
    cost: routeCost,
    seed,
    signal
  };
  next.rngSeed = seed;
  next.expeditionCount += 1;
  const beaconComplete = isVillageProjectCompleted(
    next,
    "rig-lantern-gate-beacon"
  );
  next.notifications = [
    beaconComplete
      ? `${route.name} crew followed the Lantern Gate beacon into the cleaner routing line.`
      : `${route.name} crew rolled out through the blue gate.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function signalCrew(state: GameState): GameState {
  const status = getExpeditionSignalStatus(state);
  const routeId = state.expedition.routeId;
  if (!status.ready || !routeId) return state;

  let next = cloneState(state);
  const seed = next.expedition.seed;
  const bonusMs = Math.min(
    status.bonusPerCheckMs,
    Math.max(0, status.maxBonusMs - status.bonusMsApplied),
    Math.max(0, next.expedition.remainingMs)
  );
  if (bonusMs <= 0) return state;

  next.expedition.signal.checksThisRoute += 1;
  next.expedition.signal.bonusMsApplied += bonusMs;
  next.expedition.signal.lastCheckedAtMs = next.totalElapsedMs;
  next.expedition.signal.nextReadyAtMs =
    next.totalElapsedMs + status.cooldownMs;
  next.expedition.expectedCompletionAtMs = Math.max(
    next.totalElapsedMs,
    next.expedition.expectedCompletionAtMs - bonusMs
  );
  next.expedition.remainingMs = Math.max(
    0,
    next.expedition.expectedCompletionAtMs - next.totalElapsedMs
  );

  if (next.expedition.remainingMs <= 0) {
    return finishExpedition(next, routeId, seed);
  }
  return roundState(next);
}

export function finishExpedition(
  state: GameState,
  routeId: RouteId,
  expeditionSeed: number
): GameState {
  const route = ROUTES[routeId];
  const baseMultiplier = getRates(state).expeditionMultiplier;
  const progressionModifiers = getEffectiveProgressionModifiers(state);

  let next = cloneState(state);
  const routeNotes: string[] = [];
  const firstClearNotes: string[] = [];
  const dropNotes: string[] = [];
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
    const resourceId = resource as ResourceId;
    addReward(
      resourceId,
      getAdjustedRouteRewardAmount(
        state,
        resourceId,
        (amount ?? 0) *
          baseMultiplier *
          getCollectionYieldMultiplierForResource(
            progressionModifiers.routeYieldMultiplier,
            resourceId
          )
      )
    );
  }

  for (const reward of route.chanceRewards) {
    const roll = randomFromSeed(chanceSeed);
    chanceSeed = roll.seed;
    if (roll.value <= reward.chance) {
      addReward(
        reward.resource,
        getAdjustedRouteRewardAmount(
          state,
          reward.resource,
          reward.amount *
            baseMultiplier *
            getCollectionYieldMultiplierForResource(
              progressionModifiers.routeYieldMultiplier,
              reward.resource
            )
        )
      );
      if (reward.notification) {
        routeNotes.push(reward.notification);
      }
    }
  }

  const supplyRefundAmount = rollSupplyRefundAmount(
    progressionModifiers,
    state.expedition.cost.supplies ?? 0,
    expeditionSeed,
    routeId
  );
  if (supplyRefundAmount > 0) {
    addReward("supplies", supplyRefundAmount);
  }

  const pressureResult = applyPumphouseRouteReturn(next, routeId);
  next = pressureResult.state;
  routeNotes.push(...pressureResult.notes);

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
  if (firstClear) {
    next = discoverRouteWorldEvidence(next, routeId);
  }
  if (routeId === "flooded_server_farm" && !next.drops.unlocked) {
    next.drops.unlocked = true;
  }
  const dropResult = generateDropOnRouteReturn(next, routeId, expeditionSeed);
  next.drops.pity = dropResult.updatedPity;
  next.drops.nextInstanceId = dropResult.updatedNextInstanceId;
  if (dropResult.newDrop) {
    next.drops.inventory.push(dropResult.newDrop);
    if (!next.drops.discoveredDefs.includes(dropResult.newDrop.defId)) {
      next.drops.discoveredDefs.push(dropResult.newDrop.defId);
    }
    const presentation = getDropPresentationCopy(dropResult.newDrop);
    if (presentation) {
      dropNotes.push(presentation.returnNote);
    }
  }
  next = applyCompanionRouteReturn(next, routeId, expeditionSeed);
  next.expedition = createInitialExpeditionState();
  const beaconComplete = isVillageProjectCompleted(
    next,
    "rig-lantern-gate-beacon"
  );

  const returnSummary =
    normalRewardSummary.length > 0
      ? formatGainSummary(normalRewardSummary)
      : "no recoverable supplies";
  next.notifications = [
    beaconComplete
      ? `Crew returned from ${route.name}: ${returnSummary}. Beacon routing brought them back on a cleaner line.`
      : `Crew returned from ${route.name}: ${returnSummary}. Miri stamps the map before anyone can call it luck.`,
    ...dropNotes,
    ...(firstClear ? [route.returnFlavor] : []),
    ...firstClearNotes,
    ...routeNotes,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

function getAdjustedRouteRewardAmount(
  state: GameState,
  resource: ResourceId,
  amount: number
): number {
  return getProjectAdjustedRouteRewardAmount(
    state,
    resource,
      amount *
      getRainlineConditionRouteRewardMultiplier(state, resource) *
      (resource === "routeData"
        ? getSignalArchiveRouteDataRewardMultiplier(state)
            * getRainlinePostcardRoutineRouteDataMultiplier(state)
            * getMudprintSortingRitualRouteDataMultiplier(state)
        : 1)
  );
}

function nextSeedForExpedition(state: GameState): number {
  return (
    (state.rngSeed + state.expeditionCount * 2654435761 + state.totalElapsedMs) >>>
    0
  );
}
