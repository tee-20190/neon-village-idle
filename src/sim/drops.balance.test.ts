import { describe, expect, it } from "vitest";
import { ROUTE_ORDER, ROUTES, SAVE_VERSION } from "./balance";
import { createInitialGameState } from "./core";
import { finishExpedition } from "./expeditions";
import { getActiveDropModifiers } from "./drops";
import { runBalanceSimulation } from "./balanceSimulation";
import { deserializeGame, serializeGame } from "./save";
import type { DropInstance, GameState, RouteId } from "./types";

const HOUR = 60 * 60 * 1000;
const THEORETICAL_AGGREGATE_CEILING = 49;

describe("drops balance and save fixtures", () => {
  it("keeps a 20-hour balance simulation inside drop and cap bounds", () => {
    const result = runBalanceSimulation({
      targets: [{ label: "20 hours", elapsedMs: 20 * HOUR }],
      prestigeSearchLimitMs: 20 * HOUR
    });
    const dropCount = result.finalState.drops.inventory.length;
    const modifiers = getActiveDropModifiers(result.finalState);

    // 20h has one guaranteed unlock drop plus the 15% per-return base chance.
    // The upper bound leaves room for future route strategy shifts without
    // accepting runaway every-return generation.
    expect(dropCount).toBeGreaterThanOrEqual(1);
    expect(dropCount).toBeLessThanOrEqual(250);
    expect(modifiers.aggregateMaxApplied).toBeLessThanOrEqual(
      THEORETICAL_AGGREGATE_CEILING
    );
  });

  it("keeps a 100-hour route-return harness corruption-free", () => {
    const report = runRouteReturnHarness(100 * HOUR);

    expect(report.inventoryMonotonic).toBe(true);
    expect(report.instanceIdsUnique).toBe(true);
    expect(report.equippedIdsResolve).toBe(true);
    expect(report.unlockGuaranteeFiredCount).toBe(1);
    expect(report.maxPity).toBeLessThanOrEqual(21);
    expect(report.maxAggregateApplied).toBeLessThanOrEqual(
      THEORETICAL_AGGREGATE_CEILING
    );
  });

  it("round-trips a golden v20 drops save with 12 inventory entries", () => {
    const savedAt = 5_000;
    const goldenPayload = {
      version: SAVE_VERSION,
      lastSavedAt: savedAt,
      state: buildGoldenDropsState(savedAt)
    };

    const loaded = deserializeGame(JSON.stringify(goldenPayload), savedAt);
    const serialized = JSON.parse(serializeGame(loaded, savedAt)) as typeof goldenPayload;

    expect(serialized).toEqual(goldenPayload);
    expect(getActiveDropModifiers(loaded).totalSetBonus).toBe(6);
  });
});

function runRouteReturnHarness(untilMs: number): {
  inventoryMonotonic: boolean;
  instanceIdsUnique: boolean;
  equippedIdsResolve: boolean;
  unlockGuaranteeFiredCount: number;
  maxPity: number;
  maxAggregateApplied: number;
} {
  let state = createInitialGameState(0);
  let elapsedMs = 0;
  let routeIndex = 0;
  let previousInventoryLength = 0;
  let inventoryMonotonic = true;
  let unlockGuaranteeFiredCount = 0;
  let maxPity = state.drops.pity.routeReturnsSinceRare;
  let maxAggregateApplied = getActiveDropModifiers(state).aggregateMaxApplied;

  while (elapsedMs < untilMs) {
    const routeId = ROUTE_ORDER[routeIndex % ROUTE_ORDER.length];
    const beforeGuarantee = state.drops.pity.unlockGuaranteeFired;
    state = finishExpedition(
      { ...state, totalElapsedMs: elapsedMs },
      routeId,
      routeIndex + 1
    );
    if (!beforeGuarantee && state.drops.pity.unlockGuaranteeFired) {
      unlockGuaranteeFiredCount += 1;
    }
    inventoryMonotonic &&= state.drops.inventory.length >= previousInventoryLength;
    previousInventoryLength = state.drops.inventory.length;
    maxPity = Math.max(maxPity, state.drops.pity.routeReturnsSinceRare);
    maxAggregateApplied = Math.max(
      maxAggregateApplied,
      getActiveDropModifiers(state).aggregateMaxApplied
    );
    elapsedMs += ROUTES[routeId].durationMs;
    routeIndex += 1;
  }

  const instanceIds = state.drops.inventory.map((drop) => drop.instanceId);
  const instanceIdSet = new Set(instanceIds);
  const equippedIds = Object.values(state.drops.equipped).filter(
    (instanceId): instanceId is number => instanceId !== null
  );

  return {
    inventoryMonotonic,
    instanceIdsUnique: instanceIds.length === instanceIdSet.size,
    equippedIdsResolve: equippedIds.every((instanceId) =>
      instanceIdSet.has(instanceId)
    ),
    unlockGuaranteeFiredCount,
    maxPity,
    maxAggregateApplied
  };
}

function buildGoldenDropsState(now: number): GameState {
  const state = createInitialGameState(now);
  const inventory = Array.from({ length: 12 }, (_, index) =>
    makeGoldenDrop(index + 1)
  );

  return {
    ...state,
    drops: {
      inventory,
      equipped: {
        lens: 1,
        kit: 2,
        charm: 3
      },
      pity: {
        routeReturnsSinceRare: 7,
        nextGuaranteedRareAt: 20,
        unlockGuaranteeFired: true
      },
      discoveredDefs: [
        "canal_memory_lens",
        "canal_spool_kit",
        "lantern_receipt_charm",
        "silt_glass_lens",
        "drain_hook_kit",
        "pebble_knot_charm"
      ],
      unlocked: true,
      nextInstanceId: 13
    }
  };
}

function makeGoldenDrop(instanceId: number): DropInstance {
  const roster: Array<{ defId: string; routeId: RouteId }> = [
    { defId: "canal_memory_lens", routeId: "canal_relay_rooftops" },
    { defId: "canal_spool_kit", routeId: "flooded_server_farm" },
    { defId: "lantern_receipt_charm", routeId: "signal_lantern_causeway" },
    { defId: "silt_glass_lens", routeId: "market_alley_ruins" },
    { defId: "drain_hook_kit", routeId: "neon_drain_switchyard" },
    { defId: "pebble_knot_charm", routeId: "market_alley_ruins" }
  ];
  const entry = roster[(instanceId - 1) % roster.length];

  return {
    instanceId,
    defId: entry.defId,
    rolledRarity: instanceId % 3 === 0 ? "rare" : "uncommon",
    rolledModifierValue: 2 + (instanceId % 5),
    refinementLevel: instanceId % 2,
    acquiredAt: instanceId * 100,
    acquiredRoute: entry.routeId
  };
}
