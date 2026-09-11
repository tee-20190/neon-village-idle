import { describe, expect, it } from "vitest";
import { DROP_TABLES, getAllDropDefinitions } from "../content/dropDefinitions";
import {
  SLICE_0_11C_PANEL_DIALOGUE,
  SLICE_0_11C_PRIMARY_DIALOGUE
} from "../content/npcDialogue";
import {
  ARCHIVE_RECORD_ASSETS,
  CONDITION_ACTIVE_ASSETS,
  CONDITION_COMPLETED_ASSETS,
  PRIMER_GLYPH_ASSETS,
  PROJECT_ASSETS,
  ROUTE_MARKER_ASSETS,
  SEAL_CARVING_ASSETS,
  getProjectVisualKey,
  getRouteVisualKey
} from "../village/visualSelectors";
import {
  getVillageVisualState,
  getVillageVisualTransitionKeys
} from "../village/visualState";
import {
  canPurchaseSignalArchiveRecord,
  canStartRainlineCondition,
  createEmptyRouteCompletions,
  createInitialGameState,
  getCrewLanternChecklistSuppliesFloor,
  getMiriDialogue,
  getMiriPanelLines,
  getMudprintSortingRitualRouteDataMultiplier,
  getMudprintSortingRitualRouteMemoryBonus,
  getRainTickIndexSpeedBonus,
  getRainlineConditionStatus,
  getRouteCost,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getSignalArchiveRecordStatus,
  getWatershedSealStatuses,
  purchaseMemoryPrimerUpgrade,
  purchaseSignalArchiveRecord,
  purchaseWatershedSeal,
  startRainlineCondition
} from "./core";
import {
  COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS,
  MEMORY_PRIMER_ORDER,
  PROJECT_ORDER,
  PROJECTS,
  RAINLINE_CONDITION_ORDER,
  ROUTE_ORDER,
  ROUTES,
  SIGNAL_ARCHIVE_ORDER,
  SLICE_0_11B_COMPANION_DISCOVERY_WEIGHTS,
  SLICE_0_11C_COMPANION_DISCOVERY_WEIGHTS,
  SLICE_0_11C_MEMORY_PRIMER_IDS,
  SLICE_0_11C_PROJECT_IDS,
  SLICE_0_11C_RAINLINE_CONDITION_IDS,
  SLICE_0_11C_ROUTE_IDS,
  SLICE_0_11C_SIGNAL_ARCHIVE_RECORD_IDS,
  SLICE_0_11C_WATERSHED_SEAL_IDS,
  WATERSHED_SEAL_ORDER
} from "./balance";
import { runBalanceSimulation } from "./balanceSimulation";
import { calculateRouteMemoryReward } from "./majorExpedition";
import { deserializeGame, serializeGame } from "./save";
import { SAVE_VERSION } from "./saveVersion";
import type {
  GameState,
  RainlineConditionId,
  RouteId,
  SignalArchiveRecordId,
  VillageProjectId
} from "./types";

const ROUTE_PROJECT_PAIRS: ReadonlyArray<{
  readonly routeId: (typeof SLICE_0_11C_ROUTE_IDS)[number];
  readonly projectId: (typeof SLICE_0_11C_PROJECT_IDS)[number];
}> = [
  {
    routeId: "sump_orchard_walkway",
    projectId: "stake-sump-orchard-walkway"
  },
  {
    routeId: "kettle_bridge_service",
    projectId: "brace-kettle-bridge-service"
  },
  {
    routeId: "lamplit_ticket_hall",
    projectId: "sort-ticket-hall-stubs"
  },
  {
    routeId: "dripline_observatory_steps",
    projectId: "calibrate-observatory-rainmarks"
  },
  {
    routeId: "north_pump_causeway",
    projectId: "seal-north-pump-causeway"
  }
];

