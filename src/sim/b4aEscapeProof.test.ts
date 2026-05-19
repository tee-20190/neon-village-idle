import { describe, expect, it } from "vitest";

import {
  B4A_ESCAPE_COUNTERFACTUAL_NAME,
  B4A_ESCAPE_PASS_METRIC,
  B4A_ESCAPE_PROBE_LIGHT_AMOUNTS,
  runB4aSoftCapEscapeProofLadder
} from "./b4aEscapeProof";

describe("B4a soft-cap escape proof ladder", () => {
  it("improves the named fixed-timestamp metric against the deterministic counterfactual", () => {
    const report = runB4aSoftCapEscapeProofLadder();

    expect(report.passMetric).toBe(B4A_ESCAPE_PASS_METRIC);
    expect(report.counterfactualName).toBe(B4A_ESCAPE_COUNTERFACTUAL_NAME);
    expect(report.runs.map((run) => run.probeRawLight)).toEqual([
      ...B4A_ESCAPE_PROBE_LIGHT_AMOUNTS
    ]);
    expect(report.passes).toBe(true);

    for (const run of report.runs) {
      expect(run.preview.projectedReward).toBeGreaterThan(0);
      expect(run.routeMemoryAfterReset).toBeGreaterThan(
        run.counterfactualRouteMemoryAfterReset
      );
      expect(run.run2Metric).toBeGreaterThan(run.counterfactualRun2Metric);
      expect(run.improved).toBe(true);
    }
  });

  it("keeps the named counterfactual deterministic for identical probe inputs", () => {
    const first = runB4aSoftCapEscapeProofLadder();
    const second = runB4aSoftCapEscapeProofLadder();

    expect(second).toEqual(first);
  });

  it("keeps the valve-upgraded branch at least as valuable as pressure-assisted press", () => {
    const valveBranchReport = runB4aSoftCapEscapeProofLadder({
      branch: "valve-upgraded"
    });
    const pressBranchReport = runB4aSoftCapEscapeProofLadder({
      branch: "pressure-assisted-press"
    });

    for (const [index, valveRun] of valveBranchReport.runs.entries()) {
      const pressRun = pressBranchReport.runs[index];
      expect(valveRun.preview.projectedReward).toBeGreaterThanOrEqual(
        pressRun.preview.projectedReward
      );
      expect(valveRun.preview.pumphouseBranchSignal).toBeGreaterThan(
        pressRun.preview.pumphouseBranchSignal
      );
    }
  });

  it("smoke-runs the ladder five times without invalid reward or growth values", () => {
    for (let index = 0; index < 5; index += 1) {
      const report = runB4aSoftCapEscapeProofLadder();
      expect(report.passes).toBe(true);

      for (const run of report.runs) {
        const values = [
          run.preview.etaMs ?? 0,
          run.preview.projectedReward,
          run.routeMemoryAfterReset,
          run.counterfactualRouteMemoryAfterReset,
          run.run2Metric,
          run.counterfactualRun2Metric
        ];
        expect(values.every(Number.isFinite)).toBe(true);
        expect(values.every((value) => value >= 0)).toBe(true);
        expect(run.preview.projectedReward).toBeLessThan(1000);
      }
    }
  });
});
