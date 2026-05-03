import { describe, expect, it } from "vitest";
import {
  ARCHIVE_DEPARTURE_ROUTE_MEMORY_BONUS,
  PRESTIGE_REQUIREMENTS
} from "./balance";
import {
  createEmptyRouteCompletions,
  createInitialGameState,
  getMajorExpeditionReadiness
} from "./core";
import type {
  GameState,
  MajorExpeditionChecklistItem,
  ResourceId,
  VillageProjectId
} from "./types";

describe("prestige readiness contracts", () => {
  it("readiness checklist reports incomplete requirements correctly", () => {
    const readiness = getMajorExpeditionReadiness(createInitialGameState());

    expect(readiness.isReady).toBe(false);
    expect(checklistItem(readiness.checklist, "routeData")).toMatchObject({
      label: "Later-run path: Route Data collected",
      current: 0,
      required: PRESTIGE_REQUIREMENTS.routeData,
      complete: false
    });
    expect(checklistItem(readiness.checklist, "blueprints")).toMatchObject({
      label: "Later-run path: blueprints recovered",
      current: 0,
      required: PRESTIGE_REQUIREMENTS.blueprints,
      complete: false
    });
    expect(
      checklistItem(readiness.checklist, "oldArcologyDoorCompletions")
    ).toMatchObject({
      label: "First launch path: Old Arcology Door completions",
      current: 0,
      required: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions,
      complete: false
    });
    expect(
      checklistItem(readiness.checklist, "archiveDeparturePlans")
    ).toMatchObject({
      current: false,
      required: true,
      complete: false
    });
  });

  it("readiness checklist reports complete requirements correctly", () => {
    const completedProjectIds: VillageProjectId[] = [
      "patch-glowhouse-skylights",
      "rig-lantern-gate-beacon",
      "map-the-switchyard",
      "archive-departure-plans"
    ];
    const state = {
      ...withResources(createInitialGameState(), {
        routeData: PRESTIGE_REQUIREMENTS.routeData
      }),
      villageProjects: { completedProjectIds },
      prestige: {
        ...createInitialGameState().prestige,
        runs: 1,
        currentRunBlueprints: PRESTIGE_REQUIREMENTS.blueprints,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };

    const readiness = getMajorExpeditionReadiness(state);

    expect(readiness.isReady).toBe(true);
    expect(readiness.checklist.every((item) => item.complete)).toBe(true);
  });

  it("does not let route data or blueprints unlock the first Major Expedition", () => {
    const state = {
      ...withResources(createInitialGameState(), {
        routeData: PRESTIGE_REQUIREMENTS.routeData
      }),
      prestige: {
        ...createInitialGameState().prestige,
        currentRunBlueprints: PRESTIGE_REQUIREMENTS.blueprints
      }
    };

    const readiness = getMajorExpeditionReadiness(state);

    expect(readiness.isReady).toBe(false);
    expect(checklistItem(readiness.checklist, "routeData")).toMatchObject({
      label: "Later-run path: Route Data collected",
      current: PRESTIGE_REQUIREMENTS.routeData,
      complete: false
    });
    expect(checklistItem(readiness.checklist, "blueprints")).toMatchObject({
      label: "Later-run path: blueprints recovered",
      current: PRESTIGE_REQUIREMENTS.blueprints,
      complete: false
    });
  });

  it("uses Old Arcology Door completions as the deterministic first readiness path", () => {
    const state = {
      ...createInitialGameState(),
      prestige: {
        ...createInitialGameState().prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };

    const readiness = getMajorExpeditionReadiness(state);

    expect(readiness.isReady).toBe(true);
    expect(
      checklistItem(readiness.checklist, "oldArcologyDoorCompletions")
    ).toMatchObject({
      complete: true
    });
  });

  it("Archive Departure Plans affects reward preview and readiness display", () => {
    const ready = {
      ...createInitialGameState(),
      prestige: {
        ...createInitialGameState().prestige,
        currentRunRouteCompletions: {
          ...createEmptyRouteCompletions(),
          old_arcology_door: PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions
        }
      }
    };
    const archived = {
      ...ready,
      villageProjects: {
        completedProjectIds: [
          "patch-glowhouse-skylights",
          "rig-lantern-gate-beacon",
          "map-the-switchyard",
          "archive-departure-plans"
        ] as VillageProjectId[]
      }
    };

    const readyPreview = routeMemoryPreview(ready);
    const archivedReadiness = getMajorExpeditionReadiness(archived);

    expect(routeMemoryPreview(archived)).toBe(
      readyPreview + ARCHIVE_DEPARTURE_ROUTE_MEMORY_BONUS
    );
    expect(
      checklistItem(archivedReadiness.checklist, "archiveDeparturePlans")
    ).toMatchObject({
      current: true,
      complete: true
    });
  });
});

function withResources(
  state: GameState,
  resources: Partial<Record<ResourceId, number>>
): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      ...resources
    }
  };
}

function checklistItem(
  checklist: MajorExpeditionChecklistItem[],
  id: string
): MajorExpeditionChecklistItem {
  const item = checklist.find((entry) => entry.id === id);
  expect(item).toBeDefined();
  return item as MajorExpeditionChecklistItem;
}

function routeMemoryPreview(state: GameState): number {
  const reward = getMajorExpeditionReadiness(state).rewardPreview.find(
    (entry) => entry.resource === "routeMemory"
  );
  expect(reward).toBeDefined();
  return reward?.amount ?? 0;
}
