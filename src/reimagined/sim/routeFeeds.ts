import type { GameState, RouteFeedChainDef, RouteFeedChainSummary } from "./types";

export const ROUTE_FEED_CHAINS: RouteFeedChainDef[] = [
  {
    id: "gear_stair_sump_relay",
    sourceRouteId: "gear_stair",
    targetRouteId: "sump_dive",
    label: "Gear stair drain relay",
    sourceDistrict: "Gear Stair",
    targetDistrict: "Sump Works",
    bottleneck: "drain-side return timer",
    returnsPerStack: 1,
    maxStacks: 2,
    durationReductionPerStack: 0.04,
    effectText: "Each Gear Stair return opens a drain-side relay that shortens Sump Salvage Dive by 4%, capped at 8%.",
    topologyText: "Gear Stair surveys send a safer drain relay back to the starter Sump route."
  },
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
    effectText: "Each Riser Echo return shortens Gear Stair Survey by 5%, capped at 10%.",
    topologyText: "Riser pressure stabilizes the exposed Gear Stair climb."
  },
  {
    id: "sump_prime_gear_switchback",
    sourceRouteId: "sump_dive",
    targetRouteId: "gear_stair",
    label: "Sump pump prime",
    sourceDistrict: "Sump Works",
    targetDistrict: "Gear Stair",
    bottleneck: "lower-stair launch prep",
    returnsPerStack: 2,
    maxStacks: 2,
    durationReductionPerStack: 0.03,
    effectText: "Every two Sump Salvage Dive returns prime the lower pumps that shorten Gear Stair Survey by 3%, capped at 6%.",
    topologyText: "Filed Sump proof primes the lower Gear Stair approach instead of becoming dead starter-route history."
  },
  {
    id: "pressure_drain_switchback_feed",
    sourceRouteId: "pressure_drain",
    targetRouteId: "switchback_relay",
    label: "Pressure drain relay feed",
    sourceDistrict: "Sump Works",
    targetDistrict: "Gear Stair",
    bottleneck: "side-relay launch prep",
    returnsPerStack: 1,
    maxStacks: 2,
    durationReductionPerStack: 0.04,
    effectText: "Each Pressure Drain return vents the side relay that shortens Switchback Relay by 4%, capped at 8%.",
    topologyText: "Second Sump route proof turns into Gear route speed instead of another flat recovery payout."
  },
  {
    id: "switchback_relay_gear_return",
    sourceRouteId: "switchback_relay",
    targetRouteId: "gear_stair",
    label: "Switchback return marks",
    sourceDistrict: "Gear Stair",
    targetDistrict: "Gear Stair",
    bottleneck: "main-stair return route",
    returnsPerStack: 1,
    maxStacks: 2,
    durationReductionPerStack: 0.04,
    effectText: "Each Switchback Relay return paints back a safer main Gear Stair route by 4%, capped at 8%.",
    topologyText: "The side relay improves the original Gear route rather than replacing it."
  },
  {
    id: "crown_intake_riser_lens",
    sourceRouteId: "crown_intake",
    targetRouteId: "riser_echo",
    label: "Crown return lens",
    sourceDistrict: "Crown Intake",
    targetDistrict: "Riser Vents",
    bottleneck: "upper-riser charge turbulence",
    returnsPerStack: 1,
    maxStacks: 2,
    durationReductionPerStack: 0.05,
    effectText: "Each Crown Intake return stabilizes Riser Echo Run by 5%, capped at 10%.",
    topologyText: "High-route proof loops back down into the Riser approach instead of becoming a detached top-zone map."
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

export function routeFeedChainForecastsFromSource(
  state: GameState,
  sourceRouteId: string
): RouteFeedChainSummary[] {
  return ROUTE_FEED_CHAINS
    .filter((chain) => chain.sourceRouteId === sourceRouteId)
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

export function formatRouteFeedPotential(summary: RouteFeedChainSummary): string {
  const percent = Math.round(summary.durationReduction * 100);
  const stateText = summary.stacks > 0
    ? `current target time -${percent}%`
    : "no filed leverage yet";
  return `${summary.sourceDistrict} -> ${summary.targetDistrict}: ${summary.stacks}/${summary.cap}, ${stateText}. ${summary.effectText}`;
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
    effectText: chain.effectText,
    topologyText: chain.topologyText
  };
}

function routeFeedStackCount(state: GameState, chain: RouteFeedChainDef): number {
  const completions = state.completedRoutes[chain.sourceRouteId] ?? 0;
  return Math.min(
    chain.maxStacks,
    Math.floor(completions / Math.max(1, chain.returnsPerStack))
  );
}
