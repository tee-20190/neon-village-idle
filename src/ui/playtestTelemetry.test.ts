import { describe, expect, it, vi } from "vitest";
import {
  advanceGame,
  completeWatershed,
  convertBiomassToParts,
  createInitialGameState,
  getExpeditionSignalStatus,
  signalCrew,
  startExpedition
} from "../sim/core";
import { WATERSHED_CONFIG } from "../sim/balance";
import type {
  CompanionInstance,
  DropInstance,
  GameState
} from "../sim/types";
import {
  PlaytestTelemetryRecorder,
  type PlaytestTelemetryEvent,
  recordPlaytestCompanionDisplay,
  recordPlaytestCompanionRemoval,
  recordPlaytestDropEquip,
  recordPlaytestMajorExpeditionAttempt,
  recordPlaytestManualConversion,
  recordPlaytestOwnerMarker,
  recordPlaytestPanelOpen,
  recordPlaytestRouteSignal,
  recordPlaytestStateTransition,
  recordPlaytestWatershedAttempt,
  recordPlaytestZoneEntered
} from "./playtestTelemetry";

describe("playtest telemetry", () => {
  it("formats panel events into a deterministic local JSON export", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "test-session",
      now: () => 1234
    });
    const game = createInitialGameState(0);

    recordPlaytestPanelOpen("expedition_gate", "test", game, recorder);

    const exported = exportEvents(recorder, game);

    expect(exported.schemaVersion).toBe(1);
    expect(exported.sessionId).toBe("test-session");
    expect(exported.eventCount).toBe(1);
    expect(exported.events[0]).toMatchObject({
      id: "test-session-1",
      timestampMs: 1234,
      type: "panel_open",
      panelId: "expedition_gate",
      source: "test",
      gameElapsedMs: 0
    });
    expect(exported.context).toMatchObject({
      activePanel: "expedition_gate",
      selectedRoute: "market_alley_ruins",
      reducedMotion: false
    });
  });

  it("records route start and finish with preview, actual duration, and supplies", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "route-session",
      now: () => 2000
    });
    const ready = withResources(createInitialGameState(0), { supplies: 1 });
    const started = startExpedition(ready, "market_alley_ruins");
    const finished = advanceGame(started, started.expedition.durationMs);

    recordPlaytestStateTransition(ready, started, recorder);
    recordPlaytestStateTransition(started, finished, recorder);

    const exported = exportEvents(recorder, finished);

    expect(exported.events).toHaveLength(2);
    expect(exported.events[0]).toMatchObject({
      type: "route_started",
      routeId: "market_alley_ruins",
      previewDurationMs: 15_000,
      actualDurationMs: 15_000,
      suppliesSpent: 1
    });
    expect(exported.events[1]).toMatchObject({
      type: "route_finished",
      routeId: "market_alley_ruins",
      gameStartedAtMs: 0,
      gameFinishedAtMs: 15_000,
      previewDurationMs: 15_000,
      actualDurationMs: 15_000,
      suppliesSpent: 1
    });
    const finishEvent = exported.events[1];
    expect(finishEvent.type).toBe("route_finished");
    if (finishEvent.type === "route_finished") {
      expect(finishEvent.suppliesRefunded).toBeGreaterThanOrEqual(0);
    }
    expect(exported.firstTenSummary).toMatchObject({
      firstStarterRouteId: "market_alley_ruins",
      firstStarterRouteStartedAt: 0,
      firstStarterRouteFinishedAt: 15_000,
      starterRoutesStarted: 1,
      starterRoutesFinished: 1
    });
  });

  it("records successful Signal Crew route clicks in first-ten telemetry", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "signal-session",
      now: () => 2500
    });
    const firstRun = startExpedition(
      withResources(createInitialGameState(0), { supplies: 2 }),
      "market_alley_ruins"
    );
    const returned = advanceGame(firstRun, firstRun.expedition.durationMs);
    const repeatRun = startExpedition(
      withResources(returned, { supplies: 1 }),
      "market_alley_ruins"
    );
    const ready = advanceGame(
      repeatRun,
      getExpeditionSignalStatus(repeatRun).cooldownMs
    );
    const signaled = signalCrew(ready);

    recordPlaytestRouteSignal(ready, signaled, recorder);

    const exported = exportEvents(recorder, signaled);

    expect(exported.events).toHaveLength(1);
    expect(exported.events[0]).toMatchObject({
      type: "route_signaled",
      routeId: "market_alley_ruins",
      gameElapsedMs: ready.totalElapsedMs,
      applied: true,
      blockReason: null,
      checksThisRoute: 1,
      bonusMs: 4_800,
      bonusMsApplied: 4_800,
      remainingMsBefore: ready.expedition.remainingMs,
      remainingMsAfter: signaled.expedition.remainingMs
    });
    expect(exported.firstTenSummary).toMatchObject({
      routeSignalAttempts: 1,
      routeSignalsApplied: 1,
      routeSignalBonusMs: 4_800
    });
  });

  it("records drop and companion equip replacements with before/after effective power", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "equip-session",
      now: () => 3000
    });
    const dropBefore = withDrops([
      makeDrop(1, "drop.silt_glass", 2),
      makeDrop(2, "drop.amber_loupe", 4)
    ], { lens: 1, kit: null, charm: null });
    const dropAfter = {
      ...dropBefore,
      drops: {
        ...dropBefore.drops,
        equipped: { ...dropBefore.drops.equipped, lens: 2 }
      }
    };
    const companionBefore = withCompanions(dropAfter, [
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote")
    ], [1, null, null]);
    const companionAfter = {
      ...companionBefore,
      companions: {
        ...companionBefore.companions,
        displayed: [2, null, null] as GameState["companions"]["displayed"]
      }
    };

    recordPlaytestDropEquip(dropBefore, dropAfter, 2, recorder);
    recordPlaytestCompanionDisplay(companionBefore, companionAfter, 2, 0, recorder);

    const exported = exportEvents(recorder, companionAfter);

    expect(exported.events.map((event) => event.type)).toEqual([
      "drop_unequipped",
      "drop_equipped",
      "companion_unequipped",
      "companion_equipped"
    ]);
    expect(exported.events[1]).toMatchObject({
      type: "drop_equipped",
      slot: "lens",
      instanceId: 2,
      replacedInstanceId: 1,
      beforeEffective: { routeYieldPercent: 0.2 },
      afterEffective: { routeYieldPercent: 0.4 }
    });
    const companionEquipEvent = exported.events[3];
    expect(companionEquipEvent).toMatchObject({
      type: "companion_equipped",
      slotIndex: 0,
      instanceId: 2,
      replacedInstanceId: 1
    });
    expect(companionEquipEvent.type).toBe("companion_equipped");
    if (companionEquipEvent.type === "companion_equipped") {
      expect(companionEquipEvent.afterEffective.routeDurationReductionPercent)
        .toBeGreaterThan(0);
    }
  });

  it("rotates session identity on clear before the next tester", () => {
    const storage = createMemoryStorage();
    let nextSessionId = "tester-two";
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "tester-one",
      createSessionId: () => nextSessionId,
      storage,
      now: () => 4000
    });
    const game = createInitialGameState(0);

    recordPlaytestPanelOpen("miri", "test", game, recorder);
    recorder.clear();
    recordPlaytestPanelOpen("miri", "test", game, recorder);

    const exported = exportEvents(recorder, game);

    expect(exported.sessionId).toBe("tester-two");
    expect(exported.events).toHaveLength(1);
    expect(exported.events[0]).toMatchObject({
      id: "tester-two-1",
      type: "panel_open"
    });

    nextSessionId = "tester-three";
    recorder.clear();
    recordPlaytestPanelOpen("miri", "test", game, recorder);

    expect(exportEvents(recorder, game).events[0]).toMatchObject({
      id: "tester-three-1"
    });
  });

  it("loads existing local events from storage for export continuity", () => {
    const storage = createMemoryStorage();
    const game = createInitialGameState(0);
    const firstRecorder = new PlaytestTelemetryRecorder({
      sessionId: "stored-session",
      storage,
      now: () => 5000
    });
    recordPlaytestPanelOpen("workshop", "test", game, firstRecorder);

    const resumedRecorder = new PlaytestTelemetryRecorder({
      sessionId: "stored-session",
      storage,
      loadExisting: true,
      now: () => 6000
    });
    recordPlaytestZoneEntered(
      "commons-plaza",
      "solder-nook-interior",
      game,
      resumedRecorder
    );

    expect(exportEvents(resumedRecorder, game).events).toMatchObject([
      {
        id: "stored-session-1",
        type: "panel_open",
        panelId: "workshop"
      },
      {
        id: "stored-session-2",
        type: "zone_entered",
        previousZoneId: "commons-plaza",
        zoneId: "solder-nook-interior"
      }
    ]);
  });

  it("caps local telemetry and reports dropped events in exports", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "capped-session",
      now: () => 6500
    });
    const game = createInitialGameState(0);

    for (let index = 0; index < 2_005; index += 1) {
      recordPlaytestPanelOpen("workshop", "stress", game, recorder);
    }

    const exported = exportEvents(recorder, game);

    expect(exported.eventCount).toBe(2_000);
    expect(exported.__telemetryDropped).toBe(true);
    expect(exported.telemetryDroppedEventCount).toBe(5);
    expect(exported.events[0]).toMatchObject({
      id: "capped-session-6",
      type: "panel_open"
    });
  });

  it("warns instead of interrupting play when local persistence fails", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {}
    };
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "quota-session",
      storage,
      now: () => 6750
    });

    recordPlaytestPanelOpen(
      "workshop",
      "quota-test",
      createInitialGameState(0),
      recorder
    );

    expect(exportEvents(recorder, createInitialGameState(0)).events)
      .toHaveLength(1);
    expect(warn).toHaveBeenCalledTimes(1);

    warn.mockRestore();
  });

  it("records manual conversion delivered units instead of misnamed batches", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "conversion-session",
      now: () => 7000
    });
    const before = withResources(createInitialGameState(0), { biomass: 30 });
    const after = convertBiomassToParts(before, 3);

    recordPlaytestManualConversion(
      before,
      after,
      "biomass_to_parts",
      3,
      recorder
    );

    expect(exportEvents(recorder, after).events[0]).toMatchObject({
      type: "manual_conversion",
      gameElapsedMs: before.totalElapsedMs,
      requestedBatches: 3,
      deliveredUnits: after.resources.parts - before.resources.parts
    });
    expect(exportEvents(recorder, after).events[0]).not.toHaveProperty(
      "actualBatches"
    );
  });

  it("summarizes the first ten minute Convert and affect probe", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "first-ten-session",
      now: () => 7500
    });
    const before = withResources(createInitialGameState(120_000), {
      biomass: 300
    });
    const afterFirst = convertBiomassToParts(before, 1);
    const afterSecond = convertBiomassToParts(afterFirst, 1);
    const flooded = {
      ...afterSecond,
      totalElapsedMs: 420_000,
      expedition: {
        ...afterSecond.expedition,
        active: true,
        routeId: "flooded_server_farm" as const
      }
    };

    recordPlaytestManualConversion(
      before,
      afterFirst,
      "biomass_to_parts",
      1,
      recorder
    );
    recordPlaytestManualConversion(
      afterFirst,
      afterSecond,
      "biomass_to_parts",
      1,
      recorder
    );
    recordPlaytestOwnerMarker("waiting_feeling", flooded, recorder);
    recordPlaytestOwnerMarker("flooded_punishment", flooded, recorder);

    const exported = exportEvents(recorder, flooded);

    expect(exported.firstTenSummary).toMatchObject({
      biomassToPartsClicks: 2,
      elapsedLabel: "7:00",
      remainingLabel: "3:00",
      firstWaitingAtLabel: "7:00",
      floodedAffect: "punishment",
      floodedAffectLabel: "Wall at 7:00"
    });
  });

  it("records companion clears as unequip events", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "clear-companion-session",
      now: () => 8000
    });
    const before = withCompanions(createInitialGameState(0), [
      makeCompanion(1, "companion.rowan_sprout")
    ], [1, null, null]);
    const after = {
      ...before,
      companions: {
        ...before.companions,
        displayed: [null, null, null] as GameState["companions"]["displayed"]
      }
    };

    recordPlaytestCompanionRemoval(before, after, 0, recorder);

    expect(exportEvents(recorder, after).events[0]).toMatchObject({
      type: "companion_unequipped",
      slotIndex: 0,
      instanceId: 1,
      reason: "cleared"
    });
  });

  it("skips stale unequip telemetry instead of emitting unknown definitions", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "stale-equip-session",
      now: () => 8500
    });
    const staleDropBefore = withDrops([makeDrop(2, "drop.amber_loupe", 4)], {
      lens: 99,
      kit: null,
      charm: null
    });
    const staleDropAfter = {
      ...staleDropBefore,
      drops: {
        ...staleDropBefore.drops,
        equipped: { ...staleDropBefore.drops.equipped, lens: 2 }
      }
    };
    const staleCompanionBefore = withCompanions(
      staleDropAfter,
      [makeCompanion(2, "companion.dock_mote")],
      [99, null, null]
    );
    const staleCompanionAfter = {
      ...staleCompanionBefore,
      companions: {
        ...staleCompanionBefore.companions,
        displayed: [2, null, null] as GameState["companions"]["displayed"]
      }
    };

    recordPlaytestDropEquip(staleDropBefore, staleDropAfter, 2, recorder);
    recordPlaytestCompanionDisplay(
      staleCompanionBefore,
      staleCompanionAfter,
      2,
      0,
      recorder
    );
    recordPlaytestCompanionRemoval(
      {
        ...staleCompanionAfter,
        companions: {
          ...staleCompanionAfter.companions,
          displayed: [100, null, null] as GameState["companions"]["displayed"]
        }
      },
      {
        ...staleCompanionAfter,
        companions: {
          ...staleCompanionAfter.companions,
          displayed: [null, null, null] as GameState["companions"]["displayed"]
        }
      },
      0,
      recorder
    );

    const exported = exportEvents(recorder, staleCompanionAfter);

    expect(exported.events.map((event) => event.type)).toEqual([
      "drop_equipped",
      "companion_equipped"
    ]);
    expect(JSON.stringify(exported.events)).not.toContain("unknown");
    expect(warn).toHaveBeenCalledTimes(3);

    warn.mockRestore();
  });

  it("records major expedition and watershed attempt outcomes", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "attempt-session",
      now: () => 9000
    });
    const beforeMajor = createInitialGameState(0);
    const afterMajor = withMajorExpeditions(beforeMajor, 1);
    const readyForWatershed = withMajorExpeditions(
      beforeMajor,
      WATERSHED_CONFIG.requiredMajorExpeditions
    );
    const afterWatershed = completeWatershed(readyForWatershed);

    recordPlaytestMajorExpeditionAttempt(beforeMajor, afterMajor, recorder);
    recordPlaytestWatershedAttempt(
      readyForWatershed,
      afterWatershed,
      recorder
    );

    expect(exportEvents(recorder, afterWatershed).events).toMatchObject([
      {
        type: "major_expedition_attempt",
        success: true,
        beforeGenerationMajorExpeditions: 0,
        afterGenerationMajorExpeditions: 1
      },
      {
        type: "watershed_attempt",
        success: true,
        beforeLifetimeMarks: 0,
        afterLifetimeMarks: 1,
        firstWatershed: true
      }
    ]);
  });

  it("records first Watershed approach, ready, and completed signals", () => {
    const recorder = new PlaytestTelemetryRecorder({
      sessionId: "watershed-session",
      now: () => 10_000
    });
    const base = createInitialGameState(0);
    const beforeReveal = withMajorExpeditions(
      base,
      WATERSHED_CONFIG.revealMajorExpeditions - 1
    );
    const revealed = withMajorExpeditions(
      base,
      WATERSHED_CONFIG.revealMajorExpeditions
    );
    const beforeReady = withMajorExpeditions(
      base,
      WATERSHED_CONFIG.requiredMajorExpeditions - 1
    );
    const ready = withMajorExpeditions(
      base,
      WATERSHED_CONFIG.requiredMajorExpeditions
    );
    const completed = completeWatershed(ready);

    recordPlaytestStateTransition(beforeReveal, revealed, recorder);
    recordPlaytestStateTransition(beforeReady, ready, recorder);
    recordPlaytestStateTransition(ready, completed, recorder);

    expect(exportEvents(recorder, completed).events).toMatchObject([
      {
        type: "first_watershed_signal",
        signal: "approach",
        majorExpeditionsThisGeneration: WATERSHED_CONFIG.revealMajorExpeditions
      },
      {
        type: "first_watershed_signal",
        signal: "ready",
        majorExpeditionsThisGeneration:
          WATERSHED_CONFIG.requiredMajorExpeditions
      },
      {
        type: "first_watershed_signal",
        signal: "completed",
        lifetimeMarks: 1
      }
    ]);
  });
});

