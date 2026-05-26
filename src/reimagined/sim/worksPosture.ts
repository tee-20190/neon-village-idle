import { routeMemoryCount } from "./routeBreakpoints";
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
  priority: "neutral" | "routes" | "stability" | "refinery";
  summary: string;
  changesNow: string[];
  doesNotChange: string[];
}

export interface WorksPostureHistoryMetric {
  label: string;
  value: number;
  formula: string;
}

export interface WorksPostureFitRecommendation {
  bottleneck: string;
  postureId: WorksPostureId;
  line: string;
  caveat: string;
}

export interface WorksPostureComprehensionCheck {
  question: string;
  expectedAnswer: string;
}

export const WORKS_POSTURE_ORDER: WorksPostureId[] = [
  "survey",
  "lamplight",
  "foundry"
];

export const WORKS_POSTURES: Record<WorksPostureId, WorksPostureDefinition> = {
  balanced: {
    id: "balanced",
    label: "Balanced",
    shortLabel: "Balanced",
    priority: "neutral",
    summary: "The Works holds no special route, stability, or refinery priority.",
    changesNow: ["No posture math is applied."],
    doesNotChange: [
      "Does not alter routes, Workbench slots, Refinery output, costs, or return attribution."
    ]
  },
  survey: {
    id: "survey",
    label: "Survey Posture",
    shortLabel: "Survey",
    priority: "routes",
    summary:
      "The Works favors mapped motion: future route returns file stronger proof from remembered route history.",
    changesNow: [
      "Route forecasts and future returns show capped proof-resource lift.",
      "Route-return autopsies name the filed-return source when Survey helped."
    ],
    doesNotChange: [
      "Does not change route costs, unlock thresholds, Cogs, timers, or active-route math already launched.",
      "Does not choose a directive or kit for you."
    ]
  },
  lamplight: {
    id: "lamplight",
    label: "Lamplight Posture",
    shortLabel: "Lamplight",
    priority: "stability",
    summary:
      "The Works favors steadier Light: visible Light and Charge stability trims future Light launch pressure.",
    changesNow: [
      "Future route launch previews show Light cost relief when Light and Charge are both stable.",
      "Active route math stays locked to the posture used at launch."
    ],
    doesNotChange: [
      "Does not create cap babysitting, passive Charge jackpots, or Workbench score changes.",
      "Does not reduce Scrap, Power, Cogs, or permanent costs."
    ]
  },
  foundry: {
    id: "foundry",
    label: "Foundry Posture",
    shortLabel: "Refinery",
    priority: "refinery",
    summary:
      "The Works favors recovered material: refinery ticks and batches run with a small capped throughput lift.",
    changesNow: [
      "Refinery rate and batch previews disclose the posture throughput bonus.",
      "Route-loop reserves still protect launch costs before conversion."
    ],
    doesNotChange: [
      "Does not bypass input reserves, Light soft caps, route costs, or recipe unlocks.",
      "Does not spend Cogs, Charge, Light, or any permanent currency."
    ]
  }
};

const EMPTY_POSTURE: WorksPostureState = {
  unlocked: false,
  active: "balanced",
  unlockedIds: ["survey", "lamplight", "foundry"],
  retunesThisExpedition: 0,
  lastRetunedAtExpedition: 0
};

export function createInitialWorksPostureState(): WorksPostureState {
  return { ...EMPTY_POSTURE, unlockedIds: [...EMPTY_POSTURE.unlockedIds] };
}

export function normalizeWorksPosture(raw: unknown): WorksPostureState {
  if (!raw || typeof raw !== "object") return createInitialWorksPostureState();
  const data = raw as Partial<WorksPostureState> & {
    selectedId?: unknown;
    changedAtCycle?: unknown;
    changeCount?: unknown;
  };
  const active =
    coerceWorksPostureId(data.active) ??
    coerceLegacyWorksPostureId(data.selectedId) ??
    "balanced";
  const unlockedIds = Array.isArray(data.unlockedIds)
    ? data.unlockedIds.filter((id): id is WorksPostureId =>
        id === "survey" || id === "lamplight" || id === "foundry"
      )
    : EMPTY_POSTURE.unlockedIds;

  return {
    unlocked: data.unlocked === true,
    active,
    unlockedIds: unlockedIds.length > 0 ? [...unlockedIds] : [...EMPTY_POSTURE.unlockedIds],
    retunesThisExpedition:
      typeof data.retunesThisExpedition === "number" && data.retunesThisExpedition >= 0
        ? Math.floor(data.retunesThisExpedition)
        : typeof data.changeCount === "number" && data.changeCount >= 0
          ? Math.floor(data.changeCount)
          : 0,
    lastRetunedAtExpedition:
      typeof data.lastRetunedAtExpedition === "number" && data.lastRetunedAtExpedition >= 0
        ? Math.floor(data.lastRetunedAtExpedition)
        : typeof data.changedAtCycle === "number" && data.changedAtCycle >= 0
          ? Math.floor(data.changedAtCycle)
          : 0
  };
}

