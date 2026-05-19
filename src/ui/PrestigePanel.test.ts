import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  MEMORY_PRIMER_ORDER,
  PRESTIGE_REQUIREMENTS,
  WATERSHED_CONFIG
} from "../sim/balance";
import { createInitialGameState } from "../sim/core";
import type { GameState, RunObjective } from "../sim/types";
import { PrestigePanel } from "./PrestigePanel";

describe("PrestigePanel", () => {
  it("renders the Major Expedition as a departure plan before launch", () => {
    const game = makeReadyFirstDepartureState();

    const { container } = render(
      React.createElement(PrestigePanel, {
        game,
        objective: readyObjective,
        onPrestige: vi.fn(),
        onCompleteWatershed: vi.fn(),
        onPurchaseMemoryUpgrade: vi.fn(),
        onPurchaseWatershedSeal: vi.fn(),
        onPurchaseSignalArchiveRecord: vi.fn(),
        onStartRainlineCondition: vi.fn()
      })
    );

    const text = container.textContent ?? "";

    expect(text).toContain("Departure plan");
    expect(text).toContain("Readiness paths");
    expect(text).toContain("First launch path: Old Arcology Door completions");
    expect(text).toContain(
      "Later-run path: Route Data collected"
    );
    expect(text).toContain("Return reward");
    expect(text).toContain("route memory");
    expect(text).toContain("Resets on departure");
    expect(text).toContain("Biomass, parts, supplies, scrap, and route data");
    expect(text).toContain("Persists after return");
    expect(text).toContain("Route memory and blueprints");
    expect(text).toContain("Next run improves");
    expect(text).toContain(
      "Signal Archive opens after the first return for permanent departure planning."
    );
    expect(text).toContain("Launch the Major Expedition");
  });

  it("keeps the first post-return route memory spend as a compact primer", () => {
    const game = makePostReturnPrimerState();

    const { container } = render(
      React.createElement(PrestigePanel, {
        game,
        objective: routeMemoryObjective,
        onPrestige: vi.fn(),
        onCompleteWatershed: vi.fn(),
        onPurchaseMemoryUpgrade: vi.fn(),
        onPurchaseWatershedSeal: vi.fn(),
        onPurchaseSignalArchiveRecord: vi.fn(),
        onStartRainlineCondition: vi.fn()
      })
    );

    const text = container.textContent ?? "";

    expect(text).toContain("Route Memory Primer");
    expect(text).toContain("Current route memory");
    expect(text).toContain("Remembered Rows");
    expect(text).toContain("Lantern Recall");
    expect(text).toContain("Salvage Habits");
    expect(text).toContain("Cost: 1 route memory");
    expect(text).toContain("Remembered");
    expect(text).toContain("Ready to learn");
    expect(text).toContain("Expedition crews are 75% faster on future runs.");
    expect(text).toContain("Remembered effect:");
    expect(text).toContain("Visible value: Market Alley timer");
    expect(text).toContain("Visible value: starting recovery 0 scrap -> at least 70 scrap.");
    expect(text).not.toContain("Signal Archive");
    expect(text).not.toContain("Departure plan");
    expect(text).not.toContain("Readiness paths");
    expect(container.querySelectorAll(".memory-upgrade")).toHaveLength(
      MEMORY_PRIMER_ORDER.length
    );
  });

  it("keeps Memory Primer Light comparisons compact below the soft-cap threshold", () => {
    const game = makeMemoryPrimerRateState(25_000_000);

    const { container } = render(
      React.createElement(PrestigePanel, {
        game,
        objective: routeMemoryObjective,
        onPrestige: vi.fn(),
        onCompleteWatershed: vi.fn(),
        onPurchaseMemoryUpgrade: vi.fn(),
        onPurchaseWatershedSeal: vi.fn(),
        onPurchaseSignalArchiveRecord: vi.fn(),
        onStartRainlineCondition: vi.fn()
      })
    );

    const text = container.textContent ?? "";

    expect(text).toContain("Remembered Rows");
    expect(text).toContain("Skylight Seed Cache");
    expect(text).toContain("Visible value: biomass");
    expect(text).not.toContain("Visible value: effective Light");
  });

  it("labels Memory Primer Light comparisons as effective above the soft-cap threshold", () => {
    const game = makeMemoryPrimerRateState(200_000_000);

    const { container } = render(
      React.createElement(PrestigePanel, {
        game,
        objective: routeMemoryObjective,
        onPrestige: vi.fn(),
        onCompleteWatershed: vi.fn(),
        onPurchaseMemoryUpgrade: vi.fn(),
        onPurchaseWatershedSeal: vi.fn(),
        onPurchaseSignalArchiveRecord: vi.fn(),
        onStartRainlineCondition: vi.fn()
      })
    );

    const text = container.textContent ?? "";

    expect(text).toContain("Remembered Rows");
    expect(text).toContain("Skylight Seed Cache");
    expect(text).toContain("Visible value: effective Light");
  });

  it("surfaces the soft-cap escape reward in the Major Expedition reward preview", () => {
    const ready = makeReadyFirstDepartureState();
    const game = {
      ...ready,
      resources: {
        ...ready.resources,
        biomass: 200_000_000
      }
    };

    const { container } = render(
      React.createElement(PrestigePanel, {
        game,
        objective: readyObjective,
        onPrestige: vi.fn(),
        onCompleteWatershed: vi.fn(),
        onPurchaseMemoryUpgrade: vi.fn(),
        onPurchaseWatershedSeal: vi.fn(),
        onPurchaseSignalArchiveRecord: vi.fn(),
        onStartRainlineCondition: vi.fn()
      })
    );

    const text = container.textContent ?? "";

    expect(text).toContain("Return reward");
    expect(text).toContain("Soft-cap escape adds +");
    expect(text).toContain("route memory through this departure");
    expect(text).toContain("Light pressure mints +");
    expect(text).toContain("Charge");
  });

  it("uses in-app confirmation for the Watershed ceremony", () => {
    const game = makeWatershedReadyState();
    const onCompleteWatershed = vi.fn();
    const nativeConfirm = vi.spyOn(window, "confirm");

    render(
      React.createElement(PrestigePanel, {
        game,
        objective: watershedObjective,
        onPrestige: vi.fn(),
        onCompleteWatershed,
        onPurchaseMemoryUpgrade: vi.fn(),
        onPurchaseWatershedSeal: vi.fn(),
        onPurchaseSignalArchiveRecord: vi.fn(),
        onStartRainlineCondition: vi.fn()
      })
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Hold the Watershed Ceremony" })
    );

    expect(nativeConfirm).not.toHaveBeenCalled();
    expect(onCompleteWatershed).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Confirm Watershed Ceremony").textContent).toContain(
      "Route memory is washed clean."
    );

    fireEvent.click(screen.getByRole("button", { name: "Keep preparing" }));

    expect(screen.queryByLabelText("Confirm Watershed Ceremony")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: "Hold the Watershed Ceremony" })
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Hold the Watershed Ceremony" })
    );

    expect(onCompleteWatershed).toHaveBeenCalledTimes(1);
    nativeConfirm.mockRestore();
  });

  it("puts late Prestige objective systems before Major Expedition filing content", () => {
    const game = makeSignalArchiveReadyState();

    const { container } = render(
      React.createElement(PrestigePanel, {
        game,
        objective: signalArchiveObjective,
        onPrestige: vi.fn(),
        onCompleteWatershed: vi.fn(),
        onPurchaseMemoryUpgrade: vi.fn(),
        onPurchaseWatershedSeal: vi.fn(),
        onPurchaseSignalArchiveRecord: vi.fn(),
        onStartRainlineCondition: vi.fn()
      })
    );

    expect(container.querySelector(".major-expedition-hero")).toBeNull();
    expect(container.querySelector(".panel-grid > .signal-archive")).toBeTruthy();
    expect(container.textContent).toContain("File Rainline Markers");
    expect(container.textContent).not.toContain("11.3/s -> 11.3/s");
  });
});

