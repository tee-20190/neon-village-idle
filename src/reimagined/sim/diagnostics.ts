import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  PROJECTS,
  PROJECT_ORDER,
  ROUTE_DIRECTIVES,
  ROUTE_FAMILIES,
  ROUTES,
  ROUTE_ORDER
} from "./content";
import {
  ascend,
  canAscend,
  canStartRoute,
  completeRoute,
  applyRouteLoadoutMemory,
  describeCurrentRouteLoadout,
  describeRouteLoadoutMemory,
  formatRewardLine,
  getNextActionTarget,
  initialState,
  isRouteLoadoutMemoryApplied,
  isRouteUnlocked,
  pendingCogs,
  pendingTurns,
  routeDurationMs,
  routeReadinessBonus,
  routeReadinessEffectLine,
  routeRewardPreview,
  selectedRouteDirectiveId,
  startRoute
} from "./engine";
import {
  effectiveRouteCost,
  routeCostReducerBreakdown
} from "./infrastructure";
import {
  nextRouteBreakpointForRoute,
  routeBreakpointsCrossedByReturn,
  routeMemoryCount
} from "./routeBreakpoints";
import {
  formatRouteFeedEffect,
  routeFeedChainForecastsFromSource,
  routeFeedChainForecastsForTarget,
  routeFeedChainSummariesForTarget
} from "./routeFeeds";
import { WORKBENCH_MEMORY_CHOICES } from "./workbench";
import {
  selectedWorksPostureId,
  worksPostureReturnSummary
} from "./worksPosture";
import { worksLedgerExpeditionPreview, worksRailProgress } from "./worksLedger";
import type { GameState, ResourceId, Resources, RouteDef } from "./types";

export type PlanningHorizon = "short" | "overnight" | "climb";

export interface RouteDistrictProfile {
  district: string;
  primaryExport: string;
  secondaryDiscovery: string;
  bottleneck: string;
  nextUnlock: string;
  interaction: string;
  leverage: string;
}

export interface RouteThresholdForecast {
  label: string;
  resource: ResourceId | "returns";
  current: number;
  target: number;
  after: number;
  progress: number;
  forecastProgress: number;
  note: string;
  beforeText?: string;
  afterText?: string;
  effectText?: string;
}

export interface RouteForecast {
  routeId: string;
  district: RouteDistrictProfile;
  durationMs: number;
  expectedReward: Partial<Resources>;
  expectedRewardLine: string;
  directive: {
    label: string;
    purpose: string;
    effectText: string;
    returnText: string;
    readinessText: string | null;
  };
  bottleneck: string;
  nextThreshold: RouteThresholdForecast;
  loadout: RouteLoadoutForecast;
  worksPosture: {
    label: string;
    effectText: string;
    sourceMetric: string;
  } | null;
  feedChains: ReturnType<typeof routeFeedChainForecastsForTarget>;
  outgoingFeedChains: ReturnType<typeof routeFeedChainForecastsFromSource>;
}

export interface RouteTopologyNode {
  routeId: string;
  routeLabel: string;
  district: string;
  tier: number;
  state: "active" | "locked" | "filed" | "dispatchable" | "bottlenecked";
  status: string;
  bottleneck: string;
  stationContext: string;
  nextUnlock: string;
  visualStateHook: string;
  firstClearProjectHook: string | null;
}

export interface RouteTopologyLink {
  id: string;
  label: string;
  sourceDistrict: string;
  targetDistrict: string;
  status: string;
  bottleneck: string;
  effectText: string;
  topologyText: string;
}

export interface RouteTopologyStationCue {
  station: string;
  status: "locked" | "available" | "online";
  detail: string;
  source: string;
}

export interface RouteTopologyStationNode {
  projectId: string;
  station: string;
  status: "locked" | "available" | "online";
  sourceDistrict: string;
  relationship: string;
  unlockText: string;
  costText: string;
}

export interface RouteTopology {
  nodes: RouteTopologyNode[];
  links: RouteTopologyLink[];
  stationCue: RouteTopologyStationCue;
  stations: RouteTopologyStationNode[];
}

export interface RouteLoadoutForecast {
  status: "unsaved" | "saved" | "applied" | "unavailable";
  currentSummary: string;
  savedSummary: string | null;
  currentRewardLine: string;
  savedRewardLine: string | null;
  savedDurationMs: number | null;
  deltaText: string | null;
}

export interface RouteReturnAutopsy {
  headline: string;
  mainSource: string;
  bottleneck: string;
  nextThreshold: string;
  contributions: { label: string; detail: string }[];
}

export interface WorksDiagnostics {
  headline: string;
  bottleneck: {
    label: string;
    detail: string;
    panel: GameState["activePanel"];
    targetId: string;
  };
  nextThreshold: string;
  sourceLines: string[];
}

export interface PlannerRecommendation {
  horizon: PlanningHorizon;
  label: string;
  action: string;
  reason: string;
  source: string;
  panel: GameState["activePanel"];
  targetId: string;
}

export interface AscensionPreview {
  canAscend: boolean;
  reward: {
    cogs: number;
    turns: number;
    label: string;
  };
  requirementRows: {
    label: string;
    have: number;
    need: number;
    missing: number;
    ready: boolean;
  }[];
  keptRows: PreviewRow[];
  resetRows: PreviewRow[];
  convertedRows: PreviewRow[];
  easierRows: PreviewRow[];
  postResetProofRows: PreviewRow[];
  postExpedition: string;
  oneMoreRoute: {
    routeLabel: string;
    cogsDelta: number;
    turnsDelta: number;
    note: string;
  } | null;
  readiness: {
    stacks: number;
    cap: number;
    effectLine: string;
    bonusLine: string;
  } | null;
}

export interface PreviewRow {
  label: string;
  detail: string;
}

export interface MajorExpeditionCompletionReport {
  title: string;
  ceremony: string;
  rows: PreviewRow[];
  nextStep: string;
}

export interface SecondRunComparisonReport {
  title: string;
  summary: string;
  rows: {
    label: string;
    firstRun: string;
    secondRun: string;
    detail: string;
  }[];
}

export type MajorExpeditionCeremonyPhaseId =
  | "ready"
  | "departing"
  | "above"
  | "returned"
  | "memory-mark";

export interface MajorExpeditionCeremonyStep {
  id: MajorExpeditionCeremonyPhaseId;
  label: string;
  detail: string;
}

