import {
  ACHIEVEMENT_ORDER,
  MEMORY_PRIMER_ORDER,
  RAINLINE_CONDITION_ORDER,
  PROJECT_ORDER,
  ROUTES,
  SIGNAL_ARCHIVE_ORDER,
  WATERSHED_CONFIG,
  WATERSHED_ORDER
} from "./balance";
import { clampResourceBag } from "./finiteCap";
import { SAVE_VERSION } from "./saveVersion";
import {
  getSignalCrewCooldownMs,
  SIGNAL_CREW_MAX_BONUS_FRACTION,
  SIGNAL_CREW_MAX_CHECKS
} from "./expeditions";
import {
  COMPANION_CODEX_TIERS,
  getCompanionDefinition
} from "../content/companionDefinitions";
import { getDropDefinition } from "../content/dropDefinitions";
import {
  isWorldEvidenceId,
  isWorldPostcardId
} from "../content/worldEvidence";
import { isSisterSceneId } from "../content/sisterRecognition";
import type { HubZoneId } from "../village/hubZones";
import {
  applyOfflineProgress,
  createInitialAchievementState,
  createEmptyRouteCompletions,
  createInitialAutomationState,
  createInitialBuildingStates,
  createInitialChargePlanState,
  createInitialCompanionsState,
  createInitialDropsState,
  createInitialExpeditionSignalState,
  createInitialGearwellEquipmentState,
  createInitialMemoryPrimerState,
  createInitialOnboardingState,
  createInitialSignalArchiveState,
  createInitialWatershedState,
  createInitialWorldState,
  createInitialGameState
} from "./core";
import { normalizeGearwellEquipmentState } from "./gearwellEquipment";
import { createInitialWorksState, normalizeWorksState } from "./works";
import {
  createWorldEvidenceStateFromProgress,
  mergeWorldEvidenceProgress
} from "./worldEvidence";
import type {
  AchievementId,
  AchievementState,
  BuildingId,
  BuildingState,
  CompanionCodexTierId,
  CompanionDefId,
  CompanionHabitatId,
  CompanionInstance,
  CompanionUiState,
  CompanionsState,
  ChargePlanState,
  DropDefId,
  DropInstance,
  DropsState,
  DropSlot,
  ExpeditionSignalState,
  ExpeditionState,
  GearwellEquipmentState,
  GameState,
  MemoryPrimerState,
  AutomationState,
  RainlineConditionId,
  RouteMemoryUpgradeId,
  RouteId,
  SignalArchiveRecordId,
  SignalArchiveState,
  SisterSceneId,
  UpgradeId,
  VillageId,
  VillageProjectId,
  VillageProjectState,
  WorksState,
  WorldEvidenceId,
  WorldEvidenceState,
  WorldPostcardId,
  WorldState,
  WatershedSealId,
  WatershedState
} from "./types";

interface SavePayload {
  version: number;
  lastSavedAt: number;
  savedAt?: number;
  state: GameState;
}

type LegacyProjectRecord = Partial<
  Record<string, { completed?: boolean; completedAtMs?: number | null }>
>;

type RawResources = Partial<GameState["resources"]> & { data?: number };

type RawGameState = Omit<
  Partial<GameState>,
  "prestige" | "resources" | "villageProjects" | "world"
> & {
  projects?: LegacyProjectRecord;
  resources?: RawResources;
  visitedBuildings?: string[];
  prestige?: Omit<Partial<GameState["prestige"]>, "watershed"> & {
    watershed?: RawWatershedState;
  };
  villageProjects?: Partial<VillageProjectState>;
  world?: RawWorldState;
};

type RawWorldState = Partial<Omit<WorldState, "currentVillageId" | "firstRouteId">> & {
  currentVillageId?: string | null;
  firstRouteId?: string | null;
};

type RawWatershedState = Partial<WatershedState> & {
  availableMarks?: number;
  spentMarks?: number;
  totalMarksEarned?: number;
  resets?: number;
};

type SaveMigration = {
  version: number;
  migrate: (state: RawGameState) => RawGameState;
};

const MEMORY_PRIMER_SAVE_VERSION = 10;
const SIGNAL_ARCHIVE_SAVE_VERSION = 11;
const AUTOMATION_SAVE_VERSION = 12;
const WATERSHED_SAVE_VERSION = 13;
const WATERSHED_SEALS_SAVE_VERSION = 14;
const WATERSHED_CEREMONY_SAVE_VERSION = 15;
const ONBOARDING_ACTION_SAVE_VERSION = 17;
const WORLD_ASCENSION_SAVE_VERSION = 18;
const ACHIEVEMENTS_SAVE_VERSION = 19;
const DROPS_SAVE_VERSION = 20;
const COMPANIONS_SAVE_VERSION = 21;
const WORLD_EVIDENCE_SAVE_VERSION = 22;
const GEARWELL_EQUIPMENT_SAVE_VERSION = 24;
const PUMPHOUSE_STEAM_SAVE_VERSION = 25;
const LIGHT_SOFT_CAP_SAVE_VERSION = 26;
const CHARGE_SAVE_VERSION = 27;

const SAVE_MIGRATIONS: SaveMigration[] = [
  {
    version: MEMORY_PRIMER_SAVE_VERSION,
    migrate: migrateMemoryPrimerState
  },
  {
    version: SIGNAL_ARCHIVE_SAVE_VERSION,
    migrate: migrateSignalArchiveState
  },
  {
    version: AUTOMATION_SAVE_VERSION,
    migrate: migrateAutomationState
  },
  {
    version: WATERSHED_SAVE_VERSION,
    migrate: migrateWatershedState
  },
  {
    version: WATERSHED_SEALS_SAVE_VERSION,
    migrate: migrateWatershedState
  },
  {
    version: WATERSHED_CEREMONY_SAVE_VERSION,
    migrate: migrateWatershedState
  },
  {
    version: ONBOARDING_ACTION_SAVE_VERSION,
    migrate: migrateOnboardingActionState
  },
  {
    version: WORLD_ASCENSION_SAVE_VERSION,
    migrate: migrateWorldState
  },
  {
    version: ACHIEVEMENTS_SAVE_VERSION,
    migrate: migrateAchievementState
  },
  {
    version: DROPS_SAVE_VERSION,
    migrate: migrateDropsState
  },
  {
    version: COMPANIONS_SAVE_VERSION,
    migrate: migrateCompanionsState
  },
  {
    version: WORLD_EVIDENCE_SAVE_VERSION,
    migrate: migrateWorldEvidenceState
  },
  {
    version: GEARWELL_EQUIPMENT_SAVE_VERSION,
    migrate: migrateGearwellEquipmentState
  },
  {
    version: PUMPHOUSE_STEAM_SAVE_VERSION,
    migrate: migratePumphouseSteamState
  },
  {
    version: LIGHT_SOFT_CAP_SAVE_VERSION,
    migrate: migrateLightSoftCapState
  },
  {
    version: CHARGE_SAVE_VERSION,
    migrate: migrateChargeState
  }
];

