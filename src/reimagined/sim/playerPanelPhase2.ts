import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  RECIPES,
  ROUTE_ORDER,
  ROUTES
} from "./content";
import {
  canAscend,
  canStartRoute,
  completeRoute,
  pendingCogs,
  pendingTurns,
  refineryRateMultiplier,
  routeDurationMs,
  routeRewardPreview,
  startRoute
} from "./engine";
import { effectiveRouteCost, routeCostReducerBreakdown } from "./infrastructure";
import type { GameState, ResourceId } from "./types";

export const NET_FLOW_RESOURCES: ResourceId[] = [
  "scrap",
  "power",
  "light",
  "charge",
  "height",
  "insight",
  "cogs"
];

const EXPEDITION_REQUIREMENTS = [
  { resource: "charge" as const, label: "Charge", need: ASCEND_CHARGE_THRESHOLD },
  { resource: "height" as const, label: "Height", need: ASCEND_HEIGHT_THRESHOLD },
  { resource: "insight" as const, label: "Insight", need: ASCEND_INSIGHT_THRESHOLD }
];

export interface ExpeditionReadinessRow {
  resource: "charge" | "height" | "insight";
  label: string;
  have: number;
  need: number;
  missing: number;
  progress: number;
}

export interface ExpeditionReadinessDelta {
  resource: "charge" | "height" | "insight";
  label: string;
  before: number;
  after: number;
  delta: number;
  need: number;
}

export interface ExpeditionReadinessSummary {
  percent: number;
  ready: boolean;
  rows: ExpeditionReadinessRow[];
  oneMoreRoute: {
    routeId: string;
    routeLabel: string;
    durationMs: number;
    beforePercent: number;
    afterPercent: number;
    cogsDelta: number;
    turnsDelta: number;
    deltas: ExpeditionReadinessDelta[];
    note: string;
  } | null;
}

export interface RouteNetFlowRow {
  resource: ResourceId;
  costNow: number;
  generatedDuringRoute: number;
  rewardOnReturn: number;
  netDelta: number;
}

export interface RouteLaunchNetFlowPreview {
  routeId: string;
  routeLabel: string;
  durationMs: number;
  reducerPercent: number;
  rows: RouteNetFlowRow[];
  hasVisibleNetFlow: boolean;
}

export interface LiveRateRow {
  id: ResourceId;
  label: string;
  perSec: number;
}

export interface RefineryThroughputRow {
  id: string;
  label: string;
  enabled: boolean;
  allocation: number;
  inputResource: ResourceId;
  outputResource: ResourceId;
  inputPerSec: number;
  outputPerSec: number;
}

export interface LiveRatesSummary {
  rates: LiveRateRow[];
  refinery: RefineryThroughputRow[];
  selectedRoute: RouteLaunchNetFlowPreview | null;
}

export function deriveExpeditionReadinessSummary(
  state: GameState
): ExpeditionReadinessSummary {
  const rows = expeditionReadinessRows(state);
  const percent = readinessPercent(rows);
  const ready = canAscend(state);
  const routeId = bestStartableRouteId(state);

  if (!routeId) {
    return {
      percent,
      ready,
      rows,
      oneMoreRoute: null
    };
  }

  const route = ROUTES[routeId];
  const afterRoute = completeRoute(startRoute(state, routeId));
  if (!route || afterRoute === state || !afterRoute.lastRouteReturn) {
    return {
      percent,
      ready,
      rows,
      oneMoreRoute: null
    };
  }

  const afterRows = expeditionReadinessRows(afterRoute);
  const afterPercent = readinessPercent(afterRows);
  const deltas = EXPEDITION_REQUIREMENTS.map((req) => ({
    resource: req.resource,
    label: req.label,
    before: state.r[req.resource],
    after: afterRoute.r[req.resource],
    delta: afterRoute.r[req.resource] - state.r[req.resource],
    need: req.need
  }));
  const cogsDelta = pendingCogs(afterRoute) - pendingCogs(state);
  const turnsDelta = pendingTurns(afterRoute) - pendingTurns(state);
  return {
    percent,
    ready,
    rows,
    oneMoreRoute: {
      routeId,
      routeLabel: route.label,
      durationMs: routeDurationMs(state, route),
      beforePercent: percent,
      afterPercent,
      cogsDelta,
      turnsDelta,
      deltas,
      note: `One more ${route.label}: readiness ${percent}% -> ${afterPercent}%.`
    }
  };
}

