import { describe, expect, it } from "vitest";

import { initialState, saveRouteLoadoutMemory, saveRigFrame } from "./engine";
import { deriveOperatorFrameIdentity } from "./operatorIdentity";
import type { GameState } from "./types";

describe("operator/frame identity", () => {
  it("summarizes operator, rig frame, route kit, and workshop proof without adding progression math", () => {
    let state: GameState = {
      ...initialState(),
      hasSeenTitle: true,
      r: { ...initialState().r, scrap: 600, power: 200, light: 140, charge: 90, insight: 20 },
      projects: { ...initialState().projects, pumphouse_clock: true, charge_condenser: true }
    };
    state = saveRouteLoadoutMemory(state, "sump_dive");
    state = saveRigFrame(state, "B");

    const rows = deriveOperatorFrameIdentity(state);

    expect(rows.map((row) => row.label)).toContain("Kettle-9");
    expect(rows.find((row) => row.label === "Rig Frame B")?.detail).toContain("lamp");
    expect(rows.find((row) => row.label === "Route kit memory")?.detail).toContain("1 route kit");
    expect(rows.find((row) => row.label === "Workshop footprint")?.detail).toContain(
      "Charge Condenser"
    );
  });
});