function exportEvents(
  recorder: PlaytestTelemetryRecorder,
  game: GameState
): {
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly eventCount: number;
  readonly context: Record<string, unknown>;
  readonly firstTenSummary: Record<string, unknown>;
  readonly __telemetryDropped: boolean;
  readonly telemetryDroppedEventCount: number;
  readonly events: PlaytestTelemetryEvent[];
} {
  return JSON.parse(
    recorder.exportJson({
      game,
      activePanel: "expedition_gate",
      selectedRoute: "market_alley_ruins",
      reducedMotion: false
    })
  ) as {
    readonly schemaVersion: number;
    readonly sessionId: string;
    readonly eventCount: number;
    readonly context: Record<string, unknown>;
    readonly firstTenSummary: Record<string, unknown>;
    readonly __telemetryDropped: boolean;
    readonly telemetryDroppedEventCount: number;
    readonly events: PlaytestTelemetryEvent[];
  };
}

function withResources(
  state: GameState,
  resources: Partial<GameState["resources"]>
): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      ...resources
    }
  };
}

function withMajorExpeditions(
  state: GameState,
  majorExpeditionsThisGeneration: number
): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      runs: Math.max(state.prestige.runs, majorExpeditionsThisGeneration),
      watershed: {
        ...state.prestige.watershed,
        majorExpeditionsThisGeneration
      }
    }
  };
}

