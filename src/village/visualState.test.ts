import { describe, expect, it } from "vitest";
import { PRESTIGE_REQUIREMENTS } from "../sim/balance";
import {
  completeMajorExpedition,
  completeVillageProject,
  createEmptyRouteCompletions,
  createInitialGameState
} from "../sim/core";
import { getVillageVisualState } from "./visualState";

describe("village visual state", () => {
  it("exposes visible post-prestige state to the renderer", () => {
    const start = createInitialGameState();
    const ready = {
      ...start,
      resources: {
        ...start.resources,
        routeData: PRESTIGE_REQUIREMENTS.routeData
      },
      prestige: {
        ...start.prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };

    const prestiged = completeMajorExpedition(ready);
    const visualState = getVillageVisualState(prestiged);

    expect(visualState.prestigeRuns).toBe(1);
    expect(visualState.routeMemory).toBeGreaterThan(0);
    expect(visualState.walkingMoment).toContain("return marker");
  });

  it("exposes project-stage walking payoff copy for the renderer", () => {
    const start = createInitialGameState();
    const projectReady = {
      ...start,
      resources: {
        ...start.resources,
        biomass: 600,
        scrap: 65
      },
      prestige: {
        ...start.prestige,
        currentRunRouteCompletions: {
          ...start.prestige.currentRunRouteCompletions,
          market_alley_ruins: 1
        },
        lifetimeRouteCompletions: {
          ...start.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        }
      }
    };

    const patched = completeVillageProject(
      projectReady,
      "patch-glowhouse-skylights"
    );
    const visualState = getVillageVisualState(patched);

    expect(visualState.projects["patch-glowhouse-skylights"].completed).toBe(
      true
    );
    expect(visualState.walkingMoment).toContain("Patched Glowhouse skylights");
  });

  it("derives every civic project presentation flag from sim state", () => {
    const start = createInitialGameState();
    const projectReady = {
      ...start,
      resources: {
        ...start.resources,
        biomass: 600,
        scrap: 65,
        routeData: 95,
        blueprints: 2
      },
      prestige: {
        ...start.prestige,
        currentRunBlueprints: 2,
        currentRunRouteCompletions: {
          ...start.prestige.currentRunRouteCompletions,
          market_alley_ruins: 1
        },
        lifetimeRouteCompletions: {
          ...start.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        }
      }
    };

    const patched = completeVillageProject(
      projectReady,
      "patch-glowhouse-skylights"
    );
    const beaconed = completeVillageProject(
      {
        ...patched,
        resources: { ...patched.resources, scrap: 70, routeData: 10 }
      },
      "rig-lantern-gate-beacon"
    );
    const mapped = completeVillageProject(
      {
        ...beaconed,
        resources: { ...beaconed.resources, scrap: 80, routeData: 10 }
      },
      "map-the-switchyard"
    );
    const archived = completeVillageProject(
      {
        ...mapped,
        resources: { ...mapped.resources, blueprints: 2, routeData: 75 }
      },
      "archive-departure-plans"
    );

    const visualState = getVillageVisualState(archived);

    expect(
      Object.values(visualState.projects).every((project) => project.completed)
    ).toBe(true);
    expect(visualState.projectBoardTier).toBe(3);
    expect(visualState.walkingMoment).toContain("Board archive");
  });
});