const ROUTE_DISTRICTS: Record<string, RouteDistrictProfile> = {
  sump_dive: {
    district: "Sump Works",
    primaryExport: "Height proof and early Insight",
    secondaryDiscovery: "Salvage Sense and Coil Basket on first clear",
    bottleneck: "Scrap and Power launch cost",
    nextUnlock: "Gear Stair at 10 Height, Pumphouse Clock at 2 Insight",
    interaction: "First proof wakes Refinery and Workshop context.",
    leverage: "Repeated Sump proof primes Gear Stair and keeps the starter route relevant after its breakpoint."
  },
  pressure_drain: {
    district: "Sump Works",
    primaryExport: "Scrap and Power recovery with Sump mastery proof",
    secondaryDiscovery: "Spent Battery on first clear",
    bottleneck: "Two filed Sump returns and a small Scrap/Power reserve",
    nextUnlock: "Pressure Throttle context and a safer Gear relay setup",
    interaction: "Pressure proof turns repeat Sump play into an explicit recovery route.",
    leverage: "Pressure Drain vents the Switchback Relay instead of making the starter route a dead end."
  },
  gear_stair: {
    district: "Gear Stair",
    primaryExport: "Charge, Height, and route proof",
    secondaryDiscovery: "Stair Compass on first clear",
    bottleneck: "Power launch cost and Charge bank",
    nextUnlock: "Riser Echo at 7 Insight, Major Expedition at 300 Charge",
    interaction: "Compass rigs and Workbench stability improve the climb.",
    leverage: "Gear surveys feed drain relays back to Sump Works and unlock stronger Workshop station context."
  },
  switchback_relay: {
    district: "Gear Stair",
    primaryExport: "Route speed, Charge, and side-stair proof",
    secondaryDiscovery: "Far Stride on first clear",
    bottleneck: "Two filed Gear Stair returns plus a Charge launch stake",
    nextUnlock: "Route Loop project hook and Riser Echo preparation",
    interaction: "Side-route proof improves both Gear routing and automation readiness.",
    leverage: "Switchback Relay makes Gear returns feed back into the main stair instead of being a pure bigger-number route."
  },
  riser_echo: {
    district: "Riser Vents",
    primaryExport: "Charge surge and expedition proof",
    secondaryDiscovery: "Arc Lamp Cage on first clear",
    bottleneck: "Light launch cost and expedition thresholds",
    nextUnlock: "Major Expedition value and stronger Light ceiling pressure",
    interaction: "Light, Charge, and route payload scaling all show in the return.",
    leverage: "Riser pressure stabilizes Gear Stair cadence while pushing expedition thresholds."
  },
  crown_intake: {
    district: "Crown Intake",
    primaryExport: "High-route Charge, Height, and Insight proof",
    secondaryDiscovery: "Veil Gyroscope on first clear",
    bottleneck: "Light, Charge, and high-route proof cost",
    nextUnlock: "Charge Condenser and stronger expedition readiness",
    interaction: "Crown proof loops back into Major Expedition planning without adding combat or a map.",
    leverage: "Crown Soundings add a top-rail readiness stack and route-memory breakpoint."
  }
};

const PROJECT_TOPOLOGY: Record<string, { sourceDistrict: string; relationship: string }> = {
  pumphouse_clock: {
    sourceDistrict: "Sump Works",
    relationship: "Sump proof wakes the first Workshop station and Refinery Max Rate."
  },
  coil_ledger: {
    sourceDistrict: "Gear Stair",
    relationship: "Gear and Insight proof make Route Loop scripting inspectable."
  },
  gearwell_window: {
    sourceDistrict: "Gear Stair + Riser Vents",
    relationship: "Height, Insight, and Charge proof improve Major Expedition memory."
  },
  pressure_throttle: {
    sourceDistrict: "Gear Stair",
    relationship: "Charge proof opens the optional pre-expedition pressure station."
  },
  route_memory: {
    sourceDistrict: "Riser Vents",
    relationship: "Deep route proof preserves filed route history through Major Expedition."
  },
  charge_condenser: {
    sourceDistrict: "Crown Intake",
    relationship: "High-route proof makes the existing Light-to-Charge channel run cleaner."
  }
};

export function getRouteForecast(state: GameState, routeId: string): RouteForecast {
  const route = ROUTES[routeId];
  const reward = routeRewardPreview(state, routeId);
  const nextThreshold = route
    ? pickRouteThreshold(state, route, reward)
    : emptyThreshold();
  const directiveId = selectedRouteDirectiveId(state, routeId);
  const directive = ROUTE_DIRECTIVES[directiveId] ?? ROUTE_DIRECTIVES.survey;
  const readinessText =
    route && directive.readinessStacks > 0
      ? ROUTE_FAMILIES[route.family].readinessText
      : null;
  const routePostureId =
    state.activeRoute?.routeId === routeId
      ? state.activeRoute.worksPostureId
      : selectedWorksPostureId(state);
  const postureSummary = worksPostureReturnSummary(state, routePostureId);

  return {
    routeId,
    district: routeDistrictProfile(routeId, route),
    durationMs: route ? routeDurationMs(state, route) : 0,
    expectedReward: reward,
    expectedRewardLine: formatRewardLine(reward),
    directive: {
      label: directive.label,
      purpose: directive.purpose,
      effectText: directive.effectText,
      returnText: directive.returnText,
      readinessText
    },
    bottleneck: route ? routeBottleneck(state, route, reward, nextThreshold) : "Route unavailable.",
    nextThreshold,
    loadout: route ? routeLoadoutForecast(state, route, reward) : emptyLoadoutForecast(),
    worksPosture: postureSummary
      ? {
          label: postureSummary.label,
          effectText: postureSummary.effectText,
          sourceMetric: postureSummary.sourceMetric
        }
      : null,
    feedChains: routeFeedChainForecastsForTarget(state, routeId),
    outgoingFeedChains: routeFeedChainForecastsFromSource(state, routeId)
  };
}

function routeDistrictProfile(routeId: string, route: RouteDef | undefined): RouteDistrictProfile {
  const profile = ROUTE_DISTRICTS[routeId];
  if (profile && route) {
    return {
      ...profile,
      bottleneck: route.bottleneckText,
      nextUnlock: route.nextUnlockHint
    };
  }
  if (profile) return profile;
  return {
      district: route?.district ?? "Route district",
      primaryExport: "Route proof",
      secondaryDiscovery: "No unique discovery recorded",
      bottleneck: route?.bottleneckText ?? "Launch cost",
      nextUnlock: route?.nextUnlockHint ?? "Next visible route threshold",
      interaction: "Route return feeds the current cycle.",
      leverage: "Route proof feeds the current cycle."
  };
}

export function getRouteTopology(state: GameState): RouteTopology {
  return {
    nodes: ROUTE_ORDER.map((routeId) => {
      const route = ROUTES[routeId];
      const forecast = getRouteForecast(state, routeId);
      const returns = state.completedRoutes[routeId] ?? 0;
      const nodeState =
        state.activeRoute?.routeId === routeId
          ? "active"
          : !route || !isRouteUnlocked(state, route)
            ? "locked"
            : returns > 0
              ? "filed"
              : canStartRoute(state, routeId)
                ? "dispatchable"
                : "bottlenecked";
      const status =
        nodeState === "active"
          ? "Active"
          : nodeState === "locked"
            ? routeUnlockStatus(state, route)
            : nodeState === "filed"
              ? `${returns} filed`
              : nodeState === "dispatchable"
                ? "Dispatchable"
                : "Bottlenecked";
      return {
        routeId,
        routeLabel: route?.label ?? routeId,
        district: forecast.district.district,
        tier: route?.tier ?? 0,
        state: nodeState,
        status,
        bottleneck: routeTopologyBottleneck(nodeState, forecast),
        stationContext: routeTopologyStationContext(routeId, forecast.district),
        nextUnlock: routeTopologyNextUnlock(route, forecast.district),
        visualStateHook: route?.visualStateHook ?? "stage.route.unknown",
        firstClearProjectHook: route?.firstClearProjectHook ?? null
      };
    }),
    links: ROUTE_ORDER.flatMap((routeId) =>
      routeFeedChainForecastsForTarget(state, routeId).map((feed) => ({
        id: feed.id,
        label: feed.label,
        sourceDistrict: feed.sourceDistrict,
        targetDistrict: feed.targetDistrict,
        status: `${feed.stacks}/${feed.cap}`,
        bottleneck: feed.bottleneck,
        effectText: formatRouteFeedEffect(feed),
        topologyText: feed.topologyText
      }))
    ),
    stationCue: routeTopologyStationCue(state),
    stations: routeTopologyStations(state)
  };
}

