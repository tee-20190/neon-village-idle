import { describe, expect, it } from "vitest";
import {
  ACHIEVEMENT_ORDER,
  ALL_ROUTE_IDS,
  RAINLINE_CONDITION_ORDER,
} from "./balance";
import {
  createEmptyRouteCompletions,
  createInitialGameState,
  getAchievementStatuses,
  syncAchievements
} from "./core";

describe("local achievement scaffold", () => {
  it("derives visible achievement status from durable and synced state", () => {
    const start = createInitialGameState();
    const progressed = syncAchievements({
      ...start,
      expeditionCount: 1,
      villageProjects: {
        completedProjectIds: ["patch-glowhouse-skylights"]
      },
      world: {
        ...start.world,
        firstRouteId: "market_alley_ruins"
      },
      prestige: {
        ...start.prestige,
        runs: 1,
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          ...Object.fromEntries(ALL_ROUTE_IDS.map((routeId) => [routeId, 1]))
        },
        memoryPrimer: {
          purchasedUpgradeIds: ["remembered_rows"]
        },
        watershed: {
          ...start.prestige.watershed,
          generation: 1,
          sealLevels: {
            ...start.prestige.watershed.sealLevels,
            gate_afterimage: 1
          }
        },
        signalArchive: {
          purchasedRecordIds: ["rainline_markers"],
          activeConditionId: null,
          completedConditionIds: [...RAINLINE_CONDITION_ORDER]
        }
      }
    });

    expect(progressed.achievements.unlockedIds).toEqual([...ACHIEVEMENT_ORDER]);
    expect(progressed.notifications[0]).toBe(
      "Achievement unlocked: Crew Home Dry."
    );
    expect(getAchievementStatuses(progressed).every((status) => status.unlocked))
      .toBe(true);
  });

  it("keeps existing achievements unlocked after transient state resets", () => {
    const start = createInitialGameState();
    const synced = syncAchievements({
      ...start,
      villageProjects: {
        completedProjectIds: ["patch-glowhouse-skylights"]
      }
    });
    const resetLikeState = {
      ...synced,
      villageProjects: {
        completedProjectIds: []
      }
    };

    expect(
      getAchievementStatuses(resetLikeState).find(
        (status) => status.id === "first_project_built"
      )?.unlocked
    ).toBe(true);
  });
});
