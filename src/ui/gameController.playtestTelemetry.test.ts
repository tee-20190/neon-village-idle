import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  advanceGame,
  createEmptyRouteCompletions,
  createInitialGameState,
  markBuildingVisited,
  startExpedition
} from "../sim/core";
import type { GameState } from "../sim/types";
import { saveGameToLocalStorage, STORAGE_KEY } from "./localStorageSave";
import { useGameController } from "./gameController";
import {
  recordPlaytestManualConversion,
  recordPlaytestStateTransition
} from "./playtestTelemetry";

vi.mock("./playtestTelemetry", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("./playtestTelemetry")>();
  return {
    ...actual,
    recordPlaytestManualConversion: vi.fn(),
    recordPlaytestStateTransition: vi.fn()
  };
});

afterEach(() => {
  vi.useRealTimers();
  window.localStorage.removeItem(STORAGE_KEY);
  vi.mocked(recordPlaytestManualConversion).mockClear();
  vi.mocked(recordPlaytestStateTransition).mockClear();
});

describe("game controller playtest telemetry", () => {
  it("records timer-driven route completion transitions", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makeMarketExpeditionReady());

    const { result } = renderHook(() => useGameController());

    act(() => {
      result.current.startSelectedExpedition();
    });

    const durationMs = result.current.game.expedition.durationMs;

    act(() => {
      vi.advanceTimersByTime(durationMs + 1_000);
    });

    expect(recordPlaytestStateTransition).toHaveBeenCalledWith(
      expect.objectContaining({
        expedition: expect.objectContaining({
          active: true,
          routeId: "market_alley_ruins"
        })
      }),
      expect.objectContaining({
        expedition: expect.objectContaining({
          active: false,
          routeId: null
        })
      })
    );
  });

  it("records useful core conversion request counts for one click", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makeRooftopBatchReady());

    const { result } = renderHook(() => useGameController());

    act(() => {
      result.current.selectRoute("rooftop_scrapline");
    });
    act(() => {
      result.current.pressCoreConvertParts();
    });

    expect(recordPlaytestManualConversion).toHaveBeenLastCalledWith(
      expect.objectContaining({
        resources: expect.objectContaining({ biomass: 1_000, parts: 0 })
      }),
      expect.objectContaining({
        resources: expect.objectContaining({ biomass: 280, parts: 6 })
      }),
      "biomass_to_parts",
      6
    );

    act(() => {
      result.current.pressCorePackSupplies();
    });

    expect(recordPlaytestManualConversion).toHaveBeenLastCalledWith(
      expect.objectContaining({
        resources: expect.objectContaining({ parts: 6, supplies: 0 })
      }),
      expect.objectContaining({
        resources: expect.objectContaining({ parts: 0, supplies: 2 })
      }),
      "parts_to_supplies",
      2
    );
  });

  it("presses Signal Crew through the controller", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makeSignalCrewReady());

    const { result } = renderHook(() => useGameController());
    const remainingBefore = result.current.game.expedition.remainingMs;

    act(() => {
      result.current.pressSignalCrew();
    });

    expect(result.current.game.expedition.remainingMs).toBe(
      remainingBefore - 4_800
    );
    expect(result.current.game.expedition.signal.checksThisRoute).toBe(1);
  });
});

function makeMarketExpeditionReady(): GameState {
  const state = createInitialGameState();
  return {
    ...state,
    resources: {
      ...state.resources,
      supplies: 1
    }
  };
}

function makeRooftopBatchReady(): GameState {
  const visited = withOnboardingActions(markBuildingVisited(
    markBuildingVisited(
      markBuildingVisited(createInitialGameState(), "greenhouse"),
      "workshop"
    ),
    "expedition_gate"
  ), ["greenhouse", "workshop", "expedition_gate"]);

  return {
    ...visited,
    resources: {
      ...visited.resources,
      biomass: 1_000,
      parts: 0,
      supplies: 0
    }
  };
}

function makeSignalCrewReady(): GameState {
  const routeCompletions = {
    ...createEmptyRouteCompletions(),
    market_alley_ruins: 1
  };
  const ready = {
    ...createInitialGameState(),
    resources: {
      ...createInitialGameState().resources,
      supplies: 1
    },
    prestige: {
      ...createInitialGameState().prestige,
      currentRunRouteCompletions: routeCompletions,
      lifetimeRouteCompletions: routeCompletions
    }
  };
  return advanceGame(startExpedition(ready, "market_alley_ruins"), 8_000);
}

function withOnboardingActions(
  state: GameState,
  buildingIds: Array<keyof GameState["onboarding"]["firstActionAt"]>
): GameState {
  return {
    ...state,
    onboarding: {
      ...state.onboarding,
      firstActionAt: {
        ...state.onboarding.firstActionAt,
        ...Object.fromEntries(
          buildingIds.map((buildingId) => [buildingId, state.totalElapsedMs])
        )
      }
    }
  };
}
