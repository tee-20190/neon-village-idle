// Save/load to localStorage with versioned migrations.

import { CURRENT_SCHEMA, initialState } from "./engine";
import { normalizeWorksTextureState } from "./activeTexture";
import { createInitialInfrastructureState } from "./infrastructure";
import { mergeRouteCalibration, mergeWorkbenchState } from "./workbench";
import { normalizeWorksLedgerState } from "./worksLedger";
import { normalizeRouteConditionState } from "./routeConditions";
import { normalizeWatershedState } from "./watershed";
import { WORKS_POSTURES, coerceWorksPostureId, normalizeWorksPosture } from "./worksPosture";
import type {
  CertifiedRouteReturnSnapshot,
  DensityMode,
  GameState,
  LoadoutFrameId,
  LoadoutFrameSnapshot,
  RigFrame,
  RigState,
  RouteCalibrationSummary,
  RouteDirectiveId,
  RouteFeedChainSummary,
  RouteLoadoutEffects,
  RouteLoadoutMemory,
  RouteLoadoutSummary,
  RouteReadinessReturnSummary,
  RouteReturnSummary
} from "./types";

export const STORAGE_KEY = "wta_combined_prototype_v2";

const LEGACY_KEYS = [
  "wta_combined_prototype_v1",
  "wta_merged_v2",
  "wta_opus47_v1",
  "what-turns-above-codex-prototype-v1"
];

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors etc.
  }
}

