import { describe, expect, it } from "vitest";
import {
  COMPANION_BOND_WINDOW_CAP,
  advanceCompanionBondForElapsed,
  applyCompanionRouteReturn,
  displayCompanion,
  generateCompanionOnRouteReturn,
  getActiveCompanionModifiers,
  getCompanionBalanceReport,
  getCompanionCodexProgress,
  removeDisplayedCompanion,
  unlockCompanionsIfEligible
} from "./companions";
import { finishExpedition } from "./expeditions";
import { purchaseMemoryPrimerUpgrade } from "./majorExpedition";
import { createInitialGameState } from "./state";
import type { CompanionInstance, GameState } from "./types";

describe("companion sim foundation", () => {
  it("keeps companions locked until Remembered Rows is purchased", () => {
    const locked = createInitialGameState(0);
    expect(unlockCompanionsIfEligible(locked)).toBe(locked);
    expect(
      generateCompanionOnRouteReturn(locked, "market_alley_ruins", 1)
        .newCompanion
    ).toBeNull();

    const eligible = withRouteMemory({
      ...createInitialGameState(0),
      prestige: {
        ...createInitialGameState(0).prestige,
        runs: 1
      }
    });
    const unlocked = purchaseMemoryPrimerUpgrade(eligible, "remembered_rows");

    expect(unlocked.companions.unlocked).toBe(true);
  });

  it("guarantees the first eligible route-return companion once", () => {
    const unlocked = unlockCompanionState();
    const first = applyCompanionRouteReturn(unlocked, "market_alley_ruins", 12);
    const second = applyCompanionRouteReturn(first, "market_alley_ruins", 12);

    expect(first.companions.inventory).toHaveLength(1);
    expect(first.companions.discovery.unlockGuaranteeFired).toBe(true);
    expect(first.companions.nextInstanceId).toBe(2);
    expect(first.companions.displayed[0]).toBe(1);
    expect(second.companions.inventory.length).toBeLessThanOrEqual(2);
  });

  it("uses deterministic weighted route-return discovery", () => {
    const unlocked = {
      ...unlockCompanionState(),
      companions: {
        ...unlockCompanionState().companions,
        discovery: {
          routeReturnsSinceDiscovery: 5,
          unlockGuaranteeFired: true
        }
      }
    };

    const left = generateCompanionOnRouteReturn(
      unlocked,
      "flooded_server_farm",
      44
    );
    const right = generateCompanionOnRouteReturn(
      unlocked,
      "flooded_server_farm",
      44
    );

    expect(right).toEqual(left);
  });

  it("stops discovering starter companions after the starter table is exhausted", () => {
    const exhausted = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote"),
      makeCompanion(3, "companion.cinder_wisp"),
      makeCompanion(4, "companion.margin_glint")
    ]);

    const result = generateCompanionOnRouteReturn(
      exhausted,
      "flooded_server_farm",
      99
    );

    expect(result.newCompanion).toBeNull();
    expect(result.updatedNextInstanceId).toBe(exhausted.companions.nextInstanceId);
  });

  it("caps large idle bond progress to one real-time window", () => {
    const state = withCompanions([makeCompanion(1, "companion.rowan_sprout")]);
    const advanced = advanceCompanionBondForElapsed(state, 24 * 60 * 60 * 1000);

    expect(advanced.companions.bond.progressThisWindow).toBe(
      COMPANION_BOND_WINDOW_CAP
    );
    expect(advanced.companions.inventory[0].bondXp).toBe(
      COMPANION_BOND_WINDOW_CAP
    );
  });

  it("caps repeated route-return bond in the same window", () => {
    let state = withCompanions([makeCompanion(1, "companion.rowan_sprout")]);
    for (let index = 0; index < 20; index += 1) {
      state = applyCompanionRouteReturn(state, "market_alley_ruins", index + 1);
    }

    expect(state.companions.bond.progressThisWindow).toBeLessThanOrEqual(
      COMPANION_BOND_WINDOW_CAP
    );
    expect(getCompanionBalanceReport(state).bondCapBreached).toBe(false);
  });

  it("manages displayed slots and clamps active passives", () => {
    const state = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote"),
      makeCompanion(3, "companion.cinder_wisp"),
      makeCompanion(4, "companion.margin_glint")
    ]);

    const displayed = displayCompanion(state, 4, 1);
    const duplicateMoved = displayCompanion(displayed, 4, 2);
    const unknown = displayCompanion(duplicateMoved, 999, 0);
    const removed = removeDisplayedCompanion(duplicateMoved, 2);

    expect(displayed.companions.displayed).toEqual([1, 4, 3]);
    expect(duplicateMoved.companions.displayed).toEqual([1, null, 4]);
    expect(unknown).toBe(duplicateMoved);
    expect(removed.companions.displayed).toEqual([1, null, null]);

    const modifiers = getActiveCompanionModifiers(state);
    expect(modifiers.maxPassiveValue).toBeLessThanOrEqual(3);
    expect(modifiers.displayedTotal).toBeLessThanOrEqual(9);
  });

  it("reports codex progress tiers and caps permanent bonus", () => {
    const state = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote"),
      makeCompanion(3, "companion.cinder_wisp"),
      makeCompanion(4, "companion.margin_glint")
    ]);
    state.companions.discoveredDefs.push("companion.rowan_sprout");

    const progress = getCompanionCodexProgress(state);
    const modifiers = getActiveCompanionModifiers(state);

    expect(progress.discoveredCount).toBe(4);
    expect(progress.unlockedTierIds).toEqual([
      "tier_25",
      "tier_50",
      "tier_75",
      "tier_100"
    ]);
    expect(progress.totalBonus).toBe(8);
    expect(modifiers.codexCompletionBonus).toBe(8);
    expect(modifiers.aggregateMaxApplied).toBeLessThanOrEqual(17);
  });

  it("hooks companion discovery into route returns without visual asset copy", () => {
    const before = unlockCompanionState();
    const after = finishExpedition(before, "market_alley_ruins", 77);

    expect(after.companions.inventory).toHaveLength(1);
    expect(after.notifications.join(" ").toLowerCase()).not.toContain("sprite");
    expect(after.notifications.join(" ").toLowerCase()).not.toContain("asset");
  });
});

function unlockCompanionState(): GameState {
  return {
    ...createInitialGameState(0),
    companions: {
      ...createInitialGameState(0).companions,
      unlocked: true
    }
  };
}

function withCompanions(companions: CompanionInstance[]): GameState {
  return {
    ...unlockCompanionState(),
    companions: {
      ...unlockCompanionState().companions,
      inventory: companions,
      discoveredDefs: companions.map((companion) => companion.defId),
      displayed: [1, 2, 3],
      nextInstanceId: companions.length + 1,
      discovery: {
        routeReturnsSinceDiscovery: 0,
        unlockGuaranteeFired: true
      }
    }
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

function withRouteMemory(state: GameState): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      routeMemory: 20
    }
  };
}
