import { describe, expect, it } from "vitest";

import { initialState } from "./engine";
import {
  aboveEngineSpikeReport,
  isAboveEnginePrerequisiteMet
} from "./aboveEngineSpike";

describe("Above Engine spike", () => {
  it("stays locked before Watershed proof", () => {
    const state = initialState();
    const report = aboveEngineSpikeReport(state);

    expect(isAboveEnginePrerequisiteMet(state)).toBe(false);
    expect(report.prerequisitesMet).toBe(false);
    expect(report.passed).toBe(false);
    expect(report.rows[0].status).toBe("locked");
  });

  it("passes the post-Watershed high-ceiling proof without unlocking Echoes yet", () => {
    const state = {
      ...initialState(),
      watershed: {
        ...initialState().watershed,
        count: 1,
        proofMarks: 1
      }
    };
    const report = aboveEngineSpikeReport(state);

    expect(isAboveEnginePrerequisiteMet(state)).toBe(true);
    expect(report.passed).toBe(true);
    expect(report.rows.map((row) => row.status)).toEqual(["pass", "pass", "pass"]);
    expect(state.watershed.echoes).toBe(0);
    expect(report.nextAction).toContain("Echoes");
  });
});
