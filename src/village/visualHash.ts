import type { VillageVisualState } from "./visualTypes";

export interface VillageVisualHashPayload {
  readonly projects: readonly string[];
  readonly routes: readonly string[];
  readonly seals: readonly string[];
  readonly primers: readonly string[];
  readonly archives: readonly string[];
  readonly conditions: readonly string[];
  readonly prestige: readonly string[];
  readonly ambientCues: readonly string[];
  readonly objective: readonly string[];
  readonly sister?: readonly string[];
  readonly reactionSignals?: readonly string[];
  readonly assets: readonly string[];
}

export function getVillageVisualHash(payload: VillageVisualHashPayload): string {
  return `village:${fnv1a(stableStringify(payload)).toString(36)}`;
}

export function getVillageVisualStateHash(
  visualState: VillageVisualState
): string {
  return getVillageVisualHash({
    projects: Object.entries(visualState.projects)
      .filter(([, project]) => project.completed)
      .map(([key]) => key)
      .sort(),
    routes: Object.entries(visualState.routes)
      .filter(([, route]) => route.unlocked)
      .sort(([, left], [, right]) => left.order - right.order)
      .map(([key]) => key),
    seals: Object.entries(visualState.seals)
      .filter(([, seal]) => seal.purchased)
      .sort(([, left], [, right]) => left.sealIndex - right.sealIndex)
      .map(([key]) => key),
    primers: Object.entries(visualState.primers)
      .filter(([, primer]) => primer.purchased)
      .sort(([, left], [, right]) => left.primerIndex - right.primerIndex)
      .map(([key]) => key),
    archives: Object.entries(visualState.archives)
      .filter(([, archive]) => archive.filed)
      .sort(([, left], [, right]) => left.archiveIndex - right.archiveIndex)
      .map(([key]) => key),
    conditions: Object.entries(visualState.conditions)
      .filter(([, condition]) => condition.active || condition.completed)
      .sort(([, left], [, right]) => left.conditionIndex - right.conditionIndex)
      .map(([key, condition]) =>
        condition.active ? `${key}:active` : `${key}:completed`
      ),
    prestige: Object.entries(visualState.prestige)
      .filter(([key, value]) => key !== "assetIds" && value === true)
      .map(([key]) => key)
      .sort(),
    ambientCues: [...visualState.ambience.activeCueKeys].sort(),
    objective: [
      visualState.objective.objectiveId,
      visualState.objective.targetBuildingId ?? "none",
      visualState.objective.availableNow ? "available" : "waiting"
    ],
    sister: [
      visualState.sisterRecognition.pendingSceneId ?? "none",
      `${visualState.sisterRecognition.seenSceneCount}`,
      `${visualState.sisterRecognition.pendingSceneCount}`
    ],
    reactionSignals: (visualState.reactionSignals ?? [])
      .filter((signal) => signal.active)
      .map(formatReactionSignalForHash)
      .sort(),
    assets: [...visualState.activeAssetIds].sort()
  });
}

function formatReactionSignalForHash(
  signal: VillageVisualState["reactionSignals"][number]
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

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, nested]) => `${JSON.stringify(key)}:${stableStringify(nested)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
