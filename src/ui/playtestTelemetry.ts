import { getDropDefinition } from "../content/dropDefinitions";
import { STARTER_ROUTE_IDS } from "../content/expeditionRoutes";
import {
  getExpeditionSignalStatus,
  getRouteDurationMs,
  getWatershedStatus
} from "../sim/core";
import {
  getEffectiveProgressionModifiers,
  rollSupplyRefundAmount
} from "../sim/progressionModifiers";
import type {
  CompanionInstance,
  DropInstance,
  DropSlot,
  GameState,
  RouteId
} from "../sim/types";
import type { HubZoneId } from "../village/hubZones";
import type { ActivePanel } from "./gameController";

const TELEMETRY_SCHEMA_VERSION = 1;
const TELEMETRY_STORAGE_KEY = "neonvillage-playtest-telemetry-v1";
const TELEMETRY_SESSION_KEY = "neonvillage-playtest-session-id";
const TELEMETRY_MAX_EVENTS = 2_000;
const IDLE_OUT_THRESHOLD_MS = 30_000;

export interface EffectiveModifierTelemetry {
  readonly routeYieldPercent: number;
  readonly routeDurationReductionPercent: number;
  readonly conditionPenaltyReliefPercent: number;
  readonly supplyRefundChancePercent: number;
}

export type PlaytestTelemetryEvent =
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "panel_open";
      readonly panelId: string;
      readonly source: string;
      readonly gameElapsedMs: number;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "zone_entered";
      readonly zoneId: HubZoneId;
      readonly previousZoneId: HubZoneId;
      readonly gameElapsedMs: number;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "drop_equipped";
      readonly slot: DropSlot;
      readonly instanceId: number;
      readonly defId: string;
      readonly replacedInstanceId: number | null;
      readonly beforeEffective: EffectiveModifierTelemetry;
      readonly afterEffective: EffectiveModifierTelemetry;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "drop_unequipped";
      readonly slot: DropSlot;
      readonly instanceId: number;
      readonly defId: string;
      readonly reason: "replaced";
      readonly beforeEffective: EffectiveModifierTelemetry;
      readonly afterEffective: EffectiveModifierTelemetry;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "companion_equipped";
      readonly slotIndex: number;
      readonly instanceId: number;
      readonly defId: string;
      readonly replacedInstanceId: number | null;
      readonly beforeEffective: EffectiveModifierTelemetry;
      readonly afterEffective: EffectiveModifierTelemetry;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "companion_unequipped";
      readonly slotIndex: number;
      readonly instanceId: number;
      readonly defId: string;
      readonly reason: "cleared" | "replaced";
      readonly beforeEffective: EffectiveModifierTelemetry;
      readonly afterEffective: EffectiveModifierTelemetry;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "idle_out";
      readonly startedAtMs: number;
      readonly endedAtMs: number;
      readonly durationMs: number;
      readonly reason: "activity" | "visibility" | "pagehide";
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "route_started";
      readonly routeId: RouteId;
      readonly gameStartedAtMs: number;
      readonly previewDurationMs: number;
      readonly actualDurationMs: number;
      readonly suppliesSpent: number;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "route_finished";
      readonly routeId: RouteId;
      readonly gameStartedAtMs: number;
      readonly gameFinishedAtMs: number;
      readonly previewDurationMs: number;
      readonly actualDurationMs: number;
      readonly suppliesSpent: number;
      readonly suppliesRefunded: number;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "route_signaled";
      readonly routeId: RouteId;
      readonly gameElapsedMs: number;
      readonly applied: boolean;
      readonly blockReason: "ineligible" | "cooldown" | "capped" | null;
      readonly checksThisRoute: number;
      readonly bonusMs: number;
      readonly bonusMsApplied: number;
      readonly remainingMsBefore: number;
      readonly remainingMsAfter: number;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "manual_conversion";
      readonly conversion: "biomass_to_parts" | "parts_to_supplies" | "smart_parts_plan";
      readonly gameElapsedMs: number;
      readonly requestedBatches: number;
      readonly deliveredUnits: number;
      readonly beforeResources: {
        readonly biomass: number;
        readonly parts: number;
        readonly supplies: number;
      };
      readonly afterResources: {
        readonly biomass: number;
        readonly parts: number;
        readonly supplies: number;
      };
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "major_expedition_attempt";
      readonly success: boolean;
      readonly beforeRuns: number;
      readonly afterRuns: number;
      readonly beforeGenerationMajorExpeditions: number;
      readonly afterGenerationMajorExpeditions: number;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "watershed_attempt";
      readonly success: boolean;
      readonly beforeGeneration: number;
      readonly afterGeneration: number;
      readonly beforeLifetimeMarks: number;
      readonly afterLifetimeMarks: number;
      readonly firstWatershed: boolean;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "first_watershed_signal";
      readonly signal: "approach" | "ready" | "completed";
      readonly generation: number;
      readonly majorExpeditionsThisGeneration: number;
      readonly requiredMajorExpeditions: number;
      readonly lifetimeMarks: number;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "owner_playtest_marker";
      readonly marker:
        | "waiting_feeling"
        | "flooded_reward"
        | "flooded_punishment";
      readonly gameElapsedMs: number;
      readonly activeRouteId: RouteId | null;
    }
  | {
      readonly id: string;
      readonly timestampMs: number;
      readonly type: "telemetry_exported";
      readonly eventCount: number;
    };

