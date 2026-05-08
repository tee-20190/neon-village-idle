import { describe, expect, it } from "vitest";
import {
  MEMORY_PRIMER_EFFECTS,
  MEMORY_PRIMER_ORDER,
  RAINLINE_CONDITION_ORDER,
  SIGNAL_ARCHIVE_ORDER,
  SLICE_0_11B_COMPANION_DISCOVERY_WEIGHTS,
  SLICE_0_11B_MEMORY_PRIMER_IDS,
  SLICE_0_11B_RAINLINE_CONDITION_IDS,
  SLICE_0_11B_SIGNAL_ARCHIVE_RECORD_IDS,
  SLICE_0_11B_WATERSHED_SEAL_IDS,
  WATERSHED_SEAL_ORDER
} from "./balance";
import {
  canPurchaseSignalArchiveRecord,
  canStartRainlineCondition,
  createInitialGameState,
  getArchiveMarginCodesRouteMemoryBonus,
  getDockhandReturnDrillSpeedBonus,
  getMiriDialogue,
  getRainlineConditionStatus,
  getRainlinePostcardRoutineRouteDataMultiplier,
  getRates,
  getRouteCost,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getSignalArchiveRecordStatus,
  getSkylightSeedCacheBiomassMultiplier,
  getSolderLabelHabitPartsFloor,
  getWatershedSealStatuses,
  purchaseMemoryPrimerUpgrade,
  purchaseSignalArchiveRecord,
  purchaseWatershedSeal,
  startRainlineCondition
} from "./core";
import { calculateRouteMemoryReward } from "./majorExpedition";
import {
  SLICE_0_11B_PANEL_DIALOGUE,
  SLICE_0_11B_PRIMARY_DIALOGUE
} from "../content/npcDialogue";
import {
  getVillageVisualState,
  getVillageVisualTransitionKeys
} from "../village/visualState";
import type {
  GameState,
  RainlineConditionId,
  RouteMemoryUpgradeId,
  SignalArchiveRecordId
} from "./types";

