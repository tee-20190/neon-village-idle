import { describe, expect, it } from "vitest";

import { initialState, toggleAutoRefinery, toggleAutoRoutes } from "./engine";
import { deriveAutomationComposerRows } from "./automationComposer";
import type { GameState } from "./types";

describe("automation composer", () => {
  it("reports existing automation rules as locked, armed, or running from their real sources", () => {
    let state: GameState = initialState();
    expect(deriveAutomationComposerRows(state).find((row) => row.id === "route_loop")?.status).toBe(
      "locked"
    );

    state = {
      ...state,
      ascension: { ...state.ascension, count: 1 },
      projects: { ...state.projects, coil_ledger: true, pumphouse_clock: true }
    };
    const armed = deriveAutomationComposerRows(state);
    expect(armed.find((row) => row.id === "route_loop")?.status).toBe("armed");
    expect(armed.find((row) => row.id === "refinery_max")?.status).toBe("armed");
    expect(armed.find((row) => row.id === "auto_patrol")?.status).toBe("armed");

    state = toggleAutoRoutes(toggleAutoRefinery(state));
    const running = deriveAutomationComposerRows(state);
    expect(running.find((row) => row.id === "route_loop")?.status).toBe("running");
    expect(running.find((row) => row.id === "refinery_max")?.status).toBe("running");
  });
});
