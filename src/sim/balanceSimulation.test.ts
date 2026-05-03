import { describe, expect, it } from "vitest";
import {
  comparePostPrestigeRecovery,
  formatBalanceSimulationReport,
  runForcedUpgradeBalanceSimulation,
  runBalanceSimulation
} from "./balanceSimulation";

describe("balance simulation script", () => {
  it("produces finite snapshots and progression events from the sim core", () => {
    const result = runBalanceSimulation({
      targets: [{ label: "5 minutes", elapsedMs: 5 * 60 * 1000 }],
      prestigeSearchLimitMs: 5 * 60 * 1000
    });
    const snapshot = result.snapshots[0];
    const completionCount = Object.values(result.expeditionCompletions).reduce(
      (sum, count) => sum + count,
      0
    );

    expect(result.snapshots).toHaveLength(1);
    expect(snapshot.elapsedMs).toBe(5 * 60 * 1000);
    expect(Object.values(snapshot.resources).every(Number.isFinite)).toBe(true);
    expect(Object.values(result.finalState.resources).every(Number.isFinite)).toBe(
      true
    );
    expect(
      Object.values(result.finalState.resources).every((amount) => amount >= 0)
    ).toBe(true);
    expect(completionCount).toBeGreaterThan(0);
    expect(result.objectiveTimeline[0]).toMatchObject({
      id: "visit_greenhouse"
    });
    expect(result.milestones.firstPartsMs).not.toBeNull();
    expect(result.milestones.firstSuppliesMs).not.toBeNull();
    expect(result.milestones.firstExpeditionStartedMs).not.toBeNull();
    expect(formatBalanceSimulationReport(result)).toContain(
      "Resources over time"
    );
    expect(formatBalanceSimulationReport(result)).toContain("Objective path");
    expect(formatBalanceSimulationReport(result)).toContain(
      "First-run route repetitions"
    );
    expect(formatBalanceSimulationReport(result)).toContain(
      "Idle/no-expedition waiting"
    );
  });

  it("reaches first Major Expedition eligibility through deterministic Old Arcology completions", () => {
    const result = runBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 2 * 60 * 60 * 1000
    });

    expect(result.timeToFirstPrestigeEligibilityMs).not.toBeNull();
    expect(result.timeToFirstPrestigeEligibilityMs ?? 0).toBeGreaterThanOrEqual(
      60 * 60 * 1000
    );
    expect(result.timeToFirstPrestigeEligibilityMs ?? Infinity).toBeLessThanOrEqual(
      2 * 60 * 60 * 1000
    );
    expect(result.timeToFirstPrestigeEligibilityMs ?? 0).toBeGreaterThanOrEqual(
      75 * 60 * 1000
    );
    expect(result.timeToFirstPrestigeEligibilityMs ?? Infinity).toBeLessThanOrEqual(
      105 * 60 * 1000
    );
    expect(result.milestones.firstPartsMs ?? 0).toBeGreaterThanOrEqual(
      20 * 1000
    );
    expect(result.milestones.firstPartsMs ?? Infinity).toBeLessThanOrEqual(
      60 * 1000
    );
    expect(result.milestones.firstSuppliesMs ?? 0).toBeGreaterThanOrEqual(
      60 * 1000
    );
    expect(result.milestones.firstSuppliesMs ?? Infinity).toBeLessThanOrEqual(
      2 * 60 * 1000
    );
    expect(result.milestones.firstExpeditionStartedMs ?? 0).toBeGreaterThanOrEqual(
      60 * 1000
    );
    expect(
      result.milestones.firstExpeditionCompletedMs ?? Infinity
    ).toBeLessThanOrEqual(4 * 60 * 1000);
    expect(result.milestones.projectBoardVisitedMs ?? 0).toBeGreaterThanOrEqual(
      3 * 60 * 1000
    );
    expect(
      result.milestones.patchGlowhouseSkylightsCompletedMs ?? 0
    ).toBeGreaterThanOrEqual(10 * 60 * 1000);
    expect(
      result.milestones.patchGlowhouseSkylightsCompletedMs ?? Infinity
    ).toBeLessThanOrEqual(22 * 60 * 1000);
    expect(
      result.milestones.rigLanternGateBeaconCompletedMs ?? 0
    ).toBeGreaterThanOrEqual(20 * 60 * 1000);
    expect(
      result.milestones.rigLanternGateBeaconCompletedMs ?? Infinity
    ).toBeLessThanOrEqual(30 * 60 * 1000);
    expect(result.milestones.mapTheSwitchyardCompletedMs ?? 0).toBeGreaterThanOrEqual(
      30 * 60 * 1000
    );
    expect(
      result.milestones.mapTheSwitchyardCompletedMs ?? Infinity
    ).toBeLessThanOrEqual(55 * 60 * 1000);
    expect(
      result.milestones.neonDrainSwitchyardFirstCompletedMs ?? 0
    ).toBeGreaterThanOrEqual(35 * 60 * 1000);
    expect(
      result.milestones.neonDrainSwitchyardFirstCompletedMs ?? Infinity
    ).toBeLessThanOrEqual(70 * 60 * 1000);
    expect(result.firstRunExpeditionCompletions.market_alley_ruins).toBeGreaterThanOrEqual(
      1
    );
    expect(result.firstRunExpeditionCompletions.market_alley_ruins).toBeLessThanOrEqual(
      3
    );
    expect(result.firstRunExpeditionCompletions.flooded_server_farm).toBeGreaterThanOrEqual(
      2
    );
    expect(result.firstRunExpeditionCompletions.flooded_server_farm).toBeLessThanOrEqual(
      6
    );
    expect(result.firstRunExpeditionCompletions.canal_relay_rooftops).toBeGreaterThanOrEqual(
      1
    );
    expect(result.firstRunExpeditionCompletions.canal_relay_rooftops).toBeLessThanOrEqual(
      5
    );
    expect(result.firstRunExpeditionCompletions.neon_drain_switchyard).toBeGreaterThanOrEqual(
      1
    );
    expect(result.firstRunExpeditionCompletions.neon_drain_switchyard).toBeLessThanOrEqual(
      2
    );
    expect(result.firstRunExpeditionCompletions.old_arcology_door).toBe(6);
    expect(result.finalReadinessPath).toMatchObject({
      id: "oldArcologyDoorCompletions",
      deterministic: true
    });
    expect(result.firstRunExpeditionCompletions.old_arcology_door).toBeGreaterThanOrEqual(
      result.finalReadinessPath?.required ?? Infinity
    );
    expect(formatBalanceSimulationReport(result)).toContain(
      "Final readiness path used: Old Arcology Door completions"
    );
  });

  it("shows Memory Primer makes post-prestige recovery measurably faster", () => {
    const comparison = comparePostPrestigeRecovery();

    expect(comparison.purchasedUpgradeIds).toEqual([
      "remembered_rows",
      "lantern_recall",
      "salvage_habits"
    ]);
    expect(comparison.baselineFirstExpeditionCompletedMs).not.toBeNull();
    expect(comparison.primerFirstExpeditionCompletedMs).not.toBeNull();
    expect(comparison.improvementMs ?? 0).toBeGreaterThan(0);
    expect(comparison.improvementRatio ?? 0).toBeGreaterThanOrEqual(0.05);
  });

  it("can run an upgrade-forcing diagnostic variant", () => {
    const result = runForcedUpgradeBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 2 * 60 * 60 * 1000
    });

    expect(result.upgradesPurchased.length).toBeGreaterThan(0);
    expect(
      result.upgradesPurchased.every(
        (purchase) => purchase.elapsedMs <= result.finalState.totalElapsedMs
      )
    ).toBe(true);
    expect(formatBalanceSimulationReport(result)).toContain("Upgrades purchased");
  });
});
