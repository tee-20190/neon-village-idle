import {
  SISTER_SCENE_DEFINITIONS,
  getSisterSceneDefinition,
  type SisterSceneDefinition,
  type SisterSceneTriggerType
} from "../content/sisterRecognition";
import type { GameState, SisterSceneId } from "./types";
import { getWorldEvidenceLedgerView } from "./worldEvidence";

export type SisterSceneStatus = "locked" | "pending" | "seen";

export interface SisterSceneRow {
  readonly id: SisterSceneId;
  readonly title: string;
  readonly triggerType: SisterSceneTriggerType;
  readonly line: string;
  readonly body: string;
  readonly zoneId: SisterSceneDefinition["zoneId"];
  readonly status: SisterSceneStatus;
  readonly statusCopy: string;
  readonly visualReplacementKind: SisterSceneDefinition["visualReplacementKind"];
  readonly audioCueKey: SisterSceneDefinition["audioCueKey"];
}

export interface SisterRecognitionView {
  readonly unlocked: boolean;
  readonly pendingScene: SisterSceneRow | null;
  readonly sceneRows: readonly SisterSceneRow[];
  readonly seenSceneCount: number;
  readonly pendingSceneCount: number;
  readonly ambientLine: string;
  readonly dockSummary: string;
}

export function getSisterRecognitionView(
  state: GameState
): SisterRecognitionView {
  const unlocked = hasPurchasedWatershedSeal(state);
  const rows = SISTER_SCENE_DEFINITIONS.map((definition) =>
    getSisterSceneRow(state, definition)
  );
  const pendingRows = rows.filter((row) => row.status === "pending");
  const seenSceneCount = rows.filter((row) => row.status === "seen").length;

  return {
    unlocked,
    pendingScene: pendingRows[0] ?? null,
    sceneRows: rows,
    seenSceneCount,
    pendingSceneCount: pendingRows.length,
    ambientLine: getSisterAmbientLine(state, pendingRows[0] ?? null),
    dockSummary: getSisterDockSummary(state, unlocked, pendingRows.length, seenSceneCount)
  };
}

export function acknowledgeSisterScene(
  state: GameState,
  sceneId: SisterSceneId
): GameState {
  const row = getSisterRecognitionView(state).sceneRows.find(
    (scene) => scene.id === sceneId
  );
  if (!row || row.status !== "pending") return state;
  return {
    ...state,
    sisterScenesSeen: uniqueSceneIds([...state.sisterScenesSeen, sceneId]),
    notifications: [
      `Sister recognition filed: ${row.title}.`,
      ...state.notifications
    ].slice(0, 8)
  };
}

function getSisterSceneRow(
  state: GameState,
  definition: SisterSceneDefinition
): SisterSceneRow {
  const eligible = isSisterSceneEligible(state, definition);
  const seen = state.sisterScenesSeen.includes(definition.id);
  const status: SisterSceneStatus = !eligible
    ? "locked"
    : seen
      ? "seen"
      : "pending";

  return {
    id: definition.id,
    title: definition.title,
    triggerType: definition.triggerType,
    line: definition.line,
    body: definition.body,
    zoneId: definition.zoneId,
    status,
    statusCopy: getStatusCopy(definition.triggerType, status),
    visualReplacementKind: definition.visualReplacementKind,
    audioCueKey: definition.audioCueKey
  };
}

function isSisterSceneEligible(
  state: GameState,
  definition: SisterSceneDefinition
): boolean {
  if (!hasPurchasedWatershedSeal(state)) return false;
  const evidence = getWorldEvidenceLedgerView(state);
  switch (definition.triggerType) {
    case "first_watershed_seal":
      return true;
    case "route_evidence":
      return evidence.evidenceRows.some(
        (row) =>
          row.id !== "evidence.greenline_locked_preview" &&
          row.status !== "locked"
      );
    case "greenline_locked_preview":
      return evidence.evidenceRows.some(
        (row) =>
          row.id === "evidence.greenline_locked_preview" &&
          row.status !== "locked"
      );
  }
}

function getSisterAmbientLine(
  state: GameState,
  pendingScene: SisterSceneRow | null
): string {
  if (pendingScene) return pendingScene.line;
  if (!hasCompletedFirstWatershed(state)) {
    return "Sister: The dock stays quiet until the rainline gives us proof.";
  }
  if (!hasPurchasedWatershedSeal(state)) {
    return "Sister: The dock has proof, but no one has spent a mark for it yet.";
  }
  if (state.sisterScenesSeen.includes("sister.greenline_warning")) {
    return "Sister: Keep the Greenline sealed on the page. Honest maps can say no.";
  }
  if (state.sisterScenesSeen.includes("sister.first_evidence_line")) {
    return "Sister: Evidence is useful when it argues back.";
  }
  return "Sister: Stay close to the Atlas. The rainline notices patterns.";
}

function getSisterDockSummary(
  state: GameState,
  unlocked: boolean,
  pendingSceneCount: number,
  seenSceneCount: number
): string {
  if (!hasCompletedFirstWatershed(state)) {
    return "Sister recognition: dock locked";
  }
  if (!unlocked) {
    return "Sister recognition: spend a Watershed Seal";
  }
  if (pendingSceneCount > 0) {
    return `Sister recognition: ${pendingSceneCount} pending`;
  }
  return `Sister recognition: ${seenSceneCount}/3 seen`;
}

function getStatusCopy(
  triggerType: SisterSceneTriggerType,
  status: SisterSceneStatus
): string {
  if (status === "seen") return "Seen and filed.";
  if (status === "pending") return "Recognition pending.";
  switch (triggerType) {
    case "first_watershed_seal":
      return "Spend a Watershed Seal to draw Sister to the dock.";
    case "route_evidence":
      return "File route evidence after Sister arrives.";
    case "greenline_locked_preview":
      return "Reveal the locked Greenline preview; it is not a route.";
  }
}

function hasCompletedFirstWatershed(state: GameState): boolean {
  return (
    state.prestige.watershed.lifetimeMarks > 0 ||
    state.prestige.watershed.generation > 0
  );
}

function hasPurchasedWatershedSeal(state: GameState): boolean {
  return Object.values(state.prestige.watershed.sealLevels).some(
    (level) => level > 0
  );
}

function uniqueSceneIds(ids: readonly SisterSceneId[]): SisterSceneId[] {
  return SISTER_SCENE_DEFINITIONS.map((definition) => definition.id).filter(
    (sceneId) => ids.includes(sceneId)
  );
}

export { getSisterSceneDefinition };
