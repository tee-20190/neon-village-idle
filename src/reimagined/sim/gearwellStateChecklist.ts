import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  PROJECT_ORDER,
  PROJECTS,
  ROUTES,
  ROUTE_ORDER
} from "./content";
import { effectiveRouteCost } from "./infrastructure";
import type { GameState, ResourceId, Resources, RouteDef } from "./types";

export type GearwellStageMarkKind = "route" | "project" | "reset";
export type GearwellStageMarkStatus = "dark" | "ready" | "active" | "lit";

export interface GearwellStageMark {
  id: string;
  kind: GearwellStageMarkKind;
  label: string;
  hook: string;
  status: GearwellStageMarkStatus;
  source: string;
}

export interface GearwellStateChecklist {
  marks: GearwellStageMark[];
  routeCount: number;
  projectCount: number;
  resetCount: number;
  complete: boolean;
}

const PROJECT_STAGE_HOOKS: Record<string, string> = {
  pumphouse_clock: "stage.project.pumphouse-clock",
  coil_ledger: "stage.project.coil-ledger",
  gearwell_window: "stage.project.gearwell-window",
  pressure_throttle: "stage.project.pressure-throttle",
  route_memory: "stage.project.route-memory",
  charge_condenser: "stage.project.charge-condenser"
};

export function gearwellStateChecklist(state: GameState): GearwellStateChecklist {
  const routeMarks = ROUTE_ORDER.map((routeId) => routeStageMark(state, routeId));
  const projectMarks = PROJECT_ORDER.map((projectId) => projectStageMark(state, projectId));
  const resetMarks = [majorExpeditionStageMark(state), watershedStageMark(state)];
  const marks = [...routeMarks, ...projectMarks, ...resetMarks];

  return {
    marks,
    routeCount: routeMarks.length,
    projectCount: projectMarks.length,
    resetCount: resetMarks.length,
    complete: marks.every((mark) => mark.hook.startsWith("stage."))
  };
}

function routeStageMark(state: GameState, routeId: string): GearwellStageMark {
  const route = ROUTES[routeId];
  const completed = state.completedRoutes[routeId] ?? 0;
  return {
    id: `route:${routeId}`,
    kind: "route",
    label: route?.label ?? routeId,
    hook: route?.visualStateHook ?? "stage.route.missing",
    status:
      state.activeRoute?.routeId === routeId
        ? "active"
        : completed > 0
          ? "lit"
          : route && canStartRouteFromState(state, route)
            ? "ready"
            : "dark",
    source: completed > 0
      ? `${completed} filed return${completed === 1 ? "" : "s"}`
      : route?.bottleneckText ?? "Route registry missing"
  };
}

function projectStageMark(state: GameState, projectId: string): GearwellStageMark {
  const project = PROJECTS[projectId];
  return {
    id: `project:${projectId}`,
    kind: "project",
    label: project?.label ?? projectId,
    hook: PROJECT_STAGE_HOOKS[projectId] ?? `stage.project.${projectId}`,
    status: state.projects[projectId]
      ? "lit"
      : project && canBuildProjectFromState(state, projectId)
        ? "ready"
        : "dark",
    source: project?.description ?? "Project registry missing"
  };
}

function majorExpeditionStageMark(state: GameState): GearwellStageMark {
  const ready =
    state.r.charge >= ASCEND_CHARGE_THRESHOLD &&
    state.r.height >= ASCEND_HEIGHT_THRESHOLD &&
    state.r.insight >= ASCEND_INSIGHT_THRESHOLD;
  return {
    id: "reset:major-expedition",
    kind: "reset",
    label: "Major Expedition",
    hook: "stage.reset.major-expedition",
    status: state.ascension.count > 0 ? "lit" : ready ? "ready" : "dark",
    source: state.ascension.count > 0
      ? `${state.ascension.count} completed`
      : "Charge, Height, and Insight reset threshold"
  };
}

function watershedStageMark(state: GameState): GearwellStageMark {
  return {
    id: "reset:watershed",
    kind: "reset",
    label: "Watershed",
    hook: "stage.reset.watershed",
    status: state.watershed.count > 0 ? "lit" : "dark",
    source: state.watershed.count > 0
      ? `${state.watershed.count} completed`
      : "Second prestige proof waits on route families, Seals, and Major Expeditions"
  };
}

function canStartRouteFromState(state: GameState, route: RouteDef): boolean {
  if (!isRouteUnlockedFromState(state, route)) return false;
  return canAffordCost(state.r, effectiveRouteCost(state, route.cost, route));
}

function isRouteUnlockedFromState(state: GameState, route: RouteDef): boolean {
  const resourceUnlocked =
    route.unlockResource === null || state.r[route.unlockResource] >= route.unlockAmount;
  const routeProofUnlocked =
    !route.unlockRouteId ||
    (state.completedRoutes[route.unlockRouteId] ?? 0) >= (route.unlockRouteReturns ?? 1);
  return resourceUnlocked && routeProofUnlocked;
}

function canBuildProjectFromState(state: GameState, projectId: string): boolean {
  const project = PROJECTS[projectId];
  if (!project || state.projects[projectId]) return false;
  if (project.unlockResource && state.r[project.unlockResource] < project.unlockAmount) {
    return false;
  }
  return canAffordCost(state.r, project.cost);
}

function canAffordCost(resources: Resources, cost: Partial<Resources>): boolean {
  return Object.entries(cost).every(
    ([resource, amount]) => resources[resource as ResourceId] >= (amount ?? 0)
  );
}
