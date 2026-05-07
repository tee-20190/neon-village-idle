import { describe, expect, it } from "vitest";

import { WATERSHED_CONFIG } from "../sim/balance";
import {
  chooseFirstRoute,
  completeWatershed,
  createInitialGameState
} from "../sim/core";
import type { GameState, RouteId } from "../sim/types";
import { shouldPromptForFirstRouteAfterWatershed } from "./firstRoutePrompt";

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

describe("first route prompt", () => {
  it("fires after the first Watershed when no first route is set", () => {
    const before = readyForWatershed(
      withLifetimeClears(createInitialGameState(0), {
        market_alley_ruins: 1,
        old_arcology_door: 6
      })
    );
    const after = completeWatershed(before);

    expect(shouldPromptForFirstRouteAfterWatershed(before, after)).toBe(true);
  });

  it("does not fire after the route was picked or on a later skipped Watershed", () => {
    const before = readyForWatershed(
      chooseFirstRoute(
        withLifetimeClears(createInitialGameState(0), {
          market_alley_ruins: 1,
          old_arcology_door: 6
        }),
        "market_alley_ruins"
      )
    );
    const after = completeWatershed(before);

    expect(shouldPromptForFirstRouteAfterWatershed(before, after)).toBe(false);

    const skippedFirst = completeWatershed(
      readyForWatershed(
        withLifetimeClears(createInitialGameState(0), {
          market_alley_ruins: 1,
          old_arcology_door: 6
        })
      )
    );
    const secondBefore = readyForWatershed(skippedFirst);
    const secondAfter = completeWatershed(secondBefore);

    expect(
      shouldPromptForFirstRouteAfterWatershed(secondBefore, secondAfter)
    ).toBe(false);
  });
});
