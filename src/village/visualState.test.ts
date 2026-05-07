import { describe, expect, it } from "vitest";
import {
  RAINLINE_CONDITION_ORDER,
  ROUTE_ORDER,
  SIGNAL_ARCHIVE_ORDER
} from "../sim/balance";
import {
  completeMajorExpedition,
  completeWatershed,
  createEmptyRouteCompletions,
  createInitialGameState,
  markBuildingVisited,
  markPanelViewed,
  pressGlowhouseBiomass,
  purchaseMemoryPrimerUpgrade,
  purchaseWatershedSeal
} from "../sim/core";
import { serializeGame } from "../sim/save";
import type {
  GameState,
  RainlineConditionId,
  SignalArchiveRecordId,
  VillageProjectId
} from "../sim/types";
import { VILLAGE_VISUAL_ASSET_MANIFEST } from "./visualAssetManifest";
import {
  AMBIENT_CUE_ASSETS,
  ARCHIVE_RECORD_ASSETS,
  BUILDING_VARIANT_ASSETS,
  CONDITION_ACTIVE_ASSETS,
  CONDITION_COMPLETED_ASSETS
} from "./visualSelectors";
import {
  getVillageVisualState,
  getVillageVisualTransitionKeys
} from "./visualState";
import type { VillageAssetId } from "./visualTypes";

