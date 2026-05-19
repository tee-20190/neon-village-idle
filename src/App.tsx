import "./App.css";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, JSX, PointerEvent, RefObject } from "react";
import {
  BUILDING_ORDER,
  BUILDINGS,
  PROJECT_ORDER,
  PROJECTS,
  ROUTE_ORDER,
  ROUTES,
  STARTER_ROUTE_IDS,
  UPGRADE_DEFS
} from "./sim/balance";
import {
  canBuyUpgrade,
  canCompleteVillageProject,
  canStartExpedition,
  getAchievementStatuses,
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  getMajorExpeditionReadiness,
  getQuickbarBuildingIds,
  getRates,
  getRouteChanceRewardPreview,
  getRouteCost,
  getRouteDurationMs,
  getRouteGuaranteedRewardPreview,
  getRouteIntelStatus,
  getRouteLockReason,
  getMiriPanelLines,
  getUsefulPartsBatchPlan,
  getUsefulSupplyBatchPlan,
  getUpgradeEffectPreview,
  getUpgradeCost,
  getWorkshopSmartPressPlan,
  isVillageProjectCompleted
} from "./sim/core";
import type {
  AutomationState,
  GameState,
  CompanionHabitatId,
  PanelId,
  ResourceId,
  RunObjective,
  RouteId,
  SisterSceneId,
  WorldEvidenceId,
  WorldPostcardId,
  UpgradeId
} from "./sim/types";
import { isResourceAtCap } from "./sim/finiteCap";
import { getRoutineRowDescriptors } from "./sim/automation";
import type { ActivePanel } from "./ui/gameController";
import { AtlasPanel } from "./ui/AtlasPanel";
import { FirstRoutePicker } from "./ui/FirstRoutePicker";
import { shouldPromptForFirstRouteAfterWatershed } from "./ui/firstRoutePrompt";
import type { VillageVisualState } from "./village/visualTypes";
import { getVillageVisualTransitionKeys } from "./village/visualState";
import { getCompanionVillagePlaceholders } from "./village/companionPlaceholders";
import {
  getHubZoneForBuilding,
  type HubZoneId
} from "./village/hubZones";
import HubZonePlate, {
  getHubZonePlateState,
  isHubZonePlateZoneId
} from "./village/HubZonePlate";
import { FEATURE_FLAGS } from "./config/featureFlags";
import {
  formatChanceRewards,
  formatCount,
  formatCostList,
  formatCostObject,
  formatExpeditionProgress,
  formatMissingCosts,
  formatNumber as format,
  formatRate,
  formatResourceAmount,
  formatResourceObject,
  formatRewardDefinitions,
  formatTimer,
  getMissingCosts
} from "./ui/format";
import { useGameController } from "./ui/gameController";
import { getDevHubScreenshotParamsFromLocation } from "./ui/qaState";
import CreditsModal from "./ui/CreditsModal";
import { ObjectivePanelMarker } from "./ui/ObjectivePanelMarker";
import TitleScreen from "./ui/TitleScreen";
import {
  Button as ChromeButton,
  LoadingTransition,
  NotificationToast,
  PanelFrame,
  Quickbar as ChromeQuickbar,
  SaveFailedBanner,
  TopBar,
  type ToastContent,
  type TopBarResource
} from "./ui/chrome";
import {
  loadUserSettings,
  normalizeUserSettings,
  saveUserSettings,
  type UserSettings
} from "./ui/settings";
import {
  destroyAudioEngine,
  initAudioEngine,
  playSting,
  setAudioEnabled,
  setMasterVolume,
  setMusicVolume,
  setSfxVolume
} from "./audio/AudioEngine";
import { update as updateAmbientLoops } from "./audio/ambientLoopPlayer";
import { update as updateMusicController } from "./audio/musicController";
import {
  setStingsSuppressed,
  updateStings
} from "./audio/stingPlayer";
import {
  getMajorExpeditionPlanCopy,
  PrestigePanel
} from "./ui/PrestigePanel";
import {
  clearRuntimePlaytestTelemetry,
  createRuntimePlaytestTelemetryExport,
  getRuntimeFirstTenPlaytestSummary,
  getRuntimePlaytestTelemetryEventCount,
  installPlaytestIdleOutTracking,
  isRuntimePlaytestTelemetryEnabled,
  recordPlaytestOwnerMarker
} from "./ui/playtestTelemetry";
import { DispatchLockerPanel } from "./ui/DispatchLockerPanel";
import {
  CommandConsole,
  type CommandConsolePlaytestProbe,
  isCommandConsoleEnabled
} from "./ui/CommandConsole";
import {
  createInterlockProofSnapshot,
  type InterlockProofSnapshot
} from "./ui/interlockProofSnapshot";
import { CompanionHabitatPanel } from "./ui/CompanionHabitatPanel";
import { ProjectBoardPanel } from "./ui/ProjectBoardPanel";
import {
  getDispatchLockerView,
  type DispatchLockerItem
} from "./sim/dropLocker";
import {
  getCompanionHabitatView,
  type CompanionHabitatItem
} from "./sim/companionHabitat";
import {
  CompanionRevealCard,
  DropRevealCard
} from "./ui/RevealCards";
import {
  SisterChainScenelet,
  type SisterSceneletTriggerType
} from "./ui/scenelets/SisterChainScenelet";
import {
  RememberedRoutinesPanel,
  RoutineRow
} from "./ui/RememberedRoutinesPanel";
import { useDialogFocus } from "./ui/useDialogFocus";
import { V15PerfProbe } from "./ui/V15PerfProbe";
import type { CompanionDisplaySlotIndex } from "./sim/companions";
import { getSisterRecognitionView } from "./sim/sisterRecognition";
import { getWorldEvidenceLedgerView } from "./sim/worldEvidence";

type PhaserVillageModule = typeof import("./village/PhaserVillage");

type RevealCardMount =
  | {
      readonly id: string;
      readonly type: "drop";
      readonly item: DispatchLockerItem;
    }
  | {
      readonly id: string;
      readonly type: "companion";
      readonly item: CompanionHabitatItem;
    };

type RevealCardMountInput =
  | {
      readonly type: "drop";
      readonly item: DispatchLockerItem;
    }
  | {
      readonly type: "companion";
      readonly item: CompanionHabitatItem;
    };

type SisterSceneletMount = {
  readonly id: string;
  readonly sceneId: SisterSceneId;
  readonly triggerType: SisterSceneletTriggerType;
  readonly title: string;
  readonly line: string;
  readonly audioCueKey: string;
};

let phaserVillageModulePromise: Promise<PhaserVillageModule> | null = null;

function loadPhaserVillage(): Promise<PhaserVillageModule> {
  phaserVillageModulePromise ??= import("./village/PhaserVillage");
  return phaserVillageModulePromise;
}

const PhaserVillage = lazy(loadPhaserVillage);

if (typeof window !== "undefined" && import.meta.env.MODE !== "test") {
  void loadPhaserVillage();
}

const RESOURCE_ICON_URLS = {
  biomass: new URL("../visuals/generated/icons/biomass.svg", import.meta.url).href,
  parts: new URL("../visuals/generated/icons/parts.svg", import.meta.url).href,
  supplies: new URL("../visuals/generated/icons/supplies.svg", import.meta.url).href,
  scrap: new URL("../visuals/generated/icons/scrap.svg", import.meta.url).href,
  routeData: new URL("../visuals/generated/icons/route_data.svg", import.meta.url).href,
  blueprints: new URL("../visuals/generated/icons/blueprints.svg", import.meta.url).href,
  routeMemory: new URL("../visuals/generated/icons/route_memory.svg", import.meta.url).href
} as const;

const ROUTE_ART_URLS = {
  market_alley_ruins: new URL(
    "../visuals/generated/runtime/route_market_alley_ruins_720.jpg",
    import.meta.url
  ).href,
  rooftop_scrapline: new URL(
    "../visuals/generated/runtime/route_canal_relay_rooftops_720.jpg",
    import.meta.url
  ).href,
  flooded_server_farm: new URL(
    "../visuals/generated/runtime/route_flooded_server_farm_720.jpg",
    import.meta.url
  ).href,
  canal_relay_rooftops: new URL(
    "../visuals/generated/runtime/route_canal_relay_rooftops_720.jpg",
    import.meta.url
  ).href,
  neon_drain_switchyard: new URL(
    "../visuals/generated/runtime/route_neon_drain_switchyard_720.jpg",
    import.meta.url
  ).href,
  old_arcology_door: new URL(
    "../visuals/generated/runtime/route_old_arcology_door_720.jpg",
    import.meta.url
  ).href,
  signal_lantern_causeway: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  mirror_lane_underpass: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  stormglass_transit_yard: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  aqueduct_signal_spine: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  blackout_market_roofs: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  civic_pumpworks_gallery: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  sump_orchard_walkway: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  kettle_bridge_service: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  lamplit_ticket_hall: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  dripline_observatory_steps: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href,
  north_pump_causeway: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href
} as const satisfies Record<RouteId, string>;

const UI_ART_URLS = {
  noExpedition: new URL(
    "../visuals/generated/runtime/ui_no_expedition_512.jpg",
    import.meta.url
  ).href,
  rainlineMap: new URL(
    "../visuals/generated/runtime/rainline_map_960.jpg",
    import.meta.url
  ).href
} as const;

const BRAND_ART_URLS = {
  neonVillageLogo: new URL(
    "../visuals/generated/runtime/neon_village_logo_720.png",
    import.meta.url
  ).href
} as const;

const BUILDING_ART_URLS = {
  greenhouse: new URL(
    "../visuals/generated/buildings/sprites/glowhouse_t1.png",
    import.meta.url
  ).href,
  greenhouseSkylights: new URL(
    "../visuals/generated/runtime/glowhouse_skylights_512.webp",
    import.meta.url
  ).href,
  workshop: new URL(
    "../visuals/generated/buildings/sprites/solder_nook_t1.png",
    import.meta.url
  ).href
} as const;

const CEREMONY_ART_URLS = {
  firstLaunch: new URL(
    "../visuals/generated/runtime/ceremony_first_launch_1280.jpg",
    import.meta.url
  ).href,
  return: new URL(
    "../visuals/generated/runtime/ceremony_return_1280.jpg",
    import.meta.url
  ).href
} as const;

const CEREMONY_VIDEO_URLS = {
  gateDispatch: new URL(
    "../visuals/generated/video/vid_gate_dispatch.webm",
    import.meta.url
  ).href
} as const;

type MajorExpeditionCeremonyState = {
  readonly kind: "first-launch" | "return";
  readonly routeMemoryReward: number;
};

declare global {
  interface Window {
    __NEON_INTERLOCK_PROOF_SNAPSHOT__?: InterlockProofSnapshot;
    __NEON_PRINT_INTERLOCK_PROOF__?: () => InterlockProofSnapshot;
  }
}

export type CoreLoopActionId = "grow" | "convert" | "pack" | "dispatch";

export type CoreLoopActionDescriptor = {
  readonly id: CoreLoopActionId;
  readonly label: string;
  readonly helper: string;
  readonly enabled: boolean;
  readonly active: boolean;
  readonly requirement?: string;
};

type CoreActionFeedbackState = {
  readonly id: number;
  readonly action: CoreLoopActionId;
};

const PANEL_LABELS: Record<
  Exclude<ActivePanel, null>,
  { eyebrow: string; title: string }
> = {
  greenhouse: {
    eyebrow: "Building",
    title: BUILDINGS.greenhouse.displayName
  },
  workshop: {
    eyebrow: "Building",
    title: BUILDINGS.workshop.displayName
  },
  expedition_gate: {
    eyebrow: "Building",
    title: BUILDINGS.expedition_gate.displayName
  },
  project_board: {
    eyebrow: "Village Project",
    title: "Project Board"
  },
  map: {
    eyebrow: "Fast Access",
    title: "Village Map"
  },
  prestige: {
    eyebrow: "Major Expedition",
    title: "Major Expedition"
  },
  miri: {
    eyebrow: "NPC",
    title: "Miri"
  },
  atlas: {
    eyebrow: "Rainline Atlas",
    title: "Rainline Atlas"
  }
};

function getRouteTimingNote(game: GameState, routeId: RouteId): string | null {
  if (isVillageProjectCompleted(game, "rig-lantern-gate-beacon")) {
    return "Lantern Gate Beacon active: this timer is shortened by cleaner routing.";
  }

  if (routeId === "neon_drain_switchyard") {
    return "Map the Switchyard pins this route to the commons board.";
  }

  return null;
}

function getAffordableProjectCount(game: GameState): number {
  return PROJECT_ORDER.filter((projectId) =>
    canCompleteVillageProject(game, projectId)
  ).length;
}

function getProjectBoardBadgeCount(game: GameState): number {
  return Math.max(
    0,
    getAffordableProjectCount(game) -
      game.onboarding.dismissedPanelBadgeCounts.project_board
  );
}

function getTopBarResources(game: GameState): TopBarResource[] {
  return ([
    ["biomass", "Bio"],
    ["parts", "Parts"],
    ["supplies", "Sup"],
    ["scrap", "Scrap"],
    ["routeData", "Data"]
  ] as const).map(([resourceId, shortLabel]) => ({
    id: resourceId,
    label: resourceId === "routeData" ? "Route Data" : resourceId,
    shortLabel,
    value: formatResourceAmount(resourceId, game.resources[resourceId]),
    iconUrl: RESOURCE_ICON_URLS[resourceId],
    state: isResourceAtCap(resourceId, game.resources[resourceId])
      ? "capped"
      : "rest"
  }));
}

