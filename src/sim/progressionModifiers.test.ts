import { describe, expect, it } from "vitest";
import { createInitialGameState, startExpedition } from "./core";
import {
  finishExpedition,
  getRouteCost,
  getRouteChanceRewardPreview,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getRouteLockReason,
  OPENING_MARKET_ALLEY_DURATION_MS
} from "./expeditions";
import {
  getEffectiveProgressionModifiers,
  MAX_EFFECTIVE_CONDITION_PENALTY_RELIEF_PERCENT,
  MAX_EFFECTIVE_ROUTE_DURATION_REDUCTION_PERCENT,
  MAX_EFFECTIVE_ROUTE_YIELD_PERCENT,
  MAX_EFFECTIVE_SUPPLY_REFUND_CHANCE_PERCENT,
  MAX_SUPPLY_REFUND_AMOUNT,
  rollSupplyRefundAmount,
  CONDITION_TOLERANCE_POINT_TO_RELIEF_PERCENT,
  ROUTE_DURATION_POINT_TO_PERCENT,
  SUPPLY_REFUND_POINT_TO_CHANCE_PERCENT,
  ROUTE_YIELD_POINT_TO_PERCENT,
  formatEffectiveModifierLabel
} from "./progressionModifiers";
import { getAllCompanionDefinitions } from "../content/companionDefinitions";
import {
  getAllDropDefinitions,
  getAllSetDefinitions
} from "../content/dropDefinitions";
import { getDropPresentationCopy } from "./dropPresentation";
import { getCompanionPresentationCopy } from "./companionPresentation";
import type {
  CompanionInstance,
  DropInstance,
  DropSlot,
  GameState,
  ModifierChannel,
  RainlineConditionId,
  ResourceId,
  RouteId
} from "./types";