describe("Slice 0.11c routes, projects, and save normalization", () => {
  it("adds five late Rainline Commons routes with drop-table hooks", () => {
    const knownDropIds = new Set(getAllDropDefinitions().map((drop) => drop.id));

    expect(ROUTE_ORDER.slice(-5)).toEqual([...SLICE_0_11C_ROUTE_IDS]);
    for (const routeId of SLICE_0_11C_ROUTE_IDS) {
      const route = ROUTES[routeId];
      const table = DROP_TABLES.get(routeId);

      expect(route.name).toBeTruthy();
      expect(route.cost.supplies).toBeGreaterThan(0);
      expect(route.guaranteedRewards.routeData).toBeGreaterThan(0);
      expect(route.firstClearRewards?.length).toBeGreaterThan(0);
      expect(table?.baseChance).toBeGreaterThan(0);
      expect(
        table?.weights.every(
          (entry) => knownDropIds.has(entry.defId) && entry.weight > 0
        )
      ).toBe(true);
    }
  });

  it("adds five route-paired projects in stable order", () => {
    expect(PROJECT_ORDER.slice(-5)).toEqual([...SLICE_0_11C_PROJECT_IDS]);

    for (const { routeId, projectId } of ROUTE_PROJECT_PAIRS) {
      expect(PROJECTS[projectId].unlock).toMatchObject({
        routeId,
        routeCompletions: 1
      });
      expect(PROJECTS[projectId].cost.length).toBeGreaterThan(0);
    }
  });

  it("normalizes 0.11c ids through the current save schema", () => {
    const start = createInitialGameState(1_000);
    const routeCompletions = {
      ...createEmptyRouteCompletions(),
      ...Object.fromEntries(
        SLICE_0_11C_ROUTE_IDS.map((routeId) => [routeId, 2])
      )
    };
    const sealLevels = {
      ...start.prestige.watershed.sealLevels,
      ...Object.fromEntries(
        SLICE_0_11C_WATERSHED_SEAL_IDS.map((sealId) => [sealId, 1])
      )
    };
    const state = {
      ...start,
      discoveries: [...start.discoveries, ...SLICE_0_11C_ROUTE_IDS],
      villageProjects: {
        completedProjectIds: [...SLICE_0_11C_PROJECT_IDS]
      },
      prestige: {
        ...start.prestige,
        currentRunRouteCompletions: routeCompletions,
        lifetimeRouteCompletions: routeCompletions,
        memoryPrimer: {
          purchasedUpgradeIds: [...SLICE_0_11C_MEMORY_PRIMER_IDS]
        },
        watershed: {
          ...start.prestige.watershed,
          sealLevels
        },
        signalArchive: {
          purchasedRecordIds: [...SLICE_0_11C_SIGNAL_ARCHIVE_RECORD_IDS],
          activeConditionId: "ticket_static" as RainlineConditionId,
          completedConditionIds: [...SLICE_0_11C_RAINLINE_CONDITION_IDS]
        }
      }
    } satisfies GameState;
    const loaded = deserializeGame(serializeGame(state, 1_000), 1_000);

    expect(SAVE_VERSION).toBeGreaterThanOrEqual(25);
    for (const routeId of SLICE_0_11C_ROUTE_IDS) {
      expect(loaded.discoveries).toContain(routeId);
      expect(loaded.prestige.currentRunRouteCompletions[routeId]).toBe(2);
      expect(loaded.prestige.lifetimeRouteCompletions[routeId]).toBe(2);
    }
    expect(loaded.villageProjects.completedProjectIds).toEqual(
      PROJECT_ORDER.filter((projectId) =>
        new Set<VillageProjectId>(SLICE_0_11C_PROJECT_IDS).has(projectId)
      )
    );
    expect(loaded.prestige.memoryPrimer.purchasedUpgradeIds).toEqual(
      MEMORY_PRIMER_ORDER.filter((upgradeId) =>
        new Set<string>(SLICE_0_11C_MEMORY_PRIMER_IDS).has(upgradeId)
      )
    );
    expect(loaded.prestige.signalArchive.purchasedRecordIds).toEqual(
      SIGNAL_ARCHIVE_ORDER.filter((recordId) =>
        new Set<string>(SLICE_0_11C_SIGNAL_ARCHIVE_RECORD_IDS).has(recordId)
      )
    );
    expect(loaded.prestige.signalArchive.completedConditionIds).toEqual(
      RAINLINE_CONDITION_ORDER.filter((conditionId) =>
        new Set<string>(SLICE_0_11C_RAINLINE_CONDITION_IDS).has(conditionId)
      )
    );
  });
});

