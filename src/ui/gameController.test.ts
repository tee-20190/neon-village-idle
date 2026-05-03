import { act, cleanup, render, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PRESTIGE_REQUIREMENTS, PROJECTS } from "../sim/balance";
import {
  advanceGame,
  completeMajorExpedition,
  createEmptyRouteCompletions,
  createInitialGameState,
  getAvailableRoutes,
  getRunObjective,
  markBuildingVisited,
  startExpedition
} from "../sim/core";
import type { GameState } from "../sim/types";
import { ExpeditionPanel, WorkshopPanel } from "../App";
import { ProjectBoardPanel } from "./ProjectBoardPanel";
import {
  saveGameToLocalStorage,
  STORAGE_KEY
} from "./localStorageSave";
import { useGameController } from "./gameController";
import React from "react";

vi.mock("../village/PhaserVillage", () => ({
  default: () => null
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.localStorage.removeItem(STORAGE_KEY);
});

describe("objective target routing", () => {
  it("visits a building when the objective targets an unvisited building", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(createInitialGameState());

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "visit_greenhouse",
      targetPanel: "greenhouse",
      targetBuildingId: "greenhouse"
    });

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("greenhouse");
    expect(result.current.game.buildings.greenhouse.visited).toBe(true);
    expect(result.current.game.buildings.greenhouse.quickbarAvailable).toBe(true);
    expect(result.current.game.notifications[0]).toContain(
      "Quick access unlocked: Glowhouse"
    );
  });

  it("opens the exact objective route instead of only the Lantern Gate panel", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makeFloodedServerFarmReady());

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "dispatch_route",
      actionLabel: "Dispatch crew",
      targetPanel: "expedition_gate",
      targetRouteId: "flooded_server_farm"
    });
    expect(result.current.selectedRoute).toBe("market_alley_ruins");

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("expedition_gate");
    expect(result.current.selectedRoute).toBe("flooded_server_farm");
    expect(result.current.game.expedition.active).toBe(true);
    expect(result.current.game.expedition.routeId).toBe("flooded_server_farm");
  });

  it("presses parts directly when the objective has enough biomass", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makeMarketPartsReady());

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "craft_parts",
      actionLabel: "Press parts",
      targetPanel: "workshop",
      targetRouteId: "market_alley_ruins"
    });

    const beforeParts = result.current.game.resources.parts;

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("workshop");
    expect(result.current.game.resources.parts).toBeGreaterThan(beforeParts);
  });

  it("packs supplies directly when the objective has enough parts", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makeMarketSuppliesReady());

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "craft_supplies",
      actionLabel: "Pack supplies",
      targetPanel: "workshop",
      targetRouteId: "market_alley_ruins"
    });

    const beforeSupplies = result.current.game.resources.supplies;

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("workshop");
    expect(result.current.game.resources.supplies).toBeGreaterThan(
      beforeSupplies
    );
  });

  it("opens the relevant panel without mutating progress for grow objectives", () => {
    vi.useFakeTimers();
    const state = markBuildingVisited(
      markBuildingVisited(
        markBuildingVisited(createInitialGameState(), "greenhouse"),
        "workshop"
      ),
      "expedition_gate"
    );
    saveGameToLocalStorage(state);

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "grow_biomass",
      targetPanel: "greenhouse",
      availableNow: false
    });
    const before = result.current.game;

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("greenhouse");
    expect(result.current.game).toBe(before);
  });

  it("marks the current objective project on the Project Board", () => {
    const state = makePatchGlowhouseReady();

    const { container } = render(
      React.createElement(ProjectBoardPanel, {
        game: state,
        highlightedProjectId: "patch-glowhouse-skylights",
        objectiveActionLabel: "Build project",
        onComplete: vi.fn()
      })
    );

    const target = container.querySelector("#project-patch-glowhouse-skylights");

    expect(target?.className).toContain("objective-target");
    expect(target?.getAttribute("aria-current")).toBe("step");
    expect(target?.textContent).toContain("Next commons step");
    expect(target?.querySelector("button")?.textContent).toBe("Build project");
  });

  it("marks the exact workshop conversion button for the current objective", () => {
    const state = makeMarketPartsReady();
    const objective = getRunObjective(state);

    const { container } = render(
      React.createElement(WorkshopPanel, {
        game: state,
        objective,
        onConvertBiomassToParts: vi.fn(),
        onConvertPartsToSupplies: vi.fn(),
        onBuy: vi.fn()
      })
    );

    const targetButton = container.querySelector(
      ".primary-action.objective-target-action"
    );

    expect(container.textContent).toContain("Next Commons Step");
    expect(targetButton?.getAttribute("aria-current")).toBe("step");
    expect(targetButton?.textContent).toContain("Press");
  });

  it("marks the exact route row and dispatch button for the current objective", () => {
    const state = makeFloodedServerFarmReady();
    const objective = getRunObjective(state);

    const { container } = render(
      React.createElement(ExpeditionPanel, {
        game: state,
        objective,
        selectedRoute: "flooded_server_farm",
        availableRoutes: getAvailableRoutes(state),
        onSelectRoute: vi.fn(),
        onStart: vi.fn(),
        onOpenPrestige: vi.fn()
      })
    );

    const targetRoute = container.querySelector(".route.objective-target");
    const targetButton = container.querySelector(
      ".primary-action.objective-target-action"
    );

    expect(container.textContent).toContain("Next Commons Step");
    expect(targetRoute?.getAttribute("aria-current")).toBe("step");
    expect(targetRoute?.textContent).toContain("Flooded Server Farm");
    expect(targetButton?.getAttribute("aria-current")).toBe("step");
    expect(targetButton?.textContent).toContain("Dispatch Flooded Server Farm");
  });

  it("opens the Project Board when the objective targets a completable project", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makePatchGlowhouseReady());

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "complete_project",
      actionLabel: "Build project",
      targetPanel: "project_board",
      targetProjectId: "patch-glowhouse-skylights"
    });

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("project_board");
    expect(result.current.game.villageProjects.completedProjectIds).toContain(
      "patch-glowhouse-skylights"
    );
  });

  it("opens the prestige panel without bypassing Major Expedition confirmation", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makeMajorExpeditionReady());

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "launch_major_expedition",
      actionLabel: "Review departure",
      targetPanel: "prestige"
    });

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("prestige");
    expect(result.current.game.prestige.runs).toBe(0);
    expect(result.current.game.resources.routeMemory).toBe(0);
  });

  it("opens the Memory Primer and learns the targeted post-return habit", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makePostFirstPrestigeState());

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "spend_route_memory",
      actionLabel: "Learn Remembered Rows",
      targetPanel: "prestige",
      targetMemoryPrimerUpgradeId: "remembered_rows"
    });

    const beforeRouteMemory = result.current.game.resources.routeMemory;

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("prestige");
    expect(result.current.game.resources.routeMemory).toBe(beforeRouteMemory - 1);
    expect(
      result.current.game.prestige.memoryPrimer.purchasedUpgradeIds
    ).toContain("remembered_rows");
    expect(result.current.runObjective).toMatchObject({
      id: "spend_route_memory",
      targetMemoryPrimerUpgradeId: "lantern_recall"
    });
  });
});

