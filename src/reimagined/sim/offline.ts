// Offline progress: fast-forward saved simulations when the tab was closed.

import { tick } from "./engine";
import type { GameState } from "./types";

const MAX_OFFLINE_MS = 8 * 60 * 60 * 1000;
const STEP_MS = 5000;
const EFFICIENCY = 0.8;

export interface OfflineReport {
  state: GameState;
  elapsedMs: number;
  scrapGained: number;
  powerGained: number;
  lightGained: number;
  chargeGained: number;
  routesCompleted: number;
}

export function simulateOffline(
  state: GameState,
  nowWall = Date.now()
): OfflineReport {
  const elapsedReal = Math.max(0, nowWall - state.lastTickWall);
  const elapsedMs = Math.min(MAX_OFFLINE_MS, elapsedReal);
  const beforeR = { ...state.r };
  const beforeRoutes = state.lifetime.routes;

  if (elapsedMs < 10_000) {
    return {
      state: { ...state, lastTickWall: nowWall },
      elapsedMs,
      scrapGained: 0,
      powerGained: 0,
      lightGained: 0,
      chargeGained: 0,
      routesCompleted: 0
    };
  }

  let next = state;
  let remaining = elapsedMs;
  while (remaining > 0) {
    const step = Math.min(STEP_MS, remaining);
    next = tick(next, step * EFFICIENCY);
    remaining -= STEP_MS;
  }

  next = { ...next, lastTickWall: nowWall };
  return {
    state: next,
    elapsedMs,
    scrapGained: Math.max(0, next.r.scrap - beforeR.scrap),
    powerGained: Math.max(0, next.r.power - beforeR.power),
    lightGained: Math.max(0, next.r.light - beforeR.light),
    chargeGained: Math.max(0, next.r.charge - beforeR.charge),
    routesCompleted: next.lifetime.routes - beforeRoutes
  };
}

export function formatOfflineDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  if (total < 60) return `${total} seconds`;
  if (total < 3600) {
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins} minutes`;
  }
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  return mins > 0 ? `${hours}h ${mins}m` : `${hours} hours`;
}
