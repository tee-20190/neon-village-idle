import { MEMORY_PRIMER_UPGRADES, ROUTES } from "./balance";
import { getAutomationMaxSupplyTarget, getAutomationStatus } from "./automation";
import { canStartExpedition } from "./expeditions";
import { hasMemoryPrimerUpgrade } from "./majorExpedition";
import {
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches
} from "./production";
import { formatResourceAmount } from "../ui/format";
import type {
  GameState,
  RouteId,
  RouteMemoryUpgradeId
} from "./types";

export type RoutineId =
  | "auto_press_parts"
  | "auto_pack_supplies"
  | "auto_repeat_route";

export type RoutineRowStatus = "locked" | "earned" | "paused" | "active";

export type RoutineControlKind = "toggle" | "supplyTarget" | "routeSelect";

export const ROUTINE_IDS = [
  "auto_press_parts",
  "auto_pack_supplies",
  "auto_repeat_route"
] as const satisfies readonly RoutineId[];

export interface RoutineRowDescriptor {
  readonly id: RoutineId;
  readonly label: string;
  readonly earnedReason: string;
  readonly status: RoutineRowStatus;
  readonly nextTickPreview: string;
  readonly controlKind: RoutineControlKind;
  readonly value: boolean | number | RouteId | null;
}

const ROUTINE_UNLOCKS: Readonly<Record<RoutineId, RouteMemoryUpgradeId>> = {
  auto_press_parts: "remembered_rows",
  auto_pack_supplies: "salvage_habits",
  auto_repeat_route: "lantern_recall"
};

const ROUTINE_LABELS: Record<RoutineId, string> = {
  auto_press_parts: "Auto-press parts",
  auto_pack_supplies: "Auto-pack supplies",
  auto_repeat_route: "Auto-repeat route"
};

const ROUTINE_LOCKED_COPY: Record<RoutineId, string> = {
  auto_press_parts:
    "Learning Remembered Rows would teach the Solder Nook to press parts on its own.",
  auto_pack_supplies:
    "Salvage Habits would let the Solder Nook keep supplies packed without prompting.",
  auto_repeat_route:
    "Lantern Recall would let a courier rerun the last route from memory."
};

const ROUTINE_EARNED_COPY: Record<RoutineId, string> = {
  auto_press_parts: "Earned by remembering Remembered Rows.",
  auto_pack_supplies: "Earned by remembering Salvage Habits.",
  auto_repeat_route: "Earned by remembering Lantern Recall."
};

export function getRoutineRowDescriptors(
  state: GameState
): RoutineRowDescriptor[] {
  const status = getAutomationStatus(state);

  return ROUTINE_IDS.map((id) => {
    const locked = !hasMemoryPrimerUpgrade(state, ROUTINE_UNLOCKS[id]);
    const rowStatus = locked ? "locked" : getUnlockedStatus(state, id);

    return {
      id,
      label: ROUTINE_LABELS[id],
      earnedReason: locked ? ROUTINE_LOCKED_COPY[id] : ROUTINE_EARNED_COPY[id],
      status: rowStatus,
      nextTickPreview: getNextTickPreview(state, id, rowStatus, status),
      controlKind: getControlKind(id),
      value: getRoutineValue(state, id)
    };
  });
}

function getUnlockedStatus(
  state: GameState,
  id: RoutineId
): RoutineRowStatus {
  if (id === "auto_press_parts" && state.automation.autoPressParts) {
    return "active";
  }
  if (id === "auto_pack_supplies" && state.automation.autoPackSupplies) {
    return "active";
  }
  if (id === "auto_repeat_route" && state.automation.autoRepeatRouteId !== null) {
    return "active";
  }
  return "earned";
}

function getControlKind(id: RoutineId): RoutineControlKind {
  if (id === "auto_pack_supplies") return "supplyTarget";
  if (id === "auto_repeat_route") return "routeSelect";
  return "toggle";
}

function getRoutineValue(
  state: GameState,
  id: RoutineId
): boolean | number | RouteId | null {
  if (id === "auto_press_parts") return state.automation.autoPressParts;
  if (id === "auto_pack_supplies") return state.automation.supplyTarget;
  return state.automation.autoRepeatRouteId;
}

function getNextTickPreview(
  state: GameState,
  id: RoutineId,
  status: RoutineRowStatus,
  automationStatus: ReturnType<typeof getAutomationStatus>
): string {
  if (status === "locked") {
    return `Waiting for ${MEMORY_PRIMER_UPGRADES[ROUTINE_UNLOCKS[id]].name}.`;
  }
  if (id === "auto_press_parts") {
    return getAutoPressPreview(state, status);
  }
  if (id === "auto_pack_supplies") {
    return getAutoPackPreview(state, status);
  }
  return getAutoRepeatPreview(state, status, automationStatus);
}

function getAutoPressPreview(
  state: GameState,
  status: RoutineRowStatus
): string {
  if (status !== "active") {
    return "Routine is ready. Toggle on to let the Solder Nook keep up.";
  }

  const batches = getMaxBiomassToPartsBatches(state);
  return batches > 0
    ? `Will press ${formatResourceAmount(
        "parts",
        batches
      )} parts toward the next supply pack.`
    : `Waiting for ${formatResourceAmount("biomass", 1)} biomass.`;
}

function getAutoPackPreview(
  state: GameState,
  status: RoutineRowStatus
): string {
  const target = getAutomationMaxSupplyTarget(state) < state.automation.supplyTarget
    ? getAutomationMaxSupplyTarget(state)
    : state.automation.supplyTarget;
  const current = formatResourceAmount("supplies", state.resources.supplies);
  const targetLabel = formatResourceAmount("supplies", target);

  if (status !== "active") {
    return `Holding ${current} supplies of ${targetLabel} target.`;
  }
  if (state.resources.supplies >= target) {
    return `Target reached: holding ${targetLabel} supplies.`;
  }

  const batches = getMaxPartsToSuppliesBatches(state);
  return batches > 0
    ? `Will pack ${formatResourceAmount(
        "supplies",
        Math.min(batches, Math.ceil(target - state.resources.supplies))
      )} supply toward target ${targetLabel}.`
    : `Holding ${current} supplies of ${targetLabel} target.`;
}

function getAutoRepeatPreview(
  state: GameState,
  status: RoutineRowStatus,
  automationStatus: ReturnType<typeof getAutomationStatus>
): string {
  const routeId = state.automation.autoRepeatRouteId;
  if (status !== "active" || routeId === null) {
    return "Pick a route to rerun from memory.";
  }

  const routeName = ROUTES[routeId].name;
  if (
    !automationStatus.autoPressPartsActive &&
    !automationStatus.autoPackSuppliesActive
  ) {
    return `Will rerun ${routeName} once Auto-press parts or Auto-pack supplies is also active.`;
  }
  return canStartExpedition(state, routeId)
    ? `Will rerun ${routeName} when the gate is clear.`
    : `Waiting on ${routeName} dispatch readiness.`;
}
