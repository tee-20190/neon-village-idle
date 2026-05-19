import {
  ACHIEVEMENT_ORDER,
  ALL_ROUTE_IDS,
  BUILDING_ORDER,
  BUILDINGS,
  INITIAL_NOTIFICATIONS,
  MEMORY_PRIMER_ORDER,
  RAINLINE_CONDITION_ORDER,
  SIGNAL_ARCHIVE_ORDER,
  WATERSHED_ORDER
} from "./balance";
import { clampResourceBag } from "./finiteCap";
import {
  GEARWELL_DEBUG_EQUIPMENT,
  normalizeGearwellEquipmentState
} from "./gearwellEquipment";
import { cloneWorksState, createInitialWorksState } from "./works";
import { SAVE_VERSION } from "./saveVersion";
import { createInitialWorldEvidenceState } from "./worldEvidence";
import { formatResourceAmount } from "../ui/format";
import type {
  AchievementId,
  AchievementState,
  BuildingId,
  BuildingState,
  ChargePlanState,
  ChargeSpendMode,
  CompanionsState,
  DropsState,
  GearwellEquipmentState,
  AutomationState,
  GameState,
  MemoryPrimerState,
  OnboardingState,
  RainlineConditionId,
  ResourceBag,
  ResourceId,
  RouteCompletionState,
  RouteId,
  RouteMemoryUpgradeId,
  WatershedSealId,
  SignalArchiveRecordId,
  SignalArchiveState,
  VillageProjectState,
  WatershedState,
  WorldState
} from "./types";

const RESOURCE_LABELS: Record<ResourceId, string> = {
  biomass: "biomass",
  parts: "parts",
  supplies: "supplies",
  scrap: "scrap",
  routeData: "route data",
  blueprints: "blueprints",
  routeMemory: "route memory",
  steam: "steam",
  charge: "charge"
};

const emptyResources: ResourceBag = {
  biomass: 0,
  parts: 0,
  supplies: 0,
  scrap: 0,
  routeData: 0,
  blueprints: 0,
  routeMemory: 0,
  steam: 0,
  charge: 0
};

export function createInitialResources(): ResourceBag {
  return { ...emptyResources };
}

export function createInitialUpgrades(): GameState["upgrades"] {
  return {
    better_grow_lights: 0,
    recycled_tooling: 0,
    drone_packing: 0,
    village_routing_terminal: 0
  };
}

export function createInitialExpeditionState(): GameState["expedition"] {
  return {
    active: false,
    routeId: null,
    startedAtMs: 0,
    remainingMs: 0,
    durationMs: 0,
    expectedCompletionAtMs: 0,
    cost: {},
    seed: 0,
    signal: createInitialExpeditionSignalState()
  };
}

export function createInitialExpeditionSignalState(): GameState["expedition"]["signal"] {
  return {
    checksThisRoute: 0,
    bonusMsApplied: 0,
    lastCheckedAtMs: 0,
    nextReadyAtMs: 0
  };
}

export function createInitialDropsState(): DropsState {
  return {
    inventory: [],
    equipped: {
      lens: null,
      kit: null,
      charm: null
    },
    pity: {
      routeReturnsSinceRare: 0,
      nextGuaranteedRareAt: 20,
      unlockGuaranteeFired: false
    },
    discoveredDefs: [],
    unlocked: false,
    nextInstanceId: 1,
    locker: {
      selectedInstanceId: null,
      acknowledgedInstanceIds: [],
      lastRevealInstanceId: null
    }
  };
}

export function createInitialCompanionsState(): CompanionsState {
  return {
    unlocked: false,
    inventory: [],
    discoveredDefs: [],
    displayed: [null, null, null],
    nextInstanceId: 1,
    discovery: {
      routeReturnsSinceDiscovery: 0,
      unlockGuaranteeFired: false
    },
    bond: {
      windowStartedAtMs: 0,
      progressThisWindow: 0
    },
    codex: {
      claimedTierIds: []
    },
    ui: {
      selectedInstanceId: null,
      acknowledgedInstanceIds: [],
      lastRevealInstanceId: null,
      selectedHabitat: "all"
    }
  };
}

export function createInitialGearwellEquipmentState(): GearwellEquipmentState {
  return {
    inventory: GEARWELL_DEBUG_EQUIPMENT.map((item) => ({ ...item })),
    equipped: {
      workshop_rig: null
    }
  };
}

export function createInitialChargePlanState(): ChargePlanState {
  return {
    spendMode: "bank"
  };
}