export function serializeGame(state: GameState, now = Date.now()): string {
  const payload: SavePayload = {
    version: SAVE_VERSION,
    lastSavedAt: now,
    state
  };
  return JSON.stringify(payload);
}

export function deserializeGame(raw: string, now = Date.now()): GameState {
  const parsed = JSON.parse(raw) as unknown;
  if (!isRecord(parsed)) {
    return createInitialGameState(now);
  }

  const payload = parsed as Partial<SavePayload>;
  if (!isRecord(payload.state)) {
    return createInitialGameState(now);
  }

  const saveVersion = getSaveVersion(payload);
  const lastSavedAt = payload.lastSavedAt ?? payload.savedAt ?? now;
  const elapsedMs = Math.max(0, now - lastSavedAt);
  const loaded = applyOfflineProgress(
    normalizeGameStateForVersion(payload.state, saveVersion, now),
    elapsedMs
  );
  return appendSaveVersionWarning(loaded, saveVersion);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getSaveVersion(payload: Partial<SavePayload>): number | null {
  const payloadVersion =
    typeof payload.version === "number" ? payload.version : null;
  const stateVersion =
    typeof payload.state?.version === "number" ? payload.state.version : null;
  return payloadVersion ?? stateVersion;
}

function appendSaveVersionWarning(
  state: GameState,
  saveVersion: number | null
): GameState {
  const warning = getSaveVersionWarning(saveVersion);
  if (!warning) return state;

  return {
    ...state,
    notifications: [...state.notifications.slice(0, 7), warning]
  };
}

function getSaveVersionWarning(saveVersion: number | null): string | null {
  if (saveVersion === null) {
    return "Save had no version marker, so it was loaded through the current migration defaults.";
  }
  if (saveVersion < SAVE_VERSION) {
    return `Save v${saveVersion} was migrated to v${SAVE_VERSION}.`;
  }
  if (saveVersion > SAVE_VERSION) {
    return `Save v${saveVersion} is newer than this build; loaded best-effort as v${SAVE_VERSION}.`;
  }
  return null;
}

function normalizeGameStateForVersion(
  rawState: RawGameState,
  saveVersion: number | null,
  now: number
): GameState {
  if (saveVersion !== null && saveVersion < 0) {
    return createInitialGameState(now);
  }

  const migratedState = SAVE_MIGRATIONS.reduce((state, migration) => {
    const currentVersion = saveVersion ?? 0;
    return currentVersion < migration.version ? migration.migrate(state) : state;
  }, rawState);

  return normalizeGameState(migratedState, now);
}

function migrateMemoryPrimerState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    prestige: {
      ...rawState.prestige,
      memoryPrimer:
        rawState.prestige?.memoryPrimer ?? createInitialMemoryPrimerState()
    }
  };
}

function migrateSignalArchiveState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    prestige: {
      ...rawState.prestige,
      signalArchive:
        rawState.prestige?.signalArchive ?? createInitialSignalArchiveState()
    }
  };
}

function migrateAutomationState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    automation: rawState.automation ?? createInitialAutomationState()
  };
}

function migrateWatershedState(rawState: RawGameState): RawGameState {
  return rawState;
}

function migrateOnboardingActionState(rawState: RawGameState): RawGameState {
  const firstActionAt = createInitialOnboardingState().firstActionAt;
  const totalElapsedMs =
    typeof rawState.totalElapsedMs === "number" ? rawState.totalElapsedMs : 0;
  const buildings = (rawState.buildings ?? {}) as Partial<
    Record<BuildingId, Partial<BuildingState>>
  >;

  for (const buildingId of [
    "greenhouse",
    "workshop",
    "expedition_gate",
    "project_board"
  ] as const) {
    const visited =
      buildings[buildingId]?.visited ??
      rawState.visitedBuildings?.includes(buildingId);
    if (visited) firstActionAt[buildingId] = totalElapsedMs;
  }

  return {
    ...rawState,
    onboarding: {
      ...rawState.onboarding,
      firstActionAt: {
        ...firstActionAt,
        ...rawState.onboarding?.firstActionAt
      },
      viewedPanelIds: rawState.onboarding?.viewedPanelIds ?? [],
      dismissedPanelBadgeCounts:
        rawState.onboarding?.dismissedPanelBadgeCounts ??
        createInitialOnboardingState().dismissedPanelBadgeCounts
    }
  };
}

function migrateWorldState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    world: rawState.world ?? createInitialWorldState()
  };
}

function migrateAchievementState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    achievements: rawState.achievements ?? createInitialAchievementState()
  };
}

function migrateDropsState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    drops: rawState.drops ?? createInitialDropsState()
  };
}

function migrateCompanionsState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    companions: rawState.companions ?? createInitialCompanionsState()
  };
}

function migrateWorldEvidenceState(rawState: RawGameState): RawGameState {
  const routeCompletions = normalizeRouteCompletions(
    rawState.prestige?.lifetimeRouteCompletions
  );
  const watershed = rawState.prestige?.watershed;
  const firstWatershedComplete =
    (typeof watershed?.lifetimeMarks === "number" && watershed.lifetimeMarks > 0) ||
    (typeof watershed?.generation === "number" && watershed.generation > 0);

  return {
    ...rawState,
    worldEvidence:
      rawState.worldEvidence ??
      createWorldEvidenceStateFromProgress(routeCompletions, firstWatershedComplete),
    sisterScenesSeen: rawState.sisterScenesSeen ?? []
  };
}

function migrateGearwellEquipmentState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    gearwellEquipment:
      rawState.gearwellEquipment ?? createInitialGearwellEquipmentState()
  };
}

function migratePumphouseSteamState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    resources: {
      ...rawState.resources,
      steam: rawState.resources?.steam ?? 0
    },
    works: rawState.works ?? createInitialWorksState()
  };
}

function migrateLightSoftCapState(rawState: RawGameState): RawGameState {
  return rawState;
}

function migrateChargeState(rawState: RawGameState): RawGameState {
  return {
    ...rawState,
    resources: {
      ...rawState.resources,
      charge: rawState.resources?.charge ?? 0
    },
    chargePlan: rawState.chargePlan ?? createInitialChargePlanState()
  };
}