function routeUnlockStatus(state: GameState, route: RouteDef | undefined): string {
  if (!route) return "Locked";
  if (route.unlockRouteId) {
    const have = state.completedRoutes[route.unlockRouteId] ?? 0;
    const need = route.unlockRouteReturns ?? 1;
    const missing = Math.max(0, need - have);
    if (missing > 0) {
      const source = ROUTES[route.unlockRouteId]?.label ?? route.unlockRouteId;
      return `Locked: file ${missing} more ${source} return${missing === 1 ? "" : "s"}`;
    }
  }
  if (route.unlockResource) {
    const missing = Math.max(0, route.unlockAmount - state.r[route.unlockResource]);
    if (missing > 0) {
      return `Locked: needs ${formatAmount(missing)} ${formatResourceName(route.unlockResource)}`;
    }
  }
  return "Locked by route cost";
}

function routeTopologyBottleneck(
  nodeState: RouteTopologyNode["state"],
  forecast: RouteForecast
): string {
  if (nodeState === "locked" || nodeState === "bottlenecked") return forecast.bottleneck;
  return forecast.district.bottleneck;
}

function routeTopologyStationContext(routeId: string, profile: RouteDistrictProfile): string {
  if (routeId === "sump_dive") return "Refinery + Workshop wake from first proof.";
  if (routeId === "pressure_drain") return "Lower Sump recovery proof vents the next Gear relay.";
  if (routeId === "gear_stair") return "Compass rigs + Workbench stabilize the climb.";
  if (routeId === "switchback_relay") return "Side-stair proof pushes route speed and Route Loop context.";
  if (routeId === "riser_echo") return "Light, Charge, and route payload scaling.";
  return profile.interaction;
}

function routeTopologyNextUnlock(route: RouteDef | undefined, profile: RouteDistrictProfile): string {
  return route?.nextUnlockHint ?? profile.nextUnlock;
}

function routeTopologyStationCue(state: GameState): RouteTopologyStationCue {
  const project = PROJECTS.pumphouse_clock;
  const unlockResource = project.unlockResource;
  const have = unlockResource ? state.r[unlockResource] : 0;
  const need = project.unlockAmount;
  const missing = Math.max(0, need - have);
  if (state.projects.pumphouse_clock) {
    return {
      station: project.label,
      status: "online",
      detail: "Station online: Sump route proof now powers Refinery Max Rate and stronger crank yields.",
      source: "Sump Works -> Workshop station"
    };
  }
  if (missing <= 0) {
    const costMissing = missingCostParts(state, project.cost);
    return {
      station: project.label,
      status: "available",
      detail: costMissing.length > 0
        ? `Station visible: ${project.label} is unlocked; Workshop build cost still needs ${formatList(costMissing)}.`
        : `Station available: Workshop can build ${project.label} from current ${formatResourceName(unlockResource ?? "insight")} proof.`,
      source: "Sump Works route returns supply the proof."
    };
  }
  return {
    station: project.label,
    status: "locked",
    detail: `Locked system: ${project.label} needs ${formatAmount(missing)} more ${formatResourceName(unlockResource ?? "insight")}. Sump Works returns are the honest source.`,
    source: "Sump Works -> Workshop station"
  };
}

function routeTopologyStations(state: GameState): RouteTopologyStationNode[] {
  return PROJECT_ORDER.flatMap((projectId) => {
    const project = PROJECTS[projectId];
    if (!project) return [];
    const meta = PROJECT_TOPOLOGY[projectId] ?? {
      sourceDistrict: "The Works",
      relationship: "Workshop project links existing route proof back into the machine."
    };
    const unlockResource = project.unlockResource;
    const missingUnlock = unlockResource
      ? Math.max(0, project.unlockAmount - state.r[unlockResource])
      : 0;
    const costMissing = missingCostParts(state, project.cost);
    const online = Boolean(state.projects[projectId]);
    const status: RouteTopologyStationNode["status"] = online
      ? "online"
      : missingUnlock > 0
        ? "locked"
        : "available";
    const unlockText = online
      ? "Online station"
      : missingUnlock > 0 && unlockResource
        ? `Locked: needs ${formatAmount(missingUnlock)} ${formatResourceName(unlockResource)}`
        : unlockResource
          ? `Unlocked by ${formatResourceName(unlockResource)} proof`
          : "Unlocked";
    const costText = online
      ? "Filed infrastructure"
      : status === "locked"
        ? "Source route still matters"
        : costMissing.length > 0
          ? `Build cost short: ${formatList(costMissing)}`
          : "Buildable now";
    return [{
      projectId,
      station: project.label,
      status,
      sourceDistrict: meta.sourceDistrict,
      relationship: meta.relationship,
      unlockText,
      costText
    }];
  });
}

export function getRouteReturnAutopsy(state: GameState): RouteReturnAutopsy | null {
  const summary = state.lastRouteReturn;
  if (!summary) return null;
  const route = ROUTES[summary.routeId];
  if (!route) return null;

  const baseReward = route.reward;
  const scaledDelta = subtractRewards(summary.reward, baseReward);
  const largest = largestResource(summary.reward);
  const works = getWorksDiagnostics(state);
  const forecast = getRouteForecast(state, summary.routeId);
  const contributions: RouteReturnAutopsy["contributions"] = [
    {
      label: "Route baseline",
      detail: formatRewardLine(baseReward)
    }
  ];

  if (hasPositiveReward(scaledDelta)) {
    contributions.push({
      label: "Loadout, rigs, and route scaling",
      detail: `Added ${formatRewardLine(scaledDelta)} beyond the base route table.`
    });
  }

  if (summary.calibration) {
    contributions.push({
      label: "Workbench calibration",
      detail:
        `${summary.calibration.gradeLabel}: ` +
        `speed +${asPct(summary.calibration.speedBoost)}, ` +
        `quality +${asPct(summary.calibration.qualityBoost)}, ` +
        `choice +${asPct(summary.calibration.choiceBoost)}, ` +
        `stability +${asPct(summary.calibration.stabilityBoost)}.`
    });
  }

  if (summary.loadoutIntent) {
    contributions.push({
      label: "Route kit memory",
      detail: summary.loadoutIntent.detail
    });
  }

  contributions.push({
    label: "Directive",
    detail: `${summary.directive.label}: ${summary.directive.returnText}`
  });

  if (summary.readiness) {
    contributions.push({
      label: "Readiness stack",
      detail:
        `${summary.readiness.familyLabel} ${summary.readiness.total}/${summary.readiness.cap}. ` +
        `${summary.readiness.effectText}`
    });
  }

  if (summary.worksPosture) {
    contributions.push({
      label: "Works posture",
      detail: `${summary.worksPosture.label}: ${summary.worksPosture.effectText} Source: ${summary.worksPosture.sourceMetric}.`
    });
  }

  for (const feed of summary.feedChains) {
    contributions.push({
      label: "Route feed chain",
      detail: formatRouteFeedEffect(feed)
    });
  }

  if (summary.feedChains.length === 0) {
    for (const feed of routeFeedChainSummariesForTarget(state, summary.routeId)) {
      contributions.push({
        label: "Route feed chain",
        detail: formatRouteFeedEffect(feed)
      });
    }
  }

  if (summary.foundEquipmentLabel || summary.foundRigLabel) {
    contributions.push({
      label: "First-clear recovery",
      detail: [
        summary.foundEquipmentLabel ? `gear: ${summary.foundEquipmentLabel}` : "",
        summary.foundRigLabel ? `rig: ${summary.foundRigLabel}` : ""
      ].filter(Boolean).join("; ")
    });
  }

  contributions.push({
    label: "Route memory",
    detail: `${summary.completedCount} ${summary.routeLabel} return${summary.completedCount === 1 ? "" : "s"} filed this run.`
  });

  const reducer = routeCostReducerBreakdown(state);
  if (
    reducer.bestReturn &&
    reducer.bestReturn.routeId === summary.routeId &&
    reducer.bestReturn.completedCount === summary.completedCount
  ) {
    contributions.push({
      label: "Workshop forecast",
      detail: `${summary.routeLabel} is the best certified return this cycle; launch-cost reducer now ${asPct(reducer.current)} of ${asPct(reducer.cap)} cap.`
    });
  }

  for (const breakpoint of routeBreakpointsCrossedByReturn(state, summary.routeId)) {
    contributions.push({
      label: "Breakpoint unlocked",
      detail: `${breakpoint.label}: ${breakpoint.effectText}`
    });
  }

  return {
    headline: `${summary.routeLabel} landed ${formatRewardLine(summary.reward)}.`,
    mainSource: largest
      ? `${formatResourceName(largest.resource)} was the largest landed value at ${formatAmount(largest.amount)}.`
      : "This return carried no measurable resource delta.",
    bottleneck: works.bottleneck.detail,
    nextThreshold: forecast.nextThreshold.note,
    contributions
  };
}

