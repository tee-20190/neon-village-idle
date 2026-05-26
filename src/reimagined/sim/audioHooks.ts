import type { GameState } from "./types";

export type WorksAudioCueId = "route_return" | "project_complete" | "major_expedition";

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
      id: "route_return",
      label: "Route return sting",
      trigger: "Latest route-return proof is filed.",
      hookKey: state.lastRouteReturn
        ? `route_return:${state.lastRouteReturn.routeId}:${state.lastRouteReturn.completedCount}`
        : null,
      assetStatus: "Hook only; no route-return audio asset is claimed.",
      restraint: "No repeat nag after the return is reviewed."
    },
    {
      id: "project_complete",
      label: "Project completion clank",
      trigger: "A Workshop project comes online.",
      hookKey: builtProjectIds.length > 0 ? `project_complete:${builtProjectIds.join(".")}` : null,
      assetStatus: "Hook only; needs final project-complete earcon.",
      restraint: "Project audio is event feedback, not a new reward surface."
    },
    {
      id: "major_expedition",
      label: "Major Expedition seal",
      trigger: "A Major Expedition completes and files remembered proof.",
      hookKey: state.ascension.count > 0 ? `major_expedition:${state.ascension.count}` : null,
      assetStatus: "Hook only; needs final expedition sting.",
      restraint: "Sound toggle gates playback; visuals and copy remain sufficient."
    }
  ];
}

export function latestWorksAudioCueKey(state: GameState): string | null {
  const last = state.log.at(-1);
  if (!last) return null;
  if (state.lastRouteReturn && last.text.includes(" returned with ")) {
    return `route_return:${state.lastRouteReturn.routeId}:${state.lastRouteReturn.completedCount}`;
  }
  if (last.kind === "milestone" && last.text.endsWith(" came online.")) {
    const builtProjectIds = Object.keys(state.projects)
      .filter((id) => state.projects[id])
      .sort();
    return builtProjectIds.length > 0 ? `project_complete:${builtProjectIds.join(".")}` : null;
  }
  if (last.kind === "ascend") {
    return `major_expedition:${state.ascension.count}`;
  }
  return null;
}