export function deriveRouteLaunchNetFlowPreview(
  state: GameState,
  routeId: string
): RouteLaunchNetFlowPreview | null {
  const route = ROUTES[routeId];
  if (!route) return null;
  const durationMs = routeDurationMs(state, route);
  const seconds = durationMs / 1000;
  const cost = effectiveRouteCost(state, route.cost, route);
  const reward = routeRewardPreview(state, routeId);
  const rows = NET_FLOW_RESOURCES.map((resource) => {
    const costNow = cost[resource] ?? 0;
    const generatedDuringRoute = currentRateForResource(state, resource) * seconds;
    const rewardOnReturn = reward[resource] ?? 0;
    return {
      resource,
      costNow,
      generatedDuringRoute,
      rewardOnReturn,
      netDelta: generatedDuringRoute + rewardOnReturn - costNow
    };
  }).filter(
    (row) =>
      Math.abs(row.costNow) > 0.0001 ||
      Math.abs(row.generatedDuringRoute) > 0.0001 ||
      Math.abs(row.rewardOnReturn) > 0.0001 ||
      Math.abs(row.netDelta) > 0.0001
  );
  return {
    routeId,
    routeLabel: route.label,
    durationMs,
    reducerPercent: routeCostReducerBreakdown(state).current,
    rows,
    hasVisibleNetFlow: rows.length > 0
  };
}

export function deriveLiveRatesSummary(state: GameState): LiveRatesSummary {
  const rateMult = refineryRateMultiplier(state);
  const refinery = Object.values(RECIPES).map((recipe) => {
    const cfg = state.refinery[recipe.id];
    const enabled = Boolean(cfg?.enabled);
    const allocation = state.automation.autoRefinery ? 1 : cfg?.allocation ?? 0;
    return {
      id: recipe.id,
      label: recipe.label,
      enabled,
      allocation,
      inputResource: recipe.inputResource,
      outputResource: recipe.outputResource,
      inputPerSec: enabled ? recipe.inputPerSec * rateMult * allocation : 0,
      outputPerSec: enabled ? recipe.outputPerSec * rateMult * allocation : 0
    };
  });

  return {
    rates: [
      { id: "scrap", label: "Scrap/sec", perSec: state.rates.scrap },
      { id: "power", label: "Power/sec", perSec: state.rates.power },
      { id: "light", label: "Light/sec", perSec: state.rates.light },
      { id: "charge", label: "Charge/sec", perSec: state.rates.charge }
    ],
    refinery,
    selectedRoute: deriveRouteLaunchNetFlowPreview(
      state,
      state.activeRoute?.routeId ?? state.automation.preferredRouteId
    )
  };
}

export function hasAuthoredRouteMemoryPrimer(state: GameState): boolean {
  return Boolean(state.workbench.selectedMemory);
}

function expeditionReadinessRows(state: GameState): ExpeditionReadinessRow[] {
  return EXPEDITION_REQUIREMENTS.map((req) => {
    const have = state.r[req.resource];
    return {
      resource: req.resource,
      label: req.label,
      have,
      need: req.need,
      missing: Math.max(0, req.need - have),
      progress: clamp01(have / Math.max(1, req.need))
    };
  });
}

function readinessPercent(rows: ExpeditionReadinessRow[]): number {
  if (rows.length === 0) return 0;
  const average =
    rows.reduce((total, row) => total + clamp01(row.progress), 0) / rows.length;
  return Math.round(average * 100);
}

function bestStartableRouteId(state: GameState): string | null {
  for (let i = ROUTE_ORDER.length - 1; i >= 0; i -= 1) {
    const routeId = ROUTE_ORDER[i];
    if (canStartRoute(state, routeId)) return routeId;
  }
  return null;
}

function currentRateForResource(state: GameState, resource: ResourceId): number {
  if (resource === "scrap") return state.rates.scrap;
  if (resource === "power") return state.rates.power;
  if (resource === "light") return state.rates.light;
  if (resource === "charge") return state.rates.charge;
  return 0;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}