describe("Slice 0.11c primer, seal, archive, and condition density", () => {
  it("adds bounded primer effects and paired permanent seals", () => {
    expect(MEMORY_PRIMER_ORDER.slice(-3)).toEqual([
      ...SLICE_0_11C_MEMORY_PRIMER_IDS
    ]);
    expect(WATERSHED_SEAL_ORDER.slice(-3)).toEqual([
      ...SLICE_0_11C_WATERSHED_SEAL_IDS
    ]);

    const base = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        routeMemory: 60
      },
      prestige: {
        ...createInitialGameState().prestige,
        runs: 1
      }
    } satisfies GameState;
    const withRainTick = purchaseMemoryPrimerUpgrade(base, "rain_tick_index");
    const withChecklist = purchaseMemoryPrimerUpgrade(
      withRainTick,
      "crew_lantern_checklist"
    );
    const beforeMudprintReward = calculateRouteMemoryReward(
      makeMajorExpeditionReady(withChecklist)
    );
    const withMudprint = purchaseMemoryPrimerUpgrade(
      withChecklist,
      "mudprint_sorting_ritual"
    );
    const beforeRouteData = getRouteGuaranteedRewardPreview(
      withChecklist,
      "flooded_server_farm"
    ).routeData ?? 0;
    const afterRouteData = getRouteGuaranteedRewardPreview(
      {
        ...withMudprint,
        resources: {
          ...withMudprint.resources,
          routeMemory: withChecklist.resources.routeMemory
        }
      },
      "flooded_server_farm"
    ).routeData ?? 0;

    expect(withMudprint.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([
      ...SLICE_0_11C_MEMORY_PRIMER_IDS
    ]);
    expect(getRainTickIndexSpeedBonus(withRainTick)).toBeGreaterThan(0);
    expect(getCrewLanternChecklistSuppliesFloor(withChecklist)).toBeGreaterThanOrEqual(2);
    expect(withChecklist.resources.supplies).toBeGreaterThanOrEqual(2);
    expect(getMudprintSortingRitualRouteDataMultiplier(withMudprint))
      .toBeGreaterThan(1);
    expect(getMudprintSortingRitualRouteMemoryBonus(withMudprint))
      .toBeGreaterThanOrEqual(1);
    expect(afterRouteData).toBeGreaterThan(beforeRouteData);
    expect(calculateRouteMemoryReward(makeMajorExpeditionReady(withMudprint)))
      .toBeGreaterThan(beforeMudprintReward);

    const withSeals = SLICE_0_11C_WATERSHED_SEAL_IDS.reduce((state, sealId) => {
      return purchaseWatershedSeal(state, sealId);
    }, withWatershedMarks(withMudprint, 6));

    expect(
      getWatershedSealStatuses(withSeals)
        .filter((seal) =>
          SLICE_0_11C_WATERSHED_SEAL_IDS.some((sealId) => sealId === seal.id)
        )
        .map((seal) => seal.purchased)
    ).toEqual([true, true, true]);
  });

  it("adds archive records and bounded Rainline Conditions in stable order", () => {
    expect(SIGNAL_ARCHIVE_ORDER.slice(-5)).toEqual([
      ...SLICE_0_11C_SIGNAL_ARCHIVE_RECORD_IDS
    ]);
    expect(RAINLINE_CONDITION_ORDER.slice(-4)).toEqual([
      ...SLICE_0_11C_RAINLINE_CONDITION_IDS
    ]);

    const archived = purchase0_11cArchiveChain(makeArchiveReadyState());
    for (const recordId of SLICE_0_11C_SIGNAL_ARCHIVE_RECORD_IDS.slice(0, 4)) {
      expect(archived.prestige.signalArchive.purchasedRecordIds).toContain(
        recordId
      );
    }

    const conditionStatuses = getRainlineConditionStatus(archived).filter(
      (condition) =>
        SLICE_0_11C_RAINLINE_CONDITION_IDS.some(
          (conditionId) => conditionId === condition.id
        )
    );
    expect(conditionStatuses.map((condition) => condition.unlocked)).toEqual([
      true,
      true,
      true,
      true
    ]);

    const baseSupplyCost = getRouteCost(archived, "flooded_server_farm").supplies ?? 0;
    const orchard = startRainlineCondition(archived, "orchard_overflow");
    expect(canStartRainlineCondition(archived, "orchard_overflow")).toBe(true);
    expect(getRouteCost(orchard, "flooded_server_farm").supplies)
      .toBeGreaterThan(baseSupplyCost);

    const baseDuration = getRouteDurationMs(archived, "flooded_server_farm");
    const bridge = startRainlineCondition(archived, "bridge_crosswind");
    expect(getRouteDurationMs(bridge, "flooded_server_farm"))
      .toBeGreaterThan(baseDuration);

    const baseRouteData = getRouteGuaranteedRewardPreview(
      archived,
      "flooded_server_farm"
    ).routeData ?? 0;
    const ticket = startRainlineCondition(archived, "ticket_static");
    expect(
      getRouteGuaranteedRewardPreview(ticket, "flooded_server_farm").routeData
    ).toBeGreaterThan(baseRouteData);

    const observatory = startRainlineCondition(archived, "observatory_downpour");
    expect(getRouteDurationMs(observatory, "flooded_server_farm"))
      .toBeGreaterThan(baseDuration);
    expect(
      getRouteGuaranteedRewardPreview(observatory, "flooded_server_farm")
        .routeData
    ).toBeGreaterThan(baseRouteData);

    const finalReady = {
      ...archived,
      prestige: {
        ...archived.prestige,
        signalArchive: {
          ...archived.prestige.signalArchive,
          completedConditionIds: ["observatory_downpour" as RainlineConditionId]
        }
      }
    } satisfies GameState;
    assertRecordPurchasable(finalReady, "north_pump_causeway_roll");
    expect(
      purchaseSignalArchiveRecord(finalReady, "north_pump_causeway_roll")
        .prestige.signalArchive.purchasedRecordIds
    ).toContain("north_pump_causeway_roll");
  });

  it("keeps 0.11c companion discovery weights data-only and complete", () => {
    const keys = SLICE_0_11C_COMPANION_DISCOVERY_WEIGHTS.map(
      (entry) => `${entry.source.type}:${entry.source.id}`
    );

    for (const primerId of SLICE_0_11C_MEMORY_PRIMER_IDS) {
      expect(keys.filter((key) => key === `primer:${primerId}`)).toHaveLength(1);
    }
    for (const conditionId of SLICE_0_11C_RAINLINE_CONDITION_IDS) {
      expect(keys.filter((key) => key === `condition:${conditionId}`))
        .toHaveLength(1);
    }
    expect(SLICE_0_11C_COMPANION_DISCOVERY_WEIGHTS.every((entry) =>
      entry.weight > 1 && entry.weight <= 1.1
    )).toBe(true);
    expect(COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS).toHaveLength(
      SLICE_0_11B_COMPANION_DISCOVERY_WEIGHTS.length +
        SLICE_0_11C_COMPANION_DISCOVERY_WEIGHTS.length
    );
  });
});