describe("village visual state", () => {
  it("returns baseline visual state for a fresh save", () => {
    const visual = getVillageVisualState(createTestGameState());
    expect(visual.visualVersion).toBe(1);
    expect(visual.completedProjectCount).toBe(0);
    expect(visual.unlockedRouteCount).toBe(1);
    expect(visual.purchasedSealCount).toBe(0);
    expect(visual.purchasedPrimerCount).toBe(0);
    expect(visual.activeAssetIds).toEqual([
      "building_variant_glowhouse_t1",
      "building_variant_lantern_gate_t1",
      "building_variant_project_board_t1",
      "building_variant_solder_nook_t1",
      "route_marker_r01_rain_puddle_pin"
    ]);
    expect(visual.objective).toMatchObject({
      objectiveId: "visit_greenhouse",
      targetBuildingId: "greenhouse",
      availableNow: true,
      actionLabel: "Open Glowhouse"
    });
    expect(visual.ambience.lightingMode).toBe("baselineRain");
    expect(visual.hash).toMatch(/^village:[a-z0-9]+$/);
  });

  it("derives the current objective target as visual state", () => {
    const fresh = createTestGameState();
    const freshVisual = getVillageVisualState(fresh);
    const visitedGlowhouse = markPanelViewed(
      markBuildingVisited(fresh, "greenhouse"),
      "greenhouse"
    );
    const checkedGlowhouse = pressGlowhouseBiomass(visitedGlowhouse);
    const workshopTarget = getVillageVisualState({
      ...checkedGlowhouse,
      resources: { ...fresh.resources, biomass: 240 }
    });

    expect(workshopTarget.objective).toMatchObject({
      objectiveId: "visit_workshop",
      targetBuildingId: "workshop",
      availableNow: true,
      actionLabel: "Open Solder Nook"
    });
    expect(workshopTarget.hash).not.toBe(freshVisual.hash);
  });

  it("derives active building variants from current semantic tiers", () => {
    const baseline = getVillageVisualState(createTestGameState());
    expect(baseline.activeAssetIds).toContain("building_variant_glowhouse_t1");
    expect(baseline.activeAssetIds).toContain("building_variant_solder_nook_t1");
    expect(baseline.activeAssetIds).toContain("building_variant_lantern_gate_t1");
    expect(baseline.activeAssetIds).toContain("building_variant_project_board_t1");

    const solderNook = getVillageVisualState(
      completeProjectForTest(createTestGameState(), "archiveDeparturePlans")
    );
    expect(solderNook.activeAssetIds).toContain("building_variant_solder_nook_t3");
    expect(solderNook.activeAssetIds).not.toContain("building_variant_solder_nook_t1");

    const lanternGate = getVillageVisualState(
      completeProjectForTest(createTestGameState(), "beacon")
    );
    expect(lanternGate.activeAssetIds).toContain("building_variant_lantern_gate_t3");
    expect(lanternGate.activeAssetIds).not.toContain("building_variant_lantern_gate_t1");
  });

  it("graduates Project Board variants at one, two, and three completed projects", () => {
    const zeroProjects = getVillageVisualState(createTestGameState());
    const oneProject = getVillageVisualState(
      completeProjectForTest(createTestGameState(), "skylights")
    );
    const twoProjects = getVillageVisualState(
      completeProjectForTest(
        completeProjectForTest(createTestGameState(), "skylights"),
        "mapSwitchyard"
      )
    );
    const threeProjects = getVillageVisualState(
      completeProjectForTest(
        completeProjectForTest(
          completeProjectForTest(createTestGameState(), "skylights"),
          "mapSwitchyard"
        ),
        "beacon"
      )
    );

    expect(zeroProjects.activeAssetIds).toContain("building_variant_project_board_t1");
    expect(oneProject.activeAssetIds).toContain("building_variant_project_board_t2");
    expect(twoProjects.activeAssetIds).toContain("building_variant_project_board_t2");
    expect(threeProjects.activeAssetIds).toContain("building_variant_project_board_t3");
  });

  it("keeps Glowhouse visual-state variant baseline because t-key debug texture is Phaser-local", () => {
    const visual = getVillageVisualState(
      completeProjectForTest(createTestGameState(), "skylights")
    );
    expect(visual.projects.skylights.completed).toBe(true);
    expect(visual.activeAssetIds).toContain("building_variant_glowhouse_t1");
    expect(visual.activeAssetIds).not.toContain("building_variant_glowhouse_t3");
  });

  it("hashes active building variant changes", () => {
    const fresh = getVillageVisualState(createTestGameState());
    const beacon = getVillageVisualState(
      completeProjectForTest(createTestGameState(), "beacon")
    );
    const archive = getVillageVisualState(
      completeProjectForTest(createTestGameState(), "archiveDeparturePlans")
    );
    const projectBoardT2 = getVillageVisualState(
      completeProjectForTest(createTestGameState(), "mapSwitchyard")
    );
    const projectBoardT3 = getVillageVisualState(
      completeProjectForTest(
        completeProjectForTest(
          completeProjectForTest(createTestGameState(), "skylights"),
          "mapSwitchyard"
        ),
        "beacon"
      )
    );

    expect(beacon.hash).not.toBe(fresh.hash);
    expect(archive.hash).not.toBe(fresh.hash);
    expect(projectBoardT2.hash).not.toBe(fresh.hash);
    expect(projectBoardT3.hash).not.toBe(projectBoardT2.hash);
    expect(projectBoardT3.hash).not.toBe(fresh.hash);
  });

  it("derives project overlays from completed projects", () => {
    let state = createTestGameState();
    state = completeProjectForTest(state, "skylights");
    state = completeProjectForTest(state, "beacon");
    const visual = getVillageVisualState(state);
    expect(visual.projects.skylights.completed).toBe(true);
    expect(visual.projects.beacon.completed).toBe(true);
    expect(visual.projects.mapSwitchyard.completed).toBe(false);
    expect(visual.projects.archiveDeparturePlans.completed).toBe(false);
    expect(visual.activeAssetIds).toContain("building_overlay_skylights_roof_glow");
    expect(visual.activeAssetIds).toContain("building_overlay_beacon_lit_lens");
    expect(visual.activeAssetIds).toContain("ambient_loop_beacon_slow_sweep");
    expect(visual.completedProjectCount).toBe(2);
  });

  it("maps existing expedition route unlocks to stable visual route keys by order", () => {
    let state = createTestGameState();
    state = unlockRouteByOrderForTest(state, 1);
    state = unlockRouteByOrderForTest(state, 3);
    const visual = getVillageVisualState(state);
    expect(visual.routes.route01.unlocked).toBe(true);
    expect(visual.routes.route01.order).toBe(1);
    expect(visual.routes.route01.markerAssetId).toBe("route_marker_r01_rain_puddle_pin");
    expect(visual.routes.route02.unlocked).toBe(false);
    expect(visual.routes.route03.unlocked).toBe(true);
    expect(visual.routes.route03.order).toBe(3);
    expect(visual.routes.route03.markerAssetId).toBe("route_marker_r03_switchyard_arrow");
    expect(visual.unlockedRouteCount).toBe(2);
  });

  it("keeps purchased Watershed Seal carvings visible after a Watershed reset", () => {
    let state = createTestGameState();
    state = purchaseWatershedSealForTest(state, 1);
    state = completeProjectForTest(state, "skylights");
    state = unlockRouteByOrderForTest(state, 2);
    const beforeReset = getVillageVisualState(state);
    expect(beforeReset.activeAssetIds).toContain("gate_carving_seal_01_leafline");
    expect(beforeReset.activeAssetIds).toContain("building_overlay_skylights_roof_glow");
    expect(beforeReset.activeAssetIds).toContain("route_marker_r02_lantern_post");
    state = completeWatershedResetForTest(state);
    const afterReset = getVillageVisualState(state);
    expect(afterReset.activeAssetIds).toContain("gate_carving_seal_01_leafline");
    expect(afterReset.activeAssetIds).not.toContain("building_overlay_skylights_roof_glow");
    expect(afterReset.activeAssetIds).not.toContain("route_marker_r02_lantern_post");
  });

  it("derives memory primer glyphs without adding save-only visual state", () => {
    let state = createTestGameState();
    state = purchaseMemoryPrimerForTest(state, 1);
    state = purchaseMemoryPrimerForTest(state, 2);
    const visual = getVillageVisualState(state);
    expect(visual.primers.primer01.purchased).toBe(true);
    expect(visual.primers.primer02.purchased).toBe(true);
    expect(visual.primers.primer03.purchased).toBe(false);
    expect(visual.purchasedPrimerCount).toBe(2);
    expect(visual.activeAssetIds).toContain("building_overlay_memory_primer_glyphs");
  });

  it("derives current-Watershed and lifetime prestige visuals separately", () => {
    let state = createTestGameState();
    state = completeMajorExpeditionForTest(state);
    let visual = getVillageVisualState(state);
    expect(visual.prestige.majorExpeditionCompleteThisWatershed).toBe(true);
    expect(visual.prestige.firstWatershedComplete).toBe(false);
    expect(visual.activeAssetIds).toContain("ambient_loop_major_expedition_homecoming_flags");
    expect(visual.activeAssetIds).toContain("lighting_change_major_expedition_dawn_rim");
    state = completeWatershedResetForTest(state);
    visual = getVillageVisualState(state);
    expect(visual.prestige.majorExpeditionCompleteThisWatershed).toBe(false);
    expect(visual.prestige.firstWatershedComplete).toBe(true);
    expect(visual.activeAssetIds).not.toContain("ambient_loop_major_expedition_homecoming_flags");
    expect(visual.activeAssetIds).toContain("lighting_change_watershed_reset_blue_sheen");
  });

  it("creates stable hashes and transition keys for visual changes", () => {
    const fresh = createTestGameState();
    const freshVisualA = getVillageVisualState(fresh);
    const freshVisualB = getVillageVisualState(structuredClone(fresh));
    expect(freshVisualA.hash).toBe(freshVisualB.hash);
    const progressed = completeProjectForTest(fresh, "skylights");
    const progressedVisual = getVillageVisualState(progressed);
    expect(progressedVisual.hash).not.toBe(freshVisualA.hash);
    const transitionKeys = getVillageVisualTransitionKeys(freshVisualA, progressedVisual);
    expect(transitionKeys).toContain("project:skylights");
    expect(transitionKeys).toContain("asset:building_overlay_skylights_roof_glow");
  });

  it("derives ambient cue keys for ready work and objective changes", () => {
    const fresh = createTestGameState();
    const freshVisual = getVillageVisualState(fresh);
    const visitedGlowhouse = markPanelViewed(
      markBuildingVisited(fresh, "greenhouse"),
      "greenhouse"
    );
    const ready = {
      ...visitedGlowhouse,
      resources: {
        ...visitedGlowhouse.resources,
        biomass: 400,
        supplies: 1
      }
    };
    const readyVisual = getVillageVisualState(ready);
    const transitionKeys = getVillageVisualTransitionKeys(
      freshVisual,
      readyVisual
    );

    expect(readyVisual.ambience.activeCueKeys).toEqual(
      expect.arrayContaining([
        "greenhouseNearCap",
        "workshopConversionReady",
        "gateRouteReady"
      ])
    );
    expect(readyVisual.ambience.cues.gateRouteReady).toMatchObject({
      cueKey: "gateRouteReady",
      assetId: AMBIENT_CUE_ASSETS.gateRouteReady,
      sourceLabel: "Gate ready"
    });
    expect(readyVisual.activeAssetIds).toEqual(
      expect.arrayContaining([
        AMBIENT_CUE_ASSETS.greenhouseNearCap,
        AMBIENT_CUE_ASSETS.workshopConversionReady,
        AMBIENT_CUE_ASSETS.gateRouteReady
      ])
    );
    expect(transitionKeys).toContain("ambientCue:workshopConversionReady");
    expect(transitionKeys).toContain("ambientCue:gateRouteReady");
  });

  it("derives Signal Archive visuals from filed records", () => {
    const freshVisual = getVillageVisualState(createTestGameState());
    const archivedVisual = getVillageVisualState(
      withSignalArchiveForTest(createTestGameState(), {
        purchasedRecordIds: ["rainline_markers", "dry_map_index"]
      })
    );
    const transitionKeys = getVillageVisualTransitionKeys(
      freshVisual,
      archivedVisual
    );

    expect(Object.keys(archivedVisual.archives)).toHaveLength(
      SIGNAL_ARCHIVE_ORDER.length
    );
    expect(archivedVisual.filedArchiveCount).toBe(2);
    expect(archivedVisual.archives.archive01).toMatchObject({
      filed: true,
      recordId: "rainline_markers",
      assetId: ARCHIVE_RECORD_ASSETS.archive01,
      permanent: true
    });
    expect(archivedVisual.archives.archive02).toMatchObject({
      filed: true,
      recordId: "dry_map_index"
    });
    expect(archivedVisual.activeAssetIds).toEqual(
      expect.arrayContaining([
        ARCHIVE_RECORD_ASSETS.archive01,
        ARCHIVE_RECORD_ASSETS.archive02
      ])
    );
    expect(archivedVisual.hash).not.toBe(freshVisual.hash);
    expect(transitionKeys).toContain("archive:archive01");
    expect(transitionKeys).toContain("archive:archive02");
  });

  it("derives active and completed Rainline Condition visuals distinctly", () => {
    const freshVisual = getVillageVisualState(createTestGameState());
    const activeVisual = getVillageVisualState(
      withSignalArchiveForTest(createTestGameState(), {
        activeConditionId: "switchyard_blackout"
      })
    );
    const completedVisual = getVillageVisualState(
      withSignalArchiveForTest(createTestGameState(), {
        completedConditionIds: ["switchyard_blackout"]
      })
    );

    expect(Object.keys(activeVisual.conditions)).toHaveLength(
      RAINLINE_CONDITION_ORDER.length
    );
    expect(activeVisual.activeConditionCount).toBe(1);
    expect(activeVisual.completedConditionCount).toBe(0);
    expect(activeVisual.conditions.condition01).toMatchObject({
      active: true,
      completed: false,
      conditionId: "switchyard_blackout",
      activeAssetId: CONDITION_ACTIVE_ASSETS.condition01
    });
    expect(activeVisual.activeAssetIds).toContain(
      CONDITION_ACTIVE_ASSETS.condition01
    );
    expect(getVillageVisualTransitionKeys(freshVisual, activeVisual)).toContain(
      "condition:condition01"
    );

    expect(completedVisual.activeConditionCount).toBe(0);
    expect(completedVisual.completedConditionCount).toBe(1);
    expect(completedVisual.conditions.condition01).toMatchObject({
      active: false,
      completed: true,
      conditionId: "switchyard_blackout",
      completedAssetId: CONDITION_COMPLETED_ASSETS.condition01
    });
    expect(completedVisual.activeAssetIds).toContain(
      CONDITION_COMPLETED_ASSETS.condition01
    );
    expect(completedVisual.hash).not.toBe(activeVisual.hash);
    expect(
      getVillageVisualTransitionKeys(activeVisual, completedVisual)
    ).toContain("condition:condition01");
  });

  it("has a manifest entry for every VillageAssetId", () => {
    const assetIds: VillageAssetId[] = [
      ...Object.values(BUILDING_VARIANT_ASSETS).flat(),
      "building_overlay_skylights_roof_glow", "lighting_change_skylights_lane_reflections",
      "particle_skylights_window_motes", "building_overlay_beacon_lit_lens",
      "ambient_loop_beacon_slow_sweep", "lighting_change_beacon_warm_pool",
      "building_overlay_switchyard_map_board", "route_marker_switchyard_stringlines",
      "particle_switchyard_signal_sparks", "building_overlay_archive_plan_shelves",
      "particle_archive_paper_drift", "route_marker_r01_rain_puddle_pin",
      "route_marker_r02_lantern_post", "route_marker_r03_switchyard_arrow",
      "route_marker_r04_rooftop_flag", "route_marker_r05_departure_waystone",
      "gate_carving_seal_01_leafline", "gate_carving_seal_02_circuit",
      "gate_carving_seal_03_rainstar", "ambient_loop_major_expedition_homecoming_flags",
      "lighting_change_major_expedition_dawn_rim", "lighting_change_watershed_reset_blue_sheen",
      "building_overlay_memory_primer_glyphs", "particle_post_watershed_gold_motes",
      ...Object.values(AMBIENT_CUE_ASSETS),
      ...Object.values(ARCHIVE_RECORD_ASSETS),
      ...Object.values(CONDITION_ACTIVE_ASSETS),
      ...Object.values(CONDITION_COMPLETED_ASSETS)
    ];
    for (const assetId of assetIds) {
      expect(VILLAGE_VISUAL_ASSET_MANIFEST[assetId]).toBeDefined();
      expect(VILLAGE_VISUAL_ASSET_MANIFEST[assetId].assetId).toBe(assetId);
    }
  });

  it("does not persist derived village visual state in the save payload", () => {
    const state = completeProjectForTest(createTestGameState(), "skylights");
    const save = serializeGame(state);
    expect(save).not.toContain("VillageVisualState");
    expect(save).not.toContain("activeAssetIds");
    expect(save).not.toContain("ambientCues");
    expect(save).not.toContain("ambientCue");
    expect(save).not.toContain("filedArchiveCount");
    expect(save).not.toContain("activeConditionCount");
    expect(save).not.toContain("villageVisual");
  });
});