function normalizeGameState(rawState: RawGameState, now: number): GameState {
  const fresh = createInitialGameState(now);
  const legacyResources = rawState.resources as
    | Partial<GameState["resources"]> & { data?: number }
    | undefined;
  const legacyState = rawState as Partial<GameState> & {
    visitedBuildings?: string[];
    buildings?: Partial<Record<string, Partial<BuildingState>>>;
    projects?: LegacyProjectRecord;
  };
  const {
    visitedBuildings: _legacyVisitedBuildings,
    buildings: _legacyBuildings,
    projects: _legacyProjects,
    ...rawStateWithoutLegacyBuildingShape
  } = legacyState;

  const totalElapsedMs = rawState.totalElapsedMs ?? fresh.totalElapsedMs;
  const prestige = normalizePrestige(
    rawState.prestige,
    legacyResources?.blueprints,
    fresh.prestige
  );

  return {
    ...fresh,
    ...rawStateWithoutLegacyBuildingShape,
    version: SAVE_VERSION,
    totalElapsedMs,
    currentZoneId: normalizeCurrentZoneId(rawState.currentZoneId, prestige),
    resources: normalizeResources(legacyResources, fresh.resources),
    upgrades: normalizeUpgrades(rawState.upgrades, fresh.upgrades),
    buildings: normalizeBuildingStates(legacyState),
    onboarding: normalizeOnboardingState(rawState.onboarding),
    world: normalizeWorldState(rawState.world, fresh.world),
    discoveries: normalizeDiscoveries(rawState.discoveries, fresh.discoveries),
    villageProjects: normalizeVillageProjects(
      rawState.villageProjects,
      rawState.projects
    ),
    expedition: normalizeExpedition(rawState.expedition, totalElapsedMs, fresh),
    drops: normalizeDropsState(rawState.drops, fresh.drops),
    companions: normalizeCompanionsState(rawState.companions, fresh.companions),
    gearwellEquipment: normalizeGearwellEquipment(
      rawState.gearwellEquipment,
      fresh.gearwellEquipment
    ),
    chargePlan: normalizeChargePlan(rawState.chargePlan),
    works: normalizeWorks(rawState.works, fresh.works),
    worldEvidence: normalizeWorldEvidenceState(
      rawState.worldEvidence,
      fresh.worldEvidence,
      prestige
    ),
    sisterScenesSeen: normalizeSisterScenesSeen(rawState.sisterScenesSeen),
    automation: normalizeAutomation(rawState.automation),
    achievements: normalizeAchievements(rawState.achievements),
    prestige,
    notifications: (rawState.notifications ?? fresh.notifications).map(
      normalizeNotification
    ),
    offlineReport: null
  };
}

function normalizeGearwellEquipment(
  rawGearwellEquipment: Partial<GearwellEquipmentState> | undefined,
  fresh: GearwellEquipmentState
): GearwellEquipmentState {
  return normalizeGearwellEquipmentState(rawGearwellEquipment ?? fresh);
}

function normalizeWorks(
  rawWorks: Partial<WorksState> | undefined,
  fresh: WorksState
): WorksState {
  return normalizeWorksState(rawWorks ?? fresh);
}

function normalizeCurrentZoneId(
  rawZoneId: unknown,
  prestige: GameState["prestige"]
): HubZoneId {
  const zoneId = normalizeHubZoneId(rawZoneId);
  const firstWatershedComplete =
    prestige.watershed.lifetimeMarks > 0 || prestige.watershed.generation > 0;
  if (zoneId === "rainline-dock" && !firstWatershedComplete) {
    return "commons-plaza";
  }
  return zoneId;
}

function normalizeHubZoneId(value: unknown): HubZoneId {
  switch (value) {
    case "commons-plaza":
    case "solder-nook-interior":
    case "glowhouse-interior":
    case "project-board-archive":
    case "lantern-gate-plaza":
    case "rainline-dock":
      return value;
    default:
      return "commons-plaza";
  }
}

function normalizeWorldState(
  rawWorld: RawWorldState | undefined,
  fresh: WorldState
): WorldState {
  const worldTier =
    typeof rawWorld?.worldTier === "number" &&
    Number.isFinite(rawWorld.worldTier) &&
    rawWorld.worldTier >= 0 &&
    rawWorld.worldTier <= 3
      ? Math.floor(rawWorld.worldTier)
      : fresh.worldTier;

  return {
    worldTier,
    currentVillageId:
      normalizeVillageId(rawWorld?.currentVillageId) ?? fresh.currentVillageId,
    firstRouteId: normalizeRouteId(rawWorld?.firstRouteId) ?? null
  };
}

function normalizeOnboardingState(
  rawOnboarding: Partial<GameState["onboarding"]> | undefined
): GameState["onboarding"] {
  const fresh = createInitialOnboardingState();
  const viewedPanelIds = new Set<BuildingId>();
  for (const panelId of rawOnboarding?.viewedPanelIds ?? []) {
    if (panelId in fresh.firstActionAt) viewedPanelIds.add(panelId);
  }

  return {
    firstActionAt: {
      greenhouse: normalizeActionAt(rawOnboarding?.firstActionAt?.greenhouse),
      workshop: normalizeActionAt(rawOnboarding?.firstActionAt?.workshop),
      expedition_gate: normalizeActionAt(
        rawOnboarding?.firstActionAt?.expedition_gate
      ),
      project_board: normalizeActionAt(
        rawOnboarding?.firstActionAt?.project_board
      )
    },
    viewedPanelIds: Object.keys(fresh.firstActionAt).filter((panelId) =>
      viewedPanelIds.has(panelId as BuildingId)
    ) as BuildingId[],
    dismissedPanelBadgeCounts: {
      greenhouse: normalizeBadgeCount(
        rawOnboarding?.dismissedPanelBadgeCounts?.greenhouse
      ),
      workshop: normalizeBadgeCount(
        rawOnboarding?.dismissedPanelBadgeCounts?.workshop
      ),
      expedition_gate: normalizeBadgeCount(
        rawOnboarding?.dismissedPanelBadgeCounts?.expedition_gate
      ),
      project_board: normalizeBadgeCount(
        rawOnboarding?.dismissedPanelBadgeCounts?.project_board
      )
    }
  };
}

function normalizeActionAt(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : null;
}

function normalizeBadgeCount(value: number | undefined): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : 0;
}

function normalizeResources(
  legacyResources: RawResources | undefined,
  fresh: GameState["resources"]
): GameState["resources"] {
  return clampResourceBag({
    biomass: normalizeResourceValue(
      legacyResources?.biomass,
      fresh.biomass
    ),
    parts: normalizeResourceValue(legacyResources?.parts, fresh.parts),
    supplies: normalizeResourceValue(
      legacyResources?.supplies,
      fresh.supplies
    ),
    scrap: normalizeResourceValue(legacyResources?.scrap, 0),
    routeData: normalizeResourceValue(
      legacyResources?.routeData ?? legacyResources?.data,
      fresh.routeData
    ),
    blueprints: normalizeResourceValue(legacyResources?.blueprints, 0),
    routeMemory: normalizeResourceValue(
      legacyResources?.routeMemory,
      fresh.routeMemory
    ),
    steam: normalizeResourceValue(legacyResources?.steam, fresh.steam),
    charge: normalizeResourceValue(legacyResources?.charge, fresh.charge)
  });
}

