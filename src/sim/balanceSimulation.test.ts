import { describe, expect, it } from "vitest";
import {
  comparePostPrestigeRecovery,
  formatBalanceSimulationReport,
  runForcedUpgradeBalanceSimulation,
  runBalanceSimulation
} from "./balanceSimulation";
import {
  MEMORY_PRIMER_ORDER,
  SLICE_0_11A_PROJECT_IDS,
  SLICE_0_11A_ROUTE_IDS,
  SLICE_0_11B_MEMORY_PRIMER_IDS,
  SLICE_0_11B_WATERSHED_SEAL_IDS,
  SLICE_0_11C_MEMORY_PRIMER_IDS,
  SLICE_0_11C_PROJECT_IDS,
  SLICE_0_11C_ROUTE_IDS,
  SLICE_0_11C_WATERSHED_SEAL_IDS
} from "./balance";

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
      "Press parts for Skylights -> Flooded Server Farm (scrap for Skylights)"
    );
    expect(formatBalanceSimulationReport(result)).toContain(
      "First-run route repetitions"
    );
    expect(formatBalanceSimulationReport(result)).toContain(
      "Idle/no-expedition waiting"
    );
    expect(formatBalanceSimulationReport(result)).toContain(
      "Village visual state:"
    );
    expect(formatBalanceSimulationReport(result)).toContain(
      "firstRunEventsPerHour"
    );
    expect(result.villageVisualState.uniqueHashCount).toBeGreaterThanOrEqual(1);
    expect(result.villageVisualState.contentHashDeltas).toHaveLength(
      SLICE_0_11A_ROUTE_IDS.length +
        SLICE_0_11C_ROUTE_IDS.length +
        SLICE_0_11A_PROJECT_IDS.length +
        SLICE_0_11C_PROJECT_IDS.length +
        SLICE_0_11B_MEMORY_PRIMER_IDS.length +
        SLICE_0_11C_MEMORY_PRIMER_IDS.length +
        SLICE_0_11B_WATERSHED_SEAL_IDS.length +
        SLICE_0_11C_WATERSHED_SEAL_IDS.length
    );
    expect(
      result.villageVisualState.contentHashDeltas.every((delta) => delta.changed)
    ).toBe(true);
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
    ).toBeGreaterThanOrEqual(7 * 60 * 1000);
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
    expect(formatBalanceSimulationReport(result)).toContain(
      "Major Expedition ready (Old Arcology Door completions: 6 / 6, deterministic)."
    );
    expect(result.timeToFirstWatershedResetMs).not.toBeNull();
    expect(result.timeToFirstWatershedMarkSpentMs).not.toBeNull();
    expect(result.watershedEvents.slice(0, 2).map((event) => event.event)).toEqual([
      "reset",
      "mark_spent"
    ]);
    expect(result.postWatershedCycle.passes).toBe(true);
    expect(result.villageVisualState.hashChangeCount).toBeGreaterThan(0);
    expect(
      result.villageVisualState.firstRunVisibleReactionEventsPerHour
    ).toBeGreaterThanOrEqual(8);
    expect(
      result.villageVisualState.passesFirstRunReactionDensityTarget
    ).toBe(true);
    expect(result.finiteCapReport.anyResourceHitCap).toBe(false);
    expect(result.finiteCapReport.worstHeadroomFraction).toBeGreaterThan(0);
    for (const entry of Object.values(result.finiteCapReport.perResource)) {
      expect(entry.peak).toBeLessThanOrEqual(entry.cap);
      expect(entry.peakFractionOfCap).toBeLessThanOrEqual(1);
      expect(entry.framesAtCap).toBe(0);
    }
    expect(formatBalanceSimulationReport(result)).toContain(
      "Finite-cap headroom"
    );
    expect(formatBalanceSimulationReport(result)).toContain(
      "Aggregate modifier ceiling"
    );
    expect(formatBalanceSimulationReport(result)).toContain("Companion caps");
    expect(result.companionBalance.maxPassiveValue).toBeLessThanOrEqual(3);
    expect(result.companionBalance.displayedTotal).toBeLessThanOrEqual(9);
    expect(result.companionBalance.codexCompletionBonus).toBeLessThanOrEqual(8);
    expect(result.companionBalance.bondCapBreached).toBe(false);
    expect(result.companionBalance.passes).toBe(true);
    expect(result.dropModifierCeiling.theoreticalCeiling).toBe(49);
    expect(result.dropModifierCeiling.passes).toBe(true);
    expect(result.postWatershedCycle.routeMemoryPerMinuteLift ?? 0)
      .toBeGreaterThanOrEqual(0.1);
    expect(formatBalanceSimulationReport(result)).toContain(
      "Watershed:"
    );
    expect(formatBalanceSimulationReport(result)).toContain(
      "Route memory per minute lift"
    );
    expectObjectiveTimelineIncludesOrdered(result.objectiveTimeline, [
      {
        id: "visit_greenhouse",
        title: "Grow once in the Glowhouse",
        targetRouteId: null,
        targetProjectId: null
      },
      {
        id: "grow_biomass",
        title: "Grow biomass for Market Alley",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null,
        progressLabel: "Biomass for Market Alley"
      },
      {
        id: "visit_workshop",
        title: "Press parts at the Solder Nook",
        targetRouteId: null,
        targetProjectId: null
      },
      {
        id: "craft_parts",
        title: "Press parts for Market Alley",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null,
        progressLabel: "Parts for Market Alley"
      },
      {
        id: "craft_supplies",
        title: "Pack supplies for Market Alley",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null,
        progressLabel: "Supplies for Market Alley"
      },
      {
        id: "visit_expedition_gate",
        title: "Dispatch Market Alley",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null,
      },
      {
        id: "active_expedition",
        title: "Wait for Market Alley Ruins",
        targetRouteId: "market_alley_ruins",
        targetProjectId: null,
        progressLabel: "Crew return"
      },
      {
        id: "craft_parts",
        title: "Press parts for Skylights",
        targetRouteId: "flooded_server_farm",
        targetProjectId: "patch-glowhouse-skylights",
        progressLabel: "scrap for Skylights"
      },
      {
        id: "complete_project",
        title: "Build Patch Glowhouse Skylights",
        targetRouteId: null,
        targetProjectId: "patch-glowhouse-skylights"
      },
      {
        id: "complete_project",
        title: "Build Rig Lantern Gate Beacon",
        targetRouteId: null,
        targetProjectId: "rig-lantern-gate-beacon"
      },
      {
        id: "complete_project",
        title: "Build Map the Switchyard",
        targetRouteId: null,
        targetProjectId: "map-the-switchyard"
      },
      {
        id: "dispatch_route",
        title: "Run Neon Drain Switchyard",
        targetRouteId: "neon_drain_switchyard",
        targetProjectId: null
      },
      {
        id: "dispatch_route",
        title: "Complete Old Arcology Door",
        targetRouteId: "old_arcology_door",
        targetProjectId: null
      },
      {
        id: "launch_major_expedition",
        title: "Launch the Major Expedition",
        targetRouteId: null,
        targetProjectId: null
      }
    ]);
  });

  it("reaches first Watershed in the intended long-tail window", () => {
    const result = runBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 30 * 60 * 60 * 1000
    });

    expect(result.watershed.firstCompletedMs).not.toBeNull();
    expect(result.watershed.firstCompletedMs ?? 0).toBeGreaterThanOrEqual(
      3 * 60 * 60 * 1000
    );
    expect(result.watershed.firstCompletedMs ?? Infinity).toBeLessThanOrEqual(
      20 * 60 * 60 * 1000
    );
    expect(result.watershed.marksAfterFirstWatershed).toBeGreaterThanOrEqual(1);
    expect(result.finiteCapReport.anyResourceHitCap).toBe(false);
    expect(result.finiteCapReport.worstHeadroomFraction).toBeGreaterThan(0);
  });

  it("shows a Watershed Mark improves the next post-Watershed cycle", () => {
    const result = runBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 30 * 60 * 60 * 1000
    });

    expect(result.watershed.postWatershedRouteMemoryPerMinute).not.toBeNull();
    expect(result.watershed.zeroMarkBaselineRouteMemoryPerMinute).not.toBeNull();
    expect(result.watershed.improvementRatio ?? 0).toBeGreaterThanOrEqual(0.1);
  });

  it("never leaves locked routines active during the representative simulation", () => {
    expect(() =>
      runBalanceSimulation({
        targets: [],
        prestigeSearchLimitMs: 2 * 60 * 60 * 1000
      })
    ).not.toThrow();
  });

  it("simulator outcomes are independent of the routinesOnboardingDismissed flag", () => {
    const dismissedResult = runBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 2 * 60 * 60 * 1000,
      initialAutomationOverride: { routinesOnboardingDismissed: true }
    });
    const visibleResult = runBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 2 * 60 * 60 * 1000,
      initialAutomationOverride: { routinesOnboardingDismissed: false }
    });

    expect(dismissedResult.milestones).toEqual(visibleResult.milestones);
    expect(dismissedResult.finalState.resources).toEqual(
      visibleResult.finalState.resources
    );
    expect(dismissedResult.finalState.prestige).toEqual(
      visibleResult.finalState.prestige
    );
  });

  it("shows Memory Primer makes post-prestige recovery measurably faster", () => {
    const comparison = comparePostPrestigeRecovery();
    const baseline = comparison.scenarios.find(
      (scenario) => scenario.id === "no_primer"
    );
    const rememberedRows = comparison.scenarios.find(
      (scenario) => scenario.id === "remembered_rows"
    );
    const lanternRecall = comparison.scenarios.find(
      (scenario) => scenario.id === "lantern_recall"
    );
    const salvageHabits = comparison.scenarios.find(
      (scenario) => scenario.id === "salvage_habits"
    );
    const allPrimers = comparison.scenarios.find(
      (scenario) => scenario.id === "all_primers"
    );
    const automated = comparison.scenarios.find(
      (scenario) => scenario.id === "all_primers_automation"
    );

    expect(comparison.scenarios.map((scenario) => scenario.id)).toEqual([
      "no_primer",
      "remembered_rows",
      "lantern_recall",
      "salvage_habits",
      "all_primers",
      "all_primers_automation"
    ]);
    expect(comparison.purchasedUpgradeIds).toEqual(
      MEMORY_PRIMER_ORDER.slice(0, comparison.purchasedUpgradeIds.length)
    );
    expect(comparison.purchasedUpgradeIds.length).toBeGreaterThanOrEqual(5);
    expect(baseline?.timeToFirstPartsMs).not.toBeNull();
    expect(baseline?.timeToFirstSuppliesMs).not.toBeNull();
    expect(baseline?.timeToFirstExpeditionStartedMs).not.toBeNull();
    expect(comparison.baselineFirstExpeditionCompletedMs).not.toBeNull();
    expect(comparison.primerFirstExpeditionCompletedMs).not.toBeNull();
    expect(rememberedRows?.timeToFirstSuppliesMs ?? Infinity).toBeLessThan(
      baseline?.timeToFirstSuppliesMs ?? 0
    );
    expect(salvageHabits?.manualConversionActionsBeforeFirstUsefulExpedition)
      .toBe(baseline?.manualConversionActionsBeforeFirstUsefulExpedition);
    expect(salvageHabits?.purchasedUpgradeIds).toEqual(["salvage_habits"]);
    expect(lanternRecall?.firstExpeditionImprovementMs ?? 0).toBeGreaterThanOrEqual(
      30 * 1000
    );
    expect(allPrimers?.firstExpeditionImprovementRatio ?? 0).toBeGreaterThanOrEqual(
      0.2
    );
    expect(allPrimers?.automationEnabled).toBe(false);
    expect(automated?.automationEnabled).toBe(true);
    expect(
      automated?.manualConversionActionsBeforeFirstUsefulExpedition ?? Infinity
    ).toBeLessThan(
      allPrimers?.manualConversionActionsBeforeFirstUsefulExpedition ?? 0
    );
    expect(comparison.improvementMs ?? 0).toBeGreaterThanOrEqual(45 * 1000);
    expect(comparison.improvementRatio ?? 0).toBeGreaterThanOrEqual(0.2);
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
    expect(result.upgradesPurchased.length).toBeLessThan(100);
    expect(result.finiteCapReport.anyResourceHitCap).toBe(false);
    expect(formatBalanceSimulationReport(result)).toContain("Upgrades purchased");
  });
});

type ExpectedObjectiveEvent = {
  id: string;
  title: string;
  targetRouteId?: string | null;
  targetProjectId?: string | null;
  progressLabel?: string | null;
};

function expectObjectiveTimelineIncludesOrdered(
  timeline: ExpectedObjectiveEvent[],
  expected: ExpectedObjectiveEvent[]
): void {
  let searchFrom = 0;

  for (const expectedEvent of expected) {
    const matchedIndex = timeline.findIndex(
      (event, index) =>
        index >= searchFrom &&
        Object.entries(expectedEvent).every(
          ([key, value]) =>
            event[key as keyof ExpectedObjectiveEvent] === value
        )
    );

    expect(matchedIndex).toBeGreaterThanOrEqual(searchFrom);
    searchFrom = matchedIndex + 1;
  }
}
