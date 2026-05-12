import { describe, expect, it } from "vitest";
import {
  advanceGame,
  createInitialGameState,
  startExpedition
} from "../sim/core";
import type {
  CompanionInstance,
  DropInstance,
  GameState
} from "../sim/types";
import {
  PlaytestTelemetryRecorder,
  type PlaytestTelemetryEvent,
  recordPlaytestCompanionDisplay,
  recordPlaytestDropEquip,
  recordPlaytestPanelOpen,
  recordPlaytestStateTransition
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
      previewDurationMs: 110_000,
      actualDurationMs: 110_000,
      suppliesSpent: 1
    });
    expect(exported.events[1]).toMatchObject({
      type: "route_finished",
      routeId: "market_alley_ruins",
      gameStartedAtMs: 0,
      gameFinishedAtMs: 110_000,
      previewDurationMs: 110_000,
      actualDurationMs: 110_000,
      suppliesSpent: 1
    });
    const finishEvent = exported.events[1];
    expect(finishEvent.type).toBe("route_finished");
    if (finishEvent.type === "route_finished") {
      expect(finishEvent.suppliesRefunded).toBeGreaterThanOrEqual(0);
    }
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
});

function exportEvents(
  recorder: PlaytestTelemetryRecorder,
  game: GameState
): {
  readonly schemaVersion: number;
  readonly sessionId: string;
  readonly eventCount: number;
  readonly context: Record<string, unknown>;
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
