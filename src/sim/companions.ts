import {
  getAllCompanionDefinitions,
  getCompanionDefinition,
  getCompanionDiscoveryTable
} from "../content/companionDefinitions";
import { randomFromSeed } from "./rng";
import { cloneState } from "./state";
import type {
  CompanionCodexTierId,
  CompanionDefId,
  CompanionInstance,
  CompanionsState,
  GameState,
  ModifierChannel,
  RouteId
} from "./types";

export const COMPANION_DISPLAY_SLOT_COUNT = 3;
export const COMPANION_BOND_WINDOW_MS = 30 * 60 * 1000;
export const COMPANION_BOND_WINDOW_CAP = 120;

const COMPANION_DISCOVERY_BASE_CHANCE = 0.2;
const COMPANION_DISCOVERY_PITY_STEP = 0.04;
const COMPANION_DISCOVERY_PITY_CAP = 0.4;
const COMPANION_ROUTE_RETURN_BOND = 30;
const COMPANION_IDLE_BOND_PER_MINUTE = 4;
const MAX_COMPANION_PASSIVE = 3;
const MAX_DISPLAYED_COMPANION_TOTAL = 9;
const MAX_CODEX_COMPLETION_BONUS = 8;
const CODEX_TIER_BONUS = 2;
const COMPANION_BOND_LEVEL_THRESHOLDS = [0, 100, 250, 500] as const;
const COMPANION_CODEX_THRESHOLDS: Array<[CompanionCodexTierId, number]> = [
  ["tier_25", 0.25],
  ["tier_50", 0.5],
  ["tier_75", 0.75],
  ["tier_100", 1]
];

const MODIFIER_CHANNELS: ModifierChannel[] = [
  "route_yield",
  "route_duration",
  "condition_tolerance",
  "rare_evidence_chance",
  "major_expedition_prep",
  "supply_refund_chance"
];

export interface CompanionDiscoveryResult {
  newCompanion: CompanionInstance | null;
  updatedDiscovery: CompanionsState["discovery"];
  updatedNextInstanceId: number;
}

export interface CompanionCodexProgress {
  discoveredCount: number;
  totalCount: number;
  ratio: number;
  unlockedTierIds: CompanionCodexTierId[];
  totalBonus: number;
}

export interface CompanionModifierReport {
  byChannel: Record<ModifierChannel, number>;
  codexByChannel: Record<ModifierChannel, number>;
  displayedTotal: number;
  codexCompletionBonus: number;
  aggregateMaxApplied: number;
  maxPassiveValue: number;
}

export interface CompanionBalanceReport extends CompanionModifierReport {
  bondWindowProgress: number;
  bondWindowCap: number;
  bondCapBreached: boolean;
  passes: boolean;
}

export type CompanionDisplaySlotIndex = 0 | 1 | 2;

type WeightedCompanion = {
  definitionId: CompanionDefId;
  weight: number;
};

export function unlockCompanionsIfEligible(state: GameState): GameState {
  if (
    state.companions.unlocked ||
    !state.prestige.memoryPrimer.purchasedUpgradeIds.includes("remembered_rows")
  ) {
    return state;
  }

  const next = cloneState(state);
  next.companions.unlocked = true;
  next.companions.bond.windowStartedAtMs = state.totalElapsedMs;
  return next;
}

export function generateCompanionOnRouteReturn(
  state: GameState,
  routeId: RouteId,
  seed: number
): CompanionDiscoveryResult {
  if (!state.companions.unlocked) {
    return {
      newCompanion: null,
      updatedDiscovery: state.companions.discovery,
      updatedNextInstanceId: state.companions.nextInstanceId
    };
  }

  const candidate = pickUndiscoveredCompanion(state, routeId, seed);
  if (!candidate) {
    return {
      newCompanion: null,
      updatedDiscovery: incrementDiscoveryCounter(state.companions.discovery),
      updatedNextInstanceId: state.companions.nextInstanceId
    };
  }

  if (!state.companions.discovery.unlockGuaranteeFired) {
    return createDiscoveryResult(state, routeId, candidate.definitionId, {
      routeReturnsSinceDiscovery: 0,
      unlockGuaranteeFired: true
    });
  }

  const chance = Math.min(
    COMPANION_DISCOVERY_BASE_CHANCE +
      state.companions.discovery.routeReturnsSinceDiscovery *
        COMPANION_DISCOVERY_PITY_STEP,
    COMPANION_DISCOVERY_BASE_CHANCE + COMPANION_DISCOVERY_PITY_CAP
  );
  if (randomUnit(seed, routeId, "companion-discovery") > chance) {
    return {
      newCompanion: null,
      updatedDiscovery: incrementDiscoveryCounter(state.companions.discovery),
      updatedNextInstanceId: state.companions.nextInstanceId
    };
  }

  return createDiscoveryResult(state, routeId, candidate.definitionId, {
    routeReturnsSinceDiscovery: 0,
    unlockGuaranteeFired: true
  });
}