export type PlaytestTelemetryEventInput = PlaytestTelemetryEvent extends infer Event
  ? Event extends PlaytestTelemetryEvent
    ? Omit<Event, "id" | "timestampMs">
    : never
  : never;

export interface PlaytestTelemetryExportContext {
  readonly game: GameState;
  readonly activePanel: ActivePanel;
  readonly selectedRoute: RouteId;
  readonly reducedMotion: boolean;
}

export interface PlaytestTelemetryExport {
  readonly filename: string;
  readonly payload: string;
  readonly mimeType: "application/json";
}

export interface FirstTenPlaytestSummary {
  readonly eventCount: number;
  readonly elapsedMs: number;
  readonly elapsedLabel: string;
  readonly remainingMs: number;
  readonly remainingLabel: string;
  readonly biomassToPartsClicks: number;
  readonly biomassToPartsClicksPerMinute: number;
  readonly partsToSuppliesClicks: number;
  readonly routeStarts: number;
  readonly routeFinishes: number;
  readonly routeSignalAttempts: number;
  readonly routeSignalsApplied: number;
  readonly routeSignalBonusMs: number;
  readonly firstStarterRouteId: RouteId | null;
  readonly firstStarterRouteStartedAt: number | null;
  readonly firstStarterRouteFinishedAt: number | null;
  readonly starterRoutesStarted: number;
  readonly starterRoutesFinished: number;
  readonly firstWaitingAtMs: number | null;
  readonly firstWaitingAtLabel: string | null;
  readonly floodedAffect: "reward" | "punishment" | null;
  readonly floodedAffectLabel: string | null;
}

interface TelemetryStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class PlaytestTelemetryRecorder {
  private events: PlaytestTelemetryEvent[];
  private droppedEventCount: number;
  private persistWarningShown = false;
  private readonly enabled: boolean;
  private readonly now: () => number;
  private sessionId: string;
  private readonly createSessionId: () => string;
  private readonly storage: TelemetryStorage | null;

  constructor({
    enabled = true,
    now = () => Date.now(),
    createSessionId = () => createPlaytestSessionId(now),
    sessionId = createSessionId(),
    storage = null,
    loadExisting = false
  }: {
    readonly enabled?: boolean;
    readonly now?: () => number;
    readonly createSessionId?: () => string;
    readonly sessionId?: string;
    readonly storage?: TelemetryStorage | null;
    readonly loadExisting?: boolean;
  } = {}) {
    this.enabled = enabled;
    this.now = now;
    this.sessionId = sessionId;
    this.createSessionId = createSessionId;
    this.storage = storage;
    const storedEvents = loadExisting ? readStoredEvents(storage) : [];
    this.droppedEventCount = Math.max(
      0,
      storedEvents.length - TELEMETRY_MAX_EVENTS
    );
    this.events = storedEvents.slice(-TELEMETRY_MAX_EVENTS);
  }

