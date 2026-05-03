import { describe, expect, it } from "vitest";
import { PRESTIGE_REQUIREMENTS } from "../sim/balance";
import {
  completeMajorExpedition,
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
  });
});
