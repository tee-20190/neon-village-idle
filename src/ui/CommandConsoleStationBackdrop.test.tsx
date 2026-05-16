import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  CommandStationBackdrop,
  getCommandStationBackdropState
} from "./CommandStationBackdrop";
import { getRunObjective } from "../sim/core";
import {
  createEmptyRouteCompletions,
  createInitialGameState
} from "../sim/state";
import type { GameState } from "../sim/types";

describe("CommandStationBackdrop", () => {
  it("derives the Glowhouse station as wet biological growth", () => {
    const game = createInitialGameState(0);
    const bindings = getCommandStationBackdropState({
      game,
      objective: getRunObjective(game),
      focus: "grow",
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: false
    });

    expect(bindings).toMatchObject({
      screenId: "STATION_GLOWHOUSE",
      activity: "grow-ready",
      wetBoundary: "window-rain",
      biologicalTier: 0,
      trayFillCount: 1
    });

    const { container } = render(<CommandStationBackdrop bindings={bindings} />);
    expect(
      container
        .querySelector('[data-region="command-station-backdrop"]')
        ?.getAttribute("data-screen-id")
    ).toBe("STATION_GLOWHOUSE");
  });

  it("separates Workshop convert and pack states inside Solder Nook", () => {
    const convertGame = makeWorkshopState({ biomass: 360, parts: 0, supplies: 0 });
    const packGame = makeWorkshopState({ biomass: 240, parts: 3, supplies: 0 });

    const convert = getCommandStationBackdropState({
      game: convertGame,
      objective: getRunObjective(convertGame),
      focus: "workshop",
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: false
    });
    const pack = getCommandStationBackdropState({
      game: packGame,
      objective: getRunObjective(packGame),
      focus: "workshop",
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: false
    });

    expect(convert.screenId).toBe("STATION_WORKSHOP_INTERIOR");
    expect(pack.screenId).toBe("STATION_WORKSHOP_INTERIOR");
    expect(convert.activity).toBe("convert-ready");
    expect(pack.activity).toBe("pack-ready");
    expect(pack.benchStackCount).toBeGreaterThan(convert.benchStackCount);
  });

  it("uses a dry civic archive surface for buildable projects", () => {
    const game = makeProjectReadyState();
    const bindings = getCommandStationBackdropState({
      game,
      objective: getRunObjective(game),
      focus: "projects",
      selectedRoute: "flooded_server_farm",
      routeReturnSummary: null,
      reducedMotion: false
    });

    expect(bindings).toMatchObject({
      screenId: "PROJECT_BOARD_ARCHIVE",
      activity: "project-ready",
      wetBoundary: "paper-dry",
      projectReady: true
    });
    expect(bindings.paperPinCount).toBeGreaterThanOrEqual(3);
  });

  it("keeps route selection on a manifest and only lights amber when ready", () => {
    const lockedGame = createInitialGameState(0);
    const readyGame = makeWorkshopState({ biomass: 360, parts: 3, supplies: 1 });

    const locked = getCommandStationBackdropState({
      game: lockedGame,
      objective: getRunObjective(lockedGame),
      focus: "routes",
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: false
    });
    const ready = getCommandStationBackdropState({
      game: readyGame,
      objective: getRunObjective(readyGame),
      focus: "routes",
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: false
    });

    expect(locked).toMatchObject({
      screenId: "ROUTE_MANIFEST_GATE",
      activity: "route-locked",
      routeReady: false,
      wetBoundary: "gate-rain"
    });
    expect(ready).toMatchObject({
      screenId: "ROUTE_MANIFEST_GATE",
      activity: "route-ready",
      routeReady: true
    });
  });

  it("marks reduced motion as a still station identity", () => {
    const game = makeProjectReadyState();
    const bindings = getCommandStationBackdropState({
      game,
      objective: getRunObjective(game),
      focus: "projects",
      selectedRoute: "flooded_server_farm",
      routeReturnSummary: null,
      reducedMotion: true
    });

    const { container } = render(<CommandStationBackdrop bindings={bindings} />);
    expect(
      container
        .querySelector('[data-region="command-station-backdrop"]')
        ?.getAttribute("data-reduced-motion")
    ).toBe("true");
  });
});

function makeWorkshopState(resources: {
  readonly biomass: number;
  readonly parts: number;
  readonly supplies: number;
}): GameState {
  const base = createInitialGameState(0);
  return {
    ...base,
    resources: {
      ...base.resources,
      ...resources
    },
    onboarding: {
      ...base.onboarding,
      firstActionAt: {
        ...base.onboarding.firstActionAt,
        greenhouse: 0,
        workshop: 0
      }
    }
  };
}

function makeProjectReadyState(): GameState {
  const base = createInitialGameState(0);
  return {
    ...base,
    resources: {
      ...base.resources,
      biomass: 700,
      scrap: 58,
      routeData: 3,
      blueprints: 1
    },
    discoveries: ["market_alley_ruins", "flooded_server_farm"],
    prestige: {
      ...base.prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 1,
        flooded_server_farm: 1
      },
      lifetimeRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 1,
        flooded_server_farm: 1
      }
    }
  };
}