  record(input: PlaytestTelemetryEventInput): PlaytestTelemetryEvent | null {
    if (!this.enabled) return null;
    const event = {
      ...input,
      id: `${this.sessionId}-${
        this.droppedEventCount + this.events.length + 1
      }`,
      timestampMs: this.now()
    } as PlaytestTelemetryEvent;
    const nextEvents = [...this.events, event];
    if (nextEvents.length > TELEMETRY_MAX_EVENTS) {
      const dropped = nextEvents.length - TELEMETRY_MAX_EVENTS;
      this.droppedEventCount += dropped;
      this.events = nextEvents.slice(-TELEMETRY_MAX_EVENTS);
    } else {
      this.events = nextEvents;
    }
    this.persist();
    return event;
  }

  getEventCount(): number {
    return this.events.length;
  }

  getEvents(): PlaytestTelemetryEvent[] {
    return [...this.events];
  }

  clear(): void {
    this.events = [];
    this.droppedEventCount = 0;
    this.persistWarningShown = false;
    this.storage?.removeItem(TELEMETRY_STORAGE_KEY);
    this.sessionId = this.createSessionId();
    try {
      this.storage?.setItem(TELEMETRY_SESSION_KEY, this.sessionId);
    } catch {
      this.warnPersistFailure();
    }
  }

  exportJson(context: PlaytestTelemetryExportContext): string {
    const events = this.getEvents();
    return JSON.stringify(
      {
        schemaVersion: TELEMETRY_SCHEMA_VERSION,
        sessionId: this.sessionId,
        exportedAtMs: this.now(),
        eventCount: events.length,
        __telemetryDropped: this.droppedEventCount > 0,
        telemetryDroppedEventCount: this.droppedEventCount,
        context: summarizeTelemetryContext(context),
        firstTenSummary: summarizeFirstTenPlaytest(
          context.game,
          events
        ),
        events
      },
      null,
      2
    );
  }

  private persist(): void {
    try {
      this.storage?.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(this.events));
    } catch {
      this.warnPersistFailure();
    }
  }

  private warnPersistFailure(): void {
    if (this.persistWarningShown) return;
    this.persistWarningShown = true;
    console.warn(
      "Playtest telemetry could not be persisted locally; export the visible telemetry before continuing."
    );
  }
}

let runtimeRecorder: PlaytestTelemetryRecorder | null = null;

export function isRuntimePlaytestTelemetryEnabled(): boolean {
  if (import.meta.env.MODE === "test") return false;
  return Boolean(import.meta.env.DEV || isPlaytestProbeRequested());
}

export function getRuntimePlaytestTelemetryEventCount(): number {
  return getRuntimeRecorder()?.getEventCount() ?? 0;
}

export function getRuntimeFirstTenPlaytestSummary(
  game: GameState
): FirstTenPlaytestSummary {
  return summarizeFirstTenPlaytest(
    game,
    getRuntimeRecorder()?.getEvents() ?? []
  );
}

export function clearRuntimePlaytestTelemetry(): void {
  getRuntimeRecorder()?.clear();
}

export function createRuntimePlaytestTelemetryExport(
  context: PlaytestTelemetryExportContext
): PlaytestTelemetryExport {
  const recorder = getRuntimeRecorder();
  const payload = recorder?.exportJson(context) ?? "{}";
  const eventCount = recorder?.getEventCount() ?? 0;
  recorder?.record({ type: "telemetry_exported", eventCount });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  return {
    filename: `neon-village-playtest-telemetry-${timestamp}.json`,
    payload,
    mimeType: "application/json"
  };
}

export function recordPlaytestPanelOpen(
  panelId: ActivePanel,
  source: string,
  game: GameState,
  recorder = getRuntimeRecorder()
): void {
  if (!panelId || !recorder) return;
  recorder.record({
    type: "panel_open",
    panelId,
    source,
    gameElapsedMs: game.totalElapsedMs
  });
}

export function recordPlaytestZoneEntered(
  previousZoneId: HubZoneId,
  zoneId: HubZoneId,
  game: GameState,
  recorder = getRuntimeRecorder()
): void {
  if (!recorder || previousZoneId === zoneId) return;
  recorder.record({
    type: "zone_entered",
    zoneId,
    previousZoneId,
    gameElapsedMs: game.totalElapsedMs
  });
}

