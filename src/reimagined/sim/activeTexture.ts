import { ROUTES, ROUTE_ORDER } from "./content";
import { worksMasteryLevel } from "./worksLedger";
import type { GameState, RouteDef, RouteFamilyId, WorksTextureState } from "./types";

export const ANOMALY_ROUTE_INTERVAL = 4;
export const OVERCLOCK_MAX_MS = 3_000;
export const OVERCLOCK_FRACTION = 0.1;
export const DURATION_CHAMBER_CAP = 3;
export const DURATION_CHAMBER_STEP = 0.04;

export interface RouteAnomalyWindow {
  id: string;
  routeId: string;
  label: string;
  detail: string;
  floor: string;
  ceiling: string;
  attention: string;
}

export interface OverclockPreview {
  available: boolean;
  ms: number;
  label: string;
  reason: string;
}

export interface DurationChamberSummary {
  family: RouteFamilyId;
  level: number;
  cap: number;
  multiplier: number;
  detail: string;
}

export function createInitialWorksTextureState(): WorksTextureState {
  return {
    acknowledgedAnomalyAtRouteCount: 0,
    overclockUsedInCycle: 0
  };
}

export function normalizeWorksTextureState(raw: unknown): WorksTextureState {
  const fresh = createInitialWorksTextureState();
  if (!raw || typeof raw !== "object") return fresh;
  const data = raw as Partial<WorksTextureState>;
  return {
    acknowledgedAnomalyAtRouteCount: clampInt(
      data.acknowledgedAnomalyAtRouteCount,
      0,
      Number.MAX_SAFE_INTEGER
    ),
    overclockUsedInCycle: clampInt(data.overclockUsedInCycle, 0, Number.MAX_SAFE_INTEGER)
  };
}

export function activeRouteAnomaly(state: GameState): RouteAnomalyWindow | null {
  const routeCount = state.lifetime.routes;
  if (routeCount < ANOMALY_ROUTE_INTERVAL) return null;
  if (routeCount % ANOMALY_ROUTE_INTERVAL !== 0) return null;
  if (state.worksTexture.acknowledgedAnomalyAtRouteCount >= routeCount) return null;
  const route = pickAnomalyRoute(state);
  if (!route) return null;
  return {
    id: `anomaly:${routeCount}:${route.id}`,
    routeId: route.id,
    label: "Deterministic route anomaly",
    detail: `${route.label} is showing repeatable pressure variance after ${routeCount} filed returns. It stays readable until acknowledged.`,
    floor: "No reward is lost while it waits.",
    ceiling: "Acknowledging it files context only; it does not create a harvest window.",
    attention: "Attention audit: optional, persistent, no timer, no stage click target."
  };
}

export function acknowledgeRouteAnomaly(state: GameState): GameState {
  const anomaly = activeRouteAnomaly(state);
  if (!anomaly) return state;
  return {
    ...state,
    worksTexture: {
      ...state.worksTexture,
      acknowledgedAnomalyAtRouteCount: state.lifetime.routes
    },
    log: [
      ...state.log,
      {
        id: `anomaly-${state.lifetime.routes}`,
        kind: "milestone" as const,
        text: `${anomaly.label}: ${anomaly.routeId} context filed without reward pressure.`,
        t: state.t
      }
    ].slice(-80)
  };
}

export function manualOverclockPreview(state: GameState): OverclockPreview {
  if (!state.activeRoute) {
    return {
      available: false,
      ms: 0,
      label: "Manual overclock idle",
      reason: "No active route is running."
    };
  }
  if (state.worksTexture.overclockUsedInCycle === state.cycle) {
    return {
      available: false,
      ms: 0,
      label: "Manual overclock used",
      reason: "One optional overclock is allowed per cycle."
    };
  }
  const ms = Math.max(
    0,
    Math.min(
      OVERCLOCK_MAX_MS,
      Math.round(state.activeRoute.durationMs * OVERCLOCK_FRACTION),
      state.activeRoute.msRemaining
    )
  );
  return {
    available: ms > 0,
    ms,
    label: `Shave ${Math.round(ms / 1000)}s`,
    reason: "Optional route touch; offline progress remains competitive because it grants no unique reward."
  };
}

export function manualOverclockRoute(state: GameState): GameState {
  const preview = manualOverclockPreview(state);
  if (!preview.available || !state.activeRoute) return state;
  return {
    ...state,
    activeRoute: {
      ...state.activeRoute,
      msRemaining: Math.max(0, state.activeRoute.msRemaining - preview.ms)
    },
    worksTexture: {
      ...state.worksTexture,
      overclockUsedInCycle: state.cycle
    }
  };
}

export function routeDurationChamberSummary(state: GameState): DurationChamberSummary {
  const level = Math.min(DURATION_CHAMBER_CAP, Math.floor(worksMasteryLevel(state, "sump") / 2));
  const multiplier = routeDurationChamberMultiplierForLevel(level);
  return {
    family: "sump",
    level,
    cap: DURATION_CHAMBER_CAP,
    multiplier,
    detail:
      level > 0
        ? `Sump Duration Chamber ${level}/${DURATION_CHAMBER_CAP}: ${Math.round((1 - multiplier) * 100)}% Sump route-duration trim.`
        : "Sump Duration Chamber is dormant until Sump Pressure Mastery reaches level 2."
  };
}

export function routeDurationChamberMultiplier(state: GameState, route: RouteDef): number {
  if (route.family !== "sump") return 1;
  return routeDurationChamberSummary(state).multiplier;
}

export function attentionPressureAuditRows(state: GameState): string[] {
  const anomaly = activeRouteAnomaly(state);
  const overclock = manualOverclockPreview(state);
  const chamber = routeDurationChamberSummary(state);
  return [
    anomaly ? anomaly.attention : "Attention audit: no anomaly window is active.",
    overclock.available
      ? "Manual overclock is optional, once per cycle, and grants time only."
      : overclock.reason,
    `${chamber.detail} It is deterministic and offline-disclosed.`
  ];
}

function routeDurationChamberMultiplierForLevel(level: number): number {
  return Math.max(1 - DURATION_CHAMBER_CAP * DURATION_CHAMBER_STEP, 1 - level * DURATION_CHAMBER_STEP);
}

function pickAnomalyRoute(state: GameState): RouteDef | null {
  const unlocked = ROUTE_ORDER.map((id) => ROUTES[id]).filter((route) =>
    (state.completedRoutes[route.id] ?? 0) > 0 ||
    route.unlockResource === null ||
    state.r[route.unlockResource] >= route.unlockAmount
  );
  if (unlocked.length === 0) return null;
  return unlocked[(Math.floor(state.lifetime.routes / ANOMALY_ROUTE_INTERVAL) - 1) % unlocked.length];
}

function clampInt(value: unknown, min: number, max: number): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : min;
  return Math.max(min, Math.min(max, Math.floor(n)));
}
