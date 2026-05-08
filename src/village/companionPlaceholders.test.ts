import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../sim/core";
import type { CompanionInstance, GameState } from "../sim/types";
import { getCompanionVillagePlaceholders } from "./companionPlaceholders";

describe("companion village placeholders", () => {
  it("derives at most three displayed companion placeholders by habitat zone", () => {
    const state = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote"),
      makeCompanion(3, "companion.skylight_pip"),
      makeCompanion(4, "companion.cinder_wisp")
    ]);

    const placeholders = getCompanionVillagePlaceholders(state);

    expect(placeholders).toHaveLength(3);
    expect(placeholders.map((placeholder) => placeholder.name)).toEqual([
      "Rowan Sprout",
      "Dock Mote",
      "Skylight Pip"
    ]);
    expect(placeholders.map((placeholder) => placeholder.zoneId)).toEqual([
      "glowhouse-interior",
      "commons-plaza",
      "glowhouse-interior"
    ]);
    expect(placeholders.map((placeholder) => placeholder.initials)).toEqual([
      "RS",
      "DM",
      "SP"
    ]);
  });

  it("skips empty, duplicate, and malformed displayed slots", () => {
    const state = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote")
    ]);

    const placeholders = getCompanionVillagePlaceholders({
      ...state,
      companions: {
        ...state.companions,
        displayed: [1, 1, 999]
      }
    });

    expect(placeholders.map((placeholder) => placeholder.instanceId)).toEqual([
      1
    ]);
  });
});

function withCompanions(companions: CompanionInstance[]): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    companions: {
      ...state.companions,
      unlocked: true,
      inventory: companions,
      discoveredDefs: Array.from(new Set(companions.map((item) => item.defId))),
      displayed: [1, 2, 3],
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
