import { routeMemoryCount } from "./routeBreakpoints";
import { WORKBENCH_ROUTE_CALIBRATION_CAPACITY } from "./workbenchContent";
import type {
  GameState,
  WorksPostureId,
  WorksPostureReturnSummary,
  WorksPostureState
} from "./types";

export interface WorksPostureDefinition {
  id: WorksPostureId;
  label: string;
  shortLabel: string;
  priority: "routes" | "workbench" | "refinery";
  summary: string;
  changesNow: string[];
  doesNotChange: string[];
}

export interface WorksPostureHistoryMetric {
  label: string;
  value: number;
  formula: string;
}

export const WORKS_POSTURE_ORDER: WorksPostureId[] = [
  "route_charter",
  "bench_steward",
  "refinery_governor"
];

export const WORKS_POSTURES: Record<WorksPostureId, WorksPostureDefinition> = {
  route_charter: {
    id: "route_charter",
    label: "Route Charter",
    shortLabel: "Routes",
    priority: "routes",
    summary:
      "Next launches favor route proof: faster dispatches and stronger Height, Insight, and Charge returns.",
    changesNow: [
      "Route forecasts and route returns show stronger proof resources.",
      "New route launches use the shorter posture timer."
    ],
    doesNotChange: [
      "Does not change route costs, unlock thresholds, Cogs, or active-route math already launched.",
      "Does not choose a directive or kit for you."
    ]
  },
  bench_steward: {
    id: "bench_steward",
    label: "Bench Steward",
    shortLabel: "Bench",
    priority: "workbench",
    summary:
      "Next launches favor calibration: new routes carry one extra optional Workbench slot.",
    changesNow: [
      "New routes open with one extra calibration slot.",
      "Workbench surfaces show the extra optional slot before you spend route time on it."
    ],
    doesNotChange: [
      "Does not make Workbench mandatory or improve score formulas.",
      "Does not add slots to a route that is already active."
    ]
  },
  refinery_governor: {
    id: "refinery_governor",
    label: "Refinery Governor",
    shortLabel: "Refinery",
    priority: "refinery",
    summary:
      "Next cycle favors conversion: refinery ticks and batches run with a bounded throughput bonus.",
    changesNow: [
      "Refinery rate and batch previews use the posture throughput bonus.",
      "Route-loop reserves still protect launch costs before conversion."
    ],
    doesNotChange: [
      "Does not bypass input reserves, Light soft caps, route costs, or recipe unlocks.",
      "Does not spend Cogs, Charge, Light, or any permanent currency."
    ]
  }
};

const EMPTY_POSTURE: WorksPostureState = {
  selectedId: null,
  changedAtCycle: 0,
  changeCount: 0
};

export function createInitialWorksPostureState(): WorksPostureState {
  return { ...EMPTY_POSTURE };
}

export function normalizeWorksPosture(raw: unknown): WorksPostureState {
  if (!raw || typeof raw !== "object") return createInitialWorksPostureState();
  const data = raw as Partial<WorksPostureState>;
  return {
    selectedId: isWorksPostureId(data.selectedId) ? data.selectedId : null,
    changedAtCycle:
      typeof data.changedAtCycle === "number" && data.changedAtCycle >= 0
        ? Math.floor(data.changedAtCycle)
        : 0,
    changeCount:
      typeof data.changeCount === "number" && data.changeCount >= 0
        ? Math.floor(data.changeCount)
        : 0
  };
}

export function isWorksPostureId(value: unknown): value is WorksPostureId {
  return (
    value === "route_charter" ||
    value === "bench_steward" ||
    value === "refinery_governor"
  );
}

export function canUseWorksPosture(state: GameState): boolean {
  return state.ascension.count > 0 || state.cycle > 1;
}

export function selectedWorksPostureId(state: GameState): WorksPostureId | null {
  return canUseWorksPosture(state) ? state.worksPosture.selectedId : null;
}

