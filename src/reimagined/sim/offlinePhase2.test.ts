import { describe, expect, it } from "vitest";

import { initialState, startRoute } from "./engine";
import { MAX_OFFLINE_MS, simulateOffline } from "./offline";

describe("offline Phase 2 comfort copy", () => {
  it("settles up to a 24 hour comfort window and warms cap-hit copy", () => {
    const report = simulateOffline(
      { ...initialState(), lastTickWall: 0 },
      25 * 60 * 60 * 1000
    );

    expect(MAX_OFFLINE_MS).toBe(24 * 60 * 60 * 1000);
    expect(report.elapsedMs).toBe(MAX_OFFLINE_MS);
    expect(report.capHit).toBe(true);
    expect(report.diagnosis.headline).toContain("without penalty");
    expect(
      report.diagnosis.ledger.find((line) => line.label === "Offline cap")?.detail
    ).toContain("24 hours");
  });

  it("surfaces while-away unlocks and forward projection", () => {
    const state = startRoute(
      {
        ...initialState(),
        r: { ...initialState().r, scrap: 100, power: 20 },
        rates: { scrap: 1, power: 0.5, light: 0, charge: 0 },
        lastTickWall: 0
      },
      "sump_dive"
    );
    const report = simulateOffline(state, 60_000);

    expect(report.routesCompleted).toBeGreaterThan(0);
    expect(report.diagnosis.whileAwayUnlocks.map((line) => line.label)).toContain(
      "Route return"
    );
    expect(report.diagnosis.forwardProjection[0]?.label).toBe("Next 30 minutes");
  });
});