export function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return migrate(JSON.parse(raw));
    }

    for (const key of LEGACY_KEYS) {
      const legacy = localStorage.getItem(key);
      if (!legacy) continue;
      const migrated = migrate(JSON.parse(legacy));
      if (migrated) {
        saveState(migrated);
        return migrated;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    for (const key of LEGACY_KEYS) localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

export interface SaveExportBundle {
  filename: string;
  checksum: string;
  json: string;
}

export function buildSaveExportBundle(state: GameState): SaveExportBundle {
  const exportedAt = new Date().toISOString();
  const payload = {
    title: "What Turns Above local save export",
    storageKey: STORAGE_KEY,
    schemaVersion: CURRENT_SCHEMA,
    exportedAt,
    migrationNote:
      "Import by replacing the local save key with this state after verifying the schema and checksum.",
    state
  };
  const withoutChecksum = stableJson(payload);
  const checksum = checksum32(withoutChecksum);
  const json = stableJson({ ...payload, checksum });
  return {
    filename: `what-turns-above-save-v${CURRENT_SCHEMA}-${exportedAt.slice(0, 10)}.json`,
    checksum,
    json
  };
}

function migrate(raw: unknown): GameState | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Record<string, unknown>;
  const fresh = initialState();
  const activeRoute = migrateActiveRoute(data.activeRoute);

  const migrated: GameState = {
    ...fresh,
    ...(data as Partial<GameState>),
    v: CURRENT_SCHEMA,
    lastTickWall:
      typeof data.lastTickWall === "number" ? data.lastTickWall : Date.now(),
    r: { ...fresh.r, ...((data.r as Partial<GameState["r"]>) ?? {}) },
    rates: {
      ...fresh.rates,
      ...((data.rates as Partial<GameState["rates"]>) ?? {})
    },
    lifetime: {
      ...fresh.lifetime,
      ...((data.lifetime as Partial<GameState["lifetime"]>) ?? {})
    },
    loadoutFrames: {
      ...fresh.loadoutFrames,
      ...((data.loadoutFrames as Partial<GameState["loadoutFrames"]>) ?? {})
    },
    routeLoadoutMemory: migrateRouteLoadoutMemory(
      data.routeLoadoutMemory,
      fresh.routeLoadoutMemory
    ),
    routeDirectives: migrateRouteDirectives(data.routeDirectives),
    routeReadiness: migrateRouteReadiness(data.routeReadiness, fresh.routeReadiness),
    refinery: migrateRefinery(data.refinery, fresh.refinery),
    projects: migrateProjects(data.projects, fresh.projects),
    completedRoutes: {
      ...fresh.completedRoutes,
      ...((data.completedRoutes as GameState["completedRoutes"]) ?? {})
    },
    activeRoute,
    lastRouteReturn: migrateLastRouteReturn(data.lastRouteReturn),
    infrastructure: migrateInfrastructure(data.infrastructure),
    workbench: mergeWorkbenchState(data.workbench as Partial<GameState["workbench"]>),
    worksPosture: normalizeWorksPosture(data.worksPosture),
    worksLedger: normalizeWorksLedgerState(data.worksLedger),
    worksTexture: normalizeWorksTextureState(data.worksTexture),
    ascension: {
      ...fresh.ascension,
      ...((data.ascension as Partial<GameState["ascension"]>) ?? {}),
      perks: {
        ...fresh.ascension.perks,
        ...(((data.ascension as { perks?: GameState["ascension"]["perks"] } | undefined)
          ?.perks) ?? {})
      },
      turns:
        typeof (data.ascension as { turns?: unknown } | undefined)?.turns === "number"
          ? ((data.ascension as { turns: number }).turns)
          : 0
    },
    automation: migrateAutomation(data.automation, fresh.automation),
    conditions: normalizeRouteConditionState(data.conditions),
    watershed: normalizeWatershedState(data.watershed),
    pressure: {
      ...fresh.pressure,
      ...((data.pressure as Partial<GameState["pressure"]>) ?? {})
    },
    manual: {
      ...fresh.manual,
      ...((data.manual as Partial<GameState["manual"]>) ?? {})
    },
    rigs: data.rigs ? mergeRigs(fresh.rigs, data.rigs as Partial<RigState>) : fresh.rigs,
    firstPrompts: {
      ...fresh.firstPrompts,
      ...((data.firstPrompts as Partial<GameState["firstPrompts"]>) ?? {})
    },
    settings: migrateSettings(data.settings, fresh.settings),
    cycle: typeof data.cycle === "number" ? data.cycle : 1
  };

  if (!isValidPanel(migrated.activePanel)) {
    migrated.activePanel = "works";
  }

  return migrated;
}

function migrateAutomation(
  raw: unknown,
  fresh: GameState["automation"]
): GameState["automation"] {
  const data = raw && typeof raw === "object"
    ? (raw as Partial<GameState["automation"]>)
    : {};
  return {
    ...fresh,
    autoPatrol: typeof data.autoPatrol === "boolean" ? data.autoPatrol : fresh.autoPatrol,
    autoLoadout: typeof data.autoLoadout === "boolean" ? data.autoLoadout : fresh.autoLoadout,
    autoRefinery:
      typeof data.autoRefinery === "boolean" ? data.autoRefinery : fresh.autoRefinery,
    autoRoutes: typeof data.autoRoutes === "boolean" ? data.autoRoutes : fresh.autoRoutes,
    preferredRouteId:
      typeof data.preferredRouteId === "string" ? data.preferredRouteId : fresh.preferredRouteId,
    routeLoopMode:
      data.routeLoopMode === "preferredThenFallback" ||
      data.routeLoopMode === "bestAffordable"
        ? data.routeLoopMode
        : fresh.routeLoopMode,
    routeLoopStopCondition:
      data.routeLoopStopCondition === "majorExpeditionReady" ||
      data.routeLoopStopCondition === "nextBreakpoint" ||
      data.routeLoopStopCondition === "never"
        ? data.routeLoopStopCondition
        : fresh.routeLoopStopCondition
  };
}

function migrateSettings(
  raw: unknown,
  fresh: GameState["settings"]
): GameState["settings"] {
  const data = raw && typeof raw === "object"
    ? (raw as Partial<GameState["settings"]>)
    : {};
  return {
    reducedMotion:
      typeof data.reducedMotion === "boolean"
        ? data.reducedMotion
        : fresh.reducedMotion,
    sound: typeof data.sound === "boolean" ? data.sound : fresh.sound,
    densityMode: migrateDensityMode(data.densityMode, fresh.densityMode),
    quietMode: typeof data.quietMode === "boolean" ? data.quietMode : fresh.quietMode,
    captureMode:
      typeof data.captureMode === "boolean" ? data.captureMode : fresh.captureMode
  };
}

function migrateDensityMode(raw: unknown, fallback: DensityMode): DensityMode {
  return raw === "compact" || raw === "standard" ? raw : fallback;
}

function stableJson(value: unknown): string {
  return JSON.stringify(value, stableReplacer, 2);
}

function stableReplacer(_key: string, value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  return Object.keys(value as Record<string, unknown>)
    .sort()
    .reduce<Record<string, unknown>>((acc, key) => {
      acc[key] = (value as Record<string, unknown>)[key];
      return acc;
    }, {});
}

function checksum32(value: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

function migrateInfrastructure(raw: unknown): GameState["infrastructure"] {
  const fresh = createInitialInfrastructureState();
  if (!raw || typeof raw !== "object") return fresh;
  const data = raw as Partial<GameState["infrastructure"]>;
  return {
    ...fresh,
    bestRouteReturn: migrateCertifiedRouteReturn(data.bestRouteReturn)
  };
}

function migrateCertifiedRouteReturn(raw: unknown): CertifiedRouteReturnSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<CertifiedRouteReturnSnapshot>;
  if (
    typeof data.routeId !== "string" ||
    typeof data.routeLabel !== "string" ||
    typeof data.score !== "number" ||
    typeof data.completedCount !== "number"
  ) {
    return null;
  }
  return {
    routeId: data.routeId,
    routeLabel: data.routeLabel,
    reward: data.reward ?? {},
    score: data.score,
    completedCount: data.completedCount,
    filedAtCycle: typeof data.filedAtCycle === "number" ? data.filedAtCycle : 1
  };
}

function migrateRefinery(
  raw: unknown,
  fresh: GameState["refinery"]
): GameState["refinery"] {
  const merged = {
    ...fresh,
    ...((raw as GameState["refinery"]) ?? {})
  };
  const scrapToPower = merged.scrap_to_power ?? fresh.scrap_to_power;
  const powerToLight = merged.power_to_light ?? fresh.power_to_light;
  return {
    ...merged,
    scrap_to_power: {
      ...scrapToPower,
      allocation:
        !scrapToPower.enabled && scrapToPower.allocation === 0.5
          ? fresh.scrap_to_power.allocation
          : scrapToPower.allocation
    },
    power_to_light: {
      ...powerToLight,
      allocation:
        !powerToLight.enabled && powerToLight.allocation === 0.5
          ? fresh.power_to_light.allocation
          : powerToLight.allocation
    }
  };
}

function migrateProjects(
  raw: unknown,
  fresh: GameState["projects"]
): GameState["projects"] {
  if (Array.isArray(raw)) {
    return raw.reduce<GameState["projects"]>(
      (acc, id) => (typeof id === "string" ? { ...acc, [id]: true } : acc),
      { ...fresh }
    );
  }
  if (raw && typeof raw === "object") {
    return { ...fresh, ...(raw as GameState["projects"]) };
  }
  return fresh;
}

function migrateActiveRoute(raw: unknown): GameState["activeRoute"] {
  if (!raw || typeof raw !== "object") return null;
  const route = raw as Partial<GameState["activeRoute"]> & {
    startedAt?: unknown;
    endsAt?: unknown;
  };
  if (
    typeof route.routeId === "string" &&
    typeof route.durationMs === "number" &&
    typeof route.msRemaining === "number"
  ) {
    return {
      routeId: route.routeId,
      directiveId: migrateRouteDirectiveId(route.directiveId),
      worksPostureId: coerceWorksPostureId(route.worksPostureId),
      durationMs: route.durationMs,
      msRemaining: route.msRemaining,
      calibration: mergeRouteCalibration(route.calibration, route.routeId),
      loadoutIntent: migrateRouteLoadoutSummary(route.loadoutIntent),
      loadoutEffects: migrateRouteLoadoutEffects(route.loadoutEffects)
    };
  }
  return null;
}

function migrateLastRouteReturn(raw: unknown): GameState["lastRouteReturn"] {
  if (!raw || typeof raw !== "object") return null;
  const summary = raw as Partial<RouteReturnSummary>;
  const worksPostureId = coerceWorksPostureId(summary.worksPosture?.id);
  if (
    typeof summary.routeId !== "string" ||
    typeof summary.routeLabel !== "string" ||
    typeof summary.completedCount !== "number"
  ) {
    return null;
  }
  return {
    routeId: summary.routeId,
    routeLabel: summary.routeLabel,
    reward: summary.reward ?? {},
    completedCount: summary.completedCount,
    filedAtCycle:
      typeof summary.filedAtCycle === "number" ? summary.filedAtCycle : 1,
    firstClear: Boolean(summary.firstClear),
    foundEquipmentLabel: summary.foundEquipmentLabel ?? null,
    foundRigLabel: summary.foundRigLabel ?? null,
    calibration: migrateRouteCalibrationSummary(summary.calibration),
    loadoutIntent: migrateRouteLoadoutSummary(summary.loadoutIntent),
    directive: {
      id: migrateRouteDirectiveId(summary.directive?.id),
      label:
        typeof summary.directive?.label === "string"
          ? summary.directive.label
          : "Balanced survey",
      effectText:
        typeof summary.directive?.effectText === "string"
          ? summary.directive.effectText
          : "No modifier. Preserves the current first-session route feel.",
      returnText:
        typeof summary.directive?.returnText === "string"
          ? summary.directive.returnText
          : "Balanced survey kept the route on its standard payout table."
    },
    readiness: migrateRouteReadinessReturn(summary.readiness),
    worksPosture: worksPostureId
      ? {
          id: worksPostureId,
          label: WORKS_POSTURES[worksPostureId].label,
          effectText:
            typeof summary.worksPosture?.effectText === "string"
              ? summary.worksPosture.effectText
              : "Works posture changed this route forecast.",
          sourceMetric:
            typeof summary.worksPosture?.sourceMetric === "string"
              ? summary.worksPosture.sourceMetric
              : "Filed source metric"
        }
      : null,
    feedChains: Array.isArray(summary.feedChains)
      ? summary.feedChains.flatMap(migrateRouteFeedSummary)
      : []
  };
}

function migrateRouteFeedSummary(raw: unknown): RouteFeedChainSummary[] {
  if (!raw || typeof raw !== "object") return [];
  const data = raw as Partial<RouteFeedChainSummary>;
  if (
    typeof data.id !== "string" ||
    typeof data.label !== "string" ||
    typeof data.sourceRouteId !== "string" ||
    typeof data.targetRouteId !== "string"
  ) {
    return [];
  }
  return [{
    id: data.id,
    label: data.label,
    sourceRouteId: data.sourceRouteId,
    targetRouteId: data.targetRouteId,
    sourceDistrict: typeof data.sourceDistrict === "string" ? data.sourceDistrict : "Source district",
    targetDistrict: typeof data.targetDistrict === "string" ? data.targetDistrict : "Target district",
    bottleneck: typeof data.bottleneck === "string" ? data.bottleneck : "Route bottleneck",
    stacks: typeof data.stacks === "number" ? data.stacks : 0,
    cap: typeof data.cap === "number" ? data.cap : 2,
    durationReduction: typeof data.durationReduction === "number" ? data.durationReduction : 0,
    effectText: typeof data.effectText === "string" ? data.effectText : "Route feed changed a related route forecast.",
    topologyText: typeof data.topologyText === "string" ? data.topologyText : "Route feed links two Works districts."
  }];
}

function migrateRouteDirectiveId(raw: unknown): RouteDirectiveId {
  return raw === "materials" || raw === "proof" || raw === "expeditionPrep"
    ? raw
    : "survey";
}

function migrateRouteDirectives(raw: unknown): GameState["routeDirectives"] {
  if (!raw || typeof raw !== "object") return {};
  const out: GameState["routeDirectives"] = {};
  for (const [routeId, value] of Object.entries(raw as Record<string, unknown>)) {
    out[routeId] = migrateRouteDirectiveId(value);
  }
  return out;
}

function migrateRouteReadiness(
  raw: unknown,
  fresh: GameState["routeReadiness"]
): GameState["routeReadiness"] {
  if (!raw || typeof raw !== "object") return fresh;
  const data = raw as Partial<GameState["routeReadiness"]>;
  const stacks = Array.isArray(data.stacks)
    ? data.stacks.flatMap((stack) => {
        if (!stack || typeof stack !== "object") return [];
        const item = stack as Partial<GameState["routeReadiness"]["stacks"][number]>;
        if (
          item.family !== "sump" &&
          item.family !== "gear" &&
          item.family !== "riser" &&
          item.family !== "crown"
        ) {
          return [];
        }
        return [{
          family: item.family,
          routeId: typeof item.routeId === "string" ? item.routeId : "sump_dive",
          routeLabel: typeof item.routeLabel === "string" ? item.routeLabel : "Route"
        }];
      })
    : [];
  return {
    cap: typeof data.cap === "number" && data.cap > 0 ? data.cap : fresh.cap,
    stacks: stacks.slice(-fresh.cap)
  };
}

function migrateRouteReadinessReturn(
  raw: unknown
): RouteReadinessReturnSummary | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<RouteReadinessReturnSummary>;
  if (typeof data.gained !== "number" || typeof data.total !== "number") {
    return null;
  }
  return {
    gained: data.gained,
    total: data.total,
    cap: typeof data.cap === "number" ? data.cap : 2,
    familyLabel: typeof data.familyLabel === "string" ? data.familyLabel : "Route district",
    effectText: typeof data.effectText === "string" ? data.effectText : "Readiness affected the next Major Expedition reward.",
    useRule: typeof data.useRule === "string" ? data.useRule : "Consumed on the next Major Expedition."
  };
}

