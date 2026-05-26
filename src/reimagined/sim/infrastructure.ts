import {
  LIGHT_SOFTCAPS,
  PROJECTS,
  PROJECT_ORDER,
  RECIPES,
  RECIPE_ORDER,
  ROUTES,
  ROUTE_ORDER
} from "./content";
import { routeReserveBreakpointMultiplier } from "./routeBreakpoints";
import {
  worksPostureRefineryRateBonus,
  worksPostureRouteCostMultiplier
} from "./worksPosture";
import { worksMasteryRouteCostMultiplier } from "./worksLedger";
import {
  routeConditionCostMultiplier,
  routeConditionLightSoftCapBonus
} from "./routeConditions";
import type {
  CertifiedRouteReturnSnapshot,
  GameState,
  InfrastructureState,
  RefineryRecipe,
  ResourceId,
  Resources,
  RouteDef,
  RouteReturnSummary
} from "./types";

const ROUTE_COST_REDUCER_CAP = 0.12;
const BEST_RETURN_REDUCER_CAP = 0.08;
const BEST_RETURN_SCORE_FOR_CAP = 120;
const PROJECT_REDUCER_STEP = 0.02;
const REFINERY_BATCH_SECONDS = 30;
const REFINERY_BATCH_EFFICIENCY = 0.9;
const ROUTE_COST_REDUCED_RESOURCES = new Set<ResourceId>([
  "scrap",
  "power",
  "light"
]);

export interface ReducerContribution {
  label: string;
  value: number;
  detail: string;
}

export interface RouteCostReducerBreakdown {
  current: number;
  cap: number;
  contributions: ReducerContribution[];
  capReached: boolean;
  bestReturn: CertifiedRouteReturnSnapshot | null;
}

export interface RefineryBatchPreview {
  recipeId: string;
  label: string;
  unlocked: boolean;
  canRun: boolean;
  blockedReason: string | null;
  inputResource: ResourceId;
  outputResource: ResourceId;
  inputAmount: number;
  outputAmount: number;
  availableInput: number;
  reservedInput: number;
  seconds: number;
  efficiency: number;
  ratioLine: string;
  previewLine: string;
  reserveLine: string | null;
}

export interface InfrastructureForecast {
  bestReturn: CertifiedRouteReturnSnapshot | null;
  reducer: RouteCostReducerBreakdown;
  targetRoute: {
    routeId: string;
    routeLabel: string;
    baseCost: Partial<Resources>;
    reducedCost: Partial<Resources>;
    costLine: string;
  } | null;
  batchPreview: RefineryBatchPreview | null;
  recommendation: {
    panel: GameState["activePanel"];
    targetId: string;
    label: string;
    detail: string;
  };
}

export function createInitialInfrastructureState(): InfrastructureState {
  return { bestRouteReturn: null };
}

export function recordBestRouteReturn(
  state: GameState,
  summary: RouteReturnSummary | null
): GameState {
  if (!summary) return state;
  const next = certifiedSnapshotForReturn(state, summary);
  const current = state.infrastructure.bestRouteReturn;
  if (current && current.score >= next.score) return state;
  return {
    ...state,
    infrastructure: {
      ...state.infrastructure,
      bestRouteReturn: next
    }
  };
}

export function certifiedSnapshotForReturn(
  state: GameState,
  summary: RouteReturnSummary
): CertifiedRouteReturnSnapshot {
  return {
    routeId: summary.routeId,
    routeLabel: summary.routeLabel,
    reward: { ...summary.reward },
    score: scoreCertifiedRouteReturn(summary),
    completedCount: summary.completedCount,
    filedAtCycle: state.cycle
  };
}

export function scoreCertifiedRouteReturn(summary: RouteReturnSummary): number {
  const reward = summary.reward;
  return roundTo(
    (reward.scrap ?? 0) * 0.05 +
      (reward.power ?? 0) * 0.8 +
      (reward.light ?? 0) * 2 +
      (reward.charge ?? 0) * 0.5 +
      (reward.height ?? 0) +
      (reward.insight ?? 0) * 6,
    2
  );
}

