import type { PumphouseState, WorksState, WorksSurfaceId, WorksSurfaceState } from "./types";

type RawPumphouseState = Partial<PumphouseState> & {
  totalSteamSpent?: unknown;
};

export const WORKS_SURFACE_IDS = [
  "gearwell_workshop",
  "glowhouse_lightwells",
  "solder_nook_presses",
  "lantern_gate_manifests",
  "project_board",
  "pumphouse"
] as const satisfies readonly WorksSurfaceId[];

export function createInitialWorksState(): WorksState {
  return {
    surfaces: createInitialWorksSurfaces(),
    pumphouse: {
      unlocked: false,
      pressureValveLevel: 0,
      lifetimeSteamSpent: 0,
      lastPressureSource: null
    }
  };
}

export function cloneWorksState(works: Partial<WorksState> | undefined): WorksState {
  return normalizeWorksState(works);
}

export function normalizeWorksState(
  rawWorks: Partial<WorksState> | undefined
): WorksState {
  const fresh = createInitialWorksState();
  const surfaces = { ...fresh.surfaces };
  for (const surfaceId of WORKS_SURFACE_IDS) {
    surfaces[surfaceId] = normalizeSurface(
      rawWorks?.surfaces?.[surfaceId],
      fresh.surfaces[surfaceId]
    );
  }

  return {
    surfaces,
    pumphouse: {
      unlocked: Boolean(rawWorks?.pumphouse?.unlocked),
      pressureValveLevel: normalizeNonNegativeInteger(
        rawWorks?.pumphouse?.pressureValveLevel,
        fresh.pumphouse.pressureValveLevel
      ),
      lifetimeSteamSpent: normalizeNonNegativeNumber(
        getRawPumphouse(rawWorks)?.lifetimeSteamSpent ??
          getRawPumphouse(rawWorks)?.totalSteamSpent,
        fresh.pumphouse.lifetimeSteamSpent
      ),
      lastPressureSource:
        typeof rawWorks?.pumphouse?.lastPressureSource === "string"
          ? rawWorks.pumphouse.lastPressureSource
          : null
    }
  };
}

function getRawPumphouse(
  rawWorks: Partial<WorksState> | undefined
): RawPumphouseState | undefined {
  return rawWorks?.pumphouse as RawPumphouseState | undefined;
}

function createInitialWorksSurfaces(): Record<WorksSurfaceId, WorksSurfaceState> {
  return {
    gearwell_workshop: { unlocked: true },
    glowhouse_lightwells: { unlocked: true },
    solder_nook_presses: { unlocked: true },
    lantern_gate_manifests: { unlocked: true },
    project_board: { unlocked: true },
    pumphouse: { unlocked: false }
  };
}

function normalizeSurface(
  rawSurface: Partial<WorksSurfaceState> | undefined,
  fresh: WorksSurfaceState
): WorksSurfaceState {
  const flags: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(rawSurface?.flags ?? {})) {
    flags[key] = Boolean(value);
  }

  return {
    unlocked: rawSurface?.unlocked ?? fresh.unlocked,
    ...(typeof rawSurface?.level === "number" && Number.isFinite(rawSurface.level)
      ? { level: Math.max(0, Math.floor(rawSurface.level)) }
      : {}),
    ...(Object.keys(flags).length > 0 ? { flags } : {})
  };
}

function normalizeNonNegativeInteger(
  value: unknown,
  fallback: number
): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : fallback;
}

function normalizeNonNegativeNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, value)
    : fallback;
}