function migrateRouteLoadoutMemory(
  raw: unknown,
  fresh: GameState["routeLoadoutMemory"]
): GameState["routeLoadoutMemory"] {
  if (!raw || typeof raw !== "object") return fresh;
  const out: GameState["routeLoadoutMemory"] = { ...fresh };
  for (const [routeId, value] of Object.entries(raw as Record<string, unknown>)) {
    const memory = migrateRouteLoadoutMemoryEntry(value, routeId);
    if (memory) out[routeId] = memory;
  }
  return out;
}

function migrateRouteLoadoutMemoryEntry(
  raw: unknown,
  fallbackRouteId: string
): RouteLoadoutMemory | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<RouteLoadoutMemory>;
  const routeId = typeof data.routeId === "string" ? data.routeId : fallbackRouteId;
  return {
    routeId,
    fixerId: typeof data.fixerId === "string" ? data.fixerId : null,
    fixerName: typeof data.fixerName === "string" ? data.fixerName : "Operator",
    loadoutFrame: migrateLoadoutFrameId(data.loadoutFrame),
    rigFrame: migrateRigFrameId(data.rigFrame),
    loadout: migrateLoadoutSnapshot(data.loadout),
    rigs: migrateRigFrame(data.rigs),
    savedAtRouteReturns:
      typeof data.savedAtRouteReturns === "number" ? data.savedAtRouteReturns : 0
  };
}

