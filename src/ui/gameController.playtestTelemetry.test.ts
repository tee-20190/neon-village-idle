import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createInitialGameState } from "../sim/core";
import type { GameState } from "../sim/types";
import { saveGameToLocalStorage, STORAGE_KEY } from "./localStorageSave";
import { useGameController } from "./gameController";
import { recordPlaytestStateTransition } from "./playtestTelemetry";

vi.mock("./playtestTelemetry", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("./playtestTelemetry")>();
  return {
    ...actual,
    recordPlaytestStateTransition: vi.fn()
  };
});

afterEach(() => {
  vi.useRealTimers();
  window.localStorage.removeItem(STORAGE_KEY);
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
