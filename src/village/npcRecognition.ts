import type { HubZoneId } from "./hubZones";
import type {
  VillageTransitionKey,
  VillageVisualState
} from "./visualTypes";

export type VillageNpcId = "miri" | "sister";

export interface NpcRecognitionEvent {
  readonly eventId: string;
  readonly npcId: VillageNpcId;
  readonly zoneId: HubZoneId;
  readonly priority: number;
  readonly line: string;
  readonly transitionKey?: VillageTransitionKey;
}

export function getNpcRecognitionEvents(
  transitionKeys: readonly VillageTransitionKey[],
  visualState: VillageVisualState
): readonly NpcRecognitionEvent[] {
  const events: NpcRecognitionEvent[] = [];

  for (const transitionKey of transitionKeys) {
    const event = getNpcRecognitionEventForTransition(
      transitionKey,
      visualState
    );
    if (event) events.push(event);
  }

  return [...dedupeRecognitionEvents(events)]
    .sort((left, right) => right.priority - left.priority)
    .slice(0, 5);
}

export function getNpcAmbientLine(
  npcId: VillageNpcId,
  visualState: VillageVisualState,
  zoneId: HubZoneId
): string {
  if (npcId === "sister") {
    if (visualState.prestige.firstWatershedComplete) {
      return "Sister: So the rainline has an edge. That makes this worse, not better.";
    }
    return "Sister: The dock stays quiet until the rainline gives us proof.";
  }

  if (zoneId === "rainline-dock" && visualState.prestige.firstWatershedComplete) {
    return "Miri: The Atlas gets one postcard line at a time. None of them are doors yet.";
  }
  if (visualState.completedConditionCount > 0) {
    return "Miri: The gate scars are not decoration. They are the run arguing back.";
  }
  if (visualState.filedArchiveCount > 0) {
    return "Miri: The Board remembers better than people do when the rain gets loud.";
  }
  if (visualState.unlockedRouteCount >= 3) {
    return "Miri: Three routes means the commons has a pattern, not just luck.";
  }
  if (visualState.completedProjectCount > 0) {
    return "Miri: Built things change the room. That's the point.";
  }
  return "Miri: I can fix anything here except the rain's attitude.";
}

function getNpcRecognitionEventForTransition(
  transitionKey: VillageTransitionKey,
  visualState: VillageVisualState
): NpcRecognitionEvent | null {
  if (transitionKey === "prestige:firstWatershedComplete") {
    return {
      eventId: "sister:first-watershed-dock",
      npcId: "sister",
      zoneId: "rainline-dock",
      priority: 100,
      transitionKey,
      line: "Sister: So the rainline has an edge. That makes this worse, not better."
    };
  }

  if (transitionKey.startsWith("route:")) {
    return {
      eventId: `miri:${transitionKey}`,
      npcId: "miri",
      zoneId: "lantern-gate-plaza",
      priority: 70,
      transitionKey,
      line: "Miri: New route mark. Put it on the line before the rain edits it."
    };
  }

  if (transitionKey.startsWith("archive:")) {
    return {
      eventId: `miri:${transitionKey}`,
      npcId: "miri",
      zoneId: "project-board-archive",
      priority: 66,
      transitionKey,
      line: "Miri: Archive pin filed. That one should stay dry enough to trust."
    };
  }

  if (transitionKey.startsWith("condition:")) {
    return {
      eventId: `miri:${transitionKey}`,
      npcId: "miri",
      zoneId: "lantern-gate-plaza",
      priority: 64,
      transitionKey,
      line: visualState.completedConditionCount > 0
        ? "Miri: Condition scar logged. The gate is keeping score now."
        : "Miri: Active condition on the board. Read it before you send anyone out."
    };
  }

  if (transitionKey.startsWith("project:")) {
    return {
      eventId: `miri:${transitionKey}`,
      npcId: "miri",
      zoneId: "project-board-archive",
      priority: 60,
      transitionKey,
      line: "Miri: Project built. The commons should look less temporary now."
    };
  }

  if (transitionKey === "ambientCue:miriObjectiveChanged") {
    return {
      eventId: "miri:objective-changed",
      npcId: "miri",
      zoneId: "commons-plaza",
      priority: 40,
      transitionKey,
      line: "Miri: New next step. Do the simple thing before the rain complicates it."
    };
  }

  return null;
}

function dedupeRecognitionEvents(
  events: readonly NpcRecognitionEvent[]
): readonly NpcRecognitionEvent[] {
  const seen = new Set<string>();
  return events.filter((event) => {
    if (seen.has(event.eventId)) return false;
    seen.add(event.eventId);
    return true;
  });
}
