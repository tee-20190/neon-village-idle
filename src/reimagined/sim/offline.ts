// Offline progress: fast-forward saved simulations when the tab was closed.

import {
  canAscend,
  getNextActionTarget,
  pendingCogs,
  pendingTurns,
  tick
} from "./engine";
import { RECIPES, ROUTES } from "./content";
import type { GameState, ResourceId } from "./types";

const MAX_OFFLINE_MS = 8 * 60 * 60 * 1000;
const STEP_MS = 5000;
const EFFICIENCY = 0.8;

export interface OfflineLedgerLine {
  label: string;
  value: string;
  detail: string;
}

export interface OfflineDiagnosis {
  headline: string;
  ledger: OfflineLedgerLine[];
  bottleneck: string;
  nextThreshold: string;
}

export interface OfflineReport {
  state: GameState;
  elapsedMs: number;
  simulatedMs: number;
  cappedMs: number;
  efficiency: number;
  capHit: boolean;
  scrapGained: number;
  powerGained: number;
  lightGained: number;
  chargeGained: number;
  routesCompleted: number;
  diagnosis: OfflineDiagnosis;
}

export function simulateOffline(
  state: GameState,
  nowWall = Date.now()
): OfflineReport {
  const elapsedReal = Math.max(0, nowWall - state.lastTickWall);
  const elapsedMs = Math.min(MAX_OFFLINE_MS, elapsedReal);
  const simulatedMs = elapsedMs * EFFICIENCY;
  const cappedMs = Math.max(0, elapsedReal - elapsedMs);
  const beforeR = { ...state.r };
  const beforeRoutes = state.lifetime.routes;

  if (elapsedMs < 10_000) {
    const nextState = { ...state, lastTickWall: nowWall };
    return {
      state: nextState,
      elapsedMs,
      simulatedMs: 0,
      cappedMs,
      efficiency: EFFICIENCY,
      capHit: cappedMs > 0,
      scrapGained: 0,
      powerGained: 0,
      lightGained: 0,
      chargeGained: 0,
      routesCompleted: 0,
      diagnosis: diagnoseOffline({
        before: state,
        after: nextState,
        beforeR,
        elapsedMs,
        simulatedMs: 0,
        cappedMs,
        routesCompleted: 0
      })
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
  const routesCompleted = next.lifetime.routes - beforeRoutes;
  const reportBase = {
    before: state,
    after: next,
    beforeR,
    elapsedMs,
    simulatedMs,
    cappedMs,
    routesCompleted
  };
  return {
    state: next,
    elapsedMs,
    simulatedMs,
    cappedMs,
    efficiency: EFFICIENCY,
    capHit: cappedMs > 0,
    scrapGained: Math.max(0, next.r.scrap - beforeR.scrap),
    powerGained: Math.max(0, next.r.power - beforeR.power),
    lightGained: Math.max(0, next.r.light - beforeR.light),
    chargeGained: Math.max(0, next.r.charge - beforeR.charge),
    routesCompleted,
    diagnosis: diagnoseOffline(reportBase)
  };
}

function diagnoseOffline({
  before,
  after,
  beforeR,
  elapsedMs,
  simulatedMs,
  cappedMs,
  routesCompleted
}: {
  before: GameState;
  after: GameState;
  beforeR: GameState["r"];
  elapsedMs: number;
  simulatedMs: number;
  cappedMs: number;
  routesCompleted: number;
}): OfflineDiagnosis {
  const deltas = (["scrap", "power", "light", "charge"] as const)
    .map((resource) => ({
      resource,
      amount: Math.max(0, after.r[resource] - beforeR[resource])
    }))
    .filter((entry) => entry.amount > 0.005);
  const activeRoute = before.activeRoute ? ROUTES[before.activeRoute.routeId] : null;
  const starvedLines = Object.entries(after.refinery)
    .filter(([, cfg]) => cfg.enabled)
    .map(([id]) => RECIPES[id])
    .filter(Boolean)
    .filter((recipe) => after.r[recipe.inputResource] <= 0.005);
  const objective = getNextActionTarget(after);
  const productionLine = deltas.length
    ? deltas
        .map((entry) => `+${formatAmount(entry.amount)} ${formatResourceName(entry.resource)}`)
        .join(", ")
    : "No measurable resource delta";
  const routeLine = routesCompleted > 0
    ? `${routesCompleted} route${routesCompleted === 1 ? "" : "s"} returned`
    : activeRoute
      ? `${activeRoute.label} advanced but did not return`
      : "No route was active";
  const refineryLine = starvedLines.length > 0
    ? `Starved: ${starvedLines
        .map((recipe) => `${recipe.label} needs ${formatResourceName(recipe.inputResource)}`)
        .join("; ")}`
    : "No enabled refinery line ended starved";

  return {
    headline: routesCompleted > 0
      ? "Offline route work settled cleanly."
      : deltas.length > 0
        ? "Offline production settled cleanly."
        : "The Works had little queued work to settle.",
    ledger: [
      {
        label: "Productive uptime",
        value: formatOfflineDuration(simulatedMs),
        detail: `${Math.round(EFFICIENCY * 100)}% of ${formatOfflineDuration(elapsedMs)} counted as bounded sim time.`
      },
      {
        label: "Offline cap",
        value: cappedMs > 0 ? "Cap hit" : "Within cap",
        detail: cappedMs > 0
          ? `${formatOfflineDuration(cappedMs)} exceeded the 8 hour settlement window.`
          : "No offline time was clipped by the 8 hour cap."
      },
      {
        label: "Routes",
        value: routeLine,
        detail: activeRoute
          ? "Route timers use the same completion path offline as online."
          : "No route timer was available to complete."
      },
      {
        label: "Production",
        value: productionLine,
        detail: "Resource deltas are measured before and after the offline fast-forward."
      },
      {
        label: "Refinery",
        value: refineryLine,
        detail: "Starvation means an enabled recipe ended without its input resource."
      }
    ],
    bottleneck: objective.text,
    nextThreshold: canAscend(after)
      ? `Major Expedition ready for +${pendingCogs(after)} Cog${pendingCogs(after) === 1 ? "" : "s"} and +${pendingTurns(after)} Turns Above.`
      : objective.text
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

function formatAmount(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (Math.abs(value) < 10) return value.toFixed(1).replace(/\.0$/, "");
  if (Math.abs(value) < 1000) return Math.round(value).toString();
  if (Math.abs(value) < 1_000_000) return `${(value / 1000).toFixed(1)}K`;
  return `${(value / 1_000_000).toFixed(1)}M`;
}

function formatResourceName(resource: ResourceId): string {
  return resource.charAt(0).toUpperCase() + resource.slice(1);
}
