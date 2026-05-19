import { STARTER_ROUTE_IDS } from "./balance";
import { cloneState, roundState } from "./state";
import type { GameState, RouteId } from "./types";

export const PRESSURE_ASSISTED_PRESS_STEAM_COST = 1;
export const PRESSURE_ASSISTED_PRESS_DISCOUNT = 0.25;
export const PUMPHOUSE_VALVE_BASE_COST = 5;
export const PUMPHOUSE_VALVE_COST_PER_LEVEL = 5;

export interface PumphouseRouteReturnResult {
  readonly state: GameState;
  readonly steamGained: number;
  readonly notes: string[];
}

export interface PumphouseValvePreview {
  readonly currentLevel: number;
  readonly nextLevel: number;
  readonly cost: number;
  readonly canUpgrade: boolean;
  readonly missingSteam: number;
  readonly currentRouteSteamBonus: number;
  readonly nextRouteSteamBonus: number;
}

const STARTER_ROUTE_SET = new Set<RouteId>(STARTER_ROUTE_IDS);

export function getRouteSteamReward(state: GameState, routeId: RouteId): number {
  const baseReward = STARTER_ROUTE_SET.has(routeId) ? 2 : 3;
  return baseReward + Math.max(0, state.works.pumphouse.pressureValveLevel);
}

export function applyPumphouseRouteReturn(
  state: GameState,
  routeId: RouteId
): PumphouseRouteReturnResult {
  const steamGained = getRouteSteamReward(state, routeId);
  if (steamGained <= 0) {
    return { state, steamGained: 0, notes: [] };
  }

  const next = cloneState(state);
  const wasUnlocked = next.works.pumphouse.unlocked;
  next.resources.steam += steamGained;
  next.works.pumphouse.unlocked = true;
  next.works.surfaces.pumphouse = {
    ...next.works.surfaces.pumphouse,
    unlocked: true
  };
  next.works.pumphouse.lastPressureSource = `Route return: ${routeId}`;

  return {
    state: roundState(next),
    steamGained,
    notes: [
      wasUnlocked
        ? `The Pumphouse stored ${steamGained} Steam from the returning route.`
        : `The Pumphouse woke on the route return and stored ${steamGained} Steam.`
    ]
  };
}

export function getPumphouseValveCost(state: GameState): number {
  return (
    PUMPHOUSE_VALVE_BASE_COST +
    state.works.pumphouse.pressureValveLevel * PUMPHOUSE_VALVE_COST_PER_LEVEL
  );
}

export function getPumphouseValvePreview(
  state: GameState
): PumphouseValvePreview {
  const cost = getPumphouseValveCost(state);
  const currentLevel = state.works.pumphouse.pressureValveLevel;
  return {
    currentLevel,
    nextLevel: currentLevel + 1,
    cost,
    canUpgrade: state.resources.steam >= cost,
    missingSteam: Math.max(0, cost - state.resources.steam),
    currentRouteSteamBonus: currentLevel,
    nextRouteSteamBonus: currentLevel + 1
  };
}

export function upgradePumphouseValve(state: GameState): GameState {
  if (!state.works.pumphouse.unlocked) return state;
  const preview = getPumphouseValvePreview(state);
  if (!preview.canUpgrade) return state;

  const next = cloneState(state);
  next.resources.steam -= preview.cost;
  next.works.pumphouse.pressureValveLevel += 1;
  next.works.pumphouse.lifetimeSteamSpent += preview.cost;
  next.works.pumphouse.lastPressureSource = "Pressure valve upgrade";
  next.notifications = [
    `Pumphouse valve raised to level ${next.works.pumphouse.pressureValveLevel}; future route returns store +${next.works.pumphouse.pressureValveLevel} Steam.`,
    ...next.notifications
  ].slice(0, 8);
  return roundState(next);
}
