import { ALL_ROUTE_IDS, MEMORY_PRIMER_UPGRADES } from "./balance";
import {
  canStartExpedition,
  startExpedition
} from "./expeditions";
import { hasMemoryPrimerUpgrade } from "./majorExpedition";
import {
  getSignalArchiveAutomationSupplyTargetBonus,
  hasSignalArchiveRecord
} from "./signalArchive";
import {
  cloneState,
  formatShort,
  roundState
} from "./state";
import {
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  getRates
} from "./production";
import type {
  AutomationState,
  GameState,
  RouteMemoryUpgradeDefinition,
  RunObjective
} from "./types";

export const DEFAULT_AUTOMATION_SUPPLY_TARGET = 3;
export const MAX_AUTOMATION_SUPPLY_TARGET = 20;
export const SIGNAL_ARCHIVE_AUTOMATION_SUPPLY_TARGET = 30;

export interface AutomationStatus {
  autoPressPartsUnlocked: boolean;
  autoPackSuppliesUnlocked: boolean;
  autoRepeatRouteUnlocked: boolean;
  autoPressPartsActive: boolean;
  autoPackSuppliesActive: boolean;
  autoPressUnlock: RouteMemoryUpgradeDefinition;
  autoPackUnlock: RouteMemoryUpgradeDefinition;
  autoRepeatUnlock: RouteMemoryUpgradeDefinition;
}

export function getAutomationStatus(state: GameState): AutomationStatus {
  const autoPressPartsUnlocked = hasMemoryPrimerUpgrade(state, "remembered_rows");
  const autoPackSuppliesUnlocked = hasMemoryPrimerUpgrade(state, "salvage_habits");
  const autoRepeatRouteUnlocked = hasMemoryPrimerUpgrade(state, "lantern_recall");

  return {
    autoPressPartsUnlocked,
    autoPackSuppliesUnlocked,
    autoRepeatRouteUnlocked,
    autoPressPartsActive:
      autoPressPartsUnlocked && state.automation.autoPressParts,
    autoPackSuppliesActive:
      autoPackSuppliesUnlocked && state.automation.autoPackSupplies,
    autoPressUnlock: MEMORY_PRIMER_UPGRADES.remembered_rows,
    autoPackUnlock: MEMORY_PRIMER_UPGRADES.salvage_habits,
    autoRepeatUnlock: MEMORY_PRIMER_UPGRADES.lantern_recall
  };
}

export function setAutomationConfig(
  state: GameState,
  patch: Partial<AutomationState>
): GameState {
  const status = getAutomationStatus(state);
  const next = cloneState(state);
  next.automation = {
    autoPressParts:
      patch.autoPressParts === undefined
        ? next.automation.autoPressParts
        : status.autoPressPartsUnlocked && patch.autoPressParts,
    autoPackSupplies:
      patch.autoPackSupplies === undefined
        ? next.automation.autoPackSupplies
        : status.autoPackSuppliesUnlocked && patch.autoPackSupplies,
    supplyTarget:
      patch.supplyTarget === undefined
        ? normalizeAutomationSupplyTarget(next.automation.supplyTarget, next)
        : normalizeAutomationSupplyTarget(patch.supplyTarget, next),
    autoRepeatRouteId:
      patch.autoRepeatRouteId === undefined
        ? next.automation.autoRepeatRouteId
        : status.autoRepeatRouteUnlocked
          ? normalizeAutoRepeatRouteId(patch.autoRepeatRouteId)
          : null,
    routinesOnboardingDismissed:
      patch.routinesOnboardingDismissed === undefined
        ? next.automation.routinesOnboardingDismissed
        : patch.routinesOnboardingDismissed
  };

  return roundState(next);
}

export function applyAutomation(
  state: GameState,
  objective: RunObjective
): GameState {
  const status = getAutomationStatus(state);
  let next = state;

  if (status.autoPressPartsActive) {
    next = autoPressUsefulParts(next, objective, status.autoPackSuppliesActive);
  }
  if (status.autoPackSuppliesActive) {
    next = autoPackSuppliesToTarget(next);
  }
  if (status.autoRepeatRouteUnlocked && next.automation.autoRepeatRouteId) {
    next = autoRepeatRouteIfReady(next);
  }

  return next;
}

