import type { SisterSceneId } from "../sim/types";

export type SisterSceneTriggerType =
  | "first_watershed_seal"
  | "route_evidence"
  | "greenline_locked_preview";

export type SisterSceneZoneId = "rainline-dock" | "project-board-archive";

export interface SisterSceneDefinition {
  readonly id: SisterSceneId;
  readonly title: string;
  readonly triggerType: SisterSceneTriggerType;
  readonly line: string;
  readonly body: string;
  readonly zoneId: SisterSceneZoneId;
  readonly visualReplacementKind: "sister_scenelet_placeholder";
  readonly audioCueKey: "sfx_sister_recognition";
}

export const SISTER_SCENE_IDS = [
  "sister.dock_first_watershed",
  "sister.first_evidence_line",
  "sister.greenline_warning"
] as const satisfies readonly SisterSceneId[];

export const SISTER_SCENE_DEFINITIONS: readonly SisterSceneDefinition[] = [
  {
    id: "sister.dock_first_watershed",
    title: "Dock lantern raised",
    triggerType: "first_watershed_seal",
    line: "Sister: You spent a mark. Good. Now the rainline knows you can be changed by it.",
    body: "Text-only scenelet placeholder: Sister stands at the Rainline Dock, lantern up, acknowledging the first permanent seal.",
    zoneId: "rainline-dock",
    visualReplacementKind: "sister_scenelet_placeholder",
    audioCueKey: "sfx_sister_recognition"
  },
  {
    id: "sister.first_evidence_line",
    title: "Evidence laid flat",
    triggerType: "route_evidence",
    line: "Sister: Proof is not comfort. It is a better kind of trouble.",
    body: "Text-only scenelet placeholder: Sister studies the filed route evidence beside the Atlas line.",
    zoneId: "project-board-archive",
    visualReplacementKind: "sister_scenelet_placeholder",
    audioCueKey: "sfx_sister_recognition"
  },
  {
    id: "sister.greenline_warning",
    title: "Greenline stays sealed",
    triggerType: "greenline_locked_preview",
    line: "Sister: A sealed Greenline card is still a warning, not a door.",
    body: "Text-only scenelet placeholder: Sister points to the locked Greenline preview and leaves the route closed.",
    zoneId: "rainline-dock",
    visualReplacementKind: "sister_scenelet_placeholder",
    audioCueKey: "sfx_sister_recognition"
  }
] as const;

export function getSisterSceneDefinition(id: SisterSceneId) {
  return SISTER_SCENE_DEFINITIONS.find((definition) => definition.id === id);
}

export function isSisterSceneId(id: unknown): id is SisterSceneId {
  return (
    typeof id === "string" &&
    SISTER_SCENE_IDS.some((sceneId) => sceneId === id)
  );
}
