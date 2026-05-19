import { describe, expect, it } from "vitest";
import { getAllCompanionDefinitions } from "../content/companionDefinitions";
import { SAVE_VERSION } from "./balance";
import {
  COMPANION_BOND_WINDOW_CAP,
  advanceCompanionBondForElapsed,
  getActiveCompanionModifiers,
  getCompanionBalanceReport,
  getCompanionCodexProgress
} from "./companions";
import { createInitialGameState } from "./core";
import type { CompanionInstance, GameState } from "./types";

const THEORETICAL_AGGREGATE_CEILING = 49;

describe("companion polish cap guardrails", () => {
  it("allows v25-or-later save schemas after companion polish", () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(25);
  });

  it("caps max displayed companion passives at the active display limit", () => {
    const state = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote"),
      makeCompanion(3, "companion.cinder_wisp")
    ]);
    const modifiers = getActiveCompanionModifiers(state);

    expect(modifiers.maxPassiveValue).toBeLessThanOrEqual(3);
    expect(modifiers.displayedTotal).toBe(9);
    expect(modifiers.aggregateMaxApplied).toBeLessThanOrEqual(17);
    expect(modifiers.aggregateMaxApplied).toBeLessThanOrEqual(
      THEORETICAL_AGGREGATE_CEILING
    );
  });

  it("caps full codex completion at the permanent bonus limit", () => {
    const state = withCompanions(
      getAllCompanionDefinitions().map((definition, index) =>
        makeCompanion(index + 1, definition.id)
      )
    );
    const progress = getCompanionCodexProgress(state);
    const report = getCompanionBalanceReport(state);

    expect(progress.discoveredCount).toBe(12);
    expect(progress.totalBonus).toBe(8);
    expect(report.codexCompletionBonus).toBe(8);
    expect(report.passes).toBe(true);
  });

  it("keeps long idle bond progress inside one real-time window", () => {
    const state = withCompanions([makeCompanion(1, "companion.rowan_sprout")]);
    const advanced = advanceCompanionBondForElapsed(state, 24 * 60 * 60 * 1000);
    const report = getCompanionBalanceReport(advanced);

    expect(report.bondWindowProgress).toBe(COMPANION_BOND_WINDOW_CAP);
    expect(report.bondCapBreached).toBe(false);
    expect(report.passes).toBe(true);
  });
});

function withCompanions(companions: CompanionInstance[]): GameState {
  return {
    ...createInitialGameState(0),
    companions: {
      ...createInitialGameState(0).companions,
      unlocked: true,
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
