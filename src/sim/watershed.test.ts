import { describe, expect, it } from "vitest";
import {
  MEMORY_PRIMER_EFFECTS,
  PRESTIGE_REQUIREMENTS,
  WATERSHED_CONFIG
} from "./balance";
import {
  applyRunObjectiveAction,
  calculateRouteMemoryReward,
  canResetWatershedGeneration,
  completeMajorExpedition,
  createEmptyRouteCompletions,
  createInitialGameState,
  getRates,
  getRouteDurationMs,
  getRunObjective,
  getWatershedStatus,
  purchaseMemoryPrimerUpgrade,
  purchaseWatershedUpgrade,
  resetWatershedGeneration
} from "./core";
import type { GameState } from "./types";

describe("Watershed generation layer", () => {
  it("reveals after three Major Expeditions in the current generation and executes after ten", () => {
    const beforeReveal = makeWatershedProgressState(2);
    const revealed = makeWatershedProgressState(
      WATERSHED_CONFIG.revealMajorExpeditions
    );
    const notExecutable = makeWatershedProgressState(
      WATERSHED_CONFIG.requiredMajorExpeditions - 1
    );
    const executable = makeWatershedProgressState(
      WATERSHED_CONFIG.requiredMajorExpeditions
    );

    expect(getWatershedStatus(beforeReveal)).toMatchObject({
      isRevealed: false,
      canReset: false
    });
    expect(getWatershedStatus(revealed)).toMatchObject({
      isRevealed: true,
      canReset: false,
      revealMajorExpeditions:
        WATERSHED_CONFIG.revealMajorExpeditions
    });
    expect(canResetWatershedGeneration(notExecutable)).toBe(false);
    expect(canResetWatershedGeneration(executable)).toBe(true);
  });

  it("opens after ten Major Expeditions in a generation and wipes route memory plus primer purchases", () => {
    const ready = makeTenthMajorExpeditionReadyState();
    const postTenth = completeMajorExpedition(ready);

    expect(postTenth.prestige.runs).toBe(10);
    expect(postTenth.prestige.watershed.majorExpeditionsThisGeneration).toBe(
      WATERSHED_CONFIG.requiredMajorExpeditions
    );
    expect(getRunObjective(postTenth)).toMatchObject({
      id: "complete_watershed",
      targetPanel: "prestige"
    });

    const reset = resetWatershedGeneration(postTenth);

    expect(reset.resources.routeMemory).toBe(0);
    expect(reset.resources.blueprints).toBe(ready.resources.blueprints);
    expect(reset.prestige.runs).toBe(10);
    expect(reset.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([]);
    expect(reset.prestige.currentRunRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(reset.prestige.watershed).toMatchObject({
      generation: 1,
      majorExpeditionsThisGeneration: 0,
      marks: 1,
      lifetimeMarks: 1,
      sealLevels: {
        rows_under_glass: 0,
        gate_afterimage: 0,
        dry_salvage_ledger: 0
      }
    });
  });

  it("routes the first Watershed Mark through the canonical objective executor", () => {
    const reset = resetWatershedGeneration(
      completeMajorExpedition(makeTenthMajorExpeditionReadyState())
    );
    const objective = getRunObjective(reset);

    expect(objective).toMatchObject({
      id: "spend_watershed_mark",
      targetPanel: "prestige",
      targetWatershedUpgradeId: "gate_afterimage"
    });

    const spent = applyRunObjectiveAction(reset, objective);

    expect(spent.prestige.watershed.marks).toBe(0);
    expect(spent.prestige.watershed.sealLevels.gate_afterimage).toBe(1);
    expect(getRunObjective(spent).id).not.toBe("spend_watershed_mark");
  });

  it("makes future Memory Primer effects and route-memory returns stronger through lifetime marks and paired seals", () => {
    const reset = resetWatershedGeneration(
      completeMajorExpedition(makeTenthMajorExpeditionReadyState())
    );
    const threeMarkReset = {
      ...reset,
      prestige: {
        ...reset.prestige,
        watershed: {
          ...reset.prestige.watershed,
          marks: 3,
          lifetimeMarks: 3
        }
      }
    };
    const withSeals = {
      ...(
        [
          "rows_under_glass",
          "gate_afterimage",
          "dry_salvage_ledger"
        ] as const
      ).reduce(
        (next, sealId) => purchaseWatershedUpgrade(next, sealId),
        threeMarkReset
      ),
      resources: {
        ...reset.resources,
        routeMemory: 3
      }
    };
    const noSeals = {
      ...threeMarkReset,
      resources: {
        ...reset.resources,
        routeMemory: 3
      }
    };
    const zeroPrimed = purchaseAllPrimers(noSeals);
    const markPrimed = purchaseAllPrimers(withSeals);

    expect(getRates(markPrimed).biomassPerSecond).toBeGreaterThan(
      getRates(zeroPrimed).biomassPerSecond
    );
    expect(getRouteDurationMs(markPrimed, "market_alley_ruins")).toBeLessThan(
      getRouteDurationMs(zeroPrimed, "market_alley_ruins")
    );
    expect(markPrimed.resources.scrap).toBeGreaterThan(
      zeroPrimed.resources.scrap
    );
    expect(markPrimed.resources.scrap).toBe(
      Math.ceil(
        MEMORY_PRIMER_EFFECTS.salvageHabitsScrap *
          (1 + WATERSHED_CONFIG.generationMultiplierPerLifetimeMark * 3) *
          (1 + WATERSHED_CONFIG.sealPrimerBonusPerLevel)
      )
    );

    expect(
      calculateRouteMemoryReward(makeRewardPreviewState(threeMarkReset))
    ).toBeGreaterThan(
      calculateRouteMemoryReward(
        makeRewardPreviewState(createInitialGameState())
      )
    );
  });
});

function makeTenthMajorExpeditionReadyState(): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    resources: {
      ...start.resources,
      routeData: PRESTIGE_REQUIREMENTS.routeData,
      routeMemory: 5,
      blueprints: 4
    },
    prestige: {
      ...start.prestige,
      runs: 9,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        flooded_server_farm: 3
      },
      memoryPrimer: {
        purchasedUpgradeIds: ["remembered_rows", "lantern_recall"]
      },
      watershed: {
        ...start.prestige.watershed,
        majorExpeditionsThisGeneration:
          WATERSHED_CONFIG.requiredMajorExpeditions - 1
      }
    }
  };
}

function makeWatershedProgressState(
  majorExpeditionsThisGeneration: number
): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    prestige: {
      ...start.prestige,
      watershed: {
        ...start.prestige.watershed,
        majorExpeditionsThisGeneration
      }
    }
  };
}

function purchaseAllPrimers(state: GameState): GameState {
  return (["remembered_rows", "lantern_recall", "salvage_habits"] as const).reduce(
    (next, upgradeId) => purchaseMemoryPrimerUpgrade(next, upgradeId),
    state
  );
}

function makeRewardPreviewState(state: GameState): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      routeData: PRESTIGE_REQUIREMENTS.routeData
    },
    prestige: {
      ...state.prestige,
      currentRunRouteCompletions: {
        ...state.prestige.currentRunRouteCompletions,
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    }
  };
}