describe("Slice 0.11c Miri lines, visual reactions, and balance report", () => {
  it("ships exactly fifty tagged 0.11c Miri lines and reacts to new state", () => {
    expect(SLICE_0_11C_PRIMARY_DIALOGUE).toHaveLength(25);
    expect(SLICE_0_11C_PANEL_DIALOGUE).toHaveLength(25);
    expect(
      [...SLICE_0_11C_PRIMARY_DIALOGUE, ...SLICE_0_11C_PANEL_DIALOGUE].every(
        (line) => line.id.startsWith("slice-0-11c-")
      )
    ).toBe(true);

    const routeCleared = withRouteClear(
      createInitialGameState(),
      "sump_orchard_walkway"
    );
    expect(getMiriDialogue(routeCleared)).toContain("Sump Orchard");
    expect(getMiriPanelLines(routeCleared).join(" ")).toContain(
      "Sump Orchard Walkway logged"
    );
    expect(getMiriPanelLines(routeCleared).join(" ")).toContain(
      "text-only orchard stake marker"
    );
    expect(getMiriDialogue(withPurchasedPrimer("rain_tick_index"))).toContain(
      "Rain-Tick Index"
    );
  });

  it("derives text-only markers, pins, glyphs, and condition cues for 0.11c", () => {
    const before = getVillageVisualState(createInitialGameState());
    const state = {
      ...createInitialGameState(),
      discoveries: [
        ...createInitialGameState().discoveries,
        ...SLICE_0_11C_ROUTE_IDS
      ],
      villageProjects: {
        completedProjectIds: [...SLICE_0_11C_PROJECT_IDS]
      },
      prestige: {
        ...createInitialGameState().prestige,
        memoryPrimer: {
          purchasedUpgradeIds: [...SLICE_0_11C_MEMORY_PRIMER_IDS]
        },
        watershed: {
          ...createInitialGameState().prestige.watershed,
          sealLevels: {
            ...createInitialGameState().prestige.watershed.sealLevels,
            rain_tick_bell: 1,
            lantern_checklist_wick: 1,
            mudprint_stamp: 1
          }
        },
        signalArchive: {
          ...createInitialGameState().prestige.signalArchive,
          purchasedRecordIds: [...SLICE_0_11C_SIGNAL_ARCHIVE_RECORD_IDS],
          activeConditionId: "orchard_overflow" as RainlineConditionId,
          completedConditionIds: ["observatory_downpour" as RainlineConditionId]
        }
      }
    } satisfies GameState;
    const visual = getVillageVisualState(state);
    const transitions = getVillageVisualTransitionKeys(before, visual);

    expect(visual.activeAssetIds).toEqual(
      expect.arrayContaining([
        ROUTE_MARKER_ASSETS[getRouteVisualKey("sump_orchard_walkway")],
        ROUTE_MARKER_ASSETS[getRouteVisualKey("north_pump_causeway")],
        ...PROJECT_ASSETS[getProjectVisualKey("stake-sump-orchard-walkway")],
        ...PROJECT_ASSETS[getProjectVisualKey("seal-north-pump-causeway")],
        PRIMER_GLYPH_ASSETS.primer09,
        PRIMER_GLYPH_ASSETS.primer11,
        SEAL_CARVING_ASSETS.seal07,
        SEAL_CARVING_ASSETS.seal09,
        ARCHIVE_RECORD_ASSETS.archive20,
        ARCHIVE_RECORD_ASSETS.archive24,
        CONDITION_ACTIVE_ASSETS.condition09,
        CONDITION_COMPLETED_ASSETS.condition12
      ])
    );
    expect(transitions).toEqual(
      expect.arrayContaining([
        "route:route12",
        "route:route16",
        "project:sumpOrchardStakes",
        "project:northPumpCauseway",
        "primer:primer09",
        "primer:primer11",
        "seal:seal07",
        "seal:seal09",
        "archive:archive20",
        "archive:archive24",
        "condition:condition09",
        "condition:condition12"
      ])
    );
  });

  it("reports hash deltas for all 0.11c visual-content bind points", { timeout: 120_000 }, () => {
    const result = runBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 5 * 60 * 1000
    });
    const expectedIds = new Set<string>([
      ...SLICE_0_11C_ROUTE_IDS,
      ...SLICE_0_11C_PROJECT_IDS,
      ...SLICE_0_11C_MEMORY_PRIMER_IDS,
      ...SLICE_0_11C_WATERSHED_SEAL_IDS
    ]);
    const deltas = result.villageVisualState.contentHashDeltas.filter((delta) =>
      expectedIds.has(delta.contentId)
    );

    expect(deltas).toHaveLength(expectedIds.size);
    expect(deltas.every((delta) => delta.changed)).toBe(true);
    expect(result.dropModifierCeiling.theoreticalCeiling).toBe(49);
    expect(result.dropModifierCeiling.passes).toBe(true);
  });
});