function migrateRouteLoadoutSummary(raw: unknown): RouteLoadoutSummary | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<RouteLoadoutSummary>;
  if (typeof data.routeId !== "string" || typeof data.label !== "string") {
    return null;
  }
  return {
    routeId: data.routeId,
    label: data.label,
    detail: typeof data.detail === "string" ? data.detail : data.label,
    loadoutFrame: migrateLoadoutFrameId(data.loadoutFrame),
    rigFrame: migrateRigFrameId(data.rigFrame),
    fixerName: typeof data.fixerName === "string" ? data.fixerName : "Operator"
  };
}

function migrateRouteLoadoutEffects(raw: unknown): RouteLoadoutEffects | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<RouteLoadoutEffects>;
  return {
    scrapMult: finiteOr(data.scrapMult, 1),
    powerMult: finiteOr(data.powerMult, 1),
    lightMult: finiteOr(data.lightMult, 1),
    durationMult: finiteOr(data.durationMult, 1),
    salvageYield: finiteOr(data.salvageYield, 0),
    routeSpeed: finiteOr(data.routeSpeed, 0),
    chargeYield: finiteOr(data.chargeYield, 0)
  };
}

function migrateLoadoutSnapshot(raw: unknown): LoadoutFrameSnapshot {
  const data = raw && typeof raw === "object" ? (raw as Partial<LoadoutFrameSnapshot>) : {};
  return {
    tool: typeof data.tool === "string" ? data.tool : null,
    mod: typeof data.mod === "string" ? data.mod : null,
    token: typeof data.token === "string" ? data.token : null
  };
}

