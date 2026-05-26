import type { GameState, Resources } from "./types";

export const FULL_GAME_FIRST_EXPEDITION_TARGET_MS = {
  min: 60 * 60_000,
  max: 120 * 60_000
} as const;

export const PROTOTYPE_FIRST_EXPEDITION_TARGET_MS = {
  min: 4 * 60_000,
  max: 10 * 60_000
} as const;

export type FirstExpeditionPacingMode =
  | "prototype-compressed"
  | "full-game-target"
  | "too-fast"
  | "too-slow"
  | "not-proven";

export interface FirstExpeditionPacingReconciliation {
  mode: FirstExpeditionPacingMode;
  readyAtMs: number | null;
  fullGameTargetMs: typeof FULL_GAME_FIRST_EXPEDITION_TARGET_MS;
  prototypeTargetMs: typeof PROTOTYPE_FIRST_EXPEDITION_TARGET_MS;
  verdict: string;
  nextAction: string;
}

export type FirstCycleTelemetryEventKind =
  | "objective-transition"
  | "manual-click"
  | "route-launch"
  | "route-return"
  | "automation-toggle"
  | "reset-readiness"
  | "ascension-complete"
  | "idle-window";

export interface FirstCycleTelemetryEvent {
  kind: FirstCycleTelemetryEventKind;
  atMs: number;
  cycle: number;
  detail: string;
  panel?: GameState["activePanel"];
  targetId?: string;
  routeId?: string;
  routeLabel?: string;
  resources?: Partial<Resources>;
  count?: number;
}

export interface FirstCycleTelemetrySummary {
  objectiveTransitions: number;
  routeLaunches: number;
  routeReturns: number;
  manualClicks: number;
  automationToggles: number;
  resetReadinessAtMs: number | null;
  firstAscensionAtMs: number | null;
  idleWithoutRouteMs: number;
  pacing: FirstExpeditionPacingReconciliation;
}

export function classifyFirstMajorExpeditionPacing(
  readyAtMs: number | null
): FirstExpeditionPacingReconciliation {
  if (readyAtMs === null) {
    return {
      mode: "not-proven",
      readyAtMs,
      fullGameTargetMs: FULL_GAME_FIRST_EXPEDITION_TARGET_MS,
      prototypeTargetMs: PROTOTYPE_FIRST_EXPEDITION_TARGET_MS,
      verdict: "First Major Expedition readiness was not reached during the proof run.",
      nextAction:
        "Fix the first-cycle route/refinery/Charge path before expanding route quantity."
    };
  }

  if (
    readyAtMs >= FULL_GAME_FIRST_EXPEDITION_TARGET_MS.min &&
    readyAtMs <= FULL_GAME_FIRST_EXPEDITION_TARGET_MS.max
  ) {
    return {
      mode: "full-game-target",
      readyAtMs,
      fullGameTargetMs: FULL_GAME_FIRST_EXPEDITION_TARGET_MS,
      prototypeTargetMs: PROTOTYPE_FIRST_EXPEDITION_TARGET_MS,
      verdict:
        "Current tuning reaches the full-game 60-120 minute first Major Expedition target.",
      nextAction:
        "Route Intel, ceremony, and route-map expansion can use this pacing as the full-game baseline."
    };
  }

  if (readyAtMs < FULL_GAME_FIRST_EXPEDITION_TARGET_MS.min) {
    const inPrototypeWindow =
      readyAtMs >= PROTOTYPE_FIRST_EXPEDITION_TARGET_MS.min &&
      readyAtMs <= PROTOTYPE_FIRST_EXPEDITION_TARGET_MS.max;
    return {
      mode: inPrototypeWindow ? "prototype-compressed" : "too-fast",
      readyAtMs,
      fullGameTargetMs: FULL_GAME_FIRST_EXPEDITION_TARGET_MS,
      prototypeTargetMs: PROTOTYPE_FIRST_EXPEDITION_TARGET_MS,
      verdict: inPrototypeWindow
        ? "Current tuning is a prototype-compressed first cycle, not the full-game pacing target."
        : "Current tuning reaches Major Expedition faster than even the prototype proof window.",
      nextAction: inPrototypeWindow
        ? "Keep fast local proof explicit, but gate full-game content claims behind a later full-game tuning pass."
        : "Slow the route/refinery/Charge path or label this as a debug-only proof mode before adding more systems."
    };
  }

  return {
    mode: "too-slow",
    readyAtMs,
    fullGameTargetMs: FULL_GAME_FIRST_EXPEDITION_TARGET_MS,
    prototypeTargetMs: PROTOTYPE_FIRST_EXPEDITION_TARGET_MS,
    verdict:
      "Current tuning misses the full-game 60-120 minute target on the slow side.",
    nextAction:
      "Remove dead waits or strengthen route/refinery guidance before expanding late-game scope."
  };
}

export function summarizeFirstCycleTelemetry(
  events: FirstCycleTelemetryEvent[],
  idleWithoutRouteMs: number
): FirstCycleTelemetrySummary {
  const resetReadinessAtMs =
    events.find((event) => event.kind === "reset-readiness")?.atMs ?? null;
  const firstAscensionAtMs =
    events.find((event) => event.kind === "ascension-complete")?.atMs ?? null;
  return {
    objectiveTransitions: events.filter((event) => event.kind === "objective-transition").length,
    routeLaunches: events.filter((event) => event.kind === "route-launch").length,
    routeReturns: events.filter((event) => event.kind === "route-return").length,
    manualClicks: events.filter((event) => event.kind === "manual-click").length,
    automationToggles: events.filter((event) => event.kind === "automation-toggle").length,
    resetReadinessAtMs,
    firstAscensionAtMs,
    idleWithoutRouteMs,
    pacing: classifyFirstMajorExpeditionPacing(resetReadinessAtMs)
  };
}
