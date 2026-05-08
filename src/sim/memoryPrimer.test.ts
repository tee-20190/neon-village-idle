import { describe, expect, it } from "vitest";
import {
  MEMORY_PRIMER_EFFECTS,
  MEMORY_PRIMER_ORDER,
  PRESTIGE_REQUIREMENTS,
  PROJECTS
} from "./balance";
import {
  applyRunObjectiveAction,
  canPurchaseMemoryPrimerUpgrade,
  completeMajorExpedition,
  createEmptyRouteCompletions,
  createInitialGameState,
  getMemoryPrimerUpgradeStatus,
  getRates,
  getRouteDurationMs,
  getRunObjective,
  markBuildingVisited,
  purchaseMemoryPrimerUpgrade
} from "./core";

describe("Memory Primer route memory tutorial", () => {
  it("stays locked until after the first Major Expedition", () => {
    const start = createInitialGameState();

    expect(canPurchaseMemoryPrimerUpgrade(start, "remembered_rows")).toBe(false);
    expect(purchaseMemoryPrimerUpgrade(start, "remembered_rows")).toBe(start);
    expect(
      getMemoryPrimerUpgradeStatus(start).map((upgrade) => upgrade.canPurchase)
    ).toEqual(MEMORY_PRIMER_ORDER.map(() => false));
  });

  it("spends routeMemory on one-time permanent tutorial upgrades", () => {
    const postFirstPrestige = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        routeMemory: 3
      },
      prestige: {
        ...createInitialGameState().prestige,
        runs: 1
      }
    };

    const withRows = purchaseMemoryPrimerUpgrade(
      postFirstPrestige,
      "remembered_rows"
    );
    const withLantern = purchaseMemoryPrimerUpgrade(withRows, "lantern_recall");
    const marketDurationBeforeLantern = getRouteDurationMs(
      withRows,
      "market_alley_ruins"
    );
    const marketDurationAfterLantern = getRouteDurationMs(
      withLantern,
      "market_alley_ruins"
    );
    const withSalvage = purchaseMemoryPrimerUpgrade(
      withLantern,
      "salvage_habits"
    );
    const withoutRowsAtSameMemory = {
      ...postFirstPrestige,
      resources: {
        ...postFirstPrestige.resources,
        routeMemory: withRows.resources.routeMemory
      }
    };

    expect(withRows.resources.routeMemory).toBe(2);
    expect(getRates(withRows).biomassPerSecond).toBeCloseTo(
      getRates(withoutRowsAtSameMemory).biomassPerSecond *
        MEMORY_PRIMER_EFFECTS.rememberedRowsBiomassMultiplier,
      3
    );
    expect(getRates(withLantern).expeditionSpeedMultiplier).toBeCloseTo(
      getRates(withRows).expeditionSpeedMultiplier +
        MEMORY_PRIMER_EFFECTS.lanternRecallSpeedBonus,
      3
    );
    expect(marketDurationAfterLantern).toBeLessThan(marketDurationBeforeLantern);
    expect(withSalvage.resources.routeMemory).toBe(0);
    expect(withSalvage.resources.scrap).toBe(
      MEMORY_PRIMER_EFFECTS.salvageHabitsScrap
    );
    expect(withSalvage.resources.scrap).toBeGreaterThanOrEqual(
      PROJECTS["patch-glowhouse-skylights"].cost.find(
        (cost) => cost.resource === "scrap"
      )?.amount ?? Infinity
    );
    expect(withSalvage.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([
      "remembered_rows",
      "lantern_recall",
      "salvage_habits"
    ]);
    expect(withRows.notifications[0]).toContain("Route memory learned");
    expect(withRows.notifications[1]).toContain(
      "Visible now: Glowhouse biomass production is higher"
    );
    expect(withLantern.notifications[1]).toContain(
      "Visible now: Lantern Gate route timers are shorter"
    );
    expect(withSalvage.notifications[1]).toContain(
      "Visible now: the run recovers to at least 70 scrap"
    );
    expect(purchaseMemoryPrimerUpgrade(withSalvage, "salvage_habits")).toBe(
      withSalvage
    );
  });

  it("makes the first spendable route memory habit the post-return objective", () => {
    const postFirstPrestige = makePostFirstPrestigeState();
    const objective = getRunObjective(postFirstPrestige);

    expect(objective).toMatchObject({
      id: "spend_route_memory",
      title: "Spend route memory",
      actionLabel: "Open Route Memory",
      targetPanel: "prestige",
      targetMemoryPrimerUpgradeId: "remembered_rows",
      progress: {
        current: 1,
        required: 1,
        label: "Remembered Rows memory"
      }
    });

    const withRows = applyRunObjectiveAction(postFirstPrestige, objective);

    expect(withRows.resources.routeMemory).toBe(
      postFirstPrestige.resources.routeMemory - 1
    );
    expect(withRows.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([
      "remembered_rows"
    ]);
    expect(getRunObjective(withRows)).toMatchObject({
      id: "spend_route_memory",
      targetMemoryPrimerUpgradeId: "lantern_recall"
    });
  });

  it("cannot purchase after the first Major Expedition without enough routeMemory", () => {
    const postFirstPrestigeWithoutMemory = {
      ...createInitialGameState(),
      prestige: {
        ...createInitialGameState().prestige,
        runs: 1
      }
    };

    expect(
      canPurchaseMemoryPrimerUpgrade(
        postFirstPrestigeWithoutMemory,
        "lantern_recall"
      )
    ).toBe(false);
    expect(
      purchaseMemoryPrimerUpgrade(
        postFirstPrestigeWithoutMemory,
        "lantern_recall"
      )
    ).toBe(postFirstPrestigeWithoutMemory);
  });

  it("preserves Memory Primer choices and reapplies starter resources after prestige", () => {
    const purchasedUpgradeIds = ["remembered_rows", "salvage_habits"] as const;
    const ready = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        scrap: 99,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      },
      prestige: {
        ...createInitialGameState().prestige,
        runs: 1,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          flooded_server_farm: 2
        },
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          flooded_server_farm: 5
        },
        memoryPrimer: {
          purchasedUpgradeIds: [...purchasedUpgradeIds]
        }
      }
    };

    const prestiged = completeMajorExpedition(ready);

    expect(prestiged.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([
      "remembered_rows",
      "salvage_habits"
    ]);
    expect(getRates(prestiged).biomassPerSecond).toBeCloseTo(
      getRates({
        ...prestiged,
        prestige: {
          ...prestiged.prestige,
          memoryPrimer: { purchasedUpgradeIds: ["salvage_habits"] }
        }
      }).biomassPerSecond *
        MEMORY_PRIMER_EFFECTS.rememberedRowsBiomassMultiplier,
      3
    );
    expect(prestiged.resources.routeData).toBe(0);
    expect(prestiged.resources.scrap).toBe(
      MEMORY_PRIMER_EFFECTS.salvageHabitsScrap
    );
  });
});

function makePostFirstPrestigeState() {
  const visited = (
    ["greenhouse", "workshop", "expedition_gate", "project_board"] as const
  ).reduce(
    (state, buildingId) => markBuildingVisited(state, buildingId),
    createInitialGameState()
  );
  const ready = {
    ...visited,
    prestige: {
      ...visited.prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    }
  };

  return completeMajorExpedition(ready);
}
