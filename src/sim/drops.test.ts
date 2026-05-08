import { describe, expect, it } from "vitest";
import { createInitialGameState } from "./core";
import {
  generateDropOnRouteReturn,
  getActiveDropModifiers,
  rollModifierValue,
  rollRarity
} from "./drops";
import type { DropInstance, GameState } from "./types";

describe("drop generation engine", () => {
  it("does nothing before drops are unlocked", () => {
    const state = createInitialGameState(1_000);
    const result = generateDropOnRouteReturn(state, "market_alley_ruins", 2);

    expect(result).toEqual({
      newDrop: null,
      updatedPity: state.drops.pity,
      updatedNextInstanceId: state.drops.nextInstanceId
    });
  });

  it("fires the post-unlock guarantee exactly once with a common or uncommon drop", () => {
    const state = unlockedState({
      pity: {
        routeReturnsSinceRare: 0,
        nextGuaranteedRareAt: 20,
        unlockGuaranteeFired: false
      }
    });

    const result = generateDropOnRouteReturn(state, "flooded_server_farm", 44);

    expect(result.newDrop?.rolledRarity).toMatch(/common|uncommon/);
    expect(result.updatedPity.unlockGuaranteeFired).toBe(true);
    expect(result.updatedNextInstanceId).toBe(state.drops.nextInstanceId + 1);

    const nextState = {
      ...state,
      drops: {
        ...state.drops,
        pity: result.updatedPity,
        nextInstanceId: result.updatedNextInstanceId
      }
    };
    const secondResult = generateDropOnRouteReturn(
      nextState,
      "flooded_server_farm",
      1
    );

    expect(secondResult.newDrop).toBeNull();
    expect(secondResult.updatedPity.unlockGuaranteeFired).toBe(true);
  });

  it("is deterministic and returns a stable golden hit for identical inputs", () => {
    const state = unlockedState({
      totalElapsedMs: 12_345,
      nextInstanceId: 7
    });
    const first = generateDropOnRouteReturn(state, "market_alley_ruins", 2);
    const second = generateDropOnRouteReturn(state, "market_alley_ruins", 2);

    expect(first).toEqual(second);
    expect(first).toEqual({
      newDrop: {
        instanceId: 7,
        defId: "silt_glass_lens",
        rolledRarity: "uncommon",
        rolledModifierValue: 2.17,
        refinementLevel: 0,
        acquiredAt: 12_345,
        acquiredRoute: "market_alley_ruins"
      },
      updatedPity: {
        routeReturnsSinceRare: 1,
        nextGuaranteedRareAt: 20,
        unlockGuaranteeFired: true
      },
      updatedNextInstanceId: 8
    });
  });

  it("does not mutate the input state while returning a miss diff", () => {
    const state = unlockedState();
    const before = JSON.parse(JSON.stringify(state)) as GameState;
    const result = generateDropOnRouteReturn(state, "market_alley_ruins", 1);

    expect(result.newDrop).toBeNull();
    expect(result.updatedPity.routeReturnsSinceRare).toBe(1);
    expect(result.updatedNextInstanceId).toBe(state.drops.nextInstanceId);
    expect(state).toEqual(before);
  });

  it("promotes the next hit to Rare when pity reaches the guarantee", () => {
    const state = unlockedState({
      pity: {
        routeReturnsSinceRare: 20,
        nextGuaranteedRareAt: 20,
        unlockGuaranteeFired: true
      }
    });
    const result = generateDropOnRouteReturn(state, "market_alley_ruins", 2);

    expect(result.newDrop?.rolledRarity).toBe("rare");
    expect(result.newDrop?.rolledModifierValue).toBe(4.11);
    expect(result.updatedPity.routeReturnsSinceRare).toBe(0);
  });

  it("roll helpers preserve the Rare+ pity guarantee and +8 item cap", () => {
    expect(
      rollRarity("common", {
        routeReturnsSinceRare: 20,
        nextGuaranteedRareAt: 20,
        unlockGuaranteeFired: true
      }, 1)
    ).toBe("rare");

    for (let seed = 1; seed <= 100; seed += 1) {
      expect(rollModifierValue("legendary", [6, 12], seed)).toBeLessThanOrEqual(
        8
      );
    }
  });

  it("derives direct and set modifiers from equipped drops without mutation", () => {
    const state = withEquippedDrops([
      makeDrop(1, "canal_memory_lens", 5),
      makeDrop(2, "canal_spool_kit", 6),
      makeDrop(3, "lantern_receipt_charm", 7)
    ]);
    const before = JSON.parse(JSON.stringify(state)) as GameState;

    expect(getActiveDropModifiers(state)).toEqual({
      byChannel: {
        route_yield: 0,
        route_duration: 0,
        condition_tolerance: 0,
        rare_evidence_chance: 5,
        major_expedition_prep: 6,
        supply_refund_chance: 7
      },
      setBonusByChannel: {
        route_yield: 6,
        route_duration: 0,
        condition_tolerance: 0,
        rare_evidence_chance: 0,
        major_expedition_prep: 0,
        supply_refund_chance: 0
      },
      totalSetBonus: 6,
      aggregateMaxApplied: 24
    });
    expect(state).toEqual(before);
  });

  it("clamps item, channel, set, and aggregate set modifiers", () => {
    const state = withEquippedDrops([
      makeDrop(1, "silt_glass_lens", 12),
      makeDrop(2, "silt_glass_lens", 12),
      makeDrop(3, "silt_glass_lens", 12)
    ]);
    const setState = withEquippedDrops([
      makeDrop(1, "canal_memory_lens", 8),
      makeDrop(2, "canal_spool_kit", 8),
      makeDrop(3, "canal_spool_kit", 8)
    ]);

    expect(getActiveDropModifiers(state).byChannel.route_yield).toBe(20);
    expect(getActiveDropModifiers(setState).setBonusByChannel.route_yield).toBe(
      6
    );
    expect(getActiveDropModifiers(setState).totalSetBonus).toBeLessThanOrEqual(
      12
    );
  });
});

function unlockedState(
  overrides: {
    pity?: GameState["drops"]["pity"];
    nextInstanceId?: number;
    totalElapsedMs?: number;
  } = {}
): GameState {
  const state = createInitialGameState(1_000);
  return {
    ...state,
    totalElapsedMs: overrides.totalElapsedMs ?? state.totalElapsedMs,
    drops: {
      ...state.drops,
      unlocked: true,
      nextInstanceId: overrides.nextInstanceId ?? state.drops.nextInstanceId,
      pity: overrides.pity ?? {
        ...state.drops.pity,
        unlockGuaranteeFired: true
      }
    }
  };
}

function withEquippedDrops(drops: [DropInstance, DropInstance, DropInstance]): GameState {
  const state = createInitialGameState(1_000);
  return {
    ...state,
    drops: {
      ...state.drops,
      inventory: drops,
      equipped: {
        lens: drops[0].instanceId,
        kit: drops[1].instanceId,
        charm: drops[2].instanceId
      },
      discoveredDefs: Array.from(new Set(drops.map((drop) => drop.defId))),
      unlocked: true,
      nextInstanceId: 4
    }
  };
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