function normalizeChargePlan(
  rawChargePlan: Partial<ChargePlanState> | undefined
): ChargePlanState {
  const fresh = createInitialChargePlanState();
  return {
    spendMode:
      rawChargePlan?.spendMode === "route_memory_catalyst"
        ? rawChargePlan.spendMode
        : fresh.spendMode
  };
}

function normalizeResourceValue(value: unknown, fallback: number): number {
  if (value === null || value === undefined) return fallback;
  return typeof value === "number" ? value : 0;
}

function normalizeAutomation(
  rawAutomation: Partial<AutomationState> | undefined
): AutomationState {
  const fresh = createInitialAutomationState();
  const supplyTarget = rawAutomation?.supplyTarget;

  return {
    autoPressParts: Boolean(rawAutomation?.autoPressParts),
    autoPackSupplies: Boolean(rawAutomation?.autoPackSupplies),
    supplyTarget:
      typeof supplyTarget === "number" && Number.isFinite(supplyTarget)
        ? Math.max(0, Math.min(30, Math.floor(supplyTarget)))
        : fresh.supplyTarget,
    autoRepeatRouteId: normalizeRouteId(rawAutomation?.autoRepeatRouteId) ?? null,
    routinesOnboardingDismissed: Boolean(
      rawAutomation?.routinesOnboardingDismissed
    )
  };
}

function normalizeAchievements(
  rawAchievements: Partial<AchievementState> | undefined
): AchievementState {
  const unlockedIds = new Set<AchievementId>();
  for (const achievementId of rawAchievements?.unlockedIds ?? []) {
    const normalized = normalizeAchievementId(achievementId);
    if (normalized) unlockedIds.add(normalized);
  }

  return {
    unlockedIds: ACHIEVEMENT_ORDER.filter((achievementId) =>
      unlockedIds.has(achievementId)
    )
  };
}

function normalizeWorldEvidenceState(
  rawWorldEvidence: Partial<WorldEvidenceState> | undefined,
  fresh: WorldEvidenceState,
  prestige: GameState["prestige"]
): WorldEvidenceState {
  const discoveredEvidenceIds = normalizeWorldEvidenceIds(
    rawWorldEvidence?.discoveredEvidenceIds ?? fresh.discoveredEvidenceIds
  );
  const discoveredPostcardIds = normalizeWorldPostcardIds(
    rawWorldEvidence?.discoveredPostcardIds ?? fresh.discoveredPostcardIds
  );
  const firstWatershedComplete =
    prestige.watershed.lifetimeMarks > 0 || prestige.watershed.generation > 0;
  const merged = mergeWorldEvidenceProgress(
    {
      discoveredEvidenceIds,
      discoveredPostcardIds,
      acknowledgedEvidenceIds: [],
      acknowledgedPostcardIds: [],
      featuredPostcardId: null,
      lastRevealPostcardId: null
    },
    prestige.lifetimeRouteCompletions,
    firstWatershedComplete
  );
  const acknowledgedEvidenceIds = normalizeWorldEvidenceIds(
    rawWorldEvidence?.acknowledgedEvidenceIds ?? fresh.acknowledgedEvidenceIds
  ).filter((evidenceId) => merged.discoveredEvidenceIds.includes(evidenceId));
  const acknowledgedPostcardIds = normalizeWorldPostcardIds(
    rawWorldEvidence?.acknowledgedPostcardIds ?? fresh.acknowledgedPostcardIds
  ).filter((postcardId) => merged.discoveredPostcardIds.includes(postcardId));
  const featuredPostcardId = normalizeSavedWorldPostcardId(
    rawWorldEvidence?.featuredPostcardId,
    merged.discoveredPostcardIds
  );
  const lastRevealPostcardId = normalizeSavedWorldPostcardId(
    rawWorldEvidence?.lastRevealPostcardId,
    merged.discoveredPostcardIds
  );

  return {
    ...merged,
    acknowledgedEvidenceIds,
    acknowledgedPostcardIds,
    featuredPostcardId,
    lastRevealPostcardId
  };
}

function normalizeWorldEvidenceIds(value: unknown): WorldEvidenceId[] {
  return uniqueValidIds(value, isWorldEvidenceId);
}

function normalizeWorldPostcardIds(value: unknown): WorldPostcardId[] {
  return uniqueValidIds(value, isWorldPostcardId);
}

function normalizeSisterScenesSeen(value: unknown): SisterSceneId[] {
  return uniqueValidIds(value, isSisterSceneId);
}

function normalizeSavedWorldPostcardId(
  value: unknown,
  discoveredPostcardIds: readonly WorldPostcardId[]
): WorldPostcardId | null {
  if (!isWorldPostcardId(value)) return null;
  return discoveredPostcardIds.includes(value) ? value : null;
}

function uniqueValidIds<T extends string>(
  value: unknown,
  predicate: (candidate: unknown) => candidate is T
): T[] {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter(predicate)));
}

const DROP_SLOTS: DropSlot[] = ["lens", "kit", "charm"];

const LEGACY_DROP_DEF_ID_MAP: Record<string, DropDefId> = {
  silt_glass_lens: "drop.silt_glass",
  canal_memory_lens: "drop.silt_glass",
  canal_spool_kit: "drop.canal_spool",
  drain_hook_kit: "drop.drain_hook",
  pebble_knot_charm: "drop.pebble_knot",
  lantern_receipt_charm: "drop.lantern_bead"
};

