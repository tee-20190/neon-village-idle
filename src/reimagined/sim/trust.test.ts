import { describe, expect, it } from "vitest";

import { applyQaState, initialState } from "./engine";
import {
  deriveAllocationGrammarRows,
  deriveFormulaSourceRows,
  deriveSaveTrustRows
} from "./trust";

describe("trust grammar and formula source rows", () => {
  it("names shared allocation terms without adding a disconnected mechanic", () => {
    const rows = deriveAllocationGrammarRows(applyQaState("session7-posture"));
    const labels = rows.map((row) => row.label);

    expect(labels).toEqual(["Reserve", "Flow", "Strain", "Proof"]);
    expect(rows.every((row) => row.detail.length > 0 && row.source.length > 0)).toBe(true);
    expect(rows.find((row) => row.label === "Proof")?.detail).toContain("route return");
  });

  it("exposes formula source drawers for route, refinery, charge, and permanence math", () => {
    const rows = deriveFormulaSourceRows(initialState());

    expect(rows.map((row) => row.label)).toContain("Route duration");
    expect(rows.map((row) => row.label)).toContain("Route reward");
    expect(rows.map((row) => row.label)).toContain("Light and Charge");
    expect(rows.map((row) => row.label)).toContain("Permanence");
    expect(rows.find((row) => row.label === "Permanence")?.detail).toContain(
      "do not use random odds"
    );
  });

  it("states save/export trust without implying backend or cloud storage", () => {
    const rows = deriveSaveTrustRows(initialState(), "wta_combined_prototype_v2");

    expect(rows.find((row) => row.label === "Local save")?.detail).toContain("localStorage");
    expect(rows.find((row) => row.label === "Local save")?.detail).toContain("no account");
    expect(rows.find((row) => row.label === "Export")?.detail).toContain("checksum");
  });
});
