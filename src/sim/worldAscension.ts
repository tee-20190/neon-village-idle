import { ALL_ROUTE_IDS, ROUTES } from "./balance";
import { cloneState, roundState } from "./state";
import type { GameState, RouteId } from "./types";

export type FirstRouteChoiceSort = "name" | "clears";

export interface FirstRouteChoiceOption {
  readonly routeId: RouteId;
  readonly name: string;
  readonly glyph: string;
  readonly clearCount: number;
}

export function getFirstRouteChoiceOptions(
  state: GameState,
  sort: FirstRouteChoiceSort = "name"
): FirstRouteChoiceOption[] {
  const options = ALL_ROUTE_IDS.flatMap((routeId) => {
    const clearCount = state.prestige.lifetimeRouteCompletions[routeId] ?? 0;
    if (clearCount <= 0) return [];
    const route = ROUTES[routeId];
    return [
      {
        routeId,
        name: route.name,
        glyph: route.glyph,
        clearCount
      }
    ];
  });

  return options.sort((left, right) => {
    if (sort === "clears" && left.clearCount !== right.clearCount) {
      return right.clearCount - left.clearCount;
    }
    return left.name.localeCompare(right.name);
  });
}

export function canChooseFirstRoute(
  state: GameState,
  routeId: RouteId
): boolean {
  return (
    state.world.firstRouteId === null &&
    (state.prestige.lifetimeRouteCompletions[routeId] ?? 0) > 0
  );
}

export function chooseFirstRoute(state: GameState, routeId: RouteId): GameState {
  if (!canChooseFirstRoute(state, routeId)) return state;

  const route = ROUTES[routeId];
  const next = cloneState(state);
  next.world = {
    ...next.world,
    firstRouteId: routeId
  };
  next.notifications = [
    `First route set: ${route.name}. The Rainline Atlas keeps that first path pinned.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}
