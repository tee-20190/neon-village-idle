import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BUILDINGS, ROUTES, STARTER_ROUTE_IDS } from "../sim/balance";
import {
  advanceGame,
  applyRunObjectiveAction,
  buyUpgrade,
  chooseFirstRoute,
  completeWatershed,
  completeVillageProject,
  completeMajorExpedition,
  convertBiomassToParts,
  convertPartsToSupplies,
  createInitialGameState,
  dismissOfflineReport,
  acknowledgeAllDropReveals,
  acknowledgeDropReveal,
  acknowledgeAllCompanionReveals,
  acknowledgeCompanionReveal,
  equipGearwellItem,
  acknowledgeWorldEvidence,
  acknowledgeWorldPostcard,
  acknowledgeSisterScene,
  equipDropInstance,
  featureWorldPostcard,
  displayCompanionInSlot,
  getAvailableRoutes,
  setAutomationConfig,
  getRates,
  getRunObjective,
  getUsefulPartsBatchPlan,
  getUsefulSupplyBatchPlan,
  removeCompanionFromDisplaySlot,
  selectDropInstance,
  selectCompanionHabitat,
  selectCompanionInstance,
  markPanelViewed,
  markBuildingVisited,
  pressGlowhouseBiomass,
  pressureAssistBiomassToParts,
  purchaseSignalArchiveRecord,
  purchaseMemoryPrimerUpgrade,
  purchaseWatershedSeal,
  purchaseWatershedUpgrade,
  pressWorkshopSmartPlan,
  resetWatershedGeneration,
  setChargeSpendMode,
  signalCrew,
  syncAchievements,
  startRainlineCondition,
  upgradePumphouseValve,
  talkToMiri,
  startExpedition
} from "../sim/core";
import type {
  BuildingId,
  GameState,
  PanelId,
  RouteMemoryUpgradeId,
  RunObjective,
  RouteId,
  SisterSceneId,
  RainlineConditionId,
  SignalArchiveRecordId,
  AutomationState,
  ChargeSpendMode,
  CompanionHabitatId,
  VillageProjectId,
  UpgradeId,
  WorldEvidenceId,
  WorldPostcardId,
  WatershedSealId,
  WatershedUpgradeId
} from "../sim/types";
import type { HubZoneId } from "../village/hubZones";
import { getVillageVisualState } from "../village/visualState";
import {
  syncDesktopAchievementUnlocks,
  syncDesktopRichPresence
} from "./desktopBridge";
import {
  createSaveExport,
  createDebouncedLocalStorageSave,
  loadGameFromLocalStorage,
  parseImportedSavePayload,
  saveGameToLocalStorage
} from "./localStorageSave";
import {
  recordPlaytestCompanionDisplay,
  recordPlaytestCompanionRemoval,
  recordPlaytestDropEquip,
  recordPlaytestMajorExpeditionAttempt,
  recordPlaytestManualConversion,
  recordPlaytestPanelOpen,
  recordPlaytestRouteSignal,
  recordPlaytestStateTransition,
  recordPlaytestWatershedAttempt,
  recordPlaytestZoneEntered
} from "./playtestTelemetry";
import { getDevQaStateFromLocation } from "./qaState";

export type ActivePanel =
  | PanelId
  | "map"
  | "prestige"
  | "miri"
  | "atlas"
  | null;

export interface GameControllerCallbacks {
  readonly onExpeditionStarted?: () => void;
  readonly onExpeditionCompleted?: () => void;
}

