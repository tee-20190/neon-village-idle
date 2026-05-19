import { describe, expect, it } from "vitest";
import {
  createInitialGameState,
  equipGearwellItem,
  getGearwellEquipmentView,
  getPressureAssistedPressPreview,
  getRates,
  pressureAssistBiomassToParts
} from "./core";
import { GEARWELL_DEBUG_EQUIPMENT } from "./gearwellEquipment";
import { deserializeGame, serializeGame } from "./save";
import { SAVE_VERSION } from "./saveVersion";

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

  it("changes biomassPerSecond deterministically after Workshop rig equip and persists in v25 saves", () => {
    const base = createInitialGameState(1_000);
    const baseRate = getRates(base).biomassPerSecond;
    const equipped = equipGearwellItem(base, 2);
    const loaded = deserializeGame(serializeGame(equipped, 2_000), 2_000);

    expect(equipped.version).toBe(SAVE_VERSION);
    expect(getRates(equipped).biomassPerSecond).toBeCloseTo(baseRate * 1.09, 3);
    expect(loaded.gearwellEquipment.equipped.workshop_rig).toBe(2);
    expect(getRates(loaded).biomassPerSecond).toBeCloseTo(baseRate * 1.09, 3);
  });

  it("applies the magnitude-probe rig biomassPerSecond multipliers deterministically", () => {
    const base = createInitialGameState(1_000);
    const baseRate = getRates(base).biomassPerSecond;
    const expectedMultipliers = [
      ["Lantern Load Governor", 1.09],
      ["Pressure Regulator Cog", 1.5],
      ["Counterweight Cradle", 3.5],
      ["Resonance Coil Array", 10],
      ["Slag-Lit Conduit Bus", 25]
    ] as const;

    for (const [name, multiplier] of expectedMultipliers) {
      const item = GEARWELL_DEBUG_EQUIPMENT.find((rig) => rig.name === name);
      expect(item).toBeTruthy();
      const equipped = equipGearwellItem(base, item!.instanceId);

      expect(getGearwellEquipmentView(equipped).equippedItem?.instance.name).toBe(
        name
      );
      expect(getRates(equipped).biomassPerSecond).toBeCloseTo(
        baseRate * multiplier,
        3
      );
    }
  });

  it("preserves Slag-Lit Conduit Bus through v25 save/load and reapplies the high multiplier", () => {
    const base = createInitialGameState(1_000);
    const baseRate = getRates(base).biomassPerSecond;
    const equipped = equipGearwellItem(base, 6);
    const loaded = deserializeGame(serializeGame(equipped, 2_000), 2_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(getGearwellEquipmentView(loaded).equippedItem?.instance.name).toBe(
      "Slag-Lit Conduit Bus"
    );
    expect(getRates(loaded).biomassPerSecond).toBeCloseTo(baseRate * 25, 3);
  });

  it("keeps Pumphouse pressure-assisted press math unchanged for magnitude-probe rigs", () => {
    const base = createUnlockedPumphousePressState();

    for (const rig of GEARWELL_DEBUG_EQUIPMENT.filter(
      (item) => item.instanceId >= 3
    )) {
      const equipped = equipGearwellItem(base, rig.instanceId);
      const preview = getPressureAssistedPressPreview(equipped);
      const pressed = pressureAssistBiomassToParts(equipped, 1);

      expect(preview.baselineBiomassCost).toBe(120);
      expect(preview.effectiveBiomassCost).toBe(90);
      expect(pressed.resources.parts).toBe(1);
      expect(pressed.resources.biomass).toBe(410);
      expect(pressed.resources.steam).toBe(4);
      expect(pressed.works.pumphouse.lifetimeSteamSpent).toBe(1);
    }
  });
});

function createUnlockedPumphousePressState() {
  const base = createInitialGameState(1_000);
  return {
    ...base,
    resources: {
      ...base.resources,
      biomass: 500,
      steam: 5
    },
    works: {
      ...base.works,
      surfaces: {
        ...base.works.surfaces,
        pumphouse: { unlocked: true }
      },
      pumphouse: {
        ...base.works.pumphouse,
        unlocked: true
      }
    }
  };
}