export function createInitialAutomationState(): AutomationState {
  return {
    autoPressParts: false,
    autoPackSupplies: false,
    supplyTarget: 3,
    autoRepeatRouteId: null,
    routinesOnboardingDismissed: false
  };
}

export function createInitialGameState(now = Date.now()): GameState {
  return {
    version: SAVE_VERSION,
    createdAt: now,
    totalElapsedMs: 0,
    rngSeed: 424242,
    expeditionCount: 0,
    currentZoneId: "commons-plaza",
    resources: createInitialResources(),
    upgrades: createInitialUpgrades(),
    buildings: createInitialBuildingStates(),
    onboarding: createInitialOnboardingState(),
    world: createInitialWorldState(),
    discoveries: ["market_alley_ruins"],
    villageProjects: createInitialVillageProjects(),
    expedition: createInitialExpeditionState(),
    drops: createInitialDropsState(),
    companions: createInitialCompanionsState(),
    gearwellEquipment: createInitialGearwellEquipmentState(),
    chargePlan: createInitialChargePlanState(),
    works: createInitialWorksState(),
    worldEvidence: createInitialWorldEvidenceState(),
    sisterScenesSeen: [],
    automation: createInitialAutomationState(),
    achievements: createInitialAchievementState(),
    prestige: {
      runs: 0,
      currentRunBlueprints: 0,
      currentRunRouteCompletions: createEmptyRouteCompletions(),
      lifetimeRouteCompletions: createEmptyRouteCompletions(),
      memoryPrimer: createInitialMemoryPrimerState(),
      watershed: createInitialWatershedState(),
      signalArchive: createInitialSignalArchiveState()
    },
    notifications: INITIAL_NOTIFICATIONS,
    offlineReport: null
  };
}

export function createInitialBuildingStates(): Record<BuildingId, BuildingState> {
  return Object.fromEntries(
    BUILDING_ORDER.map((buildingId) => {
      const definition = BUILDINGS[buildingId];
      return [
        buildingId,
        {
          id: definition.id,
          displayName: definition.displayName,
          unlocked: true,
          visited: false,
          panelId: definition.panelId,
          quickbarAvailable: false
        }
      ];
    })
  ) as Record<BuildingId, BuildingState>;
}

export function createInitialOnboardingState(): OnboardingState {
  return {
    firstActionAt: {
      greenhouse: null,
      workshop: null,
      expedition_gate: null,
      project_board: null
    },
    viewedPanelIds: [],
    dismissedPanelBadgeCounts: {
      greenhouse: 0,
      workshop: 0,
      expedition_gate: 0,
      project_board: 0
    }
  };
}

export function createInitialVillageProjects(): VillageProjectState {
  return {
    completedProjectIds: []
  };
}

export function createInitialWorldState(): WorldState {
  return {
    worldTier: 0,
    currentVillageId: "rainline-commons",
    firstRouteId: null
  };
}

export { createInitialWorldEvidenceState };

export function createInitialMemoryPrimerState(): MemoryPrimerState {
  return {
    purchasedUpgradeIds: []
  };
}

export function createInitialWatershedState(): WatershedState {
  return {
    generation: 0,
    marks: 0,
    lifetimeMarks: 0,
    majorExpeditionsThisGeneration: 0,
    sealLevels: createInitialWatershedSealLevels(),
    lastCompletedAtMs: null
  };
}

export function createInitialWatershedSealLevels(): Record<WatershedSealId, number> {
  return Object.fromEntries(WATERSHED_ORDER.map((sealId) => [sealId, 0])) as
    Record<WatershedSealId, number>;
}

export function createInitialSignalArchiveState(): SignalArchiveState {
  return {
    purchasedRecordIds: [],
    activeConditionId: null,
    completedConditionIds: []
  };
}

export function createEmptyRouteCompletions(): RouteCompletionState {
  return Object.fromEntries(ALL_ROUTE_IDS.map((routeId) => [routeId, 0])) as
    RouteCompletionState;
}