export function getAutomationSummary(state: GameState): string {
  const status = getAutomationStatus(state);
  if (status.autoPackSuppliesActive) {
    return `Solder Nook will keep ${formatShort(
      normalizeAutomationSupplyTarget(state.automation.supplyTarget, state)
    )} supplies packed.`;
  }
  if (status.autoPressPartsActive) {
    return "Solder Nook will press parts when the current commons step needs them.";
  }
  if (status.autoPressPartsUnlocked || status.autoPackSuppliesUnlocked) {
    return "Solder Nook routines are learned but paused.";
  }
  return "Route memory has not taught the Solder Nook any routines yet.";
}

export function getAutomationMaxSupplyTarget(state: GameState): number {
  const baseTarget = hasSignalArchiveRecord(state, "gate_timing_notes")
    ? SIGNAL_ARCHIVE_AUTOMATION_SUPPLY_TARGET
    : MAX_AUTOMATION_SUPPLY_TARGET;
  return baseTarget + getSignalArchiveAutomationSupplyTargetBonus(state);
}

export function normalizeAutomationSupplyTarget(
  value: number,
  state?: GameState
): number {
  if (!Number.isFinite(value)) return DEFAULT_AUTOMATION_SUPPLY_TARGET;
  const maxTarget = state
    ? getAutomationMaxSupplyTarget(state)
    : SIGNAL_ARCHIVE_AUTOMATION_SUPPLY_TARGET;
  return Math.max(
    0,
    Math.min(maxTarget, Math.floor(value))
  );
}

function autoPressUsefulParts(
  state: GameState,
  objective: RunObjective,
  autoPackSuppliesActive: boolean
): GameState {
  const maxBatches = getMaxBiomassToPartsBatches(state);
  if (maxBatches <= 0) return state;

  const partsWanted = Math.max(
    getObjectivePartsTarget(state, objective),
    autoPackSuppliesActive ? getPartsTargetForSupplyRoutine(state) : 0
  );
  const batches = Math.min(
    maxBatches,
    Math.ceil(Math.max(0, partsWanted - state.resources.parts))
  );

  return batches > 0 ? pressPartsSilently(state, batches) : state;
}

function getObjectivePartsTarget(
  state: GameState,
  objective: RunObjective
): number {
  if (objective.id !== "craft_parts") return 0;
  if (objective.progress) return objective.progress.required;
  return state.resources.parts + 1;
}

function getPartsTargetForSupplyRoutine(state: GameState): number {
  const target = normalizeAutomationSupplyTarget(
    state.automation.supplyTarget,
    state
  );
  const suppliesNeeded = Math.max(0, target - state.resources.supplies);
  return suppliesNeeded * getRates(state).partsPerSupply;
}

function autoPackSuppliesToTarget(state: GameState): GameState {
  const target = normalizeAutomationSupplyTarget(
    state.automation.supplyTarget,
    state
  );
  const needed = Math.ceil(Math.max(0, target - state.resources.supplies));
  const batches = Math.min(needed, getMaxPartsToSuppliesBatches(state));

  return batches > 0 ? packSuppliesSilently(state, batches) : state;
}

function autoRepeatRouteIfReady(state: GameState): GameState {
  const routeId = state.automation.autoRepeatRouteId;
  if (!routeId || !canStartExpedition(state, routeId)) return state;
  return startExpedition(state, routeId);
}

function normalizeAutoRepeatRouteId(
  routeId: AutomationState["autoRepeatRouteId"] | undefined
): AutomationState["autoRepeatRouteId"] {
  return routeId && ALL_ROUTE_IDS.includes(routeId) ? routeId : null;
}

function pressPartsSilently(state: GameState, batches: number): GameState {
  const batchCount = Math.max(
    0,
    Math.min(Math.floor(batches), getMaxBiomassToPartsBatches(state))
  );
  if (batchCount <= 0) return state;

  const next = cloneState(state);
  next.resources.biomass -= getRates(next).biomassPerPart * batchCount;
  next.resources.parts += batchCount;
  return roundState(next);
}

function packSuppliesSilently(state: GameState, batches: number): GameState {
  const batchCount = Math.max(
    0,
    Math.min(Math.floor(batches), getMaxPartsToSuppliesBatches(state))
  );
  if (batchCount <= 0) return state;

  const next = cloneState(state);
  next.resources.parts -= getRates(next).partsPerSupply * batchCount;
  next.resources.supplies += batchCount;
  return roundState(next);
}

export * from "./automationView";