export function getCoreLoopActions(
  game: GameState,
  objective: RunObjective,
  selectedRoute: RouteId
): CoreLoopActionDescriptor[] {
  const routeId = shouldUseSelectedStarterRoute(
    game,
    selectedRoute,
    objective.targetRouteId
  )
    ? selectedRoute
    : objective.targetRouteId ?? selectedRoute;
  const biomassToPartsPlan = getUsefulPartsBatchPlan(game, objective, {
    selectedRouteId: routeId
  });
  const partsToSuppliesPlan = getUsefulSupplyBatchPlan(game, objective, {
    selectedRouteId: routeId
  });
  const routeCost = getRouteCost(game, routeId);
  const routeCostList = Object.entries(routeCost).map(([resource, amount]) => ({
    resource: resource as ResourceId,
    amount: amount ?? 0
  }));
  const missingRouteCosts = getMissingCosts(game.resources, routeCostList);
  const canDispatch =
    !game.expedition.active && canStartExpedition(game, routeId);
  const growIsActive =
    objective.id === "visit_greenhouse" || objective.id === "grow_biomass";
  const convertIsActive =
    objective.id === "visit_workshop" || objective.id === "craft_parts";
  const packIsActive = objective.id === "craft_supplies";
  const dispatchIsActive =
    objective.id === "visit_expedition_gate" ||
    objective.id === "first_market_run" ||
    objective.id === "dispatch_route" ||
    objective.id === "active_expedition";
  const firstGrowAvailable = game.onboarding.firstActionAt.greenhouse === null;

  return [
    {
      id: "grow",
      label: "Grow",
      helper: firstGrowAvailable
        ? "Start the Glowhouse"
        : growIsActive
          ? "Biomass is filling"
          : "Glowhouse running",
      enabled: firstGrowAvailable || objective.id === "visit_greenhouse",
      active: growIsActive,
      requirement:
        !firstGrowAvailable && growIsActive && objective.missingRequirement
          ? `Need ${objective.missingRequirement}`
          : undefined
    },
    {
      id: "convert",
      label: "Convert",
      helper: biomassToPartsPlan.enabled
        ? biomassToPartsPlan.reason
        : "Needs biomass",
      enabled: biomassToPartsPlan.enabled,
      active: convertIsActive,
      requirement:
        biomassToPartsPlan.enabled
          ? undefined
          : biomassToPartsPlan.reason
    },
    {
      id: "pack",
      label: "Pack",
      helper: partsToSuppliesPlan.enabled
        ? partsToSuppliesPlan.reason
        : "Needs parts",
      enabled: partsToSuppliesPlan.enabled,
      active: packIsActive,
      requirement:
        partsToSuppliesPlan.enabled
          ? undefined
          : partsToSuppliesPlan.reason
    },
    {
      id: "dispatch",
      label: "Dispatch",
      helper: game.expedition.active
        ? "Route in progress"
        : canDispatch
          ? ROUTES[routeId].name
          : "Needs supplies",
      enabled: canDispatch,
      active: dispatchIsActive,
      requirement:
        game.expedition.active || missingRouteCosts.length === 0
          ? undefined
          : `Need ${formatMissingCosts(missingRouteCosts)}`
    }
  ];
}

const STARTER_ROUTE_SET = new Set<RouteId>(STARTER_ROUTE_IDS);

function shouldUseSelectedStarterRoute(
  game: GameState,
  selectedRoute: RouteId,
  objectiveRouteId: RouteId | undefined
): boolean {
  if (!objectiveRouteId) return false;
  if (selectedRoute === objectiveRouteId) return false;
  if (!STARTER_ROUTE_SET.has(selectedRoute)) return false;
  if (!STARTER_ROUTE_SET.has(objectiveRouteId)) return false;
  return STARTER_ROUTE_IDS.every(
    (routeId) => (game.prestige.currentRunRouteCompletions[routeId] ?? 0) <= 0
  );
}

function isLegacyHubFallbackEnabled(): boolean {
  if (!import.meta.env.DEV) return false;
  const params = new URLSearchParams(window.location.search);
  return (
    params.get("legacyHub") === "1" ||
    window.localStorage.getItem("NEON_VILLAGE_LEGACY_HUB") === "1"
  );
}

function isDevFirstRoutePickerOpen(): boolean {
  if (!import.meta.env.DEV) return false;
  return new URLSearchParams(window.location.search).get("qaModal") === "first-route-picker";
}

function isCommandConsolePlaytestProbeEnabled(): boolean {
  if (import.meta.env.MODE === "test") return false;
  return new URLSearchParams(window.location.search).get("playtestProbe") === "1";
}

