import {
  canCompleteVillageProject,
  canStartExpedition,
  getAvailableRoutes,
  getMiriDialogue,
  getRates,
  isVillageProjectCompleted
} from "../sim/core";
import { MEMORY_PRIMER_ORDER, PROJECT_ORDER, WATERSHED_ORDER } from "../sim/balance";
import { isResourceAtCap } from "../sim/finiteCap";
import { getRunObjective } from "../sim/objectives";
import { getWorldEvidenceLedgerView } from "../sim/worldEvidence";
import { getSisterRecognitionView } from "../sim/sisterRecognition";
import type { GameState, ResourceId } from "../sim/types";
import { getVillageVisualHash, getVillageVisualStateHash as hashVisual } from "./visualHash";
import {
  AMBIENT_CUE_ASSETS,
  ARCHIVE_RECORD_ASSETS,
  ARCHIVE_VISUAL_KEYS_BY_ORDER,
  BUILDING_VARIANT_ASSETS,
  CONDITION_ACTIVE_ASSETS,
  CONDITION_COMPLETED_ASSETS,
  CONDITION_VISUAL_KEYS_BY_ORDER,
  PRIMER_GLYPH_ASSETS,
  PRIMER_VISUAL_KEYS_BY_ORDER,
  PROJECT_ASSETS,
  PROJECT_VISUAL_KEYS,
  ROUTE_MARKER_ASSETS,
  ROUTE_VISUAL_KEYS_BY_ORDER,
  SEAL_CARVING_ASSETS,
  SEAL_VISUAL_KEYS_BY_ORDER,
  getRainlineConditionIdForVisualKey,
  getSignalArchiveRecordIdForVisualKey,
  getProjectIdForVisualKey,
  getRouteIdForOrder
} from "./visualSelectors";
import type {
  VillageAssetId,
  VillageAmbientCueVisualKey,
  VillageAmbientCueVisualState,
  VillageArchiveVisualKey,
  VillageConditionVisualKey,
  VillageConditionVisualOrder,
  VillageLightingMode,
  VillagePrestigeVisualKey,
  VillageObjectiveVisualState,
  VillageProjectVisualKey,
  VillageProjectVisualState,
  VillageVisualReactivitySignal,
  VillageVisualReactivitySystemId,
  VillageArchiveVisualOrder,
  VillageRouteVisualOrder,
  VillageTransitionKey,
  VillageVisualState
} from "./visualTypes";
export type {
  VillageAmbientVisualState,
  VillageArchiveRecordVisualState,
  VillageArchiveVisualKey,
  VillageArchiveVisualOrder,
  VillageAssetId,
  VillageAssetKind,
  VillageConditionVisualState,
  VillageConditionVisualKey,
  VillageConditionVisualOrder,
  VillageLightingMode,
  VillageObjectiveVisualState,
  VillagePrestigeVisualKey,
  VillagePrimerGlyphVisualState,
  VillagePrimerVisualKey,
  VillageProjectVisualKey,
  VillageProjectVisualState,
  VillageRouteMarkerVisualState,
  VillageRouteVisualOrder,
  VillageRouteVisualKey,
  VillageSealCarvingVisualState,
  VillageSealVisualKey,
  VillageTransitionKey,
  VillageVisualMilestoneSnapshot,
  VillageVisualState
} from "./visualTypes";
export { getVillageVisualStateHash } from "./visualHash";

const RESOURCE_IDS = [
  "biomass",
  "parts",
  "supplies",
  "scrap",
  "routeData",
  "blueprints",
  "routeMemory"
] as const satisfies readonly ResourceId[];

