import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  CommandWorldStageOverlay,
  getCommandWorldStageState
} from "./CommandWorldStage";
import {
  completeVillageProject,
  getRunObjective,
  startExpedition
} from "../sim/core";
import {
  createEmptyRouteCompletions,
  createInitialGameState
} from "../sim/state";
import type { GameState } from "../sim/types";

describe("CommandWorldStage", () => {
  it("derives a dim fresh Commons identity from a new save", () => {
    const game = createInitialGameState(0);
    const bindings = getCommandWorldStageState({
      game,
      objective: getRunObjective(game),
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: false
    });

    expect(bindings).toMatchObject({
      screenId: "HUB_COMMONS_FRESH",
      phase: "fresh",
      biomassTier: 0,
      glowhouseGlow: 0.12,
      mossSeamCount: 0,
      lanternCount: 3,
      cordPhase: "slack",
      cratesVisible: 0,
      projectReadyId: null,
      completedPatchIds: []
    });
  });

  it("ramps glowhouse glow and moss seams by biomass tier", () => {
    const tiers = [0, 1, 200, 360].map((biomass) => {
      const base = createInitialGameState(0);
      const game = {
        ...base,
        resources: {
          ...base.resources,
          biomass
        }
      };
      return getCommandWorldStageState({
        game,
        objective: getRunObjective(game),
        selectedRoute: "market_alley_ruins",
        routeReturnSummary: null,
        reducedMotion: false
      });
    });

    expect(tiers.map((state) => state.biomassTier)).toEqual([0, 1, 2, 3]);
    expect(tiers.map((state) => state.mossSeamCount)).toEqual([0, 1, 2, 3]);
    expect(tiers.map((state) => state.glowhouseGlow)).toEqual([
      0.12,
      0.28,
      0.45,
      0.62
    ]);
  });

  it("turns the Lantern Gate ceremonial when the selected route can dispatch", () => {
    const game = makeDispatchReadyState();
    const bindings = getCommandWorldStageState({
      game,
      objective: getRunObjective(game),
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: false
    });

    expect(bindings).toMatchObject({
      screenId: "DISPATCH_LANTERN_GATE",
      phase: "dispatch-ready",
      cordPhase: "tight",
      lanternCount: 11,
      routeActive: false
    });
  });

  it("keeps route-in-progress identity ahead of any buildable project", () => {
    const projectReady = makeProjectReadyState();
    const launched = startExpedition(
      {
        ...projectReady,
        resources: {
          ...projectReady.resources,
          supplies: 1
        }
      },
      "market_alley_ruins"
    );
    const game = advanceActiveRoute(launched, 1000);
    const bindings = getCommandWorldStageState({
      game,
      objective: getRunObjective(game),
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: false
    });

    expect(bindings.screenId).toBe("ROUTE_IN_PROGRESS");
    expect(bindings.phase).toBe("route-in-progress");
    expect(bindings.cordPhase).toBe("launch");
    expect(bindings.projectReadyId).toBe("patch-glowhouse-skylights");
    expect(bindings.routeEtaRatio).toBeGreaterThan(0);
    expect(bindings.routeProgressRatio).toBeGreaterThan(0);
  });

  it("uses still route treatment when reduced motion is active", () => {
    const launched = startExpedition(makeDispatchReadyState(), "market_alley_ruins");
    const game = advanceActiveRoute(launched, 1000);
    const bindings = getCommandWorldStageState({
      game,
      objective: getRunObjective(game),
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: true
    });

    expect(bindings).toMatchObject({
      screenId: "ROUTE_IN_PROGRESS",
      cordPhase: "away",
      reducedMotion: true
    });
  });

  it("marks route return cargo while also exposing the first buildable project", () => {
    const game = makeProjectReadyState();
    const bindings = getCommandWorldStageState({
      game,
      objective: getRunObjective(game),
      selectedRoute: "flooded_server_farm",
      routeReturnSummary: { firstClear: true },
      reducedMotion: false
    });

    expect(bindings).toMatchObject({
      screenId: "ROUTE_RETURN",
      phase: "route-return",
      cratesVisible: 2,
      projectReadyId: "patch-glowhouse-skylights"
    });
  });

  it("renders completed project patches from save-backed project ids", () => {
    const completed = completeVillageProject(
      makeProjectReadyState(),
      "patch-glowhouse-skylights"
    );
    const bindings = getCommandWorldStageState({
      game: completed,
      objective: getRunObjective(completed),
      selectedRoute: "market_alley_ruins",
      routeReturnSummary: null,
      reducedMotion: false
    });

    expect(bindings.screenId).toBe("PROJECT_BUILD");
    expect(bindings.completedPatchIds).toEqual(["patch-glowhouse-skylights"]);

    const { container } = render(<CommandWorldStageOverlay bindings={bindings} />);
    const stage = container.querySelector('[data-region="command-world-stage"]');
    expect(stage?.getAttribute("data-completed-patches")).toBe(
      "patch-glowhouse-skylights"
    );
    expect(
      container.querySelector(
        '.command-world-patch[data-project-id="patch-glowhouse-skylights"]'
      )
    ).toBeTruthy();
  });
});

function makeDispatchReadyState(): GameState {
  const base = createInitialGameState(0);
  return {
    ...base,
    resources: {
      ...base.resources,
      biomass: 360,
      parts: 3,
      supplies: 1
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
      parts: 0,
      supplies: 0,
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

function advanceActiveRoute(game: GameState, elapsedMs: number): GameState {
  return {
    ...game,
    totalElapsedMs: game.expedition.startedAtMs + elapsedMs,
    expedition: {
      ...game.expedition,
      remainingMs: Math.max(1, game.expedition.durationMs - elapsedMs)
    }
  };
}
