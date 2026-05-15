import { describe, expect, it } from "vitest";

import {
  PRESTIGE_REQUIREMENTS,
  WATERSHED_CONFIG
} from "./balance";
import {
  chooseFirstRoute,
  completeMajorExpedition,
  completeWatershed,
  createInitialGameState,
  getFirstRouteChoiceOptions
} from "./core";
import { deserializeGame, serializeGame } from "./save";
import type { GameState, RouteId } from "./types";

function withLifetimeClears(
  state: GameState,
  clears: Partial<Record<RouteId, number>>
): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      lifetimeRouteCompletions: {
        ...state.prestige.lifetimeRouteCompletions,
        ...clears
      }
    }
  };
}

function readyForMajorExpedition(state: GameState): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      currentRunRouteCompletions: {
        ...state.prestige.currentRunRouteCompletions,
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    }
  };
}

function readyForWatershed(state: GameState): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      watershed: {
        ...state.prestige.watershed,
        majorExpeditionsThisGeneration:
          WATERSHED_CONFIG.requiredMajorExpeditions
      }
    }
  };
}

describe("world ascension first route", () => {
  it("lists only cleared lifetime routes and sorts by name or clear count", () => {
    const state = withLifetimeClears(createInitialGameState(0), {
      signal_lantern_causeway: 1,
      market_alley_ruins: 3,
      flooded_server_farm: 2,
      rooftop_scrapline: 4
    });

    expect(
      getFirstRouteChoiceOptions(state, "name").map((option) => option.routeId)
    ).toEqual([
      "flooded_server_farm",
      "market_alley_ruins",
      "rooftop_scrapline",
      "signal_lantern_causeway"
    ]);
    expect(
      getFirstRouteChoiceOptions(state, "clears").map((option) => option.routeId)
    ).toEqual([
      "rooftop_scrapline",
      "market_alley_ruins",
      "flooded_server_farm",
      "signal_lantern_causeway"
    ]);
  });

  it("sets firstRouteId only to a cleared route", () => {
    const state = withLifetimeClears(createInitialGameState(0), {
      market_alley_ruins: 1
    });

    expect(chooseFirstRoute(state, "flooded_server_farm")).toBe(state);
    expect(chooseFirstRoute(state, "market_alley_ruins").world.firstRouteId).toBe(
      "market_alley_ruins"
    );
  });

  it("keeps the picked first route through major reset, watershed reset, and save/load", () => {
    const picked = chooseFirstRoute(
      withLifetimeClears(createInitialGameState(0), {
        market_alley_ruins: 1,
        old_arcology_door: 6
      }),
      "market_alley_ruins"
    );
    const afterMajor = completeMajorExpedition(readyForMajorExpedition(picked));
    const afterWatershed = completeWatershed(readyForWatershed(afterMajor));
    const loaded = deserializeGame(serializeGame(afterWatershed, 10_000), 10_000);

    expect(afterMajor.world.firstRouteId).toBe("market_alley_ruins");
    expect(afterWatershed.world.firstRouteId).toBe("market_alley_ruins");
    expect(loaded.world.firstRouteId).toBe("market_alley_ruins");
    expect(createInitialGameState(0).world.firstRouteId).toBeNull();
  });

  it("does not auto-pick a first route across repeated Watersheds when skipped", () => {
    const ready = readyForWatershed(
      withLifetimeClears(createInitialGameState(0), {
        market_alley_ruins: 1,
        old_arcology_door: 6
      })
    );
    const afterFirst = completeWatershed(ready);
    const afterSecond = completeWatershed(readyForWatershed(afterFirst));

    expect(afterFirst.world.firstRouteId).toBeNull();
    expect(afterSecond.world.firstRouteId).toBeNull();
  });
});