function routeLoadoutForecast(
  state: GameState,
  route: RouteDef,
  currentReward: Partial<Resources>
): RouteLoadoutForecast {
  const current = describeCurrentRouteLoadout(state, route.id);
  const memory = describeRouteLoadoutMemory(state, route.id);
  if (!memory) {
    return {
      status: "unsaved",
      currentSummary: current?.detail ?? "Current operator kit drives this forecast.",
      savedSummary: null,
      currentRewardLine: formatRewardLine(currentReward),
      savedRewardLine: null,
      savedDurationMs: null,
      deltaText: "No route kit saved yet."
    };
  }

  const savedState = applyRouteLoadoutMemory(state, route.id);
  const applied = isRouteLoadoutMemoryApplied(state, route.id);
  const available = isRouteLoadoutMemoryApplied(savedState, route.id);
  if (!available) {
    return {
      status: "unavailable",
      currentSummary: current?.detail ?? "Current operator kit drives this forecast.",
      savedSummary: memory.detail,
      currentRewardLine: formatRewardLine(currentReward),
      savedRewardLine: null,
      savedDurationMs: null,
      deltaText: "Saved kit cannot be fully applied because one saved item or rig is missing."
    };
  }

  const savedReward = routeRewardPreview(savedState, route.id);
  const savedDurationMs = routeDurationMs(savedState, route);
  return {
    status: applied ? "applied" : "saved",
    currentSummary: current?.detail ?? "Current operator kit drives this forecast.",
    savedSummary: memory.detail,
    currentRewardLine: formatRewardLine(currentReward),
    savedRewardLine: formatRewardLine(savedReward),
    savedDurationMs,
    deltaText: routeLoadoutDeltaText(currentReward, savedReward, state, savedState, route)
  };
}

function emptyLoadoutForecast(): RouteLoadoutForecast {
  return {
    status: "unavailable",
    currentSummary: "Route unavailable.",
    savedSummary: null,
    currentRewardLine: "none",
    savedRewardLine: null,
    savedDurationMs: null,
    deltaText: null
  };
}

function routeLoadoutDeltaText(
  currentReward: Partial<Resources>,
  savedReward: Partial<Resources>,
  currentState: GameState,
  savedState: GameState,
  route: RouteDef
): string | null {
  const rewardDelta = rewardDeltas(savedReward, currentReward);
  const pieces = Object.entries(rewardDelta)
    .filter(([, amount]) => Math.abs(amount ?? 0) >= 0.01)
    .map(([resource, amount]) => `${signedAmount(amount ?? 0)} ${formatResourceName(resource as ResourceId)}`);
  const currentDuration = routeDurationMs(currentState, route);
  const savedDuration = routeDurationMs(savedState, route);
  const durationDelta = currentDuration - savedDuration;
  if (Math.abs(durationDelta) >= 500) {
    pieces.push(`${signedDuration(durationDelta)} route time`);
  }
  return pieces.length > 0 ? `Saved kit delta: ${pieces.join(", ")}.` : "Saved kit matches the current forecast.";
}

function rewardDeltas(
  proposed: Partial<Resources>,
  current: Partial<Resources>
): Partial<Resources> {
  const out: Partial<Resources> = {};
  const keys = new Set([...Object.keys(proposed), ...Object.keys(current)]) as Set<ResourceId>;
  for (const key of keys) {
    const delta = (proposed[key] ?? 0) - (current[key] ?? 0);
    if (Math.abs(delta) >= 0.01) out[key] = delta;
  }
  return out;
}

export function getWorksDiagnostics(state: GameState): WorksDiagnostics {
  const objective = getNextActionTarget(state);
  const threshold = currentBestThreshold(state);
  return {
    headline: state.activeRoute
      ? `${ROUTES[state.activeRoute.routeId]?.label ?? "A route"} is currently moving.`
      : state.lastRouteReturn
        ? "A route return is waiting for review."
        : "The Works is idle-ready; choose the next bottleneck to attack.",
    bottleneck: {
      label: labelForPriority(objective.priority),
      detail: objective.text,
      panel: objective.panel,
      targetId: objective.targetId
    },
    nextThreshold: threshold,
    sourceLines: [
      "Route forecasts use the same reward scaler as route completion.",
      `Major Expedition Cogs use Charge chunks at ${ASCEND_CHARGE_THRESHOLD}, route proof, and Gearwell Window if built.`,
      "Offline settlement uses real ticks at 80% simulated uptime and stops at the 24 hour cap."
    ]
  };
}