function createTestGameState(): GameState {
  return createInitialGameState(0);
}

function completeProjectForTest(state: GameState, key: "skylights" | "beacon" | "mapSwitchyard" | "archiveDeparturePlans"): GameState {
  const projectIds: Record<typeof key, VillageProjectId> = {
    skylights: "patch-glowhouse-skylights",
    beacon: "rig-lantern-gate-beacon",
    mapSwitchyard: "map-the-switchyard",
    archiveDeparturePlans: "archive-departure-plans"
  };
  return {
    ...state,
    villageProjects: {
      completedProjectIds: [
        ...new Set([...state.villageProjects.completedProjectIds, projectIds[key]])
      ]
    }
  };
}

function unlockRouteByOrderForTest(state: GameState, order: 1 | 2 | 3 | 4 | 5): GameState {
  const routeId = ROUTE_ORDER[order - 1];
  return { ...state, discoveries: [...new Set([...state.discoveries, routeId])] };
}

function purchaseWatershedSealForTest(state: GameState, order: 1 | 2 | 3): GameState {
  const sealIds = ["rows_under_glass", "gate_afterimage", "dry_salvage_ledger"] as const;
  return purchaseWatershedSeal({
    ...state,
    prestige: {
      ...state.prestige,
      watershed: { ...state.prestige.watershed, marks: 3, lifetimeMarks: 3 }
    }
  }, sealIds[order - 1]);
}

