import { describe, expect, it } from "vitest";
import { BASE_BIOMASS_PER_PART, BASE_PARTS_PER_SUPPLY } from "./balance";
import {
  advanceGame,
  createInitialGameState,
  getAutomationStatus,
  markBuildingVisited,
  purchaseMemoryPrimerUpgrade,
  setAutomationConfig
} from "./core";
import { deserializeGame, serializeGame } from "./save";
import type { GameState, RouteId, RouteMemoryUpgradeId } from "./types";

describe("earned Solder Nook automation", () => {
  it("starts disabled and cannot be enabled before route memory unlocks it", () => {
    const state = createInitialGameState();
    const requested = setAutomationConfig(state, {
      autoPressParts: true,
      autoPackSupplies: true,
      supplyTarget: 5
    });

    expect(state.automation).toEqual({
      autoPressParts: false,
      autoPackSupplies: false,
      supplyTarget: 3,
      autoRepeatRouteId: null
    });
    expect(getAutomationStatus(requested)).toMatchObject({
      autoPressPartsUnlocked: false,
      autoPackSuppliesUnlocked: false,
      autoPressPartsActive: false,
      autoPackSuppliesActive: false
    });
    expect(requested.automation.supplyTarget).toBe(5);
    expect(requested.automation.autoRepeatRouteId).toBeNull();
  });

  it("unlocks auto-press from Remembered Rows and auto-pack from Salvage Habits", () => {
    const withRows = makePostPrestigeState(["remembered_rows"]);
    const withSalvage = makePostPrestigeState(["remembered_rows", "salvage_habits"]);

    expect(getAutomationStatus(withRows)).toMatchObject({
      autoPressPartsUnlocked: true,
      autoPackSuppliesUnlocked: false
    });
    expect(getAutomationStatus(withSalvage)).toMatchObject({
      autoPressPartsUnlocked: true,
      autoPackSuppliesUnlocked: true
    });
  });

  it("auto-presses parts for the current route objective inside the sim tick", () => {
    const state = setAutomationConfig(
      {
        ...makePostPrestigeState(["remembered_rows"]),
        resources: {
          ...createInitialGameState().resources,
          biomass: BASE_BIOMASS_PER_PART * BASE_PARTS_PER_SUPPLY
        }
      },
      { autoPressParts: true }
    );

    const advanced = advanceGame(state, 1_000);

    expect(advanced.resources.parts).toBe(BASE_PARTS_PER_SUPPLY);
    expect(advanced.notifications).toEqual(state.notifications);
  });

  it("keeps supplies packed to the saved target when both routines are active", () => {
    const state = setAutomationConfig(
      {
        ...makePostPrestigeState(["remembered_rows", "salvage_habits"]),
        resources: {
          ...createInitialGameState().resources,
          biomass: BASE_BIOMASS_PER_PART * BASE_PARTS_PER_SUPPLY * 3
        }
      },
      {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 3
      }
    );

    const advanced = advanceGame(state, 1_000);

    expect(advanced.resources.supplies).toBe(3);
    expect(advanced.resources.parts).toBe(0);
  });

  it("auto-repeats the selected route after conversion automation makes it affordable", () => {
    const state = setAutomationConfig(
      {
        ...makePostPrestigeState(["remembered_rows", "salvage_habits"]),
        resources: {
          ...createInitialGameState().resources,
          biomass: BASE_BIOMASS_PER_PART * BASE_PARTS_PER_SUPPLY
        }
      },
      {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 1,
        autoRepeatRouteId: "market_alley_ruins"
      }
    );

    const advanced = advanceGame(state, 1_000);

    expect(advanced.expedition.active).toBe(true);
    expect(advanced.expedition.routeId).toBe("market_alley_ruins");
    expect(advanced.resources.supplies).toBe(0);
  });

  it("does not auto-repeat a selected route while locked, unaffordable, or already active", () => {
    const lockedRoute = setAutomationConfig(
      makePostPrestigeState(["remembered_rows", "salvage_habits"]),
      {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 0,
        autoRepeatRouteId: "old_arcology_door"
      }
    );
    const unaffordableRoute = setAutomationConfig(
      makePostPrestigeState(["remembered_rows", "salvage_habits"]),
      {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 0,
        autoRepeatRouteId: "market_alley_ruins"
      }
    );
    const activeRoute = {
      ...setAutomationConfig(
        {
          ...makePostPrestigeState(["remembered_rows", "salvage_habits"]),
          resources: {
            ...createInitialGameState().resources,
            supplies: 1
          }
        },
        {
          autoPressParts: true,
          autoPackSupplies: true,
          autoRepeatRouteId: "market_alley_ruins"
        }
      ),
      expedition: {
        ...createInitialGameState().expedition,
        active: true,
        routeId: "market_alley_ruins" as RouteId,
        remainingMs: 30_000,
        durationMs: 60_000,
        expectedCompletionAtMs: 30_000
      }
    };

    expect(advanceGame(lockedRoute, 1_000).expedition.active).toBe(false);
    expect(advanceGame(unaffordableRoute, 1_000).expedition.active).toBe(false);
    expect(advanceGame(activeRoute, 1_000).expedition.active).toBe(true);
    expect(advanceGame(activeRoute, 1_000).expedition.remainingMs).toBe(29_000);
  });

  it("preserves selected auto-repeat route across unrelated config updates and save/load", () => {
    const selectedRouteId: RouteId = "market_alley_ruins";
    const state = {
      ...makePostPrestigeState(["remembered_rows", "salvage_habits"]),
      automation: {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 3,
        autoRepeatRouteId: selectedRouteId
      }
    };

    const updated = setAutomationConfig(state, { supplyTarget: 6 });
    const loaded = deserializeGame(serializeGame(updated, 5_000), 5_000);

    expect(updated.automation.autoRepeatRouteId).toBe(selectedRouteId);
    expect(loaded.automation.autoRepeatRouteId).toBe(selectedRouteId);
    expect(loaded.automation.supplyTarget).toBe(6);
  });
});

function makePostPrestigeState(
  purchasedUpgradeIds: RouteMemoryUpgradeId[]
): GameState {
  const visited = (
    ["greenhouse", "workshop", "expedition_gate", "project_board"] as const
  ).reduce(
    (state, buildingId) => markBuildingVisited(state, buildingId),
    createInitialGameState()
  );
  const funded = {
    ...visited,
    resources: {
      ...visited.resources,
      routeMemory: purchasedUpgradeIds.length
    },
    prestige: {
      ...visited.prestige,
      runs: 1
    }
  };

  return purchasedUpgradeIds.reduce(
    (state, upgradeId) => purchaseMemoryPrimerUpgrade(state, upgradeId),
    funded
  );
}