export function recordPlaytestStateTransition(
  previous: GameState,
  next: GameState,
  recorder = getRuntimeRecorder()
): void {
  if (!recorder) return;
  recordRouteFinishTransition(previous, next, recorder);
  recordRouteStartTransition(previous, next, recorder);
  recordWatershedSignals(previous, next, recorder);
}

export function recordPlaytestDropEquip(
  previous: GameState,
  next: GameState,
  instanceId: number,
  recorder = getRuntimeRecorder()
): void {
  if (!recorder) return;
  const instance = findDrop(next, instanceId);
  if (!instance) return;
  const definition = getDropDefinition(instance.defId);
  if (!definition) return;
  const slot = definition.slot;
  const beforeEquippedId = previous.drops.equipped[slot];
  const afterEquippedId = next.drops.equipped[slot];
  if (afterEquippedId !== instanceId || beforeEquippedId === afterEquippedId) {
    return;
  }
  const beforeEffective = getEffectiveTelemetry(previous);
  const afterEffective = getEffectiveTelemetry(next);
  if (beforeEquippedId !== null) {
    const unequipped = findDrop(previous, beforeEquippedId);
    if (unequipped) {
      recorder.record({
        type: "drop_unequipped",
        slot,
        instanceId: beforeEquippedId,
        defId: unequipped.defId,
        reason: "replaced",
        beforeEffective,
        afterEffective
      });
    } else {
      warnMissingTelemetryInstance("drop", beforeEquippedId);
    }
  }
  recorder.record({
    type: "drop_equipped",
    slot,
    instanceId,
    defId: instance.defId,
    replacedInstanceId: beforeEquippedId,
    beforeEffective,
    afterEffective
  });
}

export function recordPlaytestCompanionDisplay(
  previous: GameState,
  next: GameState,
  instanceId: number,
  slotIndex: number,
  recorder = getRuntimeRecorder()
): void {
  if (!recorder) return;
  const beforeEquippedId = previous.companions.displayed[slotIndex] ?? null;
  const afterEquippedId = next.companions.displayed[slotIndex] ?? null;
  if (afterEquippedId !== instanceId || beforeEquippedId === afterEquippedId) {
    return;
  }
  const companion = findCompanion(next, instanceId);
  if (!companion) return;
  const beforeEffective = getEffectiveTelemetry(previous);
  const afterEffective = getEffectiveTelemetry(next);
  if (beforeEquippedId !== null) {
    const unequipped = findCompanion(previous, beforeEquippedId);
    if (unequipped) {
      recorder.record({
        type: "companion_unequipped",
        slotIndex,
        instanceId: beforeEquippedId,
        defId: unequipped.defId,
        reason: "replaced",
        beforeEffective,
        afterEffective
      });
    } else {
      warnMissingTelemetryInstance("companion", beforeEquippedId);
    }
  }
  recorder.record({
    type: "companion_equipped",
    slotIndex,
    instanceId,
    defId: companion.defId,
    replacedInstanceId: beforeEquippedId,
    beforeEffective,
    afterEffective
  });
}

export function recordPlaytestCompanionRemoval(
  previous: GameState,
  next: GameState,
  slotIndex: number,
  recorder = getRuntimeRecorder()
): void {
  if (!recorder) return;
  const beforeEquippedId = previous.companions.displayed[slotIndex] ?? null;
  const afterEquippedId = next.companions.displayed[slotIndex] ?? null;
  if (beforeEquippedId === null || afterEquippedId !== null) return;
  const companion = findCompanion(previous, beforeEquippedId);
  if (!companion) {
    warnMissingTelemetryInstance("companion", beforeEquippedId);
    return;
  }
  recorder.record({
    type: "companion_unequipped",
    slotIndex,
    instanceId: beforeEquippedId,
    defId: companion.defId,
    reason: "cleared",
    beforeEffective: getEffectiveTelemetry(previous),
    afterEffective: getEffectiveTelemetry(next)
  });
}

