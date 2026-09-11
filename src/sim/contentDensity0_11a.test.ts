import { describe, expect, it } from "vitest";
import { DROP_TABLES, getAllDropDefinitions } from "../content/dropDefinitions";
import {
  SLICE_0_11A_PANEL_DIALOGUE,
  SLICE_0_11A_PRIMARY_DIALOGUE
} from "../content/npcDialogue";
import {
  canCompleteVillageProject,
  completeVillageProject,
  createEmptyRouteCompletions,
  createInitialGameState,
  getMiriDialogue,
  getMiriPanelLines,
  getRainlineConditionStatus,
  getRouteCost,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  isRouteUnlocked,
  isVillageProjectCompleted,
  isVillageProjectUnlocked,
  startRainlineCondition
} from "./core";
import {
  PROJECT_ORDER,
  PROJECTS,
  RAINLINE_CONDITIONS,
  RAINLINE_CONDITION_ORDER,
  ROUTE_ORDER,
  ROUTES,
  SIGNAL_ARCHIVE_ORDER,
  SIGNAL_ARCHIVE_RECORDS,
  SLICE_0_11A_PROJECT_IDS,
  SLICE_0_11A_ROUTE_IDS
} from "./balance";
import { runBalanceSimulation } from "./balanceSimulation";
import { deserializeGame, serializeGame } from "./save";
import { SAVE_VERSION } from "./saveVersion";
import {
  PROJECT_ASSETS,
  ROUTE_MARKER_ASSETS,
  getProjectVisualKey,
  getRouteVisualKey
} from "../village/visualSelectors";
import { VILLAGE_VISUAL_ASSET_MANIFEST } from "../village/visualAssetManifest";
import { getVillageVisualState } from "../village/visualState";
import type {
  GameState,
  RouteId,
  SignalArchiveRecordId,
  VillageProjectId
} from "./types";

const ROUTE_PROJECT_PAIRS: ReadonlyArray<{
  routeId: (typeof SLICE_0_11A_ROUTE_IDS)[number];
  projectId: (typeof SLICE_0_11A_PROJECT_IDS)[number];
}> = [
  {
    routeId: "mirror_lane_underpass",
    projectId: "brace-mirror-lane-underpass"
  },
  {
    routeId: "stormglass_transit_yard",
    projectId: "tune-transit-yard-beacons"
  },
  {
    routeId: "aqueduct_signal_spine",
    projectId: "fit-aqueduct-signal-gutters"
  },
  {
    routeId: "blackout_market_roofs",
    projectId: "pin-blackout-market-awnings"
  },
  {
    routeId: "civic_pumpworks_gallery",
    projectId: "restore-pumpworks-gallery-valves"
  }
];

describe("Slice 0.11a routes and projects density", () => {
  it("adds five routes after Signal Lantern Causeway with drop-table hooks", () => {
    const knownDropIds = new Set(getAllDropDefinitions().map((drop) => drop.id));

    expect(ROUTE_ORDER.slice(6, 11)).toEqual([...SLICE_0_11A_ROUTE_IDS]);
    for (const routeId of SLICE_0_11A_ROUTE_IDS) {
      const route = ROUTES[routeId];
      const table = DROP_TABLES.get(routeId);

      expect(route.name).toBeTruthy();
      expect(route.cost.supplies).toBeGreaterThan(0);
      expect(route.guaranteedRewards.routeData).toBeGreaterThan(0);
      expect(route.firstClearRewards?.length).toBeGreaterThan(0);
      expect(table?.baseChance).toBeGreaterThan(0);
      expect(table?.rarityWeights).toEqual({
        common: 52,
        uncommon: 28,
        rare: 14,
        epic: 5,
        legendary: 1
      });
      expect(
        table?.weights.every(
          (entry) => knownDropIds.has(entry.defId) && entry.weight > 0
        )
      ).toBe(true);
    }
  });

  it("unlocks the route chain deterministically from prior discoveries", () => {
    let state = withDiscoveries(
      createInitialGameState(0),
      "signal_lantern_causeway"
    );

    for (const routeId of SLICE_0_11A_ROUTE_IDS) {
      expect(isRouteUnlocked(state, routeId)).toBe(true);
      state = withDiscoveries(state, routeId);
    }
  });

  it("adds five projects after Causeway Chimes and unlocks each from its paired route clear", () => {
    expect(PROJECT_ORDER.slice(5, 10)).toEqual([...SLICE_0_11A_PROJECT_IDS]);

    for (const { routeId, projectId } of ROUTE_PROJECT_PAIRS) {
      const fresh = createInitialGameState(0);
      const cleared = withRouteClear(fresh, routeId);
      const funded = withProjectCost(cleared, projectId);
      const completed = completeVillageProject(funded, projectId);

      expect(PROJECTS[projectId].unlock).toMatchObject({
        routeId,
        routeCompletions: 1
      });
      expect(isVillageProjectUnlocked(fresh, projectId)).toBe(false);
      expect(isVillageProjectUnlocked(cleared, projectId)).toBe(true);
      expect(canCompleteVillageProject(funded, projectId)).toBe(true);
      expect(isVillageProjectCompleted(completed, projectId)).toBe(true);
      expect(completed.villageProjects.completedProjectIds).toContain(projectId);
    }
  });

  it("normalizes new route and project ids through the current save schema", () => {
    const completedProjectIds = [...SLICE_0_11A_PROJECT_IDS];
    const state = {
      ...createInitialGameState(1_000),
      discoveries: [
        ...createInitialGameState(1_000).discoveries,
        ...SLICE_0_11A_ROUTE_IDS
      ],
      villageProjects: {
        completedProjectIds
      },
      prestige: {
        ...createInitialGameState(1_000).prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          ...Object.fromEntries(SLICE_0_11A_ROUTE_IDS.map((routeId) => [routeId, 1]))
        },
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          ...Object.fromEntries(SLICE_0_11A_ROUTE_IDS.map((routeId) => [routeId, 1]))
        }
      }
    } satisfies GameState;

    const loaded = deserializeGame(serializeGame(state, 1_000), 1_000);

    expect(SAVE_VERSION).toBeGreaterThanOrEqual(25);
    for (const routeId of SLICE_0_11A_ROUTE_IDS) {
      expect(loaded.discoveries).toContain(routeId);
      expect(loaded.prestige.currentRunRouteCompletions[routeId]).toBe(1);
      expect(loaded.prestige.lifetimeRouteCompletions[routeId]).toBe(1);
    }
    expect(loaded.villageProjects.completedProjectIds).toEqual(
      PROJECT_ORDER.filter((projectId) =>
        new Set<VillageProjectId>(completedProjectIds).has(projectId)
      )
    );
  });
});

