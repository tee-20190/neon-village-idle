import { describe, expect, it } from "vitest";
import { BASE_BIOMASS_PER_PART, BASE_PARTS_PER_SUPPLY } from "./balance";
import {
  advanceGame,
  createInitialGameState,
  getAutomationStatus,
  markBuildingVisited,
  purchaseMemoryPrimerUpgrade,
  setAutomationConfig
} from "./core";
import { deserializeGame, serializeGame } from "./save";
import type {
  AutomationState,
  GameState,
  RouteId,
  RouteMemoryUpgradeId
} from "./types";
import {
  getRoutineRowDescriptors,
  type RoutineId,
  type RoutineRowDescriptor
} from "./automation";

describe("earned Solder Nook automation", () => {
  it("starts disabled and cannot be enabled before route memory unlocks it", () => {
    const state = createInitialGameState();
    const requested = setAutomationConfig(state, {
      autoPressParts: true,
      autoPackSupplies: true,
      supplyTarget: 5
    });

    expect(state.automation).toEqual({
      autoPressParts: false,
      autoPackSupplies: false,
      supplyTarget: 3,
      autoRepeatRouteId: null,
      routinesOnboardingDismissed: false
    });
    expect(getAutomationStatus(requested)).toMatchObject({
      autoPressPartsUnlocked: false,
      autoPackSuppliesUnlocked: false,
      autoPressPartsActive: false,
      autoPackSuppliesActive: false
    });
    expect(requested.automation.supplyTarget).toBe(5);
    expect(requested.automation.autoRepeatRouteId).toBeNull();
  });

  it("unlocks auto-press from Remembered Rows and auto-pack from Salvage Habits", () => {
    const withRows = makePostPrestigeState(["remembered_rows"]);
    const withSalvage = makePostPrestigeState(["remembered_rows", "salvage_habits"]);

    expect(getAutomationStatus(withRows)).toMatchObject({
      autoPressPartsUnlocked: true,
      autoPackSuppliesUnlocked: false
    });
    expect(getAutomationStatus(withSalvage)).toMatchObject({
      autoPressPartsUnlocked: true,
      autoPackSuppliesUnlocked: true
    });
  });

  it("auto-presses parts for the current route objective inside the sim tick", () => {
    const state = setAutomationConfig(
      {
        ...makePostPrestigeState(["remembered_rows"]),
        resources: {
          ...createInitialGameState().resources,
          biomass: BASE_BIOMASS_PER_PART * BASE_PARTS_PER_SUPPLY
        }
      },
      { autoPressParts: true }
    );

    const advanced = advanceGame(state, 1_000);

    expect(advanced.resources.parts).toBe(BASE_PARTS_PER_SUPPLY);
    expect(advanced.notifications).toEqual(state.notifications);
  });

  it("keeps supplies packed to the saved target when both routines are active", () => {
    const state = setAutomationConfig(
      {
        ...makePostPrestigeState(["remembered_rows", "salvage_habits"]),
        resources: {
          ...createInitialGameState().resources,
          biomass: BASE_BIOMASS_PER_PART * BASE_PARTS_PER_SUPPLY * 3
        }
      },
      {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 3
      }
    );

    const advanced = advanceGame(state, 1_000);

    expect(advanced.resources.supplies).toBe(3);
    expect(advanced.resources.parts).toBe(0);
  });

  it("auto-repeats the selected route after conversion automation makes it affordable", () => {
    const state = setAutomationConfig(
      {
        ...makePostPrestigeState([
          "remembered_rows",
          "lantern_recall",
          "salvage_habits"
        ]),
        resources: {
          ...createInitialGameState().resources,
          biomass: BASE_BIOMASS_PER_PART * BASE_PARTS_PER_SUPPLY
        }
      },
      {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 1,
        autoRepeatRouteId: "market_alley_ruins"
      }
    );

    const advanced = advanceGame(state, 1_000);

    expect(advanced.expedition.active).toBe(true);
    expect(advanced.expedition.routeId).toBe("market_alley_ruins");
    expect(advanced.resources.supplies).toBe(0);
  });

  it("auto-repeats an affordable selected route without conversion routines", () => {
    const state = setAutomationConfig(
      {
        ...makePostPrestigeState(["lantern_recall"]),
        resources: {
          ...createInitialGameState().resources,
          supplies: 1
        }
      },
      {
        autoRepeatRouteId: "market_alley_ruins"
      }
    );

    const advanced = advanceGame(state, 1_000);

    expect(advanced.expedition.active).toBe(true);
    expect(advanced.expedition.routeId).toBe("market_alley_ruins");
    expect(advanced.resources.supplies).toBe(0);
  });

  it("does not auto-repeat a selected route while locked, unaffordable, or already active", () => {
    const lockedRoute = setAutomationConfig(
      makePostPrestigeState(["remembered_rows", "salvage_habits"]),
      {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 0,
        autoRepeatRouteId: "old_arcology_door"
      }
    );
    const unaffordableRoute = setAutomationConfig(
      makePostPrestigeState(["remembered_rows", "salvage_habits"]),
      {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 0,
        autoRepeatRouteId: "market_alley_ruins"
      }
    );
    const activeRoute = {
      ...setAutomationConfig(
        {
          ...makePostPrestigeState(["remembered_rows", "salvage_habits"]),
          resources: {
            ...createInitialGameState().resources,
            supplies: 1
          }
        },
        {
          autoPressParts: true,
          autoPackSupplies: true,
          autoRepeatRouteId: "market_alley_ruins"
        }
      ),
      expedition: {
        ...createInitialGameState().expedition,
        active: true,
        routeId: "market_alley_ruins" as RouteId,
        remainingMs: 30_000,
        durationMs: 60_000,
        expectedCompletionAtMs: 30_000
      }
    };

    expect(advanceGame(lockedRoute, 1_000).expedition.active).toBe(false);
    expect(advanceGame(unaffordableRoute, 1_000).expedition.active).toBe(false);
    expect(advanceGame(activeRoute, 1_000).expedition.active).toBe(true);
    expect(advanceGame(activeRoute, 1_000).expedition.remainingMs).toBe(29_000);
  });

  it("preserves selected auto-repeat route across unrelated config updates and save/load", () => {
    const selectedRouteId: RouteId = "market_alley_ruins";
    const state = {
      ...makePostPrestigeState([
        "remembered_rows",
        "lantern_recall",
        "salvage_habits"
      ]),
      automation: {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 3,
        autoRepeatRouteId: selectedRouteId,
        routinesOnboardingDismissed: false
      }
    };

    const updated = setAutomationConfig(state, { supplyTarget: 6 });
    const loaded = deserializeGame(serializeGame(updated, 5_000), 5_000);

    expect(updated.automation.autoRepeatRouteId).toBe(selectedRouteId);
    expect(loaded.automation.autoRepeatRouteId).toBe(selectedRouteId);
    expect(loaded.automation.supplyTarget).toBe(6);
  });

  it("returns one descriptor per RoutineId in stable order regardless of unlock state", () => {
    const rows = getRoutineRowDescriptors(createInitialGameState(0));

    expect(rows.map((row) => row.id)).toEqual([
      "auto_press_parts",
      "auto_pack_supplies",
      "auto_repeat_route"
    ]);
    expect(rows).toHaveLength(3);
  });

  it("returns locked descriptors with locked copy and defined values", () => {
    const rows = getRoutineRowDescriptors(createInitialGameState(0));

    expect(rows[0]).toMatchObject({
      id: "auto_press_parts",
      label: "Auto-press parts",
      earnedReason:
        "Learning Remembered Rows would teach the Solder Nook to press parts on its own.",
      status: "locked",
      controlKind: "toggle",
      value: false
    });
    expect(rows[1]).toMatchObject({
      id: "auto_pack_supplies",
      label: "Auto-pack supplies",
      status: "locked",
      controlKind: "supplyTarget"
    });
    expect(rows[2]).toMatchObject({
      id: "auto_repeat_route",
      label: "Auto-repeat route",
      status: "locked",
      controlKind: "routeSelect",
      value: null
    });

    for (const row of rows) {
      expect(row.value).not.toBeUndefined();
      expect(row.nextTickPreview.length).toBeGreaterThan(0);
    }
  });

  it("marks a routine earned when its primer is purchased and active when toggled on", () => {
    const earned = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
    expect(getRoutine(earned, "auto_press_parts").status).toBe("earned");

    const active = setAutomationConfig(earned, { autoPressParts: true });
    expect(active.automation.autoPressParts).toBe(true);
    expect(getRoutine(active, "auto_press_parts").status).toBe("active");
  });

  it("marks auto_repeat_route active when a route is selected and lantern_recall is purchased", () => {
    const earned = withMemoryPrimer(createInitialGameState(0), "lantern_recall");
    const active = setAutomationConfig(earned, {
      autoRepeatRouteId: "market_alley_ruins"
    });

    expect(active.automation.autoRepeatRouteId).toBe("market_alley_ruins");
    expect(getRoutine(active, "auto_repeat_route").status).toBe("active");
  });

  it("does not produce a paused status in this slice", () => {
    const earned = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
    const rows = getRoutineRowDescriptors(earned);
    expect(rows.some((row) => row.status === "paused")).toBe(false);
  });

  it("does not enable auto-press parts without remembered_rows", () => {
    const next = setAutomationConfig(createInitialGameState(0), {
      autoPressParts: true
    });
    expect(next.automation.autoPressParts).toBe(false);
  });

  it("does not enable auto-pack supplies without salvage_habits", () => {
    const next = setAutomationConfig(createInitialGameState(0), {
      autoPackSupplies: true
    });
    expect(next.automation.autoPackSupplies).toBe(false);
  });

  it("does not set autoRepeatRouteId without lantern_recall", () => {
    const next = setAutomationConfig(createInitialGameState(0), {
      autoRepeatRouteId: "market_alley_ruins"
    });
    expect(next.automation.autoRepeatRouteId).toBeNull();
  });

  it("sets autoRepeatRouteId when lantern_recall is purchased", () => {
    const earned = withMemoryPrimer(createInitialGameState(0), "lantern_recall");
    const next = setAutomationConfig(earned, {
      autoRepeatRouteId: "market_alley_ruins"
    });
    expect(next.automation.autoRepeatRouteId).toBe("market_alley_ruins");
  });

  it("allows auto-repeat to target the Rooftop Scrapline starter branch", () => {
    const earned = withMemoryPrimer(createInitialGameState(0), "lantern_recall");
    const next = setAutomationConfig(earned, {
      autoRepeatRouteId: "rooftop_scrapline"
    });

    expect(next.automation.autoRepeatRouteId).toBe("rooftop_scrapline");
  });

  it("allows the onboarding-dismissal flag to flip without any primer", () => {
    const next = setAutomationConfig(createInitialGameState(0), {
      routinesOnboardingDismissed: true
    });
    expect(next.automation.routinesOnboardingDismissed).toBe(true);
    expect(next.automation.autoPressParts).toBe(false);
  });

  it("exposes autoRepeatRouteUnlocked on AutomationStatus", () => {
    const locked = getAutomationStatus(createInitialGameState(0));
    expect(locked.autoRepeatRouteUnlocked).toBe(false);

    const earned = withMemoryPrimer(createInitialGameState(0), "lantern_recall");
    expect(getAutomationStatus(earned).autoRepeatRouteUnlocked).toBe(true);
  });
});