function normalizeDropsState(
  rawDrops: Partial<DropsState> | undefined,
  fresh: DropsState
): DropsState {
  const inventory: DropInstance[] = [];
  for (const rawDrop of Array.isArray(rawDrops?.inventory)
    ? rawDrops.inventory
    : []) {
    const normalized = normalizeDropInstance(rawDrop);
    if (normalized) inventory.push(normalized);
  }

  const inventoryIds = new Set(inventory.map((drop) => drop.instanceId));
  const locker = normalizeDropLockerState(
    rawDrops?.locker,
    fresh.locker,
    inventoryIds
  );
  const equipped = Object.fromEntries(
    DROP_SLOTS.map((slot) => {
      const rawInstanceId = rawDrops?.equipped?.[slot];
      const instanceId =
        typeof rawInstanceId === "number" &&
        Number.isFinite(rawInstanceId) &&
        inventoryIds.has(Math.floor(rawInstanceId))
          ? Math.floor(rawInstanceId)
          : null;
      return [slot, instanceId];
    })
  ) as DropsState["equipped"];
  const nextGuaranteedRareAt = nonNegativeInteger(
    rawDrops?.pity?.nextGuaranteedRareAt,
    fresh.pity.nextGuaranteedRareAt
  );
  const maxPityCount = nextGuaranteedRareAt + 5;
  const routeReturnsSinceRare = Math.min(
    maxPityCount,
    nonNegativeInteger(
      rawDrops?.pity?.routeReturnsSinceRare,
      fresh.pity.routeReturnsSinceRare
    )
  );
  const discoveredDefs = Array.from(
    new Set(
      (Array.isArray(rawDrops?.discoveredDefs)
        ? rawDrops.discoveredDefs
        : []
      )
        .map(normalizeDropDefId)
        .filter((defId): defId is DropDefId => Boolean(defId))
    )
  );
  const nextInstanceId = Math.max(
    fresh.nextInstanceId,
    nonNegativeInteger(rawDrops?.nextInstanceId, fresh.nextInstanceId),
    ...inventory.map((drop) => drop.instanceId + 1)
  );

  return {
    inventory,
    equipped,
    pity: {
      routeReturnsSinceRare,
      nextGuaranteedRareAt,
      unlockGuaranteeFired: Boolean(rawDrops?.pity?.unlockGuaranteeFired)
    },
    discoveredDefs,
    unlocked: Boolean(rawDrops?.unlocked),
    nextInstanceId,
    locker
  };
}

function normalizeDropLockerState(
  rawLocker: Partial<DropsState["locker"]> | undefined,
  fresh: DropsState["locker"],
  inventoryIds: Set<number>
): DropsState["locker"] {
  const selectedInstanceId = normalizeInventoryInstanceId(
    rawLocker?.selectedInstanceId,
    inventoryIds
  );
  const lastRevealInstanceId = normalizeInventoryInstanceId(
    rawLocker?.lastRevealInstanceId,
    inventoryIds
  );
  const acknowledgedInstanceIds = Array.from(
    new Set(
      (Array.isArray(rawLocker?.acknowledgedInstanceIds)
        ? rawLocker.acknowledgedInstanceIds
        : fresh.acknowledgedInstanceIds
      )
        .map((instanceId) => normalizeInventoryInstanceId(instanceId, inventoryIds))
        .filter((instanceId): instanceId is number => instanceId !== null)
    )
  );

  return {
    selectedInstanceId,
    acknowledgedInstanceIds,
    lastRevealInstanceId
  };
}

function normalizeInventoryInstanceId(
  instanceId: unknown,
  inventoryIds: Set<number>
): number | null {
  if (typeof instanceId !== "number" || !Number.isFinite(instanceId)) {
    return null;
  }
  const normalized = Math.floor(instanceId);
  return inventoryIds.has(normalized) ? normalized : null;
}

function normalizeDropInstance(rawDrop: Partial<DropInstance>): DropInstance | null {
  const rawDefId = typeof rawDrop.defId === "string" ? rawDrop.defId : null;
  const defId = normalizeDropDefId(rawDefId);
  if (!defId) {
    console.warn(
      `Dropped unknown expedition drop definition from save: ${rawDefId ?? "missing"}`
    );
    return null;
  }

  return {
    instanceId: Math.max(1, nonNegativeInteger(rawDrop.instanceId, 1)),
    defId,
    rolledRarity: normalizeDropRarity(rawDrop.rolledRarity),
    rolledModifierValue: Math.min(
      8,
      Math.max(
        0,
        typeof rawDrop.rolledModifierValue === "number" &&
          Number.isFinite(rawDrop.rolledModifierValue)
          ? rawDrop.rolledModifierValue
          : 0
      )
    ),
    refinementLevel: nonNegativeInteger(rawDrop.refinementLevel, 0),
    acquiredAt: nonNegativeInteger(rawDrop.acquiredAt, 0),
    acquiredRoute: normalizeRouteId(rawDrop.acquiredRoute) ?? null
  };
}

function normalizeDropDefId(defId: string | null | undefined): DropDefId | null {
  if (!defId) return null;
  const canonicalDefId = LEGACY_DROP_DEF_ID_MAP[defId] ?? defId;
  return getDropDefinition(canonicalDefId) ? canonicalDefId : null;
}

function normalizeDropRarity(rarity: string | undefined): DropInstance["rolledRarity"] {
  switch (rarity) {
    case "common":
    case "uncommon":
    case "rare":
    case "epic":
    case "legendary":
      return rarity;
    default:
      return "common";
  }
}

const COMPANION_DISPLAY_SLOT_COUNT = 3;
const MAX_COMPANION_BOND_SAVE_WINDOW = 120;
const COMPANION_CODEX_TIER_IDS = COMPANION_CODEX_TIERS.map((tier) => tier.id);

function normalizeCompanionsState(
  rawCompanions: Partial<CompanionsState> | undefined,
  fresh: CompanionsState
): CompanionsState {
  const inventory: CompanionInstance[] = [];
  for (const rawCompanion of Array.isArray(rawCompanions?.inventory)
    ? rawCompanions.inventory
    : []) {
    const normalized = normalizeCompanionInstance(rawCompanion);
    if (normalized) inventory.push(normalized);
  }

  const inventoryIds = new Set(
    inventory.map((companion) => companion.instanceId)
  );
  const discoveredDefs = Array.from(
    new Set(
      [
        ...(Array.isArray(rawCompanions?.discoveredDefs)
          ? rawCompanions.discoveredDefs
          : []),
        ...inventory.map((companion) => companion.defId)
      ]
        .map(normalizeCompanionDefId)
        .filter((defId): defId is CompanionDefId => Boolean(defId))
    )
  );
  const nextInstanceId = Math.max(
    fresh.nextInstanceId,
    nonNegativeInteger(rawCompanions?.nextInstanceId, fresh.nextInstanceId),
    ...inventory.map((companion) => companion.instanceId + 1)
  );
  const routeReturnsSinceDiscovery = Math.min(
    10,
    nonNegativeInteger(
      rawCompanions?.discovery?.routeReturnsSinceDiscovery,
      fresh.discovery.routeReturnsSinceDiscovery
    )
  );
  const claimedTierIds = Array.from(
    new Set(
      (Array.isArray(rawCompanions?.codex?.claimedTierIds)
        ? rawCompanions.codex.claimedTierIds
        : fresh.codex.claimedTierIds
      ).filter((tierId): tierId is CompanionCodexTierId =>
        COMPANION_CODEX_TIER_IDS.includes(tierId as CompanionCodexTierId)
      )
    )
  );
  const ui = normalizeCompanionUiState(
    rawCompanions?.ui,
    fresh.ui,
    inventoryIds
  );

  return {
    unlocked: Boolean(rawCompanions?.unlocked),
    inventory,
    discoveredDefs,
    displayed: normalizeDisplayedCompanionSlots(
      rawCompanions?.displayed,
      inventoryIds
    ),
    nextInstanceId,
    discovery: {
      routeReturnsSinceDiscovery,
      unlockGuaranteeFired: Boolean(
        rawCompanions?.discovery?.unlockGuaranteeFired
      )
    },
    bond: {
      windowStartedAtMs: nonNegativeInteger(
        rawCompanions?.bond?.windowStartedAtMs,
        fresh.bond.windowStartedAtMs
      ),
      progressThisWindow: Math.min(
        MAX_COMPANION_BOND_SAVE_WINDOW,
        normalizeFiniteNumber(
          rawCompanions?.bond?.progressThisWindow,
          fresh.bond.progressThisWindow
        )
      )
    },
    codex: {
      claimedTierIds
    },
    ui
  };
}

