import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PRESTIGE_REQUIREMENTS, PROJECTS } from "../sim/balance";
import {
  advanceGame,
  completeMajorExpedition,
  completeVillageProject,
  createEmptyRouteCompletions,
  createInitialGameState,
  getAvailableRoutes,
  getRates,
  getRunObjective,
  markBuildingVisited,
  startExpedition
} from "../sim/core";
import type { GameState } from "../sim/types";
import {
  CoreLoopRail,
  ExpeditionPanel,
  GreenhousePanel,
  getCoreLoopActions,
  ResourceStrip,
  WorkshopPanel
} from "../App";
import { CommandConsole } from "./CommandConsole";
import { ProjectBoardPanel } from "./ProjectBoardPanel";
import {
  createSaveExport,
  saveGameToLocalStorage,
  STORAGE_BACKUP_KEY,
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
  window.localStorage.removeItem(STORAGE_BACKUP_KEY);
  Reflect.deleteProperty(window, "neonVillageDesktop");
});

describe("objective target routing", () => {
  const greenhouseQuickAccessNotification =
    "Quick access unlocked: Glowhouse is now on the bottom bar. Map tracks visited buildings.";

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
    expect(result.current.game.notifications[0]).toBe(
      greenhouseQuickAccessNotification
    );
  });

  it("keeps Glowhouse onboarding action-gated after panel open", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(createInitialGameState());

    const { result } = renderHook(() => useGameController());

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.runObjective).toMatchObject({
      id: "visit_greenhouse"
    });
    expect(result.current.game.onboarding.firstActionAt.greenhouse).toBeNull();

    act(() => {
      result.current.pressGlowhouseBiomass();
    });

    expect(result.current.game.onboarding.firstActionAt.greenhouse).not.toBeNull();
    expect(result.current.runObjective.id).not.toBe("visit_greenhouse");
  });

  it("uses the same quick access notification when visiting directly", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(createInitialGameState());

    const { result } = renderHook(() => useGameController());

    act(() => {
      result.current.visitBuilding("greenhouse");
    });

    expect(result.current.activePanel).toBe("greenhouse");
    expect(result.current.game.buildings.greenhouse.visited).toBe(true);
    expect(result.current.game.buildings.greenhouse.quickbarAvailable).toBe(true);
    expect(result.current.game.notifications[0]).toBe(
      greenhouseQuickAccessNotification
    );
  });

  it("syncs unlocked achievement keys through the desktop bridge", async () => {
    vi.useFakeTimers();
    const unlockAchievement = vi.fn().mockResolvedValue({
      ok: true,
      achievementId: "FIRST_CREW_HOME",
      activated: true
    });
    Object.defineProperty(window, "neonVillageDesktop", {
      configurable: true,
      value: {
        save: {
          readPayload: () => null,
          writePayload: vi.fn().mockResolvedValue({ ok: true })
        },
        steam: {
          unlockAchievement
        }
      }
    });
    saveGameToLocalStorage({
      ...createInitialGameState(),
      expeditionCount: 1
    });

    renderHook(() => useGameController());
    await act(async () => {
      await Promise.resolve();
    });

    expect(unlockAchievement).toHaveBeenCalledWith("FIRST_CREW_HOME");
  });

  it("opens the exact objective route instead of only the Lantern Gate panel", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makeFloodedServerFarmReady());

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "dispatch_route",
      actionLabel: "Dispatch crew",
      targetPanel: "expedition_gate",
      targetRouteId: "rooftop_scrapline"
    });
    expect(result.current.selectedRoute).toBe("rooftop_scrapline");

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("expedition_gate");
    expect(result.current.selectedRoute).toBe("rooftop_scrapline");
    expect(result.current.game.expedition.active).toBe(true);
    expect(result.current.game.expedition.routeId).toBe("rooftop_scrapline");
  });

  it("keeps a manually selected starter route while preparing supplies", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(makeMarketPartsReady());

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "craft_parts",
      targetRouteId: "market_alley_ruins"
    });

    act(() => {
      result.current.selectRoute("rooftop_scrapline");
    });
    expect(result.current.selectedRoute).toBe("rooftop_scrapline");

    act(() => {
      result.current.convertBiomassToParts(6);
    });
    expect(result.current.runObjective).toMatchObject({
      id: "craft_supplies",
      targetRouteId: "market_alley_ruins"
    });
    expect(result.current.selectedRoute).toBe("rooftop_scrapline");

    act(() => {
      result.current.convertPartsToSupplies(2);
    });
    expect(result.current.selectedRoute).toBe("rooftop_scrapline");

    act(() => {
      result.current.startSelectedExpedition();
    });
    expect(result.current.game.expedition.active).toBe(true);
    expect(result.current.game.expedition.routeId).toBe("rooftop_scrapline");
  });

  it("fires expedition lifecycle callbacks for departure and completion", () => {
    vi.useFakeTimers();
    const onExpeditionStarted = vi.fn();
    const onExpeditionCompleted = vi.fn();
    saveGameToLocalStorage(makeMarketExpeditionReady());

    const { result } = renderHook(() =>
      useGameController({ onExpeditionStarted, onExpeditionCompleted })
    );

    act(() => {
      result.current.startSelectedExpedition();
    });

    expect(onExpeditionStarted).toHaveBeenCalledTimes(1);
    expect(onExpeditionCompleted).not.toHaveBeenCalled();

    const durationMs = result.current.game.expedition.durationMs;
    act(() => {
      vi.advanceTimersByTime(durationMs + 1000);
    });

    expect(onExpeditionCompleted).toHaveBeenCalledTimes(1);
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
    const state = withOnboardingActions(markBuildingVisited(
      markBuildingVisited(
        markBuildingVisited(createInitialGameState(), "greenhouse"),
        "workshop"
      ),
      "expedition_gate"
    ), ["greenhouse", "workshop", "expedition_gate"]);
    saveGameToLocalStorage(state);

    const { result } = renderHook(() => useGameController());

    expect(result.current.runObjective).toMatchObject({
      id: "grow_biomass",
      targetPanel: "greenhouse",
      availableNow: false
    });
    const beforeResources = result.current.game.resources;

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("greenhouse");
    expect(result.current.game.resources).toEqual(beforeResources);
    expect(result.current.runObjective.id).toBe("grow_biomass");
  });

  it("lets the first-screen Grow rail action start the loop without opening a panel", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(createInitialGameState());

    const { result } = renderHook(() => useGameController());

    act(() => {
      result.current.pressCoreGrow();
    });

    expect(result.current.activePanel).toBeNull();
    expect(result.current.game.buildings.greenhouse.visited).toBe(true);
    expect(result.current.game.onboarding.firstActionAt.greenhouse).not.toBeNull();
    expect(result.current.game.resources.biomass).toBeGreaterThan(0);
  });

  it("renders the core idle loop as Grow, Convert, Pack, Dispatch on first load", () => {
    const state = createInitialGameState();
    const objective = getRunObjective(state);
    const onAction = vi.fn();

    const { container } = render(
      React.createElement(CoreLoopRail, {
        game: state,
        objective,
        selectedRoute: "market_alley_ruins",
        onAction
      })
    );

    const steps = Array.from(container.querySelectorAll(".core-loop-step"));
    expect(steps.map((step) => step.querySelector("strong")?.textContent)).toEqual([
      "Grow",
      "Convert",
      "Pack",
      "Dispatch"
    ]);
    expect(steps[0].getAttribute("aria-current")).toBe("step");
    expect(steps[0].hasAttribute("disabled")).toBe(false);
    expect(steps.slice(1).every((step) => step.hasAttribute("disabled"))).toBe(true);

    fireEvent.click(steps[0]);
    expect(onAction).toHaveBeenCalledWith("grow");
  });

  it("activates the visible loop step from getRunObjective instead of a parallel quest", () => {
    const partsState = makeMarketPartsReady();
    const partsObjective = getRunObjective(partsState);
    const partActions = getCoreLoopActions(
      partsState,
      partsObjective,
      "market_alley_ruins"
    );
    const convert = partActions.find((action) => action.id === "convert");

    expect(partsObjective.id).toBe("craft_parts");
    expect(convert).toMatchObject({
      active: true,
      enabled: true,
      label: "Convert"
    });

    const supplyState = makeMarketSuppliesReady();
    const supplyActions = getCoreLoopActions(
      supplyState,
      getRunObjective(supplyState),
      "market_alley_ruins"
    );
    const pack = supplyActions.find((action) => action.id === "pack");

    expect(getRunObjective(supplyState).id).toBe("craft_supplies");
    expect(pack).toMatchObject({
      active: true,
      enabled: true,
      label: "Pack"
    });
  });

  it("labels command-console Convert and Pack with selected-route useful batches", () => {
    const pressRender = render(
      React.createElement(CommandConsole, {
        game: makeMarketPartsReady(),
        objective: getRunObjective(makeMarketPartsReady()),
        activePanel: "workshop",
        selectedRoute: "rooftop_scrapline",
        availableRoutes: getAvailableRoutes(makeMarketPartsReady()),
        routeReturnSummary: null,
        village: React.createElement("div"),
        onOpenPanel: vi.fn(),
        onCoreAction: vi.fn(),
        onActivateObjective: vi.fn(),
        onSelectRoute: vi.fn(),
        onStartRoute: vi.fn(),
        onBuyUpgrade: vi.fn(),
        onCompleteProject: vi.fn(),
        onSelectDrop: vi.fn(),
        onEquipDrop: vi.fn(),
        onAcknowledgeDropReveal: vi.fn(),
        onAcknowledgeAllDropReveals: vi.fn()
      })
    );

    expect(getCommandCoreButton(pressRender.container, "Convert").textContent)
      .toContain("Press 6 parts for Rooftop Scrapline.");
    pressRender.unmount();

    const packRender = render(
      React.createElement(CommandConsole, {
        game: makeMarketSuppliesReady(),
        objective: getRunObjective(makeMarketSuppliesReady()),
        activePanel: "workshop",
        selectedRoute: "rooftop_scrapline",
        availableRoutes: getAvailableRoutes(makeMarketSuppliesReady()),
        routeReturnSummary: null,
        village: React.createElement("div"),
        onOpenPanel: vi.fn(),
        onCoreAction: vi.fn(),
        onActivateObjective: vi.fn(),
        onSelectRoute: vi.fn(),
        onStartRoute: vi.fn(),
        onBuyUpgrade: vi.fn(),
        onCompleteProject: vi.fn(),
        onSelectDrop: vi.fn(),
        onEquipDrop: vi.fn(),
        onAcknowledgeDropReveal: vi.fn(),
        onAcknowledgeAllDropReveals: vi.fn()
      })
    );

    expect(getCommandCoreButton(packRender.container, "Pack").textContent)
      .toContain("Pack 2 supplies for Rooftop Scrapline.");
  });

  it("uses useful selected-route batches from first-screen Convert and Pack", () => {
    vi.useFakeTimers();
    const start = makeMarketPartsReady();
    saveGameToLocalStorage(start);

    const { result } = renderHook(() => useGameController());

    act(() => {
      result.current.selectRoute("rooftop_scrapline");
    });

    act(() => {
      result.current.pressCoreConvertParts();
    });

    expect(result.current.game.resources.parts).toBe(6);
    expect(result.current.game.resources.biomass).toBe(
      start.resources.biomass - getRates(start).biomassPerPart * 6
    );

    act(() => {
      result.current.pressCorePackSupplies();
    });

    expect(result.current.game.resources.supplies).toBe(2);
    expect(result.current.game.resources.parts).toBe(0);
  });

  it("uses the manually selected starter route for dispatch readiness", () => {
    const state = {
      ...makeMarketSuppliesReady(),
      resources: {
        ...makeMarketSuppliesReady().resources,
        supplies: 1
      }
    };
    const dispatch = getCoreLoopActions(
      state,
      getRunObjective(state),
      "rooftop_scrapline"
    ).find((action) => action.id === "dispatch");

    expect(dispatch).toMatchObject({
      enabled: false,
      helper: "Needs supplies",
      requirement: "Need 1 more supplies"
    });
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
    expect(target?.textContent).toContain("Home upgrade");
    expect(target?.textContent).toContain(
      "raises Glowhouse biomass output so the commons can fund route supplies"
    );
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
        onPressSmartPlan: vi.fn(),
        onBuy: vi.fn()
      })
    );

    const targetButton = container.querySelector(
      ".primary-action.objective-target-action"
    );

    expect(targetButton?.getAttribute("aria-current")).toBe("step");
    expect(targetButton?.textContent).toContain("Press");
  });

  it("renders first required Glowhouse and Solder actions before art blocks", () => {
    const greenhouseState = createInitialGameState();
    const greenhouseObjective = getRunObjective(greenhouseState);
    const greenhouseRender = render(
      React.createElement(GreenhousePanel, {
        game: greenhouseState,
        objective: greenhouseObjective,
        onPressGrow: vi.fn(),
        onBuy: vi.fn()
      })
    );
    const growButton = getButtonByText(greenhouseRender.container, "Grow once");
    const greenhouseArt = greenhouseRender.container.querySelector(
      ".building-showcase"
    );

    expect(
      Boolean(
        growButton.compareDocumentPosition(greenhouseArt!) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true);
    greenhouseRender.unmount();

    const workshopObjective = {
      id: "visit_workshop",
      title: "Press parts at the Solder Nook",
      description: "Open the Solder Nook, then press the highlighted parts button.",
      status: "active" as const,
      priority: 89,
      actionLabel: "Open Solder Nook",
      targetPanel: "workshop" as const,
      targetBuildingId: "workshop" as const
    };
    const workshopState = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        biomass: 120
      }
    };
    const workshopRender = render(
      React.createElement(WorkshopPanel, {
        game: workshopState,
        objective: workshopObjective,
        onConvertBiomassToParts: vi.fn(),
        onConvertPartsToSupplies: vi.fn(),
        onPressSmartPlan: vi.fn(),
        onBuy: vi.fn()
      })
    );
    const pressButton = getButtonByText(workshopRender.container, "Press 1 part");
    const workshopArt = workshopRender.container.querySelector(
      ".building-showcase"
    );

    expect(
      Boolean(
        pressButton.compareDocumentPosition(workshopArt!) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true);
  });

  it("swaps the Glowhouse showcase to the skylights derivative after the project is complete", () => {
    const skylightsState: GameState = {
      ...createInitialGameState(),
      villageProjects: {
        completedProjectIds: ["patch-glowhouse-skylights"]
      }
    };

    const { container } = render(
      React.createElement(GreenhousePanel, {
        game: skylightsState,
        objective: getRunObjective(skylightsState),
        onPressGrow: vi.fn(),
        onBuy: vi.fn()
      })
    );
    const skylightsArt = container.querySelector(
      '[data-building-art-state="skylights-patched"]'
    );
    const skylightsImage =
      skylightsArt?.querySelector<HTMLImageElement>("img");

    expect(skylightsImage?.getAttribute("src")).toContain(
      "glowhouse_skylights_512.webp"
    );
    fireEvent.error(skylightsImage!);
    expect(skylightsImage?.hidden).toBe(true);
  });

  it("calls workshop bulk conversion handlers with max sim batches", () => {
    const pressState = makeMarketPartsReady();
    const onConvertBiomassToParts = vi.fn();
    const onConvertPartsToSupplies = vi.fn();
    const pressMax = Math.floor(
      pressState.resources.biomass / getRates(pressState).biomassPerPart
    );

    const pressRender = render(
      React.createElement(WorkshopPanel, {
        game: pressState,
        objective: getRunObjective(pressState),
        onConvertBiomassToParts,
        onConvertPartsToSupplies,
        onPressSmartPlan: vi.fn(),
        onBuy: vi.fn()
      })
    );

    fireEvent.click(getButtonByText(pressRender.container, "Press max"));
    expect(onConvertBiomassToParts).toHaveBeenCalledWith(pressMax);
    pressRender.unmount();

    const packState = makeMarketSuppliesReady();
    const packMax = Math.floor(
      packState.resources.parts / getRates(packState).partsPerSupply
    );
    const packRender = render(
      React.createElement(WorkshopPanel, {
        game: packState,
        objective: getRunObjective(packState),
        onConvertBiomassToParts,
        onConvertPartsToSupplies,
        onPressSmartPlan: vi.fn(),
        onBuy: vi.fn()
      })
    );

    fireEvent.click(getButtonByText(packRender.container, "Pack max"));
    expect(onConvertPartsToSupplies).toHaveBeenCalledWith(packMax);
  });

  it("labels disabled workshop conversions with the missing resource", () => {
    const emptyState = createInitialGameState();
    const { container } = render(
      React.createElement(WorkshopPanel, {
        game: emptyState,
        objective: getRunObjective(emptyState),
        onConvertBiomassToParts: vi.fn(),
        onConvertPartsToSupplies: vi.fn(),
        onPressSmartPlan: vi.fn(),
        onBuy: vi.fn()
      })
    );

    expect(container.textContent).toContain("Need 120 biomass");
    expect(container.textContent).toContain("Need 3 parts");
  });

  it("renders every resource label in the strip for narrow scroll layouts", () => {
    const state = createInitialGameState();
    const { container } = render(
      React.createElement(ResourceStrip, {
        game: state,
        rates: getRates(state)
      })
    );

    const metricLabels = Array.from(container.querySelectorAll(".metric span"));

    expect(metricLabels.map((node) => node.textContent)).toEqual(
      expect.arrayContaining([
        "Bio",
        "Parts",
        "Sup",
        "Scrap",
        "Data",
        "Plans",
        "Memory",
        "Growth"
      ])
    );
    expect(
      metricLabels.map(
        (node) => node.getAttribute("aria-label") ?? node.textContent
      )
    ).toEqual(
      expect.arrayContaining([
        "Biomass",
        "Parts",
        "Supplies",
        "Scrap",
        "Route Data",
        "Blueprints",
        "Route Memory"
      ])
    );
    expect(container.querySelector(".resource-strip")?.getAttribute("tabindex"))
      .toBe("0");
  });

  it("marks the exact route row and dispatch button for the current objective", () => {
    const state = makeFloodedServerFarmReady();
    const objective = getRunObjective(state);

    const { container } = render(
      React.createElement(ExpeditionPanel, {
        game: state,
        objective,
        selectedRoute: "rooftop_scrapline",
        availableRoutes: getAvailableRoutes(state),
        onSelectRoute: vi.fn(),
        onStart: vi.fn(),
        onOpenPrestige: vi.fn(),
        onSelectDrop: vi.fn(),
        onEquipDrop: vi.fn(),
        onAcknowledgeDropReveal: vi.fn(),
        onAcknowledgeAllDropReveals: vi.fn()
      })
    );

    const targetRoute = container.querySelector(".route.objective-target");
    const targetButton = container.querySelector(
      ".primary-action.objective-target-action"
    );

    expect(targetRoute?.getAttribute("aria-current")).toBe("step");
    expect(targetRoute?.textContent).toContain("Rooftop Scrapline");
    expect(targetButton?.getAttribute("aria-current")).toBe("step");
    expect(targetButton?.textContent).toContain("Dispatch Rooftop Scrapline");
  });

  it("dismisses the remembered-routines hint when selecting repeat route from the gate", () => {
    const postFirstPrestige = makePostFirstPrestigeState();
    const state = {
      ...postFirstPrestige,
      automation: {
        ...postFirstPrestige.automation,
        routinesOnboardingDismissed: false
      },
      prestige: {
        ...postFirstPrestige.prestige,
        memoryPrimer: {
          purchasedUpgradeIds: ["lantern_recall" as const]
        }
      }
    };
    const onSetAutomation = vi.fn();

    const { container } = render(
      React.createElement(ExpeditionPanel, {
        game: state,
        objective: getRunObjective(state),
        selectedRoute: "market_alley_ruins",
        availableRoutes: getAvailableRoutes(state),
        onSelectRoute: vi.fn(),
        onSetAutomation,
        onStart: vi.fn(),
        onOpenPrestige: vi.fn(),
        onSelectDrop: vi.fn(),
        onEquipDrop: vi.fn(),
        onAcknowledgeDropReveal: vi.fn(),
        onAcknowledgeAllDropReveals: vi.fn()
      })
    );

    const repeatRouteSelect = container.querySelector(
      ".route-repeat-target select"
    );
    expect(repeatRouteSelect).toBeInstanceOf(HTMLSelectElement);
    fireEvent.change(repeatRouteSelect as HTMLSelectElement, {
      target: { value: "market_alley_ruins" }
    });

    expect(onSetAutomation).toHaveBeenCalledWith({
      autoRepeatRouteId: "market_alley_ruins",
      routinesOnboardingDismissed: true
    });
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
      actionLabel: "Open Route Memory",
      targetPanel: "prestige",
      targetMemoryPrimerUpgradeId: "remembered_rows"
    });

    const beforeRouteMemory = result.current.game.resources.routeMemory;

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(result.current.activePanel).toBe("prestige");
    expect(result.current.game.resources.routeMemory).toBe(beforeRouteMemory);
    expect(
      result.current.game.prestige.memoryPrimer.purchasedUpgradeIds
    ).not.toContain("remembered_rows");

    act(() => {
      result.current.purchaseMemoryPrimerUpgrade("remembered_rows");
    });

    expect(result.current.game.resources.routeMemory).toBe(beforeRouteMemory - 1);
    expect(
      result.current.game.prestige.memoryPrimer.purchasedUpgradeIds
    ).toContain("remembered_rows");
    expect(result.current.runObjective).toMatchObject({
      id: "spend_route_memory",
      targetMemoryPrimerUpgradeId: "lantern_recall"
    });
  });

  it("declares atlas as an active panel and gives the app shell panel labels", () => {
    const controllerSource = readFileSync(
      resolve(process.cwd(), "src/ui/gameController.ts"),
      "utf8"
    );
    const appSource = readFileSync(resolve(process.cwd(), "src/App.tsx"), "utf8");

    expect(controllerSource.includes('"atlas"')).toBe(true);
    expect(appSource.includes("atlas:")).toBe(true);
  });

  it("opens atlas through the single active-panel controller path", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(createInitialGameState());

    const { result } = renderHook(() => useGameController());

    act(() => {
      result.current.openPanel("greenhouse");
    });
    expect(result.current.activePanel).toBe("greenhouse");

    act(() => {
      result.current.openPanel("atlas");
    });

    expect(result.current.activePanel).toBe("atlas");
    expect(result.current.game.onboarding.viewedPanelIds).toEqual([
      "greenhouse"
    ]);
  });

  it("flushes pending autosave work on page unload", () => {
    vi.useFakeTimers();
    window.localStorage.clear();

    const { result } = renderHook(() => useGameController());

    act(() => {
      result.current.activateObjective(result.current.runObjective);
    });

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });

    const payload = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(payload.state.buildings.greenhouse.visited).toBe(true);
  });

  it("imports a portable save payload and rejects invalid payloads without mutation", () => {
    vi.useFakeTimers();
    saveGameToLocalStorage(createInitialGameState());
    const importedState = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        biomass: 88
      }
    };
    const saveExport = createSaveExport(importedState);
    const { result } = renderHook(() => useGameController());

    act(() => {
      result.current.importSavePayload(saveExport.payload);
    });

    expect(result.current.game.resources.biomass).toBe(88);
    expect(result.current.game.notifications[0]).toBe("Save imported from file.");
    expect(
      JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}").state.resources
        .biomass
    ).toBe(88);

    const before = result.current.game;
    expect(() => {
      act(() => {
        result.current.importSavePayload("[]");
      });
    }).toThrow("Import file is not a Neon Village save.");
    expect(result.current.game).toBe(before);
  });
});

