import {
  WORLD_EVIDENCE_DEFINITIONS,
  WORLD_POSTCARD_DEFINITIONS,
  getWorldEvidenceDefinition,
  getWorldPostcardDefinition,
  getWorldPostcardForRoute
} from "../content/worldEvidence";
import type {
  GameState,
  RouteCompletionState,
  RouteId,
  WorldEvidenceId,
  WorldEvidenceState,
  WorldPostcardId
} from "./types";
import type {
  EvidenceLedgerStatus,
  PostcardLedgerStatus,
  WorldEvidenceLedgerView
} from "./worldEvidenceTypes";

export function createInitialWorldEvidenceState(): WorldEvidenceState {
  return {
    discoveredEvidenceIds: [],
    acknowledgedEvidenceIds: [],
    discoveredPostcardIds: [],
    acknowledgedPostcardIds: [],
    featuredPostcardId: null,
    lastRevealPostcardId: null
  };
}

export function getWorldEvidenceLedgerView(
  state: GameState
): WorldEvidenceLedgerView {
  const synced = getSyncedWorldEvidenceState(state);
  const evidenceRows = WORLD_EVIDENCE_DEFINITIONS.map((definition) => {
    const discovered = synced.discoveredEvidenceIds.includes(definition.id);
    const acknowledged = synced.acknowledgedEvidenceIds.includes(definition.id);
    const status: EvidenceLedgerStatus = !discovered
      ? "locked"
      : acknowledged
        ? "acknowledged"
        : "new";
    return {
      id: definition.id,
      title: definition.title,
      copy: definition.ledgerCopy,
      statusCopy: definition.statusCopy,
      status,
      postcardId: definition.postcardId,
      audioCueKey: definition.audioCueKey
    };
  });
  const postcardRows = WORLD_POSTCARD_DEFINITIONS.map((definition) => {
    const discovered = synced.discoveredPostcardIds.includes(definition.id);
    const acknowledged = synced.acknowledgedPostcardIds.includes(definition.id);
    const featured = synced.featuredPostcardId === definition.id;
    return {
      id: definition.id,
      title: definition.title,
      routeId: definition.routeId,
      flavor: definition.flavor,
      lockedPreview: definition.lockedPreview,
      visualReplacementKind: definition.visualReplacementKind,
      status: getPostcardLedgerStatus(state, definition.id, {
        discovered,
        acknowledged,
        featured
      })
    };
  });
  const rememberedRoutePostcardCount = postcardRows.filter(
    (postcard) =>
      postcard.routeId &&
      (postcard.status === "remembered" ||
        postcard.status === "acknowledged" ||
        postcard.status === "featured")
  ).length;
  const featuredPostcardTitle = synced.featuredPostcardId
    ? getWorldPostcardDefinition(synced.featuredPostcardId)?.title ?? null
    : null;

  return {
    evidenceRows,
    postcardRows,
    discoveredEvidenceCount: synced.discoveredEvidenceIds.length,
    discoveredPostcardCount: synced.discoveredPostcardIds.length,
    rememberedRoutePostcardCount,
    featuredPostcardTitle,
    lastRevealPostcardId: synced.lastRevealPostcardId
  };
}

export function syncWorldEvidenceFromState(state: GameState): GameState {
  const synced = getSyncedWorldEvidenceState(state);
  return synced === state.worldEvidence
    ? state
    : { ...state, worldEvidence: synced };
}

export function discoverRouteWorldEvidence(
  state: GameState,
  routeId: RouteId
): GameState {
  const postcard = getWorldPostcardForRoute(routeId);
  if (!postcard) return state;
  return addWorldEvidence(state, postcard.evidenceId, postcard.id);
}

export function discoverGreenlineWorldEvidence(state: GameState): GameState {
  return addWorldEvidence(
    state,
    "evidence.greenline_locked_preview",
    "atlas_tier_1_greenline_postcard"
  );
}

export function acknowledgeWorldEvidence(
  state: GameState,
  evidenceId: WorldEvidenceId
): GameState {
  if (!state.worldEvidence.discoveredEvidenceIds.includes(evidenceId)) {
    return state;
  }
  return {
    ...state,
    worldEvidence: {
      ...state.worldEvidence,
      acknowledgedEvidenceIds: uniqueIds([
        ...state.worldEvidence.acknowledgedEvidenceIds,
        evidenceId
      ])
    }
  };
}