export function applyCompanionRouteReturn(
  state: GameState,
  routeId: RouteId,
  seed: number
): GameState {
  let next = unlockCompanionsIfEligible(state);
  const result = generateCompanionOnRouteReturn(next, routeId, seed);
  if (result.newCompanion) {
    next = cloneState(next);
    next.companions.inventory.push(result.newCompanion);
    if (!next.companions.discoveredDefs.includes(result.newCompanion.defId)) {
      next.companions.discoveredDefs.push(result.newCompanion.defId);
    }
    next.companions.displayed = fillFirstCompanionDisplaySlot(
      next.companions.displayed,
      result.newCompanion.instanceId
    );
  } else if (next === state) {
    next = cloneState(next);
  }

  next.companions.discovery = result.updatedDiscovery;
  next.companions.nextInstanceId = result.updatedNextInstanceId;
  return grantCompanionBond(next, COMPANION_ROUTE_RETURN_BOND, next.totalElapsedMs);
}

export function advanceCompanionBondForElapsed(
  state: GameState,
  elapsedMs: number
): GameState {
  if (!state.companions.unlocked || elapsedMs <= 0) return state;
  const displayedCount = getDisplayedCompanionInstances(state).length;
  if (displayedCount === 0) return state;

  const minutes = elapsedMs / 60_000;
  const rawBond = minutes * COMPANION_IDLE_BOND_PER_MINUTE;
  const next = cloneState(state);
  return grantCompanionBond(next, rawBond, next.totalElapsedMs);
}

export function displayCompanion(
  state: GameState,
  instanceId: number,
  slotIndex: CompanionDisplaySlotIndex
): GameState {
  if (!state.companions.inventory.some((companion) => companion.instanceId === instanceId)) {
    return state;
  }

  const next = cloneState(state);
  next.companions.displayed = next.companions.displayed.map((displayedId) =>
    displayedId === instanceId ? null : displayedId
  ) as CompanionsState["displayed"];
  next.companions.displayed[slotIndex] = instanceId;
  return next;
}

export function removeDisplayedCompanion(
  state: GameState,
  slotIndex: CompanionDisplaySlotIndex
): GameState {
  const next = cloneState(state);
  next.companions.displayed[slotIndex] = null;
  return next;
}

export function getCompanionCodexProgress(
  state: GameState
): CompanionCodexProgress {
  const totalCount = getAllCompanionDefinitions().length;
  const discoveredCount = new Set(
    state.companions.discoveredDefs.filter((defId) =>
      Boolean(getCompanionDefinition(defId))
    )
  ).size;
  const ratio = totalCount > 0 ? discoveredCount / totalCount : 0;
  const unlockedTierIds = COMPANION_CODEX_THRESHOLDS
    .filter(([, threshold]) => ratio >= threshold)
    .map(([tierId]) => tierId);
  const totalBonus = Math.min(
    MAX_CODEX_COMPLETION_BONUS,
    unlockedTierIds.length * CODEX_TIER_BONUS
  );

  return {
    discoveredCount,
    totalCount,
    ratio,
    unlockedTierIds,
    totalBonus
  };
}

export function getActiveCompanionModifiers(
  state: GameState
): CompanionModifierReport {
  const byChannel = createEmptyModifierRecord();
  const codexByChannel = createEmptyModifierRecord();
  let displayedTotal = 0;
  let maxPassiveValue = 0;

  for (const companion of getDisplayedCompanionInstances(state)) {
    const definition = getCompanionDefinition(companion.defId);
    if (!definition) continue;
    const passiveValue = Math.min(
      MAX_COMPANION_PASSIVE,
      Math.max(0, definition.passiveValue)
    );
    const appliedValue = Math.min(
      passiveValue,
      MAX_DISPLAYED_COMPANION_TOTAL - displayedTotal
    );
    if (appliedValue <= 0) continue;
    byChannel[definition.passiveChannel] += appliedValue;
    displayedTotal += appliedValue;
    maxPassiveValue = Math.max(maxPassiveValue, passiveValue);
  }

  const codexCompletionBonus = getCompanionCodexProgress(state).totalBonus;
  codexByChannel.route_yield = codexCompletionBonus;

  return {
    byChannel,
    codexByChannel,
    displayedTotal,
    codexCompletionBonus,
    aggregateMaxApplied: displayedTotal + codexCompletionBonus,
    maxPassiveValue
  };
}

export function getCompanionBalanceReport(
  state: GameState
): CompanionBalanceReport {
  const modifiers = getActiveCompanionModifiers(state);
  const bondCapBreached =
    state.companions.bond.progressThisWindow > COMPANION_BOND_WINDOW_CAP;

  return {
    ...modifiers,
    bondWindowProgress: state.companions.bond.progressThisWindow,
    bondWindowCap: COMPANION_BOND_WINDOW_CAP,
    bondCapBreached,
    passes:
      modifiers.maxPassiveValue <= MAX_COMPANION_PASSIVE &&
      modifiers.displayedTotal <= MAX_DISPLAYED_COMPANION_TOTAL &&
      modifiers.codexCompletionBonus <= MAX_CODEX_COMPLETION_BONUS &&
      !bondCapBreached
  };
}