export function cloneState<TState extends GameState>(state: TState): TState {
  return {
    ...state,
    resources: { ...state.resources },
    currentZoneId: state.currentZoneId,
    upgrades: { ...state.upgrades },
    buildings: cloneBuildings(state.buildings),
    onboarding: cloneOnboardingState(state.onboarding),
    world: cloneWorldState(state.world),
    discoveries: [...state.discoveries],
    villageProjects: cloneVillageProjects(state.villageProjects),
    expedition: {
      ...state.expedition,
      cost: { ...state.expedition.cost },
      signal: { ...state.expedition.signal }
    },
    drops: cloneDropsState(state.drops),
    companions: cloneCompanionsState(state.companions),
    gearwellEquipment: cloneGearwellEquipmentState(state.gearwellEquipment),
    chargePlan: cloneChargePlanState(state.chargePlan),
    works: cloneWorksState(state.works),
    automation: cloneAutomationState(state.automation),
    achievements: cloneAchievementState(state.achievements),
    prestige: {
      ...state.prestige,
      currentRunBlueprints: state.prestige.currentRunBlueprints,
      currentRunRouteCompletions: cloneRouteCompletions(
        state.prestige.currentRunRouteCompletions
      ),
      lifetimeRouteCompletions: cloneRouteCompletions(
        state.prestige.lifetimeRouteCompletions
      ),
      memoryPrimer: cloneMemoryPrimerState(state.prestige.memoryPrimer),
      watershed: cloneWatershedState(state.prestige.watershed),
      signalArchive: cloneSignalArchiveState(state.prestige.signalArchive)
    },
    notifications: [...state.notifications],
    offlineReport: state.offlineReport
      ? {
          ...state.offlineReport,
          resourcesCappedTo: { ...state.offlineReport.resourcesCappedTo }
        }
      : null
  };
}

export function cloneGearwellEquipmentState(
  gearwellEquipment: Partial<GearwellEquipmentState> | undefined
): GearwellEquipmentState {
  return normalizeGearwellEquipmentState(gearwellEquipment);
}

export function cloneChargePlanState(
  chargePlan: Partial<ChargePlanState> | undefined
): ChargePlanState {
  return {
    spendMode: normalizeChargeSpendMode(chargePlan?.spendMode)
  };
}

function normalizeChargeSpendMode(value: unknown): ChargeSpendMode {
  return value === "route_memory_catalyst" ? value : "bank";
}

export function cloneDropsState(drops: DropsState): DropsState {
  return {
    inventory: drops.inventory.map((drop) => ({ ...drop })),
    equipped: { ...drops.equipped },
    pity: { ...drops.pity },
    discoveredDefs: [...drops.discoveredDefs],
    unlocked: drops.unlocked,
    nextInstanceId: drops.nextInstanceId,
    locker: {
      selectedInstanceId: drops.locker.selectedInstanceId,
      acknowledgedInstanceIds: [...drops.locker.acknowledgedInstanceIds],
      lastRevealInstanceId: drops.locker.lastRevealInstanceId
    }
  };
}

export function cloneCompanionsState(companions: CompanionsState): CompanionsState {
  return {
    unlocked: companions.unlocked,
    inventory: companions.inventory.map((companion) => ({ ...companion })),
    discoveredDefs: [...companions.discoveredDefs],
    displayed: [...companions.displayed] as CompanionsState["displayed"],
    nextInstanceId: companions.nextInstanceId,
    discovery: { ...companions.discovery },
    bond: { ...companions.bond },
    codex: {
      claimedTierIds: [...companions.codex.claimedTierIds]
    },
    ui: {
      selectedInstanceId: companions.ui.selectedInstanceId,
      acknowledgedInstanceIds: [...companions.ui.acknowledgedInstanceIds],
      lastRevealInstanceId: companions.ui.lastRevealInstanceId,
      selectedHabitat: companions.ui.selectedHabitat
    }
  };
}

export function cloneWorldState(
  world: Partial<WorldState> | undefined
): WorldState {
  const fresh = createInitialWorldState();
  return {
    worldTier: world?.worldTier ?? fresh.worldTier,
    currentVillageId: world?.currentVillageId ?? fresh.currentVillageId,
    firstRouteId: world?.firstRouteId ?? fresh.firstRouteId
  };
}

export function cloneAutomationState(
  automation: Partial<AutomationState> | undefined
): AutomationState {
  const supplyTarget = automation?.supplyTarget;
  const autoRepeatRouteId = automation?.autoRepeatRouteId;

  return {
    autoPressParts: Boolean(automation?.autoPressParts),
    autoPackSupplies: Boolean(automation?.autoPackSupplies),
    supplyTarget:
      typeof supplyTarget === "number" && Number.isFinite(supplyTarget)
        ? Math.max(0, Math.min(30, Math.floor(supplyTarget)))
        : 3,
    autoRepeatRouteId:
      autoRepeatRouteId && ALL_ROUTE_IDS.includes(autoRepeatRouteId)
        ? autoRepeatRouteId
        : null,
    routinesOnboardingDismissed: Boolean(
      automation?.routinesOnboardingDismissed
    )
  };
}

