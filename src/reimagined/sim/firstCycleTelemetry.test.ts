import { describe, expect, it } from "vitest";

import {
  classifyFirstMajorExpeditionPacing,
  FULL_GAME_FIRST_EXPEDITION_TARGET_MS,
  PROTOTYPE_FIRST_EXPEDITION_TARGET_MS,
  summarizeFirstCycleTelemetry,
  type FirstCycleTelemetryEvent
} from "./firstCycleTelemetry";

describe("first-cycle telemetry pacing reconciliation", () => {
  it("labels current fast proof runs as prototype-compressed instead of full-game pacing", () => {
    const result = classifyFirstMajorExpeditionPacing(PROTOTYPE_FIRST_EXPEDITION_TARGET_MS.min);

    expect(result.mode).toBe("prototype-compressed");
    expect(result.verdict).toContain("prototype-compressed");
    expect(result.nextAction).toContain("full-game");
  });

  it("accepts readiness inside the 60-120 minute full-game target", () => {
    const result = classifyFirstMajorExpeditionPacing(FULL_GAME_FIRST_EXPEDITION_TARGET_MS.min);

    expect(result.mode).toBe("full-game-target");
    expect(result.verdict).toContain("60-120 minute");
  });

  it("summarizes telemetry events with reset readiness and idle time", () => {
    const events: FirstCycleTelemetryEvent[] = [
      {
        kind: "objective-transition",
        atMs: 0,
        cycle: 1,
        detail: "Pull the Hand Crank"
      },
      {
        kind: "manual-click",
        atMs: 1000,
        cycle: 1,
        detail: "Manual click 1"
      },
      {
        kind: "route-launch",
        atMs: 2000,
        cycle: 1,
        detail: "Sump launched",
        routeId: "sump_dive"
      },
      {
        kind: "route-return",
        atMs: 16_000,
        cycle: 1,
        detail: "Sump returned",
        routeId: "sump_dive"
      },
      {
        kind: "automation-toggle",
        atMs: 20_000,
        cycle: 1,
        detail: "Auto-Refinery on"
      },
      {
        kind: "reset-readiness",
        atMs: FULL_GAME_FIRST_EXPEDITION_TARGET_MS.min,
        cycle: 1,
        detail: "Major Expedition ready"
      },
      {
        kind: "ascension-complete",
        atMs: FULL_GAME_FIRST_EXPEDITION_TARGET_MS.min,
        cycle: 2,
        detail: "Major Expedition complete"
      }
    ];

    const summary = summarizeFirstCycleTelemetry(events, 12_000);

    expect(summary.objectiveTransitions).toBe(1);
    expect(summary.manualClicks).toBe(1);
    expect(summary.routeLaunches).toBe(1);
    expect(summary.routeReturns).toBe(1);
    expect(summary.automationToggles).toBe(1);
    expect(summary.resetReadinessAtMs).toBe(FULL_GAME_FIRST_EXPEDITION_TARGET_MS.min);
    expect(summary.firstAscensionAtMs).toBe(FULL_GAME_FIRST_EXPEDITION_TARGET_MS.min);
    expect(summary.idleWithoutRouteMs).toBe(12_000);
    expect(summary.pacing.mode).toBe("full-game-target");
  });
});