function normalizeCompanionUiState(
  rawUi: Partial<CompanionUiState> | undefined,
  fresh: CompanionUiState,
  inventoryIds: Set<number>
): CompanionUiState {
  const selectedInstanceId = normalizeInventoryInstanceId(
    rawUi?.selectedInstanceId,
    inventoryIds
  );
  const lastRevealInstanceId = normalizeInventoryInstanceId(
    rawUi?.lastRevealInstanceId,
    inventoryIds
  );
  const acknowledgedInstanceIds = Array.from(
    new Set(
      (Array.isArray(rawUi?.acknowledgedInstanceIds)
        ? rawUi.acknowledgedInstanceIds
        : fresh.acknowledgedInstanceIds
      )
        .map((instanceId) => normalizeInventoryInstanceId(instanceId, inventoryIds))
        .filter((instanceId): instanceId is number => instanceId !== null)
    )
  );

  return {
    selectedInstanceId,
    acknowledgedInstanceIds,
    lastRevealInstanceId,
    selectedHabitat: normalizeCompanionHabitatFilter(
      rawUi?.selectedHabitat,
      fresh.selectedHabitat
    )
  };
}

function normalizeCompanionHabitatFilter(
  value: unknown,
  fallback: CompanionHabitatId | "all"
): CompanionHabitatId | "all" {
  return value === "glowhouse" || value === "plaza" || value === "all"
    ? value
    : fallback;
}

function normalizeDisplayedCompanionSlots(
  rawDisplayed: unknown,
  inventoryIds: Set<number>
): CompanionsState["displayed"] {
  const displayed = [null, null, null] as CompanionsState["displayed"];
  const seen = new Set<number>();
  const rawSlots = Array.isArray(rawDisplayed) ? rawDisplayed : [];
  for (let index = 0; index < COMPANION_DISPLAY_SLOT_COUNT; index += 1) {
    const rawInstanceId = rawSlots[index];
    const instanceId = normalizeInventoryInstanceId(rawInstanceId, inventoryIds);
    if (instanceId === null || seen.has(instanceId)) {
      displayed[index] = null;
    } else {
      displayed[index] = instanceId;
      seen.add(instanceId);
    }
  }
  return displayed;
}

function normalizeCompanionInstance(
  rawCompanion: Partial<CompanionInstance>
): CompanionInstance | null {
  const rawDefId =
    typeof rawCompanion.defId === "string" ? rawCompanion.defId : null;
  const defId = normalizeCompanionDefId(rawDefId);
  if (!defId) {
    console.warn(
      `Dropped unknown companion definition from save: ${rawDefId ?? "missing"}`
    );
    return null;
  }
  const bondXp = normalizeFiniteNumber(rawCompanion.bondXp, 0);

  return {
    instanceId: Math.max(1, nonNegativeInteger(rawCompanion.instanceId, 1)),
    defId,
    bondXp,
    bondLevel: nonNegativeInteger(rawCompanion.bondLevel, 0),
    discoveredAt: nonNegativeInteger(rawCompanion.discoveredAt, 0),
    discoveredFromRoute: normalizeRouteId(rawCompanion.discoveredFromRoute) ?? null,
    lastBondedAt:
      typeof rawCompanion.lastBondedAt === "number" &&
      Number.isFinite(rawCompanion.lastBondedAt)
        ? Math.max(0, Math.floor(rawCompanion.lastBondedAt))
        : null
  };
}

function normalizeCompanionDefId(
  defId: string | null | undefined
): CompanionDefId | null {
  return defId && getCompanionDefinition(defId) ? defId : null;
}

function normalizeFiniteNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, value)
    : fallback;
}

function normalizeUpgrades(
  rawUpgrades: Partial<Record<UpgradeId | LegacyUpgradeId, number>> | undefined,
  fresh: GameState["upgrades"]
): GameState["upgrades"] {
  return {
    better_grow_lights:
      rawUpgrades?.better_grow_lights ??
      rawUpgrades?.greenhouse_growth ??
      fresh.better_grow_lights,
    recycled_tooling:
      rawUpgrades?.recycled_tooling ??
      rawUpgrades?.workshop_recycler ??
      fresh.recycled_tooling,
    drone_packing:
      rawUpgrades?.drone_packing ??
      rawUpgrades?.drone_frames ??
      fresh.drone_packing,
    village_routing_terminal:
      rawUpgrades?.village_routing_terminal ?? fresh.village_routing_terminal
  };
}

function normalizeDiscoveries(
  rawDiscoveries: readonly string[] | undefined,
  fresh: GameState["discoveries"]
): RouteId[] {
  const normalized = (rawDiscoveries ?? fresh)
    .map(normalizeRouteId)
    .filter((routeId): routeId is RouteId => Boolean(routeId));

  return Array.from(new Set<RouteId>(["market_alley_ruins", ...normalized]));
}

function normalizePrestige(
  rawPrestige: RawGameState["prestige"] | undefined,
  legacyBlueprints = 0,
  fresh: GameState["prestige"]
): GameState["prestige"] {
  const runs = rawPrestige?.runs ?? fresh.runs;

  return {
    runs,
    currentRunBlueprints:
      rawPrestige?.currentRunBlueprints ?? legacyBlueprints ?? fresh.currentRunBlueprints,
    currentRunRouteCompletions: normalizeRouteCompletions(
      rawPrestige?.currentRunRouteCompletions
    ),
    lifetimeRouteCompletions: normalizeRouteCompletions(
      rawPrestige?.lifetimeRouteCompletions
    ),
    memoryPrimer: normalizeMemoryPrimer(rawPrestige?.memoryPrimer),
    watershed: normalizeWatershed(rawPrestige?.watershed, runs, fresh.watershed),
    signalArchive: normalizeSignalArchive(rawPrestige?.signalArchive)
  };
}

function normalizeRouteCompletions(
  rawCompletions: Partial<Record<RouteId, number>> | undefined
): Record<RouteId, number> {
  const completions = createEmptyRouteCompletions();
  for (const routeId of Object.keys(completions) as RouteId[]) {
    completions[routeId] = rawCompletions?.[routeId] ?? 0;
  }
  return completions;
}