function makeFloodedServerFarmReady(): GameState {
  const boardVisited = makeBoardVisitedAfterMarket();

  return {
    ...boardVisited,
    resources: {
      ...boardVisited.resources,
      supplies: 3
    }
  };
}

function makePatchGlowhouseReady(): GameState {
  const boardVisited = makeBoardVisitedAfterMarket();
  const project = PROJECTS["patch-glowhouse-skylights"];

  return {
    ...boardVisited,
    resources: {
      ...boardVisited.resources,
      biomass:
        project.cost.find((cost) => cost.resource === "biomass")?.amount ?? 0,
      scrap: project.cost.find((cost) => cost.resource === "scrap")?.amount ?? 0
    }
  };
}

function makeBoardVisitedAfterMarket(): GameState {
  const gateVisited = markBuildingVisited(
    markBuildingVisited(
      markBuildingVisited(createInitialGameState(), "greenhouse"),
      "workshop"
    ),
    "expedition_gate"
  );
  const marketReady = {
    ...gateVisited,
    resources: {
      ...gateVisited.resources,
      supplies: 1
    }
  };
  const running = startExpedition(marketReady, "market_alley_ruins");
  const afterMarket = advanceGame(running, running.expedition.durationMs);

  return markBuildingVisited(afterMarket, "project_board");
}

function makeMarketPartsReady(): GameState {
  const visited = markBuildingVisited(
    markBuildingVisited(
      markBuildingVisited(createInitialGameState(), "greenhouse"),
      "workshop"
    ),
    "expedition_gate"
  );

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

function makeMarketSuppliesReady(): GameState {
  const visited = makeMarketPartsReady();

  return {
    ...visited,
    resources: {
      ...visited.resources,
      biomass: 0,
      parts: 1_000,
      supplies: 0
    }
  };
}

function makeMajorExpeditionReady(): GameState {
  const state = makeBoardVisitedAfterMarket();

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

function makePostFirstPrestigeState(): GameState {
  const visited = ([
    "greenhouse",
    "workshop",
    "expedition_gate",
    "project_board"
  ] as const).reduce(
    (state, buildingId) => markBuildingVisited(state, buildingId),
    createInitialGameState()
  );

  return completeMajorExpedition({
    ...visited,
    prestige: {
      ...visited.prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    }
  });
}