export function routeCostReducerBreakdown(
  state: GameState
): RouteCostReducerBreakdown {
  const contributions: ReducerContribution[] = [];
  const bestReturn = state.infrastructure.bestRouteReturn;
  if (bestReturn) {
    const value = Math.min(
      BEST_RETURN_REDUCER_CAP,
      (bestReturn.score / BEST_RETURN_SCORE_FOR_CAP) * BEST_RETURN_REDUCER_CAP
    );
    if (value > 0) {
      contributions.push({
        label: "Best certified return",
        value,
        detail: `${bestReturn.routeLabel} seeds ${formatPercent(value)} launch-cost compression.`
      });
    }
  }

  if (state.projects.pumphouse_clock) {
    contributions.push({
      label: "Pumphouse templates",
      value: PROJECT_REDUCER_STEP,
      detail: "Pumphouse Clock trims repeated pump setup."
    });
  }

  if (state.projects.coil_ledger) {
    contributions.push({
      label: "Coil Ledger scripts",
      value: PROJECT_REDUCER_STEP,
      detail: "Coil Ledger turns repeated route setup into a filed script."
    });
  }

  const rememberedRoute = state.workbench.persistentModifiers.routeCostBonus;
  if (rememberedRoute > 0) {
    contributions.push({
      label: "Remembered Route",
      value: rememberedRoute,
      detail: `Route Memory primer trims launch cost by ${formatPercent(rememberedRoute)}.`
    });
  }

  const raw = contributions.reduce((sum, item) => sum + item.value, 0);
  const current = Math.min(ROUTE_COST_REDUCER_CAP, raw);
  return {
    current,
    cap: ROUTE_COST_REDUCER_CAP,
    contributions,
    capReached: raw >= ROUTE_COST_REDUCER_CAP,
    bestReturn
  };
}

export function effectiveRouteCost(
  state: GameState,
  cost: Partial<Resources>,
  route: RouteDef | null = null
): Partial<Resources> {
  const reducer = routeCostReducerBreakdown(state).current;
  const masteryMult = worksMasteryRouteCostMultiplier(state, route);
  const conditionMult = route ? routeConditionCostMultiplier(state, route) : 1;
  if (reducer <= 0 && masteryMult >= 1 && conditionMult === 1) return cost;
  const out: Partial<Resources> = {};
  for (const [resource, amount] of Object.entries(cost)) {
    const id = resource as ResourceId;
    const value = amount ?? 0;
    const mastered = ROUTE_COST_REDUCED_RESOURCES.has(id)
      ? Math.max(1, Math.ceil(value * masteryMult))
      : value;
    const reduced = ROUTE_COST_REDUCED_RESOURCES.has(id)
      ? Math.max(1, Math.ceil(mastered * (1 - reducer)))
      : mastered;
    out[id] = Math.max(
      1,
      Math.ceil(
        reduced *
          worksPostureRouteCostMultiplier(state, id) *
          conditionMult
      )
    );
  }
  return out;
}

export function routeLaunchReserve(state: GameState): Partial<Resources> {
  if (!state.automation.autoRoutes || !state.projects.coil_ledger || state.activeRoute) {
    return {};
  }
  const route = selectAutomatedRouteForReserve(state);
  return route
    ? scaleResourcePatch(
        effectiveRouteCost(state, route.cost, route),
        routeReserveBreakpointMultiplier(state)
      )
    : {};
}