function normalizeVillageProjects(
  rawVillageProjects: Partial<VillageProjectState> | undefined,
  legacyProjects: LegacyProjectRecord | undefined
): GameState["villageProjects"] {
  const completedProjectIds = new Set<VillageProjectId>();
  const rawCompletedProjectIds = Array.isArray(
    rawVillageProjects?.completedProjectIds
  )
    ? rawVillageProjects.completedProjectIds
    : [];

  for (const projectId of rawCompletedProjectIds) {
    const normalized = normalizeVillageProjectId(projectId);
    if (normalized) completedProjectIds.add(normalized);
  }

  for (const [projectId, projectState] of Object.entries(legacyProjects ?? {})) {
    if (!projectState?.completed) continue;
    const normalized = normalizeVillageProjectId(projectId);
    if (normalized) completedProjectIds.add(normalized);
  }

  return {
    completedProjectIds: PROJECT_ORDER.filter((projectId) =>
      completedProjectIds.has(projectId)
    )
  };
}

function normalizeMemoryPrimer(
  rawMemoryPrimer: Partial<MemoryPrimerState> | undefined
): MemoryPrimerState {
  const fresh = createInitialMemoryPrimerState();
  const purchasedUpgradeIds = new Set<RouteMemoryUpgradeId>();
  for (const upgradeId of rawMemoryPrimer?.purchasedUpgradeIds ?? []) {
    const normalized = normalizeRouteMemoryUpgradeId(upgradeId);
    if (normalized) purchasedUpgradeIds.add(normalized);
  }

  return {
    ...fresh,
    purchasedUpgradeIds: MEMORY_PRIMER_ORDER.filter((upgradeId) =>
      purchasedUpgradeIds.has(upgradeId)
    )
  };
}

function normalizeWatershed(
  rawWatershed: RawWatershedState | undefined,
  rawRuns: number,
  fresh: WatershedState
): WatershedState {
  if (!rawWatershed) {
    return {
      ...fresh,
      majorExpeditionsThisGeneration: Math.min(
        rawRuns,
        WATERSHED_CONFIG.requiredMajorExpeditions - 1
      )
    };
  }

  return {
    generation: nonNegativeInteger(rawWatershed?.generation, fresh.generation),
    marks: nonNegativeInteger(
      rawWatershed?.marks ?? rawWatershed?.availableMarks,
      fresh.marks
    ),
    lifetimeMarks: nonNegativeInteger(
      rawWatershed?.lifetimeMarks ?? rawWatershed?.totalMarksEarned,
      fresh.lifetimeMarks
    ),
    majorExpeditionsThisGeneration: nonNegativeInteger(
      rawWatershed?.majorExpeditionsThisGeneration,
      Math.min(rawRuns, WATERSHED_CONFIG.requiredMajorExpeditions - 1)
    ),
    sealLevels: normalizeWatershedSealLevels(rawWatershed.sealLevels),
    lastCompletedAtMs:
      typeof rawWatershed?.lastCompletedAtMs === "number" &&
      Number.isFinite(rawWatershed.lastCompletedAtMs)
        ? Math.max(0, Math.floor(rawWatershed.lastCompletedAtMs))
        : fresh.lastCompletedAtMs
  };
}

function normalizeWatershedSealLevels(
  raw: Partial<Record<WatershedSealId, number>> | undefined
): Record<WatershedSealId, number> {
  return Object.fromEntries(
    WATERSHED_ORDER.map((sealId) => [sealId, Math.max(0, raw?.[sealId] ?? 0)])
  ) as Record<WatershedSealId, number>;
}

function normalizeSignalArchive(
  rawSignalArchive: Partial<SignalArchiveState> | undefined
): SignalArchiveState {
  const fresh = createInitialSignalArchiveState();
  const purchasedRecordIds = new Set<SignalArchiveRecordId>();
  for (const recordId of rawSignalArchive?.purchasedRecordIds ?? []) {
    const normalized = normalizeSignalArchiveRecordId(recordId);
    if (normalized) purchasedRecordIds.add(normalized);
  }

  const completedConditionIds = new Set<RainlineConditionId>();
  for (const conditionId of rawSignalArchive?.completedConditionIds ?? []) {
    const normalized = normalizeRainlineConditionId(conditionId);
    if (normalized) completedConditionIds.add(normalized);
  }

  return {
    ...fresh,
    purchasedRecordIds: SIGNAL_ARCHIVE_ORDER.filter((recordId) =>
      purchasedRecordIds.has(recordId)
    ),
    activeConditionId:
      normalizeRainlineConditionId(rawSignalArchive?.activeConditionId) ?? null,
    completedConditionIds: RAINLINE_CONDITION_ORDER.filter((conditionId) =>
      completedConditionIds.has(conditionId)
    )
  };
}

function nonNegativeInteger(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : fallback;
}

function normalizeSignalArchiveRecordId(
  recordId: string | null | undefined
): SignalArchiveRecordId | null {
  switch (recordId) {
    case "rainline_markers":
    case "dry_map_index":
    case "gate_timing_notes":
    case "switchyard_records":
    case "condition_ledger":
    case "ration_schedule":
    case "floodplain_notches":
    case "backup_beacon_protocol":
    case "causeway_branch_index":
    case "mirror_lane_bracing_notes":
    case "stormglass_departure_slots":
    case "aqueduct_signal_rubrics":
    case "blackout_market_ledgers":
    case "pumpworks_pressure_map":
    case "primer_glyph_rubbing":
    case "seal_carving_index":
    case "glowhouse_seed_rainbook":
    case "dockhand_return_notches":
    case "archive_margin_stampbook":
    case "sump_orchard_waterlist":
    case "kettle_bridge_brace_notes":
    case "ticket_hall_stub_index":
    case "observatory_rainlog":
    case "north_pump_causeway_roll":
      return recordId;
    default:
      return null;
  }
}

function normalizeRainlineConditionId(
  conditionId: string | null | undefined
): RainlineConditionId | null {
  switch (conditionId) {
    case "switchyard_blackout":
    case "thin_supplies":
    case "flood_season":
    case "no_beacon_run":
    case "mirror_lane_echoes":
    case "pumpworks_backwash":
    case "primer_fog":
    case "seal_weight":
    case "orchard_overflow":
    case "bridge_crosswind":
    case "ticket_static":
    case "observatory_downpour":
      return conditionId;
    default:
      return null;
  }
}

function normalizeAchievementId(
  achievementId: string | null | undefined
): AchievementId | null {
  switch (achievementId) {
    case "first_crew_home":
    case "first_project_built":
    case "first_major_expedition":
    case "route_memory_learned":
    case "first_archive_record":
    case "first_rainline_condition":
    case "all_rainline_conditions":
    case "first_watershed":
    case "first_watershed_mark_spent":
    case "all_routes_logged":
    case "causeway_signal":
    case "greenline_postcard":
      return achievementId;
    default:
      return null;
  }
}

