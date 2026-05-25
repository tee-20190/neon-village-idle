import type { GameState, RouteFeedChainDef, RouteFeedChainSummary } from "./types";

export const ROUTE_FEED_CHAINS: RouteFeedChainDef[] = [
  {
    id: "riser_vent_gear_cadence",
    sourceRouteId: "riser_echo",
    targetRouteId: "gear_stair",
    label: "Riser pressure return",
    sourceDistrict: "Riser Vents",
    targetDistrict: "Gear Stair",
    bottleneck: "exposed-stair timer",
    returnsPerStack: 1,
    maxStacks: 2,
    durationReductionPerStack: 0.05,
    effectText: "Each Riser Echo return shortens Gear Stair Survey by 5%, capped at 10%."
  }
];

export function routeFeedChainSummariesForTarget(
  state: GameState,
  targetRouteId: string
): RouteFeedChainSummary[] {
  return ROUTE_FEED_CHAINS
    .filter((chain) => chain.targetRouteId === targetRouteId)
    .map((chain) => routeFeedChainSummary(state, chain))
    .filter((summary) => summary.stacks > 0);
}

export function routeFeedChainForecastsForTarget(
  state: GameState,
  targetRouteId: string
): RouteFeedChainSummary[] {
  return ROUTE_FEED_CHAINS
    .filter((chain) => chain.targetRouteId === targetRouteId)
    .map((chain) => routeFeedChainSummary(state, chain));
}

export function routeFeedChainsAdvancedByReturn(
  before: GameState,
  after: GameState,
  returnedRouteId: string
): RouteFeedChainSummary[] {
  return ROUTE_FEED_CHAINS
    .filter((chain) => chain.sourceRouteId === returnedRouteId)
    .flatMap((chain) => {
      const beforeStacks = routeFeedStackCount(before, chain);
      const afterSummary = routeFeedChainSummary(after, chain);
      return afterSummary.stacks > beforeStacks ? [afterSummary] : [];
    });
}

export function routeFeedDurationMultiplier(state: GameState, routeId: string): number {
  const reduction = routeFeedChainSummariesForTarget(state, routeId).reduce(
    (total, summary) => total + summary.durationReduction,
    0
  );
  return Math.max(0.75, 1 - reduction);
}

export function formatRouteFeedEffect(summary: RouteFeedChainSummary): string {
  const percent = Math.round(summary.durationReduction * 100);
  return `${summary.sourceDistrict} -> ${summary.targetDistrict}: ${summary.stacks}/${summary.cap}, -${percent}% route time. ${summary.effectText}`;
}

function routeFeedChainSummary(
  state: GameState,
  chain: RouteFeedChainDef
): RouteFeedChainSummary {
  const stacks = routeFeedStackCount(state, chain);
  return {
    id: chain.id,
    label: chain.label,
    sourceRouteId: chain.sourceRouteId,
    targetRouteId: chain.targetRouteId,
    sourceDistrict: chain.sourceDistrict,
    targetDistrict: chain.targetDistrict,
    bottleneck: chain.bottleneck,
    stacks,
    cap: chain.maxStacks,
    durationReduction: stacks * chain.durationReductionPerStack,
    effectText: chain.effectText
  };
}

function routeFeedStackCount(state: GameState, chain: RouteFeedChainDef): number {
  const completions = state.completedRoutes[chain.sourceRouteId] ?? 0;
  return Math.min(
    chain.maxStacks,
    Math.floor(completions / Math.max(1, chain.returnsPerStack))
  );
}