export function isWorksPostureId(value: unknown): value is WorksPostureId {
  return (
    value === "balanced" ||
    value === "survey" ||
    value === "lamplight" ||
    value === "foundry"
  );
}

export function coerceWorksPostureId(value: unknown): WorksPostureId | null {
  return isWorksPostureId(value) ? value : coerceLegacyWorksPostureId(value);
}

function coerceLegacyWorksPostureId(value: unknown): WorksPostureId | null {
  if (value === "route_charter") return "survey";
  if (value === "bench_steward") return "lamplight";
  if (value === "refinery_governor") return "foundry";
  return null;
}

export function hasWorksPostureUnlockEvidence(state: GameState): boolean {
  const bestReturn = state.infrastructure.bestRouteReturn;
  return Boolean(
    state.ascension.count > 0 &&
      state.projects.route_memory &&
      bestReturn &&
      bestReturn.filedAtCycle < state.cycle
  );
}

export function canUseWorksPosture(state: GameState): boolean {
  return state.worksPosture.unlocked || hasWorksPostureUnlockEvidence(state);
}

export function worksPostureWithUnlock(state: GameState): WorksPostureState {
  return {
    ...state.worksPosture,
    unlocked: canUseWorksPosture(state)
  };
}

export function selectedWorksPostureId(state: GameState): WorksPostureId | null {
  if (!canUseWorksPosture(state)) return null;
  return state.worksPosture.active === "balanced" ? null : state.worksPosture.active;
}

export function cappedDiminishing(value: number, scale: number, cap: number): number {
  const safeValue = Math.max(0, Number.isFinite(value) ? value : 0);
  const safeScale = Math.max(1, Number.isFinite(scale) ? scale : 1);
  const safeCap = Math.max(0, Number.isFinite(cap) ? cap : 0);
  return safeCap * (safeValue / (safeValue + safeScale));
}

export function worksPostureRouteProofBonus(
  state: GameState,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  if (postureId !== "survey" || !canUseWorksPosture(state)) return 0;
  return round4(0.04 + cappedDiminishing(routeMemoryCount(state), 6, 0.06));
}

export function worksPostureRouteDurationMultiplier(
  state: GameState,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  void state;
  void postureId;
  return 1;
}

export function worksPostureRouteCostMultiplier(
  state: GameState,
  resource: string,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  if (postureId !== "lamplight" || resource !== "light" || !canUseWorksPosture(state)) {
    return 1;
  }
  return round4(1 - worksPostureLamplightRelief(state, postureId));
}

export function worksPostureLamplightRelief(
  state: GameState,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  if (postureId !== "lamplight" || !canUseWorksPosture(state)) return 0;
  if (state.r.light < 40 || state.r.charge < 60) return 0;
  return round4(cappedDiminishing(Math.min(state.r.light, state.r.charge), 80, 0.08));
}

export function worksPostureWorkbenchSlotBonus(
  state: GameState,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  void state;
  void postureId;
  return 0;
}

export function worksPostureRefineryRateBonus(
  state: GameState,
  postureId: WorksPostureId | null = selectedWorksPostureId(state)
): number {
  if (postureId !== "foundry" || !canUseWorksPosture(state)) return 0;
  const builtProjects = Object.values(state.projects).filter(Boolean).length;
  return round4(0.02 + cappedDiminishing(builtProjects, 4, 0.03));
}

export function worksPostureHistoryMetric(
  state: GameState,
  postureId: WorksPostureId
): WorksPostureHistoryMetric {
  if (postureId === "survey") {
    return {
      label: "Filed route returns",
      value: routeMemoryCount(state),
      formula:
        "+4% proof yield plus filed-return history through cappedDiminishing(returns, 6, 6%)."
    };
  }
  if (postureId === "lamplight") {
    return {
      label: "Stable Light/Charge bank",
      value: Math.floor(Math.min(state.r.light, state.r.charge)),
      formula:
        "If Light >= 40 and Charge >= 60, Light launch pressure uses cappedDiminishing(stability, 80, 8%)."
    };
  }
  if (postureId === "foundry") {
    const builtProjects = Object.values(state.projects).filter(Boolean).length;
    return {
      label: "Workshop projects online",
      value: builtProjects,
      formula:
        "+2% refinery throughput plus project history through cappedDiminishing(projects, 4, 3%)."
    };
  }
  return {
    label: "Neutral",
    value: 0,
    formula: "No posture math is active."
  };
}