const readyObjective: RunObjective = {
  id: "launch_major_expedition",
  title: "Launch the Major Expedition",
  description: "The departure checklist has a green path.",
  status: "active",
  priority: 100,
  actionLabel: "Review departure",
  targetPanel: "prestige"
};

const routeMemoryObjective: RunObjective = {
  id: "spend_route_memory",
  title: "Spend route memory",
  description: "Route memory is ready at the Lantern Gate.",
  status: "active",
  priority: 94.75,
  actionLabel: "Open Route Memory",
  targetPanel: "prestige",
  targetMemoryPrimerUpgradeId: "lantern_recall",
  progress: {
    current: 1,
    required: 1,
    label: "Lantern Recall memory"
  }
};

const watershedObjective: RunObjective = {
  id: "complete_watershed",
  title: "Hold the Watershed Ceremony",
  description: "This generation can leave a permanent gate mark.",
  status: "active",
  priority: 98,
  actionLabel: "Hold Watershed",
  targetPanel: "prestige",
  progress: {
    current: WATERSHED_CONFIG.requiredMajorExpeditions,
    required: WATERSHED_CONFIG.requiredMajorExpeditions,
    label: "Major Expeditions this generation"
  }
};

const signalArchiveObjective: RunObjective = {
  id: "study_signal_archive",
  title: "File Rainline Markers",
  description: "File the first archive record.",
  status: "active",
  priority: 94.5,
  actionLabel: "Open Signal Archive",
  targetPanel: "prestige",
  targetSignalArchiveRecordId: "rainline_markers"
};

function makeReadyFirstDepartureState(): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    prestige: {
      ...start.prestige,
      currentRunRouteCompletions: {
        ...start.prestige.currentRunRouteCompletions,
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    }
  };
}

function makePostReturnPrimerState(): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    resources: {
      ...start.resources,
      routeMemory: 2
    },
    prestige: {
      ...start.prestige,
      runs: 1,
      memoryPrimer: {
        purchasedUpgradeIds: ["remembered_rows"]
      }
    }
  };
}

function makeMemoryPrimerRateState(rawLightAmount: number): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    resources: {
      ...start.resources,
      biomass: rawLightAmount,
      routeMemory: 5
    },
    upgrades: {
      ...start.upgrades,
      better_grow_lights: 100
    },
    prestige: {
      ...start.prestige,
      runs: 1,
      memoryPrimer: {
        purchasedUpgradeIds: []
      }
    }
  };
}

function makeWatershedReadyState(): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    prestige: {
      ...start.prestige,
      runs: WATERSHED_CONFIG.requiredMajorExpeditions,
      watershed: {
        ...start.prestige.watershed,
        majorExpeditionsThisGeneration:
          WATERSHED_CONFIG.requiredMajorExpeditions
      }
    }
  };
}

function makeSignalArchiveReadyState(): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    resources: {
      ...start.resources,
      routeMemory: 8,
      routeData: 80,
      blueprints: 8
    },
    prestige: {
      ...start.prestige,
      runs: 1,
      memoryPrimer: {
        purchasedUpgradeIds: [...MEMORY_PRIMER_ORDER]
      }
    }
  };
}
