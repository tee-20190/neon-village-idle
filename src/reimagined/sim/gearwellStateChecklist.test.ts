import { describe, expect, it } from "vitest";

import { PROJECT_ORDER, ROUTES, ROUTE_ORDER } from "./content";
import { gearwellStateChecklist } from "./gearwellStateChecklist";
import { initialState, startRoute } from "./engine";
import type { GameState } from "./types";

describe("Gearwell state checklist", () => {
  it("covers every route, project, and the Major Expedition reset with stage hooks", () => {
    const checklist = gearwellStateChecklist(initialState());
    const routeMarks = new Map(
      checklist.marks
        .filter((mark) => mark.kind === "route")
        .map((mark) => [mark.id.replace("route:", ""), mark])
    );

    expect(checklist.routeCount).toBe(ROUTE_ORDER.length);
    expect(checklist.projectCount).toBe(PROJECT_ORDER.length);
    expect(checklist.resetCount).toBe(2);
    expect(checklist.complete).toBe(true);

    for (const routeId of ROUTE_ORDER) {
      expect(routeMarks.get(routeId)?.hook).toBe(ROUTES[routeId].visualStateHook);
    }
    expect(checklist.marks.map((mark) => mark.id)).toContain("reset:major-expedition");
    expect(checklist.marks.map((mark) => mark.id)).toContain("reset:watershed");
  });

  it("derives active, lit, ready, and reset marks from game state", () => {
    const base = fundedState({
      ...initialState(),
      completedRoutes: { sump_dive: 2, gear_stair: 2 },
      projects: { route_memory: true },
      ascension: { count: 1, perks: {}, turns: 1 }
    });
    const state = startRoute(base, "switchback_relay");
    const marks = new Map(gearwellStateChecklist(state).marks.map((mark) => [mark.id, mark]));

    expect(marks.get("route:sump_dive")?.status).toBe("lit");
    expect(marks.get("route:pressure_drain")?.status).toBe("ready");
    expect(marks.get("route:switchback_relay")?.status).toBe("active");
    expect(marks.get("project:route_memory")?.status).toBe("lit");
    expect(marks.get("reset:major-expedition")?.status).toBe("lit");
    expect(marks.get("reset:watershed")?.status).toBe("dark");
  });
});

function fundedState(base: GameState): GameState {
  return {
    ...base,
    r: {
      ...base.r,
      scrap: 2_000,
      power: 800,
      light: 200,
      charge: 500,
      height: 260,
      insight: 80
    }
  };
}