export function getRefineryBatchPreview(
  state: GameState,
  recipeId: string
): RefineryBatchPreview | null {
  const recipe = RECIPES[recipeId];
  const cfg = state.refinery[recipeId];
  if (!recipe || !cfg) return null;
  const unlocked = isRecipeUnlocked(state, recipe) || cfg.enabled;
  const rateMult = refineryRateMultiplier(state);
  const allocation = state.automation.autoRefinery ? 1 : cfg.allocation;
  const reservedInput = routeLaunchReserve(state)[recipe.inputResource] ?? 0;
  const availableInput = Math.max(0, state.r[recipe.inputResource] - reservedInput);
  const inputLimit = recipe.inputPerSec * rateMult * REFINERY_BATCH_SECONDS * allocation;
  const inputAmount = unlocked ? Math.min(availableInput, inputLimit) : 0;
  const outputBeforeCaps =
    (inputAmount / Math.max(0.0001, recipe.inputPerSec)) *
    recipe.outputPerSec *
    REFINERY_BATCH_EFFICIENCY *
    (recipe.outputResource === "light" ? aggregateLightMult(state) : 1);
  const outputAmount =
    recipe.outputResource === "light"
      ? applyLightSoftCap(state, outputBeforeCaps)
      : outputBeforeCaps;
  const blockedReason = !unlocked
    ? recipe.unlockResource
      ? `Locked until ${formatAmount(recipe.unlockAmount)} ${recipe.unlockResource}.`
      : "Line is locked."
    : inputAmount <= 0
      ? reservedInput > 0
        ? `${formatResourceName(recipe.inputResource)} is reserved for the route loop.`
        : `No spare ${formatResourceName(recipe.inputResource)} available.`
      : null;

  return {
    recipeId,
    label: recipe.label,
    unlocked,
    canRun: unlocked && inputAmount > 0,
    blockedReason,
    inputResource: recipe.inputResource,
    outputResource: recipe.outputResource,
    inputAmount,
    outputAmount,
    availableInput,
    reservedInput,
    seconds: REFINERY_BATCH_SECONDS,
    efficiency: REFINERY_BATCH_EFFICIENCY,
    ratioLine: `${formatAmount(recipe.inputPerSec)} ${formatResourceName(recipe.inputResource)} -> ${formatAmount(recipe.outputPerSec)} ${formatResourceName(recipe.outputResource)} per second before batch efficiency.`,
    previewLine: `Batch ${formatAmount(inputAmount)} ${formatResourceName(recipe.inputResource)} -> ${formatAmount(outputAmount)} ${formatResourceName(recipe.outputResource)} (${REFINERY_BATCH_SECONDS}s, ${formatPercent(REFINERY_BATCH_EFFICIENCY)} efficiency).`,
    reserveLine:
      reservedInput > 0
        ? `${formatAmount(reservedInput)} ${formatResourceName(recipe.inputResource)} held for route launch reserve.`
        : null
  };
}

export function getInfrastructureForecast(state: GameState): InfrastructureForecast {
  const reducer = routeCostReducerBreakdown(state);
  const targetRoute = pickInfrastructureRoute(state);
  const batchPreview = targetRoute
    ? bestBatchForRoute(state, targetRoute)
    : firstUsefulBatchPreview(state);
  const recommendation = infrastructureRecommendation(state, targetRoute, batchPreview);
  return {
    bestReturn: reducer.bestReturn,
    reducer,
    targetRoute: targetRoute
      ? {
          routeId: targetRoute.id,
          routeLabel: targetRoute.label,
          baseCost: targetRoute.cost,
          reducedCost: effectiveRouteCost(state, targetRoute.cost, targetRoute),
          costLine: `${formatCost(targetRoute.cost)} -> ${formatCost(
            effectiveRouteCost(state, targetRoute.cost, targetRoute)
          )}`
        }
      : null,
    batchPreview,
    recommendation
  };
}

export function refineryRateMultiplier(state: GameState): number {
  return 1 + (state.upgrades.refinery_rate ?? 0) * 0.3 + worksPostureRefineryRateBonus(state);
}

export function effectiveLightCaps(state: GameState): { threshold: number; retain: number }[] {
  const lift =
    (state.upgrades.light_softcap ?? 0) +
    (state.ascension.perks.lightSoftCap ?? 0) +
    routeConditionLightSoftCapBonus(state);
  const factor = Math.pow(1.5, lift) * (1 + state.workbench.persistentModifiers.lightMemoryBonus);
  return LIGHT_SOFTCAPS.map((cap) => ({ ...cap, threshold: cap.threshold * factor }));
}