export function recordPlaytestManualConversion(
  previous: GameState,
  next: GameState,
  conversion: "biomass_to_parts" | "parts_to_supplies" | "smart_parts_plan",
  requestedBatches: number,
  recorder = getRuntimeRecorder()
): void {
  if (!recorder) return;
  const deliveredUnits =
    conversion === "parts_to_supplies"
      ? Math.max(0, next.resources.supplies - previous.resources.supplies)
      : Math.max(0, next.resources.parts - previous.resources.parts);
  recorder.record({
    type: "manual_conversion",
    conversion,
    gameElapsedMs: previous.totalElapsedMs,
    requestedBatches,
    deliveredUnits,
    beforeResources: pickWorkshopResources(previous),
    afterResources: pickWorkshopResources(next)
  });
}

export function recordPlaytestRouteSignal(
  previous: GameState,
  next: GameState,
  recorder = getRuntimeRecorder()
): void {
  if (!recorder || !previous.expedition.active || !previous.expedition.routeId) {
    return;
  }
  const status = getExpeditionSignalStatus(previous);
  const routeId = previous.expedition.routeId;
  const remainingMsAfter =
    next.expedition.active && next.expedition.routeId === routeId
      ? next.expedition.remainingMs
      : 0;
  const bonusMs = Math.max(0, previous.expedition.remainingMs - remainingMsAfter);
  if (bonusMs <= 0) return;

  recorder.record({
    type: "route_signaled",
    routeId,
    gameElapsedMs: previous.totalElapsedMs,
    applied: true,
    blockReason: null,
    checksThisRoute: status.checksThisRoute + 1,
    bonusMs,
    bonusMsApplied: status.bonusMsApplied + bonusMs,
    remainingMsBefore: previous.expedition.remainingMs,
    remainingMsAfter
  });
}

export function recordPlaytestOwnerMarker(
  marker: "waiting_feeling" | "flooded_reward" | "flooded_punishment",
  game: GameState,
  recorder = getRuntimeRecorder()
): void {
  recorder?.record({
    type: "owner_playtest_marker",
    marker,
    gameElapsedMs: game.totalElapsedMs,
    activeRouteId: game.expedition.routeId
  });
}

export function recordPlaytestMajorExpeditionAttempt(
  previous: GameState,
  next: GameState,
  recorder = getRuntimeRecorder()
): void {
  recorder?.record({
    type: "major_expedition_attempt",
    success: next.prestige.runs > previous.prestige.runs,
    beforeRuns: previous.prestige.runs,
    afterRuns: next.prestige.runs,
    beforeGenerationMajorExpeditions:
      previous.prestige.watershed.majorExpeditionsThisGeneration,
    afterGenerationMajorExpeditions:
      next.prestige.watershed.majorExpeditionsThisGeneration
  });
}

export function recordPlaytestWatershedAttempt(
  previous: GameState,
  next: GameState,
  recorder = getRuntimeRecorder()
): void {
  recorder?.record({
    type: "watershed_attempt",
    success:
      next.prestige.watershed.generation >
        previous.prestige.watershed.generation ||
      next.prestige.watershed.lifetimeMarks >
        previous.prestige.watershed.lifetimeMarks,
    beforeGeneration: previous.prestige.watershed.generation,
    afterGeneration: next.prestige.watershed.generation,
    beforeLifetimeMarks: previous.prestige.watershed.lifetimeMarks,
    afterLifetimeMarks: next.prestige.watershed.lifetimeMarks,
    firstWatershed:
      previous.prestige.watershed.lifetimeMarks <= 0 &&
      next.prestige.watershed.lifetimeMarks > 0
  });
}