export function getPlannerRecommendation(
  state: GameState,
  horizon: PlanningHorizon
): PlannerRecommendation {
  const objective = getNextActionTarget(state);
  if (horizon === "short") {
    const routeId = bestStartableRouteId(state);
    if (routeId) {
      const route = ROUTES[routeId];
      const forecast = getRouteForecast(state, routeId);
      return {
        horizon,
        label: "Short check-in",
        action: `Dispatch ${route.label}.`,
        reason: `${forecast.expectedRewardLine}; ${forecast.nextThreshold.note}`,
        source: "Best currently affordable route by unlock order.",
        panel: "routes",
        targetId: `route-${routeId}`
      };
    }
    return {
      horizon,
      label: "Short check-in",
      action: objective.cta,
      reason: objective.text,
      source: "Next Action priority ladder.",
      panel: objective.panel,
      targetId: objective.targetId
    };
  }

  if (horizon === "overnight") {
    if (state.activeRoute) {
      const route = ROUTES[state.activeRoute.routeId];
      return {
        horizon,
        label: "Away run",
        action: `Let ${route?.label ?? "the active route"} finish before changing panels.`,
        reason: "Offline settlement will advance the same route and jobs at the bounded offline rate.",
        source: "Active route plus offline tick settlement.",
        panel: "routes",
        targetId: state.activeRoute ? `route-active-${state.activeRoute.routeId}` : "routes-active"
      };
    }
    const longest = longestStartableRouteId(state);
    if (longest) {
      const route = ROUTES[longest];
      const forecast = getRouteForecast(state, longest);
      return {
        horizon,
        label: "Away run",
        action: `Set ${route.label} before stepping away.`,
        reason: `${forecast.durationMs / 1000 >= 30 ? "Longer route window" : "Clean route window"} with ${forecast.expectedRewardLine}.`,
        source: "Longest currently affordable route and offline cap disclosure.",
        panel: "routes",
        targetId: `route-${longest}`
      };
    }
    return {
      horizon,
      label: "Away run",
      action: objective.cta,
      reason: "No route is affordable, so the safest away setup is the current Next Action.",
      source: "Next Action priority ladder.",
      panel: objective.panel,
      targetId: objective.targetId
    };
  }

  const preview = previewAscension(state);
  if (preview.canAscend) {
    return {
      horizon,
      label: "Climb plan",
      action: "Review the Major Expedition preview.",
      reason: `${preview.reward.label}; ${preview.postExpedition}`,
      source: "Ascension preview reconciled with ascend().",
      panel: "ascend",
      targetId: "ascend-ready"
    };
  }
  const routeId = bestRouteForAscensionGap(state);
  if (routeId) {
    const route = ROUTES[routeId];
    const forecast = getRouteForecast(state, routeId);
    return {
      horizon,
      label: "Climb plan",
      action: canStartRoute(state, routeId)
        ? `Push ${route.label}.`
        : `Prepare for ${route.label}.`,
      reason: forecast.bottleneck,
      source: "Largest current Major Expedition requirement gap.",
      panel: "routes",
      targetId: `route-${routeId}`
    };
  }
  return {
    horizon,
    label: "Climb plan",
    action: objective.cta,
    reason: objective.text,
    source: "Next Action priority ladder.",
    panel: objective.panel,
    targetId: objective.targetId
  };
}

export function previewAscension(state: GameState): AscensionPreview {
  const cogs = pendingCogs(state);
  const turns = pendingTurns(state);
  const post = canAscend(state) ? ascend(state) : null;
  const oneMoreRoute = oneMoreRoutePreview(state);
  const readiness = routeReadinessPreview(state);
  const routeMemoryPreserved = Boolean(
    state.projects.route_memory && state.infrastructure.bestRouteReturn
  );
  const ledgerPreview = worksLedgerExpeditionPreview(state);
  const rail = worksRailProgress(state);
  const postReducer = post ? routeCostReducerBreakdown(post) : null;
  const postWithoutCertifiedReturn = post
    ? routeCostReducerBreakdown({
        ...post,
        infrastructure: { ...post.infrastructure, bestRouteReturn: null }
      }).current
    : 0;
  const proofState = post ?? state;
  return {
    canAscend: canAscend(state),
    reward: {
      cogs,
      turns,
      label: canAscend(state)
        ? `+${cogs} Cog${cogs === 1 ? "" : "s"} / +${turns} Turns Above`
        : "No expedition reward until Charge, Height, and Insight are ready"
    },
    requirementRows: [
      requirement("Charge", state.r.charge, ASCEND_CHARGE_THRESHOLD),
      requirement("Height", state.r.height, ASCEND_HEIGHT_THRESHOLD),
      requirement("Insight", state.r.insight, ASCEND_INSIGHT_THRESHOLD)
    ],
    keptRows: [
      {
        label: "Permanent memory",
        detail: "Cogs, bought perks, gear, rig inventory, saved frames, Workshop projects, automation settings, and lifetime stats stay."
      },
      {
        label: "Workbench memory",
        detail: "Operator ledger, Atlas fragments, mastery, and selected Workbench memory carry through the expedition."
      },
      {
        label: "Works posture",
        detail: state.worksPosture.active !== "balanced"
          ? "The selected route/stability/refinery posture carries through and can be cleared or switched next cycle."
          : "No posture is selected; next cycle stays neutral unless you choose one after enough proof."
      },
      {
        label: "Works Ledger rail",
        detail: `Calibration Rail level ${rail.level}/${rail.cap} and capped residue stay with the Ledger. Current route-duration trim: ${Math.round((1 - rail.durationMultiplier) * 1000) / 10}%.`
      },
      {
        label: "Route Memory project",
        detail: state.projects.route_memory
          ? "Route return counts, the last return card, and the best certified return are preserved."
          : "Route return counts, the last return card, and certified return compression reset until Route Memory is built."
      }
    ],
    resetRows: [
      {
        label: "Cycle resources",
        detail: "Scrap, Power, Light, Charge, Height, and Insight reset to the new cycle baseline."
      },
      {
        label: "Temporary work",
        detail: "Active jobs, active route, job upgrades, and temporary pacing reset."
      },
      {
        label: "Route proof without memory",
        detail: state.projects.route_memory
          ? "Protected by Route Memory this cycle."
          : "Completed route counts are cycle-local and will reset."
      }
    ],
    convertedRows: [
      {
        label: "Cycle proof",
        detail: canAscend(state)
          ? `Charge, Height, and Insight convert into +${cogs} Cog${cogs === 1 ? "" : "s"} and +${turns} Turns Above.`
          : "Charge, Height, and Insight will convert once all expedition thresholds are ready."
      },
      {
        label: "Ledger permanence",
        detail: canAscend(state)
          ? `${ledgerPreview.railSummary} ${ledgerPreview.residueSummary}`
          : "The Calibration Rail and residue preview appear once the expedition thresholds are ready."
      },
      {
        label: "Filed readiness",
        detail: readiness
          ? `${readiness.stacks}/${readiness.cap} route-readiness stack${readiness.stacks === 1 ? "" : "s"} are counted in the reward and then cleared.`
          : "No temporary route-readiness stacks are waiting to convert."
      },
      {
        label: "Certified return",
        detail: routeMemoryPreserved && state.infrastructure.bestRouteReturn
          ? `${state.infrastructure.bestRouteReturn.routeLabel} stays filed as launch-cost compression instead of being wiped.`
          : "Best-return launch-cost compression resets unless Route Memory is built before the climb."
      }
    ],
    easierRows: [
      {
        label: "Known route setup",
        detail:
          routeMemoryPreserved && postReducer
            ? `Next cycle opens with ${asPct(postReducer.current)} launch-cost compression instead of ${asPct(postWithoutCertifiedReturn)} project-only compression.`
            : routeMemoryPreserved
              ? `Current cycle is using ${asPct(routeCostReducerBreakdown(state).current)} launch-cost compression from preserved route proof.`
            : "Next cycle keeps permanent projects, but loses the best-return compression tier without Route Memory."
      },
      {
        label: "Route proof",
        detail: state.projects.route_memory
          ? `${routeMemoryCount(state)} filed route return${routeMemoryCount(state) === 1 ? "" : "s"} remain available for route-memory breakpoints.`
          : "Filed route returns are cycle-local until Route Memory is built."
      },
      {
        label: "Capped residue",
        detail: canAscend(state) && ledgerPreview.residueAfter > 0
          ? `Next cycle starts with ${ledgerPreview.starterResources.scrap ?? 0} Scrap and ${ledgerPreview.starterResources.power ?? 0} Power from residue. There is no claim button or timing window.`
          : "No residue starter buffer yet; overflow is capped and only files during Major Expedition."
      }
    ],
    postResetProofRows: [
      {
        label: "Machine remembers",
        detail:
          proofState.infrastructure.bestRouteReturn
            ? `Cycle ${proofState.cycle} starts with ${proofState.infrastructure.bestRouteReturn.routeLabel} still certified in The Works Ledger.`
            : "The next cycle starts clean unless Route Memory has a certified return to carry forward."
      },
      {
        label: "No false urgency",
        detail:
          proofState.lastRouteReturn && proofState.lastRouteReturn.filedAtCycle !== proofState.cycle
            ? "The preserved return card stays inspectable but does not fire a fresh route-return cue."
            : "Only current-cycle route returns create route-return cues."
      },
      {
        label: "Posture remains optional",
        detail: proofState.worksPosture.active !== "balanced"
          ? "The selected Works posture is visible in Ascend and Stats, but it does not create a Next Action or tab badge by itself."
          : "Neutral posture has no hidden penalty and creates no Next Action or tab badge."
      }
    ],
    postExpedition: post
      ? getNextActionTarget(post).text
      : missingAscensionLine(state),
    oneMoreRoute,
    readiness
  };
}

