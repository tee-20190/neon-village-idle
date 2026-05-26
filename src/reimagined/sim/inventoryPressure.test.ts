import { describe, expect, it } from "vitest";

import { equipItem, initialState, saveLoadoutFrame, unequipItem } from "./engine";
import {
  INVENTORY_PRESSURE_LIMIT,
  inventoryPressureReport,
  inventoryProtectionReasons,
  inventorySafeSalvageCandidates
} from "./inventoryPressure";
import type { Equipment, GameState } from "./types";

describe("inventory pressure", () => {
  it("identifies safe auto-salvage candidates without mutating inventory", () => {
    const routeDrop = equipment("route_sump_dive_salvage", "mod", "salvage", "uncommon", 1.1);
    const rareCopy = equipment("rare_torch", "tool", "torch", "rare", 1.2);
    const bestWrench = equipment("best_wrench", "tool", "wrench", "uncommon", 1.25);
    const weakWrenches = Array.from({ length: INVENTORY_PRESSURE_LIMIT - 3 }, (_, index) =>
      equipment(`weak_wrench_${index}`, "tool", "wrench", "common", 0.85 + index * 0.005)
    );
    const state: GameState = {
      ...initialState(),
      inventory: [routeDrop, rareCopy, bestWrench, ...weakWrenches]
    };
    const inventoryIds = state.inventory.map((item) => item.id);

    const report = inventoryPressureReport(state);
    const candidateIds = report.safeCandidates.map((item) => item.id);

    expect(report.status).toBe("pressure");
    expect(report.autoSalvage.unlocked).toBe(true);
    expect(report.protectedIds).toContain("route_sump_dive_salvage");
    expect(report.protectedIds).toContain("rare_torch");
    expect(report.protectedIds).toContain("best_wrench");
    expect(candidateIds).toContain("weak_wrench_0");
    expect(candidateIds).not.toContain("route_sump_dive_salvage");
    expect(candidateIds).not.toContain("rare_torch");
    expect(candidateIds).not.toContain("best_wrench");
    expect(report.duplicateGroups[0]).toMatchObject({
      kind: "tool",
      defId: "wrench",
      total: INVENTORY_PRESSURE_LIMIT - 2
    });
    expect(state.inventory.map((item) => item.id)).toEqual(inventoryIds);
  });

  it("protects equipped gear and saved-frame gear from the candidate list", () => {
    const savedTool = equipment("saved_tool", "tool", "coil", "common", 1);
    const weakerTool = equipment("weaker_tool", "tool", "coil", "common", 0.8);
    let state: GameState = {
      ...initialState(),
      inventory: [savedTool, weakerTool]
    };

    state = equipItem(state, "fx_1", "saved_tool");
    state = saveLoadoutFrame(state, "A", "fx_1");
    state = unequipItem(state, "fx_1", "tool");

    expect(inventoryProtectionReasons(state, savedTool)).toContain("saved frame");
    expect(inventorySafeSalvageCandidates(state).map((item) => item.id)).toEqual([
      "weaker_tool"
    ]);
  });
});

function equipment(
  id: string,
  kind: Equipment["kind"],
  defId: Equipment["defId"],
  rarity: Equipment["rarity"],
  strength: number
): Equipment {
  return { id, kind, defId, rarity, strength };
}
