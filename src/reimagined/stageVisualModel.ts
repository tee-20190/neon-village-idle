import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  LIGHT_SOFTCAPS,
  RECIPES,
  ROUTES,
  ROUTE_ORDER
} from "./sim/content";
import { activeRouteAnomaly } from "./sim/activeTexture";
import {
  gearwellStateChecklist,
  type GearwellStageMark
} from "./sim/gearwellStateChecklist";
import { effectiveRouteCost } from "./sim/infrastructure";
import { progressionMuseumMilestoneCount } from "./sim/progressionMuseum";
import type {
  GameState,
  ResourceId,
  Resources,
  RigFrame,
  RouteFamilyId,
  RouteReturnSummary
} from "./sim/types";

export type StageVisualPhase =
  | "title"
  | "fresh"
  | "waking"
  | "working"
  | "routeReady"
  | "routeActive"
  | "routeReturned"
  | "refining"
  | "charging"
  | "ascendReady"
  | "ascending"
  | "cycleMemory";

export interface StageVisualModel {
  phase: StageVisualPhase;
  crankIntensity: number;
  workIntensity: number;
  refineryIntensity: number;
  routeProgress: number;
  routeMemoryMarks: number;
  lightFill: number;
  chargeFill: number;
  heightFill: number;
  insightMarks: number;
  cogSeals: number;
  turnsAbove: number;
  rigSockets: RigFrame;
  projectMarks: string[];
  routeReady: boolean;
  routeNearComplete: boolean;
  activeRouteLabel: string | null;
  readyRouteLabel: string | null;
  lastReturnLabel: string | null;
  lastReturnReward: Partial<Resources> | null;
  returnCompletedCount: number;
  returnFirstClear: boolean;
  returnMemoryMarkIndex: number | null;
  returnHandoffItems: StageReturnHandoffItem[];
  anomalyActive: boolean;
  anomalyRouteLabel: string | null;
  museumMilestones: number;
  gearwellMarks: GearwellStageMark[];
  gearwellChecklistComplete: boolean;
  routeStations: StageRouteStation[];
}

export interface StageReturnHandoffItem {
  id: string;
  kind: ResourceId | "equipment" | "rig";
  label: string;
  amountLabel: string | null;
}

export interface StageRouteStation {
  id: string;
  label: string;
  family: RouteFamilyId;
  xOffset: number;
  y: number;
  status: "locked" | "bottlenecked" | "ready" | "active" | "proven";
  returns: number;
}