export function majorExpeditionCompletionReport(
  state: GameState
): MajorExpeditionCompletionReport | null {
  if (state.ascension.count <= 0) return null;
  const lastAscend = [...state.log].reverse().find((entry) => entry.kind === "ascend");
  const rail = worksRailProgress(state);
  const diagnostics = getWorksDiagnostics(state);
  const cogs = Math.floor(state.r.cogs);
  return {
    title: `Major Expedition ${state.ascension.count} complete`,
    ceremony:
      lastAscend?.text ??
      `Turn ${Math.max(1, state.ascension.turns)} is remembered in The Works.`,
    rows: [
      {
        label: "Remembered proof",
        detail: `${state.ascension.turns} Turns Above and ${cogs} Cog${cogs === 1 ? "" : "s"} are available after the reset.`
      },
      {
        label: "Ledger permanence",
        detail: `Calibration Rail level ${rail.level}/${rail.cap}, ${state.worksLedger.residue} capped residue, and ${state.lifetime.ascends} lifetime expedition${state.lifetime.ascends === 1 ? "" : "s"} are filed.`
      },
      {
        label: "Route Memory",
        detail: state.projects.route_memory
          ? "Route counts, latest return, and best certified return stayed attached to The Works."
          : "Route proof reset because Route Memory is not built yet."
      }
    ],
    nextStep: `Next bottleneck: ${diagnostics.bottleneck.label}. ${diagnostics.bottleneck.detail}`
  };
}

export function secondRunComparisonReport(
  state: GameState
): SecondRunComparisonReport | null {
  if (state.ascension.count < 1) return null;
  const baseline = initialState();
  const route = ROUTES.sump_dive;
  const baselineCost = effectiveRouteCost(baseline, route.cost, route);
  const currentCost = effectiveRouteCost(state, route.cost, route);
  const baselineDuration = routeDurationMs(baseline, route);
  const currentDuration = routeDurationMs(state, route);
  const memoryChoice = state.workbench.selectedMemory
    ? WORKBENCH_MEMORY_CHOICES[state.workbench.selectedMemory]
    : null;
  const modifiers = state.workbench.persistentModifiers;
  const costReducer = routeCostReducerBreakdown(state);

  return {
    title: `Run ${state.cycle} vs first run`,
    summary:
      state.workbench.pendingMemoryChoice
        ? "A Route Memory primer choice is waiting; pick one to lock the second-run compression identity."
        : memoryChoice
          ? `${memoryChoice.label} is filed. The second run now exposes what became faster, cheaper, or easier to read.`
          : "The expedition is complete, but no first memory has been selected yet.",
    rows: [
      {
        label: "Starter route cost",
        firstRun: formatRewardLine(baselineCost),
        secondRun: formatRewardLine(currentCost),
        detail: costReducer.contributions.length > 0
          ? costReducer.contributions.map((item) => item.detail).join(" ")
          : "No launch-cost memory is active yet."
      },
      {
        label: "Starter route time",
        firstRun: formatDurationLabel(baselineDuration),
        secondRun: formatDurationLabel(currentDuration),
        detail:
          currentDuration < baselineDuration
            ? "Turns Above, route scripts, rig memory, rail proof, or Remembered Route compressed dispatch time."
            : "Route duration is still first-run length until route-speed memory or rail proof is earned."
      },
      {
        label: "Routine work pace",
        firstRun: "100% job duration",
        secondRun: `${Math.round((1 - modifiers.jobSpeedBonus) * 100)}% job duration`,
        detail:
          modifiers.jobSpeedBonus > 0
            ? "Remembered Hands makes routine fixer work start faster after the climb."
            : "No hands memory is filed; routine job timing is carried by Cogs, gear, and Turns Above only."
      },
      {
        label: "Light reroute",
        firstRun: "100% Light handling",
        secondRun: `${Math.round((1 + modifiers.lightMemoryBonus) * 100)}% Light handling`,
        detail:
          modifiers.lightMemoryBonus > 0
            ? "Remembered Light improves Light output and the soft-cap threshold used by route prep."
            : "No Light memory is filed; Light routing stays at first-run handling."
      },
      {
        label: "First memory",
        firstRun: "No route memory",
        secondRun: memoryChoice?.label ?? "Choice pending",
        detail:
          memoryChoice?.description ??
          "Pick one primer memory from Workbench to decide what the second run proves."
      }
    ]
  };
}

export function majorExpeditionCeremonyPlan(
  state: GameState
): MajorExpeditionCeremonyStep[] {
  const preview = previewAscension(state);
  const rewardLabel = preview.reward.label;
  const kept = preview.keptRows.map((row) => row.label).join(", ");
  const converted = preview.convertedRows.map((row) => row.label).join(", ");
  const easier = preview.easierRows[0]?.detail ?? preview.postExpedition;
  return [
    {
      id: "ready",
      label: "Major Expedition ready",
      detail: canAscend(state)
        ? `${rewardLabel} is ready. Review kept, reset, converted, newly easier, and next-cycle effect before departing.`
        : `Not ready yet. ${missingAscensionLine(state)}`
    },
    {
      id: "departing",
      label: "Departing The Works",
      detail:
        "Scrap, Power, Light, Charge, Height, Insight, active jobs, active route, and cycle upgrades are packed away as reset-state proof."
    },
    {
      id: "above",
      label: "Above the Gearwell",
      detail: `Converted proof: ${converted}. The climb reads Charge, Height, Insight, route readiness, and certified route proof.`
    },
    {
      id: "returned",
      label: "Returned to The Works",
      detail: `Kept proof: ${kept}. Cogs, perks, gear, rigs, Workshop infrastructure, automation settings, and route memory remain legible.`
    },
    {
      id: "memory-mark",
      label: "Memory mark filed",
      detail: `Newly easier: ${easier}`
    }
  ];
}

