import { describe, expect, it } from "vitest";
import {
  canCompleteMajorExpedition,
  createEmptyRouteCompletions,
  createInitialGameState,
  advanceGame,
  getAutomationMaxSupplyTarget,
  getPrestigePreview,
  getRainlineConditionStatus,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getRouteCost,
  getRouteLockReason,
  getSignalArchiveRecordStatus,
  purchaseSignalArchiveRecord,
  startExpedition,
  startRainlineCondition,
  completeMajorExpedition
} from "./core";
import { PRESTIGE_REQUIREMENTS, ROUTES } from "./balance";
import type { GameState, RouteId } from "./types";

describe("Signal Archive and Rainline Conditions", () => {
  it("unlocks after the first Major Expedition and spends existing currencies", () => {
    const postFirst = completeMajorExpedition(firstMajorExpeditionReady());
    const records = getSignalArchiveRecordStatus(postFirst);
    const rainlineMarkers = records.find(
      (record) => record.id === "rainline_markers"
    );

    expect(postFirst.prestige.runs).toBe(1);
    expect(rainlineMarkers).toMatchObject({
      canPurchase: true,
      purchased: false
    });

    const filed = purchaseSignalArchiveRecord(postFirst, "rainline_markers");

    expect(filed.resources.routeMemory).toBe(
      postFirst.resources.routeMemory - 2
    );
    expect(filed.prestige.signalArchive.purchasedRecordIds).toEqual([
      "rainline_markers"
    ]);
    const laterReadyWithoutMarkers = {
      ...postFirst,
      resources: {
        ...postFirst.resources,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      }
    };
    const laterReadyWithMarkers = {
      ...filed,
      resources: {
        ...filed.resources,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      }
    };
    expect(getPrestigePreview(laterReadyWithMarkers).routeMemoryGained).toBe(
      getPrestigePreview(laterReadyWithoutMarkers).routeMemoryGained + 2
    );
  });

  it("uses route intel, blueprints, route data, and repeated clears to open records", () => {
    const withMarkers = archiveReadyState(["rainline_markers"]);
    expect(
      getSignalArchiveRecordStatus(withMarkers).find(
        (record) => record.id === "dry_map_index"
      )?.canPurchase
    ).toBe(true);

    const withDryMap = purchaseSignalArchiveRecord(
      withMarkers,
      "dry_map_index"
    );
    expect(withDryMap.resources.blueprints).toBe(withMarkers.resources.blueprints - 2);
    expect(withDryMap.resources.routeData).toBe(withMarkers.resources.routeData - 12);

    const withGateTiming = purchaseSignalArchiveRecord(
      {
        ...withDryMap,
        resources: { ...withDryMap.resources, routeData: 30, routeMemory: 10 }
      },
      "gate_timing_notes"
    );
    expect(getAutomationMaxSupplyTarget(withGateTiming)).toBe(30);

    const switchyardLocked = getSignalArchiveRecordStatus(withGateTiming).find(
      (record) => record.id === "switchyard_records"
    );
    expect(switchyardLocked?.lockReason).toContain(
      "lifetime Neon Drain Switchyard"
    );

    const withRepeatedSwitchyardClears = {
      ...withGateTiming,
      resources: { ...withGateTiming.resources, routeMemory: 10, blueprints: 8 },
      prestige: {
        ...withGateTiming.prestige,
        lifetimeRouteCompletions: {
          ...withGateTiming.prestige.lifetimeRouteCompletions,
          neon_drain_switchyard: 3
        }
      }
    };

    const withSwitchyardRecords = purchaseSignalArchiveRecord(
      withRepeatedSwitchyardClears,
      "switchyard_records"
    );
    expect(withSwitchyardRecords.prestige.signalArchive.purchasedRecordIds).toContain(
      "switchyard_records"
    );
    expect(
      getRainlineConditionStatus(withSwitchyardRecords).find(
        (condition) => condition.id === "switchyard_blackout"
      )?.unlocked
    ).toBe(true);
  });

  it("runs Switchyard Blackout as a deterministic optional constraint", () => {
    const conditioned = startRainlineCondition(
      archiveReadyState([
        "rainline_markers",
        "dry_map_index",
        "gate_timing_notes",
        "switchyard_records"
      ]),
      "switchyard_blackout"
    );

    expect(conditioned.prestige.signalArchive.activeConditionId).toBe(
      "switchyard_blackout"
    );
    expect(getRouteLockReason(conditioned, "old_arcology_door")).toContain(
      "Neon Drain Switchyard"
    );
    expect(canCompleteMajorExpedition(conditioned)).toBe(false);

    const afterThreeSwitchyards = {
      ...conditioned,
      resources: {
        ...conditioned.resources,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      },
      prestige: {
        ...conditioned.prestige,
        currentRunRouteCompletions: {
          ...conditioned.prestige.currentRunRouteCompletions,
          neon_drain_switchyard: 3
        }
      }
    };

    expect(getRouteLockReason(afterThreeSwitchyards, "old_arcology_door")).toBe(
      null
    );
    expect(canCompleteMajorExpedition(afterThreeSwitchyards)).toBe(true);

    const beforeReward = getPrestigePreview(afterThreeSwitchyards).routeMemoryGained;
    const returned = completeMajorExpedition(afterThreeSwitchyards);

    expect(returned.resources.routeMemory).toBeGreaterThan(beforeReward);
    expect(returned.prestige.signalArchive.activeConditionId).toBe(null);
    expect(returned.prestige.signalArchive.completedConditionIds).toContain(
      "switchyard_blackout"
    );
  });

  it("runs Thin Supplies by increasing route costs and paying a condition reward", () => {
    const conditioned = startRainlineCondition(
      archiveReadyState([
        "rainline_markers",
        "dry_map_index",
        "gate_timing_notes",
        "switchyard_records"
      ]),
      "thin_supplies"
    );
    const baseSupplies = ROUTES.market_alley_ruins.cost.supplies ?? 0;
    const conditionedSupplies =
      getRouteCost(conditioned, "market_alley_ruins").supplies ?? 0;

    expect(conditioned.prestige.signalArchive.activeConditionId).toBe(
      "thin_supplies"
    );
    expect(conditionedSupplies).toBe(Math.ceil(baseSupplies * 1.5));
    expect(
      startExpedition(
        {
          ...conditioned,
          resources: {
            ...conditioned.resources,
            supplies: baseSupplies
          }
        },
        "market_alley_ruins"
      ).expedition.active
    ).toBe(false);

    const dispatched = startExpedition(
      {
        ...conditioned,
        resources: {
          ...conditioned.resources,
          supplies: conditionedSupplies
        }
      },
      "market_alley_ruins"
    );
    expect(dispatched.expedition.active).toBe(true);
    expect(dispatched.expedition.cost.supplies).toBe(conditionedSupplies);
    expect(dispatched.resources.supplies).toBe(0);

    const readyToReturn = {
      ...conditioned,
      resources: {
        ...conditioned.resources,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      }
    };
    const beforeReward = getPrestigePreview(readyToReturn).routeMemoryGained;
    const returned = completeMajorExpedition(readyToReturn);

    expect(returned.resources.routeMemory).toBeGreaterThan(beforeReward);
    expect(returned.prestige.signalArchive.activeConditionId).toBe(null);
    expect(returned.prestige.signalArchive.completedConditionIds).toContain(
      "thin_supplies"
    );
  });

  it("runs Flood Season by slowing routes and increasing route-data rewards", () => {
    const base = archiveReadyState([
      "rainline_markers",
      "dry_map_index",
      "gate_timing_notes",
      "switchyard_records"
    ]);
    const conditioned = startRainlineCondition(base, "flood_season");
    const routeId = "canal_relay_rooftops";
    const basePreview = getRouteGuaranteedRewardPreview(base, routeId);
    const conditionedPreview = getRouteGuaranteedRewardPreview(
      conditioned,
      routeId
    );

    expect(getRouteDurationMs(conditioned, routeId)).toBeGreaterThan(
      getRouteDurationMs(base, routeId)
    );
    expect(conditionedPreview.scrap).toBeCloseTo(basePreview.scrap ?? 0);
    expect(conditionedPreview.routeData).toBeCloseTo(
      (basePreview.routeData ?? 0) * 1.25
    );

    const supplied = {
      ...conditioned,
      resources: {
        ...conditioned.resources,
        supplies: getRouteCost(conditioned, routeId).supplies ?? 0
      }
    };
    const dispatched = startExpedition(supplied, routeId);
    const returnedRoute = advanceGame(
      dispatched,
      dispatched.expedition.durationMs
    );

    expect(
      returnedRoute.resources.routeData - supplied.resources.routeData
    ).toBeCloseTo(conditionedPreview.routeData ?? 0);

    const readyToReturn = {
      ...conditioned,
      resources: {
        ...conditioned.resources,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      }
    };
    const beforeReward = getPrestigePreview(readyToReturn).routeMemoryGained;
    const returned = completeMajorExpedition(readyToReturn);

    expect(returned.resources.routeMemory).toBeGreaterThan(beforeReward);
    expect(returned.prestige.signalArchive.activeConditionId).toBe(null);
    expect(returned.prestige.signalArchive.completedConditionIds).toContain(
      "flood_season"
    );
  });

  it("runs No Beacon Run by suppressing the Lantern Gate beacon speed bonus", () => {
    const base = archiveReadyState([
      "rainline_markers",
      "dry_map_index",
      "gate_timing_notes",
      "switchyard_records"
    ]);
    const withBeacon = {
      ...base,
      villageProjects: {
        completedProjectIds: ["rig-lantern-gate-beacon" as const]
      }
    };
    const conditioned = startRainlineCondition(withBeacon, "no_beacon_run");
    const routeId = "market_alley_ruins";

    expect(getRouteDurationMs(withBeacon, routeId)).toBeLessThan(
      getRouteDurationMs(base, routeId)
    );
    expect(getRouteDurationMs(conditioned, routeId)).toBe(
      getRouteDurationMs(base, routeId)
    );

    const readyToReturn = {
      ...conditioned,
      resources: {
        ...conditioned.resources,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      }
    };
    const beforeReward = getPrestigePreview(readyToReturn).routeMemoryGained;
    const returned = completeMajorExpedition(readyToReturn);

    expect(returned.resources.routeMemory).toBeGreaterThan(beforeReward);
    expect(returned.prestige.signalArchive.activeConditionId).toBe(null);
    expect(returned.prestige.signalArchive.completedConditionIds).toContain(
      "no_beacon_run"
    );
  });

  it("opens condition-backed records with persistent mechanical effects", () => {
    const completedConditionIds = [
      "switchyard_blackout",
      "thin_supplies",
      "flood_season",
      "no_beacon_run"
    ] as const;
    const mastered = {
      ...archiveReadyState([
        "rainline_markers",
        "dry_map_index",
        "gate_timing_notes",
        "switchyard_records"
      ]),
      resources: {
        ...archiveReadyState(["rainline_markers"]).resources,
        routeMemory: 30,
        routeData: 260,
        blueprints: 20
      },
      prestige: {
        ...archiveReadyState(["rainline_markers"]).prestige,
        signalArchive: {
          purchasedRecordIds: [
            "rainline_markers",
            "dry_map_index",
            "gate_timing_notes",
            "switchyard_records"
          ],
          activeConditionId: null,
          completedConditionIds: [...completedConditionIds]
        }
      }
    } satisfies GameState;
    const ledgerLocked = getSignalArchiveRecordStatus({
      ...mastered,
      prestige: {
        ...mastered.prestige,
        signalArchive: {
          ...mastered.prestige.signalArchive,
          completedConditionIds: []
        }
      }
    }).find((record) => record.id === "condition_ledger");

    expect(ledgerLocked?.lockReason).toContain("Master Switchyard Blackout");

    const beforeLedgerReady = {
      ...mastered,
      resources: {
        ...mastered.resources,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      }
    };
    const withLedger = purchaseSignalArchiveRecord(
      mastered,
      "condition_ledger"
    );
    const afterLedgerReady = {
      ...withLedger,
      resources: {
        ...withLedger.resources,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      }
    };

    expect(getPrestigePreview(afterLedgerReady).routeMemoryGained).toBe(
      getPrestigePreview(beforeLedgerReady).routeMemoryGained +
        completedConditionIds.length
    );

    const withRation = purchaseSignalArchiveRecord(
      withLedger,
      "ration_schedule"
    );
    expect(getAutomationMaxSupplyTarget(withRation)).toBe(40);

    const routeDataBefore = getRouteGuaranteedRewardPreview(
      withLedger,
      "neon_drain_switchyard"
    ).routeData;
    const withFloodplain = purchaseSignalArchiveRecord(
      withLedger,
      "floodplain_notches"
    );
    expect(
      getRouteGuaranteedRewardPreview(withFloodplain, "neon_drain_switchyard")
        .routeData
    ).toBeGreaterThan(routeDataBefore ?? 0);

    const withBackupBeacon = purchaseSignalArchiveRecord(
      withLedger,
      "backup_beacon_protocol"
    );
    expect(getRouteDurationMs(withBackupBeacon, "market_alley_ruins")).toBeLessThan(
      getRouteDurationMs(withLedger, "market_alley_ruins")
    );
  });
});

