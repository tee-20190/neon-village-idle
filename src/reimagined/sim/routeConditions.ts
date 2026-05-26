import { ROUTES } from "./content";
import type {
  GameState,
  ResourceId,
  Resources,
  RouteConditionId,
  RouteConditionState,
  RouteDef,
  RouteFamilyId,
  RouteLoadoutEffects
} from "./types";

export interface RouteConditionDef {
  id: RouteConditionId;
  label: string;
  family: RouteFamilyId;
  ruleText: string;
  rewardText: string;
  unlockText: string;
  unlock: (state: GameState) => boolean;
  routeCostMultiplier?: number;
  routeDurationMultiplier?: number;
  routeRewardMultipliers?: Partial<Record<ResourceId, number>>;
  manualCrankDisabled?: boolean;
  doublesLoadoutEffects?: boolean;
  seal: {
    label: string;
    effectText: string;
    routeDurationMultiplier?: number;
    lightSoftCapBonus?: number;
  };
}

export interface RouteConditionRow {
  id: RouteConditionId;
  label: string;
  status: "locked" | "ready" | "active" | "sealed";
  family: RouteFamilyId;
  ruleText: string;
  rewardText: string;
  unlockText: string;
  sealText: string;
}

export function createInitialRouteConditionState(): RouteConditionState {
  return {
    activeId: null,
    completed: {},
    seals: {}
  };
}

export function normalizeRouteConditionState(raw: unknown): RouteConditionState {
  const fresh = createInitialRouteConditionState();
  if (!raw || typeof raw !== "object") return fresh;
  const data = raw as Partial<RouteConditionState>;
  const activeId = isRouteConditionId(data.activeId) ? data.activeId : null;
  return {
    activeId,
    completed: normalizeConditionRecord(data.completed),
    seals: normalizeSealRecord(data.seals)
  };
}

export const ROUTE_CONDITIONS: Record<RouteConditionId, RouteConditionDef> = {
  blackout: {
    id: "blackout",
    label: "Blackout",
    family: "riser",
    ruleText: "Light rewards from Riser routes are heavily reduced and route time is longer.",
    rewardText: "Blackout Seal raises the Light soft-cap tier.",
    unlockText: "Requires Route Memory, Coil Ledger, and a filed Riser Echo return.",
    unlock: (state) =>
      state.ascension.count >= 1 &&
      Boolean(state.projects.coil_ledger) &&
      Boolean(state.projects.route_memory) &&
      (state.completedRoutes.riser_echo ?? 0) > 0,
    routeDurationMultiplier: 1.12,
    routeRewardMultipliers: { light: 0.35 },
    seal: {
      label: "Blackout Seal",
      effectText: "+1 Light soft-cap tier.",
      lightSoftCapBonus: 1
    }
  },
  no_crank: {
    id: "no_crank",
    label: "No Crank",
    family: "sump",
    ruleText: "Manual crank is disabled while the Condition is active.",
    rewardText: "No-Crank Seal compresses Sump route timers.",
    unlockText: "Requires a Major Expedition and Coil Ledger.",
    unlock: (state) => state.ascension.count >= 1 && Boolean(state.projects.coil_ledger),
    manualCrankDisabled: true,
    routeDurationMultiplier: 1.06,
    seal: {
      label: "No-Crank Seal",
      effectText: "-4% Sump route duration.",
      routeDurationMultiplier: 0.96
    }
  },
  heavy_gear: {
    id: "heavy_gear",
    label: "Heavy Gear",
    family: "gear",
    ruleText: "Gear route launch costs are higher, but equipment effects count double.",
    rewardText: "Heavy Gear Seal compresses Gear route timers.",
    unlockText: "Requires two filed Gear Stair returns after the first Major Expedition.",
    unlock: (state) =>
      state.ascension.count >= 1 &&
      Boolean(state.projects.coil_ledger) &&
      (state.completedRoutes.gear_stair ?? 0) >= 2,
    routeCostMultiplier: 1.35,
    doublesLoadoutEffects: true,
    seal: {
      label: "Heavy Gear Seal",
      effectText: "-4% Gear route duration.",
      routeDurationMultiplier: 0.96
    }
  },
  quiet_refinery: {
    id: "quiet_refinery",
    label: "Quiet Refinery",
    family: "riser",
    ruleText: "Charge rewards are lower; route duration is shorter.",
    rewardText: "Quiet Refinery Seal compresses Riser route timers.",
    unlockText: "Requires Charge Condenser or a Crown Intake return.",
    unlock: (state) =>
      state.ascension.count >= 1 &&
      Boolean(state.projects.coil_ledger) &&
      (Boolean(state.projects.charge_condenser) || (state.completedRoutes.crown_intake ?? 0) > 0),
    routeDurationMultiplier: 0.92,
    routeRewardMultipliers: { charge: 0.7 },
    seal: {
      label: "Quiet Refinery Seal",
      effectText: "-3% Riser route duration.",
      routeDurationMultiplier: 0.97
    }
  },
  thin_air: {
    id: "thin_air",
    label: "Thin Air",
    family: "crown",
    ruleText: "Crown routes take longer and pay less Height.",
    rewardText: "Thin Air Seal compresses Crown route timers.",
    unlockText: "Requires a filed Crown Intake return.",
    unlock: (state) =>
      state.ascension.count >= 1 &&
      Boolean(state.projects.coil_ledger) &&
      (state.completedRoutes.crown_intake ?? 0) > 0,
    routeDurationMultiplier: 1.18,
    routeRewardMultipliers: { height: 0.72 },
    seal: {
      label: "Thin Air Seal",
      effectText: "-5% Crown route duration.",
      routeDurationMultiplier: 0.95
    }
  }
};

