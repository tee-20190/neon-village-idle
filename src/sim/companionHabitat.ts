import {
  COMPANION_CODEX_TIERS,
  getAllCompanionDefinitions,
  getCompanionDefinition,
  type CompanionDefinition
} from "../content/companionDefinitions";
import { ROUTES } from "./balance";
import {
  displayCompanion,
  getActiveCompanionModifiers,
  getCompanionCodexProgress,
  removeDisplayedCompanion,
  type CompanionDisplaySlotIndex
} from "./companions";
import {
  formatCompanionModifierLabel,
  getCompanionCodexCopy,
  getCompanionHabitatLabel,
  getCompanionPresentationCopy,
  type CompanionCodexCopy,
  type CompanionPresentationCopy
} from "./companionPresentation";
import { cloneState } from "./state";
import type {
  CompanionHabitatId,
  CompanionInstance,
  GameState
} from "./types";

export type CompanionHabitatFilter = CompanionHabitatId | "all";

export interface CompanionHabitatItem {
  readonly instance: CompanionInstance;
  readonly definition: CompanionDefinition;
  readonly acknowledged: boolean;
  readonly selected: boolean;
  readonly displayedSlotIndex: CompanionDisplaySlotIndex | null;
  readonly habitatLabel: string;
  readonly originName: string;
  readonly modifierLabel: string;
  readonly presentation: CompanionPresentationCopy;
}

export interface CompanionDisplayedSlot {
  readonly slotIndex: CompanionDisplaySlotIndex;
  readonly item: CompanionHabitatItem | null;
}

export interface CompanionHabitatGroup {
  readonly id: CompanionHabitatFilter;
  readonly label: string;
  readonly items: CompanionHabitatItem[];
}

export interface CompanionCodexRow {
  readonly definition: CompanionDefinition;
  readonly discovered: boolean;
  readonly instance: CompanionInstance | null;
  readonly presentation: CompanionCodexCopy;
}

export interface CompanionCodexTierRow {
  readonly id: string;
  readonly label: string;
  readonly threshold: number;
  readonly bonusValue: number;
  readonly unlocked: boolean;
}

export interface CompanionHabitatView {
  readonly unlocked: boolean;
  readonly selectedHabitat: CompanionHabitatFilter;
  readonly inventory: CompanionHabitatItem[];
  readonly revealQueue: CompanionHabitatItem[];
  readonly selectedItem: CompanionHabitatItem | null;
  readonly displayedSlots: CompanionDisplayedSlot[];
  readonly habitatGroups: CompanionHabitatGroup[];
  readonly codexRows: CompanionCodexRow[];
  readonly codexTiers: CompanionCodexTierRow[];
  readonly codexProgress: ReturnType<typeof getCompanionCodexProgress>;
  readonly modifiers: ReturnType<typeof getActiveCompanionModifiers>;
}

const HABITAT_LABELS: Record<CompanionHabitatFilter, string> = {
  all: "All companions",
  glowhouse: "Glowhouse habitat",
  plaza: "Commons Plaza habitat"
};

export function getCompanionHabitatView(state: GameState): CompanionHabitatView {
  const acknowledgedIds = new Set(state.companions.ui.acknowledgedInstanceIds);
  const inventory = state.companions.inventory
    .map((instance) => toHabitatItem(state, instance, acknowledgedIds))
    .filter((item): item is CompanionHabitatItem => Boolean(item));
  const inventoryById = new Map(
    inventory.map((item) => [item.instance.instanceId, item])
  );
  const revealQueue = inventory.filter((item) => !item.acknowledged);
  const selectedInstanceId =
    normalizeSelectedInstanceId(state, inventoryById) ??
    revealQueue[0]?.instance.instanceId ??
    inventory[0]?.instance.instanceId ??
    null;
  const selectedItem =
    selectedInstanceId === null ? null : inventoryById.get(selectedInstanceId) ?? null;
  const displayedSlots = state.companions.displayed.map(
    (instanceId, slotIndex) => ({
      slotIndex: slotIndex as CompanionDisplaySlotIndex,
      item: instanceId === null ? null : inventoryById.get(instanceId) ?? null
    })
  );
  const discoveredDefs = new Set(state.companions.discoveredDefs);
  const codexRows = getAllCompanionDefinitions().map((definition) => ({
    definition,
    discovered: discoveredDefs.has(definition.id),
    instance:
      inventory.find((item) => item.definition.id === definition.id)?.instance ??
      null
  })).map((row) => ({
    ...row,
    presentation: getCompanionCodexCopy(row.definition, row.instance)
  }));
  const codexProgress = getCompanionCodexProgress(state);
  const unlockedTierIds = new Set(codexProgress.unlockedTierIds);

  return {
    unlocked: state.companions.unlocked,
    selectedHabitat: state.companions.ui.selectedHabitat,
    inventory,
    revealQueue,
    selectedItem,
    displayedSlots,
    habitatGroups: getHabitatGroups(inventory),
    codexRows,
    codexTiers: COMPANION_CODEX_TIERS.map((tier) => ({
      id: tier.id,
      label: tier.label,
      threshold: tier.threshold,
      bonusValue: tier.bonusValue,
      unlocked: unlockedTierIds.has(tier.id)
    })),
    codexProgress,
    modifiers: getActiveCompanionModifiers(state)
  };
}