function firstMajorExpeditionReady(): GameState {
  const start = createInitialGameState();
  return {
    ...start,
    resources: {
      ...start.resources,
      routeData: 80,
      blueprints: 8
    },
    prestige: {
      ...start.prestige,
      currentRunBlueprints: 8,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 2,
        flooded_server_farm: 2,
        canal_relay_rooftops: 1,
        neon_drain_switchyard: 1,
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      },
      lifetimeRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 2,
        flooded_server_farm: 2,
        canal_relay_rooftops: 1,
        neon_drain_switchyard: 1,
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    }
  };
}

function archiveReadyState(
  recordIds: GameState["prestige"]["signalArchive"]["purchasedRecordIds"]
): GameState {
  const start = completeMajorExpedition(firstMajorExpeditionReady());
  return {
    ...start,
    resources: {
      ...start.resources,
      routeData: 80,
      blueprints: 8,
      routeMemory: 10
    },
    discoveries: [
      "market_alley_ruins",
      "flooded_server_farm",
      "canal_relay_rooftops",
      "neon_drain_switchyard"
    ] as RouteId[],
    prestige: {
      ...start.prestige,
      signalArchive: {
        ...start.prestige.signalArchive,
        purchasedRecordIds: recordIds
      },
      lifetimeRouteCompletions: {
        ...start.prestige.lifetimeRouteCompletions,
        market_alley_ruins: 3,
        flooded_server_farm: 3,
        canal_relay_rooftops: 2,
        neon_drain_switchyard: 1,
        old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
      }
    }
  };
}