describe("Slice 0.11b primer and seal density", () => {
  it("extends Memory Primers with bounded deterministic effects", () => {
    expect(MEMORY_PRIMER_ORDER.slice(3, 8)).toEqual([
      ...SLICE_0_11B_MEMORY_PRIMER_IDS
    ]);

    const postFirst = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        routeMemory: 12,
        routeData: 100
      },
      prestige: {
        ...createInitialGameState().prestige,
        runs: 1
      }
    };
    const before = getRates(postFirst);
    const withSeed = purchaseMemoryPrimerUpgrade(
      postFirst,
      "skylight_seed_cache"
    );
    const withDock = purchaseMemoryPrimerUpgrade(withSeed, "dockhand_return_drill");
    const withSolder = purchaseMemoryPrimerUpgrade(withDock, "solder_label_habit");
    const withArchive = purchaseMemoryPrimerUpgrade(
      withSolder,
      "archive_margin_codes"
    );
    const withPostcard = purchaseMemoryPrimerUpgrade(
      withArchive,
      "rainline_postcard_routine"
    );

    expect(withPostcard.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([
      ...SLICE_0_11B_MEMORY_PRIMER_IDS
    ]);
    expect(getSkylightSeedCacheBiomassMultiplier(withSeed)).toBeCloseTo(
      MEMORY_PRIMER_EFFECTS.skylightSeedCacheBiomassMultiplier
    );
    const withSeedAtSameMemory = {
      ...withSeed,
      resources: {
        ...withSeed.resources,
        routeMemory: postFirst.resources.routeMemory
      }
    };
    expect(getRates(withSeedAtSameMemory).biomassPerSecond).toBeGreaterThan(
      before.biomassPerSecond
    );
    expect(getDockhandReturnDrillSpeedBonus(withDock)).toBeCloseTo(
      MEMORY_PRIMER_EFFECTS.dockhandReturnDrillSpeedBonus
    );
    expect(getRouteDurationMs(withDock, "market_alley_ruins")).toBeLessThan(
      getRouteDurationMs(withSeed, "market_alley_ruins")
    );
    expect(getSolderLabelHabitPartsFloor(withSolder)).toBe(
      MEMORY_PRIMER_EFFECTS.solderLabelHabitParts
    );
    expect(withSolder.resources.parts).toBe(
      MEMORY_PRIMER_EFFECTS.solderLabelHabitParts
    );
    expect(getArchiveMarginCodesRouteMemoryBonus(withArchive)).toBe(1);
    expect(
      calculateRouteMemoryReward(makeMajorExpeditionReady(withArchive))
    ).toBe(
      calculateRouteMemoryReward(makeMajorExpeditionReady(withSolder)) + 1
    );
    expect(getRainlinePostcardRoutineRouteDataMultiplier(withPostcard)).toBeCloseTo(
      MEMORY_PRIMER_EFFECTS.rainlinePostcardRoutineRouteDataMultiplier
    );
    const withArchiveAtSameMemory = {
      ...withArchive,
      resources: {
        ...withArchive.resources,
        routeMemory: withPostcard.resources.routeMemory
      }
    };
    expect(
      getRouteGuaranteedRewardPreview(withPostcard, "flooded_server_farm")
        .routeData ?? 0
    ).toBeGreaterThan(
      getRouteGuaranteedRewardPreview(
        withArchiveAtSameMemory,
        "flooded_server_farm"
      )
        .routeData ?? 0
    );
  });

  it("extends Watershed Seals and scales paired new primers", () => {
    expect(WATERSHED_SEAL_ORDER.slice(3, 6)).toEqual([
      ...SLICE_0_11B_WATERSHED_SEAL_IDS
    ]);

    const reset = {
      ...createInitialGameState(),
      resources: {
        ...createInitialGameState().resources,
        routeMemory: 12
      },
      prestige: {
        ...createInitialGameState().prestige,
        runs: 2,
        watershed: {
          ...createInitialGameState().prestige.watershed,
          marks: 6,
          lifetimeMarks: 6
        }
      }
    };
    const withSeed = purchaseMemoryPrimerUpgrade(reset, "skylight_seed_cache");
    const noSealMultiplier = getSkylightSeedCacheBiomassMultiplier(withSeed);
    const withSeedSeal = purchaseWatershedSeal(withSeed, "seed_cache_vellum");
    const withDockSeal = purchaseWatershedSeal(
      purchaseMemoryPrimerUpgrade(withSeedSeal, "dockhand_return_drill"),
      "dock_return_knot"
    );
    const withArchiveSeal = purchaseWatershedSeal(
      purchaseMemoryPrimerUpgrade(withDockSeal, "archive_margin_codes"),
      "archive_margin_stamp"
    );

    expect(
      getWatershedSealStatuses(withArchiveSeal)
        .filter((seal) =>
          SLICE_0_11B_WATERSHED_SEAL_IDS.some((sealId) => sealId === seal.id)
        )
        .map((seal) => seal.purchased)
    ).toEqual([true, true, true]);
    expect(getSkylightSeedCacheBiomassMultiplier(withSeedSeal)).toBeGreaterThan(
      noSealMultiplier
    );
    expect(getDockhandReturnDrillSpeedBonus(withDockSeal)).toBeGreaterThan(
      getDockhandReturnDrillSpeedBonus(withSeedSeal)
    );
    expect(
      getArchiveMarginCodesRouteMemoryBonus(withArchiveSeal)
    ).toBeGreaterThanOrEqual(1);
  });

  it("adds primer and seal archive records plus two bounded conditions", () => {
    expect(SIGNAL_ARCHIVE_ORDER.slice(14, 19)).toEqual([
      ...SLICE_0_11B_SIGNAL_ARCHIVE_RECORD_IDS
    ]);
    expect(RAINLINE_CONDITION_ORDER.slice(6, 8)).toEqual([
      ...SLICE_0_11B_RAINLINE_CONDITION_IDS
    ]);

    const archived = purchase0_11bArchiveChain(makeArchiveReadyState());
    for (const recordId of SLICE_0_11B_SIGNAL_ARCHIVE_RECORD_IDS) {
      expect(archived.prestige.signalArchive.purchasedRecordIds).toContain(
        recordId
      );
    }

    const conditionStatuses = getRainlineConditionStatus(archived).filter(
      (condition) =>
        SLICE_0_11B_RAINLINE_CONDITION_IDS.some(
          (conditionId) => conditionId === condition.id
        )
    );
    expect(conditionStatuses.map((condition) => condition.unlocked)).toEqual([
      true,
      true
    ]);
    expect(canStartRainlineCondition(archived, "primer_fog")).toBe(true);
    const primerFog = startRainlineCondition(archived, "primer_fog");
    expect(getRouteDurationMs(primerFog, "market_alley_ruins")).toBeGreaterThan(
      getRouteDurationMs(archived, "market_alley_ruins")
    );
    expect(
      getRouteGuaranteedRewardPreview(primerFog, "flooded_server_farm").routeData
    ).toBeGreaterThan(
      getRouteGuaranteedRewardPreview(archived, "flooded_server_farm")
        .routeData ?? 0
    );

    expect(canStartRainlineCondition(archived, "seal_weight")).toBe(true);
    const sealWeight = startRainlineCondition(archived, "seal_weight");
    expect(getRouteCost(sealWeight, "flooded_server_farm").supplies).toBeGreaterThan(
      getRouteCost(archived, "flooded_server_farm").supplies ?? 0
    );
  });

  it("keeps companion discovery weights data-only and complete for 0.11b", () => {
    const keys = SLICE_0_11B_COMPANION_DISCOVERY_WEIGHTS.map(
      (entry) => `${entry.source.type}:${entry.source.id}`
    );

    for (const primerId of SLICE_0_11B_MEMORY_PRIMER_IDS) {
      expect(keys.filter((key) => key === `primer:${primerId}`)).toHaveLength(1);
    }
    for (const conditionId of SLICE_0_11B_RAINLINE_CONDITION_IDS) {
      expect(keys.filter((key) => key === `condition:${conditionId}`)).toHaveLength(1);
    }
    expect(
      SLICE_0_11B_COMPANION_DISCOVERY_WEIGHTS.every(
        (entry) => entry.weight > 1 && entry.weight <= 1.1
      )
    ).toBe(true);
  });

  it("adds exactly fifty tagged Miri lines and reacts to paired seal state", () => {
    expect(SLICE_0_11B_PRIMARY_DIALOGUE).toHaveLength(25);
    expect(SLICE_0_11B_PANEL_DIALOGUE).toHaveLength(25);
    expect(
      [...SLICE_0_11B_PRIMARY_DIALOGUE, ...SLICE_0_11B_PANEL_DIALOGUE].every(
        (line) => line.id.startsWith("slice-0-11b-")
      )
    ).toBe(true);

    const primerOnly: GameState = {
      ...createInitialGameState(),
      prestige: {
        ...createInitialGameState().prestige,
        memoryPrimer: {
          purchasedUpgradeIds: [
            "skylight_seed_cache" as RouteMemoryUpgradeId
          ]
        }
      }
    };
    const withPairedSeal: GameState = {
      ...primerOnly,
      prestige: {
        ...primerOnly.prestige,
        watershed: {
          ...primerOnly.prestige.watershed,
          sealLevels: {
            ...primerOnly.prestige.watershed.sealLevels,
            seed_cache_vellum: 1
          }
        }
      }
    };

    expect(getMiriDialogue(primerOnly)).toContain("Skylight Seed Cache");
    expect(getMiriDialogue(withPairedSeal)).toContain("Seed cache plus vellum");
  });

  it("derives text-only visual markers and transitions for 0.11b content", () => {
    const before = getVillageVisualState(createInitialGameState());
    const state = {
      ...createInitialGameState(),
      prestige: {
        ...createInitialGameState().prestige,
        memoryPrimer: {
          purchasedUpgradeIds: [...SLICE_0_11B_MEMORY_PRIMER_IDS]
        },
        watershed: {
          ...createInitialGameState().prestige.watershed,
          sealLevels: {
            ...createInitialGameState().prestige.watershed.sealLevels,
            seed_cache_vellum: 1,
            dock_return_knot: 1,
            archive_margin_stamp: 1
          }
        },
        signalArchive: {
          ...createInitialGameState().prestige.signalArchive,
          purchasedRecordIds: [...SLICE_0_11B_SIGNAL_ARCHIVE_RECORD_IDS],
          activeConditionId: "primer_fog" as RainlineConditionId,
          completedConditionIds: ["seal_weight" as RainlineConditionId]
        }
      }
    };
    const visual = getVillageVisualState(state);
    const transitions = getVillageVisualTransitionKeys(before, visual);

    expect(visual.hash).not.toBe(before.hash);
    expect(visual.purchasedPrimerCount).toBe(5);
    expect(visual.purchasedSealCount).toBe(3);
    expect(visual.filedArchiveCount).toBe(5);
    expect(visual.activeConditionCount).toBe(1);
    expect(visual.completedConditionCount).toBe(1);
    expect(visual.activeAssetIds).toEqual(
      expect.arrayContaining([
        "building_overlay_memory_primer_glyph_04_seed_cache",
        "building_overlay_memory_primer_glyph_05_dock_drill",
        "building_overlay_memory_primer_glyph_06_solder_labels",
        "building_overlay_memory_primer_glyph_07_archive_margin",
        "building_overlay_memory_primer_glyph_08_postcard_routine",
        "gate_carving_seal_04_seed_cache",
        "gate_carving_seal_05_dock_knot",
        "gate_carving_seal_06_margin_stamp",
        "building_overlay_archive_pin_15",
        "building_overlay_archive_pin_19",
        "lighting_change_condition_active_07",
        "gate_carving_condition_complete_08"
      ])
    );
    expect(transitions).toEqual(
      expect.arrayContaining([
        "primer:primer04",
        "primer:primer08",
        "seal:seal04",
        "seal:seal06",
        "archive:archive15",
        "archive:archive19",
        "condition:condition07",
        "condition:condition08"
      ])
    );
  });
});

