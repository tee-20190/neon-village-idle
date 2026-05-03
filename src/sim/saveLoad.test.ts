import { describe, expect, it } from "vitest";
import {
  createEmptyRouteCompletions,
  createInitialGameState,
  getRouteIntelStatus
} from "./core";
import { SAVE_VERSION } from "./balance";
import { deserializeGame, serializeGame } from "./save";
import type { VillageProjectId } from "./types";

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
  });

  it("save/load round trip preserves completed projects, route counts, and Memory Primer", () => {
    const completedProjectIds: VillageProjectId[] = [
      "patch-glowhouse-skylights",
      "rig-lantern-gate-beacon",
      "map-the-switchyard"
    ];
    const purchasedUpgradeIds = ["remembered_rows", "lantern_recall"] as const;
    const state = {
      ...createInitialGameState(1_000),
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
    expect(loaded.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([
      "remembered_rows",
      "lantern_recall"
    ]);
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