export function applyLightSoftCap(state: GameState, incoming: number): number {
  let remaining = incoming;
  let kept = 0;
  let current = state.r.light;
  const caps = effectiveLightCaps(state);
  for (const { threshold, retain } of caps) {
    if (current >= threshold) {
      remaining *= retain;
      continue;
    }
    const room = threshold - current;
    if (remaining <= room) {
      kept += remaining;
      remaining = 0;
      break;
    }
    kept += room;
    remaining -= room;
    current = threshold;
  }
  kept += remaining * 0.02;
  return kept;
}

function infrastructureRecommendation(
  state: GameState,
  targetRoute: RouteDef | null,
  batchPreview: RefineryBatchPreview | null
): InfrastructureForecast["recommendation"] {
  const buildableProject = PROJECT_ORDER.find((id) => canBuildProject(state, id));
  if (buildableProject) {
    const project = PROJECTS[buildableProject];
    return {
      panel: "workshop",
      targetId: `project-${buildableProject}`,
      label: `Build ${project.label}`,
      detail: "This is the cleanest current infrastructure payoff."
    };
  }

  if (
    targetRoute &&
    batchPreview?.canRun &&
    !canAffordCost(state.r, effectiveRouteCost(state, targetRoute.cost, targetRoute)) &&
    canAffordCost(
      applyResourceDelta(state.r, {
        [batchPreview.inputResource]: -batchPreview.inputAmount,
        [batchPreview.outputResource]: batchPreview.outputAmount
      }),
      effectiveRouteCost(state, targetRoute.cost, targetRoute)
    )
  ) {
    return {
      panel: "refinery",
      targetId: `recipe-batch-${batchPreview.recipeId}`,
      label: `Batch ${batchPreview.label}`,
      detail: `${batchPreview.previewLine} Then ${targetRoute.label} can launch.`
    };
  }

  if (!state.infrastructure.bestRouteReturn) {
    return {
      panel: "routes",
      targetId: targetRoute ? `route-${targetRoute.id}` : "routes-active",
      label: "Certify a route return",
      detail: "The first route return gives Workshop and Refinery a real forecast record."
    };
  }

  if (targetRoute) {
    return {
      panel: "workshop",
      targetId: "wta-workshop-forecast",
      label: `Compress ${targetRoute.label} launch cost`,
      detail: `Current reducer ${formatPercent(routeCostReducerBreakdown(state).current)}: ${formatCost(
        targetRoute.cost
      )} -> ${formatCost(effectiveRouteCost(state, targetRoute.cost, targetRoute))}.`
    };
  }

  return {
    panel: "workshop",
    targetId: "wta-workshop-forecast",
    label: "Review infrastructure forecast",
    detail: "No stronger bottleneck compression is available from current state."
  };
}

function pickInfrastructureRoute(state: GameState): RouteDef | null {
  const missingCostRoute = [...ROUTE_ORDER].reverse().find((id) => {
    const route = ROUTES[id];
    if (!route || !isRouteUnlocked(state, route)) return false;
    return !canAffordCost(state.r, effectiveRouteCost(state, route.cost, route));
  });
  if (missingCostRoute) return ROUTES[missingCostRoute];

  const strongestUnlocked = [...ROUTE_ORDER].reverse().find((id) => {
    const route = ROUTES[id];
    return Boolean(route && isRouteUnlocked(state, route));
  });
  return strongestUnlocked ? ROUTES[strongestUnlocked] : ROUTES.sump_dive;
}

function bestBatchForRoute(
  state: GameState,
  route: RouteDef
): RefineryBatchPreview | null {
  const missing = missingCostResources(state.r, effectiveRouteCost(state, route.cost, route));
  if (missing.length === 0) return null;
  const previews = RECIPE_ORDER.map((id) => getRefineryBatchPreview(state, id))
    .filter((preview): preview is RefineryBatchPreview => Boolean(preview))
    .filter((preview) =>
      missing.some((need) => need.resource === preview.outputResource)
    );
  previews.sort((a, b) => Number(b.canRun) - Number(a.canRun) || b.outputAmount - a.outputAmount);
  return previews[0] ?? firstUsefulBatchPreview(state);
}