function createMemoryStorage(): {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
} {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    }
  };
}

function withDrops(
  drops: DropInstance[],
  equipped: GameState["drops"]["equipped"]
): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    drops: {
      ...state.drops,
      unlocked: true,
      inventory: drops,
      discoveredDefs: Array.from(new Set(drops.map((drop) => drop.defId))),
      equipped,
      nextInstanceId: drops.length + 1
    }
  };
}

function withCompanions(
  state: GameState,
  companions: CompanionInstance[],
  displayed: GameState["companions"]["displayed"]
): GameState {
  return {
    ...state,
    companions: {
      ...state.companions,
      unlocked: true,
      inventory: companions,
      discoveredDefs: companions.map((companion) => companion.defId),
      displayed,
      nextInstanceId: companions.length + 1
    }
  };
}

function makeDrop(
  instanceId: number,
  defId: DropInstance["defId"],
  value: number
): DropInstance {
  return {
    instanceId,
    defId,
    rolledRarity: "common",
    rolledModifierValue: value,
    refinementLevel: 0,
    acquiredAt: instanceId * 100,
    acquiredRoute: "market_alley_ruins"
  };
}

function makeCompanion(
  instanceId: number,
  defId: CompanionInstance["defId"]
): CompanionInstance {
  return {
    instanceId,
    defId,
    bondXp: 0,
    bondLevel: 0,
    discoveredAt: instanceId * 100,
    discoveredFromRoute: "market_alley_ruins",
    lastBondedAt: null
  };
}
