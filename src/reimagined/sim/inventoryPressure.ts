import type { Equipment, GameState } from "./types";

export const INVENTORY_CROWDED_LIMIT = 12;
export const INVENTORY_PRESSURE_LIMIT = 18;

export type InventoryPressureStatus = "comfortable" | "crowded" | "pressure";

export interface InventoryDuplicateGroup {
  key: string;
  kind: Equipment["kind"];
  defId: Equipment["defId"];
  total: number;
  protectedCount: number;
  safeCandidateCount: number;
}

export interface AutoSalvageDesignSpec {
  unlocked: boolean;
  unlockLine: string;
  ruleLine: string;
  protectedLine: string;
  outputLine: string;
}

export interface InventoryPressureReport {
  count: number;
  crowdedAt: number;
  pressureAt: number;
  status: InventoryPressureStatus;
  protectedIds: string[];
  safeCandidates: Equipment[];
  duplicateGroups: InventoryDuplicateGroup[];
  nextAction: string;
  autoSalvage: AutoSalvageDesignSpec;
}

export function inventoryPressureReport(state: GameState): InventoryPressureReport {
  const protectedIds = state.inventory
    .filter((item) => inventoryProtectionReasons(state, item).length > 0)
    .map((item) => item.id);
  const safeCandidates = inventorySafeSalvageCandidates(state);
  const duplicateGroups = inventoryDuplicateGroups(state, protectedIds, safeCandidates);
  const status = inventoryPressureStatus(state.inventory.length);
  const autoSalvageUnlocked = state.inventory.length >= INVENTORY_PRESSURE_LIMIT;

  return {
    count: state.inventory.length,
    crowdedAt: INVENTORY_CROWDED_LIMIT,
    pressureAt: INVENTORY_PRESSURE_LIMIT,
    status,
    protectedIds,
    safeCandidates,
    duplicateGroups,
    nextAction: inventoryPressureNextAction(status, safeCandidates.length),
    autoSalvage: {
      unlocked: autoSalvageUnlocked,
      unlockLine: autoSalvageUnlocked
        ? "Auto-Salvage spec is unlocked for review."
        : `Auto-Salvage stays locked until inventory reaches ${INVENTORY_PRESSURE_LIMIT} items.`,
      ruleLine:
        "Candidate rule: common and uncommon duplicate gear below the best known copy for its slot.",
      protectedLine:
        "Protected: equipped gear, saved frames, first-clear route gear, rare/exotic gear, and the best known copy.",
      outputLine:
        "Output remains design-only here: future salvage should feed a Collection Archive before deleting anything."
    }
  };
}

export function inventorySafeSalvageCandidates(state: GameState): Equipment[] {
  const groupTotals = equipmentGroupTotals(state);
  return [...state.inventory]
    .filter((item) => {
      if (item.rarity !== "common" && item.rarity !== "uncommon") return false;
      if ((groupTotals.get(equipmentKey(item)) ?? 0) <= 1) return false;
      return inventoryProtectionReasons(state, item).length === 0;
    })
    .sort(compareSalvageCandidate);
}

export function inventoryProtectionReasons(state: GameState, item: Equipment): string[] {
  const reasons: string[] = [];
  if (equippedEquipmentIds(state).has(item.id)) reasons.push("equipped");
  if (savedLoadoutFrameIds(state).has(item.id)) reasons.push("saved frame");
  if (item.id.startsWith("route_")) reasons.push("first-clear route gear");
  if (item.rarity === "rare" || item.rarity === "exotic") reasons.push("rare or exotic");
  if (bestKnownEquipmentIds(state).has(item.id)) reasons.push("best known copy");
  return reasons;
}

function inventoryPressureStatus(count: number): InventoryPressureStatus {
  if (count >= INVENTORY_PRESSURE_LIMIT) return "pressure";
  if (count >= INVENTORY_CROWDED_LIMIT) return "crowded";
  return "comfortable";
}

function inventoryPressureNextAction(
  status: InventoryPressureStatus,
  safeCandidateCount: number
): string {
  if (status === "comfortable") return "No cleanup pressure yet.";
  if (safeCandidateCount > 0) {
    return "Review safe duplicate candidates before adding salvage economics.";
  }
  return "Inventory is crowded, but protected gear needs manual review first.";
}

function inventoryDuplicateGroups(
  state: GameState,
  protectedIds: string[],
  safeCandidates: Equipment[]
): InventoryDuplicateGroup[] {
  const protectedSet = new Set(protectedIds);
  const candidateSet = new Set(safeCandidates.map((item) => item.id));
  const groups = new Map<string, Equipment[]>();
  for (const item of state.inventory) {
    const key = equipmentKey(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  return [...groups.entries()]
    .filter(([, items]) => items.length > 1)
    .map(([key, items]) => ({
      key,
      kind: items[0].kind,
      defId: items[0].defId,
      total: items.length,
      protectedCount: items.filter((item) => protectedSet.has(item.id)).length,
      safeCandidateCount: items.filter((item) => candidateSet.has(item.id)).length
    }));
}

function equippedEquipmentIds(state: GameState): Set<string> {
  const ids = new Set<string>();
  for (const fixer of state.fixers) {
    for (const slot of ["tool", "mod", "token"] as const) {
      const item = fixer.loadout[slot];
      if (item) ids.add(item.id);
    }
  }
  return ids;
}

function savedLoadoutFrameIds(state: GameState): Set<string> {
  const ids = new Set<string>();
  for (const frame of Object.values(state.loadoutFrames)) {
    if (frame.tool) ids.add(frame.tool);
    if (frame.mod) ids.add(frame.mod);
    if (frame.token) ids.add(frame.token);
  }
  return ids;
}

function bestKnownEquipmentIds(state: GameState): Set<string> {
  const best = new Map<string, Equipment>();
  for (const item of allEquipment(state)) {
    const key = equipmentKey(item);
    const current = best.get(key);
    if (!current || compareEquipmentPower(item, current) > 0) {
      best.set(key, item);
    }
  }
  return new Set([...best.values()].map((item) => item.id));
}

function allEquipment(state: GameState): Equipment[] {
  const items = [...state.inventory];
  for (const fixer of state.fixers) {
    for (const slot of ["tool", "mod", "token"] as const) {
      const item = fixer.loadout[slot];
      if (item) items.push(item);
    }
  }
  return items;
}

function equipmentGroupTotals(state: GameState): Map<string, number> {
  const totals = new Map<string, number>();
  for (const item of allEquipment(state)) {
    const key = equipmentKey(item);
    totals.set(key, (totals.get(key) ?? 0) + 1);
  }
  return totals;
}

function equipmentKey(item: Equipment): string {
  return `${item.kind}:${item.defId}`;
}

function compareEquipmentPower(a: Equipment, b: Equipment): number {
  const rarityDelta = rarityRank(a.rarity) - rarityRank(b.rarity);
  if (rarityDelta !== 0) return rarityDelta;
  return a.strength - b.strength;
}

function compareSalvageCandidate(a: Equipment, b: Equipment): number {
  const rarityDelta = rarityRank(a.rarity) - rarityRank(b.rarity);
  if (rarityDelta !== 0) return rarityDelta;
  const strengthDelta = a.strength - b.strength;
  if (strengthDelta !== 0) return strengthDelta;
  return a.id.localeCompare(b.id);
}

function rarityRank(rarity: Equipment["rarity"]): number {
  if (rarity === "exotic") return 4;
  if (rarity === "rare") return 3;
  if (rarity === "uncommon") return 2;
  return 1;
}
