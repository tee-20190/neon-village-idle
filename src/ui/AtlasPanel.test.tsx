import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ROUTES } from "../sim/balance";
import { createInitialGameState } from "../sim/state";
import type { GameState } from "../sim/types";
import {
  ATLAS_VISUAL_ASSET_MANIFEST,
  AtlasPanel
} from "./AtlasPanel";

function withFirstRoute(game: GameState): GameState {
  return {
    ...game,
    world: {
      ...game.world,
      firstRouteId: "market_alley_ruins"
    }
  };
}

describe("AtlasPanel", () => {
  it("renders the Tier 0 first route name and glyph when selected", () => {
    render(
      <AtlasPanel
        game={withFirstRoute(createInitialGameState(0))}
        onPickFirstRoute={vi.fn()}
      />
    );

    expect(screen.getByText("Tier 0 - Rainline Commons")).toBeTruthy();
    expect(screen.getByText("Completed")).toBeTruthy();
    expect(screen.getByText(ROUTES.market_alley_ruins.name)).toBeTruthy();
    expect(screen.getByText(ROUTES.market_alley_ruins.glyph)).toBeTruthy();
  });

  it("offers first-route picker re-entry when no first route is set", () => {
    const onPickFirstRoute = vi.fn();

    render(
      <AtlasPanel
        game={createInitialGameState(0)}
        onPickFirstRoute={onPickFirstRoute}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: /pick your first route/i })
    );

    expect(onPickFirstRoute).toHaveBeenCalledTimes(1);
  });

  it("loads the Tier 1 postcard through the atlas visual manifest", () => {
    render(
      <AtlasPanel
        game={withFirstRoute(createInitialGameState(0))}
        onPickFirstRoute={vi.fn()}
      />
    );

    const postcard = screen.getByAltText("Tier 1 - The Greenline postcard");
    expect(postcard.getAttribute("src")).toContain(
      ATLAS_VISUAL_ASSET_MANIFEST.greenlinePostcard.path
    );
  });

  it("renders the contracted fallback rectangle when the postcard cannot load", () => {
    render(
      <AtlasPanel
        game={withFirstRoute(createInitialGameState(0))}
        onPickFirstRoute={vi.fn()}
      />
    );

    fireEvent.error(screen.getByAltText("Tier 1 - The Greenline postcard"));

    expect(screen.getByText("Tier 1 - The Greenline")).toBeTruthy();
    expect(screen.getByText("Greenline postcard pending")).toBeTruthy();
  });
});