describe("effective progression modifiers", () => {
  it("formats player-facing labels as felt effective power", () => {
    expect(formatEffectiveModifierLabel("route_yield", 2)).toBe(
      "+0.2% route yield"
    );
    expect(formatEffectiveModifierLabel("route_duration", 3)).toBe(
      "-0.015% route time"
    );
    expect(formatEffectiveModifierLabel("condition_tolerance", 5)).toBe(
      "2.5% condition relief"
    );
    expect(formatEffectiveModifierLabel("supply_refund_chance", 4)).toBe(
      "+2% supply refund chance"
    );
    expect(formatEffectiveModifierLabel("major_expedition_prep", 4)).toContain(
      "reserved, no active effect"
    );
  });

  it("keeps route previews and duration unchanged without active collection power", () => {
    const state = withResources(createInitialGameState(), { supplies: 10 });

    expect(getEffectiveProgressionModifiers(state)).toMatchObject({
      routeYieldMultiplier: 1,
      routeDurationMultiplier: 1,
      routeYieldPercent: 0,
      routeDurationReductionPercent: 0,
      conditionPenaltyReliefPercent: 0,
      supplyRefundChancePercent: 0
    });
    expect(getRouteCost(state, "market_alley_ruins").supplies).toBe(1);
    expect(getRouteGuaranteedRewardPreview(state, "market_alley_ruins").scrap)
      .toBe(8);
    expect(getRouteDurationMs(state, "market_alley_ruins")).toBe(
      OPENING_MARKET_ALLEY_DURATION_MS
    );

    const started = startExpedition(state, "market_alley_ruins");
    const returned = finishExpedition(
      started,
      "market_alley_ruins",
      started.expedition.seed
    );

    expect(started.resources.supplies).toBe(9);
    expect(returned.resources.supplies).toBe(9);
    expect(getRouteDurationMs(returned, "market_alley_ruins")).toBe(60_000);
  });

  it("applies equipped drop route yield to previewed and completed rewards", () => {
    const base = withResources(createInitialGameState(), { supplies: 10 });
    const powered = withEquippedDrops(base, [
      makeDrop(1, "drop.silt_glass", 8)
    ], {
      lens: 1
    });

    const basePreview = getRouteGuaranteedRewardPreview(
      base,
      "market_alley_ruins"
    ).scrap ?? 0;
    const poweredPreview = getRouteGuaranteedRewardPreview(
      powered,
      "market_alley_ruins"
    ).scrap ?? 0;
    const poweredChance = getRouteChanceRewardPreview(
      powered,
      "market_alley_ruins"
    )[0];
    const completed = finishExpedition(powered, "market_alley_ruins", 123);

    const modifiers = getEffectiveProgressionModifiers(powered);

    expect(modifiers.routeYieldPercent).toBe(8 * ROUTE_YIELD_POINT_TO_PERCENT);
    expect(poweredPreview).toBeCloseTo(
      basePreview * modifiers.routeYieldMultiplier,
      5
    );
    expect(poweredChance.amount).toBeCloseTo(
      4 * modifiers.routeYieldMultiplier,
      5
    );
    expect(completed.resources.scrap - 20).toBeCloseTo(poweredPreview, 5);
  });

  it("does not let collection route yield inflate route data pacing", () => {
    const base = withResources(createInitialGameState(), { supplies: 10 });
    const powered = withEquippedDrops(base, [
      makeDrop(1, "drop.silt_glass", 8)
    ], {
      lens: 1
    });

    expect(getEffectiveProgressionModifiers(powered).routeYieldPercent)
      .toBeGreaterThan(0);
    expect(getRouteGuaranteedRewardPreview(powered, "flooded_server_farm").routeData)
      .toBe(getRouteGuaranteedRewardPreview(base, "flooded_server_farm").routeData);
  });

  it("applies equipped drop route duration to previewed and started timers", () => {
    const base = withResources(createInitialGameState(), { supplies: 10 });
    const powered = withEquippedDrops(base, [
      makeDrop(1, "drop.drain_hook", 8)
    ], {
      kit: 1
    });

    const duration = getRouteDurationMs(powered, "market_alley_ruins");
    const running = startExpedition(powered, "market_alley_ruins");

    const modifiers = getEffectiveProgressionModifiers(powered);

    expect(
      modifiers.routeDurationReductionPercent
    ).toBe(8 * ROUTE_DURATION_POINT_TO_PERCENT);
    expect(duration).toBe(
      Math.ceil(
        OPENING_MARKET_ALLEY_DURATION_MS * modifiers.routeDurationMultiplier
      )
    );
    expect(running.expedition.durationMs).toBe(duration);
    expect(running.expedition.remainingMs).toBe(duration);
  });

  it("uses condition tolerance to reduce harmful condition duration penalties", () => {
    const base = withActiveCondition(createInitialGameState(), "flood_season");
    const powered = withConditionToleranceDrops(base);
    const modifiers = getEffectiveProgressionModifiers(powered);
    const expectedConditionMultiplier =
      1 + 0.25 * (1 - modifiers.conditionPenaltyReliefPercent / 100);

    expect(modifiers.conditionPenaltyReliefPercent).toBe(
      20 * CONDITION_TOLERANCE_POINT_TO_RELIEF_PERCENT
    );
    expect(modifiers.conditionPenaltyReliefPercent).toBeLessThanOrEqual(
      MAX_EFFECTIVE_CONDITION_PENALTY_RELIEF_PERCENT
    );
    expect(getRouteDurationMs(powered, "market_alley_ruins")).toBe(
      Math.ceil(OPENING_MARKET_ALLEY_DURATION_MS * expectedConditionMultiplier)
    );
    expect(getRouteDurationMs(powered, "market_alley_ruins")).toBeLessThan(
      getRouteDurationMs(base, "market_alley_ruins")
    );
    expect(getRouteDurationMs(powered, "market_alley_ruins")).toBeGreaterThan(
      OPENING_MARKET_ALLEY_DURATION_MS
    );
  });

  it("uses condition tolerance to reduce harmful condition supply penalties", () => {
    const base = withActiveCondition(createInitialGameState(), "thin_supplies");
    const powered = withConditionToleranceDrops(base);
    const modifiers = getEffectiveProgressionModifiers(powered);
    const expectedConditionMultiplier =
      1 + 0.5 * (1 - modifiers.conditionPenaltyReliefPercent / 100);

    expect(getRouteCost(base, "north_pump_causeway").supplies).toBe(36);
    expect(getRouteCost(powered, "north_pump_causeway").supplies).toBe(
      Math.ceil(24 * expectedConditionMultiplier)
    );
    expect(getRouteCost(powered, "north_pump_causeway").supplies).toBeLessThan(
      getRouteCost(base, "north_pump_causeway").supplies ?? 0
    );
    expect(getRouteCost(powered, "north_pump_causeway").supplies).toBeGreaterThan(
      24
    );
  });

  it("does not let condition tolerance alter beneficial condition reward multipliers", () => {
    const base = withActiveCondition(createInitialGameState(), "flood_season");
    const powered = withConditionToleranceDrops(base);

    expect(
      getRouteGuaranteedRewardPreview(powered, "flooded_server_farm").routeData
    ).toBe(
      getRouteGuaranteedRewardPreview(base, "flooded_server_farm").routeData
    );
  });

  it("does not let condition tolerance bypass hard condition locks", () => {
    const state = withConditionToleranceDrops(
      withActiveCondition(createInitialGameState(), "switchyard_blackout")
    );

    expect(getRouteLockReason(state, "old_arcology_door")).toContain(
      "Neon Drain Switchyard"
    );
  });

  it("refunds supplies deterministically on route return from the expedition seed", () => {
    const ready = withSupplyRefundPower(
      withResources(createInitialGameState(), { supplies: 1 })
    );
    const started = startExpedition(ready, "market_alley_ruins");
    const seed = findRefundingSeed(started, "market_alley_ruins");

    const first = finishExpedition(started, "market_alley_ruins", seed);
    const second = finishExpedition(started, "market_alley_ruins", seed);

    expect(started.expedition.cost.supplies).toBe(1);
    expect(started.resources.supplies).toBe(0);
    expect(first.resources.supplies).toBe(1);
    expect(second.resources.supplies).toBe(first.resources.supplies);
    expect(second.notifications).toEqual(first.notifications);
  });

  it("caps supply refunds to supplies spent and the per-route refund ceiling", () => {
    const ready = withSupplyRefundPower(
      withResources(createInitialGameState(), { supplies: 1 })
    );
    const started = startExpedition(ready, "market_alley_ruins");
    const seed = findRefundingSeed(started, "market_alley_ruins");
    const modifiers = getEffectiveProgressionModifiers(started);
    const returned = finishExpedition(started, "market_alley_ruins", seed);
    const refund = returned.resources.supplies - started.resources.supplies;

    expect(modifiers.supplyRefundChancePercent).toBe(
      23 * SUPPLY_REFUND_POINT_TO_CHANCE_PERCENT
    );
    expect(modifiers.supplyRefundChancePercent).toBeLessThanOrEqual(
      MAX_EFFECTIVE_SUPPLY_REFUND_CHANCE_PERCENT
    );
    expect(refund).toBeGreaterThan(0);
    expect(refund).toBeLessThanOrEqual(started.expedition.cost.supplies ?? 0);
    expect(refund).toBeLessThanOrEqual(MAX_SUPPLY_REFUND_AMOUNT);
    expect(
      rollSupplyRefundAmount(
        modifiers,
        0,
        seed,
        "market_alley_ruins"
      )
    ).toBe(0);
    expect(
      rollSupplyRefundAmount(
        modifiers,
        99,
        seed,
        "market_alley_ruins"
      )
    ).toBeLessThanOrEqual(MAX_SUPPLY_REFUND_AMOUNT);
  });

  it("applies displayed companion passives to route rewards and duration", () => {
    const base = withResources(createInitialGameState(), { supplies: 10 });
    const withYieldCompanion = withDisplayedCompanions(base, [
      makeCompanion(1, "companion.rowan_sprout")
    ]);
    const withDurationCompanion = withDisplayedCompanions(base, [
      makeCompanion(1, "companion.dock_mote")
    ]);

    const yieldModifiers = getEffectiveProgressionModifiers(withYieldCompanion);
    const durationModifiers = getEffectiveProgressionModifiers(
      withDurationCompanion
    );

    expect(yieldModifiers.routeYieldPercent).toBe(
      3 * ROUTE_YIELD_POINT_TO_PERCENT
    );
    expect(
      getRouteGuaranteedRewardPreview(withYieldCompanion, "market_alley_ruins")
        .scrap
    ).toBeCloseTo(8 * yieldModifiers.routeYieldMultiplier, 5);

    expect(durationModifiers.routeDurationReductionPercent).toBe(
      3 * ROUTE_DURATION_POINT_TO_PERCENT
    );
    expect(getRouteDurationMs(withDurationCompanion, "market_alley_ruins"))
      .toBe(
        Math.ceil(
          OPENING_MARKET_ALLEY_DURATION_MS *
            durationModifiers.routeDurationMultiplier
        )
      );
  });

  it("combines drop, set, displayed companion, and codex bonuses within effective caps", () => {
    const stateWithDrops = withEquippedDrops(
      withResources(createInitialGameState(), { supplies: 10 }),
      [
        makeDrop(1, "drop.silt_glass", 99),
        makeDrop(2, "drop.silt_glass", 99),
        makeDrop(3, "drop.silt_glass", 99)
      ],
      {
        lens: 1,
        kit: 2,
        charm: 3
      }
    );
    const state = withDisplayedCompanions(
      {
        ...stateWithDrops,
        companions: {
          ...stateWithDrops.companions,
          discoveredDefs: getAllCompanionDefinitions().map(
            (definition) => definition.id
          )
        }
      },
      [makeCompanion(1, "companion.rowan_sprout")]
    );

    const modifiers = getEffectiveProgressionModifiers(state);

    expect(modifiers.byChannel.route_yield).toBeGreaterThan(20);
    expect(modifiers.routeYieldPercent).toBeLessThanOrEqual(
      MAX_EFFECTIVE_ROUTE_YIELD_PERCENT
    );
    expect(modifiers.routeDurationReductionPercent).toBeLessThanOrEqual(
      MAX_EFFECTIVE_ROUTE_DURATION_REDUCTION_PERCENT
    );
    expect(modifiers.routeYieldMultiplier).toBeLessThanOrEqual(1.04);
    expect(modifiers.routeDurationMultiplier).toBeGreaterThanOrEqual(0.96);
  });

  it("does not expose reserved modifier channels as active player-facing labels", () => {
    const reservedChannels = new Set<ModifierChannel>([
      "rare_evidence_chance",
      "major_expedition_prep"
    ]);
    const dropLabels = getAllDropDefinitions().map((definition, index) => {
      expect(reservedChannels.has(definition.modifierChannel)).toBe(false);
      return getDropPresentationCopy(makeDrop(index + 1, definition.id, 2))
        ?.modifierLabel;
    });
    const setChannels = getAllSetDefinitions().map((definition) => {
      expect(reservedChannels.has(definition.bonusChannel)).toBe(false);
      return definition.bonusChannel;
    });
    const companionLabels = getAllCompanionDefinitions().map(
      (definition, index) => {
        expect(reservedChannels.has(definition.passiveChannel)).toBe(false);
        return getCompanionPresentationCopy(
          makeCompanion(index + 1, definition.id),
          0
        )?.revealDetail;
      }
    );
    const playerFacingLabels = [
      ...dropLabels,
      ...setChannels,
      ...companionLabels
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    expect(playerFacingLabels).not.toContain("rare evidence");
    expect(playerFacingLabels).not.toContain("departure prep");
    expect(playerFacingLabels).not.toContain("major expedition prep");
  });
});

function withResources(
  state: GameState,
  resources: Partial<Record<ResourceId, number>>
): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      ...resources
    }
  };
}