export function getVillageVisualState(state: GameState): VillageVisualState {
  const projects = Object.fromEntries(
    Object.values(PROJECT_VISUAL_KEYS).map((key) => [
      key,
      getProjectVisualState(state, key)
    ])
  ) as VillageVisualState["projects"];
  const routes = Object.fromEntries(
    ROUTE_VISUAL_KEYS_BY_ORDER.map((key, index) => {
      const routeId = getRouteIdForOrder(index + 1);
      const unlocked = Boolean(routeId && state.discoveries.includes(routeId));
      return [
        key,
        {
          unlocked,
          routeId,
          order: (index + 1) as VillageRouteVisualOrder,
          markerAssetId: ROUTE_MARKER_ASSETS[key],
          pulse: unlocked
        }
      ];
    })
  ) as VillageVisualState["routes"];
  const seals = Object.fromEntries(
    SEAL_VISUAL_KEYS_BY_ORDER.map((key, index) => {
      const sealId = WATERSHED_ORDER[index];
      return [
        key,
        {
          purchased: Boolean(sealId && (state.prestige.watershed.sealLevels[sealId] ?? 0) > 0),
          sealIndex: (index + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9,
          carvingAssetId: SEAL_CARVING_ASSETS[key],
          permanent: true
        }
      ];
    })
  ) as VillageVisualState["seals"];
  const primers = Object.fromEntries(
    PRIMER_VISUAL_KEYS_BY_ORDER.map((key, index) => {
      const primerId = MEMORY_PRIMER_ORDER[index];
      return [
        key,
        {
          purchased: Boolean(
            primerId &&
              state.prestige.memoryPrimer.purchasedUpgradeIds.includes(primerId)
          ),
          primerIndex: (index + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11,
          glyphAssetId: PRIMER_GLYPH_ASSETS[key],
          permanent: true
        }
      ];
    })
  ) as VillageVisualState["primers"];
  const archives = Object.fromEntries(
    ARCHIVE_VISUAL_KEYS_BY_ORDER.map((key, index) => {
      const recordId = getSignalArchiveRecordIdForVisualKey(key);
      return [
        key,
        {
          filed: state.prestige.signalArchive.purchasedRecordIds.includes(recordId),
          recordId,
          archiveIndex: (index + 1) as VillageArchiveVisualOrder,
          assetId: ARCHIVE_RECORD_ASSETS[key],
          permanent: true
        }
      ];
    })
  ) as VillageVisualState["archives"];
  const conditions = Object.fromEntries(
    CONDITION_VISUAL_KEYS_BY_ORDER.map((key, index) => {
      const conditionId = getRainlineConditionIdForVisualKey(key);
      return [
        key,
        {
          active: state.prestige.signalArchive.activeConditionId === conditionId,
          completed: state.prestige.signalArchive.completedConditionIds.includes(conditionId),
          conditionId,
          conditionIndex: (index + 1) as VillageConditionVisualOrder,
          activeAssetId: CONDITION_ACTIVE_ASSETS[key],
          completedAssetId: CONDITION_COMPLETED_ASSETS[key]
        }
      ];
    })
  ) as VillageVisualState["conditions"];
  const majorExpeditionCompleteThisWatershed =
    state.prestige.watershed.majorExpeditionsThisGeneration > 0;
  const firstWatershedComplete =
    state.prestige.watershed.lifetimeMarks > 0 ||
    state.prestige.watershed.generation > 0;
  const prestigeAssets: VillageAssetId[] = [
    ...(majorExpeditionCompleteThisWatershed
      ? ([
          "ambient_loop_major_expedition_homecoming_flags",
          "lighting_change_major_expedition_dawn_rim"
        ] as const)
      : []),
    ...(firstWatershedComplete
      ? (["lighting_change_watershed_reset_blue_sheen"] as const)
      : [])
  ];
  const completedProjectCount = Object.values(projects).filter((project) => project.completed).length;
  const unlockedRouteCount = Object.values(routes).filter((route) => route.unlocked).length;
  const rememberedRoutePostcardCount = ROUTE_VISUAL_KEYS_BY_ORDER.filter((_key, index) => {
    const routeId = getRouteIdForOrder(index + 1);
    return Boolean(
      routeId && (state.prestige.lifetimeRouteCompletions[routeId] ?? 0) > 0
    );
  }).length;
  const evidenceView = getWorldEvidenceLedgerView(state);
  const purchasedSealCount = Object.values(seals).filter((seal) => seal.purchased).length;
  const purchasedPrimerCount = Object.values(primers).filter((primer) => primer.purchased).length;
  const filedArchiveCount = Object.values(archives).filter((archive) => archive.filed).length;
  const activeConditionCount = Object.values(conditions).filter((condition) => condition.active).length;
  const completedConditionCount = Object.values(conditions).filter((condition) => condition.completed).length;
  const objective = getObjectiveVisualState(state);
  const sisterRecognitionView = getSisterRecognitionView(state);
  const ambientCues = getAmbientCueVisualState(state);
  const activeAutomationCount = getActiveAutomationCount(state);
  const cappedResourceIds = RESOURCE_IDS.filter((resourceId) =>
    isResourceAtCap(resourceId, state.resources[resourceId])
  );
  const activeAmbientCueKeys = Object.entries(ambientCues)
    .filter(([, cue]) => cue.active)
    .map(([key]) => key as VillageAmbientCueVisualKey);
  const buildingVariantAssetIds: VillageAssetId[] = [
    BUILDING_VARIANT_ASSETS.greenhouse[0],
    projects.archiveDeparturePlans.completed
      ? BUILDING_VARIANT_ASSETS.workshop[2]
      : BUILDING_VARIANT_ASSETS.workshop[0],
    projects.beacon.completed
      ? BUILDING_VARIANT_ASSETS.expedition_gate[2]
      : BUILDING_VARIANT_ASSETS.expedition_gate[0],
    BUILDING_VARIANT_ASSETS.project_board[
      completedProjectCount <= 0 ? 0 : completedProjectCount >= 3 ? 2 : 1
    ]
  ];
  const activeAssetIds = uniqueAssets([
    ...buildingVariantAssetIds,
    ...Object.values(projects).flatMap((project) => project.assetIds),
    ...(completedProjectCount > 0 && unlockedRouteCount >= 3
      ? (["particle_switchyard_signal_sparks"] as const)
      : []),
    ...Object.values(routes).filter((route) => route.unlocked).map((route) => route.markerAssetId),
    ...Object.values(seals).filter((seal) => seal.purchased).map((seal) => seal.carvingAssetId),
    ...Object.values(primers).filter((primer) => primer.purchased).map((primer) => primer.glyphAssetId),
    ...Object.values(archives).filter((archive) => archive.filed).map((archive) => archive.assetId),
    ...Object.values(conditions).filter((condition) => condition.active).map((condition) => condition.activeAssetId),
    ...Object.values(conditions).filter((condition) => condition.completed).map((condition) => condition.completedAssetId),
    ...prestigeAssets,
    ...(firstWatershedComplete && purchasedSealCount >= 1
      ? (["particle_post_watershed_gold_motes"] as const)
      : []),
    ...activeAmbientCueKeys.map((key) => ambientCues[key].assetId)
  ]);
  const lightingMode = getLightingMode(projects.beacon.completed, projects.skylights.completed, firstWatershedComplete);
  const reactionSignals = getVillageVisualReactivitySignals({
    state,
    evidenceView,
    sisterRecognitionView,
    purchasedSealCount,
    purchasedPrimerCount,
    rememberedRoutePostcardCount,
    activeAutomationCount,
    cappedResourceIds
  });
  const visual: Omit<VillageVisualState, "hash" | "activeTransitionKeys"> = {
    visualVersion: 1,
    projects,
    routes,
    seals,
    primers,
    archives,
    conditions,
    prestige: { majorExpeditionCompleteThisWatershed, firstWatershedComplete, assetIds: prestigeAssets },
    ambience: {
      lightingMode,
      activeParticles: activeAssetIds.filter((assetId) => assetId.startsWith("particle_")),
      activeAmbientLoops: activeAssetIds.filter((assetId) => assetId.startsWith("ambient_loop_")),
      activeCueKeys: activeAmbientCueKeys,
      cues: ambientCues
    },
    objective,
    sisterRecognition: {
      unlocked: sisterRecognitionView.unlocked,
      pendingSceneId: sisterRecognitionView.pendingScene?.id ?? null,
      pendingSceneTitle: sisterRecognitionView.pendingScene?.title ?? null,
      ambientLine: sisterRecognitionView.ambientLine,
      dockSummary: sisterRecognitionView.dockSummary,
      seenSceneCount: sisterRecognitionView.seenSceneCount,
      pendingSceneCount: sisterRecognitionView.pendingSceneCount
    },
    reactionSignals,
    activeAssetIds,
    completedProjectCount,
    unlockedRouteCount,
    rememberedRoutePostcardCount,
    discoveredWorldEvidenceCount: evidenceView.discoveredEvidenceCount,
    featuredPostcardTitle: evidenceView.featuredPostcardTitle,
    purchasedSealCount,
    purchasedPrimerCount,
    filedArchiveCount,
    activeConditionCount,
    completedConditionCount
  };
  const hash = getVillageVisualHash({
    projects: Object.entries(projects).filter(([, project]) => project.completed).map(([key]) => key).sort(),
    routes: Object.entries(routes).filter(([, route]) => route.unlocked).sort(([, left], [, right]) => left.order - right.order).map(([key]) => key),
    seals: Object.entries(seals).filter(([, seal]) => seal.purchased).sort(([, left], [, right]) => left.sealIndex - right.sealIndex).map(([key]) => key),
    primers: Object.entries(primers).filter(([, primer]) => primer.purchased).sort(([, left], [, right]) => left.primerIndex - right.primerIndex).map(([key]) => key),
    archives: Object.entries(archives).filter(([, archive]) => archive.filed).sort(([, left], [, right]) => left.archiveIndex - right.archiveIndex).map(([key]) => key),
    conditions: Object.entries(conditions).filter(([, condition]) => condition.active || condition.completed).sort(([, left], [, right]) => left.conditionIndex - right.conditionIndex).map(([key, condition]) => condition.active ? `${key}:active` : `${key}:completed`),
    prestige: getPrestigeKeys(majorExpeditionCompleteThisWatershed, firstWatershedComplete),
    ambientCues: activeAmbientCueKeys,
    objective: [
      objective.objectiveId,
      objective.targetBuildingId ?? "none",
      objective.availableNow ? "available" : "waiting"
    ],
    sister: [
      sisterRecognitionView.pendingScene?.id ?? "none",
      `${sisterRecognitionView.seenSceneCount}`,
      `${sisterRecognitionView.pendingSceneCount}`
    ],
    reactionSignals: reactionSignals
      .filter((signal) => signal.active)
      .map(formatReactionSignalForHash)
      .sort(),
    assets: [...activeAssetIds].sort()
  });
  return { ...visual, hash, activeTransitionKeys: [] };
}

export function getVillageVisualTransitionKeys(before: VillageVisualState, after: VillageVisualState): readonly VillageTransitionKey[] {
  const keys: VillageTransitionKey[] = [];
  for (const key of Object.keys(after.projects) as Array<keyof typeof after.projects>) {
    if (!before.projects[key].completed && after.projects[key].completed) keys.push(`project:${key}`);
  }
  for (const key of Object.keys(after.routes) as Array<keyof typeof after.routes>) {
    if (!before.routes[key].unlocked && after.routes[key].unlocked) keys.push(`route:${key}`);
  }
  for (const key of Object.keys(after.seals) as Array<keyof typeof after.seals>) {
    if (!before.seals[key].purchased && after.seals[key].purchased) keys.push(`seal:${key}`);
  }
  for (const key of Object.keys(after.primers) as Array<keyof typeof after.primers>) {
    if (!before.primers[key].purchased && after.primers[key].purchased) keys.push(`primer:${key}`);
  }
  for (const key of Object.keys(after.archives) as VillageArchiveVisualKey[]) {
    if (!before.archives[key].filed && after.archives[key].filed) keys.push(`archive:${key}`);
  }
  for (const key of Object.keys(after.conditions) as VillageConditionVisualKey[]) {
    if (
      (!before.conditions[key].active && after.conditions[key].active) ||
      (!before.conditions[key].completed && after.conditions[key].completed)
    ) {
      keys.push(`condition:${key}`);
    }
  }
  for (const key of getPrestigeKeys(after.prestige.majorExpeditionCompleteThisWatershed, after.prestige.firstWatershedComplete)) {
    if (!before.prestige[key]) keys.push(`prestige:${key}`);
  }
  for (const key of Object.keys(after.ambience.cues) as VillageAmbientCueVisualKey[]) {
    if (!before.ambience.cues[key].active && after.ambience.cues[key].active) {
      keys.push(`ambientCue:${key}`);
    }
  }
  if (
    before.objective.objectiveId !== after.objective.objectiveId ||
    before.objective.targetBuildingId !== after.objective.targetBuildingId
  ) {
    keys.push("ambientCue:miriObjectiveChanged");
  }
  const beforeReactionSignals = before.reactionSignals ?? [];
  const afterReactionSignals = after.reactionSignals ?? [];
  for (const signal of afterReactionSignals) {
    const beforeSignal = beforeReactionSignals.find(
      (candidate) => candidate.systemId === signal.systemId
    );
    if (
      signal.active &&
      (!beforeSignal?.active || signal.count > beforeSignal.count)
    ) {
      keys.push(`system:${signal.systemId}`);
    }
  }
  for (const assetId of after.activeAssetIds) {
    if (!before.activeAssetIds.includes(assetId)) keys.push(`asset:${assetId}`);
  }
  return keys;
}

interface VillageVisualReactivitySignalInput {
  readonly state: GameState;
  readonly evidenceView: ReturnType<typeof getWorldEvidenceLedgerView>;
  readonly sisterRecognitionView: ReturnType<typeof getSisterRecognitionView>;
  readonly purchasedSealCount: number;
  readonly purchasedPrimerCount: number;
  readonly rememberedRoutePostcardCount: number;
  readonly activeAutomationCount: number;
  readonly cappedResourceIds: readonly ResourceId[];
}

function getVillageVisualReactivitySignals({
  state,
  evidenceView,
  sisterRecognitionView,
  purchasedSealCount,
  purchasedPrimerCount,
  rememberedRoutePostcardCount,
  activeAutomationCount,
  cappedResourceIds
}: VillageVisualReactivitySignalInput): readonly VillageVisualReactivitySignal[] {
  const routeMemorySignalCount = Math.max(
    rememberedRoutePostcardCount,
    purchasedPrimerCount,
    state.resources.routeMemory > 0 ? 1 : 0
  );
  const sisterSignalCount = Math.max(
    sisterRecognitionView.pendingSceneCount,
    sisterRecognitionView.seenSceneCount,
    sisterRecognitionView.unlocked ? 1 : 0
  );

  return [
    signal({
      systemId: "drops",
      active: state.drops.unlocked || state.drops.inventory.length > 0,
      zoneId: "lantern-gate-plaza",
      plateState: "active",
      toastType: "drop",
      label: "Dispatch Locker drops",
      count: state.drops.inventory.length,
      sourceKeys: state.drops.discoveredDefs
    }),
    signal({
      systemId: "companions",
      active: state.companions.unlocked || state.companions.inventory.length > 0,
      zoneId: "glowhouse-interior",
      plateState: "active",
      toastType: "companion",
      label: "Companion habitat",
      count: state.companions.inventory.length,
      sourceKeys: state.companions.discoveredDefs
    }),
    signal({
      systemId: "evidence",
      active:
        evidenceView.discoveredEvidenceCount > 0 ||
        evidenceView.lastRevealPostcardId !== null,
      zoneId: "rainline-dock",
      plateState: "event-trigger",
      toastType: "evidence",
      label: "Atlas evidence ledger",
      count: evidenceView.discoveredEvidenceCount,
      sourceKeys: [
        ...state.worldEvidence.discoveredEvidenceIds,
        ...state.worldEvidence.discoveredPostcardIds,
        ...(evidenceView.lastRevealPostcardId ? [evidenceView.lastRevealPostcardId] : [])
      ]
    }),
    signal({
      systemId: "sisterChain",
      active: sisterSignalCount > 0,
      zoneId: "rainline-dock",
      plateState: "event-trigger",
      toastType: "sister",
      label: "Sister recognition chain",
      count: sisterSignalCount,
      sourceKeys: [
        ...(sisterRecognitionView.pendingScene?.id
          ? [sisterRecognitionView.pendingScene.id]
          : []),
        ...state.sisterScenesSeen
      ]
    }),
    signal({
      systemId: "watershedSeal",
      active: purchasedSealCount > 0,
      zoneId: "lantern-gate-plaza",
      plateState: "active",
      toastType: "codex",
      label: "Watershed seal carvings",
      count: purchasedSealCount,
      sourceKeys: Object.entries(state.prestige.watershed.sealLevels)
        .filter(([, level]) => level > 0)
        .map(([sealId]) => sealId)
    }),
    signal({
      systemId: "routeMemory",
      active: routeMemorySignalCount > 0,
      zoneId: "project-board-archive",
      plateState: "active",
      toastType: "codex",
      label: "Route memory records",
      count: routeMemorySignalCount,
      sourceKeys: [
        ...Object.entries(state.prestige.lifetimeRouteCompletions)
          .filter(([, completions]) => completions > 0)
          .map(([routeId]) => routeId),
        ...state.prestige.memoryPrimer.purchasedUpgradeIds,
        ...(state.resources.routeMemory > 0 ? ["resource:routeMemory"] : [])
      ]
    }),
    signal({
      systemId: "automation",
      active: activeAutomationCount > 0,
      zoneId: "solder-nook-interior",
      plateState: "active",
      toastType: "codex",
      label: "Remembered routines",
      count: activeAutomationCount,
      sourceKeys: [
        ...(state.automation.autoPressParts ? ["autoPressParts"] : []),
        ...(state.automation.autoPackSupplies ? ["autoPackSupplies"] : []),
        ...(state.automation.autoRepeatRouteId
          ? [`autoRepeatRoute:${state.automation.autoRepeatRouteId}`]
          : [])
      ]
    }),
    signal({
      systemId: "finiteCaps",
      active: cappedResourceIds.length > 0,
      zoneId: "commons-plaza",
      plateState: "active",
      toastType: "codex",
      label: "Finite cap pressure",
      count: cappedResourceIds.length,
      sourceKeys: cappedResourceIds
    })
  ];
}

function signal(
  input: VillageVisualReactivitySignal
): VillageVisualReactivitySignal {
  return {
    ...input,
    count: Math.max(0, input.count),
    sourceKeys: [...new Set(input.sourceKeys)].sort()
  };
}

function getActiveAutomationCount(state: GameState): number {
  return [
    state.automation.autoPressParts,
    state.automation.autoPackSupplies,
    state.automation.autoRepeatRouteId !== null
  ].filter(Boolean).length;
}

function formatReactionSignalForHash(
  signal: VillageVisualReactivitySignal
): string {
  return [
    signal.systemId,
    signal.zoneId,
    signal.plateState,
    signal.toastType,
    `${signal.count}`,
    ...signal.sourceKeys
  ].join(":");
}

function getAmbientCueVisualState(
  state: GameState
): Readonly<Record<VillageAmbientCueVisualKey, VillageAmbientCueVisualState>> {
  const rates = getRates(state);
  const routeReady =
    !state.expedition.active &&
    getAvailableRoutes(state).some((routeId) => canStartExpedition(state, routeId));
  const crewAlmostHome =
    state.expedition.active &&
    state.expedition.remainingMs <= Math.max(10_000, state.expedition.durationMs * 0.18);
  const projectBuildReady = PROJECT_ORDER.some((projectId) =>
    canCompleteVillageProject(state, projectId)
  );

  return {
    greenhouseNearCap: cue(
      "greenhouseNearCap",
      state.resources.biomass >= rates.biomassPerPart * 3 &&
        state.resources.parts < rates.partsPerSupply,
      "low",
      "Glowhouse reserve"
    ),
    workshopConversionReady: cue(
      "workshopConversionReady",
      state.resources.biomass >= rates.biomassPerPart ||
        state.resources.parts >= rates.partsPerSupply,
      "medium",
      "Nook ready"
    ),
    gateRouteReady: cue("gateRouteReady", routeReady, "high", "Gate ready"),
    crewAlmostHome: cue("crewAlmostHome", crewAlmostHome, "high", "Crew near home"),
    miriObjectiveChanged: cue("miriObjectiveChanged", false, "low", "Miri updates"),
    projectBuildReady: cue("projectBuildReady", projectBuildReady, "high", "Board ready")
  };
}

function cue(
  cueKey: VillageAmbientCueVisualKey,
  active: boolean,
  intensity: VillageAmbientCueVisualState["intensity"],
  label: string
): VillageAmbientCueVisualState {
  return {
    cueKey,
    active,
    intensity,
    assetId: AMBIENT_CUE_ASSETS[cueKey],
    sourceLabel: label,
    label
  };
}

export function getVillageActiveAssetIds(state: GameState): readonly VillageAssetId[] {
  return getVillageVisualState(state).activeAssetIds;
}

export function describeVillageVisualState(state: GameState): string {
  const visual = getVillageVisualState(state);
  const prestige = getPrestigeKeys(
    visual.prestige.majorExpeditionCompleteThisWatershed,
    visual.prestige.firstWatershedComplete
  ).join("|") || "none";
  const ambientCues = visual.ambience.activeCueKeys.join("|") || "none";
  return `projects=${visual.completedProjectCount} routes=${visual.unlockedRouteCount} seals=${visual.purchasedSealCount} primers=${visual.purchasedPrimerCount} archives=${visual.filedArchiveCount} activeConditions=${visual.activeConditionCount} completedConditions=${visual.completedConditionCount} prestige=${prestige} ambientCues=${ambientCues} objective=${visual.objective.objectiveId}:${visual.objective.targetBuildingId ?? "none"} assets=${visual.activeAssetIds.length} hash=${visual.hash}`;
}

export function describeVillageWalkingMoment(state: GameState): string {
  if (state.prestige.watershed.lifetimeMarks > 0) return "Blue rainlight rims the Lantern Gate where the first Watershed mark survived.";
  if (state.prestige.watershed.majorExpeditionsThisGeneration > 0) return "Homecoming flags still flicker by the gate after the Major Expedition return.";
  if (isVillageProjectCompleted(state, "archive-departure-plans")) return "The Board archive blinks dry and stubborn beside the route notes.";
  if (state.expedition.active) return "A crew light slides past the Lantern Gate, tiny and determined.";
  if (isVillageProjectCompleted(state, "map-the-switchyard")) return "Switchyard marks glow across the Board like a path that finally admitted it exists.";
  if (isVillageProjectCompleted(state, "rig-lantern-gate-beacon")) return "The Lantern Gate beacon pulses through the rain and makes the commons feel watched over.";
  if (isVillageProjectCompleted(state, "patch-glowhouse-skylights")) return "Patched Glowhouse skylights throw warm squares onto the wet path.";
  return getMiriDialogue(state);
}

export function hashVillageVisualForTest(visualState: VillageVisualState): string {
  return hashVisual(visualState);
}

function getLightingMode(hasBeacon: boolean, hasSkylights: boolean, firstWatershedComplete: boolean): VillageLightingMode {
  if (firstWatershedComplete) return "postWatershedBlueRim";
  if (hasBeacon) return "beaconGold";
  if (hasSkylights) return "skylightWarmth";
  return "baselineRain";
}

function uniqueAssets(assetIds: readonly VillageAssetId[]): readonly VillageAssetId[] {
  return [...new Set(assetIds)].sort();
}

function getProjectVisualState(
  state: GameState,
  key: VillageProjectVisualKey
): VillageProjectVisualState {
  const projectId = getProjectIdForVisualKey(key);
  const completed = projectId ? isVillageProjectCompleted(state, projectId) : false;

  return {
    completed,
    projectId,
    assetIds: completed ? PROJECT_ASSETS[key] : []
  };
}

function getObjectiveVisualState(state: GameState): VillageObjectiveVisualState {
  const objective = getRunObjective(state);
  return {
    objectiveId: objective.id,
    targetBuildingId: objective.targetBuildingId ?? null,
    availableNow: Boolean(objective.availableNow),
    actionLabel: objective.actionLabel ?? null
  };
}

function getPrestigeKeys(
  majorExpeditionCompleteThisWatershed: boolean,
  firstWatershedComplete: boolean
): VillagePrestigeVisualKey[] {
  return [
    ...(firstWatershedComplete ? (["firstWatershedComplete"] as const) : []),
    ...(majorExpeditionCompleteThisWatershed
      ? (["majorExpeditionCompleteThisWatershed"] as const)
      : [])
  ].sort();
}