export function selectCompanionInstance(
  state: GameState,
  instanceId: number | null
): GameState {
  const next = cloneState(state);
  next.companions.ui.selectedInstanceId = hasCompanionInstance(next, instanceId)
    ? instanceId
    : null;
  return next;
}

export function displayCompanionInSlot(
  state: GameState,
  instanceId: number,
  slotIndex: CompanionDisplaySlotIndex
): GameState {
  const next = displayCompanion(state, instanceId, slotIndex);
  if (next === state) return state;
  const withSelection = cloneState(next);
  withSelection.companions.ui.selectedInstanceId = instanceId;
  return withSelection;
}

export function removeCompanionFromDisplaySlot(
  state: GameState,
  slotIndex: CompanionDisplaySlotIndex
): GameState {
  return removeDisplayedCompanion(state, slotIndex);
}

export function acknowledgeCompanionReveal(
  state: GameState,
  instanceId: number
): GameState {
  if (!hasCompanionInstance(state, instanceId)) return state;

  const next = cloneState(state);
  next.companions.ui.acknowledgedInstanceIds = addAcknowledgedInstanceId(
    next.companions.ui.acknowledgedInstanceIds,
    instanceId
  );
  next.companions.ui.lastRevealInstanceId = instanceId;
  return next;
}

export function acknowledgeAllCompanionReveals(state: GameState): GameState {
  const next = cloneState(state);
  const inventoryIds = next.companions.inventory.map(
    (companion) => companion.instanceId
  );
  next.companions.ui.acknowledgedInstanceIds = Array.from(
    new Set([...next.companions.ui.acknowledgedInstanceIds, ...inventoryIds])
  );
  next.companions.ui.lastRevealInstanceId = inventoryIds.at(-1) ?? null;
  return next;
}

export function selectCompanionHabitat(
  state: GameState,
  habitat: CompanionHabitatFilter
): GameState {
  const next = cloneState(state);
  next.companions.ui.selectedHabitat = habitat;
  return next;
}

function toHabitatItem(
  state: GameState,
  instance: CompanionInstance,
  acknowledgedIds: Set<number>
): CompanionHabitatItem | null {
  const definition = getCompanionDefinition(instance.defId);
  if (!definition) return null;
  const displayedSlotIndex = state.companions.displayed.findIndex(
    (instanceId) => instanceId === instance.instanceId
  );
  const normalizedSlotIndex =
    displayedSlotIndex >= 0
      ? (displayedSlotIndex as CompanionDisplaySlotIndex)
      : null;
  const presentation = getCompanionPresentationCopy(
    instance,
    normalizedSlotIndex
  );
  if (!presentation) return null;

  return {
    instance,
    definition,
    acknowledged: acknowledgedIds.has(instance.instanceId),
    selected: state.companions.ui.selectedInstanceId === instance.instanceId,
    displayedSlotIndex: normalizedSlotIndex,
    habitatLabel: getCompanionHabitatLabel(definition.habitat),
    originName: instance.discoveredFromRoute
      ? ROUTES[instance.discoveredFromRoute].name
      : "Rainline Commons",
    modifierLabel: formatCompanionModifierLabel(
      definition.passiveChannel,
      definition.passiveValue
    ),
    presentation
  };
}

function getHabitatGroups(
  inventory: CompanionHabitatItem[]
): CompanionHabitatGroup[] {
  return (["all", "glowhouse", "plaza"] as const).map((id) => ({
    id,
    label: HABITAT_LABELS[id],
    items:
      id === "all"
        ? inventory
        : inventory.filter((item) => item.definition.habitat === id)
  }));
}

function normalizeSelectedInstanceId(
  state: GameState,
  inventoryById: Map<number, CompanionHabitatItem>
): number | null {
  const selectedInstanceId = state.companions.ui.selectedInstanceId;
  return selectedInstanceId !== null && inventoryById.has(selectedInstanceId)
    ? selectedInstanceId
    : null;
}

function hasCompanionInstance(
  state: GameState,
  instanceId: number | null
): instanceId is number {
  return (
    typeof instanceId === "number" &&
    state.companions.inventory.some(
      (companion) => companion.instanceId === instanceId
    )
  );
}

function addAcknowledgedInstanceId(
  acknowledgedInstanceIds: number[],
  instanceId: number
): number[] {
  return Array.from(new Set([...acknowledgedInstanceIds, instanceId]));
}