function normalizeRouteMemoryUpgradeId(
  upgradeId: string | null | undefined
): RouteMemoryUpgradeId | null {
  switch (upgradeId) {
    case "remembered_rows":
    case "lantern_recall":
    case "salvage_habits":
    case "skylight_seed_cache":
    case "dockhand_return_drill":
    case "solder_label_habit":
    case "archive_margin_codes":
    case "rainline_postcard_routine":
    case "rain_tick_index":
    case "crew_lantern_checklist":
    case "mudprint_sorting_ritual":
      return upgradeId;
    default:
      return null;
  }
}

function normalizeExpedition(
  rawExpedition: Partial<ExpeditionState> | undefined,
  totalElapsedMs: number,
  fresh: GameState
): ExpeditionState {
  const routeId = normalizeRouteId(rawExpedition?.routeId ?? null);
  if (!rawExpedition?.active || !routeId) {
    return fresh.expedition;
  }

  const route = ROUTES[routeId];
  const durationMs = rawExpedition.durationMs ?? route.durationMs;
  const legacyRemainingMs = rawExpedition.remainingMs ?? durationMs;
  const startedAtMs =
    rawExpedition.startedAtMs ??
    Math.max(0, totalElapsedMs - Math.max(0, durationMs - legacyRemainingMs));
  const expectedCompletionAtMs =
    rawExpedition.expectedCompletionAtMs ?? startedAtMs + durationMs;

  return {
    active: true,
    routeId,
    startedAtMs,
    remainingMs: Math.max(0, expectedCompletionAtMs - totalElapsedMs),
    durationMs,
    expectedCompletionAtMs,
    cost: rawExpedition.cost ?? { ...route.cost },
    seed: rawExpedition.seed ?? 0,
    signal: normalizeExpeditionSignal(
      rawExpedition.signal,
      durationMs,
      startedAtMs
    )
  };
}

function normalizeExpeditionSignal(
  rawSignal: Partial<ExpeditionSignalState> | undefined,
  durationMs: number,
  startedAtMs: number
): ExpeditionSignalState {
  const fallback = createInitialExpeditionSignalState();
  fallback.nextReadyAtMs = startedAtMs + getSignalCrewCooldownMs(durationMs);
  if (!isRecord(rawSignal)) return fallback;

  const maxBonusMs = Math.ceil(durationMs * SIGNAL_CREW_MAX_BONUS_FRACTION);
  return {
    checksThisRoute: Math.min(
      SIGNAL_CREW_MAX_CHECKS,
      Math.floor(
        normalizeFiniteNumber(rawSignal.checksThisRoute, fallback.checksThisRoute)
      )
    ),
    bonusMsApplied: Math.min(
      maxBonusMs,
      normalizeFiniteNumber(rawSignal.bonusMsApplied, fallback.bonusMsApplied)
    ),
    lastCheckedAtMs: normalizeFiniteNumber(
      rawSignal.lastCheckedAtMs,
      fallback.lastCheckedAtMs
    ),
    nextReadyAtMs: normalizeFiniteNumber(
      rawSignal.nextReadyAtMs,
      fallback.nextReadyAtMs
    )
  };
}

function normalizeRouteId(routeId: string | null | undefined): RouteId | null {
  switch (routeId) {
    case "market_alley_ruins":
    case "rooftop_scrapline":
    case "flooded_server_farm":
    case "canal_relay_rooftops":
    case "neon_drain_switchyard":
    case "old_arcology_door":
    case "signal_lantern_causeway":
    case "mirror_lane_underpass":
    case "stormglass_transit_yard":
    case "aqueduct_signal_spine":
    case "blackout_market_roofs":
    case "civic_pumpworks_gallery":
    case "sump_orchard_walkway":
    case "kettle_bridge_service":
    case "lamplit_ticket_hall":
    case "dripline_observatory_steps":
    case "north_pump_causeway":
      return routeId;
    case "drizzle_market":
      return "market_alley_ruins";
    case "underpass_orchard":
      return "flooded_server_farm";
    case "server_farm_ruins":
      return "old_arcology_door";
    case "switchyard":
    case "neon_switchyard":
      return "neon_drain_switchyard";
    default:
      return null;
  }
}

function normalizeVillageId(
  villageId: string | null | undefined
): VillageId | null {
  switch (villageId) {
    case "rainline-commons":
    case "greenline":
    case "lagoon-cradle":
    case "glasswake":
      return villageId;
    default:
      return null;
  }
}

function normalizeVillageProjectId(
  projectId: string | null | undefined
): VillageProjectId | null {
  switch (projectId) {
    case "patch-glowhouse-skylights":
    case "rig-lantern-gate-beacon":
    case "map-the-switchyard":
    case "archive-departure-plans":
    case "tune-causeway-wind-chimes":
    case "brace-mirror-lane-underpass":
    case "tune-transit-yard-beacons":
    case "fit-aqueduct-signal-gutters":
    case "pin-blackout-market-awnings":
    case "restore-pumpworks-gallery-valves":
    case "stake-sump-orchard-walkway":
    case "brace-kettle-bridge-service":
    case "sort-ticket-hall-stubs":
    case "calibrate-observatory-rainmarks":
    case "seal-north-pump-causeway":
      return projectId;
    case "market_string_lights":
      return "patch-glowhouse-skylights";
    case "canal_relay_beacon":
      return "rig-lantern-gate-beacon";
    case "arcology_go_bag":
      return "archive-departure-plans";
    default:
      return null;
  }
}

type LegacyUpgradeId =
  | "greenhouse_growth"
  | "workshop_recycler"
  | "drone_frames";

function normalizeBuildingStates(
  rawState: Partial<GameState> & {
    visitedBuildings?: string[];
    buildings?: Partial<Record<string, Partial<BuildingState>>>;
  }
): GameState["buildings"] {
  const buildings = createInitialBuildingStates();

  for (const buildingId of Object.keys(buildings) as BuildingId[]) {
    const legacyBuilding = rawState.buildings?.[buildingId];
    const legacyVisited =
      legacyBuilding?.visited ?? rawState.visitedBuildings?.includes(buildingId);
    const visited = Boolean(legacyVisited);
    const quickbarAvailable =
      visited || Boolean(legacyBuilding?.quickbarAvailable);

    buildings[buildingId] = {
      ...buildings[buildingId],
      unlocked: legacyBuilding?.unlocked ?? true,
      visited,
      quickbarAvailable
    };
  }

  return buildings;
}

function normalizeNotification(notification: string): string {
  return notification
    .replace("returned with parts and route data", "returned with scrap and route data")
    .replace("data and 120 parts", "route data, supplies, and scrap");
}