export function deriveStageVisualModel(state: GameState): StageVisualModel {
  const activeRoute = state.activeRoute ? ROUTES[state.activeRoute.routeId] : null;
  const routeProgress = state.activeRoute
    ? clamp(
        1 - state.activeRoute.msRemaining / Math.max(1, state.activeRoute.durationMs),
        0,
        1
      )
    : 0;
  const readyRoute = !state.activeRoute
    ? ROUTE_ORDER.map((id) => ROUTES[id]).find((route) => canAffordRoute(state, route.id))
    : null;
  const activeFixerRatio =
    state.fixers.length === 0
      ? 0
      : state.fixers.filter((fixer) => fixer.jobMsRemaining > 0).length /
        state.fixers.length;
  const ratePressure = clamp(
    state.rates.scrap / 18 + Math.max(0, state.rates.power) / 10,
    0,
    0.75
  );
  const workIntensity = clamp(
    0.08 + activeFixerRatio * 0.62 + ratePressure + state.manual.clicks * 0.012,
    0,
    1
  );
  const enabledRecipes = Object.entries(state.refinery).filter(([id, cfg]) => {
    const recipe = RECIPES[id];
    return Boolean(recipe && cfg.enabled && cfg.allocation > 0);
  }).length;
  const refineryIntensity = clamp(
    enabledRecipes * 0.34 + Math.max(0, state.rates.light) / 3.5,
    0,
    1
  );
  const crankIntensity =
    state.manual.clicks <= 0
      ? 0
      : clamp(0.25 + state.manual.streak / 25 + Math.min(state.manual.lastScrap, 20) / 28, 0, 1);
  const projectMarks = Object.entries(state.projects)
    .filter(([, built]) => built)
    .map(([id]) => id)
    .sort();
  const completedRouteTotal = Object.values(state.completedRoutes).reduce(
    (total, count) => total + count,
    0
  );
  const hasCurrentCycleReturn =
    Boolean(state.lastRouteReturn) &&
    state.lastRouteReturn?.filedAtCycle === state.cycle;
  const canAscend =
    state.r.charge >= ASCEND_CHARGE_THRESHOLD &&
    state.r.height >= ASCEND_HEIGHT_THRESHOLD &&
    state.r.insight >= ASCEND_INSIGHT_THRESHOLD;
  const anomaly = activeRouteAnomaly(state);
  const gearwellChecklist = gearwellStateChecklist(state);

  return {
    phase: derivePhase({
      state,
      routeProgress,
      routeReady: Boolean(readyRoute),
      refineryIntensity,
      workIntensity,
      canAscend,
      hasCurrentCycleReturn
    }),
    crankIntensity,
    workIntensity,
    refineryIntensity,
    routeProgress,
    routeMemoryMarks: clampInt(
      completedRouteTotal + Math.min(state.ascension.turns, 4),
      0,
      8
    ),
    lightFill: fill(state.r.light, lightVisualCap(state)),
    chargeFill: fill(state.r.charge, ASCEND_CHARGE_THRESHOLD),
    heightFill: fill(state.r.height, ASCEND_HEIGHT_THRESHOLD),
    insightMarks: clampInt(
      Math.floor((state.r.insight / ASCEND_INSIGHT_THRESHOLD) * 8),
      0,
      8
    ),
    cogSeals: clampInt(Math.max(state.ascension.count, Math.floor(state.r.cogs)), 0, 6),
    turnsAbove: Math.max(0, Math.floor(state.ascension.turns)),
    rigSockets: { ...state.rigs.equipped },
    projectMarks,
    routeReady: Boolean(readyRoute),
    routeNearComplete: routeProgress >= 0.82,
    activeRouteLabel: activeRoute?.label ?? null,
    readyRouteLabel: readyRoute?.label ?? null,
    lastReturnLabel: state.lastRouteReturn?.routeLabel ?? null,
    lastReturnReward: state.lastRouteReturn?.reward ?? null,
    returnCompletedCount: state.lastRouteReturn?.completedCount ?? 0,
    returnFirstClear: Boolean(state.lastRouteReturn?.firstClear),
    returnMemoryMarkIndex: state.lastRouteReturn
      ? clampInt(
          completedRouteTotal + Math.min(state.ascension.turns, 4) - 1,
          0,
          7
        )
      : null,
    returnHandoffItems: buildReturnHandoffItems(state.lastRouteReturn),
    anomalyActive: Boolean(anomaly),
    anomalyRouteLabel: anomaly ? ROUTES[anomaly.routeId]?.label ?? anomaly.routeId : null,
    museumMilestones: progressionMuseumMilestoneCount(state),
    gearwellMarks: gearwellChecklist.marks,
    gearwellChecklistComplete: gearwellChecklist.complete,
    routeStations: buildRouteStations(state)
  };
}

const ROUTE_FAMILY_Y: Record<RouteFamilyId, number> = {
  sump: 548,
  gear: 432,
  riser: 304,
  crown: 174
};

function buildRouteStations(state: GameState): StageRouteStation[] {
  const familySeen: Partial<Record<RouteFamilyId, number>> = {};
  return ROUTE_ORDER.map((id) => {
    const route = ROUTES[id];
    const familyIndex = familySeen[route.family] ?? 0;
    familySeen[route.family] = familyIndex + 1;
    const returns = state.completedRoutes[id] ?? 0;
    const unlocked = isRouteUnlocked(state, route.id);
    const status: StageRouteStation["status"] =
      state.activeRoute?.routeId === id
        ? "active"
        : returns > 0
          ? "proven"
          : !unlocked
            ? "locked"
            : canAffordRoute(state, route.id)
              ? "ready"
              : "bottlenecked";

    return {
      id,
      label: route.label,
      family: route.family,
      xOffset: familyIndex % 2 === 0 ? -24 : 24,
      y: ROUTE_FAMILY_Y[route.family] - Math.floor(familyIndex / 2) * 28,
      status,
      returns
    };
  });
}