function purchaseMemoryPrimerForTest(state: GameState, order: 1 | 2 | 3): GameState {
  const primerIds = ["remembered_rows", "lantern_recall", "salvage_habits"] as const;
  return purchaseMemoryPrimerUpgrade({
    ...state,
    resources: { ...state.resources, routeMemory: 3 },
    prestige: { ...state.prestige, runs: 1 }
  }, primerIds[order - 1]);
}

function completeMajorExpeditionForTest(state: GameState): GameState {
  return completeMajorExpedition({
    ...state,
    prestige: {
      ...state.prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        old_arcology_door: 6
      }
    }
  });
}

function completeWatershedResetForTest(state: GameState): GameState {
  return completeWatershed({
    ...state,
    prestige: {
      ...state.prestige,
      watershed: {
        ...state.prestige.watershed,
        majorExpeditionsThisGeneration: 10
      }
    }
  });
}

function withSignalArchiveForTest(
  state: GameState,
  patch: {
    readonly purchasedRecordIds?: readonly SignalArchiveRecordId[];
    readonly activeConditionId?: RainlineConditionId | null;
    readonly completedConditionIds?: readonly RainlineConditionId[];
  }
): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      signalArchive: {
        ...state.prestige.signalArchive,
        purchasedRecordIds: [
          ...(patch.purchasedRecordIds ?? state.prestige.signalArchive.purchasedRecordIds)
        ],
        activeConditionId:
          patch.activeConditionId === undefined
            ? state.prestige.signalArchive.activeConditionId
            : patch.activeConditionId,
        completedConditionIds: [
          ...(patch.completedConditionIds ?? state.prestige.signalArchive.completedConditionIds)
        ]
      }
    }
  };
}