export const ROUTE_CONDITION_ORDER: RouteConditionId[] = [
  "no_crank",
  "heavy_gear",
  "blackout",
  "quiet_refinery",
  "thin_air"
];

export function routeConditionRows(state: GameState): RouteConditionRow[] {
  return ROUTE_CONDITION_ORDER.map((id) => {
    const def = ROUTE_CONDITIONS[id];
    return {
      id,
      label: def.label,
      status: conditionStatus(state, id),
      family: def.family,
      ruleText: def.ruleText,
      rewardText: def.rewardText,
      unlockText: def.unlockText,
      sealText: def.seal.effectText
    };
  });
}

export function activateRouteCondition(state: GameState, id: RouteConditionId): GameState {
  const def = ROUTE_CONDITIONS[id];
  if (!def || !def.unlock(state) || state.conditions.completed[id]) return state;
  return {
    ...state,
    conditions: {
      ...state.conditions,
      activeId: id
    }
  };
}

export function clearActiveRouteCondition(state: GameState): GameState {
  if (!state.conditions.activeId) return state;
  return {
    ...state,
    conditions: {
      ...state.conditions,
      activeId: null
    }
  };
}

export function completeActiveConditionForRoute(
  state: GameState,
  routeId: string
): GameState {
  const activeId = state.conditions.activeId;
  if (!activeId || state.conditions.completed[activeId]) return state;
  const def = ROUTE_CONDITIONS[activeId];
  const route = ROUTES[routeId];
  if (!def || !route || !conditionAppliesToRoute(def, route)) return state;
  return {
    ...state,
    conditions: {
      activeId: null,
      completed: {
        ...state.conditions.completed,
        [activeId]: true
      },
      seals: {
        ...state.conditions.seals,
        [activeId]: (state.conditions.seals[activeId] ?? 0) + 1
      }
    }
  };
}

export function routeConditionCostMultiplier(state: GameState, route: RouteDef): number {
  const def = activeConditionForRoute(state, route);
  return def?.routeCostMultiplier ?? 1;
}

export function routeConditionDurationMultiplier(state: GameState, route: RouteDef): number {
  const def = activeConditionForRoute(state, route);
  return def?.routeDurationMultiplier ?? 1;
}

export function routeSealDurationMultiplier(state: GameState, route: RouteDef): number {
  return ROUTE_CONDITION_ORDER.reduce((multiplier, id) => {
    if (!state.conditions.completed[id]) return multiplier;
    const def = ROUTE_CONDITIONS[id];
    if (!conditionAppliesToRoute(def, route)) return multiplier;
    return multiplier * (def.seal.routeDurationMultiplier ?? 1);
  }, 1);
}