function makeFloodedServerFarmReady(): GameState {
  const boardVisited = completeVillageProject(
    makePatchGlowhouseReady(),
    "patch-glowhouse-skylights"
  );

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
  const gateVisited = withOnboardingActions(markBuildingVisited(
    markBuildingVisited(
      markBuildingVisited(createInitialGameState(), "greenhouse"),
      "workshop"
    ),
    "expedition_gate"
  ), ["greenhouse", "workshop", "expedition_gate"]);
  const marketReady = {
    ...gateVisited,
    resources: {
      ...gateVisited.resources,
      supplies: 1
    }
  };
  const running = startExpedition(marketReady, "market_alley_ruins");
  const afterMarket = advanceGame(running, running.expedition.durationMs);

  return withOnboardingActions(markBuildingVisited(afterMarket, "project_board"));
}

function makeMarketExpeditionReady(): GameState {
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
      supplies: 1
    }
  };
}

function makeMarketPartsReady(): GameState {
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
  const visited = withOnboardingActions(([
    "greenhouse",
    "workshop",
    "expedition_gate",
    "project_board"
  ] as const).reduce(
    (state, buildingId) => markBuildingVisited(state, buildingId),
    createInitialGameState()
  ));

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

function withOnboardingActions(
  state: GameState,
  buildingIds: Array<keyof GameState["onboarding"]["firstActionAt"]> = [
    "greenhouse",
    "workshop",
    "expedition_gate",
    "project_board"
  ]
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

function getButtonByText(container: HTMLElement, text: string): HTMLButtonElement {
  const button = Array.from(container.querySelectorAll("button")).find((item) =>
    item.textContent?.includes(text)
  );
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Button containing "${text}" not found.`);
  }
  return button;
}

function getCommandCoreButton(
  container: HTMLElement,
  label: string
): HTMLButtonElement {
  const button = Array.from(
    container.querySelectorAll(".command-core-grid button")
  ).find((item) => item.querySelector("strong")?.textContent === label);
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Command core button "${label}" not found.`);
  }
  return button;
}