export function acknowledgeWorldPostcard(
  state: GameState,
  postcardId: WorldPostcardId
): GameState {
  if (!state.worldEvidence.discoveredPostcardIds.includes(postcardId)) {
    return state;
  }
  return {
    ...state,
    worldEvidence: {
      ...state.worldEvidence,
      acknowledgedPostcardIds: uniqueIds([
        ...state.worldEvidence.acknowledgedPostcardIds,
        postcardId
      ])
    }
  };
}

export function featureWorldPostcard(
  state: GameState,
  postcardId: WorldPostcardId | null
): GameState {
  if (
    postcardId !== null &&
    !state.worldEvidence.discoveredPostcardIds.includes(postcardId)
  ) {
    return state;
  }
  return {
    ...state,
    worldEvidence: {
      ...state.worldEvidence,
      featuredPostcardId: postcardId
    }
  };
}

export function createWorldEvidenceStateFromProgress(
  routeCompletions: RouteCompletionState,
  firstWatershedComplete: boolean
): WorldEvidenceState {
  return mergeWorldEvidenceProgress(
    createInitialWorldEvidenceState(),
    routeCompletions,
    firstWatershedComplete,
    { markReveal: false }
  );
}

export function mergeWorldEvidenceProgress(
  current: WorldEvidenceState,
  routeCompletions: RouteCompletionState,
  firstWatershedComplete: boolean,
  options: { markReveal?: boolean } = {}
): WorldEvidenceState {
  let next = current;
  for (const postcard of WORLD_POSTCARD_DEFINITIONS) {
    if (!postcard.routeId) continue;
    if ((routeCompletions[postcard.routeId] ?? 0) <= 0) continue;
    next = addToWorldEvidenceState(
      next,
      postcard.evidenceId,
      postcard.id,
      Boolean(options.markReveal)
    );
  }
  if (firstWatershedComplete) {
    next = addToWorldEvidenceState(
      next,
      "evidence.greenline_locked_preview",
      "atlas_tier_1_greenline_postcard",
      Boolean(options.markReveal)
    );
  }
  return next;
}

function getSyncedWorldEvidenceState(state: GameState): WorldEvidenceState {
  return mergeWorldEvidenceProgress(
    state.worldEvidence,
    state.prestige.lifetimeRouteCompletions,
    hasCompletedFirstWatershed(state)
  );
}

function addWorldEvidence(
  state: GameState,
  evidenceId: WorldEvidenceId,
  postcardId: WorldPostcardId
): GameState {
  return {
    ...state,
    worldEvidence: addToWorldEvidenceState(
      state.worldEvidence,
      evidenceId,
      postcardId,
      true
    )
  };
}

function addToWorldEvidenceState(
  current: WorldEvidenceState,
  evidenceId: WorldEvidenceId,
  postcardId: WorldPostcardId,
  markReveal: boolean
): WorldEvidenceState {
  const alreadyDiscovered =
    current.discoveredEvidenceIds.includes(evidenceId) &&
    current.discoveredPostcardIds.includes(postcardId);
  return {
    ...current,
    discoveredEvidenceIds: uniqueIds([
      ...current.discoveredEvidenceIds,
      evidenceId
    ]),
    discoveredPostcardIds: uniqueIds([
      ...current.discoveredPostcardIds,
      postcardId
    ]),
    lastRevealPostcardId:
      markReveal && !alreadyDiscovered
        ? postcardId
        : current.lastRevealPostcardId
  };
}

function getPostcardLedgerStatus(
  state: GameState,
  postcardId: WorldPostcardId,
  saved: {
    discovered: boolean;
    acknowledged: boolean;
    featured: boolean;
  }
): PostcardLedgerStatus {
  const definition = getWorldPostcardDefinition(postcardId);
  if (!definition) return "undiscovered";
  if (saved.featured) return "featured";
  if (saved.acknowledged) return "acknowledged";
  if (definition.lockedPreview) {
    return saved.discovered || hasCompletedFirstWatershed(state)
      ? "locked-preview"
      : "undiscovered";
  }
  if (saved.discovered) return "remembered";
  if (definition.routeId && state.discoveries.includes(definition.routeId)) {
    return "discovered";
  }
  return "undiscovered";
}

function hasCompletedFirstWatershed(state: GameState): boolean {
  return (
    state.prestige.watershed.lifetimeMarks > 0 ||
    state.prestige.watershed.generation > 0
  );
}

function uniqueIds<T extends string>(ids: readonly T[]): T[] {
  return Array.from(new Set(ids));
}