function makeMajorExpeditionReady(state: GameState): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      routeData: 180
    }
  };
}

function makeArchiveReadyState(): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    resources: {
      ...start.resources,
      routeMemory: 40,
      routeData: 300,
      blueprints: 20
    },
    prestige: {
      ...start.prestige,
      runs: 2,
      memoryPrimer: {
        purchasedUpgradeIds: [
          "remembered_rows",
          ...SLICE_0_11B_MEMORY_PRIMER_IDS
        ]
      },
      watershed: {
        ...start.prestige.watershed,
        marks: 4,
        lifetimeMarks: 4,
        sealLevels: {
          ...start.prestige.watershed.sealLevels,
          rows_under_glass: 1,
          archive_margin_stamp: 1
        }
      },
      signalArchive: {
        ...start.prestige.signalArchive,
        purchasedRecordIds: ["condition_ledger"]
      }
    }
  };
}

function purchase0_11bArchiveChain(state: GameState): GameState {
  return ([
    "primer_glyph_rubbing",
    "seal_carving_index",
    "glowhouse_seed_rainbook",
    "dockhand_return_notches",
    "archive_margin_stampbook"
  ] as const).reduce((next, recordId) => {
    assertRecordPurchasable(next, recordId);
    return purchaseSignalArchiveRecord(next, recordId);
  }, state);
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