function makeMajorExpeditionReady(state: GameState): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      routeData: 180
    },
    prestige: {
      ...state.prestige,
      currentRunRouteCompletions: {
        ...state.prestige.currentRunRouteCompletions,
        old_arcology_door: 6
      }
    }
  };
}

function makeArchiveReadyState(): GameState {
  const start = createInitialGameState();
  const lifetimeRouteCompletions = {
    ...createEmptyRouteCompletions(),
    civic_pumpworks_gallery: 1,
    ...Object.fromEntries(SLICE_0_11C_ROUTE_IDS.map((routeId) => [routeId, 1]))
  };
  return {
    ...start,
    discoveries: [...start.discoveries, ...SLICE_0_11C_ROUTE_IDS],
    resources: {
      ...start.resources,
      routeMemory: 80,
      routeData: 500,
      blueprints: 50,
      supplies: 100
    },
    prestige: {
      ...start.prestige,
      runs: 2,
      lifetimeRouteCompletions,
      signalArchive: {
        ...start.prestige.signalArchive,
        purchasedRecordIds: ["pumpworks_pressure_map"]
      }
    }
  };
}

function purchase0_11cArchiveChain(state: GameState): GameState {
  return SLICE_0_11C_SIGNAL_ARCHIVE_RECORD_IDS.slice(0, 4).reduce(
    (next, recordId) => {
      assertRecordPurchasable(next, recordId);
      return purchaseSignalArchiveRecord(next, recordId);
    },
    state
  );
}

function assertRecordPurchasable(
  state: GameState,
  recordId: SignalArchiveRecordId
) {
  const status = getSignalArchiveRecordStatus(state).find(
    (record) => record.id === recordId
  );
  expect(status?.lockReason).toBeNull();
  expect(canPurchaseSignalArchiveRecord(state, recordId)).toBe(true);
}

function withWatershedMarks(state: GameState, marks: number): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      watershed: {
        ...state.prestige.watershed,
        marks,
        lifetimeMarks: marks
      }
    }
  };
}

function withRouteClear(state: GameState, routeId: RouteId): GameState {
  return {
    ...state,
    discoveries: [...new Set([...state.discoveries, routeId])],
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

function withPurchasedPrimer(
  upgradeId: (typeof SLICE_0_11C_MEMORY_PRIMER_IDS)[number]
): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    prestige: {
      ...start.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: [upgradeId]
      }
    }
  };
}