export function useGameController(callbacks: GameControllerCallbacks = {}) {
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;
  const devQaState = useMemo(() => getDevQaStateFromLocation(), []);
  const [game, setGame] = useState<GameState>(() =>
    syncAchievements(devQaState?.state ?? loadGameFromLocalStorage())
  );
  const debouncedSave = useMemo(() => createDebouncedLocalStorageSave(), []);
  const [activePanel, setActivePanel] = useState<ActivePanel>(
    devQaState?.activePanel ?? null
  );
  const [selectedRoute, setSelectedRoute] =
    useState<RouteId>(devQaState?.selectedRoute ?? "market_alley_ruins");
  const hasStarterRouteCompletion = useMemo(
    () => hasAnyStarterRouteCompletion(game),
    [game.prestige.currentRunRouteCompletions]
  );

  const notifyExpeditionLifecycle = useCallback(
    (previous: GameState, next: GameState) => {
      if (!previous.expedition.active && next.expedition.active) {
        callbacksRef.current.onExpeditionStarted?.();
      }
      if (
        previous.expedition.active &&
        !next.expedition.active &&
        previous.expedition.routeId
      ) {
        callbacksRef.current.onExpeditionCompleted?.();
      }
    },
    []
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setGame((current) => {
        const next = syncAchievements(advanceGame(current, 1000));
        recordPlaytestStateTransition(current, next);
        notifyExpeditionLifecycle(current, next);
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [notifyExpeditionLifecycle]);

  useEffect(() => {
    if (devQaState) return;
    debouncedSave.schedule(game);
  }, [debouncedSave, devQaState, game]);

  useEffect(() => {
    syncDesktopAchievementUnlocks(game.achievements.unlockedIds);
  }, [game.achievements.unlockedIds]);

  useEffect(() => {
    syncDesktopRichPresence("status", getDesktopRichPresenceStatus(game));
  }, [game]);

  useEffect(() => {
    const flushPendingSave = () => debouncedSave.flush();
    window.addEventListener("beforeunload", flushPendingSave);
    window.addEventListener("pagehide", flushPendingSave);
    return () => {
      window.removeEventListener("beforeunload", flushPendingSave);
      window.removeEventListener("pagehide", flushPendingSave);
      debouncedSave.flush();
    };
  }, [debouncedSave]);

  const mutate = useCallback((
    action: (state: GameState) => GameState,
    onAfter?: (previous: GameState, next: GameState) => void
  ) => {
    setGame((current) => {
      const next = syncAchievements(action(current));
      recordPlaytestStateTransition(current, next);
      onAfter?.(current, next);
      notifyExpeditionLifecycle(current, next);
      return next;
    });
  }, [notifyExpeditionLifecycle]);

  const openPanel = useCallback((panel: ActivePanel) => {
    setActivePanel(panel);
    recordPlaytestPanelOpen(panel, "open_panel", game);
    if (
      panel === "greenhouse" ||
      panel === "workshop" ||
      panel === "expedition_gate" ||
      panel === "project_board"
    ) {
      mutate((state) => markPanelViewed(state, panel));
    }
  }, [game, mutate]);

  const activateObjective = useCallback((objective: RunObjective) => {
    if (objective.targetRouteId) {
      setSelectedRoute((current) =>
        shouldKeepManualStarterRouteSelection(
          hasStarterRouteCompletion,
          current,
          objective.targetRouteId!
        )
          ? current
          : objective.targetRouteId!
      );
    }
    setActivePanel(objective.targetPanel ?? null);
    recordPlaytestPanelOpen(
      objective.targetPanel ?? null,
      "objective",
      game
    );
    const targetPanel = objective.targetPanel;
    if (isBuildingPanel(targetPanel)) {
      mutate((state) => markPanelViewed(state, targetPanel));
    }
    if (objective.id.startsWith("visit_") && objective.targetBuildingId) {
      mutate((current) => {
        const next = markBuildingVisited(current, objective.targetBuildingId!);
        return withVisitNotificationIfNeeded(current, next, objective);
      });
      return;
    }
    if (
      objective.id === "spend_route_memory" ||
      objective.id === "complete_watershed" ||
      objective.id === "reset_watershed" ||
      objective.id === "spend_watershed_mark" ||
      objective.id === "study_signal_archive" ||
      objective.id === "start_rainline_condition" ||
      objective.id === "choose_first_route"
    ) {
      return;
    }

    mutate((current) => {
      const next = applyRunObjectiveAction(current, objective, {
        allowMajorExpedition: false
      });
      return withVisitNotificationIfNeeded(current, next, objective);
    });
  }, [game, hasStarterRouteCompletion, mutate]);

  const visitBuilding = useCallback((buildingId: BuildingId) => {
    setGame((current) => {
      const visited = markBuildingVisited(current, buildingId);
      const next = markPanelViewed(visited, buildingId);
      if (visited === current) return next;
      return {
        ...next,
        notifications: [
          getQuickAccessUnlockNotification(buildingId),
          ...next.notifications
        ].slice(0, 8)
      };
    });
    setActivePanel(BUILDINGS[buildingId].panelId);
    recordPlaytestPanelOpen(BUILDINGS[buildingId].panelId, "visit_building", game);
  }, [game]);

  const pressCoreGrow = useCallback(() => {
    mutate((state) =>
      pressGlowhouseBiomass(
        markBuildingVisitedWithQuickAccess(state, "greenhouse")
      )
    );
  }, [mutate]);

  const pressCoreConvertParts = useCallback(() => {
    mutate(
      (state) => {
        const visited = markBuildingVisitedWithQuickAccess(state, "workshop");
        const batches = getCoreUsefulPartsBatchCount(visited, selectedRoute);
        return batches > 0 ? convertBiomassToParts(visited, batches) : visited;
      },
      (previous, next) =>
        recordPlaytestManualConversion(
          previous,
          next,
          "biomass_to_parts",
          getCoreUsefulPartsBatchCount(previous, selectedRoute)
        )
    );
  }, [mutate, selectedRoute]);

  const pressCorePackSupplies = useCallback(() => {
    mutate(
      (state) => {
        const visited = markBuildingVisitedWithQuickAccess(state, "workshop");
        const batches = getCoreUsefulSupplyBatchCount(visited, selectedRoute);
        return batches > 0 ? convertPartsToSupplies(visited, batches) : visited;
      },
      (previous, next) =>
        recordPlaytestManualConversion(
          previous,
          next,
          "parts_to_supplies",
          getCoreUsefulSupplyBatchCount(previous, selectedRoute)
        )
    );
  }, [mutate, selectedRoute]);

  const startCoreDispatch = useCallback((routeId: RouteId) => {
    setSelectedRoute(routeId);
    mutate((state) =>
      startExpedition(
        markBuildingVisitedWithQuickAccess(state, "expedition_gate"),
        routeId
      )
    );
  }, [mutate]);

  const pressSignalCrew = useCallback(() => {
    mutate(
      signalCrew,
      (previous, next) => recordPlaytestRouteSignal(previous, next)
    );
  }, [mutate]);

  const enterHubZone = useCallback((zoneId: HubZoneId) => {
    recordPlaytestZoneEntered(game.currentZoneId, zoneId, game);
    setGame((current) =>
      current.currentZoneId === zoneId
        ? current
        : {
            ...current,
            currentZoneId: zoneId
          }
    );
    setActivePanel(null);
  }, [game]);

  const load = useCallback(() => {
    setGame(syncAchievements(loadGameFromLocalStorage()));
    setActivePanel(null);
  }, []);

  const save = useCallback(() => {
    debouncedSave.saveNow(game);
  }, [debouncedSave, game]);

  const exportSave = useCallback(() => {
    debouncedSave.saveNow(game);
    return createSaveExport(game);
  }, [debouncedSave, game]);

  const importSavePayload = useCallback((raw: string) => {
    const imported = parseImportedSavePayload(raw);
    const synced = syncAchievements(imported);
    const next = {
      ...synced,
      notifications: [
        "Save imported from file.",
        ...synced.notifications
      ].slice(0, 8)
    };
    debouncedSave.saveNow(next);
    setGame(next);
    setActivePanel(null);
    setSelectedRoute("market_alley_ruins");
  }, [debouncedSave]);

  const newGame = useCallback(() => {
    const fresh = syncAchievements(createInitialGameState());
    debouncedSave.saveNow(fresh);
    setGame(fresh);
    setActivePanel(null);
    setSelectedRoute("market_alley_ruins");
  }, [debouncedSave]);

  const activeExpedition = game.expedition.active ? game.expedition : null;
  const expeditionRoute = activeExpedition
    ? ROUTES[activeExpedition.routeId ?? "market_alley_ruins"]
    : null;
  const rates = useMemo(() => getRates(game), [game]);
  const availableRoutes = useMemo(() => getAvailableRoutes(game), [game]);
  const villageVisualState = useMemo(() => getVillageVisualState(game), [game]);
  const runObjective = useMemo(() => getRunObjective(game), [game]);
  useEffect(() => {
    if (!runObjective.targetRouteId) return;
    setSelectedRoute((current) =>
      current === runObjective.targetRouteId ||
      shouldKeepManualStarterRouteSelection(
        hasStarterRouteCompletion,
        current,
        runObjective.targetRouteId!
      )
        ? current
        : runObjective.targetRouteId!
    );
  }, [
    hasStarterRouteCompletion,
    runObjective.id,
    runObjective.targetProjectId,
    runObjective.targetRouteId
  ]);

  return {
    isDevQaState: Boolean(devQaState),
    game,
    activePanel,
    selectedRoute,
    rates,
    availableRoutes,
    villageVisualState,
    activeExpedition,
    expeditionRoute,
    runObjective,
    openPanel,
    enterHubZone,
    activateObjective,
    selectRoute: setSelectedRoute,
    visitBuilding,
    pressCoreGrow,
    pressCoreConvertParts,
    pressCorePackSupplies,
    startCoreDispatch,
    pressSignalCrew,
    buyUpgrade: (upgradeId: UpgradeId) =>
      mutate((state) => buyUpgrade(state, upgradeId)),
    pressGlowhouseBiomass: () => mutate(pressGlowhouseBiomass),
    convertBiomassToParts: (batches: number) =>
      mutate(
        (state) => convertBiomassToParts(state, batches),
        (previous, next) =>
          recordPlaytestManualConversion(
            previous,
            next,
            "biomass_to_parts",
            batches
          )
      ),
    convertPartsToSupplies: (batches: number) =>
      mutate(
        (state) => convertPartsToSupplies(state, batches),
        (previous, next) =>
          recordPlaytestManualConversion(
            previous,
            next,
            "parts_to_supplies",
            batches
          )
      ),
    pressWorkshopSmartPlan: () =>
      mutate(
        pressWorkshopSmartPlan,
        (previous, next) =>
          recordPlaytestManualConversion(
            previous,
            next,
            "smart_parts_plan",
            0
          )
      ),
    setAutomationConfig: (patch: Partial<AutomationState>) =>
      mutate((state) => setAutomationConfig(state, patch)),
    completeProject: (projectId: VillageProjectId) =>
      mutate((state) => completeVillageProject(state, projectId)),
    talkToMiri: () => {
      mutate(talkToMiri);
      setActivePanel("miri");
      recordPlaytestPanelOpen("miri", "talk_to_miri", game);
    },
    startSelectedExpedition: () =>
      mutate((state) => startExpedition(state, selectedRoute)),
    selectDropInstance: (instanceId: number | null) =>
      mutate((state) => selectDropInstance(state, instanceId)),
    equipDropInstance: (instanceId: number) =>
      mutate(
        (state) => equipDropInstance(state, instanceId),
        (previous, next) =>
          recordPlaytestDropEquip(previous, next, instanceId)
      ),
    acknowledgeDropReveal: (instanceId: number) =>
      mutate((state) => acknowledgeDropReveal(state, instanceId)),
    acknowledgeAllDropReveals: () => mutate(acknowledgeAllDropReveals),
    equipGearwellItem: (instanceId: number) =>
      mutate((state) => equipGearwellItem(state, instanceId)),
    pressureAssistPress: () =>
      mutate(
        (state) => pressureAssistBiomassToParts(state, 1),
        (previous, next) =>
          recordPlaytestManualConversion(
            previous,
            next,
            "biomass_to_parts",
            1
          )
      ),
    upgradePumphouseValve: () =>
      mutate((state) => upgradePumphouseValve(state)),
    setChargeSpendMode: (spendMode: ChargeSpendMode) =>
      mutate((state) => setChargeSpendMode(state, spendMode)),
    selectCompanionInstance: (instanceId: number | null) =>
      mutate((state) => selectCompanionInstance(state, instanceId)),
    displayCompanionInSlot: (instanceId: number, slotIndex: 0 | 1 | 2) =>
      mutate(
        (state) => displayCompanionInSlot(state, instanceId, slotIndex),
        (previous, next) =>
          recordPlaytestCompanionDisplay(previous, next, instanceId, slotIndex)
      ),
    removeCompanionFromDisplaySlot: (slotIndex: 0 | 1 | 2) =>
      mutate(
        (state) => removeCompanionFromDisplaySlot(state, slotIndex),
        (previous, next) =>
          recordPlaytestCompanionRemoval(previous, next, slotIndex)
      ),
    selectCompanionHabitat: (habitat: CompanionHabitatId | "all") =>
      mutate((state) => selectCompanionHabitat(state, habitat)),
    acknowledgeCompanionReveal: (instanceId: number) =>
      mutate((state) => acknowledgeCompanionReveal(state, instanceId)),
    acknowledgeAllCompanionReveals: () =>
      mutate(acknowledgeAllCompanionReveals),
    acknowledgeWorldEvidence: (evidenceId: WorldEvidenceId) =>
      mutate((state) => acknowledgeWorldEvidence(state, evidenceId)),
    acknowledgeWorldPostcard: (postcardId: WorldPostcardId) =>
      mutate((state) => acknowledgeWorldPostcard(state, postcardId)),
    featureWorldPostcard: (postcardId: WorldPostcardId | null) =>
      mutate((state) => featureWorldPostcard(state, postcardId)),
    acknowledgeSisterScene: (sceneId: SisterSceneId) =>
      mutate((state) => acknowledgeSisterScene(state, sceneId)),
    launchMajorExpedition: () =>
      mutate(
        completeMajorExpedition,
        (previous, next) =>
          recordPlaytestMajorExpeditionAttempt(previous, next)
      ),
    completeWatershed: (
      onAfter?: (previous: GameState, next: GameState) => void
    ) => {
      const completed = completeWatershed(game);
      recordPlaytestWatershedAttempt(game, completed);
      if (completed === game) return;
      const next = syncAchievements(completed);
      recordPlaytestStateTransition(game, next);
      setGame(next);
      onAfter?.(game, next);
    },
    chooseFirstRoute: (routeId: RouteId) =>
      mutate((state) => chooseFirstRoute(state, routeId)),
    resetWatershedGeneration: () => mutate(resetWatershedGeneration),
    purchaseMemoryPrimerUpgrade: (upgradeId: RouteMemoryUpgradeId) =>
      mutate((state) => purchaseMemoryPrimerUpgrade(state, upgradeId)),
    purchaseWatershedUpgrade: (upgradeId: WatershedUpgradeId) =>
      mutate((state) => purchaseWatershedUpgrade(state, upgradeId)),
    purchaseWatershedSeal: (sealId: WatershedSealId) =>
      mutate((state) => purchaseWatershedSeal(state, sealId)),
    purchaseSignalArchiveRecord: (recordId: SignalArchiveRecordId) =>
      mutate((state) => purchaseSignalArchiveRecord(state, recordId)),
    startRainlineCondition: (conditionId: RainlineConditionId) =>
      mutate((state) => startRainlineCondition(state, conditionId)),
    dismissOfflineReport: () => mutate(dismissOfflineReport),
    save,
    exportSave,
    importSavePayload,
    load,
    newGame
  };
}

function getCoreUsefulPartsBatchCount(
  state: GameState,
  selectedRoute: RouteId
): number {
  return getUsefulPartsBatchPlan(state, getRunObjective(state), {
    selectedRouteId: selectedRoute
  }).batches;
}

function getCoreUsefulSupplyBatchCount(
  state: GameState,
  selectedRoute: RouteId
): number {
  return getUsefulSupplyBatchPlan(state, getRunObjective(state), {
    selectedRouteId: selectedRoute
  }).batches;
}

const STARTER_ROUTE_SET = new Set<RouteId>(STARTER_ROUTE_IDS);

function shouldKeepManualStarterRouteSelection(
  hasStarterRouteCompletion: boolean,
  currentRouteId: RouteId,
  targetRouteId: RouteId
): boolean {
  if (hasStarterRouteCompletion) return false;
  if (currentRouteId === targetRouteId) return false;
  if (!STARTER_ROUTE_SET.has(currentRouteId)) return false;
  if (!STARTER_ROUTE_SET.has(targetRouteId)) return false;
  return true;
}

function hasAnyStarterRouteCompletion(state: GameState): boolean {
  return STARTER_ROUTE_IDS.some(
    (routeId) => (state.prestige.currentRunRouteCompletions[routeId] ?? 0) > 0
  );
}

function withVisitNotificationIfNeeded(
  previous: GameState,
  state: GameState,
  objective: RunObjective
): GameState {
  if (
    state === previous ||
    !objective.id.startsWith("visit_") ||
    !objective.targetBuildingId ||
    previous.buildings[objective.targetBuildingId]?.visited ||
    !state.buildings[objective.targetBuildingId]?.visited
  ) {
    return state;
  }

  return {
    ...state,
    notifications: [
      getQuickAccessUnlockNotification(objective.targetBuildingId),
      ...state.notifications
    ].slice(0, 8)
  };
}

function markBuildingVisitedWithQuickAccess(
  state: GameState,
  buildingId: BuildingId
): GameState {
  const next = markBuildingVisited(state, buildingId);
  if (next === state || state.buildings[buildingId]?.visited) return next;

  return {
    ...next,
    notifications: [
      getQuickAccessUnlockNotification(buildingId),
      ...next.notifications
    ].slice(0, 8)
  };
}

function getQuickAccessUnlockNotification(buildingId: BuildingId): string {
  return `Quick access unlocked: ${BUILDINGS[buildingId].displayName} is now on the bottom bar. Map tracks visited buildings.`;
}

function getDesktopRichPresenceStatus(game: GameState): string {
  const activeRouteId = game.expedition.active ? game.expedition.routeId : null;
  if (activeRouteId) {
    return `Crew beyond the rainline: ${ROUTES[activeRouteId].name}`;
  }

  if (game.prestige.watershed.generation > 0) {
    return `Watershed ${game.prestige.watershed.generation}: rebuilding Rainline Commons`;
  }

  if (game.prestige.runs > 0) {
    return `Route memory run ${game.prestige.runs + 1}`;
  }

  if (game.villageProjects.completedProjectIds.length > 0) {
    return "Turning route finds into civic projects";
  }

  return "Starting Rainline Commons";
}

function isBuildingPanel(panel: ActivePanel | undefined): panel is BuildingId {
  return (
    panel === "greenhouse" ||
    panel === "workshop" ||
    panel === "expedition_gate" ||
    panel === "project_board"
  );
}