function isInterlockProofDebugEnabled(): boolean {
  if (!import.meta.env.DEV || typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return params.get("commandConsole") === "1" && params.get("debug") === "1";
}

function getRouteArtStyle(routeId: RouteId) {
  return {
    backgroundImage: `url(${ROUTE_ART_URLS[routeId]})`
  };
}

function downloadTextFile(
  filename: string,
  payload: string,
  mimeType: string
): void {
  const blob = new Blob([payload], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function App() {
  const commandConsoleEnabled = isCommandConsoleEnabled();
  const controller = useGameController({
    onExpeditionStarted: () => playAudioSting("sfx_expedition_depart"),
    onExpeditionCompleted: () => playAudioSting("sfx_expedition_return")
  });
  const [titleScreenVisible, setTitleScreenVisible] = useState<boolean>(
    FEATURE_FLAGS.enableTitleScreen &&
      !controller.isDevQaState &&
      !commandConsoleEnabled
  );
  const [newGameConfirmOpen, setNewGameConfirmOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [dismissedRouteReturnKey, setDismissedRouteReturnKey] = useState<
    string | null
  >(null);
  const [saveTransferMessage, setSaveTransferMessage] = useState<string | null>(
    null
  );
  const [userSettings, setUserSettings] = useState<UserSettings>(() =>
    loadUserSettings()
  );
  const [majorExpeditionCeremony, setMajorExpeditionCeremony] =
    useState<MajorExpeditionCeremonyState | null>(null);
  const [firstRoutePickerOpen, setFirstRoutePickerOpen] = useState(
    isDevFirstRoutePickerOpen
  );
  const [chromeToasts, setChromeToasts] = useState<ToastContent[]>([]);
  const [revealCards, setRevealCards] = useState<RevealCardMount[]>([]);
  const [sisterScenelets, setSisterScenelets] = useState<SisterSceneletMount[]>(
    []
  );
  const [coreFeedback, setCoreFeedback] =
    useState<CoreActionFeedbackState | null>(null);
  const [playtestProbeVersion, setPlaytestProbeVersion] = useState(0);
  const [playtestTelemetryDump, setPlaytestTelemetryDump] = useState<string | null>(
    null
  );
  const importSaveInputRef = useRef<HTMLInputElement>(null);
  const audioVisualStateRef = useRef<VillageVisualState | null>(null);
  const activeSisterSceneletIdsRef = useRef<Set<SisterSceneId>>(new Set());
  const coreFeedbackIdRef = useRef(0);
  const {
    game,
    activePanel,
    selectedRoute,
    rates,
    availableRoutes,
    villageVisualState,
    activeExpedition,
    expeditionRoute,
    runObjective
  } = controller;
  const achievementStatuses = getAchievementStatuses(game);
  const unlockedAchievementCount = achievementStatuses.filter(
    (achievement) => achievement.unlocked
  ).length;
  const latestRouteReturnSummary = getLatestRouteReturnSummary(
    game.notifications,
    runObjective,
    selectedRoute
  );
  const visibleRouteReturnSummary =
    latestRouteReturnSummary?.key === dismissedRouteReturnKey
      ? null
      : latestRouteReturnSummary;
  const companionPlaceholders = useMemo(
    () => getCompanionVillagePlaceholders(game),
    [game]
  );
  const legacyHubEnabled = isLegacyHubFallbackEnabled();
  const hubScreenshotParams = useMemo(
    () => getDevHubScreenshotParamsFromLocation(),
    []
  );
  const displayedHubZoneId = hubScreenshotParams?.zoneId ?? game.currentZoneId;
  const displayedReducedMotion =
    hubScreenshotParams?.reducedMotion ?? userSettings.reducedMotion;
  const hubZonePlateStateOverride = hubScreenshotParams?.plateState ?? null;
  const launchMajorExpeditionWithCeremony = () => {
    const routeMemoryReward =
      getMajorExpeditionReadiness(game).rewardPreview.find(
        (reward) => reward.resource === "routeMemory"
      )?.amount ?? 0;
    setMajorExpeditionCeremony({
      kind: game.prestige.runs === 0 ? "first-launch" : "return",
      routeMemoryReward
    });
    controller.launchMajorExpedition();
  };
  const completeWatershedWithFirstRoutePrompt = () => {
    controller.completeWatershed((previous, next) => {
      if (shouldPromptForFirstRouteAfterWatershed(previous, next)) {
        setFirstRoutePickerOpen(true);
      }
    });
  };
  const exportSaveFile = () => {
    const saveExport = controller.exportSave();
    downloadTextFile(
      saveExport.filename,
      saveExport.payload,
      saveExport.mimeType
    );
    setSaveTransferMessage("Save file exported.");
  };
  const exportPlaytestTelemetryFile = () => {
    const telemetryExport = createRuntimePlaytestTelemetryExport({
      game,
      activePanel,
      selectedRoute,
      reducedMotion: userSettings.reducedMotion
    });
    downloadTextFile(
      telemetryExport.filename,
      telemetryExport.payload,
      telemetryExport.mimeType
    );
    setSaveTransferMessage("Playtest telemetry exported.");
    setPlaytestProbeVersion((version) => version + 1);
  };
  const copyPlaytestTelemetryToClipboard = async () => {
    const telemetryExport = createRuntimePlaytestTelemetryExport({
      game,
      activePanel,
      selectedRoute,
      reducedMotion: userSettings.reducedMotion
    });
    try {
      await navigator.clipboard.writeText(telemetryExport.payload);
      setSaveTransferMessage("Playtest telemetry copied.");
    } catch {
      setSaveTransferMessage("Playtest telemetry copy failed.");
    }
    setPlaytestProbeVersion((version) => version + 1);
  };
  const showPlaytestTelemetryDump = () => {
    const telemetryExport = createRuntimePlaytestTelemetryExport({
      game,
      activePanel,
      selectedRoute,
      reducedMotion: userSettings.reducedMotion
    });
    setPlaytestTelemetryDump(telemetryExport.payload);
    setSaveTransferMessage("Playtest telemetry shown.");
    setPlaytestProbeVersion((version) => version + 1);
  };
  const clearPlaytestTelemetryFile = () => {
    clearRuntimePlaytestTelemetry();
    setPlaytestTelemetryDump(null);
    setSaveTransferMessage("Playtest telemetry cleared.");
    setPlaytestProbeVersion((version) => version + 1);
  };
  const importSaveFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    try {
      controller.importSavePayload(await file.text());
      setSaveTransferMessage("Save imported from file.");
      setSettingsOpen(false);
    } catch {
      setSaveTransferMessage("Import failed. Choose a Neon Village save file.");
    } finally {
      event.currentTarget.value = "";
    }
  };
  const ambientCuesSuppressed = Boolean(
    newGameConfirmOpen ||
      game.offlineReport ||
      majorExpeditionCeremony ||
      firstRoutePickerOpen ||
      sisterScenelets.length > 0
  );
  useEffect(() => {
    if (!FEATURE_FLAGS.enableAudioEngine) return;
    initAudioEngine();
    return () => {
      destroyAudioEngine();
    };
  }, []);

  useEffect(() => installPlaytestIdleOutTracking(), []);

  useEffect(() => {
    if (!titleScreenVisible) return;
    void loadPhaserVillage();
  }, [titleScreenVisible]);

  useEffect(() => {
    if (!FEATURE_FLAGS.enableAudioEngine) return;
    applyAudioSettings(userSettings);
  }, [userSettings]);

  useEffect(() => {
    const previousVisualState = audioVisualStateRef.current;
    const activeTransitionKeys = previousVisualState
      ? getVillageVisualTransitionKeys(previousVisualState, villageVisualState)
      : [];
    audioVisualStateRef.current = villageVisualState;

    if (import.meta.env.MODE === "test" || !FEATURE_FLAGS.enableAudioEngine) {
      return;
    }

    const visualStateForAudio =
      activeTransitionKeys.length > 0
        ? { ...villageVisualState, activeTransitionKeys }
        : villageVisualState;
    if (FEATURE_FLAGS.enableCueStings) {
      updateStings(activeTransitionKeys);
    }
    if (FEATURE_FLAGS.enableAmbientLoops) {
      updateAmbientLoops(visualStateForAudio.ambience.activeAmbientLoops);
      updateMusicController(visualStateForAudio, game, {
        currentZoneId: game.currentZoneId,
        modalSuppressed: ambientCuesSuppressed,
        reducedMotion: userSettings.reducedMotion
      });
    }
  }, [ambientCuesSuppressed, game, userSettings.reducedMotion, villageVisualState]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (!settingsOpen && !activePanel) return;
      event.preventDefault();
      closeChromeOverlays();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePanel, settingsOpen]);

  const updateUserSettings = (patch: Partial<UserSettings>) => {
    setUserSettings((current) => {
      const next = normalizeUserSettings({ ...current, ...patch });
      saveUserSettings(next);
      return next;
    });
  };
  const playtestTelemetryControls = isRuntimePlaytestTelemetryEnabled()
    ? {
        eventCount: getRuntimePlaytestTelemetryEventCount(),
        onExportTelemetry: exportPlaytestTelemetryFile,
        onCopyTelemetry: copyPlaytestTelemetryToClipboard,
        onShowTelemetry: showPlaytestTelemetryDump,
        onClearTelemetry: clearPlaytestTelemetryFile
      }
    : null;
  const commandConsolePlaytestProbe = useMemo<CommandConsolePlaytestProbe | null>(
    () =>
      commandConsoleEnabled &&
      isCommandConsolePlaytestProbeEnabled() &&
      isRuntimePlaytestTelemetryEnabled()
        ? {
            summary: getRuntimeFirstTenPlaytestSummary(game),
            onMarkWaiting: () => {
              recordPlaytestOwnerMarker("waiting_feeling", game);
              setPlaytestProbeVersion((version) => version + 1);
            },
            onMarkFloodedReward: () => {
              recordPlaytestOwnerMarker("flooded_reward", game);
              setPlaytestProbeVersion((version) => version + 1);
            },
            onMarkFloodedPunishment: () => {
              recordPlaytestOwnerMarker("flooded_punishment", game);
              setPlaytestProbeVersion((version) => version + 1);
            },
            onExportTelemetry: exportPlaytestTelemetryFile,
            onCopyTelemetry: copyPlaytestTelemetryToClipboard,
            onShowTelemetry: showPlaytestTelemetryDump,
            telemetryDump: playtestTelemetryDump,
            onResetRun: () => {
              clearRuntimePlaytestTelemetry();
              setPlaytestTelemetryDump(null);
              controller.newGame();
              setDismissedRouteReturnKey(null);
              setNewGameConfirmOpen(false);
              setSettingsOpen(false);
              setCreditsOpen(false);
              setFirstRoutePickerOpen(false);
              setSaveTransferMessage("Playtest run reset.");
              setPlaytestProbeVersion((version) => version + 1);
            }
          }
        : null,
    [commandConsoleEnabled, controller, game, playtestProbeVersion, playtestTelemetryDump]
  );
  useEffect(() => {
    if (!commandConsoleEnabled || !isInterlockProofDebugEnabled()) return;

    const printSnapshot = () => {
      const snapshot = createInterlockProofSnapshot(
        game,
        selectedRoute,
        "command-console-debug"
      );
      window.__NEON_INTERLOCK_PROOF_SNAPSHOT__ = snapshot;
      console.log("[interlock-proof]", JSON.stringify(snapshot, null, 2));
      return snapshot;
    };

    window.__NEON_PRINT_INTERLOCK_PROOF__ = printSnapshot;
    printSnapshot();
  }, [commandConsoleEnabled, game, selectedRoute]);
  const dismissTitleWithNewVillage = () => {
    controller.newGame();
    setSettingsOpen(false);
    setCreditsOpen(false);
    setTitleScreenVisible(false);
  };
  const dismissTitleWithContinue = () => {
    controller.load();
    setSettingsOpen(false);
    setCreditsOpen(false);
    setTitleScreenVisible(false);
  };
  const activateRunObjective = () => {
    controller.activateObjective(runObjective);
    if (runObjective.id === "choose_first_route") {
      setFirstRoutePickerOpen(true);
    }
  };
  const triggerCoreFeedback = (action: CoreLoopActionId) => {
    if (displayedReducedMotion) return;
    coreFeedbackIdRef.current += 1;
    setCoreFeedback({ id: coreFeedbackIdRef.current, action });
  };
  const handleCoreLoopAction = (action: CoreLoopActionId) => {
    closeChromeOverlays();
    triggerCoreFeedback(action);
    switch (action) {
      case "grow":
        controller.pressCoreGrow();
        return;
      case "convert":
        controller.pressCoreConvertParts();
        return;
      case "pack":
        controller.pressCorePackSupplies();
        return;
      case "dispatch":
        controller.startCoreDispatch(selectedRoute);
        return;
    }
  };
  const closeChromeOverlays = () => {
    if (settingsOpen) {
      setSettingsOpen(false);
      return;
    }
    if (activePanel) {
      controller.openPanel(null);
    }
  };
  const handleFramePointerDown = (event: PointerEvent<HTMLElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (
      target.closest(
        [
          ".panel",
          ".settings-menu",
          ".quickbar",
          ".core-action-hotspot",
          ".objective-strip",
          ".modal-scrim",
          ".chrome-toast-stack",
          ".reveal-card-stack",
          ".sister-scenelet-stack"
        ].join(",")
      )
    ) {
      return;
    }
    closeChromeOverlays();
  };
  const dismissChromeToast = (id: string) => {
    setChromeToasts((current) => current.filter((toast) => toast.id !== id));
  };
  const pushChromeToast = (toast: Omit<ToastContent, "id">) => {
    const id = `${toast.type}-${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}`;
    setChromeToasts((current) => [{ ...toast, id }, ...current].slice(0, 3));
  };
  const dismissRevealCard = (id: string) => {
    setRevealCards((current) => current.filter((card) => card.id !== id));
  };
  const pushRevealCard = (card: RevealCardMountInput) => {
    const id = `${card.type}-card-${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}`;
    const nextCard: RevealCardMount =
      card.type === "drop"
        ? { id, type: "drop", item: card.item }
        : { id, type: "companion", item: card.item };
    setRevealCards((current) => [nextCard, ...current].slice(0, 2));
  };
  const dismissSisterScenelet = (id: string) => {
    setSisterScenelets((current) => {
      const scenelet = current.find((scene) => scene.id === id);
      if (scenelet) {
        activeSisterSceneletIdsRef.current.delete(scenelet.sceneId);
      }
      return current.filter((scene) => scene.id !== id);
    });
  };
  const pushSisterScenelet = (
    scenelet: Omit<SisterSceneletMount, "id">
  ): boolean => {
    if (activeSisterSceneletIdsRef.current.has(scenelet.sceneId)) {
      return false;
    }
    activeSisterSceneletIdsRef.current.add(scenelet.sceneId);
    const id = `${scenelet.sceneId}-scenelet-${Date.now()}-${Math.random()
      .toString(16)
      .slice(2)}`;
    setSisterScenelets((current) => [{ ...scenelet, id }, ...current].slice(0, 1));
    return true;
  };
  const handleDropRevealEvent = (instanceId: number) => {
    const item = getDispatchLockerView(game).revealQueue.find(
      (queued) => queued.instance.instanceId === instanceId
    );
    if (item) {
      pushRevealCard({ type: "drop", item });
    }
    pushChromeToast({
      type: "drop",
      eyebrow: "Drop",
      heading: "the locker brought something back.",
      body: item?.definition.name ?? `Route find ${instanceId}`,
      audioCueKey: "sfx_drop_reveal"
    });
  };
  const handleCompanionRevealEvent = (instanceId: number) => {
    const item = getCompanionHabitatView(game).revealQueue.find(
      (queued) => queued.instance.instanceId === instanceId
    );
    if (item) {
      pushRevealCard({ type: "companion", item });
    }
    pushChromeToast({
      type: "companion",
      eyebrow: "Companion",
      heading: "the habitat has a new resident.",
      body: item?.definition.name ?? `Companion ${instanceId}`,
      audioCueKey: "sfx_companion_reveal"
    });
  };
  const handleAcknowledgeSisterScene = (sceneId: SisterSceneId) => {
    const scene = getSisterRecognitionView(game).sceneRows.find(
      (row) => row.id === sceneId && row.status === "pending"
    );
    if (scene) {
      const mounted = pushSisterScenelet({
        sceneId: scene.id,
        triggerType: scene.triggerType,
        title: scene.title,
        line: scene.line,
        audioCueKey: scene.audioCueKey
      });
      if (!mounted) return;
      pushChromeToast({
        type: "sister",
        eyebrow: "Sister",
        heading: "the dock raised a lantern.",
        body: scene.title,
        audioCueKey: scene.audioCueKey
      });
    }
    controller.acknowledgeSisterScene(sceneId);
  };
  const handleAcknowledgeWorldEvidence = (evidenceId: WorldEvidenceId) => {
    const row = getWorldEvidenceLedgerView(game).evidenceRows.find(
      (evidence) => evidence.id === evidenceId
    );
    pushChromeToast({
      type: "evidence",
      eyebrow: "Evidence",
      heading: "the atlas filed a new proof.",
      body: row?.title ?? evidenceId
    });
    controller.acknowledgeWorldEvidence(evidenceId);
  };
  const handleAcknowledgeWorldPostcard = (postcardId: WorldPostcardId) => {
    const row = getWorldEvidenceLedgerView(game).postcardRows.find(
      (postcard) => postcard.id === postcardId
    );
    pushChromeToast({
      type: "evidence",
      eyebrow: "Postcard",
      heading: "the atlas pinned a route postcard.",
      body: row?.title ?? postcardId
    });
    controller.acknowledgeWorldPostcard(postcardId);
  };
  useEffect(() => {
    if (chromeToasts.length === 0) return;
    const delayMs = userSettings.reducedMotion ? 3200 : 5200;
    const timers = chromeToasts.map((toast) =>
      window.setTimeout(() => dismissChromeToast(toast.id), delayMs)
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [chromeToasts, userSettings.reducedMotion]);
  useEffect(() => {
    if (revealCards.length === 0) return;
    const delayMs = userSettings.reducedMotion ? 3600 : 6200;
    const timers = revealCards.map((card) =>
      window.setTimeout(() => dismissRevealCard(card.id), delayMs)
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [revealCards, userSettings.reducedMotion]);
  useEffect(() => {
    if (sisterScenelets.length === 0) return;
    const delayMs = userSettings.reducedMotion ? 3200 : 5200;
    const timers = sisterScenelets.map((scenelet) =>
      window.setTimeout(() => dismissSisterScenelet(scenelet.id), delayMs)
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [sisterScenelets, userSettings.reducedMotion]);
  useEffect(() => {
    if (!coreFeedback) return;
    const timer = window.setTimeout(() => setCoreFeedback(null), 900);
    return () => window.clearTimeout(timer);
  }, [coreFeedback]);
  useEffect(() => {
    if (
      import.meta.env.MODE === "test" ||
      !FEATURE_FLAGS.enableAudioEngine ||
      !FEATURE_FLAGS.enableCueStings
    ) {
      return;
    }
    setStingsSuppressed(ambientCuesSuppressed);
  }, [ambientCuesSuppressed]);

  if (titleScreenVisible) {
    return (
      <>
        <TitleScreen
          reducedMotion={userSettings.reducedMotion}
          onNewVillage={dismissTitleWithNewVillage}
          onContinue={dismissTitleWithContinue}
          onSettings={() => setSettingsOpen(true)}
          onCredits={() => {
            setSettingsOpen(false);
            setCreditsOpen(true);
          }}
        />
        {settingsOpen && (
          <div className="title-settings-layer">
            <div className="settings-menu">
              <SettingsPopover
                achievementStatuses={achievementStatuses}
                unlockedAchievementCount={unlockedAchievementCount}
                importSaveInputRef={importSaveInputRef}
                saveTransferMessage={saveTransferMessage}
                playtestTelemetry={playtestTelemetryControls}
                userSettings={userSettings}
                onExportSave={exportSaveFile}
                onImportSave={importSaveFile}
                onUpdateUserSettings={updateUserSettings}
                onClose={() => setSettingsOpen(false)}
                onOpenNewGameConfirm={() => {
                  setSettingsOpen(false);
                  setNewGameConfirmOpen(true);
                }}
              />
            </div>
          </div>
        )}
        {creditsOpen && <CreditsModal onClose={() => setCreditsOpen(false)} />}
        {newGameConfirmOpen && (
          <NewGameConfirmationModal
            onCancel={() => setNewGameConfirmOpen(false)}
            onConfirm={dismissTitleWithNewVillage}
          />
        )}
      </>
    );
  }

  if (commandConsoleEnabled) {
    return (
      <main className="shell">
        <CommandConsole
          game={game}
          objective={runObjective}
          activePanel={activePanel}
          selectedRoute={selectedRoute}
          availableRoutes={availableRoutes}
          routeReturnSummary={visibleRouteReturnSummary}
          playtestProbe={commandConsolePlaytestProbe}
          reducedMotion={displayedReducedMotion}
          onOpenPanel={controller.openPanel}
          onCoreAction={(action) => handleCoreLoopAction(action)}
          onActivateObjective={activateRunObjective}
          onSelectRoute={controller.selectRoute}
          onStartRoute={() => controller.startCoreDispatch(selectedRoute)}
          onSignalCrew={controller.pressSignalCrew}
          onBuyUpgrade={controller.buyUpgrade}
          onCompleteProject={controller.completeProject}
          onSelectDrop={controller.selectDropInstance}
          onEquipDrop={controller.equipDropInstance}
          onEquipGearwellItem={controller.equipGearwellItem}
          onPressureAssistPress={controller.pressureAssistPress}
          onUpgradePumphouseValve={controller.upgradePumphouseValve}
          onSetChargeSpendMode={controller.setChargeSpendMode}
          onAcknowledgeDropReveal={controller.acknowledgeDropReveal}
          onAcknowledgeAllDropReveals={controller.acknowledgeAllDropReveals}
          village={
            <Suspense
              fallback={
                <div className="command-console-village-loading">
                  <LoadingTransition reducedMotion={displayedReducedMotion} />
                </div>
              }
            >
              <PhaserVillage
                visualState={villageVisualState}
                onVisitBuilding={controller.visitBuilding}
                onTalkToNpc={controller.talkToMiri}
                onOpenAtlas={() => controller.openPanel("atlas")}
                onEnterZone={controller.enterHubZone}
                currentZoneId={displayedHubZoneId}
                companionPlaceholders={companionPlaceholders}
                reducedMotion={displayedReducedMotion}
                ambientCuesSuppressed={ambientCuesSuppressed}
                worldPromptsSuppressed
                legacyHub={legacyHubEnabled}
                hubZonePlateStateOverride={hubZonePlateStateOverride}
              />
            </Suspense>
          }
        />
        <V15PerfProbe />
      </main>
    );
  }

  return (
    <main className="shell">
      <section
        className={[
          "game-frame",
          activePanel ? "panel-open" : "",
          settingsOpen ? "settings-open" : "",
          displayedReducedMotion ? "reduced-motion" : ""
        ]
          .filter(Boolean)
          .join(" ")}
        aria-label="Neon village"
        onPointerDown={handleFramePointerDown}
      >
        <Suspense
          fallback={
            <div
              className="village-canvas"
              data-current-zone={displayedHubZoneId}
              data-legacy-hub={legacyHubEnabled ? "true" : "false"}
            >
              <div className="village-stage">
                {FEATURE_FLAGS.enableRainlinePlateV1 &&
                isHubZonePlateZoneId(displayedHubZoneId) ? (
                  <HubZonePlate
                    zoneId={displayedHubZoneId}
                    state={
                      hubZonePlateStateOverride ??
                      getHubZonePlateState(
                        displayedHubZoneId,
                        villageVisualState,
                        displayedReducedMotion
                      )
                    }
                    reducedMotion={displayedReducedMotion}
                  />
                ) : null}
                <LoadingTransition reducedMotion={displayedReducedMotion} />
              </div>
            </div>
          }
        >
          <PhaserVillage
            visualState={villageVisualState}
            onVisitBuilding={controller.visitBuilding}
            onTalkToNpc={controller.talkToMiri}
            onOpenAtlas={() => controller.openPanel("atlas")}
            onEnterZone={controller.enterHubZone}
            currentZoneId={displayedHubZoneId}
            companionPlaceholders={companionPlaceholders}
            reducedMotion={displayedReducedMotion}
            ambientCuesSuppressed={ambientCuesSuppressed}
            worldPromptsSuppressed
            legacyHub={legacyHubEnabled}
            hubZonePlateStateOverride={hubZonePlateStateOverride}
          />
        </Suspense>

        <CoreActionHotspot
          game={game}
          objective={runObjective}
          selectedRoute={selectedRoute}
          onAction={handleCoreLoopAction}
        />
        <CoreActionFeedback feedback={coreFeedback} />

        <TopBar
          className="top-bar"
          eyebrow="Rainline Watershed"
          title="Rainline Commons"
          brandLogoUrl={BRAND_ART_URLS.neonVillageLogo}
          resources={getTopBarResources(game)}
          actions={
            <div className="save-cluster">
              <div className="settings-menu">
                <ChromeButton
                  variant="tertiary"
                  aria-expanded={settingsOpen}
                  aria-label="Menu"
                  title="Menu"
                  onClick={() => setSettingsOpen((open) => !open)}
                >
                  Menu
                </ChromeButton>
                {settingsOpen && (
                  <SettingsPopover
                    achievementStatuses={achievementStatuses}
                    unlockedAchievementCount={unlockedAchievementCount}
                    importSaveInputRef={importSaveInputRef}
                    saveTransferMessage={saveTransferMessage}
                    playtestTelemetry={playtestTelemetryControls}
                    userSettings={userSettings}
                    onExportSave={exportSaveFile}
                    onImportSave={importSaveFile}
                    onUpdateUserSettings={updateUserSettings}
                    onClose={() => setSettingsOpen(false)}
                    onOpenNewGameConfirm={() => {
                      setSettingsOpen(false);
                      setNewGameConfirmOpen(true);
                    }}
                  />
                )}
              </div>
            </div>
          }
        />

        {chromeToasts.length > 0 && (
          <div className="chrome-toast-stack" aria-label="Notifications">
            {chromeToasts.map((toast) => (
              <NotificationToast
                key={toast.id}
                toast={toast}
                reducedMotion={userSettings.reducedMotion}
                onDismiss={dismissChromeToast}
              />
            ))}
          </div>
        )}

        {revealCards.length > 0 && (
          <div className="reveal-card-stack" aria-label="Reveal cards">
            {revealCards.map((card) =>
              card.type === "drop" ? (
                <DropRevealCard
                  key={card.id}
                  item={card.item}
                  reducedMotion={userSettings.reducedMotion}
                  onAcknowledge={() => {
                    controller.acknowledgeDropReveal(card.item.instance.instanceId);
                    dismissRevealCard(card.id);
                  }}
                />
              ) : (
                <CompanionRevealCard
                  key={card.id}
                  item={card.item}
                  reducedMotion={userSettings.reducedMotion}
                  onAcknowledge={() => {
                    controller.acknowledgeCompanionReveal(
                      card.item.instance.instanceId
                    );
                    dismissRevealCard(card.id);
                  }}
                />
              )
            )}
          </div>
        )}

        {sisterScenelets.length > 0 && (
          <div className="sister-scenelet-stack" aria-label="Sister scenelets">
            {sisterScenelets.map((scenelet) => (
              <SisterChainScenelet
                key={scenelet.id}
                sceneId={scenelet.sceneId}
                triggerType={scenelet.triggerType}
                title={scenelet.title}
                line={scenelet.line}
                audioCueKey={scenelet.audioCueKey}
                reducedMotion={userSettings.reducedMotion}
                onDismiss={() => dismissSisterScenelet(scenelet.id)}
              />
            ))}
          </div>
        )}

        <ObjectiveStrip
          objective={runObjective}
          onActivate={activateRunObjective}
        />

        <MiriChip objective={runObjective} onTalk={controller.talkToMiri} />

        <CoreLoopRail
          game={game}
          objective={runObjective}
          selectedRoute={selectedRoute}
          onAction={handleCoreLoopAction}
        />

        <Quickbar
          game={game}
          activePanel={activePanel}
          currentZoneId={game.currentZoneId}
          legacyHub={legacyHubEnabled}
          onOpen={controller.openPanel}
          onEnterZone={controller.enterHubZone}
        />

        <StatusDock
          visualState={villageVisualState}
          expeditionRoute={expeditionRoute}
          expeditionRemaining={activeExpedition?.remainingMs ?? 0}
          expeditionDuration={activeExpedition?.durationMs ?? 0}
          notifications={game.notifications}
        />

        {activePanel && (
          <PanelFrame
            key={activePanel}
            className={`panel panel-${activePanel}`}
            eyebrow={PANEL_LABELS[activePanel].eyebrow}
            title={PANEL_LABELS[activePanel].title}
            breadcrumb={`rainline / ${activePanel.replaceAll("_", " ")}`}
            onClose={() => controller.openPanel(null)}
          >
            <PanelObjectiveBridge
              activePanel={activePanel}
              objective={runObjective}
              onOpen={controller.openPanel}
            />

            {visibleRouteReturnSummary && (
              <RouteReturnSummaryCard
                summary={visibleRouteReturnSummary}
                activePanel={activePanel}
                onDismiss={() =>
                  setDismissedRouteReturnKey(visibleRouteReturnSummary.key)
                }
                onOpen={controller.openPanel}
              />
            )}

            {activePanel === "greenhouse" && (
              <GreenhousePanel
                game={game}
                objective={runObjective}
                onPressGrow={controller.pressGlowhouseBiomass}
                onBuy={controller.buyUpgrade}
                onSelectCompanion={controller.selectCompanionInstance}
                onDisplayCompanion={controller.displayCompanionInSlot}
                onRemoveDisplayedCompanion={
                  controller.removeCompanionFromDisplaySlot
                }
                onSelectCompanionHabitat={controller.selectCompanionHabitat}
                onAcknowledgeCompanionReveal={
                  controller.acknowledgeCompanionReveal
                }
                onAcknowledgeAllCompanionReveals={
                  controller.acknowledgeAllCompanionReveals
                }
                onCompanionRevealEvent={handleCompanionRevealEvent}
                reducedMotion={userSettings.reducedMotion}
              />
            )}

            {activePanel === "workshop" && (
              <WorkshopPanel
                game={game}
                objective={runObjective}
                onConvertBiomassToParts={controller.convertBiomassToParts}
                onConvertPartsToSupplies={controller.convertPartsToSupplies}
                onPressSmartPlan={controller.pressWorkshopSmartPlan}
                onSetAutomation={controller.setAutomationConfig}
                onBuy={controller.buyUpgrade}
              />
            )}

            {activePanel === "expedition_gate" && (
              <ExpeditionPanel
                game={game}
                objective={runObjective}
                selectedRoute={selectedRoute}
                availableRoutes={availableRoutes}
                onSelectRoute={controller.selectRoute}
                onSetAutomation={controller.setAutomationConfig}
                onStart={controller.startSelectedExpedition}
                onOpenPrestige={() => controller.openPanel("prestige")}
                onSelectDrop={controller.selectDropInstance}
                onEquipDrop={controller.equipDropInstance}
                onAcknowledgeDropReveal={controller.acknowledgeDropReveal}
                onAcknowledgeAllDropReveals={controller.acknowledgeAllDropReveals}
                onDropRevealEvent={handleDropRevealEvent}
                reducedMotion={userSettings.reducedMotion}
              />
            )}

            {activePanel === "project_board" && (
              <ProjectBoardPanel
                game={game}
                highlightedProjectId={runObjective.targetProjectId}
                objectiveActionLabel={runObjective.actionLabel}
                onComplete={controller.completeProject}
              />
            )}

            {activePanel === "map" && (
              <MapPanel
                game={game}
                legacyHub={legacyHubEnabled}
                onOpen={controller.openPanel}
                onEnterZone={controller.enterHubZone}
              />
            )}

            {activePanel === "prestige" && (
              <PrestigePanel
                game={game}
                objective={runObjective}
                onPrestige={launchMajorExpeditionWithCeremony}
                onCompleteWatershed={completeWatershedWithFirstRoutePrompt}
                onPurchaseMemoryUpgrade={controller.purchaseMemoryPrimerUpgrade}
                onPurchaseWatershedSeal={controller.purchaseWatershedSeal}
                onPurchaseSignalArchiveRecord={
                  controller.purchaseSignalArchiveRecord
                }
                onStartRainlineCondition={controller.startRainlineCondition}
              />
            )}

            {activePanel === "miri" && <MiriDialogPanel game={game} />}

            {activePanel === "atlas" && (
              <AtlasPanel
                game={game}
                onPickFirstRoute={() => setFirstRoutePickerOpen(true)}
                onAcknowledgeEvidence={handleAcknowledgeWorldEvidence}
                onAcknowledgePostcard={handleAcknowledgeWorldPostcard}
                onFeaturePostcard={controller.featureWorldPostcard}
                onAcknowledgeSisterScene={handleAcknowledgeSisterScene}
                reducedMotion={userSettings.reducedMotion}
              />
            )}
          </PanelFrame>
        )}

        <V15PerfProbe />

        {newGameConfirmOpen && (
          <NewGameConfirmationModal
            onCancel={() => setNewGameConfirmOpen(false)}
            onConfirm={() => {
              controller.newGame();
              setNewGameConfirmOpen(false);
            }}
          />
        )}

        {game.offlineReport && (
          <OfflineReportModal
            summary={game.offlineReport.summary}
            onDismiss={controller.dismissOfflineReport}
          />
        )}

        {majorExpeditionCeremony && (
          <MajorExpeditionCeremonyModal
            ceremony={majorExpeditionCeremony}
            playVideo={
              userSettings.ceremonyVideo && !userSettings.reducedMotion
            }
            onDismiss={() => setMajorExpeditionCeremony(null)}
          />
        )}

        {firstRoutePickerOpen && (
          <FirstRoutePicker
            game={game}
            onConfirm={(routeId) => {
              controller.chooseFirstRoute(routeId);
              setFirstRoutePickerOpen(false);
            }}
            onSkip={() => setFirstRoutePickerOpen(false)}
          />
        )}
      </section>
    </main>
  );
}

type PlaytestTelemetryMenuControls = {
  readonly eventCount: number;
  readonly onExportTelemetry: () => void;
  readonly onCopyTelemetry: () => void;
  readonly onShowTelemetry: () => void;
  readonly onClearTelemetry: () => void;
};

function SettingsPopover({
  achievementStatuses,
  unlockedAchievementCount,
  importSaveInputRef,
  saveTransferMessage,
  playtestTelemetry,
  userSettings,
  onExportSave,
  onImportSave,
  onUpdateUserSettings,
  onClose,
  onOpenNewGameConfirm
}: {
  achievementStatuses: ReturnType<typeof getAchievementStatuses>;
  unlockedAchievementCount: number;
  importSaveInputRef: RefObject<HTMLInputElement | null>;
  saveTransferMessage: string | null;
  playtestTelemetry: PlaytestTelemetryMenuControls | null;
  userSettings: UserSettings;
  onExportSave: () => void;
  onImportSave: (event: ChangeEvent<HTMLInputElement>) => void | Promise<void>;
  onUpdateUserSettings: (patch: Partial<UserSettings>) => void;
  onClose: () => void;
  onOpenNewGameConfirm: () => void;
}) {
  return (
    <div className="settings-popover" role="menu">
      <div className="settings-popover-header">
        <strong>Menu</strong>
        <button
          type="button"
          className="icon-button"
          aria-label="Close settings"
          title="Close"
          onClick={onClose}
        >
          X
        </button>
      </div>
      <button
        className="settings-utility-action"
        role="menuitem"
        onClick={onExportSave}
      >
        <span className="menu-label">Export Save</span>
        <span className="menu-detail">Download a backup file</span>
      </button>
      <button
        className="settings-utility-action"
        role="menuitem"
        onClick={() => importSaveInputRef.current?.click()}
      >
        <span className="menu-label">Import Save</span>
        <span className="menu-detail">Restore from a backup file</span>
      </button>
      <input
        ref={importSaveInputRef}
        className="visually-hidden"
        type="file"
        accept=".json,application/json"
        aria-label="Import save file"
        onChange={onImportSave}
      />
      {playtestTelemetry && (
        <>
          <button
            className="settings-utility-action"
            role="menuitem"
            onClick={playtestTelemetry.onExportTelemetry}
          >
            <span className="menu-label">Export Playtest JSON</span>
            <span className="menu-detail">
              Local dev log, {playtestTelemetry.eventCount} events
            </span>
          </button>
          <button
            className="settings-utility-action"
            role="menuitem"
            onClick={playtestTelemetry.onCopyTelemetry}
          >
            <span className="menu-label">Copy Playtest JSON</span>
            <span className="menu-detail">Clipboard fallback for local dev log</span>
          </button>
          <button
            className="settings-utility-action"
            role="menuitem"
            onClick={playtestTelemetry.onShowTelemetry}
          >
            <span className="menu-label">Show Playtest JSON</span>
            <span className="menu-detail">Visible fallback for local dev log</span>
          </button>
          <button
            className="settings-utility-action"
            role="menuitem"
            onClick={playtestTelemetry.onClearTelemetry}
          >
            <span className="menu-label">Clear Playtest Log</span>
            <span className="menu-detail">Reset local telemetry only</span>
          </button>
        </>
      )}
      {saveTransferMessage && (
        saveTransferMessage.toLowerCase().includes("failed") ? (
          <SaveFailedBanner
            title="Save transfer failed"
            detail={saveTransferMessage}
          />
        ) : (
          <p className="settings-message" role="status">
            {saveTransferMessage}
          </p>
        )
      )}
      <details className="achievement-menu" aria-label="Achievements">
        <summary>
          <span>Achievements</span>
          <strong>
            {unlockedAchievementCount}/{achievementStatuses.length}
          </strong>
        </summary>
        <ul>
          {achievementStatuses.map((achievement) => (
            <li
              key={achievement.id}
              className={achievement.unlocked ? "unlocked" : ""}
            >
              <span>{achievement.unlocked ? "Earned" : "Locked"}</span>
              <strong>{achievement.unlocked ? achievement.name : "Hidden"}</strong>
              <small>
                {achievement.unlocked
                  ? achievement.description
                  : "Reveal this by reaching it in play."}
              </small>
            </li>
          ))}
        </ul>
      </details>
      <label className="settings-toggle">
        <input
          type="checkbox"
          checked={userSettings.reducedMotion}
          onChange={(event) =>
            onUpdateUserSettings({
              reducedMotion: event.currentTarget.checked
            })
          }
        />
        <span>
          <strong>Reduced Motion</strong>
          <small>Hold still effects and village pulses</small>
        </span>
      </label>
      <label className="settings-toggle">
        <input
          type="checkbox"
          checked={userSettings.ceremonyVideo}
          onChange={(event) =>
            onUpdateUserSettings({
              ceremonyVideo: event.currentTarget.checked
            })
          }
        />
        <span>
          <strong>Ceremony Video</strong>
          <small>Play the gate loop during departures</small>
        </span>
      </label>
      {FEATURE_FLAGS.enableAudioEngine && (
        <>
          <label className="settings-toggle">
            <input
              aria-label="Audio"
              type="checkbox"
              checked={userSettings.audioEnabled}
              onChange={(event) =>
                onUpdateUserSettings({
                  audioEnabled: event.currentTarget.checked
                })
              }
            />
            <span>
              <strong>Audio</strong>
              <small>{getSettingsAudioStatus(userSettings)}</small>
            </span>
          </label>
          <label className="settings-slider">
            <span>
              <strong>Master</strong>
              <small>{userSettings.masterVolume}</small>
            </span>
            <input
              aria-label="Master"
              type="range"
              min="0"
              max="100"
              step="1"
              value={userSettings.masterVolume}
              onChange={(event) =>
                onUpdateUserSettings({
                  masterVolume: Number(event.currentTarget.value)
                })
              }
            />
          </label>
          <label className="settings-slider">
            <span>
              <strong>Music</strong>
              <small>{userSettings.musicVolume}</small>
            </span>
            <input
              aria-label="Music"
              type="range"
              min="0"
              max="100"
              step="1"
              value={userSettings.musicVolume}
              onChange={(event) =>
                onUpdateUserSettings({
                  musicVolume: Number(event.currentTarget.value)
                })
              }
            />
          </label>
          <label className="settings-slider">
            <span>
              <strong>SFX</strong>
              <small>{userSettings.sfxVolume}</small>
            </span>
            <input
              aria-label="SFX"
              type="range"
              min="0"
              max="100"
              step="1"
              value={userSettings.sfxVolume}
              onChange={(event) =>
                onUpdateUserSettings({
                  sfxVolume: Number(event.currentTarget.value)
                })
              }
            />
          </label>
        </>
      )}
      <button
        className="danger-action"
        role="menuitem"
        onClick={onOpenNewGameConfirm}
      >
        <span className="menu-label">New Game</span>
        <span className="menu-detail">Reset this local save</span>
      </button>
    </div>
  );
}

function getSettingsAudioStatus(settings: UserSettings): string {
  if (!settings.audioEnabled) return "Muted";
  if (settings.masterVolume <= 0 || (settings.musicVolume <= 0 && settings.sfxVolume <= 0)) {
    return "Volume is down";
  }
  return "Audio starts after first click";
}

function applyAudioSettings(settings: UserSettings): void {
  setAudioEnabled(settings.audioEnabled);
  setMasterVolume(settings.masterVolume);
  setMusicVolume(settings.musicVolume);
  setSfxVolume(settings.sfxVolume);
}

function playAudioSting(stingId: string): void {
  if (
    import.meta.env.MODE === "test" ||
    !FEATURE_FLAGS.enableAudioEngine ||
    !FEATURE_FLAGS.enableCueStings
  ) {
    return;
  }
  playSting(stingId);
}

function MajorExpeditionCeremonyModal({
  ceremony,
  playVideo,
  onDismiss
}: {
  ceremony: MajorExpeditionCeremonyState;
  playVideo: boolean;
  onDismiss: () => void;
}) {
  const dialogRef = useRef<HTMLElement | null>(null);
  useDialogFocus(dialogRef, onDismiss);
  const isFirstLaunch = ceremony.kind === "first-launch";
  const title = isFirstLaunch
    ? "The first crew crosses the rainline"
    : "The crew brings the route home";
  const body = isFirstLaunch
    ? "Rainline Commons gathers at the Lantern Gate while Miri reads the route marks aloud and the crew carries the village plan into the old city."
    : "Wet coats, humming drone packs, and new route memory return to the commons. The next run starts with a better map of what held.";
  const imageUrl = isFirstLaunch
    ? CEREMONY_ART_URLS.firstLaunch
    : CEREMONY_ART_URLS.return;
  const videoUrl = isFirstLaunch ? CEREMONY_VIDEO_URLS.gateDispatch : null;

  return (
    <div className="major-ceremony-scrim" role="presentation">
      <section
        ref={dialogRef}
        className="major-ceremony-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="major-ceremony-title"
        tabIndex={-1}
      >
        <span
          className="major-ceremony-art"
          style={{ backgroundImage: `url(${imageUrl})` }}
          aria-hidden="true"
        />
        {videoUrl && playVideo && (
          <video
            className="major-ceremony-video"
            autoPlay
            loop
            muted
            playsInline
            poster={imageUrl}
            aria-hidden="true"
          >
            <source src={videoUrl} type="video/webm" />
          </video>
        )}
        <div className="major-ceremony-copy">
          <div className="eyebrow">Major Expedition</div>
          <h2 id="major-ceremony-title">{title}</h2>
          <p>{body}</p>
          <div className="major-ceremony-reward">
            <span>Route memory returned</span>
            <strong>
              {formatResourceAmount(
                "routeMemory",
                ceremony.routeMemoryReward
              )}
            </strong>
          </div>
          <button className="primary-action" onClick={onDismiss}>
            Return to the commons
          </button>
        </div>
      </section>
    </div>
  );
}

function OfflineReportModal({
  summary,
  onDismiss
}: {
  summary: string;
  onDismiss: () => void;
}) {
  const dialogRef = useRef<HTMLElement | null>(null);
  useDialogFocus(dialogRef, onDismiss);
  return (
    <div className="modal-scrim" role="presentation">
      <section
        ref={dialogRef}
        className="confirmation-modal offline-report-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="offline-report-title"
        tabIndex={-1}
      >
        <div className="eyebrow">While you were away</div>
        <h2 id="offline-report-title">Commons catchup</h2>
        <p>{summary}</p>
        <div className="confirmation-actions single-action">
          <button className="primary-action" onClick={onDismiss}>
            Back to the commons
          </button>
        </div>
      </section>
    </div>
  );
}

function NewGameConfirmationModal({
  onCancel,
  onConfirm
}: {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialogRef = useRef<HTMLElement | null>(null);
  useDialogFocus(dialogRef, onCancel);
  return (
    <div className="modal-scrim" role="presentation">
      <section
        ref={dialogRef}
        className="confirmation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-game-confirm-title"
        tabIndex={-1}
      >
        <div className="eyebrow">New Game</div>
        <h2 id="new-game-confirm-title">Wake the village from the beginning?</h2>
        <p>
          The lanterns go dark, this local save is cleared, and Rainline Commons
          starts again at the first Glowhouse visit.
        </p>
        <p>
          Route memory, projects, expeditions, quick access, and stored
          resources return to the opening state.
        </p>
        <div className="confirmation-actions">
          <button className="secondary-action" onClick={onCancel}>
            Keep current run
          </button>
          <button className="primary-action danger-action" onClick={onConfirm}>
            Begin again
          </button>
        </div>
      </section>
    </div>
  );
}

export function ResourceStrip({
  game,
  rates
}: {
  game: GameState;
  rates: ReturnType<typeof getRates>;
}) {
  const growthMetric = getLightRateMetric(rates, "Growth");

  return (
    <div
      className="resource-strip"
      aria-label="Resources"
      tabIndex={0}
    >
      <Metric
        label="Biomass"
        shortLabel="Bio"
        value={formatResourceAmount("biomass", game.resources.biomass)}
        atCap={isResourceAtCap("biomass", game.resources.biomass)}
        hint={
          isResourceAtCap("biomass", game.resources.biomass)
            ? "Village capacity reached"
            : null
        }
        iconUrl={RESOURCE_ICON_URLS.biomass}
      />
      <Metric
        label="Parts"
        shortLabel="Parts"
        value={formatResourceAmount("parts", game.resources.parts)}
        atCap={isResourceAtCap("parts", game.resources.parts)}
        hint={
          isResourceAtCap("parts", game.resources.parts)
            ? "Village capacity reached"
            : null
        }
        iconUrl={RESOURCE_ICON_URLS.parts}
      />
      <Metric
        label="Supplies"
        shortLabel="Sup"
        value={formatResourceAmount("supplies", game.resources.supplies)}
        atCap={isResourceAtCap("supplies", game.resources.supplies)}
        hint={
          isResourceAtCap("supplies", game.resources.supplies)
            ? "Village capacity reached"
            : null
        }
        iconUrl={RESOURCE_ICON_URLS.supplies}
      />
      <Metric
        label="Scrap"
        shortLabel="Scrap"
        value={formatResourceAmount("scrap", game.resources.scrap)}
        atCap={isResourceAtCap("scrap", game.resources.scrap)}
        hint={
          isResourceAtCap("scrap", game.resources.scrap)
            ? "Village capacity reached"
            : null
        }
        iconUrl={RESOURCE_ICON_URLS.scrap}
      />
      <Metric
        label="Route Data"
        shortLabel="Data"
        value={formatResourceAmount("routeData", game.resources.routeData)}
        atCap={isResourceAtCap("routeData", game.resources.routeData)}
        hint={
          isResourceAtCap("routeData", game.resources.routeData)
            ? "Village capacity reached"
            : null
        }
        iconUrl={RESOURCE_ICON_URLS.routeData}
      />
      <Metric
        label="Blueprints"
        shortLabel="Plans"
        value={formatResourceAmount("blueprints", game.resources.blueprints)}
        atCap={isResourceAtCap("blueprints", game.resources.blueprints)}
        hint={
          isResourceAtCap("blueprints", game.resources.blueprints)
            ? "Village capacity reached"
            : null
        }
        iconUrl={RESOURCE_ICON_URLS.blueprints}
      />
      <Metric
        label="Route Memory"
        shortLabel="Memory"
        value={formatResourceAmount("routeMemory", game.resources.routeMemory)}
        atCap={isResourceAtCap("routeMemory", game.resources.routeMemory)}
        hint={
          isResourceAtCap("routeMemory", game.resources.routeMemory)
            ? "Village capacity reached"
            : null
        }
        iconUrl={RESOURCE_ICON_URLS.routeMemory}
      />
      <Metric
        label={growthMetric.label}
        value={growthMetric.value}
        hint={growthMetric.hint}
      />
    </div>
  );
}

function ObjectiveStrip({
  objective,
  onActivate
}: {
  objective: RunObjective;
  onActivate: () => void;
}) {
  const showObjectiveButton = !isCoreLoopObjective(objective);
  const progressPercent = objective.progress
    ? Math.min(
        100,
        Math.max(
          0,
          (objective.progress.current /
            Math.max(1, objective.progress.required)) *
            100
        )
      )
    : null;

  return (
    <aside className="objective-strip" aria-label="Next commons step">
      <div>
        <div className="eyebrow">Run Objective</div>
        <strong>{objective.title}</strong>
        <span>Next: {getObjectiveStripNextLabel(objective)}</span>
        {objective.missingRequirement && (
          <small className="objective-missing">
            Needs {objective.missingRequirement}
          </small>
        )}
        {objective.progress && progressPercent !== null && (
          <div className="objective-progress">
            <div>
              <span>{objective.progress.label}</span>
              <strong>
                {formatObjectiveProgress(objective)}
              </strong>
            </div>
            <div className="objective-progress-track" aria-hidden="true">
              <i style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        )}
      </div>
      {showObjectiveButton && (
        <button disabled={!objective.targetPanel} onClick={onActivate}>
          {getObjectiveActionLabel(objective)}
        </button>
      )}
    </aside>
  );
}

function isCoreLoopObjective(objective: RunObjective): boolean {
  return (
    objective.id === "visit_greenhouse" ||
    objective.id === "grow_biomass" ||
    objective.id === "visit_workshop" ||
    objective.id === "craft_parts" ||
    objective.id === "craft_supplies" ||
    objective.id === "visit_expedition_gate" ||
    objective.id === "first_market_run" ||
    objective.id === "dispatch_route" ||
    objective.id === "active_expedition"
  );
}

function getObjectiveStripNextLabel(objective: RunObjective): string {
  if (objective.id === "visit_greenhouse" || objective.id === "grow_biomass") {
    return "Grow";
  }
  if (objective.id === "visit_workshop" || objective.id === "craft_parts") {
    return "Convert";
  }
  if (objective.id === "craft_supplies") return "Pack";
  if (
    objective.id === "visit_expedition_gate" ||
    objective.id === "first_market_run" ||
    objective.id === "dispatch_route" ||
    objective.id === "active_expedition"
  ) {
    return "Dispatch";
  }
  return getObjectiveActionLabel(objective);
}

function getActiveCoreLoopActionId(objective: RunObjective): CoreLoopActionId | null {
  if (objective.id === "visit_greenhouse" || objective.id === "grow_biomass") {
    return "grow";
  }
  if (objective.id === "visit_workshop" || objective.id === "craft_parts") {
    return "convert";
  }
  if (objective.id === "craft_supplies") return "pack";
  if (
    objective.id === "visit_expedition_gate" ||
    objective.id === "first_market_run" ||
    objective.id === "dispatch_route" ||
    objective.id === "active_expedition"
  ) {
    return "dispatch";
  }
  return null;
}

function CoreActionHotspot({
  game,
  objective,
  selectedRoute,
  onAction
}: {
  game: GameState;
  objective: RunObjective;
  selectedRoute: RouteId;
  onAction: (action: CoreLoopActionId) => void;
}) {
  const actions = getCoreLoopActions(game, objective, selectedRoute);
  const action = actions.find((candidate) => candidate.active);
  if (!action) return null;

  return (
    <button
      type="button"
      className={[
        "core-action-hotspot",
        action.enabled ? "enabled" : "locked"
      ]
        .filter(Boolean)
        .join(" ")}
      data-action={action.id}
      disabled={!action.enabled}
      title={action.requirement ?? action.helper}
      onClick={() => onAction(action.id)}
    >
      <i aria-hidden="true" />
      <span>{getCoreLoopHotspotLabel(action.id)}</span>
      <small>{action.requirement ?? action.helper}</small>
    </button>
  );
}

function getCoreLoopHotspotLabel(action: CoreLoopActionId): string {
  switch (action) {
    case "grow":
      return "Grow";
    case "convert":
      return "Convert";
    case "pack":
      return "Pack";
    case "dispatch":
      return "Dispatch";
  }
}

export function CoreLoopRail({
  game,
  objective,
  selectedRoute,
  onAction
}: {
  game: GameState;
  objective: RunObjective;
  selectedRoute: RouteId;
  onAction: (action: CoreLoopActionId) => void;
}) {
  const actions = getCoreLoopActions(game, objective, selectedRoute);

  return (
    <nav className="core-loop-rail" aria-label="First idle loop">
      <span className="core-loop-rail-label">Actions</span>
      {actions.map((action, index) => (
        <button
          key={action.id}
          type="button"
          className={[
            "core-loop-step",
            action.active ? "active" : "",
            action.enabled ? "enabled" : "locked"
          ]
            .filter(Boolean)
            .join(" ")}
          data-action={action.id}
          disabled={!action.enabled}
          aria-current={action.active ? "step" : undefined}
          title={action.requirement ?? action.helper}
          onClick={() => onAction(action.id)}
        >
          <span className="core-loop-index">{index + 1}</span>
          <strong>{action.label}</strong>
          <small>{action.requirement ?? action.helper}</small>
        </button>
      ))}
    </nav>
  );
}

function MiriChip({
  objective,
  onTalk
}: {
  objective: RunObjective;
  onTalk: () => void;
}) {
  return (
    <button className="miri-chip" type="button" onClick={onTalk}>
      <span className="miri-chip-avatar" aria-hidden="true">M</span>
      <span>
        <strong>Miri</strong>
        <small>{getMiriChipLine(objective)}</small>
      </span>
    </button>
  );
}

function getMiriChipLine(objective: RunObjective): string {
  switch (objective.id) {
    case "visit_greenhouse":
    case "grow_biomass":
      return "Press the lit Grow action.";
    case "visit_workshop":
    case "craft_parts":
      return "Turn biomass into parts.";
    case "craft_supplies":
      return "Pack parts for the gate.";
    case "visit_expedition_gate":
    case "first_market_run":
    case "dispatch_route":
      return "Supplies are ready to send.";
    case "active_expedition":
      return "Crew is out past the lamps.";
    default:
      return objective.title;
  }
}

function CoreActionFeedback({
  feedback
}: {
  feedback: CoreActionFeedbackState | null;
}) {
  if (!feedback) return null;

  return (
    <div
      key={feedback.id}
      className="core-action-feedback"
      data-action={feedback.action}
      aria-hidden="true"
    >
      <i />
      <span>{getCoreFeedbackLabel(feedback.action)}</span>
    </div>
  );
}

function getCoreFeedbackLabel(action: CoreLoopActionId): string {
  switch (action) {
    case "grow":
      return "+ biomass";
    case "convert":
      return "parts lit";
    case "pack":
      return "crate packed";
    case "dispatch":
      return "crew out";
  }
}

interface RouteReturnSummary {
  key: string;
  routeName: string;
  rewardLine: string;
  notes: string[];
  firstClear: boolean;
  nextActionLabel: string;
  nextTitle: string;
  nextPanel: RunObjective["targetPanel"];
}

function PanelObjectiveBridge({
  activePanel,
  objective,
  onOpen
}: {
  activePanel: Exclude<ActivePanel, null>;
  objective: RunObjective;
  onOpen: (panel: ActivePanel) => void;
}) {
  const targetPanel = objective.targetPanel ?? null;
  const samePanel = activePanel === targetPanel;

  return (
    <section
      className={[
        "panel-objective-bridge",
        samePanel ? "same-panel" : "cross-panel"
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="Visible next commons step"
    >
      <ObjectivePanelMarker objective={objective} />
      {targetPanel && !samePanel ? (
        <button
          type="button"
          className="secondary-action"
          onClick={() => onOpen(targetPanel)}
        >
          Open {PANEL_LABELS[targetPanel].title}
        </button>
      ) : null}
    </section>
  );
}

function RouteReturnSummaryCard({
  summary,
  activePanel,
  onDismiss,
  onOpen
}: {
  summary: RouteReturnSummary;
  activePanel: Exclude<ActivePanel, null>;
  onDismiss: () => void;
  onOpen: (panel: ActivePanel) => void;
}) {
  const nextActionIsInCurrentPanel =
    summary.nextPanel !== undefined && summary.nextPanel === activePanel;
  return (
    <section className="route-return-summary" aria-label="Latest route return">
      <div className="route-return-summary-header">
        <div>
          <span>{summary.firstClear ? "First clear returned" : "Crew returned"}</span>
          <strong>{summary.routeName}</strong>
          <small>{summary.rewardLine}</small>
        </div>
        <button
          type="button"
          className="icon-button"
          aria-label="Dismiss route return summary"
          title="Dismiss"
          onClick={onDismiss}
        >
          X
        </button>
      </div>
      {summary.notes.length > 0 && (
        <ul>
          {summary.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      <div className="route-return-next">
        <span>Next</span>
        <strong>{summary.nextTitle}</strong>
        {nextActionIsInCurrentPanel ? (
          <small>Use the highlighted step in this panel.</small>
        ) : summary.nextPanel ? (
          <button
            type="button"
            className="secondary-action"
            onClick={() => onOpen(summary.nextPanel!)}
          >
            {summary.nextActionLabel}
          </button>
        ) : null}
      </div>
    </section>
  );
}

export function getLatestRouteReturnSummary(
  notifications: string[],
  objective: RunObjective,
  selectedRoute?: RouteId
): RouteReturnSummary | null {
  const returnIndex = notifications.findIndex((notification) =>
    notification.startsWith("Crew returned from ")
  );
  if (returnIndex < 0) return null;

  const returnLine = notifications[returnIndex];
  const routeMatch = /^Crew returned from ([^:]+):\s*(.+)$/.exec(returnLine);
  const routeName = routeMatch?.[1] ?? "route";
  const rewardLine = routeMatch?.[2] ?? returnLine;
  const baseNotes = notifications
    .slice(returnIndex + 1)
    .filter(isRouteReturnSummaryNote)
    .slice(0, 4);
  const routeCausalityNote = getRouteCausalityNote(
    routeName,
    objective,
    selectedRoute
  );
  const notes =
    routeCausalityNote && !baseNotes.includes(routeCausalityNote)
      ? [routeCausalityNote, ...baseNotes.slice(0, 3)]
      : baseNotes;

  return {
    key: [returnLine, ...notes].join("|"),
    routeName,
    rewardLine,
    notes,
    firstClear: notes.some(
      (note) =>
        note.startsWith("First clear") ||
        note.startsWith("Recovered intel") ||
        note.includes("first clear")
    ),
    nextActionLabel: getObjectiveActionLabel(objective),
    nextTitle: objective.title,
    nextPanel: objective.targetPanel
  };
}

function getRouteCausalityNote(
  returnRouteName: string,
  objective: RunObjective,
  selectedRoute?: RouteId
): string | null {
  const targetRouteId = objective.targetRouteId ?? selectedRoute;
  if (!targetRouteId || !objective.targetProjectId) return null;

  const route = ROUTES[targetRouteId];
  const project = PROJECTS[objective.targetProjectId];
  if (route.name === returnRouteName) {
    return `Route link: ${route.name} feeds ${project.shortName}.`;
  }
  return `Route link: ${returnRouteName} points to ${route.name} for ${project.shortName}.`;
}

function isRouteReturnSummaryNote(notification: string): boolean {
  if (notification.startsWith("Crew returned from ")) return false;
  if (notification.startsWith("Achievement unlocked:")) return false;
  if (notification.includes(" crew rolled out ")) return false;
  if (notification.includes(" crew followed the Lantern Gate beacon ")) {
    return false;
  }
  return (
    notification.startsWith("First clear of ") ||
    notification.startsWith("Route find:") ||
    notification.startsWith("Recovered intel:") ||
    notification.includes(" added to the village route board.") ||
    notification.includes("can now build")
  );
}

function getObjectiveActionLabel(objective: RunObjective): string {
  if (objective.actionLabel) return objective.actionLabel;

  switch (objective.id) {
    case "visit_greenhouse":
      return "Open Grow";
    case "visit_workshop":
      return "Open Solder Nook";
    case "visit_expedition_gate":
      return "Open Lantern Gate";
    case "grow_biomass":
      return "View Glowhouse";
    case "craft_parts":
      return "Press parts";
    case "craft_supplies":
      return "Pack supplies";
    case "first_market_run":
    case "dispatch_route":
      return "Dispatch crew";
    case "active_expedition":
      return "Watch route";
    case "complete_project":
      return "Build project";
    case "launch_major_expedition":
      return "Review departure";
    case "spend_route_memory":
      return "Spend route memory";
    case "study_signal_archive":
      return "Open Signal Archive";
    case "start_rainline_condition":
      return "Open Conditions";
    case "choose_first_route":
      return "Pick first route";
    default:
      break;
  }

  if (objective.targetPanel === "greenhouse") return "View Glowhouse";
  if (objective.targetPanel === "workshop") return "Open Solder Nook";
  if (objective.targetPanel === "expedition_gate") return "Open Lantern Gate";
  if (objective.targetPanel === "project_board") return "Open Project Board";
  if (objective.targetPanel === "prestige") return "Review departure";
  if (objective.targetPanel === "atlas") return "Open Atlas";
  return objective.availableNow === false ? "Review" : "Open";
}

function formatObjectiveProgress(objective: RunObjective): string {
  if (!objective.progress) return "";
  if (objective.id === "active_expedition") {
    return formatExpeditionProgress({
      remainingMs: objective.progress.required - objective.progress.current,
      durationMs: objective.progress.required
    }).remainingLabel;
  }

  const resource = getObjectiveProgressResource(objective);
  if (resource) {
    return `${formatResourceAmount(
      resource,
      objective.progress.current
    )} / ${formatResourceAmount(resource, objective.progress.required)}`;
  }

  return `${format(objective.progress.current)} / ${format(
    objective.progress.required
  )}`;
}

function getObjectiveProgressResource(objective: RunObjective): ResourceId | null {
  const label = objective.progress?.label.toLowerCase() ?? "";
  if (label.includes("biomass")) return "biomass";
  if (label.includes("parts")) return "parts";
  if (label.includes("supplies")) return "supplies";
  if (label.includes("scrap")) return "scrap";
  if (label.includes("route data")) return "routeData";
  if (label.includes("blueprint")) return "blueprints";
  if (label.includes("route memory")) return "routeMemory";
  return null;
}

export function Metric({
  label,
  value,
  shortLabel,
  iconUrl,
  atCap = false,
  hint = null
}: {
  label: string;
  value: string;
  shortLabel?: string;
  iconUrl?: string;
  atCap?: boolean;
  hint?: string | null;
}) {
  return (
    <div
      className={[
        "metric",
        iconUrl ? "metric-with-icon" : "",
        atCap ? "at-cap" : ""
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {iconUrl && <img src={iconUrl} alt="" aria-hidden="true" />}
      <span
        className="metric-label"
        data-short-label={shortLabel ?? label}
        aria-label={shortLabel ? label : undefined}
        title={shortLabel ? label : undefined}
      >
        {shortLabel ?? label}
      </span>
      <strong>{value}</strong>
      {hint ? <small className="metric-hint">{hint}</small> : null}
    </div>
  );
}

function Quickbar({
  game,
  activePanel,
  currentZoneId,
  legacyHub,
  onOpen,
  onEnterZone
}: {
  game: GameState;
  activePanel: ActivePanel;
  currentZoneId: HubZoneId;
  legacyHub: boolean;
  onOpen: (panel: PanelId | "map") => void;
  onEnterZone: (zoneId: HubZoneId) => void;
}) {
  const quickbarIds = getQuickbarBuildingIds(game);
  const projectBoardBadgeCount = getProjectBoardBadgeCount(game);
  if (quickbarIds.length === 0) return null;

  return (
    <ChromeQuickbar
      className="quickbar"
      items={[
        ...quickbarIds.map((id) => {
          const active =
            (legacyHub && activePanel === id) ||
            activePanel === id ||
            (!legacyHub && currentZoneId === getHubZoneForBuilding(id));
          return {
            id,
            label: getQuickbarLabel(id),
            icon: getQuickbarIcon(id),
            title: BUILDINGS[id].displayName,
            state: active ? ("active" as const) : ("rest" as const),
            badge:
              id === "project_board" && projectBoardBadgeCount > 0
                ? projectBoardBadgeCount
                : undefined,
            onClick: () => {
              if (!legacyHub) {
                onEnterZone(getHubZoneForBuilding(id));
              }
              onOpen(id);
            }
          };
        }),
        {
          id: "map",
          label: "Map",
          icon: "M",
          title: "Village Map",
          state: activePanel === "map" ? ("active" as const) : ("rest" as const),
          onClick: () => onOpen("map")
        }
      ]}
    />
  );
}

function getQuickbarLabel(buildingId: PanelId): string {
  switch (buildingId) {
    case "greenhouse":
      return "Glowhouse";
    case "workshop":
      return "Solder";
    case "expedition_gate":
      return "Gate";
    case "project_board":
      return "Projects";
  }
}

function getQuickbarIcon(buildingId: PanelId): string {
  switch (buildingId) {
    case "greenhouse":
      return "◆";
    case "workshop":
      return "◇";
    case "expedition_gate":
      return "△";
    case "project_board":
      return "□";
  }
}

function StatusDock({
  visualState,
  expeditionRoute,
  expeditionRemaining,
  expeditionDuration,
  notifications
}: {
  visualState: VillageVisualState;
  expeditionRoute: (typeof ROUTES)[RouteId] | null;
  expeditionRemaining: number;
  expeditionDuration: number;
  notifications: string[];
}) {
  const expeditionProgress = formatExpeditionProgress({
    remainingMs: expeditionRemaining,
    durationMs: expeditionDuration
  });
  const dockArtUrl = expeditionRoute
    ? ROUTE_ART_URLS[expeditionRoute.id]
    : UI_ART_URLS.noExpedition;
  const hasVisibleReaction = hasVillageReactionBadges(visualState);
  const hasFeed = notifications.some(isHighSignalDockNotification);
  if (!expeditionRoute && !hasVisibleReaction && !hasFeed) return null;

  const ambientCueClassNames = visualState.ambience.activeCueKeys.map(
    (cueKey) => `ambient-cue-${cueKey}`
  );
  return (
    <aside
      className={[
        "status-dock",
        ...ambientCueClassNames,
        visualState.filedArchiveCount > 0 ? "archive-visible" : "",
        visualState.activeConditionCount > 0 ? "condition-active" : "",
        visualState.completedConditionCount > 0 ? "condition-complete" : ""
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {expeditionRoute && (
        <div
          className={[
            "dock-card",
            "expedition-dock-card",
            "active",
            visualState.ambience.cues.crewAlmostHome.active
              ? "cue-crew-almost-home"
              : "",
            visualState.ambience.cues.gateRouteReady.active
              ? "cue-gate-route-ready"
              : ""
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <div
            className="dock-route-art has-video"
            style={{ backgroundImage: `url(${dockArtUrl})` }}
            aria-hidden="true"
          >
            <video
              className="dock-route-video"
              autoPlay
              loop
              muted
              playsInline
              poster={dockArtUrl}
            >
              <source
                src={CEREMONY_VIDEO_URLS.gateDispatch}
                type="video/webm"
              />
            </video>
          </div>
          <div className="dock-route-copy">
            <div className="eyebrow">Active expedition</div>
            <strong>{expeditionRoute.name}</strong>
            <span>{expeditionProgress.remainingLabel}</span>
          </div>
        </div>
      )}
      <VillageReactionBadges visualState={visualState} />
      {hasFeed && (
        <div className="dock-card feed" aria-live="polite">
          <div className="eyebrow">Village Feed</div>
          {notifications.slice(0, 4).map((note, index) => (
            <p key={`${note}-${index}`}>{note}</p>
          ))}
        </div>
      )}
    </aside>
  );
}

function isHighSignalDockNotification(notification: string): boolean {
  return (
    notification.startsWith("Crew returned from ") ||
    notification.startsWith("Route find:") ||
    notification.startsWith("Recovered intel:") ||
    notification.startsWith("Achievement unlocked:") ||
    notification.includes(" upgraded to level ") ||
    notification.includes(" can now build")
  );
}

export interface VillageReactionBadgesProps {
  readonly visualState: VillageVisualState;
}

export function VillageReactionBadges({
  visualState
}: VillageReactionBadgesProps): JSX.Element | null {
  const prestigeActive = hasPrestigeReaction(visualState);
  const hasVisibleReaction = hasVillageReactionBadges(visualState);
  if (!hasVisibleReaction) return null;

  const badges = [
    ["Projects", visualState.completedProjectCount],
    ["Routes", visualState.unlockedRouteCount],
    ["Seals", visualState.purchasedSealCount],
    ["Primers", visualState.purchasedPrimerCount],
    ["Archive", visualState.filedArchiveCount],
    ["Cond.", visualState.activeConditionCount + visualState.completedConditionCount],
    ["Prestige", prestigeActive ? "ON" : "OFF"],
    ["Cues", visualState.ambience.activeCueKeys.length]
  ] as const;

  return (
    <div className="dock-card village-reaction-badges" aria-label="Village reactions">
      <div className="eyebrow">Home Reacts</div>
      <div className="reaction-badge-row">
        {badges.map(([label, value]) => (
          <span
            key={label}
            className={value === 0 || value === "OFF" ? "reaction-badge inactive" : "reaction-badge"}
            aria-label={`${label}: ${value}`}
            title={`${label}: ${value}`}
          >
            <b>{String(value)}</b>
            <small>{label}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

function hasVillageReactionBadges(visualState: VillageVisualState): boolean {
  return (
    visualState.completedProjectCount > 0 ||
    visualState.unlockedRouteCount > 1 ||
    visualState.purchasedSealCount > 0 ||
    visualState.purchasedPrimerCount > 0 ||
    hasPrestigeReaction(visualState)
  );
}

function hasPrestigeReaction(visualState: VillageVisualState): boolean {
  return (
    visualState.prestige.majorExpeditionCompleteThisWatershed ||
    visualState.prestige.firstWatershedComplete
  );
}

export function GreenhousePanel({
  game,
  objective,
  onPressGrow,
  onBuy,
  onSelectCompanion = noopSelectCompanion,
  onDisplayCompanion = noopDisplayCompanion,
  onRemoveDisplayedCompanion = noopRemoveDisplayedCompanion,
  onSelectCompanionHabitat = noopSelectCompanionHabitat,
  onAcknowledgeCompanionReveal = noopAcknowledgeCompanionReveal,
  onAcknowledgeAllCompanionReveals = noopAcknowledgeAllCompanionReveals,
  onCompanionRevealEvent,
  reducedMotion = false
}: {
  game: GameState;
  objective: RunObjective;
  onPressGrow: () => void;
  onBuy: (id: UpgradeId) => void;
  onSelectCompanion?: (instanceId: number | null) => void;
  onDisplayCompanion?: (
    instanceId: number,
    slotIndex: CompanionDisplaySlotIndex
  ) => void;
  onRemoveDisplayedCompanion?: (slotIndex: CompanionDisplaySlotIndex) => void;
  onSelectCompanionHabitat?: (habitat: CompanionHabitatId | "all") => void;
  onAcknowledgeCompanionReveal?: (instanceId: number) => void;
  onAcknowledgeAllCompanionReveals?: () => void;
  onCompanionRevealEvent?: (instanceId: number) => void;
  reducedMotion?: boolean;
}) {
  const rates = getRates(game);
  const productionMetric = getLightRateMetric(rates, "Production");
  const isObjectiveTarget = objective.targetPanel === "greenhouse";
  const needsFirstGrow = game.onboarding.firstActionAt.greenhouse === null;
  const skylightsPatched = isVillageProjectCompleted(
    game,
    "patch-glowhouse-skylights"
  );
  const growOnceButton = needsFirstGrow ? (
    <button
      type="button"
      className={[
        "primary-action",
        isObjectiveTarget ? "objective-target-action" : ""
      ]
        .filter(Boolean)
        .join(" ")}
      aria-current={isObjectiveTarget ? "step" : undefined}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onPressGrow();
      }}
    >
      Grow once
    </button>
  ) : null;
  return (
    <div className="panel-grid">
      {isObjectiveTarget && growOnceButton}
      <div className="panel-stats">
        <Metric
          label="Biomass"
          value={formatResourceAmount("biomass", game.resources.biomass)}
          atCap={isResourceAtCap("biomass", game.resources.biomass)}
          hint={
            isResourceAtCap("biomass", game.resources.biomass)
              ? "Village capacity reached"
              : null
          }
        />
        <Metric
          label={productionMetric.label}
          value={productionMetric.value}
          hint={productionMetric.hint}
        />
      </div>
      {!isObjectiveTarget && growOnceButton}
      <UpgradeCard
        upgradeId="better_grow_lights"
        game={game}
        onClick={() => onBuy("better_grow_lights")}
      />
      <BuildingShowcase
        className={[
          "building-showcase-greenhouse",
          skylightsPatched ? "building-showcase-greenhouse-skylights" : ""
        ]
          .filter(Boolean)
          .join(" ")}
        imageUrl={
          skylightsPatched
            ? BUILDING_ART_URLS.greenhouseSkylights
            : BUILDING_ART_URLS.greenhouse
        }
        state={skylightsPatched ? "skylights-patched" : "baseline"}
      />
      <p className="panel-copy">
        Biomass becomes parts at the Solder Nook, then supplies for the Lantern
        Gate.
      </p>
      <CompanionHabitatPanel
        game={game}
        onSelectCompanion={onSelectCompanion}
        onDisplayCompanion={onDisplayCompanion}
        onRemoveDisplayedCompanion={onRemoveDisplayedCompanion}
        onSelectHabitat={onSelectCompanionHabitat}
        onAcknowledgeReveal={onAcknowledgeCompanionReveal}
        onAcknowledgeAllReveals={onAcknowledgeAllCompanionReveals}
        onCompanionRevealEvent={onCompanionRevealEvent}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}

function noopSelectCompanion(_instanceId: number | null): void {}

function noopDisplayCompanion(
  _instanceId: number,
  _slotIndex: CompanionDisplaySlotIndex
): void {}

function noopRemoveDisplayedCompanion(_slotIndex: CompanionDisplaySlotIndex): void {}

function noopSelectCompanionHabitat(
  _habitat: CompanionHabitatId | "all"
): void {}

function noopAcknowledgeCompanionReveal(_instanceId: number): void {}

function noopAcknowledgeAllCompanionReveals(): void {}

function getLightRateMetric(
  rates: ReturnType<typeof getRates>,
  defaultLabel: string
): { label: string; value: string; hint: string | null } {
  const softCapActive = rates.lightSoftCap.status === "soft-capped";
  return {
    label: softCapActive ? "Effective Light/sec" : defaultLabel,
    value: formatRate(rates.biomassPerSecond, 1),
    hint: softCapActive
      ? `raw ${formatRate(rates.lightSoftCap.rawPerSecond, 1)}`
      : null
  };
}

export function WorkshopPanel({
  game,
  objective,
  onConvertBiomassToParts,
  onConvertPartsToSupplies,
  onPressSmartPlan,
  onSetAutomation,
  onBuy
}: {
  game: GameState;
  objective: RunObjective;
  onConvertBiomassToParts: (batches: number) => void;
  onConvertPartsToSupplies: (batches: number) => void;
  onPressSmartPlan: () => void;
  onSetAutomation?: (patch: Partial<AutomationState>) => void;
  onBuy: (id: UpgradeId) => void;
}) {
  const rates = getRates(game);
  const biomassToPartsBatches = getMaxBiomassToPartsBatches(game);
  const partsToSuppliesBatches = getMaxPartsToSuppliesBatches(game);
  const showAutomation = game.prestige.runs > 0;
  const smartPressPlan = getWorkshopSmartPressPlan(game);
  const partsAreObjective =
    objective.id === "craft_parts" || objective.id === "visit_workshop";
  const suppliesAreObjective = objective.id === "craft_supplies";
  const biomassMissing = Math.max(0, rates.biomassPerPart - game.resources.biomass);
  const partsMissing = Math.max(0, rates.partsPerSupply - game.resources.parts);
  const biomassMissingLabel = `Need ${formatResourceAmount(
    "biomass",
    biomassMissing
  )} biomass`;
  const partsMissingLabel = `Need ${formatResourceAmount(
    "parts",
    partsMissing
  )} parts`;
  const workshopIntro = (
    <>
      <BuildingShowcase
        className="building-showcase-workshop"
        imageUrl={BUILDING_ART_URLS.workshop}
      />
      <p className="panel-copy">
        This bench turns Glowhouse biomass into sealed parts, then packs those
        parts into dry supplies. Every route starts with something waterproof
        enough to survive the drains beyond the gate.
      </p>
      <div className="panel-stats">
        <Metric
          label="Biomass"
          value={formatResourceAmount("biomass", game.resources.biomass)}
          atCap={isResourceAtCap("biomass", game.resources.biomass)}
          hint={
            isResourceAtCap("biomass", game.resources.biomass)
              ? "Village capacity reached"
              : null
          }
        />
        <Metric
          label="Parts"
          value={formatResourceAmount("parts", game.resources.parts)}
          atCap={isResourceAtCap("parts", game.resources.parts)}
          hint={
            isResourceAtCap("parts", game.resources.parts)
              ? "Village capacity reached"
              : null
          }
        />
        <Metric
          label="Supplies"
          value={formatResourceAmount("supplies", game.resources.supplies)}
          atCap={isResourceAtCap("supplies", game.resources.supplies)}
          hint={
            isResourceAtCap("supplies", game.resources.supplies)
              ? "Village capacity reached"
              : null
          }
        />
      </div>
    </>
  );
  const partsConversionRow = (
    <div className="conversion-row">
        <div>
          <strong>Biomass to parts</strong>
          <span>
            {formatResourceAmount("biomass", rates.biomassPerPart)} biomass
            makes 1 part.
          </span>
        </div>
        <div className="conversion-actions">
          <button
            className={[
              "primary-action",
              partsAreObjective ? "objective-target-action" : ""
            ]
              .filter(Boolean)
              .join(" ")}
            aria-current={partsAreObjective ? "step" : undefined}
            disabled={biomassToPartsBatches <= 0}
            onClick={() => onConvertBiomassToParts(1)}
          >
            {biomassToPartsBatches <= 0 ? biomassMissingLabel : "Press 1 part"}
          </button>
          <button
            className="secondary-action"
            disabled={biomassToPartsBatches <= 0}
            onClick={() => onConvertBiomassToParts(biomassToPartsBatches)}
          >
            {biomassToPartsBatches <= 0
              ? biomassMissingLabel
              : `Press max (${formatCount(biomassToPartsBatches, "part")})`}
          </button>
        </div>
      </div>
  );
  const helperRow = (
    <div className="conversion-row">
      <div>
        <strong>Solder Nook helper</strong>
        <span>{smartPressPlan.reason}</span>
      </div>
      <button
        className="secondary-action"
        disabled={!smartPressPlan.enabled}
        onClick={onPressSmartPlan}
      >
        {smartPressPlan.label}
      </button>
    </div>
  );
  const suppliesConversionRow = (
    <div className="conversion-row">
        <div>
          <strong>Parts to supplies</strong>
          <span>
            {formatResourceAmount("parts", rates.partsPerSupply)} parts packs 1
            supply.
          </span>
        </div>
        <div className="conversion-actions">
          <button
            className={[
              "primary-action",
              suppliesAreObjective ? "objective-target-action" : ""
            ]
              .filter(Boolean)
              .join(" ")}
            aria-current={suppliesAreObjective ? "step" : undefined}
            disabled={partsToSuppliesBatches <= 0}
            onClick={() => onConvertPartsToSupplies(1)}
          >
            {partsToSuppliesBatches <= 0 ? partsMissingLabel : "Pack 1 supply"}
          </button>
          <button
            className="secondary-action"
            disabled={partsToSuppliesBatches <= 0}
            onClick={() => onConvertPartsToSupplies(partsToSuppliesBatches)}
          >
            {partsToSuppliesBatches <= 0
              ? partsMissingLabel
              : `Pack max (${formatCount(partsToSuppliesBatches, "supply", "supplies")})`}
          </button>
        </div>
      </div>
  );
  return (
    <div className="panel-grid">
      {partsAreObjective && partsConversionRow}
      {suppliesAreObjective && suppliesConversionRow}
      {workshopIntro}
      {!partsAreObjective && partsConversionRow}
      {helperRow}
      {!suppliesAreObjective && suppliesConversionRow}
      {showAutomation && onSetAutomation && (
        <RememberedRoutinesPanel
          game={game}
          onSetAutomation={onSetAutomation}
        />
      )}
      <UpgradeCard
        upgradeId="recycled_tooling"
        game={game}
        onClick={() => onBuy("recycled_tooling")}
      />
      <UpgradeCard
        upgradeId="drone_packing"
        game={game}
        onClick={() => onBuy("drone_packing")}
      />
      <UpgradeCard
        upgradeId="village_routing_terminal"
        game={game}
        onClick={() => onBuy("village_routing_terminal")}
      />
    </div>
  );
}

function BuildingShowcase({
  imageUrl,
  className,
  state
}: {
  imageUrl: string;
  className: string;
  state?: string;
}) {
  return (
    <div
      className={["building-showcase", className].join(" ")}
      data-building-art-state={state}
      aria-hidden="true"
    >
      <img
        src={imageUrl}
        alt=""
        onError={(event) => {
          event.currentTarget.hidden = true;
        }}
      />
    </div>
  );
}

export function ExpeditionPanel({
  game,
  objective,
  selectedRoute,
  availableRoutes,
  onSelectRoute,
  onSetAutomation,
  onStart,
  onOpenPrestige,
  onSelectDrop,
  onEquipDrop,
  onAcknowledgeDropReveal,
  onAcknowledgeAllDropReveals,
  onDropRevealEvent,
  reducedMotion = false
}: {
  game: GameState;
  objective: RunObjective;
  selectedRoute: RouteId;
  availableRoutes: RouteId[];
  onSelectRoute: (route: RouteId) => void;
  onSetAutomation?: (patch: Partial<AutomationState>) => void;
  onStart: () => void;
  onOpenPrestige: () => void;
  onSelectDrop: (instanceId: number | null) => void;
  onEquipDrop: (instanceId: number) => void;
  onAcknowledgeDropReveal: (instanceId: number) => void;
  onAcknowledgeAllDropReveals: () => void;
  onDropRevealEvent?: (instanceId: number) => void;
  reducedMotion?: boolean;
}) {
  const route = ROUTES[selectedRoute];
  const selectedRouteCost = getRouteCost(game, selectedRoute);
  const availableRouteSet = new Set(availableRoutes);
  const objectiveRouteId = objective.targetRouteId;
  const visibleRouteIds = getExpeditionRouteOrder(selectedRoute, objectiveRouteId);
  const majorExpeditionReadiness = getMajorExpeditionReadiness(game);
  const routeMemoryPreview =
    majorExpeditionReadiness.rewardPreview.find(
      (reward) => reward.resource === "routeMemory"
    )?.amount ?? 0;
  const selectedRouteDurationMs = getRouteDurationMs(game, selectedRoute);
  const canDispatchSelectedRoute = canStartExpedition(game, selectedRoute);
  const selectedRouteLockReason = getRouteLockReason(game, selectedRoute);
  const showAutomation = game.prestige.runs > 0;
  const autoRepeatDescriptor = getRoutineRowDescriptors(game).find(
    (row) => row.id === "auto_repeat_route"
  );
  const launchStatusCopy = getMajorExpeditionPlanCopy(game);
  const objectiveRoute = objectiveRouteId ? ROUTES[objectiveRouteId] : null;
  const routeSelectionDiffersFromObjective =
    Boolean(objectiveRouteId) && selectedRoute !== objectiveRouteId;
  const oldDoorProgress =
    objectiveRouteId === "old_arcology_door" ? objective.progress : null;
  const dispatchButtonIsObjective =
    Boolean(objectiveRouteId) &&
    selectedRoute === objectiveRouteId &&
    (objective.id === "first_market_run" ||
      objective.id === "dispatch_route" ||
      objective.id === "visit_expedition_gate" ||
      objective.id === "active_expedition");
  return (
    <div className="panel-grid">
      <p className="panel-copy">
        The Lantern Gate sends supplied crews past the commons and into old
        drains, alleys, relays, and sealed doors. When they return, Miri stamps
        the route notes before the Board turns salvage into repairs.
      </p>
      <section className="route-showcase" aria-label="Selected route preview">
        <div
          className="route-showcase-art"
          style={getRouteArtStyle(selectedRoute)}
          aria-hidden="true"
        />
        <div className="route-showcase-copy">
          <span>Selected route</span>
          <strong>{route.name}</strong>
          <small>
            {selectedRouteLockReason
              ? selectedRouteLockReason
              : `${formatTimer(selectedRouteDurationMs)} / ${formatCostObject(
                  selectedRouteCost
                )}`}
          </small>
        </div>
      </section>
      {routeSelectionDiffersFromObjective && objectiveRoute && (
        <section className="objective-route-cta" aria-label="Objective route">
          <div>
            <span>Objective route</span>
            <strong>{objectiveRoute.name}</strong>
            <small>{objective.title}</small>
          </div>
          <button
            type="button"
            className="secondary-action"
            onClick={() => onSelectRoute(objectiveRouteId!)}
          >
            Show route
          </button>
        </section>
      )}
      {oldDoorProgress && (
        <section className="old-door-progress" aria-label="Old Arcology progress">
          <span>Departure ritual</span>
          <strong>
            {format(oldDoorProgress.current)} / {format(oldDoorProgress.required)}{" "}
            Old Door returns
          </strong>
          <small>Each return is one deliberate step toward the first Major Expedition.</small>
        </section>
      )}
      <ExpeditionStateCard game={game} />
      <DispatchLockerPanel
        game={game}
        onSelectDrop={onSelectDrop}
        onEquipDrop={onEquipDrop}
        onAcknowledgeReveal={onAcknowledgeDropReveal}
        onAcknowledgeAllReveals={onAcknowledgeAllDropReveals}
        onDropRevealEvent={onDropRevealEvent}
        reducedMotion={reducedMotion}
      />
      <div className="route-list">
        {visibleRouteIds.map((routeId) => {
          const routeDefinition = ROUTES[routeId];
          const lockReason = getRouteLockReason(game, routeId);
          const durationMs = getRouteDurationMs(game, routeId);
          const currentRunCompletions =
            game.prestige.currentRunRouteCompletions[routeId];
          const lifetimeCompletions =
            game.prestige.lifetimeRouteCompletions[routeId];
          const routeIntel = getRouteIntelStatus(game, routeId);
          const isObjectiveTarget = routeId === objectiveRouteId;
          const routeTimingNote = getRouteTimingNote(game, routeId);
          const compactLocked =
            Boolean(lockReason) && !isObjectiveTarget && selectedRoute !== routeId;
          const switchyardUnlocked =
            routeId === "neon_drain_switchyard" &&
            isVillageProjectCompleted(game, "map-the-switchyard") &&
            !lockReason;

          return (
            <button
              key={routeId}
              className={[
                "route",
                selectedRoute === routeId ? "active" : "",
                lockReason ? "locked" : "",
                compactLocked ? "compact-locked" : "",
                availableRouteSet.has(routeId) ? "available" : "",
                switchyardUnlocked ? "switchyard-unlocked" : "",
                isObjectiveTarget ? "objective-target" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              aria-current={isObjectiveTarget ? "step" : undefined}
              aria-label={getRouteCardAriaLabel({
                routeName: routeDefinition.name,
                lockReason,
                isObjectiveTarget,
                selected: selectedRoute === routeId
              })}
              onClick={() => onSelectRoute(routeId)}
            >
              <span className="route-card-top">
                <span
                  className="route-thumb"
                  style={getRouteArtStyle(routeId)}
                  aria-hidden="true"
                />
                <span className="route-title-block">
                  <strong>{routeDefinition.name}</strong>
                  <span>
                    {lockReason
                      ? "Locked route"
                      : selectedRoute === routeId
                        ? "Selected"
                        : availableRouteSet.has(routeId)
                          ? "Ready route"
                          : "Known route"}
                  </span>
                </span>
              </span>
              {isObjectiveTarget && (
                <span className="objective-target-label">Next commons step</span>
              )}
              {!compactLocked && (
                <>
                  <span>
                    <b>Time</b> {formatTimer(durationMs)} <b>Cost</b>{" "}
                    {formatCostObject(routeDefinition.cost)}
                  </span>
                  {routeTimingNote && (
                    <span className="route-timing-note">{routeTimingNote}</span>
                  )}
                  <span>
                    <b>Guaranteed</b>{" "}
                    {formatResourceObject(
                      getRouteGuaranteedRewardPreview(game, routeId)
                    )}
                  </span>
                  <span>
                    <b>Chance find</b>{" "}
                    {formatChanceRewards(
                      getRouteChanceRewardPreview(game, routeId)
                    )}
                  </span>
                  <span>
                    <b>Completions</b> run {format(currentRunCompletions)} /
                    lifetime {format(lifetimeCompletions)}
                  </span>
                  {routeDefinition.firstClearRewards &&
                    game.prestige.lifetimeRouteCompletions[routeId] <= 0 && (
                      <span>
                        <b>First clear</b>{" "}
                        {formatRewardDefinitions(routeDefinition.firstClearRewards)}
                      </span>
                    )}
                  <span>
                    <b>Intel</b>{" "}
                    {routeIntel.unlocked
                      ? routeIntel.intel
                      : `Locked - ${routeIntel.lockReason}`}
                  </span>
                </>
              )}
              <span className={lockReason ? "route-lock" : ""}>
                {lockReason ? (
                  <>
                    <b>Locked</b> {lockReason}
                  </>
                ) : (
                  routeDefinition.description
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div className="panel-action-footer expedition-actions">
        <button
          className={[
            "primary-action",
            dispatchButtonIsObjective ? "objective-target-action" : ""
          ]
            .filter(Boolean)
            .join(" ")}
          aria-current={dispatchButtonIsObjective ? "step" : undefined}
          disabled={!canDispatchSelectedRoute}
          onClick={onStart}
        >
          {game.expedition.active
            ? `Crew returns in ${formatTimer(game.expedition.remainingMs)}`
            : selectedRouteLockReason
              ? `Locked: ${selectedRouteLockReason}`
              : `Dispatch ${route.name} for ${formatCostObject(
                  selectedRouteCost
                )} - ${formatTimer(selectedRouteDurationMs)}`}
        </button>
        <button
          className="secondary-action"
          onClick={onOpenPrestige}
        >
          Major expedition plan:{" "}
          {majorExpeditionReadiness.isReady
            ? `${formatResourceAmount(
                "routeMemory",
                routeMemoryPreview
              )} route memory ready`
            : launchStatusCopy}
        </button>
      </div>
      {showAutomation && autoRepeatDescriptor && (
        <section className="automation-panel" aria-label="Remembered route routine">
          <div>
            <strong>Remembered Routines</strong>
            <span>
              Set the route here while checking dispatch readiness. The same
              routine also appears at the Solder Nook.
            </span>
          </div>
          <div className="automation-controls route-repeat-controls">
            <RoutineRow
              descriptor={autoRepeatDescriptor}
              disabled={autoRepeatDescriptor.status === "locked"}
              availableRoutes={availableRoutes}
              onRouteSelect={(routeId) =>
                onSetAutomation?.({
                  autoRepeatRouteId: routeId,
                  routinesOnboardingDismissed: true
                })
              }
            />
          </div>
        </section>
      )}
    </div>
  );
}

function getExpeditionRouteOrder(
  selectedRoute: RouteId,
  objectiveRouteId?: RouteId
): RouteId[] {
  const pinned = Array.from(
    new Set([objectiveRouteId, selectedRoute].filter(Boolean) as RouteId[])
  );
  const starterRouteIds = new Set<RouteId>(STARTER_ROUTE_IDS);
  return [
    ...pinned,
    ...STARTER_ROUTE_IDS.filter((routeId) => !pinned.includes(routeId)),
    ...ROUTE_ORDER.filter(
      (routeId) =>
        !pinned.includes(routeId) && !starterRouteIds.has(routeId)
    )
  ];
}

function getRouteCardAriaLabel({
  routeName,
  lockReason,
  isObjectiveTarget,
  selected
}: {
  routeName: string;
  lockReason: string | null;
  isObjectiveTarget: boolean;
  selected: boolean;
}): string {
  if (lockReason) return `${routeName}, locked: ${lockReason}`;
  if (isObjectiveTarget) return `${routeName}, next commons step`;
  if (selected) return `${routeName}, selected route`;
  return `${routeName}, route`;
}

function ExpeditionStateCard({ game }: { game: GameState }) {
  const activeRoute = game.expedition.routeId
    ? ROUTES[game.expedition.routeId]
    : null;
  const completedThisRun = ROUTE_ORDER.reduce(
    (sum, routeId) => sum + game.prestige.currentRunRouteCompletions[routeId],
    0
  );
  const activeProgressPercent =
    game.expedition.active && game.expedition.durationMs > 0
      ? Math.floor(
          formatExpeditionProgress({
            remainingMs: game.expedition.remainingMs,
            durationMs: game.expedition.durationMs
          }).progressFraction * 100
        )
      : 0;
  const activeExpeditionProgress = formatExpeditionProgress({
    remainingMs: game.expedition.remainingMs,
    durationMs: game.expedition.durationMs
  });

  return (
    <div className="state-card">
      <div className={game.expedition.active ? "active-timer" : ""}>
        <span>Active expedition timer</span>
        <strong>
          {game.expedition.active && activeRoute
            ? activeExpeditionProgress.remainingLabel
            : "No crew outside"}
        </strong>
        <small>
          {game.expedition.active && activeRoute
            ? `${activeRoute.name} is ${format(
                activeProgressPercent
              )}% complete. Total: ${formatTimer(game.expedition.durationMs)}.`
            : "Gate is idle and mildly humming."}
        </small>
      </div>
      <div>
        <span>Completed this run</span>
        <strong>{format(completedThisRun)} routes</strong>
        <div
          className="route-completion-grid"
          aria-label="Route completions this run"
        >
          {ROUTE_ORDER.map((routeId) => {
            const completions = game.prestige.currentRunRouteCompletions[routeId];
            return (
              <div
                key={routeId}
                className={
                  completions > 0
                    ? "route-completion complete"
                    : "route-completion"
                }
              >
                <span>{ROUTES[routeId].name}</span>
                <strong>{format(completions)}</strong>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function MapPanel({
  game,
  legacyHub,
  onOpen,
  onEnterZone
}: {
  game: GameState;
  legacyHub: boolean;
  onOpen: (panel: PanelId) => void;
  onEnterZone: (zoneId: HubZoneId) => void;
}) {
  const visitedIds = BUILDING_ORDER.filter(
    (buildingId) => game.buildings[buildingId].visited
  );
  const projectBoardBadgeCount = getProjectBoardBadgeCount(game);

  return (
    <div className="panel-grid">
      <div className="map-art" aria-hidden="true">
        <img src={UI_ART_URLS.rainlineMap} alt="" />
      </div>
      <p className="panel-copy">
        The Map is a rain-smudged directory of places you have actually reached:
        repaired glass, solder benches, gate relays, and board notes become
        quick routes back into the commons.
      </p>
      <div className="map-grid">
        {visitedIds.map((id) => (
          <button
            key={id}
            className={
              id === "project_board" && projectBoardBadgeCount > 0
                ? "has-badge"
                : ""
            }
            onClick={() =>
              legacyHub ? onOpen(id) : onEnterZone(getHubZoneForBuilding(id))
            }
          >
            <strong>{BUILDINGS[id].displayName}</strong>
            <span>{BUILDINGS[id].description}</span>
            {id === "project_board" && projectBoardBadgeCount > 0 && (
              <span className="map-badge">
                {projectBoardBadgeCount} ready
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function MiriDialogPanel({ game }: { game: GameState }) {
  return (
    <div className="panel-grid">
      <div className="dialog-card miri-dialog-card">
        <div className="dialog-holo-avatar" aria-hidden="true">M</div>
        <div className="dialog-lines">
          {getMiriPanelLines(game).map((line, index) => (
            <p key={`${line}-${index}`}>{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

function UpgradeCard({
  upgradeId,
  game,
  onClick
}: {
  upgradeId: UpgradeId;
  game: GameState;
  onClick: () => void;
}) {
  const definition = UPGRADE_DEFS[upgradeId];
  const cost = getUpgradeCost(game, upgradeId);
  const disabled = !canBuyUpgrade(game, upgradeId);
  const missingCosts = getMissingCosts(game.resources, cost);
  const preview = getUpgradeEffectPreview(game, upgradeId);
  const upgradeIntent = getUpgradeIntentLabel(game, upgradeId, disabled);

  return (
    <article
      className={[
        "upgrade-card",
        upgradeIntent === "Recommended now" ? "recommended" : ""
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div>
        <span className="upgrade-intent">{upgradeIntent}</span>
        <h3>{definition.displayName}</h3>
        <p>{definition.description}</p>
      </div>
      <div className="upgrade-footer">
        <div className="upgrade-meta">
          <span>Level {game.upgrades[upgradeId]}</span>
          <span>Cost {formatCostList(cost)}</span>
          <span>Now: {preview.current}</span>
          <span>Next: {preview.next}</span>
        </div>
        <button disabled={disabled} onClick={onClick}>
          {disabled
            ? missingCosts.length > 0
              ? `Need ${formatCostList(missingCosts)}`
              : "Unavailable"
            : "Upgrade"}
        </button>
      </div>
    </article>
  );
}

function getUpgradeIntentLabel(
  game: GameState,
  upgradeId: UpgradeId,
  disabled: boolean
): string {
  if (disabled) return "Optional optimizer";
  if (game.prestige.runs > 0) return "Optional optimizer";
  if (
    upgradeId === "better_grow_lights" &&
    !isVillageProjectCompleted(game, "patch-glowhouse-skylights")
  ) {
    return "Recommended now";
  }
  if (
    (upgradeId === "recycled_tooling" || upgradeId === "drone_packing") &&
    game.prestige.currentRunRouteCompletions.market_alley_ruins > 0
  ) {
    return "Recommended now";
  }
  if (
    upgradeId === "village_routing_terminal" &&
    isVillageProjectCompleted(game, "rig-lantern-gate-beacon")
  ) {
    return "Recommended now";
  }
  return "Optional optimizer";
}

export default App;
