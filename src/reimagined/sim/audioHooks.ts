import type { GameState } from "./types";

export type WorksAudioCueId =
  | "manual_crank"
  | "route_return"
  | "project_complete"
  | "major_expedition";

export interface WorksAudioCueDescriptor {
  id: WorksAudioCueId;
  key: string;
}

export interface WorksAudioHook {
  id: WorksAudioCueId;
  label: string;
  trigger: string;
  hookKey: string | null;
  assetStatus: string;
  restraint: string;
}

export function deriveWorksAudioHooks(state: GameState): WorksAudioHook[] {
  const builtProjectIds = Object.keys(state.projects)
    .filter((id) => state.projects[id])
    .sort();
  return [
    {
      id: "manual_crank",
      label: "Manual crank tick",
      trigger: "The player pulls the Hand Crank.",
      hookKey: state.manual.clicks > 0 ? `manual_crank:${state.manual.clicks}` : null,
      assetStatus: "Procedural Web Audio bridge; no final crank asset is claimed.",
      restraint: "Sound setting and Quiet Mode gate playback."
    },
    {
      id: "route_return",
      label: "Route return sting",
      trigger: "Latest route-return proof is filed.",
      hookKey: state.lastRouteReturn
        ? `route_return:${state.lastRouteReturn.routeId}:${state.lastRouteReturn.completedCount}`
        : null,
      assetStatus: "Procedural Web Audio bridge; no final route-return asset is claimed.",
      restraint: "No repeat nag after the return is reviewed."
    },
    {
      id: "project_complete",
      label: "Project completion clank",
      trigger: "A Workshop project comes online.",
      hookKey: builtProjectIds.length > 0 ? `project_complete:${builtProjectIds.join(".")}` : null,
      assetStatus: "Procedural Web Audio bridge; no final project earcon is claimed.",
      restraint: "Project audio is event feedback, not a new reward surface."
    },
    {
      id: "major_expedition",
      label: "Major Expedition seal",
      trigger: "A Major Expedition completes and files remembered proof.",
      hookKey: state.ascension.count > 0 ? `major_expedition:${state.ascension.count}` : null,
      assetStatus: "Procedural Web Audio bridge; no final expedition sting is claimed.",
      restraint: "Sound toggle gates playback; visuals and copy remain sufficient."
    }
  ];
}

export function deriveWorksAudioCueKey(
  previous: GameState | null,
  state: GameState
): string | null {
  if (!previous) return null;
  if (state.manual.clicks > previous.manual.clicks) {
    return `manual_crank:${state.manual.clicks}`;
  }
  const routeKey = routeReturnCueKey(state);
  if (routeKey && routeKey !== routeReturnCueKey(previous)) return routeKey;

  const projectKey = projectCompleteCueKey(state);
  if (projectKey && projectKey !== projectCompleteCueKey(previous)) return projectKey;

  const expeditionKey = majorExpeditionCueKey(state);
  if (expeditionKey && expeditionKey !== majorExpeditionCueKey(previous)) {
    return expeditionKey;
  }
  return null;
}

export function latestWorksAudioCueKey(state: GameState): string | null {
  const last = state.log.at(-1);
  if (!last) return null;
  if (last.text.startsWith("Hand Crank pulled")) {
    return state.manual.clicks > 0 ? `manual_crank:${state.manual.clicks}` : null;
  }
  if (state.lastRouteReturn && last.text.includes(" returned with ")) {
    return routeReturnCueKey(state);
  }
  if (last.kind === "milestone" && last.text.endsWith(" came online.")) {
    return projectCompleteCueKey(state);
  }
  if (last.kind === "ascend") {
    return majorExpeditionCueKey(state);
  }
  return null;
}

export function parseWorksAudioCueKey(
  key: string | null
): WorksAudioCueDescriptor | null {
  if (!key) return null;
  const id = key.split(":")[0] as WorksAudioCueId;
  if (
    id !== "manual_crank" &&
    id !== "route_return" &&
    id !== "project_complete" &&
    id !== "major_expedition"
  ) {
    return null;
  }
  return { id, key };
}

function routeReturnCueKey(state: GameState): string | null {
  return state.lastRouteReturn
    ? `route_return:${state.lastRouteReturn.routeId}:${state.lastRouteReturn.completedCount}`
    : null;
}

function projectCompleteCueKey(state: GameState): string | null {
  const builtProjectIds = Object.keys(state.projects)
    .filter((id) => state.projects[id])
    .sort();
  return builtProjectIds.length > 0 ? `project_complete:${builtProjectIds.join(".")}` : null;
}

function majorExpeditionCueKey(state: GameState): string | null {
  return state.ascension.count > 0 ? `major_expedition:${state.ascension.count}` : null;
}