function firstUsefulBatchPreview(state: GameState): RefineryBatchPreview | null {
  return (
    RECIPE_ORDER.map((id) => getRefineryBatchPreview(state, id)).find((preview) =>
      Boolean(preview && (preview.canRun || preview.unlocked))
    ) ?? null
  );
}

function selectAutomatedRouteForReserve(state: GameState): RouteDef | null {
  const preferred = ROUTES[state.automation.preferredRouteId];
  if (preferred && preferred.id !== "sump_dive" && isRouteUnlocked(state, preferred)) {
    return preferred;
  }
  for (let i = ROUTE_ORDER.length - 1; i >= 0; i -= 1) {
    const route = ROUTES[ROUTE_ORDER[i]];
    if (route && isRouteUnlocked(state, route)) return route;
  }
  return preferred && isRouteUnlocked(state, preferred) ? preferred : null;
}

function isRouteUnlocked(state: GameState, route: RouteDef): boolean {
  const resourceUnlocked =
    route.unlockResource === null || state.r[route.unlockResource] >= route.unlockAmount;
  const routeProofUnlocked =
    !route.unlockRouteId ||
    (state.completedRoutes[route.unlockRouteId] ?? 0) >= (route.unlockRouteReturns ?? 1);
  return resourceUnlocked && routeProofUnlocked;
}

function isRecipeUnlocked(state: GameState, recipe: RefineryRecipe): boolean {
  return recipe.unlockResource === null || state.r[recipe.unlockResource] >= recipe.unlockAmount;
}

function canBuildProject(state: GameState, projectId: string): boolean {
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

function missingCostResources(
  resources: Resources,
  cost: Partial<Resources>
): { resource: ResourceId; missing: number }[] {
  return Object.entries(cost)
    .map(([resource, amount]) => ({
      resource: resource as ResourceId,
      missing: Math.max(0, (amount ?? 0) - resources[resource as ResourceId])
    }))
    .filter((line) => line.missing > 0);
}

function applyResourceDelta(
  resources: Resources,
  delta: Partial<Record<ResourceId, number>>
): Resources {
  const out = { ...resources };
  for (const [resource, amount] of Object.entries(delta)) {
    const id = resource as ResourceId;
    out[id] = Math.max(0, out[id] + (amount ?? 0));
  }
  return out;
}

function scaleResourcePatch(
  patch: Partial<Resources>,
  multiplier: number
): Partial<Resources> {
  if (multiplier === 1) return patch;
  const next: Partial<Resources> = {};
  for (const [resource, amount] of Object.entries(patch)) {
    if (!amount) continue;
    next[resource as ResourceId] = amount * multiplier;
  }
  return next;
}

function aggregateLightMult(state: GameState): number {
  let mult = 1 + state.workbench.persistentModifiers.lightMemoryBonus;
  for (const f of state.fixers) {
    const lightMult = loadoutLightMult(f.loadout.mod?.defId ?? null);
    mult *= 1 + (lightMult - 1) / Math.max(1, state.fixers.length);
  }
  return mult;
}

function loadoutLightMult(modId: string | null): number {
  return modId === "kindle" ? 1.1 : 1;
}

function formatCost(cost: Partial<Resources>): string {
  const parts = Object.entries(cost)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([resource, amount]) => `${formatAmount(amount ?? 0)} ${formatResourceName(resource as ResourceId)}`);
  return parts.length ? parts.join(" / ") : "none";
}

function formatAmount(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (Math.abs(value) < 10) return roundTo(value, 1).toString().replace(/\.0$/, "");
  if (Math.abs(value) < 1000) return Math.round(value).toString();
  if (Math.abs(value) < 1_000_000) return `${(value / 1000).toFixed(1)}K`;
  return `${(value / 1_000_000).toFixed(1)}M`;
}

function formatResourceName(resource: ResourceId): string {
  return resource.charAt(0).toUpperCase() + resource.slice(1);
}

function formatPercent(value: number): string {
  return `${roundTo(value * 100, 1)}%`;
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