function pickRouteThreshold(
  state: GameState,
  route: RouteDef,
  reward: Partial<Resources>
): RouteThresholdForecast {
  const candidates: (RouteThresholdForecast & { priority: number })[] = [];
  const currentReturns = state.completedRoutes[route.id] ?? 0;
  const nextBreakpoint = nextRouteBreakpointForRoute(state, route.id);
  if (nextBreakpoint) {
    candidates.push(withPriority(
      {
        label: nextBreakpoint.label,
        resource: "returns",
        current: nextBreakpoint.current,
        target: nextBreakpoint.target,
        after: nextBreakpoint.after,
        progress: nextBreakpoint.progress,
        forecastProgress: nextBreakpoint.forecastProgress,
        beforeText: nextBreakpoint.beforeText,
        afterText: nextBreakpoint.afterText,
        effectText: nextBreakpoint.effectText,
        note: nextBreakpoint.after >= nextBreakpoint.target
          ? `${nextBreakpoint.label} unlocks after this return: ${nextBreakpoint.effectText}`
          : `${nextBreakpoint.label}: ${nextBreakpoint.after} / ${nextBreakpoint.target} filed after this return; ${nextBreakpoint.effectText}`
      },
      0
    ));
  }

  for (const id of ROUTE_ORDER) {
    const target = ROUTES[id];
    if (!target || target.id === route.id || isRouteUnlocked(state, target)) continue;
    if (target.unlockRouteId === route.id) {
      const targetReturns = target.unlockRouteReturns ?? 1;
      candidates.push(withPriority(
        {
          label: `${target.label} unlock`,
          resource: "returns",
          current: currentReturns,
          target: targetReturns,
          after: currentReturns + 1,
          progress: currentReturns / Math.max(1, targetReturns),
          forecastProgress: (currentReturns + 1) / Math.max(1, targetReturns),
          note: currentReturns + 1 >= targetReturns
            ? `${target.label} unlocks after this return.`
            : `${target.label}: ${currentReturns + 1} / ${targetReturns} required returns after this run.`
        },
        1
      ));
      continue;
    }
    if (!target.unlockResource || (reward[target.unlockResource] ?? 0) <= 0) continue;
    candidates.push(withPriority(
      makeResourceThreshold({
        label: `${target.label} unlock`,
        resource: target.unlockResource,
        current: state.r[target.unlockResource],
        target: target.unlockAmount,
        after: state.r[target.unlockResource] + (reward[target.unlockResource] ?? 0)
      }),
      1
    ));
  }

  for (const id of PROJECT_ORDER) {
    const project = PROJECTS[id];
    if (!project || state.projects[id]) continue;
    const need = mostRelevantProjectNeed(state, project.cost, reward);
    if (!need) continue;
    candidates.push(withPriority(
      makeResourceThreshold({
        label: `${project.label} build`,
        resource: need.resource,
        current: state.r[need.resource],
        target: need.target,
        after: state.r[need.resource] + (reward[need.resource] ?? 0)
      }),
      2
    ));
  }

  for (const item of [
    { label: "Major Expedition Charge", resource: "charge" as const, target: ASCEND_CHARGE_THRESHOLD },
    { label: "Major Expedition Height", resource: "height" as const, target: ASCEND_HEIGHT_THRESHOLD },
    { label: "Major Expedition Insight", resource: "insight" as const, target: ASCEND_INSIGHT_THRESHOLD }
  ]) {
    if ((reward[item.resource] ?? 0) <= 0) continue;
    if (state.r[item.resource] >= item.target) continue;
    candidates.push(withPriority(
      makeResourceThreshold({
        label: item.label,
        resource: item.resource,
        current: state.r[item.resource],
        target: item.target,
        after: state.r[item.resource] + (reward[item.resource] ?? 0)
      }),
      3
    ));
  }

  const nextProof = nextProofThreshold(state, route, reward);
  if (nextProof) candidates.push(withPriority(nextProof, 4));

  candidates.push(withPriority({
    label: "Next route record",
    resource: "returns",
    current: currentReturns,
    target: currentReturns + 1,
    after: currentReturns + 1,
    progress: currentReturns / Math.max(1, currentReturns + 1),
    forecastProgress: 1,
    note: `${route.label} will file return ${currentReturns + 1}.`
  }, 5));

  candidates.sort(
    (a, b) =>
      a.priority - b.priority ||
      b.forecastProgress - a.forecastProgress ||
      a.target - b.target
  );
  const { priority: _priority, ...threshold } = candidates[0] ?? withPriority(emptyThreshold(), 9);
  return threshold;
}

function routeBottleneck(
  state: GameState,
  route: RouteDef,
  reward: Partial<Resources>,
  threshold: RouteThresholdForecast
): string {
  if (!isRouteUnlocked(state, route) && route.unlockResource) {
    const missing = Math.max(0, route.unlockAmount - state.r[route.unlockResource]);
    return `Route locked by ${formatAmount(missing)} ${formatResourceName(route.unlockResource)}.`;
  }
  const missingCost = missingCostParts(state, effectiveRouteCost(state, route.cost, route));
  if (missingCost.length > 0) {
    return `Launch cost missing ${formatList(missingCost)}.`;
  }
  if (threshold.forecastProgress >= 1 && threshold.progress < 1) {
    return `This run reaches ${threshold.label}.`;
  }
  if (hasPositiveReward(reward)) {
    return `${threshold.label}: ${threshold.note}`;
  }
  return "No measurable reward forecast from current route state.";
}

function currentBestThreshold(state: GameState): string {
  if (canAscend(state)) {
    return `Major Expedition ready for ${pendingCogs(state)} Cog${pendingCogs(state) === 1 ? "" : "s"} and ${pendingTurns(state)} Turns Above.`;
  }
  const routeId = bestStartableRouteId(state) ?? bestRouteForAscensionGap(state);
  if (routeId) return getRouteForecast(state, routeId).nextThreshold.note;
  return missingAscensionLine(state);
}

function routeReadinessPreview(state: GameState): AscensionPreview["readiness"] {
  const effectLine = routeReadinessEffectLine(state);
  if (!effectLine) return null;
  return {
    stacks: state.routeReadiness.stacks.length,
    cap: state.routeReadiness.cap,
    effectLine,
    bonusLine: formatRewardLine(routeReadinessBonus(state))
  };
}

function bestStartableRouteId(state: GameState): string | null {
  for (let i = ROUTE_ORDER.length - 1; i >= 0; i -= 1) {
    const id = ROUTE_ORDER[i];
    if (canStartRoute(state, id)) return id;
  }
  return null;
}

function longestStartableRouteId(state: GameState): string | null {
  let best: string | null = null;
  let bestDuration = -1;
  for (const id of ROUTE_ORDER) {
    const route = ROUTES[id];
    if (!route || !canStartRoute(state, id)) continue;
    const duration = routeDurationMs(state, route);
    if (duration > bestDuration) {
      best = id;
      bestDuration = duration;
    }
  }
  return best;
}

function bestRouteForAscensionGap(state: GameState): string | null {
  const gaps = [
    { resource: "charge", missing: Math.max(0, ASCEND_CHARGE_THRESHOLD - state.r.charge) },
    { resource: "height", missing: Math.max(0, ASCEND_HEIGHT_THRESHOLD - state.r.height) },
    { resource: "insight", missing: Math.max(0, ASCEND_INSIGHT_THRESHOLD - state.r.insight) }
  ] satisfies { resource: ResourceId; missing: number }[];

  gaps.sort((a, b) => b.missing - a.missing);

  for (const gap of gaps) {
    if (gap.missing <= 0) continue;
    for (let i = ROUTE_ORDER.length - 1; i >= 0; i -= 1) {
      const id = ROUTE_ORDER[i];
      const reward = routeRewardPreview(state, id);
      if ((reward[gap.resource] ?? 0) > 0) return id;
    }
  }
  return bestStartableRouteId(state);
}