export function applyRouteConditionReward(
  state: GameState,
  route: RouteDef | null,
  reward: Partial<Resources>
): Partial<Resources> {
  if (!route) return reward;
  const def = activeConditionForRoute(state, route);
  if (!def?.routeRewardMultipliers) return reward;
  const next: Partial<Resources> = { ...reward };
  for (const [resource, multiplier] of Object.entries(def.routeRewardMultipliers)) {
    const id = resource as ResourceId;
    if (next[id] !== undefined) next[id] = (next[id] ?? 0) * (multiplier ?? 1);
  }
  return next;
}

export function applyRouteConditionLoadoutEffects(
  state: GameState,
  route: RouteDef | null,
  effects: RouteLoadoutEffects
): RouteLoadoutEffects {
  const def = route ? activeConditionForRoute(state, route) : null;
  if (!def?.doublesLoadoutEffects) return effects;
  return {
    scrapMult: doubleMultiplierAboveOne(effects.scrapMult),
    powerMult: doubleMultiplierAboveOne(effects.powerMult),
    lightMult: doubleMultiplierAboveOne(effects.lightMult),
    durationMult: Math.max(0.5, 1 - (1 - effects.durationMult) * 2),
    salvageYield: effects.salvageYield * 2,
    routeSpeed: effects.routeSpeed * 2,
    chargeYield: effects.chargeYield * 2
  };
}

export function routeConditionLightSoftCapBonus(state: GameState): number {
  return ROUTE_CONDITION_ORDER.reduce((bonus, id) => {
    if (!state.conditions.completed[id]) return bonus;
    return bonus + (ROUTE_CONDITIONS[id].seal.lightSoftCapBonus ?? 0);
  }, 0);
}

export function isManualCrankDisabledByCondition(state: GameState): boolean {
  const id = state.conditions.activeId;
  return Boolean(id && ROUTE_CONDITIONS[id]?.manualCrankDisabled);
}

function activeConditionForRoute(
  state: GameState,
  route: RouteDef
): RouteConditionDef | null {
  const id = state.conditions.activeId;
  if (!id) return null;
  const def = ROUTE_CONDITIONS[id];
  if (!def || !conditionAppliesToRoute(def, route)) return null;
  return def;
}

function conditionAppliesToRoute(def: RouteConditionDef, route: RouteDef): boolean {
  return route.family === def.family;
}

function conditionStatus(
  state: GameState,
  id: RouteConditionId
): RouteConditionRow["status"] {
  if (state.conditions.completed[id]) return "sealed";
  if (state.conditions.activeId === id) return "active";
  return ROUTE_CONDITIONS[id].unlock(state) ? "ready" : "locked";
}

function isRouteConditionId(value: unknown): value is RouteConditionId {
  return typeof value === "string" && value in ROUTE_CONDITIONS;
}

function normalizeConditionRecord(
  raw: unknown
): Partial<Record<RouteConditionId, boolean>> {
  if (!raw || typeof raw !== "object") return {};
  const data = raw as Partial<Record<RouteConditionId, unknown>>;
  return ROUTE_CONDITION_ORDER.reduce<Partial<Record<RouteConditionId, boolean>>>(
    (out, id) => {
      if (data[id] === true) out[id] = true;
      return out;
    },
    {}
  );
}

function normalizeSealRecord(raw: unknown): Partial<Record<RouteConditionId, number>> {
  if (!raw || typeof raw !== "object") return {};
  const data = raw as Partial<Record<RouteConditionId, unknown>>;
  return ROUTE_CONDITION_ORDER.reduce<Partial<Record<RouteConditionId, number>>>(
    (out, id) => {
      const value = data[id];
      if (typeof value === "number" && value > 0) out[id] = Math.floor(value);
      return out;
    },
    {}
  );
}

function doubleMultiplierAboveOne(value: number): number {
  return value >= 1 ? 1 + (value - 1) * 2 : value;
}
