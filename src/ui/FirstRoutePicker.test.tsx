import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createInitialGameState } from "../sim/state";
import type { GameState, RouteId } from "../sim/types";
import { FirstRoutePicker } from "./FirstRoutePicker";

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

describe("FirstRoutePicker", () => {
  it("lists only cleared routes and confirms the selected route", () => {
    const onConfirm = vi.fn();
    const game = withLifetimeClears(createInitialGameState(0), {
      market_alley_ruins: 1,
      flooded_server_farm: 0,
      old_arcology_door: 2
    });

    render(
      <FirstRoutePicker
        game={game}
        onConfirm={onConfirm}
        onSkip={vi.fn()}
      />
    );

    expect(screen.getByText("Market Alley Ruins")).toBeTruthy();
    expect(screen.getByText("Old Arcology Door")).toBeTruthy();
    expect(screen.queryByText("Flooded Server Farm")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /old arcology door/i }));
    fireEvent.click(screen.getByRole("button", { name: /confirm first route/i }));

    expect(onConfirm).toHaveBeenCalledWith("old_arcology_door");
  });

  it("sorts by clear count and supports skipping", () => {
    const onSkip = vi.fn();
    const game = withLifetimeClears(createInitialGameState(0), {
      signal_lantern_causeway: 1,
      market_alley_ruins: 3,
      flooded_server_farm: 2
    });

    const { container } = render(
      <FirstRoutePicker
        game={game}
        onConfirm={vi.fn()}
        onSkip={onSkip}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /sort by clears/i }));

    const routeNames = Array.from(
      container.querySelectorAll(".first-route-option strong")
    ).map((node) => node.textContent);
    expect(routeNames).toEqual([
      "Market Alley Ruins",
      "Flooded Server Farm",
      "Signal Lantern Causeway"
    ]);

    fireEvent.click(screen.getByRole("button", { name: /choose later/i }));
    expect(onSkip).toHaveBeenCalledTimes(1);
  });
});
