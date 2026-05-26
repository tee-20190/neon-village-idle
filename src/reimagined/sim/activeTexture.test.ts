import { describe, expect, it } from "vitest";

import {
  acknowledgeRouteAnomaly,
  activeRouteAnomaly,
  manualOverclockPreview,
  manualOverclockRoute,
  normalizeWorksTextureState,
  routeDurationChamberMultiplier,
  routeDurationChamberSummary
} from "./activeTexture";
import { initialState, routeDurationMs, startRoute } from "./engine";
import { ROUTES } from "./content";
import type { GameState } from "./types";

describe("active texture systems", () => {
  it("migrates deterministic texture state from missing or invalid saves", () => {
    expect(normalizeWorksTextureState(null)).toEqual({
      acknowledgedAnomalyAtRouteCount: 0,
      overclockUsedInCycle: 0
    });
    expect(
      normalizeWorksTextureState({
        acknowledgedAnomalyAtRouteCount: 8.8,
        overclockUsedInCycle: -4
      })
    ).toEqual({
      acknowledgedAnomalyAtRouteCount: 8,
      overclockUsedInCycle: 0
    });
  });

  it("opens deterministic anomaly windows without hidden reward pressure", () => {
    const state: GameState = {
      ...initialState(),
      completedRoutes: { sump_dive: 4 },
      lifetime: { ...initialState().lifetime, routes: 4 }
    };
    const anomaly = activeRouteAnomaly(state);

    expect(anomaly?.label).toBe("Deterministic route anomaly");
    expect(anomaly?.floor).toContain("No reward is lost");
    expect(anomaly?.ceiling).toContain("does not create a harvest window");
    expect(anomaly?.attention).toContain("no timer");

    const acknowledged = acknowledgeRouteAnomaly(state);
    expect(acknowledged.worksTexture.acknowledgedAnomalyAtRouteCount).toBe(4);
    expect(activeRouteAnomaly(acknowledged)).toBeNull();
  });

  it("allows one optional manual overclock per cycle with no unique reward", () => {
    const ready = {
      ...initialState(),
      cycle: 3,
      r: { ...initialState().r, scrap: 120, power: 30 }
    };
    const running = startRoute(ready, "sump_dive");
    const before = running.activeRoute?.msRemaining ?? 0;
    const preview = manualOverclockPreview(running);

    expect(preview.available).toBe(true);
    expect(preview.reason).toContain("grants no unique reward");

    const overclocked = manualOverclockRoute(running);
    expect(overclocked.activeRoute?.msRemaining).toBeLessThan(before);
    expect(overclocked.worksTexture.overclockUsedInCycle).toBe(3);
    expect(manualOverclockRoute(overclocked).activeRoute?.msRemaining).toBe(
      overclocked.activeRoute?.msRemaining
    );
  });

  it("applies the Route Duration Chamber only to the proven Sump family", () => {
    const state: GameState = {
      ...initialState(),
      worksLedger: {
        ...initialState().worksLedger,
        routeFamilyMastery: { sump: 4 }
      }
    };
    const summary = routeDurationChamberSummary(state);

    expect(summary.level).toBe(2);
    expect(routeDurationChamberMultiplier(state, ROUTES.sump_dive)).toBeLessThan(1);
    expect(routeDurationChamberMultiplier(state, ROUTES.gear_stair)).toBe(1);
    expect(routeDurationMs(state, ROUTES.sump_dive)).toBeLessThan(
      routeDurationMs(initialState(), ROUTES.sump_dive)
    );
  });
});
