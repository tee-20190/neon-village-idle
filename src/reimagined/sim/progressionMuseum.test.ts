import { describe, expect, it } from "vitest";

import { ascend, buildProject, completeRoute, initialState, startRoute } from "./engine";
import {
  deriveProgressionMuseumExhibits,
  progressionMuseumMilestoneCount
} from "./progressionMuseum";

describe("progression museum", () => {
  it("derives visible museum milestones from existing proof only", () => {
    let state = {
      ...initialState(),
      r: {
        ...initialState().r,
        scrap: 1_000,
        power: 500,
        light: 200,
        charge: 500,
        height: 200,
        insight: 40
      }
    };
    state = completeRoute(startRoute(state, "sump_dive"));
    state = buildProject(state, "pumphouse_clock");
    state = buildProject(state, "route_memory");
    state = ascend(state);
    const rows = deriveProgressionMuseumExhibits(state);

    expect(rows.filter((row) => row.status !== "locked").length).toBeGreaterThanOrEqual(3);
    expect(progressionMuseumMilestoneCount(state)).toBeGreaterThanOrEqual(3);
    expect(rows.find((row) => row.id === "first_route_return")?.stageCue).toContain(
      "Route spine"
    );
    expect(rows.find((row) => row.id === "major_expedition")?.proof).toContain(
      "Ascension"
    );
  });
});
