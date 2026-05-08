import { describe, expect, it } from "vitest";
import {
  acknowledgeAllCompanionReveals,
  acknowledgeCompanionReveal,
  displayCompanionInSlot,
  getCompanionHabitatView,
  removeCompanionFromDisplaySlot,
  selectCompanionHabitat,
  selectCompanionInstance
} from "./companionHabitat";
import { createInitialGameState } from "./core";
import type { CompanionInstance, GameState } from "./types";

describe("companion habitat helpers", () => {
  it("derives locked and unlocked habitat, codex, reveal, and modifier views", () => {
    const locked = getCompanionHabitatView(createInitialGameState(0));
    expect(locked.unlocked).toBe(false);
    expect(locked.codexRows).toHaveLength(12);
    expect(locked.revealQueue).toEqual([]);

    const state = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote"),
      makeCompanion(3, "companion.cinder_wisp")
    ]);
    const view = getCompanionHabitatView({
      ...state,
      companions: {
        ...state.companions,
        displayed: [1, 2, null],
        ui: {
          ...state.companions.ui,
          selectedInstanceId: 2,
          acknowledgedInstanceIds: [1],
          selectedHabitat: "plaza"
        }
      }
    });

    expect(view.unlocked).toBe(true);
    expect(view.selectedItem?.definition.id).toBe("companion.dock_mote");
    expect(view.displayedSlots.map((slot) => slot.item?.instance.instanceId ?? null))
      .toEqual([1, 2, null]);
    expect(view.revealQueue.map((item) => item.instance.instanceId)).toEqual([
      2,
      3
    ]);
    expect(
      view.habitatGroups.find((group) => group.id === "glowhouse")?.items
        .length
    ).toBe(1);
    expect(
      view.habitatGroups.find((group) => group.id === "plaza")?.items.length
    ).toBe(2);
    expect(view.codexRows.filter((row) => row.discovered)).toHaveLength(3);
    expect(view.codexTiers.map((tier) => tier.label)).toEqual([
      "25%",
      "50%",
      "75%",
      "100%"
    ]);
    expect(view.modifiers.displayedTotal).toBe(6);
  });

  it("selects, displays, removes, and acknowledges without mutating input", () => {
    const state = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote"),
      makeCompanion(3, "companion.cinder_wisp")
    ]);
    const before = structuredClone(state);

    const selected = selectCompanionInstance(state, 2);
    const displayed = displayCompanionInSlot(selected, 2, 1);
    const removed = removeCompanionFromDisplaySlot(displayed, 1);
    const acknowledged = acknowledgeCompanionReveal(removed, 3);
    const allAcknowledged = acknowledgeAllCompanionReveals(acknowledged);
    const habitatSelected = selectCompanionHabitat(allAcknowledged, "glowhouse");

    expect(state).toEqual(before);
    expect(selected.companions.ui.selectedInstanceId).toBe(2);
    expect(displayed.companions.displayed[1]).toBe(2);
    expect(removed.companions.displayed[1]).toBeNull();
    expect(acknowledged.companions.ui.acknowledgedInstanceIds).toEqual([3]);
    expect(acknowledged.companions.ui.lastRevealInstanceId).toBe(3);
    expect(allAcknowledged.companions.ui.acknowledgedInstanceIds).toEqual([
      3,
      1,
      2
    ]);
    expect(habitatSelected.companions.ui.selectedHabitat).toBe("glowhouse");
  });

  it("clears bad selections and ignores missing display ids", () => {
    const state = withCompanions([makeCompanion(1, "companion.rowan_sprout")]);

    expect(selectCompanionInstance(state, 999).companions.ui.selectedInstanceId)
      .toBeNull();
    expect(displayCompanionInSlot(state, 999, 0)).toBe(state);
    expect(acknowledgeCompanionReveal(state, 999)).toBe(state);
  });
});

function withCompanions(companions: CompanionInstance[]): GameState {
  const state = createInitialGameState(1_000);
  return {
    ...state,
    companions: {
      ...state.companions,
      unlocked: true,
      inventory: companions,
      discoveredDefs: Array.from(new Set(companions.map((item) => item.defId))),
      displayed: [1, null, null],
      nextInstanceId: companions.length + 1
    }
  };
}

function makeCompanion(
  instanceId: number,
  defId: string
): CompanionInstance {
  return {
    instanceId,
    defId,
    bondXp: 0,
    bondLevel: 0,
    discoveredAt: instanceId * 100,
    discoveredFromRoute: "market_alley_ruins",
    lastBondedAt: null
  };
}
