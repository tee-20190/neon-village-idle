// Save/load to localStorage with versioned migrations.

import { CURRENT_SCHEMA, initialState } from "./engine";
import { mergeRouteCalibration, mergeWorkbenchState } from "./workbench";
import type {
  GameState,
  RigState,
  RouteCalibrationSummary,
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
    refinery: migrateRefinery(data.refinery, fresh.refinery),
    projects: migrateProjects(data.projects, fresh.projects),
    completedRoutes: {
      ...fresh.completedRoutes,
      ...((data.completedRoutes as GameState["completedRoutes"]) ?? {})
    },
    activeRoute,
    lastRouteReturn: migrateLastRouteReturn(data.lastRouteReturn),
    workbench: mergeWorkbenchState(data.workbench as Partial<GameState["workbench"]>),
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
    automation: {
      ...fresh.automation,
      ...((data.automation as Partial<GameState["automation"]>) ?? {})
    },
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
    settings: {
      ...fresh.settings,
      ...((data.settings as Partial<GameState["settings"]>) ?? {})
    },
    cycle: typeof data.cycle === "number" ? data.cycle : 1
  };

  if (!isValidPanel(migrated.activePanel)) {
    migrated.activePanel = "works";
  }

  return migrated;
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
      durationMs: route.durationMs,
      msRemaining: route.msRemaining,
      calibration: mergeRouteCalibration(route.calibration, route.routeId)
    };
  }
  return null;
}

function migrateLastRouteReturn(raw: unknown): GameState["lastRouteReturn"] {
  if (!raw || typeof raw !== "object") return null;
  const summary = raw as Partial<RouteReturnSummary>;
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
    firstClear: Boolean(summary.firstClear),
    foundEquipmentLabel: summary.foundEquipmentLabel ?? null,
    foundRigLabel: summary.foundRigLabel ?? null,
    calibration: migrateRouteCalibrationSummary(summary.calibration)
  };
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