function oneMoreRoutePreview(state: GameState): AscensionPreview["oneMoreRoute"] {
  const routeId = bestStartableRouteId(state);
  if (!routeId) return null;
  const route = ROUTES[routeId];
  const afterRoute = completeRoute(startRoute(state, routeId));
  if (!afterRoute.lastRouteReturn || afterRoute === state) return null;
  const cogsDelta = pendingCogs(afterRoute) - pendingCogs(state);
  const turnsDelta = pendingTurns(afterRoute) - pendingTurns(state);
  const note =
    cogsDelta > 0 || turnsDelta > 0
      ? `One more ${route.label} changes the preview by ${signed(cogsDelta)} Cog${Math.abs(cogsDelta) === 1 ? "" : "s"} and ${signed(turnsDelta)} Turns.`
      : `One more ${route.label} adds ${formatRewardLine(afterRoute.lastRouteReturn.reward)} but does not change the current Cog/Turn preview yet.`;
  return {
    routeLabel: route.label,
    cogsDelta,
    turnsDelta,
    note
  };
}

function requirement(label: string, have: number, need: number): AscensionPreview["requirementRows"][number] {
  const missing = Math.max(0, need - have);
  return { label, have, need, missing, ready: missing <= 0 };
}

function missingAscensionLine(state: GameState): string {
  const missing = [
    requirement("Charge", state.r.charge, ASCEND_CHARGE_THRESHOLD),
    requirement("Height", state.r.height, ASCEND_HEIGHT_THRESHOLD),
    requirement("Insight", state.r.insight, ASCEND_INSIGHT_THRESHOLD)
  ].filter((row) => !row.ready);
  if (missing.length === 0) return "Major Expedition requirements are ready.";
  return `Missing ${formatList(missing.map((row) => `${formatAmount(row.missing)} ${row.label}`))}.`;
}

function mostRelevantProjectNeed(
  state: GameState,
  cost: Partial<Resources>,
  reward: Partial<Resources>
): { resource: ResourceId; target: number } | null {
  const candidates = Object.entries(cost)
    .map(([resource, amount]) => ({
      resource: resource as ResourceId,
      target: amount ?? 0,
      missing: Math.max(0, (amount ?? 0) - state.r[resource as ResourceId]),
      reward: reward[resource as ResourceId] ?? 0
    }))
    .filter((item) => item.missing > 0 && item.reward > 0)
    .sort((a, b) => b.reward / Math.max(1, b.missing) - a.reward / Math.max(1, a.missing));
  return candidates[0] ? { resource: candidates[0].resource, target: candidates[0].target } : null;
}

function nextProofThreshold(
  state: GameState,
  route: RouteDef,
  reward: Partial<Resources>
): RouteThresholdForecast | null {
  const candidates: RouteThresholdForecast[] = [];
  if ((reward.charge ?? 0) > 0) {
    const target = nextMultipleTarget(state.r.charge, ASCEND_CHARGE_THRESHOLD);
    candidates.push(makeResourceThreshold({
      label: "Next Charge Cog chunk",
      resource: "charge",
      current: state.r.charge,
      target,
      after: state.r.charge + (reward.charge ?? 0)
    }));
  }
  if ((reward.height ?? 0) > 0) {
    const target = nextMultipleTarget(state.r.height, 180);
    candidates.push(makeResourceThreshold({
      label: "Next Height route-proof Cog",
      resource: "height",
      current: state.r.height,
      target,
      after: state.r.height + (reward.height ?? 0)
    }));
  }
  if ((reward.insight ?? 0) > 0) {
    const target = nextMultipleTarget(state.r.insight, 24);
    candidates.push(makeResourceThreshold({
      label: "Next Insight route-proof Cog",
      resource: "insight",
      current: state.r.insight,
      target,
      after: state.r.insight + (reward.insight ?? 0)
    }));
  }
  candidates.sort((a, b) => b.forecastProgress - a.forecastProgress);
  return candidates[0] ?? null;
}

function makeResourceThreshold({
  label,
  resource,
  current,
  target,
  after
}: {
  label: string;
  resource: ResourceId;
  current: number;
  target: number;
  after: number;
}): RouteThresholdForecast {
  const progress = clamp01(current / Math.max(1, target));
  const forecastProgress = clamp01(after / Math.max(1, target));
  const remainingAfter = Math.max(0, target - after);
  return {
    label,
    resource,
    current,
    target,
    after,
    progress,
    forecastProgress,
    note: remainingAfter <= 0
      ? `${label} reaches ${formatAmount(target)} ${formatResourceName(resource)} after this return.`
      : `${label}: ${formatAmount(after)} / ${formatAmount(target)} ${formatResourceName(resource)} after this return; ${formatAmount(remainingAfter)} short.`
  };
}

function emptyThreshold(): RouteThresholdForecast {
  return {
    label: "No route threshold",
    resource: "returns",
    current: 0,
    target: 1,
    after: 0,
    progress: 0,
    forecastProgress: 0,
    note: "No route threshold is available from current state."
  };
}

function withPriority<T>(item: T, priority: number): T & { priority: number } {
  return { ...item, priority };
}

function nextMultipleTarget(current: number, step: number): number {
  return Math.max(step, (Math.floor(current / step) + 1) * step);
}

function missingCostParts(state: GameState, cost: Partial<Resources>): string[] {
  return Object.entries(cost)
    .map(([resource, amount]) => {
      const id = resource as ResourceId;
      const missing = Math.max(0, (amount ?? 0) - state.r[id]);
      return missing > 0 ? `${formatAmount(missing)} ${formatResourceName(id)}` : "";
    })
    .filter(Boolean);
}

function subtractRewards(
  actual: Partial<Resources>,
  baseline: Partial<Resources>
): Partial<Resources> {
  const out: Partial<Resources> = {};
  for (const key of Object.keys(actual) as ResourceId[]) {
    const delta = (actual[key] ?? 0) - (baseline[key] ?? 0);
    if (delta > 0.005) out[key] = delta;
  }
  return out;
}

function hasPositiveReward(reward: Partial<Resources>): boolean {
  return Object.values(reward).some((amount) => (amount ?? 0) > 0.005);
}

function largestResource(reward: Partial<Resources>): { resource: ResourceId; amount: number } | null {
  const entries = Object.entries(reward)
    .map(([resource, amount]) => ({ resource: resource as ResourceId, amount: amount ?? 0 }))
    .filter((entry) => entry.amount > 0);
  entries.sort((a, b) => b.amount - a.amount);
  return entries[0] ?? null;
}

function labelForPriority(priority: ReturnType<typeof getNextActionTarget>["priority"]): string {
  switch (priority) {
    case "route-return":
      return "Return review";
    case "ascend":
      return "Major Expedition";
    case "cogs":
      return "Cog spending";
    case "workshop":
      return "Workshop build";
    case "route":
      return "Route dispatch";
    case "refinery":
      return "Refinery setup";
    case "loadout":
      return "Loadout";
    case "hire":
      return "Fixer capacity";
    case "upgrade":
      return "Works upgrade";
    case "wait":
      return "Active route";
    case "crank":
      return "Hand Crank";
    case "enter":
      return "Enter The Works";
    default:
      return "Cycle optimization";
  }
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

function formatList(parts: string[]): string {
  if (parts.length <= 1) return parts[0] ?? "";
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

function signed(value: number): string {
  if (value > 0) return `+${value}`;
  return String(value);
}

function signedAmount(value: number): string {
  return `${value >= 0 ? "+" : "-"}${formatAmount(Math.abs(value))}`;
}

function signedDuration(ms: number): string {
  const seconds = Math.max(1, Math.round(Math.abs(ms) / 1000));
  return `${ms >= 0 ? "-" : "+"}${seconds}s`;
}

function formatDurationLabel(ms: number): string {
  const totalSeconds = Math.max(1, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes <= 0) return `${seconds}s`;
  if (seconds === 0) return `${minutes}m`;
  return `${minutes}m ${seconds}s`;
}

function asPct(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
