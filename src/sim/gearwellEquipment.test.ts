import { describe, expect, it } from "vitest";
import {
  createInitialGameState,
  equipGearwellItem,
  getGearwellEquipmentView,
  getRates
} from "./core";
import { deserializeGame, serializeGame } from "./save";

describe("Gearwell prototype equipment", () => {
  it("equips and swaps the one Workshop rig slot without mutating input", () => {
    const start = createInitialGameState(1_000);
    const baseRate = getRates(start).biomassPerSecond;
    const before = structuredClone(start);

    const firstEquip = equipGearwellItem(start, 1);
    const swapped = equipGearwellItem(firstEquip, 2);

    expect(start).toEqual(before);
    expect(getGearwellEquipmentView(firstEquip).equippedItem?.instance.name).toBe(
      "Sump Pressure Dial"
    );
    expect(firstEquip.gearwellEquipment.equipped.workshop_rig).toBe(1);
    expect(getRates(firstEquip).biomassPerSecond).toBeCloseTo(baseRate * 1.04, 3);
    expect(swapped.gearwellEquipment.equipped.workshop_rig).toBe(2);
    expect(getGearwellEquipmentView(swapped).equippedItem?.instance.name).toBe(
      "Lantern Load Governor"
    );
    expect(getRates(swapped).biomassPerSecond).toBeCloseTo(baseRate * 1.09, 3);
  });

  it("preserves the active slot and rolled stat through save/load", () => {
    const equipped = equipGearwellItem(createInitialGameState(1_000), 2);
    const loaded = deserializeGame(serializeGame(equipped, 2_000), 2_000);

    expect(loaded.gearwellEquipment).toEqual(equipped.gearwellEquipment);
    expect(getGearwellEquipmentView(loaded).equippedItem?.effectLabel).toBe(
      "+9% Light output"
    );
    expect(getRates(loaded).biomassPerSecond).toBeCloseTo(
      getRates(equipped).biomassPerSecond,
      3
    );
  });
});