export function createInitialAchievementState(): AchievementState {
  return {
    unlockedIds: []
  };
}

export function cloneAchievementState(
  achievements: Partial<AchievementState> | undefined
): AchievementState {
  const unlockedIds = new Set<AchievementId>();
  for (const achievementId of achievements?.unlockedIds ?? []) {
    if (ACHIEVEMENT_ORDER.includes(achievementId)) {
      unlockedIds.add(achievementId);
    }
  }

  return {
    unlockedIds: ACHIEVEMENT_ORDER.filter((achievementId) =>
      unlockedIds.has(achievementId)
    )
  };
}

export function cloneBuildings(
  buildings: Record<BuildingId, BuildingState>
): Record<BuildingId, BuildingState> {
  return Object.fromEntries(
    BUILDING_ORDER.map((buildingId) => [
      buildingId,
      { ...buildings[buildingId] }
    ])
  ) as Record<BuildingId, BuildingState>;
}

export function cloneOnboardingState(
  onboarding: Partial<OnboardingState> | undefined
): OnboardingState {
  const fresh = createInitialOnboardingState();
  const viewedPanelIds = new Set<BuildingId>();
  for (const panelId of onboarding?.viewedPanelIds ?? []) {
    if (BUILDING_ORDER.includes(panelId)) viewedPanelIds.add(panelId);
  }

  return {
    firstActionAt: {
      greenhouse: normalizeActionAt(onboarding?.firstActionAt?.greenhouse),
      workshop: normalizeActionAt(onboarding?.firstActionAt?.workshop),
      expedition_gate: normalizeActionAt(
        onboarding?.firstActionAt?.expedition_gate
      ),
      project_board: normalizeActionAt(onboarding?.firstActionAt?.project_board)
    },
    viewedPanelIds: BUILDING_ORDER.filter((buildingId) =>
      viewedPanelIds.has(buildingId)
    ),
    dismissedPanelBadgeCounts: {
      greenhouse: normalizeBadgeCount(
        onboarding?.dismissedPanelBadgeCounts?.greenhouse
      ),
      workshop: normalizeBadgeCount(
        onboarding?.dismissedPanelBadgeCounts?.workshop
      ),
      expedition_gate: normalizeBadgeCount(
        onboarding?.dismissedPanelBadgeCounts?.expedition_gate
      ),
      project_board: normalizeBadgeCount(
        onboarding?.dismissedPanelBadgeCounts?.project_board
      )
    }
  };
}