function withMemoryPrimer(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: Array.from(
          new Set([
            ...state.prestige.memoryPrimer.purchasedUpgradeIds,
            upgradeId
          ])
        )
      }
    }
  };
}

function withAutomation(
  state: GameState,
  automation: Partial<AutomationState>
): GameState {
  return { ...state, automation: { ...state.automation, ...automation } };
}

function getRoutine(
  state: GameState,
  id: RoutineId
): RoutineRowDescriptor {
  const row = getRoutineRowDescriptors(state).find((routine) => routine.id === id);
  expect(row).toBeDefined();
  return row as RoutineRowDescriptor;
}

function makePostPrestigeState(
  purchasedUpgradeIds: RouteMemoryUpgradeId[]
): GameState {
  const visited = withOnboardingActions((
    ["greenhouse", "workshop", "expedition_gate", "project_board"] as const
  ).reduce(
    (state, buildingId) => markBuildingVisited(state, buildingId),
    createInitialGameState()
  ));
  const funded = {
    ...visited,
    resources: {
      ...visited.resources,
      routeMemory: purchasedUpgradeIds.length
    },
    prestige: {
      ...visited.prestige,
      runs: 1
    }
  };

  return purchasedUpgradeIds.reduce(
    (state, upgradeId) => purchaseMemoryPrimerUpgrade(state, upgradeId),
    funded
  );
}

function withOnboardingActions(state: GameState): GameState {
  return {
    ...state,
    onboarding: {
      ...state.onboarding,
      firstActionAt: {
        greenhouse: state.totalElapsedMs,
        workshop: state.totalElapsedMs,
        expedition_gate: state.totalElapsedMs,
        project_board: state.totalElapsedMs
      }
    }
  };
}