describe("Slice 0.11a archive, conditions, and Miri density", () => {
  it("adds six archive records and two Rainline Conditions in stable order", () => {
    expect(SIGNAL_ARCHIVE_ORDER.slice(8, 14)).toEqual([
      "causeway_branch_index",
      "mirror_lane_bracing_notes",
      "stormglass_departure_slots",
      "aqueduct_signal_rubrics",
      "blackout_market_ledgers",
      "pumpworks_pressure_map"
    ]);
    expect(RAINLINE_CONDITION_ORDER.slice(4, 6)).toEqual([
      "mirror_lane_echoes",
      "pumpworks_backwash"
    ]);
    expect(SIGNAL_ARCHIVE_RECORDS.mirror_lane_bracing_notes.unlocksConditionId)
      .toBe("mirror_lane_echoes");
    expect(SIGNAL_ARCHIVE_RECORDS.pumpworks_pressure_map.unlocksConditionId)
      .toBe("pumpworks_backwash");
    expect(RAINLINE_CONDITIONS.mirror_lane_echoes.requiresRecordId).toBe(
      "mirror_lane_bracing_notes"
    );
    expect(RAINLINE_CONDITIONS.pumpworks_backwash.requiresRecordId).toBe(
      "pumpworks_pressure_map"
    );
  });

  it("runs the new bounded condition effects through route previews", () => {
    const mirrorState = startRainlineCondition(
      withPurchasedRecords(createInitialGameState(0), [
        "mirror_lane_bracing_notes"
      ]),
      "mirror_lane_echoes"
    );
    const pumpworksBase = withPurchasedRecords(createInitialGameState(0), [
      "pumpworks_pressure_map"
    ]);
    const pumpworksState = startRainlineCondition(
      pumpworksBase,
      "pumpworks_backwash"
    );
    const baseSupplies = ROUTES.market_alley_ruins.cost.supplies ?? 0;
    const basePumpworksReward = getRouteGuaranteedRewardPreview(
      pumpworksBase,
      "canal_relay_rooftops"
    ).routeData;

    expect(getRainlineConditionStatus(mirrorState).find((condition) => condition.id === "mirror_lane_echoes")?.active)
      .toBe(true);
    expect(getRouteCost(mirrorState, "market_alley_ruins").supplies).toBe(
      Math.ceil(baseSupplies * 1.15)
    );
    expect(getRouteDurationMs(pumpworksState, "canal_relay_rooftops")).toBe(
      Math.ceil(getRouteDurationMs(pumpworksBase, "canal_relay_rooftops") * 1.12)
    );
    expect(
      getRouteGuaranteedRewardPreview(pumpworksState, "canal_relay_rooftops")
        .routeData
    ).toBeCloseTo((basePumpworksReward ?? 0) * 1.12);
  });

  it("ships exactly fifty tagged 0.11a Miri/state-reactive lines", () => {
    const allLines = [
      ...SLICE_0_11A_PRIMARY_DIALOGUE,
      ...SLICE_0_11A_PANEL_DIALOGUE
    ];

    expect(SLICE_0_11A_PRIMARY_DIALOGUE).toHaveLength(25);
    expect(SLICE_0_11A_PANEL_DIALOGUE).toHaveLength(25);
    expect(allLines).toHaveLength(50);
    expect(allLines.every((line) => line.id.startsWith("slice-0-11a-")))
      .toBe(true);
  });

  it("changes the eligible line pool when a paired project is completed", () => {
    const routeCleared = withRouteClear(
      createInitialGameState(0),
      "mirror_lane_underpass"
    );
    const projectComplete = {
      ...routeCleared,
      villageProjects: {
        completedProjectIds: ["brace-mirror-lane-underpass"]
      }
    } satisfies GameState;

    expect(getMiriDialogue(routeCleared)).toContain("Mirror Lane");
    expect(getMiriPanelLines(routeCleared).join(" ")).toContain(
      "Brace Mirror Lane Underpass is available"
    );
    expect(getMiriPanelLines(projectComplete).join(" ")).toContain(
      "text-only underpass marker"
    );
  });
});