export function markFirstOnboardingAction(
  state: GameState,
  buildingId: BuildingId
): void {
  if (state.onboarding.firstActionAt[buildingId] !== null) return;
  state.onboarding.firstActionAt[buildingId] = state.totalElapsedMs;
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

export function cloneVillageProjects(
  projects: Partial<VillageProjectState>
): VillageProjectState {
  return {
    completedProjectIds: [...(projects.completedProjectIds ?? [])]
  };
}

export function cloneMemoryPrimerState(
  memoryPrimer: Partial<MemoryPrimerState> | undefined
): MemoryPrimerState {
  const purchasedUpgradeIds = new Set<RouteMemoryUpgradeId>();
  for (const upgradeId of memoryPrimer?.purchasedUpgradeIds ?? []) {
    if (MEMORY_PRIMER_ORDER.includes(upgradeId)) {
      purchasedUpgradeIds.add(upgradeId);
    }
  }

  return {
    purchasedUpgradeIds: MEMORY_PRIMER_ORDER.filter((upgradeId) =>
      purchasedUpgradeIds.has(upgradeId)
    )
  };
}

export function cloneWatershedState(
  watershed:
    | (Partial<WatershedState> & {
        availableMarks?: number;
        spentMarks?: number;
        totalMarksEarned?: number;
        resets?: number;
      })
    | undefined
): WatershedState {
  const fresh = createInitialWatershedState();
  const legacySpentMarks = nonNegativeInteger(watershed?.spentMarks, 0);
  const sealLevels = createInitialWatershedSealLevels();
  for (const sealId of WATERSHED_ORDER) {
    sealLevels[sealId] = nonNegativeInteger(
      watershed?.sealLevels?.[sealId],
      legacySpentMarks
    );
  }

  return {
    generation: nonNegativeInteger(watershed?.generation, fresh.generation),
    marks: nonNegativeInteger(
      watershed?.marks ?? watershed?.availableMarks,
      fresh.marks
    ),
    lifetimeMarks: nonNegativeInteger(
      watershed?.lifetimeMarks ?? watershed?.totalMarksEarned,
      fresh.lifetimeMarks
    ),
    majorExpeditionsThisGeneration: nonNegativeInteger(
      watershed?.majorExpeditionsThisGeneration,
      fresh.majorExpeditionsThisGeneration
    ),
    sealLevels,
    lastCompletedAtMs:
      typeof watershed?.lastCompletedAtMs === "number" &&
      Number.isFinite(watershed.lastCompletedAtMs)
        ? Math.max(0, Math.floor(watershed.lastCompletedAtMs))
        : null
  };
}

export function cloneSignalArchiveState(
  signalArchive: Partial<SignalArchiveState> | undefined
): SignalArchiveState {
  const purchasedRecordIds = new Set<SignalArchiveRecordId>();
  for (const recordId of signalArchive?.purchasedRecordIds ?? []) {
    if (SIGNAL_ARCHIVE_ORDER.includes(recordId)) {
      purchasedRecordIds.add(recordId);
    }
  }

  const completedConditionIds = new Set<RainlineConditionId>();
  for (const conditionId of signalArchive?.completedConditionIds ?? []) {
    if (RAINLINE_CONDITION_ORDER.includes(conditionId)) {
      completedConditionIds.add(conditionId);
    }
  }

  const activeConditionId =
    signalArchive?.activeConditionId &&
    RAINLINE_CONDITION_ORDER.includes(signalArchive.activeConditionId)
      ? signalArchive.activeConditionId
      : null;

  return {
    purchasedRecordIds: SIGNAL_ARCHIVE_ORDER.filter((recordId) =>
      purchasedRecordIds.has(recordId)
    ),
    activeConditionId,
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

export function cloneRouteCompletions(
  completions: Partial<Record<RouteId, number>>
): RouteCompletionState {
  const empty = createEmptyRouteCompletions();
  return Object.fromEntries(
    ALL_ROUTE_IDS.map((routeId) => [
      routeId,
      completions[routeId] ?? empty[routeId]
    ])
  ) as RouteCompletionState;
}

export function roundState<TState extends GameState>(state: TState): TState {
  const next = cloneState(state);
  for (const key of Object.keys(next.resources) as ResourceId[]) {
    next.resources[key] = Math.round(next.resources[key] * 1000) / 1000;
  }
  return {
    ...next,
    resources: clampResourceBag(next.resources)
  };
}

export function canAfford(
  resources: ResourceBag,
  cost: Partial<Record<ResourceId, number>>
): boolean {
  return Object.entries(cost).every(
    ([resource, amount]) => resources[resource as ResourceId] >= (amount ?? 0)
  );
}

export function spendResources(
  resources: ResourceBag,
  cost: Partial<Record<ResourceId, number>>
): void {
  for (const [resource, amount] of Object.entries(cost)) {
    resources[resource as ResourceId] -= amount ?? 0;
  }
}

export function canAffordCosts(
  resources: ResourceBag,
  costs: Array<{ resource: ResourceId; amount: number }>
): boolean {
  return costs.every((cost) => resources[cost.resource] >= cost.amount);
}

export function spendCosts(
  resources: ResourceBag,
  costs: Array<{ resource: ResourceId; amount: number }>
): void {
  for (const cost of costs) {
    resources[cost.resource] -= cost.amount;
  }
}

export function getCurrentRunRouteCompletionCount(state: GameState): number {
  return ALL_ROUTE_IDS.reduce(
    (sum, routeId) =>
      sum + state.prestige.currentRunRouteCompletions[routeId],
    0
  );
}

export function summarizeResourceGains(
  before: ResourceBag,
  after: ResourceBag
): string[] {
  return (Object.keys(after) as ResourceId[])
    .map((resource) => ({
      resource,
      gained: after[resource] - before[resource]
    }))
    .filter((entry) => entry.gained > 0)
    .map(
      (entry) =>
        `${formatResourceAmount(entry.resource, entry.gained)} ${
          RESOURCE_LABELS[entry.resource]
        }`
    );
}

export function formatGainSummary(gains: string[]): string {
  return gains.map((gain) => `+${gain}`).join(", ");
}

export function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  if (minutes > 0) {
    return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
  }
  return `${seconds}s`;
}

export function formatShort(value: number): string {
  if (Number.isInteger(value) || value >= 100) return value.toFixed(0);
  return value.toFixed(1);
}
