import { describe, expect, it } from "vitest";

import {
  calculateRouteMemoryReward,
  completeMajorExpedition,
  createInitialGameState,
  equipGearwellItem,
  getRates
} from "./core";
import {
  RESOURCE_HARD_CAPS,
  RESOURCE_STORAGE_LIMITS,
  clampResourceAmount
} from "./finiteCap";
import {
  GEARWELL_FUTURE_RESOURCE_MAPPINGS,
  GEARWELL_RESOURCE_MAPPINGS
} from "./gearwellEconomy";
import {
  LIGHT_SOFT_CAP_THRESHOLD,
  getChargeProjection
} from "./lightSoftCap";
import { deserializeGame, serializeGame } from "./save";
import { SAVE_VERSION } from "./saveVersion";
import { formatResourceAmount, RESOURCE_LABELS } from "../ui/format";
import {
  B4B_CHARGE_COUNTERFACTUAL_NAME,
  B4B_CHARGE_PASS_METRIC,
  B4B_CHARGE_PROBE_LIGHT_AMOUNTS,
  makeB4bChargeProbeState,
  runB4bChargeInterlockLadder
} from "./b4bChargeInterlock";

describe("B4b Charge interlock proof", () => {
  it("wires Charge as a first-class resource, finite cap, formatter label, and implemented Gearwell mapping", () => {
    const state = createInitialGameState(0);

    expect(state.resources.charge).toBe(0);
    expect(Object.keys(state.resources)).toContain("charge");
    expect(RESOURCE_HARD_CAPS.charge).toBe(1_000);
    expect(RESOURCE_STORAGE_LIMITS.charge).toBe(1_000);
    expect(clampResourceAmount("charge", 1_001)).toBe(1_000);
    expect(RESOURCE_LABELS.charge).toBe("charge");
    expect(formatResourceAmount("charge", RESOURCE_HARD_CAPS.charge)).toMatch(
      / at cap$/
    );
    expect(
      GEARWELL_RESOURCE_MAPPINGS.map((mapping) => mapping.resourceId)
    ).toContain("charge");
    expect(
      GEARWELL_FUTURE_RESOURCE_MAPPINGS.map((mapping) => mapping.resourceId)
    ).not.toContain("charge");
  });

  it("migrates a v26 probe fixture to v27 with Charge defaults, then persists Charge and plan state through Run 1", () => {
    const staged = makeB4bChargeProbeState({
      probeRawLight: 200_000_000,
      branch: "route_memory_catalyst",
      equipmentInstanceId: 6
    });
    const { chargePlan: _chargePlan, ...stateWithoutChargePlan } = staged;
    const { charge: _charge, ...resourcesWithoutCharge } = staged.resources;
    const raw = JSON.stringify({
      version: 26,
      lastSavedAt: 0,
      state: {
        ...stateWithoutChargePlan,
        version: 26,
        resources: resourcesWithoutCharge
      }
    });

    const migrated = deserializeGame(raw, 0);

    expect(migrated.version).toBe(SAVE_VERSION);
    expect(migrated.resources.charge).toBe(0);
    expect(migrated.chargePlan.spendMode).toBe("bank");

    const spendBranch = {
      ...migrated,
      chargePlan: {
        spendMode: "route_memory_catalyst" as const
      }
    };
    const postReset = completeMajorExpedition(spendBranch);
    const reloaded = deserializeGame(
      serializeGame(postReset, postReset.totalElapsedMs),
      postReset.totalElapsedMs
    );

    expect(reloaded.version).toBe(SAVE_VERSION);
    expect(reloaded.resources.charge).toBe(postReset.resources.charge);
    expect(reloaded.chargePlan.spendMode).toBe("route_memory_catalyst");
  });

  it("mints monotonically more Charge from Light soft-cap pressure at the B4b probes", () => {
    const below = getChargeProjection(
      makeB4bChargeProbeState({
        probeRawLight: LIGHT_SOFT_CAP_THRESHOLD,
        branch: "bank",
        equipmentInstanceId: 6
      })
    );
    const projections = B4B_CHARGE_PROBE_LIGHT_AMOUNTS.map((probeRawLight) =>
      getChargeProjection(
        makeB4bChargeProbeState({
          probeRawLight,
          branch: "bank",
          equipmentInstanceId: 6
        })
      )
    );

    expect(below.projectedMint).toBe(0);
    for (const projection of projections) {
      expect(projection.projectedMint).toBeGreaterThan(0);
      expect(Number.isFinite(projection.projectedMint)).toBe(true);
    }
    expect(projections[1].projectedMint).toBeGreaterThan(
      projections[0].projectedMint
    );
    expect(projections[2].projectedMint).toBeGreaterThan(
      projections[1].projectedMint
    );
  });

  it("makes equipment carry over into the Charge projection without changing Charge from routeMemory alone", () => {
    const noRig = makeB4bChargeProbeState({
      probeRawLight: 200_000_000,
      branch: "bank",
      equipmentInstanceId: null
    });
    const maxRig = equipGearwellItem(noRig, 6);
    const routeMemoryOnly = {
      ...noRig,
      resources: {
        ...noRig.resources,
        routeMemory: 999
      }
    };

    expect(getChargeProjection(maxRig).projectedMint).toBeGreaterThan(
      getChargeProjection(noRig).projectedMint
    );
    expect(getChargeProjection(routeMemoryOnly).projectedMint).toBe(
      getChargeProjection(noRig).projectedMint
    );
  });

  it("makes bank-vs-spend observably change the route-memory preview without altering same-state Light values", () => {
    const bank = makeB4bChargeProbeState({
      probeRawLight: 200_000_000,
      branch: "bank",
      equipmentInstanceId: 6
    });
    const spend = {
      ...bank,
      chargePlan: {
        spendMode: "route_memory_catalyst" as const
      }
    };
    const bankRates = getRates(bank);
    const spendRates = getRates(spend);

    expect(calculateRouteMemoryReward(spend)).toBeGreaterThan(
      calculateRouteMemoryReward(bank)
    );
    expect(getChargeProjection(spend).catalystChargeSpent).toBeGreaterThan(0);
    expect(spendRates.rawBiomassPerSecond).toBe(bankRates.rawBiomassPerSecond);
    expect(spendRates.biomassPerSecond).toBe(bankRates.biomassPerSecond);
    expect(spendRates.lightSoftCap.rawAmount).toBe(
      bankRates.lightSoftCap.rawAmount
    );
    expect(spendRates.lightSoftCap.effectiveAmount).toBe(
      bankRates.lightSoftCap.effectiveAmount
    );
  });

  it("lets banked Charge carry into a later low-pressure catalyst reset", () => {
    const run1Bank = makeB4bChargeProbeState({
      probeRawLight: 200_000_000,
      branch: "bank",
      equipmentInstanceId: 6
    });
    const afterRun1 = completeMajorExpedition(run1Bank);
    const run2Template = makeB4bChargeProbeState({
      probeRawLight: LIGHT_SOFT_CAP_THRESHOLD,
      branch: "route_memory_catalyst",
      equipmentInstanceId: 6
    });
    const run2Spend = {
      ...run2Template,
      resources: {
        ...run2Template.resources,
        charge: afterRun1.resources.charge,
        routeMemory: afterRun1.resources.routeMemory
      },
      prestige: {
        ...run2Template.prestige,
        runs: afterRun1.prestige.runs
      }
    };
    const run2Bank = {
      ...run2Spend,
      chargePlan: {
        spendMode: "bank" as const
      }
    };
    const projection = getChargeProjection(run2Spend);
    const postRun2 = completeMajorExpedition(run2Spend);

    expect(afterRun1.resources.charge).toBeGreaterThan(0);
    expect(projection.projectedMint).toBe(0);
    expect(projection.catalystChargeSpent).toBeGreaterThan(0);
    expect(postRun2.resources.charge).toBeLessThan(afterRun1.resources.charge);
    expect(calculateRouteMemoryReward(run2Spend)).toBeGreaterThan(
      calculateRouteMemoryReward(run2Bank)
    );
  });

  it("improves the named Run 2 metric against the deterministic branch-inversion counterfactual", () => {
    const report = runB4bChargeInterlockLadder();

    expect(report.passMetric).toBe(B4B_CHARGE_PASS_METRIC);
    expect(report.counterfactualName).toBe(B4B_CHARGE_COUNTERFACTUAL_NAME);
    expect(report.runs.map((run) => run.probeRawLight)).toEqual([
      ...B4B_CHARGE_PROBE_LIGHT_AMOUNTS
    ]);
    expect(report.passes).toBe(true);

    for (const run of report.runs) {
      expect(run.chargeProjection.projectedMint).toBeGreaterThan(0);
      expect(run.chargeProjection.catalystChargeSpent).toBeGreaterThan(0);
      expect(run.routeMemoryReward).toBeGreaterThan(
        run.counterfactualRouteMemoryReward
      );
      expect(run.chargeAfterRun1RoundTrip).toBe(run.chargeAfterRun1);
      expect(run.chargePlanAfterRun1RoundTrip).toBe("route_memory_catalyst");
      expect(run.run2Metric).toBeGreaterThan(run.counterfactualRun2Metric);
      expect(run.improved).toBe(true);
    }
  });

  it("keeps the B4b counterfactual deterministic for identical probe inputs", () => {
    const first = runB4bChargeInterlockLadder();
    const second = runB4bChargeInterlockLadder();

    expect(second).toEqual(first);
  });

  it("smoke-runs the ladder five times without invalid Charge or routeMemory growth", () => {
    for (let index = 0; index < 5; index += 1) {
      const report = runB4bChargeInterlockLadder();
      expect(report.passes).toBe(true);

      for (const run of report.runs) {
        const values = [
          run.chargeProjection.projectedMint,
          run.chargeProjection.catalystChargeSpent,
          run.chargeAfterRun1,
          run.chargeAfterRun1RoundTrip,
          run.routeMemoryReward,
          run.counterfactualRouteMemoryReward,
          run.run2Metric,
          run.counterfactualRun2Metric
        ];
        expect(values.every(Number.isFinite)).toBe(true);
        expect(values.every((value) => value >= 0)).toBe(true);
        expect(run.chargeAfterRun1).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.charge);
      }
    }
  });
});
