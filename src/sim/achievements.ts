import {
  ACHIEVEMENTS,
  ACHIEVEMENT_ORDER,
  ALL_ROUTE_IDS,
  RAINLINE_CONDITION_ORDER,
  WATERSHED_ORDER
} from "./balance";
import type {
  AchievementId,
  AchievementStatus,
  GameState
} from "./types";

export function getAchievementStatuses(state: GameState): AchievementStatus[] {
  const unlockedIds = new Set(state.achievements.unlockedIds);
  return ACHIEVEMENT_ORDER.map((achievementId) => ({
    ...ACHIEVEMENTS[achievementId],
    unlocked:
      unlockedIds.has(achievementId) ||
      isAchievementCriteriaMet(state, achievementId)
  }));
}

export function syncAchievements(state: GameState): GameState {
  const currentUnlockedIds = new Set(state.achievements.unlockedIds);
  const nextUnlockedIds = new Set(currentUnlockedIds);

  for (const achievementId of ACHIEVEMENT_ORDER) {
    if (isAchievementCriteriaMet(state, achievementId)) {
      nextUnlockedIds.add(achievementId);
    }
  }

  const orderedUnlockedIds = ACHIEVEMENT_ORDER.filter((achievementId) =>
    nextUnlockedIds.has(achievementId)
  );
  if (sameAchievementIds(state.achievements.unlockedIds, orderedUnlockedIds)) {
    return state;
  }

  const newlyUnlockedIds = orderedUnlockedIds.filter(
    (achievementId) => !currentUnlockedIds.has(achievementId)
  );
  const achievementNotifications = newlyUnlockedIds.map(
    (achievementId) => `Achievement unlocked: ${ACHIEVEMENTS[achievementId].name}.`
  );

  return {
    ...state,
    achievements: {
      unlockedIds: orderedUnlockedIds
    },
    notifications: [
      ...achievementNotifications,
      ...state.notifications
    ].slice(0, 8)
  };
}

function sameAchievementIds(
  current: readonly AchievementId[],
  next: readonly AchievementId[]
): boolean {
  return (
    current.length === next.length &&
    current.every((id, index) => id === next[index])
  );
}

function isAchievementCriteriaMet(
  state: GameState,
  achievementId: AchievementId
): boolean {
  switch (achievementId) {
    case "first_crew_home":
      return state.expeditionCount >= 1;
    case "first_project_built":
      return state.villageProjects.completedProjectIds.length >= 1;
    case "first_major_expedition":
      return state.prestige.runs >= 1;
    case "route_memory_learned":
      return state.prestige.memoryPrimer.purchasedUpgradeIds.length >= 1;
    case "first_archive_record":
      return state.prestige.signalArchive.purchasedRecordIds.length >= 1;
    case "first_rainline_condition":
      return state.prestige.signalArchive.completedConditionIds.length >= 1;
    case "all_rainline_conditions":
      return RAINLINE_CONDITION_ORDER.every((conditionId) =>
        state.prestige.signalArchive.completedConditionIds.includes(conditionId)
      );
    case "first_watershed":
      return state.prestige.watershed.generation >= 1;
    case "first_watershed_mark_spent":
      return WATERSHED_ORDER.some(
        (sealId) => (state.prestige.watershed.sealLevels[sealId] ?? 0) > 0
      );
    case "all_routes_logged":
      return ALL_ROUTE_IDS.every(
        (routeId) => state.prestige.lifetimeRouteCompletions[routeId] > 0
      );
    case "causeway_signal":
      return state.prestige.lifetimeRouteCompletions.signal_lantern_causeway > 0;
    case "greenline_postcard":
      return (
        state.prestige.watershed.generation >= 1 &&
        state.world.firstRouteId !== null
      );
  }
}