function createDiscoveryResult(
  state: GameState,
  routeId: RouteId,
  defId: CompanionDefId,
  discovery: CompanionsState["discovery"]
): CompanionDiscoveryResult {
  return {
    newCompanion: {
      instanceId: state.companions.nextInstanceId,
      defId,
      bondXp: 0,
      bondLevel: 0,
      discoveredAt: state.totalElapsedMs,
      discoveredFromRoute: routeId,
      lastBondedAt: null
    },
    updatedDiscovery: discovery,
    updatedNextInstanceId: state.companions.nextInstanceId + 1
  };
}

function pickUndiscoveredCompanion(
  state: GameState,
  routeId: RouteId,
  seed: number
): WeightedCompanion | null {
  const discovered = new Set(state.companions.discoveredDefs);
  const weighted = getCompanionDiscoveryTable(state, routeId)
    .filter((entry) => !discovered.has(entry.definition.id))
    .map((entry) => ({
      definitionId: entry.definition.id,
      weight: Math.max(0, entry.weight)
    }))
    .filter((entry) => entry.weight > 0);
  const totalWeight = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  if (totalWeight <= 0) return null;

  let cursor = randomUnit(seed, routeId, "companion-definition") * totalWeight;
  for (const entry of weighted) {
    cursor -= entry.weight;
    if (cursor <= 0) return entry;
  }
  return weighted.at(-1) ?? null;
}

function fillFirstCompanionDisplaySlot(
  displayed: CompanionsState["displayed"],
  instanceId: number
): CompanionsState["displayed"] {
  if (displayed.includes(instanceId)) return [...displayed];
  const next = [...displayed] as CompanionsState["displayed"];
  const emptyIndex = next.findIndex((displayedId) => displayedId === null);
  if (emptyIndex >= 0) next[emptyIndex] = instanceId;
  return next;
}

function grantCompanionBond(
  state: GameState,
  rawAmount: number,
  nowMs: number
): GameState {
  const displayed = getDisplayedCompanionInstances(state);
  if (displayed.length === 0 || rawAmount <= 0) return state;

  refreshBondWindow(state.companions, nowMs);
  const available = Math.max(
    0,
    COMPANION_BOND_WINDOW_CAP - state.companions.bond.progressThisWindow
  );
  const granted = Math.min(available, rawAmount);
  if (granted <= 0) return state;

  const perCompanion = granted / displayed.length;
  const displayedIds = new Set(displayed.map((companion) => companion.instanceId));
  state.companions.inventory = state.companions.inventory.map((companion) => {
    if (!displayedIds.has(companion.instanceId)) return companion;
    const bondXp = roundBond(companion.bondXp + perCompanion);
    return {
      ...companion,
      bondXp,
      bondLevel: getBondLevel(bondXp),
      lastBondedAt: nowMs
    };
  });
  state.companions.bond.progressThisWindow = roundBond(
    state.companions.bond.progressThisWindow + granted
  );
  return state;
}

function refreshBondWindow(companions: CompanionsState, nowMs: number): void {
  if (
    nowMs < companions.bond.windowStartedAtMs ||
    nowMs - companions.bond.windowStartedAtMs >= COMPANION_BOND_WINDOW_MS
  ) {
    companions.bond.windowStartedAtMs = nowMs;
    companions.bond.progressThisWindow = 0;
  }
}

function getDisplayedCompanionInstances(state: GameState): CompanionInstance[] {
  const seen = new Set<number>();
  return state.companions.displayed
    .map((instanceId) =>
      state.companions.inventory.find(
        (companion) => companion.instanceId === instanceId
      )
    )
    .filter((companion): companion is CompanionInstance => {
      if (!companion || seen.has(companion.instanceId)) return false;
      seen.add(companion.instanceId);
      return true;
    });
}

function incrementDiscoveryCounter(
  discovery: CompanionsState["discovery"]
): CompanionsState["discovery"] {
  return {
    ...discovery,
    routeReturnsSinceDiscovery: Math.min(
      10,
      discovery.routeReturnsSinceDiscovery + 1
    )
  };
}

function getBondLevel(bondXp: number): number {
  let level = 0;
  for (const threshold of COMPANION_BOND_LEVEL_THRESHOLDS) {
    if (bondXp >= threshold) level += 1;
  }
  return Math.max(0, level - 1);
}

function randomUnit(seed: number, routeId: RouteId, field: string): number {
  return randomFromSeed(hashSeed(seed, routeId, field)).value;
}

function hashSeed(seed: number, routeId: RouteId, field: string): number {
  let hash = (seed ^ 0x811c9dc5) >>> 0;
  const text = `${routeId}:${field}`;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function createEmptyModifierRecord(): Record<ModifierChannel, number> {
  return Object.fromEntries(
    MODIFIER_CHANNELS.map((channel) => [channel, 0])
  ) as Record<ModifierChannel, number>;
}

function roundBond(value: number): number {
  return Math.round(value * 100) / 100;
}
