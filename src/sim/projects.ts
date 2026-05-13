import { PROJECT_ORDER, PROJECTS, ROUTES } from "./balance";
import {
  canAffordCosts,
  cloneState,
  markFirstOnboardingAction,
  roundState,
  spendCosts
} from "./state";
import type {
  GameState,
  ResourceId,
  RouteId,
  VillageProjectId,
  VillageProjectState
} from "./types";

const CAUSEWAY_CHIMES_ROUTE_DATA_MULTIPLIER = 1.05;

export function getAvailableVillageProjectIds(
  state: GameState
): VillageProjectId[] {
  return PROJECT_ORDER.filter((projectId) =>
    isVillageProjectUnlocked(state, projectId)
  );
}

export function isVillageProjectUnlocked(
  state: GameState,
  projectId: VillageProjectId
): boolean {
  const unlock = PROJECTS[projectId].unlock;
  if (!unlock) return true;

  const hasProject =
    unlock.project && isVillageProjectCompleted(state, unlock.project);
  const hasRouteCompletions =
    getUnlockRouteIds(unlock).some(
      (routeId) =>
        (state.prestige.currentRunRouteCompletions[routeId] ?? 0) >=
        (unlock.routeCompletions ?? 1)
    );

  return Boolean(hasProject || hasRouteCompletions);
}

function getUnlockRouteIds(
  unlock: NonNullable<(typeof PROJECTS)[VillageProjectId]["unlock"]>
): RouteId[] {
  return [
    ...(unlock.routeIds ?? []),
    ...(unlock.routeId ? [unlock.routeId] : [])
  ].filter((routeId, index, routeIds) => routeIds.indexOf(routeId) === index);
}

export function getVillageProjectLockReason(
  state: GameState,
  projectId: VillageProjectId
): string | null {
  if (isVillageProjectUnlocked(state, projectId)) return null;
  return PROJECTS[projectId].unlock?.description ?? "Project locked.";
}

export function canCompleteVillageProject(
  state: GameState,
  projectId: VillageProjectId
): boolean {
  return (
    isVillageProjectUnlocked(state, projectId) &&
    !isVillageProjectCompleted(state, projectId) &&
    canAffordCosts(state.resources, PROJECTS[projectId].cost)
  );
}

export function completeVillageProject(
  state: GameState,
  projectId: VillageProjectId
): GameState {
  if (!canCompleteVillageProject(state, projectId)) return state;

  const next = cloneState(state);
  markFirstOnboardingAction(next, "project_board");
  next.buildings.project_board.visited = true;
  const project = PROJECTS[projectId];
  spendCosts(next.resources, project.cost);
  next.villageProjects = completeVillageProjectState(
    next.villageProjects,
    projectId
  );
  next.notifications = [
    project.completionFeedLine,
    `${project.name} completed on the Rainline Commons Project Board.`,
    ...(project.unlocksRoute
      ? [`New route plotted: ${ROUTES[project.unlocksRoute].name}.`]
      : []),
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}

export function isVillageProjectCompleted(
  state: GameState,
  projectId: VillageProjectId
): boolean {
  return state.villageProjects.completedProjectIds.includes(projectId);
}

export function getProjectAdjustedRouteRewardAmount(
  state: GameState,
  resource: ResourceId,
  amount: number
): number {
  if (
    resource === "routeData" &&
    isVillageProjectCompleted(state, "tune-causeway-wind-chimes")
  ) {
    return Math.floor(amount * CAUSEWAY_CHIMES_ROUTE_DATA_MULTIPLIER);
  }

  return amount;
}

function completeVillageProjectState(
  projects: VillageProjectState,
  projectId: VillageProjectId
): VillageProjectState {
  const completedProjectIds = new Set(projects.completedProjectIds);
  completedProjectIds.add(projectId);
  return {
    completedProjectIds: PROJECT_ORDER.filter((id) => completedProjectIds.has(id))
  };
}