export function installPlaytestIdleOutTracking(): () => void {
  const recorder = getRuntimeRecorder();
  if (!recorder || typeof window === "undefined") return () => {};

  let lastActivityAtMs = Date.now();
  let hiddenAtMs: number | null = null;

  const recordGap = (
    endedAtMs: number,
    reason: "activity" | "visibility" | "pagehide"
  ) => {
    const startedAtMs = hiddenAtMs ?? lastActivityAtMs;
    const durationMs = endedAtMs - startedAtMs;
    if (durationMs > IDLE_OUT_THRESHOLD_MS) {
      recorder.record({
        type: "idle_out",
        startedAtMs,
        endedAtMs,
        durationMs,
        reason
      });
    }
    hiddenAtMs = null;
    lastActivityAtMs = endedAtMs;
  };

  const onActivity = () => recordGap(Date.now(), "activity");
  const onVisibility = () => {
    const nowMs = Date.now();
    if (document.visibilityState === "hidden") {
      hiddenAtMs = nowMs;
      return;
    }
    if (hiddenAtMs !== null) {
      recordGap(nowMs, "visibility");
    }
  };
  const onPageHide = () => recordGap(Date.now(), "pagehide");

  for (const eventName of ["pointerdown", "keydown", "wheel", "touchstart"] as const) {
    window.addEventListener(eventName, onActivity, { passive: true });
  }
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onPageHide);

  return () => {
    for (const eventName of ["pointerdown", "keydown", "wheel", "touchstart"] as const) {
      window.removeEventListener(eventName, onActivity);
    }
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", onPageHide);
  };
}

function getRuntimeRecorder(): PlaytestTelemetryRecorder | null {
  if (!isRuntimePlaytestTelemetryEnabled() || typeof window === "undefined") {
    return null;
  }
  if (!runtimeRecorder) {
    runtimeRecorder = new PlaytestTelemetryRecorder({
      enabled: true,
      sessionId: getOrCreateSessionId(window.localStorage),
      storage: window.localStorage,
      loadExisting: true
    });
  }
  return runtimeRecorder;
}

function isPlaytestProbeRequested(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("playtestProbe") === "1";
}

function warnMissingTelemetryInstance(
  kind: "drop" | "companion",
  instanceId: number
): void {
  console.warn(
    `Skipped playtest telemetry for missing ${kind} instance ${instanceId}.`
  );
}

function getOrCreateSessionId(storage: TelemetryStorage): string {
  const existing = storage.getItem(TELEMETRY_SESSION_KEY);
  if (existing) return existing;
  const sessionId = `playtest-${Date.now().toString(36)}`;
  storage.setItem(TELEMETRY_SESSION_KEY, sessionId);
  return sessionId;
}

