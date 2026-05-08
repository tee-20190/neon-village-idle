import {
  getAllSetDefinitions,
  getDropDefinition,
  getSetDefinition,
  type DropDefinition,
  type SetDefinition
} from "../content/dropDefinitions";
import { ROUTES } from "./balance";
import { getActiveDropModifiers } from "./drops";
import { cloneState } from "./state";
import type {
  DropInstance,
  DropSlot,
  GameState,
  ModifierChannel
} from "./types";

const DROP_SLOTS: DropSlot[] = ["lens", "kit", "charm"];

const CHANNEL_LABELS: Record<ModifierChannel, string> = {
  route_yield: "route yield",
  route_duration: "route time",
  condition_tolerance: "condition tolerance",
  rare_evidence_chance: "rare evidence",
  major_expedition_prep: "departure prep",
  supply_refund_chance: "supply return"
};

export interface DispatchLockerItem {
  instance: DropInstance;
  definition: DropDefinition;
  equipped: boolean;
  acknowledged: boolean;
  set: SetDefinition | null;
  originName: string;
  modifierLabel: string;
}

export interface DispatchLockerSetProgress {
  set: SetDefinition;
  ownedPieceDefIds: string[];
  equippedPieceDefIds: string[];
  bonusActive: boolean;
}

export interface DispatchLockerView {
  unlocked: boolean;
  inventory: DispatchLockerItem[];
  revealQueue: DispatchLockerItem[];
  selectedItem: DispatchLockerItem | null;
  equippedSlots: Record<DropSlot, DispatchLockerItem | null>;
  sets: DispatchLockerSetProgress[];
  modifiers: ReturnType<typeof getActiveDropModifiers>;
}

export function getDispatchLockerView(state: GameState): DispatchLockerView {
  const acknowledgedIds = new Set(state.drops.locker.acknowledgedInstanceIds);
  const inventory = state.drops.inventory
    .map((instance) => toLockerItem(state, instance, acknowledgedIds))
    .filter((item): item is DispatchLockerItem => Boolean(item));
  const inventoryById = new Map(
    inventory.map((item) => [item.instance.instanceId, item])
  );
  const revealQueue = inventory.filter((item) => !item.acknowledged);
  const selectedInstanceId =
    normalizeSelectedInstanceId(state, inventoryById) ??
    revealQueue[0]?.instance.instanceId ??
    inventory[0]?.instance.instanceId ??
    null;

  return {
    unlocked: state.drops.unlocked,
    inventory,
    revealQueue,
    selectedItem:
      selectedInstanceId === null ? null : inventoryById.get(selectedInstanceId) ?? null,
    equippedSlots: Object.fromEntries(
      DROP_SLOTS.map((slot) => {
        const instanceId = state.drops.equipped[slot];
        return [slot, instanceId === null ? null : inventoryById.get(instanceId) ?? null];
      })
    ) as Record<DropSlot, DispatchLockerItem | null>,
    sets: getSetProgress(inventory, state),
    modifiers: getActiveDropModifiers(state)
  };
}

export function selectDropInstance(
  state: GameState,
  instanceId: number | null
): GameState {
  const next = cloneState(state);
  next.drops.locker.selectedInstanceId = hasInventoryInstance(next, instanceId)
    ? instanceId
    : null;
  return next;
}

export function equipDropInstance(
  state: GameState,
  instanceId: number
): GameState {
  const instance = state.drops.inventory.find(
    (drop) => drop.instanceId === instanceId
  );
  if (!instance) return state;
  const definition = getDropDefinition(instance.defId);
  if (!definition) return state;

  const next = cloneState(state);
  next.drops.equipped[definition.slot] = instanceId;
  next.drops.locker.selectedInstanceId = instanceId;
  return next;
}

export function acknowledgeDropReveal(
  state: GameState,
  instanceId: number
): GameState {
  if (!hasInventoryInstance(state, instanceId)) return state;

  const next = cloneState(state);
  next.drops.locker.acknowledgedInstanceIds = addAcknowledgedInstanceId(
    next.drops.locker.acknowledgedInstanceIds,
    instanceId
  );
  next.drops.locker.lastRevealInstanceId = instanceId;
  return next;
}

export function acknowledgeAllDropReveals(state: GameState): GameState {
  const next = cloneState(state);
  const inventoryIds = next.drops.inventory.map((drop) => drop.instanceId);
  next.drops.locker.acknowledgedInstanceIds = Array.from(
    new Set([...next.drops.locker.acknowledgedInstanceIds, ...inventoryIds])
  );
  next.drops.locker.lastRevealInstanceId = inventoryIds.at(-1) ?? null;
  return next;
}

function toLockerItem(
  state: GameState,
  instance: DropInstance,
  acknowledgedIds: Set<number>
): DispatchLockerItem | null {
  const definition = getDropDefinition(instance.defId);
  if (!definition) return null;
  const set = definition.setMembership
    ? getSetDefinition(definition.setMembership) ?? null
    : null;
  return {
    instance,
    definition,
    equipped: Object.values(state.drops.equipped).includes(instance.instanceId),
    acknowledged: acknowledgedIds.has(instance.instanceId),
    set,
    originName: instance.acquiredRoute
      ? ROUTES[instance.acquiredRoute].name
      : "Unknown route",
    modifierLabel: `+${formatPercent(instance.rolledModifierValue)} ${CHANNEL_LABELS[definition.modifierChannel]}`
  };
}

function getSetProgress(
  inventory: DispatchLockerItem[],
  state: GameState
): DispatchLockerSetProgress[] {
  const ownedDefIds = new Set(inventory.map((item) => item.definition.id));
  const equippedDefIds = new Set(
    inventory
      .filter((item) => Object.values(state.drops.equipped).includes(item.instance.instanceId))
      .map((item) => item.definition.id)
  );

  return getAllSetDefinitions().map((set) => {
    const ownedPieceDefIds = set.pieceDefIds.filter((defId) =>
      ownedDefIds.has(defId)
    );
    const equippedPieceDefIds = set.pieceDefIds.filter((defId) =>
      equippedDefIds.has(defId)
    );
    return {
      set,
      ownedPieceDefIds,
      equippedPieceDefIds,
      bonusActive: equippedPieceDefIds.length >= 2
    };
  });
}

function normalizeSelectedInstanceId(
  state: GameState,
  inventoryById: Map<number, DispatchLockerItem>
): number | null {
  const selectedInstanceId = state.drops.locker.selectedInstanceId;
  return selectedInstanceId !== null && inventoryById.has(selectedInstanceId)
    ? selectedInstanceId
    : null;
}

function hasInventoryInstance(
  state: GameState,
  instanceId: number | null
): instanceId is number {
  return (
    typeof instanceId === "number" &&
    state.drops.inventory.some((drop) => drop.instanceId === instanceId)
  );
}

function addAcknowledgedInstanceId(
  acknowledgedInstanceIds: number[],
  instanceId: number
): number[] {
  return Array.from(new Set([...acknowledgedInstanceIds, instanceId]));
}

function formatPercent(value: number): string {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
}