describe("Slice 0.11a visual reactions and balance report", () => {
  it("derives text-only visual markers for every new route and project", () => {
    const state = {
      ...createInitialGameState(0),
      discoveries: [
        ...createInitialGameState(0).discoveries,
        ...SLICE_0_11A_ROUTE_IDS
      ],
      villageProjects: {
        completedProjectIds: [...SLICE_0_11A_PROJECT_IDS]
      }
    } satisfies GameState;
    const visual = getVillageVisualState(state);

    for (const routeId of SLICE_0_11A_ROUTE_IDS) {
      const key = getRouteVisualKey(routeId);
      const assetId = ROUTE_MARKER_ASSETS[key];
      expect(visual.routes[key]).toMatchObject({
        unlocked: true,
        routeId
      });
      expect(visual.activeAssetIds).toContain(assetId);
      expect(VILLAGE_VISUAL_ASSET_MANIFEST[assetId]).toMatchObject({
        path: "new",
        fallback: "vector_marker"
      });
    }

    for (const projectId of SLICE_0_11A_PROJECT_IDS) {
      const key = getProjectVisualKey(projectId);
      const assetIds = PROJECT_ASSETS[key];
      expect(visual.projects[key]).toMatchObject({
        completed: true,
        projectId
      });
      expect(visual.activeAssetIds).toEqual(expect.arrayContaining(assetIds));
      for (const assetId of assetIds) {
        expect(VILLAGE_VISUAL_ASSET_MANIFEST[assetId]).toMatchObject({
          path: "new",
          fallback: "tint_only"
        });
      }
    }
  });

  it("reports visual-state hash deltas for every 0.11a route and project", { timeout: 120_000 }, () => {
    const result = runBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 5 * 60 * 1000
    });
    const expectedIds = new Set<string>([
      ...SLICE_0_11A_ROUTE_IDS,
      ...SLICE_0_11A_PROJECT_IDS
    ]);
    const deltas = result.villageVisualState.contentHashDeltas.filter((delta) =>
      expectedIds.has(delta.contentId)
    );

    expect(deltas).toHaveLength(
      SLICE_0_11A_ROUTE_IDS.length + SLICE_0_11A_PROJECT_IDS.length
    );
    expect(deltas.every((delta) => delta.changed)).toBe(true);
    expect(deltas.map((delta) => delta.contentId)).toEqual([
      ...SLICE_0_11A_ROUTE_IDS,
      ...SLICE_0_11A_PROJECT_IDS
    ]);
  });
});

function withDiscoveries(state: GameState, ...routeIds: RouteId[]): GameState {
  return {
    ...state,
    discoveries: [...new Set([...state.discoveries, ...routeIds])]
  };
}

function withRouteClear(state: GameState, routeId: RouteId): GameState {
  return {
    ...withDiscoveries(state, routeId),
    prestige: {
      ...state.prestige,
      currentRunRouteCompletions: {
        ...state.prestige.currentRunRouteCompletions,
        [routeId]: 1
      },
      lifetimeRouteCompletions: {
        ...state.prestige.lifetimeRouteCompletions,
        [routeId]: 1
      }
    }
  };
}

function withProjectCost(
  state: GameState,
  projectId: VillageProjectId
): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      ...Object.fromEntries(
        PROJECTS[projectId].cost.map((cost) => [cost.resource, cost.amount])
      )
    }
  };
}

function withPurchasedRecords(
  state: GameState,
  purchasedRecordIds: SignalArchiveRecordId[]
): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      runs: 1,
      signalArchive: {
        ...state.prestige.signalArchive,
        purchasedRecordIds
      }
    }
  };
}
