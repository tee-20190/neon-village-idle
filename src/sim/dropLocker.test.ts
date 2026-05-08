import { describe, expect, it } from "vitest";
import { createInitialGameState } from "./core";
import {
  acknowledgeAllDropReveals,
  acknowledgeDropReveal,
  equipDropInstance,
  getDispatchLockerView,
  selectDropInstance
} from "./dropLocker";
import type { DropInstance, GameState } from "./types";

describe("dispatch locker helpers", () => {
  it("derives equipped slots, selected item, set progress, and reveal queue", () => {
    const state = withDrops([
      makeDrop(1, "drop.silt_glass", "common", 2),
      makeDrop(2, "drop.canal_spool", "uncommon", 4),
      makeDrop(3, "drop.pebble_knot", "rare", 5)
    ]);
    const view = getDispatchLockerView({
      ...state,
      drops: {
        ...state.drops,
        equipped: {
          lens: 1,
          kit: 2,
          charm: null
        },
        locker: {
          ...state.drops.locker,
          selectedInstanceId: 2,
          acknowledgedInstanceIds: [1]
        }
      }
    });

    expect(view.unlocked).toBe(true);
    expect(view.selectedItem?.definition.id).toBe("drop.canal_spool");
    expect(view.equippedSlots.lens?.definition.id).toBe("drop.silt_glass");
    expect(view.equippedSlots.kit?.definition.id).toBe("drop.canal_spool");
    expect(view.revealQueue.map((item) => item.instance.instanceId)).toEqual([
      2,
      3
    ]);
    expect(
      view.sets.find((set) => set.set.id === "canal_silt")
    ).toMatchObject({
      ownedPieceDefIds: [
        "drop.silt_glass",
        "drop.canal_spool",
        "drop.pebble_knot"
      ],
      equippedPieceDefIds: ["drop.silt_glass", "drop.canal_spool"],
      bonusActive: true
    });
  });

  it("selects and equips by instance id without mutating input", () => {
    const state = withDrops([
      makeDrop(1, "drop.silt_glass", "common", 2),
      makeDrop(2, "drop.canal_spool", "uncommon", 4)
    ]);
    const before = structuredClone(state);
    const selected = selectDropInstance(state, 2);
    const equipped = equipDropInstance(selected, 2);

    expect(state).toEqual(before);
    expect(selected.drops.locker.selectedInstanceId).toBe(2);
    expect(equipped.drops.equipped.kit).toBe(2);
    expect(equipped.drops.locker.selectedInstanceId).toBe(2);
  });

  it("clears bad selections and ignores missing equip ids", () => {
    const state = withDrops([makeDrop(1, "drop.silt_glass", "common", 2)]);

    expect(selectDropInstance(state, 999).drops.locker.selectedInstanceId).toBeNull();
    expect(equipDropInstance(state, 999)).toBe(state);
  });

  it("acknowledges one or all reveal ids", () => {
    const state = withDrops([
      makeDrop(1, "drop.silt_glass", "common", 2),
      makeDrop(2, "drop.canal_spool", "uncommon", 4),
      makeDrop(3, "drop.pebble_knot", "rare", 5)
    ]);
    const one = acknowledgeDropReveal(state, 2);
    const all = acknowledgeAllDropReveals(one);

    expect(one.drops.locker.acknowledgedInstanceIds).toEqual([2]);
    expect(one.drops.locker.lastRevealInstanceId).toBe(2);
    expect(getDispatchLockerView(one).revealQueue.map((item) => item.instance.instanceId))
      .toEqual([1, 3]);
    expect(all.drops.locker.acknowledgedInstanceIds).toEqual([2, 1, 3]);
    expect(getDispatchLockerView(all).revealQueue).toEqual([]);
  });
});

function withDrops(drops: DropInstance[]): GameState {
  const state = createInitialGameState(1_000);
  return {
    ...state,
    drops: {
      ...state.drops,
      inventory: drops,
      discoveredDefs: Array.from(new Set(drops.map((drop) => drop.defId))),
      unlocked: true,
      nextInstanceId: drops.length + 1
    }
  };
}

function makeDrop(
  instanceId: number,
  defId: string,
  rarity: DropInstance["rolledRarity"],
  value: number
): DropInstance {
  return {
    instanceId,
    defId,
    rolledRarity: rarity,
    rolledModifierValue: value,
    refinementLevel: 0,
    acquiredAt: instanceId * 100,
    acquiredRoute: "market_alley_ruins"
  };
}
