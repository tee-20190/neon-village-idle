import { describe, expect, it } from "vitest";

import { ASCEND_CHARGE_THRESHOLD } from "./content";
import { initialState } from "./engine";
import {
  deriveExpeditionReadinessSummary,
  deriveLiveRatesSummary,
  deriveRouteLaunchNetFlowPreview,
  hasAuthoredRouteMemoryPrimer
} from "./playerPanelPhase2";

describe("player-panel Phase 2 derivations", () => {
  it("projects route launch net flow from cost, current rates, and route return", () => {
    const state = {
      ...initialState(),
      r: { ...initialState().r, scrap: 100, power: 20 },
      rates: { scrap: 1, power: 0.5, light: 0, charge: 0 }
    };
    const preview = deriveRouteLaunchNetFlowPreview(state, "sump_dive");

    expect(preview?.routeLabel).toBe("Sump Salvage Dive");
    const scrap = preview?.rows.find((row) => row.resource === "scrap");
    expect(scrap?.costNow).toBeCloseTo(35);
    expect(scrap?.generatedDuringRoute).toBeCloseTo((preview?.durationMs ?? 0) / 1000);
    expect(scrap?.rewardOnReturn).toBeGreaterThan(18);
    expect(scrap?.netDelta).toBeCloseTo(
      (scrap?.generatedDuringRoute ?? 0) + (scrap?.rewardOnReturn ?? 0) - 35
    );
  });

  it("derives unified Expedition readiness and one-more-route resource deltas", () => {
    const state = {
      ...initialState(),
      r: {
        ...initialState().r,
        scrap: 1_000,
        power: 500,
        light: 150,
        charge: ASCEND_CHARGE_THRESHOLD / 2,
        height: 80,
        insight: 12
      }
    };
    const readiness = deriveExpeditionReadinessSummary(state);

    expect(readiness.percent).toBeGreaterThan(30);
    expect(readiness.ready).toBe(false);
    expect(readiness.oneMoreRoute?.deltas.map((row) => row.label)).toEqual([
      "Charge",
      "Height",
      "Insight"
    ]);
    expect(readiness.oneMoreRoute?.afterPercent).toBeGreaterThanOrEqual(
      readiness.percent
    );
  });

  it("derives Live Rates numerics and selected-route decomposition", () => {
    const state = {
      ...initialState(),
      r: { ...initialState().r, scrap: 100, power: 50 },
      rates: { scrap: 1.25, power: -0.5, light: 0.75, charge: 0.1 },
      refinery: {
        ...initialState().refinery,
        scrap_to_power: { enabled: true, allocation: 0.5 }
      }
    };
    const summary = deriveLiveRatesSummary(state);

    expect(summary.rates.find((row) => row.id === "scrap")?.perSec).toBe(1.25);
    expect(summary.rates.find((row) => row.id === "power")?.perSec).toBe(-0.5);
    expect(summary.refinery.find((row) => row.id === "scrap_to_power")?.inputPerSec).toBeCloseTo(2);
    expect(summary.selectedRoute?.routeId).toBe("sump_dive");
    expect(summary.selectedRoute?.rows.some((row) => row.resource === "scrap")).toBe(true);
  });

  it("detects whether a Route Memory primer has been authored", () => {
    expect(hasAuthoredRouteMemoryPrimer(initialState())).toBe(false);
    expect(
      hasAuthoredRouteMemoryPrimer({
        ...initialState(),
        workbench: { ...initialState().workbench, selectedMemory: "route_tailor" }
      })
    ).toBe(true);
  });
});