function createPlaytestSessionId(now: () => number): string {
  return `playtest-${now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function readStoredEvents(
  storage: TelemetryStorage | null
): PlaytestTelemetryEvent[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(TELEMETRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function summarizeTelemetryContext({
  game,
  activePanel,
  selectedRoute,
  reducedMotion
}: PlaytestTelemetryExportContext) {
  return {
    totalElapsedMs: game.totalElapsedMs,
    currentZoneId: game.currentZoneId,
    activePanel,
    selectedRoute,
    reducedMotion,
    routeCompletionsThisRun: game.prestige.currentRunRouteCompletions,
    lifetimeRouteCompletions: game.prestige.lifetimeRouteCompletions,
    majorExpeditionRuns: game.prestige.runs,
    watershed: {
      generation: game.prestige.watershed.generation,
      majorExpeditionsThisGeneration:
        game.prestige.watershed.majorExpeditionsThisGeneration,
      lifetimeMarks: game.prestige.watershed.lifetimeMarks
    },
    inventoryCounts: {
      drops: game.drops.inventory.length,
      companions: game.companions.inventory.length
    }
  };
}

function summarizeFirstTenPlaytest(
  game: GameState,
  events: readonly PlaytestTelemetryEvent[]
): FirstTenPlaytestSummary {
  const firstTenDurationMs = 10 * 60_000;
  const elapsedMs = Math.min(Math.max(0, game.totalElapsedMs), firstTenDurationMs);
  const remainingMs = Math.max(0, firstTenDurationMs - elapsedMs);
  const firstTenEvents = events.filter((event) => {
    const gameElapsedMs = getTelemetryGameElapsedMs(event);
    return gameElapsedMs === null || gameElapsedMs <= 10 * 60_000;
  });
  const biomassToPartsClicks = firstTenEvents.filter(
    (event) =>
      event.type === "manual_conversion" &&
      event.conversion === "biomass_to_parts"
  ).length;
  const partsToSuppliesClicks = firstTenEvents.filter(
    (event) =>
      event.type === "manual_conversion" &&
      event.conversion === "parts_to_supplies"
  ).length;
  const routeStarts = firstTenEvents.filter(
    (event) => event.type === "route_started"
  ).length;
  const routeFinishes = firstTenEvents.filter(
    (event) => event.type === "route_finished"
  ).length;
  const routeSignalEvents = firstTenEvents.flatMap((event) =>
    event.type === "route_signaled" ? [event] : []
  );
  const routeSignalsApplied = routeSignalEvents.filter((event) => event.applied);
  const starterRouteIdSet = new Set<RouteId>(STARTER_ROUTE_IDS);
  const starterRouteStarts = firstTenEvents.flatMap((event) =>
    event.type === "route_started" && starterRouteIdSet.has(event.routeId)
      ? [event]
      : []
  );
  const starterRouteFinishes = firstTenEvents.flatMap((event) =>
    event.type === "route_finished" && starterRouteIdSet.has(event.routeId)
      ? [event]
      : []
  );
  const firstStarterRouteStart = starterRouteStarts[0] ?? null;
  const firstStarterRouteFinish =
    firstStarterRouteStart === null
      ? null
      : starterRouteFinishes.find(
          (event) => event.routeId === firstStarterRouteStart.routeId
        ) ?? null;
  const firstWaitingMarker = firstTenEvents.find(
    (event) =>
      event.type === "owner_playtest_marker" &&
      event.marker === "waiting_feeling"
  );
  const firstWaitingAtMs =
    firstWaitingMarker?.type === "owner_playtest_marker"
      ? firstWaitingMarker.gameElapsedMs
      : null;
  const floodedMarker = [...firstTenEvents]
    .reverse()
    .find(
      (event) =>
        event.type === "owner_playtest_marker" &&
        (event.marker === "flooded_reward" ||
          event.marker === "flooded_punishment")
    );
  const floodedAffect =
    floodedMarker?.type === "owner_playtest_marker"
      ? floodedMarker.marker === "flooded_reward"
        ? "reward"
        : "punishment"
      : null;

  return {
    eventCount: events.length,
    elapsedMs,
    elapsedLabel: formatTelemetryDuration(elapsedMs),
    remainingMs,
    remainingLabel: formatTelemetryDuration(remainingMs),
    biomassToPartsClicks,
    biomassToPartsClicksPerMinute:
      elapsedMs > 0 ? biomassToPartsClicks / (elapsedMs / 60_000) : 0,
    partsToSuppliesClicks,
    routeStarts,
    routeFinishes,
    routeSignalAttempts: routeSignalEvents.length,
    routeSignalsApplied: routeSignalsApplied.length,
    routeSignalBonusMs: routeSignalsApplied.reduce(
      (sum, event) => sum + event.bonusMs,
      0
    ),
    firstStarterRouteId: firstStarterRouteStart?.routeId ?? null,
    firstStarterRouteStartedAt:
      firstStarterRouteStart?.gameStartedAtMs ?? null,
    firstStarterRouteFinishedAt:
      firstStarterRouteFinish?.gameFinishedAtMs ?? null,
    starterRoutesStarted: starterRouteStarts.length,
    starterRoutesFinished: starterRouteFinishes.length,
    firstWaitingAtMs,
    firstWaitingAtLabel:
      firstWaitingAtMs === null ? null : formatTelemetryDuration(firstWaitingAtMs),
    floodedAffect,
    floodedAffectLabel:
      floodedMarker?.type === "owner_playtest_marker"
        ? `${floodedAffect === "reward" ? "Reward" : "Wall"} at ${formatTelemetryDuration(
            floodedMarker.gameElapsedMs
          )}`
        : null
  };
}

function getTelemetryGameElapsedMs(
  event: PlaytestTelemetryEvent
): number | null {
  switch (event.type) {
    case "panel_open":
    case "zone_entered":
    case "manual_conversion":
    case "route_signaled":
    case "owner_playtest_marker":
      return event.gameElapsedMs;
    case "route_started":
      return event.gameStartedAtMs;
    case "route_finished":
      return event.gameFinishedAtMs;
    default:
      return null;
  }
}

function formatTelemetryDuration(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, "0")}`;
}

