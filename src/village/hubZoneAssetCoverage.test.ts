import { describe, expect, it } from "vitest";

import {
  MEMORY_PRIMER_ORDER,
  PROJECT_ORDER,
  RAINLINE_CONDITION_ORDER,
  ROUTE_ORDER,
  SIGNAL_ARCHIVE_ORDER,
  WATERSHED_ORDER
} from "../sim/balance";
import { createInitialGameState } from "../sim/state";
import type { GameState } from "../sim/types";
import { VILLAGE_VISUAL_ASSET_MANIFEST } from "./visualAssetManifest";
import { getVillageVisualState } from "./visualState";
import {
  HUB_ZONE_ASSET_COVERAGE,
  HUB_ZONE_HIGH_RISK_SURFACE_ASSETS,
  HUB_ZONE_IDS,
  getVisibleVillageAssetIdsByHubZone,
  getVisibleVillageAssetIdsForHubZone,
  isVillageAssetVisibleInHubZone,
  type HubZoneId
} from "./hubZones";
import type { VillageAssetId } from "./visualTypes";

describe("Hub zone visual asset coverage", () => {
  it("maps every village visual asset manifest entry to at least one primary zone", () => {
    const manifestAssetIds = Object.keys(
      VILLAGE_VISUAL_ASSET_MANIFEST
    ) as VillageAssetId[];
    const orphanedAssetIds = manifestAssetIds.filter(
      (assetId) => !HUB_ZONE_ASSET_COVERAGE[assetId]
    );

    expect(orphanedAssetIds).toEqual([]);
    for (const assetId of manifestAssetIds) {
      const coverage = HUB_ZONE_ASSET_COVERAGE[assetId];
      expect(HUB_ZONE_IDS).toContain(coverage.primaryZone);
      for (const echoZone of coverage.echoZones ?? []) {
        expect(HUB_ZONE_IDS).toContain(echoZone as HubZoneId);
        expect(echoZone).not.toBe(coverage.primaryZone);
      }
    }
  });

  it("never leaves active visual assets orphaned from zone visibility", () => {
    for (const state of [
      createEarlyVisualState(),
      createMidVisualState(),
      createLateVisualState()
    ]) {
      const visual = getVillageVisualState(state);
      for (const assetId of visual.activeAssetIds) {
        expect(
          HUB_ZONE_IDS.filter((zoneId) =>
            isVillageAssetVisibleInHubZone(assetId, zoneId)
          ).length
        ).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it("derives deterministic six-zone visible asset matrices", () => {
    const matrices = [
      getVisibleVillageAssetIdsByHubZone(getVillageVisualState(createEarlyVisualState())),
      getVisibleVillageAssetIdsByHubZone(getVillageVisualState(createMidVisualState())),
      getVisibleVillageAssetIdsByHubZone(getVillageVisualState(createLateVisualState()))
    ];
    const repeatedLateMatrix = getVisibleVillageAssetIdsByHubZone(
      getVillageVisualState(createLateVisualState())
    );

    expect(repeatedLateMatrix).toEqual(matrices[2]);
    for (const matrix of matrices) {
      for (const zoneId of HUB_ZONE_IDS) {
        expect(matrix[zoneId]).toEqual([...matrix[zoneId]].sort());
      }
    }

    const signatures = matrices.map((matrix) =>
      HUB_ZONE_IDS.map((zoneId) => `${zoneId}:${matrix[zoneId].join("|")}`).join(";")
    );
    expect(new Set(signatures).size).toBe(3);
    for (const zoneId of HUB_ZONE_IDS) {
      const midOrLateVisibleCount =
        matrices[1][zoneId].length + matrices[2][zoneId].length;
      expect(midOrLateVisibleCount).toBeGreaterThan(0);
    }
  });

  it("keeps high-risk reactive surfaces visible in their intended zones", () => {
    const lateVisual = getVillageVisualState(createLateVisualState());
    const gateAssets = getVisibleVillageAssetIdsForHubZone(
      lateVisual,
      "lantern-gate-plaza"
    );
    const boardAssets = getVisibleVillageAssetIdsForHubZone(
      lateVisual,
      "project-board-archive"
    );
    const glowhouseAssets = getVisibleVillageAssetIdsForHubZone(
      lateVisual,
      "glowhouse-interior"
    );
    const workshopAssets = getVisibleVillageAssetIdsForHubZone(
      lateVisual,
      "solder-nook-interior"
    );
    const dockAssets = getVisibleVillageAssetIdsForHubZone(
      lateVisual,
      "rainline-dock"
    );

    expect(gateAssets).toEqual(
      expect.arrayContaining([...HUB_ZONE_HIGH_RISK_SURFACE_ASSETS.gateCarvings])
    );
    expect(boardAssets).toEqual(
      expect.arrayContaining([...HUB_ZONE_HIGH_RISK_SURFACE_ASSETS.boardPins])
    );
    expect(glowhouseAssets).toEqual(
      expect.arrayContaining([...HUB_ZONE_HIGH_RISK_SURFACE_ASSETS.glowhouseMotes])
    );
    expect(workshopAssets).toEqual(
      expect.arrayContaining([...HUB_ZONE_HIGH_RISK_SURFACE_ASSETS.workshopSparks])
    );
    expect(dockAssets).toEqual(
      expect.arrayContaining([...HUB_ZONE_HIGH_RISK_SURFACE_ASSETS.dockPostcards])
    );
  });
});

function createEarlyVisualState(): GameState {
  return createInitialGameState(0);
}

function createMidVisualState(): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    discoveries: ROUTE_ORDER.slice(0, 4),
    villageProjects: {
      completedProjectIds: PROJECT_ORDER.slice(0, 3)
    },
    resources: {
      ...state.resources,
      biomass: 400,
      parts: 0,
      supplies: 1,
      scrap: 100,
      routeData: 10
    }
  };
}

function createLateVisualState(): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    discoveries: [...ROUTE_ORDER],
    villageProjects: {
      completedProjectIds: [...PROJECT_ORDER]
    },
    resources: {
      ...state.resources,
      biomass: 400,
      parts: 0,
      supplies: 6,
      scrap: 100,
      routeData: 20,
      blueprints: 4,
      routeMemory: 20
    },
    expedition: {
      ...state.expedition,
      active: true,
      routeId: "old_arcology_door",
      startedAtMs: 0,
      remainingMs: 1_000,
      durationMs: 60_000,
      expectedCompletionAtMs: 60_000,
      seed: 123
    },
    prestige: {
      ...state.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: [...MEMORY_PRIMER_ORDER]
      },
      watershed: {
        ...state.prestige.watershed,
        generation: 1,
        marks: 1,
        lifetimeMarks: 1,
        majorExpeditionsThisGeneration: 1,
        sealLevels: Object.fromEntries(
          WATERSHED_ORDER.map((sealId) => [sealId, 1])
        ) as GameState["prestige"]["watershed"]["sealLevels"]
      },
      signalArchive: {
        purchasedRecordIds: [...SIGNAL_ARCHIVE_ORDER],
        activeConditionId: RAINLINE_CONDITION_ORDER[1],
        completedConditionIds: [...RAINLINE_CONDITION_ORDER]
      }
    }
  };
}