function withEquippedDrops(
  state: GameState,
  drops: DropInstance[],
  equipped: Partial<Record<DropSlot, number>>
): GameState {
  return {
    ...state,
    drops: {
      ...state.drops,
      inventory: drops,
      equipped: {
        ...state.drops.equipped,
        ...equipped
      },
      discoveredDefs: Array.from(new Set(drops.map((drop) => drop.defId))),
      unlocked: true,
      nextInstanceId: drops.length + 1
    }
  };
}

function withDisplayedCompanions(
  state: GameState,
  companions: CompanionInstance[]
): GameState {
  return {
    ...state,
    companions: {
      ...state.companions,
      unlocked: true,
      inventory: companions,
      discoveredDefs: companions.map((companion) => companion.defId),
      displayed: [
        companions[0]?.instanceId ?? null,
        companions[1]?.instanceId ?? null,
        companions[2]?.instanceId ?? null
      ],
      nextInstanceId: companions.length + 1,
      discovery: {
        routeReturnsSinceDiscovery: 0,
        unlockGuaranteeFired: true
      }
    }
  };
}

function withActiveCondition(
  state: GameState,
  activeConditionId: RainlineConditionId
): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      signalArchive: {
        ...state.prestige.signalArchive,
        activeConditionId
      }
    }
  };
}