function getEffectiveTelemetry(state: GameState): EffectiveModifierTelemetry {
  const modifiers = getEffectiveProgressionModifiers(state);
  return {
    routeYieldPercent: modifiers.routeYieldPercent,
    routeDurationReductionPercent: modifiers.routeDurationReductionPercent,
    conditionPenaltyReliefPercent: modifiers.conditionPenaltyReliefPercent,
    supplyRefundChancePercent: modifiers.supplyRefundChancePercent
  };
}

function recordRouteStartTransition(
  previous: GameState,
  next: GameState,
  recorder: PlaytestTelemetryRecorder
): void {
  if (!next.expedition.active || !next.expedition.routeId) return;
  if (
    previous.expedition.active &&
    previous.expedition.routeId === next.expedition.routeId &&
    previous.expedition.startedAtMs === next.expedition.startedAtMs &&
    previous.expedition.seed === next.expedition.seed
  ) {
    return;
  }
  const routeId = next.expedition.routeId;
  recorder.record({
    type: "route_started",
    routeId,
    gameStartedAtMs: next.expedition.startedAtMs,
    previewDurationMs: getRouteDurationMs(previous, routeId),
    actualDurationMs: next.expedition.durationMs,
    suppliesSpent: next.expedition.cost.supplies ?? 0
  });
}

function recordRouteFinishTransition(
  previous: GameState,
  next: GameState,
  recorder: PlaytestTelemetryRecorder
): void {
  if (!previous.expedition.active || !previous.expedition.routeId) return;
  if (
    next.expedition.active &&
    next.expedition.routeId === previous.expedition.routeId &&
    next.expedition.startedAtMs === previous.expedition.startedAtMs &&
    next.expedition.seed === previous.expedition.seed
  ) {
    return;
  }
  const routeId = previous.expedition.routeId;
  const suppliesSpent = previous.expedition.cost.supplies ?? 0;
  recorder.record({
    type: "route_finished",
    routeId,
    gameStartedAtMs: previous.expedition.startedAtMs,
    gameFinishedAtMs: next.totalElapsedMs,
    previewDurationMs: previous.expedition.durationMs,
    actualDurationMs: Math.max(
      0,
      next.totalElapsedMs - previous.expedition.startedAtMs
    ),
    suppliesSpent,
    suppliesRefunded: rollSupplyRefundAmount(
      getEffectiveProgressionModifiers(previous),
      suppliesSpent,
      previous.expedition.seed,
      routeId
    )
  });
}

function recordWatershedSignals(
  previous: GameState,
  next: GameState,
  recorder: PlaytestTelemetryRecorder
): void {
  const before = getWatershedStatus(previous);
  const after = getWatershedStatus(next);
  if (!before.isRevealed && after.isRevealed) {
    recordWatershedSignal(recorder, "approach", after);
  }
  if (!before.isReady && after.isReady) {
    recordWatershedSignal(recorder, "ready", after);
  }
  if (
    previous.prestige.watershed.lifetimeMarks <= 0 &&
    next.prestige.watershed.lifetimeMarks > 0
  ) {
    recordWatershedSignal(recorder, "completed", after);
  }
}

function recordWatershedSignal(
  recorder: PlaytestTelemetryRecorder,
  signal: "approach" | "ready" | "completed",
  status: ReturnType<typeof getWatershedStatus>
): void {
  recorder.record({
    type: "first_watershed_signal",
    signal,
    generation: status.generation,
    majorExpeditionsThisGeneration: status.majorExpeditionsThisGeneration,
    requiredMajorExpeditions: status.requiredMajorExpeditions,
    lifetimeMarks: status.lifetimeMarks
  });
}

function findDrop(state: GameState, instanceId: number): DropInstance | null {
  return state.drops.inventory.find((drop) => drop.instanceId === instanceId) ?? null;
}

function findCompanion(
  state: GameState,
  instanceId: number
): CompanionInstance | null {
  return (
    state.companions.inventory.find(
      (companion) => companion.instanceId === instanceId
    ) ?? null
  );
}

function pickWorkshopResources(state: GameState) {
  return {
    biomass: state.resources.biomass,
    parts: state.resources.parts,
    supplies: state.resources.supplies
  };
}