function migrateRigFrame(raw: unknown): RigFrame {
  const data = raw && typeof raw === "object" ? (raw as Partial<RigFrame>) : {};
  return {
    lamp: typeof data.lamp === "string" ? data.lamp : null,
    press: typeof data.press === "string" ? data.press : null,
    compass: typeof data.compass === "string" ? data.compass : null
  };
}

function migrateLoadoutFrameId(raw: unknown): LoadoutFrameId {
  return raw === "B" ? "B" : "A";
}

function migrateRigFrameId(raw: unknown): "A" | "B" {
  return raw === "B" ? "B" : "A";
}

function finiteOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function migrateRouteCalibrationSummary(raw: unknown): RouteCalibrationSummary | null {
  if (!raw || typeof raw !== "object") return null;
  const summary = raw as Partial<RouteCalibrationSummary>;
  return {
    speedBoost: typeof summary.speedBoost === "number" ? summary.speedBoost : 0,
    slotsUsed: typeof summary.slotsUsed === "number" ? summary.slotsUsed : 0,
    slotCapacity:
      typeof summary.slotCapacity === "number" && summary.slotCapacity > 0
        ? summary.slotCapacity
        : 1,
    gradeLabel: typeof summary.gradeLabel === "string" ? summary.gradeLabel : "Calibration",
    ledgerText: typeof summary.ledgerText === "string" ? summary.ledgerText : "Calibration filed.",
    previewText: typeof summary.previewText === "string" ? summary.previewText : null,
    qualityBoost: typeof summary.qualityBoost === "number" ? summary.qualityBoost : 0,
    choiceBoost: typeof summary.choiceBoost === "number" ? summary.choiceBoost : 0,
    stabilityBoost: typeof summary.stabilityBoost === "number" ? summary.stabilityBoost : 0,
    masteryBoost: typeof summary.masteryBoost === "number" ? summary.masteryBoost : 0
  };
}

function mergeRigs(fresh: RigState, raw: Partial<RigState>): RigState {
  return {
    inventoryIds: Array.isArray(raw.inventoryIds)
      ? raw.inventoryIds
      : fresh.inventoryIds,
    equipped: { ...fresh.equipped, ...(raw.equipped ?? {}) },
    frames: {
      A: { ...fresh.frames.A, ...(raw.frames?.A ?? {}) },
      B: { ...fresh.frames.B, ...(raw.frames?.B ?? {}) }
    },
    activeFrame: raw.activeFrame ?? fresh.activeFrame
  };
}

function isValidPanel(panel: unknown): panel is GameState["activePanel"] {
  return (
    panel === "works" ||
    panel === "routes" ||
    panel === "workbench" ||
    panel === "refinery" ||
    panel === "workshop" ||
    panel === "light" ||
    panel === "charge" ||
    panel === "loadout" ||
    panel === "ascend" ||
    panel === "stats"
  );
}