export function worksPostureEffectText(
  state: GameState,
  postureId: WorksPostureId
): string {
  if (postureId === "survey") {
    return `+${toPct(worksPostureRouteProofBonus(state, postureId))} route proof resources on future returns.`;
  }
  if (postureId === "lamplight") {
    const relief = worksPostureLamplightRelief(state, postureId);
    return relief > 0
      ? `${toPct(relief)} less Light launch pressure on future route dispatches while Light/Charge stability holds.`
      : "No relief until Light is at least 40 and Charge is at least 60.";
  }
  if (postureId === "foundry") {
    return `Refinery throughput gains +${toPct(worksPostureRefineryRateBonus(state, postureId))} before allocation, reserves, and Light caps.`;
  }
  return "Balanced posture changes nothing.";
}

export function worksPostureReturnSummary(
  state: GameState,
  postureId: WorksPostureId | null
): WorksPostureReturnSummary | null {
  if (!postureId || postureId === "balanced" || !canUseWorksPosture(state)) return null;
  const def = WORKS_POSTURES[postureId];
  const metric = worksPostureHistoryMetric(state, postureId);
  return {
    id: postureId,
    label: def.label,
    effectText: worksPostureEffectText(state, postureId),
    sourceMetric: `${metric.label}: ${metric.value}`
  };
}

export function worksPostureFitRecommendation(
  state: GameState
): WorksPostureFitRecommendation {
  const postureId = choosePostureFit(state);
  const def = WORKS_POSTURES[postureId];
  const bottleneck = bottleneckLabel(state, postureId);
  return {
    bottleneck,
    postureId,
    line: `Current bottleneck: ${bottleneck}. ${def.label} fits this most because ${fitReason(postureId)}.`,
    caveat:
      "Other postures remain viable; this does not create a Next Action, tab badge, or correct-build warning."
  };
}

export function worksPostureComprehensionChecks(
  state: GameState
): WorksPostureComprehensionCheck[] {
  const active = canUseWorksPosture(state) ? state.worksPosture.active : "balanced";
  const activeLabel = WORKS_POSTURES[active].label;
  const effect =
    active === "balanced"
      ? "nothing yet; Balanced is a neutral no-op"
      : worksPostureEffectText(state, active);
  return [
    {
      question: "What is your active posture?",
      expectedAnswer: activeLabel
    },
    {
      question: "What does it change?",
      expectedAnswer: effect
    },
    {
      question: "What choice does it make more attractive?",
      expectedAnswer: postureChoiceAnswer(active)
    },
    {
      question: "Can you change it later?",
      expectedAnswer:
        "Yes. It is free and reversible; active route math stays as launched."
    }
  ];
}

export function worksPostureSelectionWarning(
  state: GameState,
  postureId: WorksPostureId
): string {
  const def = WORKS_POSTURES[postureId];
  if (!canUseWorksPosture(state)) {
    return "Locked until a Major Expedition preserves a certified route return through Route Memory.";
  }
  if (state.worksPosture.active === postureId) {
    return "Already active. Clearing it returns the cycle to Balanced posture.";
  }
  if (state.activeRoute) {
    return `${def.label} is reversible and free. Active route math stays as launched; future launches and refinery ticks use the new posture.`;
  }
  return `${def.label} is reversible and free. No Cogs, Charge, Light, route memory, or permanent resources are spent.`;
}

function choosePostureFit(state: GameState): WorksPostureId {
  if (!canUseWorksPosture(state)) return "balanced";
  if (state.r.light >= 40 && state.r.charge >= 60) return "lamplight";
  if (Object.values(state.projects).filter(Boolean).length >= 2) return "foundry";
  return "survey";
}

function bottleneckLabel(state: GameState, postureId: WorksPostureId): string {
  if (postureId === "lamplight") return "Light launch pressure";
  if (postureId === "foundry") return "refinery starvation";
  if (postureId === "survey") {
    return routeMemoryCount(state) > 0 ? "route proof depth" : "uncertified route proof";
  }
  return "no preserved route proof yet";
}

function fitReason(postureId: WorksPostureId): string {
  if (postureId === "survey") return "future route returns file stronger proof";
  if (postureId === "lamplight") return "stable Light and Charge trim future Light route cost";
  if (postureId === "foundry") return "online projects make conversion throughput more useful";
  return "the machine has not earned a posture choice yet";
}

function postureChoiceAnswer(postureId: WorksPostureId): string {
  if (postureId === "survey") return "routes that need stronger proof returns";
  if (postureId === "lamplight") return "future Light-cost route dispatches";
  if (postureId === "foundry") return "Refinery batches and Max Rate conversion";
  return "no special choice; keep repairing the current route or project wall";
}

function toPct(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function round4(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}