export function worksPostureRouteProofBonus(
  state: GameState,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  if (postureId !== "route_charter" || !canUseWorksPosture(state)) return 0;
  return round4(0.06 + Math.min(0.04, routeMemoryCount(state) * 0.01));
}

export function worksPostureRouteDurationMultiplier(
  state: GameState,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  if (postureId !== "route_charter" || !canUseWorksPosture(state)) return 1;
  return 0.96;
}

export function worksPostureWorkbenchSlotBonus(
  state: GameState,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  if (postureId !== "bench_steward" || !canUseWorksPosture(state)) return 0;
  return 1;
}

export function worksPostureRefineryRateBonus(
  state: GameState,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  if (postureId !== "refinery_governor" || !canUseWorksPosture(state)) return 0;
  const builtProjects = Object.values(state.projects).filter(Boolean).length;
  return round4(0.18 + Math.min(0.04, builtProjects * 0.01));
}

export function worksPostureHistoryMetric(
  state: GameState,
  postureId: WorksPostureId
): WorksPostureHistoryMetric {
  if (postureId === "route_charter") {
    return {
      label: "Filed route returns",
      value: routeMemoryCount(state),
      formula:
        "+6% proof yield, +1% per filed route return, capped at +10%; route time x0.96."
    };
  }
  if (postureId === "bench_steward") {
    const mastery = Object.values(state.workbench.operator.puzzleMastery).reduce(
      (sum, value) => sum + value,
      0
    );
    return {
      label: "Workbench mastery marks",
      value: mastery,
      formula:
        "+1 optional calibration slot on new routes; no score boost or required puzzle."
    };
  }
  const builtProjects = Object.values(state.projects).filter(Boolean).length;
  return {
    label: "Workshop projects online",
    value: builtProjects,
    formula: "+18% refinery throughput, +1% per built project, capped at +22%."
  };
}

export function worksPostureEffectText(
  state: GameState,
  postureId: WorksPostureId
): string {
  if (postureId === "route_charter") {
    return `+${toPct(worksPostureRouteProofBonus(state, postureId))} route proof resources; ${toPct(1 - worksPostureRouteDurationMultiplier(state, postureId))} shorter new route timers.`;
  }
  if (postureId === "bench_steward") {
    return `New routes start with ${WORKBENCH_ROUTE_CALIBRATION_CAPACITY + worksPostureWorkbenchSlotBonus(state, postureId)} Workbench calibration slots instead of ${WORKBENCH_ROUTE_CALIBRATION_CAPACITY}.`;
  }
  return `Refinery throughput gains +${toPct(worksPostureRefineryRateBonus(state, postureId))} before allocation, reserves, and Light caps.`;
}

export function worksPostureReturnSummary(
  state: GameState,
  postureId: WorksPostureId | null
): WorksPostureReturnSummary | null {
  if (!postureId || !canUseWorksPosture(state)) return null;
  const def = WORKS_POSTURES[postureId];
  const metric = worksPostureHistoryMetric(state, postureId);
  return {
    id: postureId,
    label: def.label,
    effectText: worksPostureEffectText(state, postureId),
    sourceMetric: `${metric.label}: ${metric.value}`
  };
}

export function worksPostureSelectionWarning(
  state: GameState,
  postureId: WorksPostureId
): string {
  const def = WORKS_POSTURES[postureId];
  if (!canUseWorksPosture(state)) {
    return "Locked until the first Major Expedition. It will not distract the first run.";
  }
  if (state.worksPosture.selectedId === postureId) {
    return "Already active. Clearing it returns the cycle to neutral posture.";
  }
  if (state.activeRoute) {
    return `${def.label} is reversible and free. Active route math stays as launched; future launches and refinery ticks use the new posture.`;
  }
  return `${def.label} is reversible and free. No Cogs, Charge, Light, route memory, or permanent resources are spent.`;
}

function toPct(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function round4(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}