function withConditionToleranceDrops(state: GameState): GameState {
  return withEquippedDrops(
    state,
    [
      makeDrop(1, "drop.fern_tube", 8),
      makeDrop(2, "drop.oil_cloth", 8),
      makeDrop(3, "drop.pebble_knot", 8)
    ],
    {
      lens: 1,
      kit: 2,
      charm: 3
    }
  );
}

function withSupplyRefundPower(state: GameState): GameState {
  return withDisplayedCompanions(
    withEquippedDrops(
      state,
      [
        makeDrop(1, "drop.match_tin", 8),
        makeDrop(2, "drop.pipe_strap", 8)
      ],
      {
        kit: 2,
        charm: 1
      }
    ),
    [
      makeCompanion(1, "companion.cinder_wisp"),
      makeCompanion(2, "companion.brass_button"),
      makeCompanion(3, "companion.ticket_spark")
    ]
  );
}

function findRefundingSeed(state: GameState, routeId: RouteId): number {
  const modifiers = getEffectiveProgressionModifiers(state);
  const suppliesSpent = state.expedition.cost.supplies ?? 0;

  for (let seed = 1; seed <= 10_000; seed += 1) {
    if (rollSupplyRefundAmount(modifiers, suppliesSpent, seed, routeId) > 0) {
      return seed;
    }
  }

  throw new Error("Expected to find a deterministic supply-refund seed.");
}

function makeDrop(
  instanceId: number,
  defId: string,
  rolledModifierValue: number
): DropInstance {
  return {
    instanceId,
    defId,
    rolledRarity: "rare",
    rolledModifierValue,
    refinementLevel: 0,
    acquiredAt: 1_000,
    acquiredRoute: "market_alley_ruins"
  };
}

function makeCompanion(
  instanceId: number,
  defId: string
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
