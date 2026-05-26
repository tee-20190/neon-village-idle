import { aboveEngineSpikeReport } from "./aboveEngineSpike";
import { ROUTES, ROUTE_ORDER } from "./content";
import type { GameState, RouteDef, RouteFamilyId, WatershedState } from "./types";

export const WATERSHED_MAJOR_EXPEDITIONS_REQUIRED = 2;
export const WATERSHED_SEALS_REQUIRED = 2;
export const WATERSHED_ROUTE_FAMILIES_REQUIRED: RouteFamilyId[] = [
  "sump",
  "gear",
  "riser",
  "crown"
];

export interface WatershedRequirementRow {
  id: string;
  label: string;
  current: number;
  target: number;
  met: boolean;
  detail: string;
}

export interface WatershedReadinessReport {
  ready: boolean;
  title: string;
  summary: string;
  rows: WatershedRequirementRow[];
  kept: string[];
  reset: string[];
  converted: string[];
  newlyEasier: string[];
}

export function createInitialWatershedState(): WatershedState {
  return {
    count: 0,
    proofMarks: 0,
    echoes: 0,
    lastCompletedAtCycle: null
  };
}

export function normalizeWatershedState(raw: unknown): WatershedState {
  const fresh = createInitialWatershedState();
  if (!raw || typeof raw !== "object") return fresh;
  const data = raw as Partial<WatershedState>;
  return {
    count: nonNegativeInt(data.count, fresh.count),
    proofMarks: nonNegativeInt(data.proofMarks, fresh.proofMarks),
    echoes: nonNegativeInt(data.echoes, fresh.echoes),
    lastCompletedAtCycle:
      typeof data.lastCompletedAtCycle === "number"
        ? Math.max(1, Math.floor(data.lastCompletedAtCycle))
        : null
  };
}

export function watershedReadinessReport(state: GameState): WatershedReadinessReport {
  const routeFamilies = completedRouteFamilies(state).length;
  const sealCount = completedSealCount(state);
  const rows: WatershedRequirementRow[] = [
    {
      id: "major-expeditions",
      label: "Major Expeditions",
      current: state.ascension.count,
      target: WATERSHED_MAJOR_EXPEDITIONS_REQUIRED,
      met: state.ascension.count >= WATERSHED_MAJOR_EXPEDITIONS_REQUIRED,
      detail: "Watershed waits until Major Expedition is a learned loop."
    },
    {
      id: "route-family-proof",
      label: "Route family proof",
      current: routeFamilies,
      target: WATERSHED_ROUTE_FAMILIES_REQUIRED.length,
      met: routeFamilies >= WATERSHED_ROUTE_FAMILIES_REQUIRED.length,
      detail: "File at least one route return in Sump, Gear, Riser, and Crown."
    },
    {
      id: "condition-seals",
      label: "Condition Seals",
      current: sealCount,
      target: WATERSHED_SEALS_REQUIRED,
      met: sealCount >= WATERSHED_SEALS_REQUIRED,
      detail: "Conditions must prove build changes before the chapter reset opens."
    }
  ];
  const ready = rows.every((row) => row.met);
  const pendingEchoes = ready ? pendingWatershedEchoes(state) : 0;
  return {
    ready,
    title: ready ? "Watershed ready" : "Watershed proof",
    summary: ready
      ? pendingEchoes > 0
        ? "The Gearwell can open a new face and file an Echo because Above Engine proof passes."
        : "The Gearwell can open a new face; Echoes stay locked until Above Engine proof passes."
      : "A later chapter reset is visible, but it still needs route-family proof, Seals, and repeated Major Expeditions.",
    rows,
    kept: [
      "Cogs, Turns Above, gear, rigs, route records, Route Memory, Workbench mastery, and Seals"
    ],
    reset: [
      "Current resources, active route, route readiness stacks, current jobs, and active Condition"
    ],
    converted: [
      pendingEchoes > 0
        ? "Watershed proof files one permanent proof mark and one Echo"
        : "Watershed proof files one permanent proof mark; Echoes remain locked pending Above Engine proof"
    ],
    newlyEasier: [
      pendingEchoes > 0
        ? "Tier 1 and Tier 2 routes start compressed after Watershed, then Echoes add another small compression layer."
        : "Tier 1 and Tier 2 routes start compressed after Watershed so the opening loop changes."
    ]
  };
}

export function canCompleteWatershed(state: GameState): boolean {
  return watershedReadinessReport(state).ready;
}

export function pendingWatershedProofMarks(state: GameState): number {
  return canCompleteWatershed(state) ? 1 : 0;
}

export function pendingWatershedEchoes(state: GameState): number {
  if (!hasWatershedRequirements(state)) return 0;
  const previewState: GameState = {
    ...state,
    watershed: {
      ...state.watershed,
      count: Math.max(1, state.watershed.count + 1)
    }
  };
  return aboveEngineSpikeReport(previewState).passed ? 1 : 0;
}

export function watershedRouteCompressionMultiplier(
  state: GameState,
  route: RouteDef
): number {
  if (state.watershed.count <= 0 || route.tier > 2) return 1;
  return Math.pow(0.88, state.watershed.count) * Math.pow(0.97, state.watershed.echoes);
}

function hasWatershedRequirements(state: GameState): boolean {
  return (
    state.ascension.count >= WATERSHED_MAJOR_EXPEDITIONS_REQUIRED &&
    completedRouteFamilies(state).length >= WATERSHED_ROUTE_FAMILIES_REQUIRED.length &&
    completedSealCount(state) >= WATERSHED_SEALS_REQUIRED
  );
}

function completedRouteFamilies(state: GameState): RouteFamilyId[] {
  const families = new Set<RouteFamilyId>();
  for (const routeId of ROUTE_ORDER) {
    if ((state.completedRoutes[routeId] ?? 0) <= 0) continue;
    const route = ROUTES[routeId];
    if (route) families.add(route.family);
  }
  return [...families];
}

function completedSealCount(state: GameState): number {
  return Object.values(state.conditions.completed).filter(Boolean).length;
}

function nonNegativeInt(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : fallback;
}
