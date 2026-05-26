import { describe, expect, it } from "vitest";

import { ROUTES } from "./content";
import {
  completeWatershed,
  initialState,
  routeDurationMs
} from "./engine";
import {
  canCompleteWatershed,
  watershedReadinessReport
} from "./watershed";
import type { GameState } from "./types";

describe("Watershed proof", () => {
  it("stays locked until Major Expeditions, route families, and Seals are proven", () => {
    const report = watershedReadinessReport(initialState());

    expect(report.ready).toBe(false);
    expect(report.rows.map((row) => row.id)).toEqual([
      "major-expeditions",
      "route-family-proof",
      "condition-seals"
    ]);
  });

  it("files a Watershed proof mark, preserves deep identity, and compresses early routes", () => {
    const ready = watershedReadyState();
    const beforeDuration = routeDurationMs(ready, ROUTES.sump_dive);

    expect(canCompleteWatershed(ready)).toBe(true);
    const next = completeWatershed({
      ...ready,
      conditions: { ...ready.conditions, activeId: "heavy_gear" }
    });

    expect(next.watershed.count).toBe(1);
    expect(next.watershed.proofMarks).toBe(1);
    expect(next.watershed.echoes).toBe(0);
    expect(next.conditions.activeId).toBeNull();
    expect(next.conditions.completed.no_crank).toBe(true);
    expect(next.completedRoutes.crown_intake).toBe(1);
    expect(next.ascension.turns).toBe(ready.ascension.turns);
    expect(next.r.scrap).toBe(0);
    expect(next.r.cogs).toBe(ready.r.cogs);
    expect(routeDurationMs(next, ROUTES.sump_dive)).toBeLessThan(beforeDuration);
  });
});

function watershedReadyState(): GameState {
  return {
    ...initialState(),
    hasSeenTitle: true,
    ascension: { count: 2, perks: {}, turns: 4 },
    conditions: {
      activeId: null,
      completed: { no_crank: true, heavy_gear: true },
      seals: { no_crank: 1, heavy_gear: 1 }
    },
    completedRoutes: {
      sump_dive: 3,
      gear_stair: 3,
      riser_echo: 1,
      crown_intake: 1
    },
    projects: {
      coil_ledger: true,
      route_memory: true
    },
    r: {
      ...initialState().r,
      scrap: 2_000,
      power: 900,
      light: 260,
      charge: 620,
      height: 340,
      insight: 100,
      cogs: 7
    }
  };
}
