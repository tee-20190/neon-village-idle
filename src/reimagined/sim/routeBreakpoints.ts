import { ROUTE_BREAKPOINTS } from "./content";
import type { GameState, Resources, RouteBreakpointDef } from "./types";

export interface RouteBreakpointForecast {
  id: string;
  kind: RouteBreakpointDef["kind"];
  label: string;
  current: number;
  target: number;
  after: number;
  progress: number;
  forecastProgress: number;
  beforeText: string;
  afterText: string;
  effectText: string;
}

export function routeMemoryCount(state: GameState): number {
  return Object.values(state.completedRoutes).reduce(
    (total, count) => total + Math.max(0, count ?? 0),
    0
  );
}

export function isRouteBreakpointUnlocked(
  state: GameState,
  breakpoint: RouteBreakpointDef
): boolean {
  return routeBreakpointCurrent(state, breakpoint) >= breakpoint.threshold;
}

export function nextRouteBreakpointForRoute(
  state: GameState,
  routeId: string
): RouteBreakpointForecast | null {
  const candidates = ROUTE_BREAKPOINTS
    .filter((breakpoint) => !isRouteBreakpointUnlocked(state, breakpoint))
    .filter(
      (breakpoint) =>
        breakpoint.routeId === routeId ||
        (breakpoint.kind === "routeMemory" && state.projects.coil_ledger)
    )
    .map((breakpoint) => routeBreakpointForecast(state, routeId, breakpoint));

  candidates.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "routeReturns" ? -1 : 1;
    return a.target - b.target || b.forecastProgress - a.forecastProgress;
  });

  return candidates[0] ?? null;
}

export function routeBreakpointsCrossedByReturn(
  state: GameState,
  routeId: string
): RouteBreakpointDef[] {
  const routeReturns = state.completedRoutes[routeId] ?? 0;
  const memory = routeMemoryCount(state);
  return ROUTE_BREAKPOINTS.filter((breakpoint) => {
    if (breakpoint.kind === "routeReturns") {
      return breakpoint.routeId === routeId && breakpoint.threshold === routeReturns;
    }
    return state.projects.coil_ledger && breakpoint.threshold === memory;
  });
}

export function routeRewardBreakpointPatch(
  state: GameState,
  routeId: string
): Partial<Resources> {
  const patch: Partial<Resources> = {};
  for (const breakpoint of activeBreakpointsForRoute(state, routeId)) {
    if (breakpoint.effect.type !== "addRouteReward") continue;
    const resource = breakpoint.effect.resource;
    patch[resource] = (patch[resource] ?? 0) + breakpoint.effect.amount;
  }
  return patch;
}

export function routeDurationBreakpointMultiplier(
  state: GameState,
  routeId: string
): number {
  return activeBreakpointsForRoute(state, routeId).reduce((mult, breakpoint) => {
    return breakpoint.effect.type === "routeDurationMultiplier"
      ? mult * breakpoint.effect.multiplier
      : mult;
  }, 1);
}

export function routeReserveBreakpointMultiplier(state: GameState): number {
  if (!state.projects.coil_ledger) return 1;
  return ROUTE_BREAKPOINTS
    .filter((breakpoint) => breakpoint.kind === "routeMemory")
    .filter((breakpoint) => isRouteBreakpointUnlocked(state, breakpoint))
    .reduce((mult, breakpoint) => {
      return breakpoint.effect.type === "routeReserveMultiplier"
        ? mult * breakpoint.effect.multiplier
        : mult;
    }, 1);
}

function activeBreakpointsForRoute(
  state: GameState,
  routeId: string
): RouteBreakpointDef[] {
  return ROUTE_BREAKPOINTS
    .filter((breakpoint) => breakpoint.routeId === routeId)
    .filter((breakpoint) => isRouteBreakpointUnlocked(state, breakpoint));
}

function routeBreakpointForecast(
  state: GameState,
  routeId: string,
  breakpoint: RouteBreakpointDef
): RouteBreakpointForecast {
  const current = routeBreakpointCurrent(state, breakpoint);
  const after =
    current +
    (breakpoint.routeId === routeId || breakpoint.kind === "routeMemory" ? 1 : 0);
  return {
    id: breakpoint.id,
    kind: breakpoint.kind,
    label: breakpoint.label,
    current,
    target: breakpoint.threshold,
    after,
    progress: clamp01(current / Math.max(1, breakpoint.threshold)),
    forecastProgress: clamp01(after / Math.max(1, breakpoint.threshold)),
    beforeText: breakpoint.beforeText,
    afterText: breakpoint.afterText,
    effectText: breakpoint.effectText
  };
}

function routeBreakpointCurrent(
  state: GameState,
  breakpoint: RouteBreakpointDef
): number {
  if (breakpoint.kind === "routeMemory") return routeMemoryCount(state);
  return breakpoint.routeId ? state.completedRoutes[breakpoint.routeId] ?? 0 : 0;
}

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}
