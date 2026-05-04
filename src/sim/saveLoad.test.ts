import { describe, expect, it } from "vitest";
import {
  createEmptyRouteCompletions,
  createInitialGameState,
  getRouteIntelStatus,
  getWatershedReadiness
} from "./core";
import { SAVE_VERSION } from "./balance";
import { deserializeGame, serializeGame } from "./save";
import type {
  RainlineConditionId,
  RouteId,
  SignalArchiveRecordId,
  VillageProjectId
} from "./types";

describe("save and migration contracts", () => {
  it("old-ish partial save without villageProjects or routeCompletions loads with safe defaults", () => {
    const {
      villageProjects: _villageProjects,
      prestige: _prestige,
      ...legacyState
    } = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 8,
      lastSavedAt: 1_000,
      state: {
        ...legacyState,
        version: 8,
        prestige: {
          runs: 0,
          currentRunBlueprints: 0
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.villageProjects).toEqual({ completedProjectIds: [] });
    expect(loaded.prestige.currentRunRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(loaded.prestige.lifetimeRouteCompletions).toEqual(
      createEmptyRouteCompletions()
    );
    expect(loaded.prestige.memoryPrimer).toEqual({ purchasedUpgradeIds: [] });
    expect(loaded.prestige.watershed).toEqual({
      generation: 0,
      marks: 0,
      lifetimeMarks: 0,
      majorExpeditionsThisGeneration: 0,
      sealLevels: {
        rows_under_glass: 0,
        gate_afterimage: 0,
        dry_salvage_ledger: 0
      },
      lastCompletedAtMs: null
    });
    expect(loaded.prestige.signalArchive).toEqual({
      purchasedRecordIds: [],
      activeConditionId: null,
      completedConditionIds: []
    });
    expect(loaded.automation).toEqual({
      autoPressParts: false,
      autoPackSupplies: false,
      supplyTarget: 3,
      autoRepeatRouteId: null
    });
  });

  it("old saves without Watershed normalize cleanly without free marks", () => {
    const start = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 10,
      lastSavedAt: 1_000,
      state: {
        ...start,
        version: 10,
        prestige: {
          ...start.prestige,
          runs: 12,
          watershed: undefined
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.prestige.watershed.marks).toBe(0);
    expect(loaded.prestige.watershed.lifetimeMarks).toBe(0);
    expect(loaded.prestige.watershed.majorExpeditionsThisGeneration).toBe(9);
    expect(getWatershedReadiness(loaded).isReady).toBe(false);
  });

  it("save/load preserves Watershed marks and seal levels", () => {
    const state = {
      ...createInitialGameState(1_000),
      prestige: {
        ...createInitialGameState(1_000).prestige,
        watershed: {
          ...createInitialGameState(1_000).prestige.watershed,
          generation: 2,
          marks: 3,
          lifetimeMarks: 4,
          sealLevels: {
            rows_under_glass: 0,
            gate_afterimage: 2,
            dry_salvage_ledger: 0
          }
        }
      }
    };

    const loaded = deserializeGame(serializeGame(state, 5_000), 5_000);

    expect(loaded.prestige.watershed.generation).toBe(2);
    expect(loaded.prestige.watershed.marks).toBe(3);
    expect(loaded.prestige.watershed.lifetimeMarks).toBe(4);
    expect(loaded.prestige.watershed.sealLevels.gate_afterimage).toBe(2);
  });

  it("loads pre-Memory-Primer saves with resources intact and automation off", () => {
    const {
      automation: _automation,
      prestige: _prestige,
      ...legacyState
    } = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 9,
      lastSavedAt: 1_000,
      state: {
        ...legacyState,
        version: 9,
        resources: {
          biomass: 42,
          parts: 17,
          supplies: 5,
          scrap: 13,
          routeData: 21,
          blueprints: 2
        },
        prestige: {
          runs: 1,
          currentRunBlueprints: 2,
          currentRunRouteCompletions: {
            ...createEmptyRouteCompletions(),
            market_alley_ruins: 3
          },
          lifetimeRouteCompletions: {
            ...createEmptyRouteCompletions(),
            market_alley_ruins: 8,
            old_arcology_door: 6
          }
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.resources).toMatchObject({
      biomass: 42,
      parts: 17,
      supplies: 5,
      scrap: 13,
      routeData: 21,
      blueprints: 2,
      routeMemory: 0
    });
    expect(loaded.prestige.memoryPrimer).toEqual({ purchasedUpgradeIds: [] });
    expect(loaded.prestige.watershed).toEqual({
      generation: 0,
      marks: 0,
      lifetimeMarks: 0,
      majorExpeditionsThisGeneration: 1,
      sealLevels: {
        rows_under_glass: 0,
        gate_afterimage: 0,
        dry_salvage_ledger: 0
      },
      lastCompletedAtMs: null
    });
    expect(loaded.automation).toEqual({
      autoPressParts: false,
      autoPackSupplies: false,
      supplyTarget: 3,
      autoRepeatRouteId: null
    });
    expect(loaded.prestige.lifetimeRouteCompletions).toMatchObject({
      market_alley_ruins: 8,
      old_arcology_door: 6
    });
  });

  it("save/load round trip preserves completed projects, route counts, and Memory Primer", () => {
    const completedProjectIds: VillageProjectId[] = [
      "patch-glowhouse-skylights",
      "rig-lantern-gate-beacon",
      "map-the-switchyard"
    ];
    const purchasedUpgradeIds = [
      "remembered_rows",
      "lantern_recall",
      "salvage_habits"
    ] as const;
    const purchasedRecordIds: SignalArchiveRecordId[] = [
      "rainline_markers",
      "dry_map_index"
    ];
    const activeConditionId: RainlineConditionId = "switchyard_blackout";
    const state = {
      ...createInitialGameState(1_000),
      resources: {
        ...createInitialGameState(1_000).resources,
        blueprints: 5,
        routeMemory: 2
      },
      automation: {
        autoPressParts: true,
        autoPackSupplies: true,
        supplyTarget: 4,
        autoRepeatRouteId: "market_alley_ruins" as RouteId
      },
      villageProjects: { completedProjectIds },
      prestige: {
        ...createInitialGameState(1_000).prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          market_alley_ruins: 2,
          neon_drain_switchyard: 1
        },
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          market_alley_ruins: 4,
          neon_drain_switchyard: 1
        },
        memoryPrimer: {
          purchasedUpgradeIds: [...purchasedUpgradeIds]
        },
        watershed: {
          generation: 1,
          marks: 1,
          lifetimeMarks: 3,
          majorExpeditionsThisGeneration: 4,
          sealLevels: {
            rows_under_glass: 1,
            gate_afterimage: 1,
            dry_salvage_ledger: 0
          },
          lastCompletedAtMs: 4_000
        },
        signalArchive: {
          purchasedRecordIds,
          activeConditionId,
          completedConditionIds: []
        }
      }
    };

    const loaded = deserializeGame(serializeGame(state, 5_000), 5_000);

    expect(loaded.villageProjects.completedProjectIds).toEqual(
      completedProjectIds
    );
    expect(loaded.prestige.currentRunRouteCompletions).toEqual(
      state.prestige.currentRunRouteCompletions
    );
    expect(loaded.prestige.lifetimeRouteCompletions).toEqual(
      state.prestige.lifetimeRouteCompletions
    );
    expect(loaded.resources.blueprints).toBe(5);
    expect(loaded.resources.routeMemory).toBe(2);
    expect(loaded.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([
      "remembered_rows",
      "lantern_recall",
      "salvage_habits"
    ]);
    expect(loaded.prestige.watershed).toEqual({
      generation: 1,
      marks: 1,
      lifetimeMarks: 3,
      majorExpeditionsThisGeneration: 4,
      sealLevels: {
        rows_under_glass: 1,
        gate_afterimage: 1,
        dry_salvage_ledger: 0
      },
      lastCompletedAtMs: 4_000
    });
    expect(loaded.prestige.signalArchive).toEqual({
      purchasedRecordIds: ["rainline_markers", "dry_map_index"],
      activeConditionId: "switchyard_blackout",
      completedConditionIds: []
    });
    expect(loaded.automation).toEqual({
      autoPressParts: true,
      autoPackSupplies: true,
      supplyTarget: 4,
      autoRepeatRouteId: "market_alley_ruins"
    });
    expect(getRouteIntelStatus(loaded, "market_alley_ruins").unlocked).toBe(
      true
    );
    expect(getRouteIntelStatus(loaded, "flooded_server_farm").unlocked).toBe(
      false
    );
  });

  it("warns when an old save version is migrated", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION - 1,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        version: SAVE_VERSION - 1
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.notifications).toContain(
      `Save v${SAVE_VERSION - 1} was migrated to v${SAVE_VERSION}.`
    );
  });

  it("loads unversioned legacy saves through migration defaults", () => {
    const {
      version: _version,
      buildings: _buildings,
      ...legacyState
    } = createInitialGameState(1_000);
    const {
      routeData: _routeData,
      ...legacyResources
    } = legacyState.resources;
    const raw = JSON.stringify({
      lastSavedAt: 1_000,
      state: {
        ...legacyState,
        resources: {
          ...legacyResources,
          data: 12
        },
        visitedBuildings: ["greenhouse"]
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.resources.routeData).toBe(12);
    expect(loaded.buildings.greenhouse.visited).toBe(true);
    expect(loaded.notifications).toContain(
      "Save had no version marker, so it was loaded through the current migration defaults."
    );
  });

  it("warns but still loads best-effort when a save version is newer", () => {
    const raw = JSON.stringify({
      version: SAVE_VERSION + 1,
      lastSavedAt: 1_000,
      state: {
        ...createInitialGameState(1_000),
        version: SAVE_VERSION + 1,
        resources: {
          ...createInitialGameState(1_000).resources,
          biomass: 11
        }
      }
    });

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.resources.biomass).toBe(11);
    expect(loaded.notifications).toContain(
      `Save v${SAVE_VERSION + 1} is newer than this build; loaded best-effort as v${SAVE_VERSION}.`
    );
  });
});