const RESOURCE_HANDOFF_ORDER: readonly ResourceId[] = [
  "height",
  "insight",
  "light",
  "charge",
  "cogs",
  "scrap",
  "power"
];

function buildReturnHandoffItems(
  summary: RouteReturnSummary | null
): StageReturnHandoffItem[] {
  if (!summary) return [];
  const resourceItems = RESOURCE_HANDOFF_ORDER.flatMap((resource) => {
    const amount = summary.reward[resource] ?? 0;
    if (amount <= 0) return [];
    return [
      {
        id: `reward-${resource}`,
        kind: resource,
        label: resource,
        amountLabel: `+${Math.floor(amount)}`
      }
    ];
  });
  const equipmentItem = summary.foundEquipmentLabel
    ? [
        {
          id: "found-equipment",
          kind: "equipment" as const,
          label: summary.foundEquipmentLabel,
          amountLabel: null
        }
      ]
    : [];
  const rigItem = summary.foundRigLabel
    ? [
        {
          id: "found-rig",
          kind: "rig" as const,
          label: summary.foundRigLabel,
          amountLabel: null
        }
      ]
    : [];
  return [...resourceItems, ...equipmentItem, ...rigItem];
}

function derivePhase({
  state,
  routeProgress,
  routeReady,
  refineryIntensity,
  workIntensity,
  canAscend,
  hasCurrentCycleReturn
}: {
  state: GameState;
  routeProgress: number;
  routeReady: boolean;
  refineryIntensity: number;
  workIntensity: number;
  canAscend: boolean;
  hasCurrentCycleReturn: boolean;
}): StageVisualPhase {
  if (!state.hasSeenTitle) return "title";
  if (canAscend) return "ascendReady";
  if (state.activeRoute) return routeProgress >= 0.995 ? "ascending" : "routeActive";
  if (hasCurrentCycleReturn) return "routeReturned";
  if (state.cycle > 1 || state.ascension.count > 0 || state.ascension.turns > 0) {
    return "cycleMemory";
  }
  if (state.r.charge > 0 || state.rates.charge > 0) return "charging";
  if (refineryIntensity > 0.12) return "refining";
  if (routeReady) return "routeReady";
  if (state.manual.clicks > 0) return "waking";
  if (
    workIntensity > 0.18 &&
    (state.lifetime.scrap > 0 ||
      state.lifetime.power > 0 ||
      state.r.scrap > 0 ||
      state.r.power > 0 ||
      state.fixers.length > 1)
  ) {
    return "working";
  }
  return "fresh";
}

function canAffordRoute(state: GameState, routeId: string): boolean {
  const route = ROUTES[routeId];
  if (!route) return false;
  if (!isRouteUnlocked(state, routeId)) return false;
  return Object.entries(effectiveRouteCost(state, route.cost, route)).every(
    ([resource, amount]) => state.r[resource as ResourceId] >= (amount ?? 0)
  );
}

function isRouteUnlocked(state: GameState, routeId: string): boolean {
  const route = ROUTES[routeId];
  if (!route) return false;
  if (route.unlockResource !== null && state.r[route.unlockResource] < route.unlockAmount) {
    return false;
  }
  if (
    route.unlockRouteId &&
    (state.completedRoutes[route.unlockRouteId] ?? 0) < (route.unlockRouteReturns ?? 1)
  ) {
    return false;
  }
  return true;
}

function lightVisualCap(state: GameState): number {
  const lift =
    (state.upgrades.light_softcap ?? 0) +
    (state.ascension.perks.lightSoftCap ?? 0);
  return LIGHT_SOFTCAPS[0].threshold * Math.pow(1.5, lift);
}

function fill(value: number, cap: number): number {
  return clamp(value / Math.max(1, cap), 0, 1);
}

function clampInt(value: number, min: number, max: number): number {
  return Math.round(clamp(value, min, max));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
