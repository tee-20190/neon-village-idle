import { playMusicLoop } from "./AudioEngine";
import type { GameState } from "../sim/types";
import {
  DEFAULT_HUB_ZONE_ID,
  HUB_ZONE_REGISTRY,
  type HubZoneId
} from "../village/hubZones";
import type { VillageTransitionKey, VillageVisualState } from "../village/visualTypes";

export type MusicStateId = "hub" | "planning" | "ceremony";

export interface MusicCohabitationContext {
  readonly currentZoneId?: HubZoneId;
  readonly modalSuppressed?: boolean;
  readonly reducedMotion?: boolean;
}

export interface MusicCohabitationSnapshot {
  readonly zoneId: HubZoneId;
  readonly zoneAudioBedKey: string;
  readonly selectedMusicStateId: MusicStateId;
  readonly modalSuppressed: boolean;
  readonly reducedMotion: boolean;
  readonly stateModel: "global-three-state";
  readonly phaserAudio: false;
  readonly voiceOver: false;
}

let activeMusicStateId: MusicStateId | null = null;

export function update(
  visualState: VillageVisualState,
  gameState: GameState,
  context: MusicCohabitationContext = {}
): void {
  const nextStateId = getMusicCohabitationSnapshot(
    visualState,
    gameState,
    context
  ).selectedMusicStateId;

  if (nextStateId === activeMusicStateId) return;

  activeMusicStateId = nextStateId;
  playMusicLoop(nextStateId);
}

export function getMusicCohabitationSnapshot(
  visualState: VillageVisualState,
  gameState: GameState,
  context: MusicCohabitationContext = {}
): MusicCohabitationSnapshot {
  const zoneId =
    context.currentZoneId ?? gameState.currentZoneId ?? DEFAULT_HUB_ZONE_ID;
  const selectedMusicStateId = hasCeremonyTransition(visualState.activeTransitionKeys)
    ? "ceremony"
    : getBaseMusicState(gameState);

  return {
    zoneId,
    zoneAudioBedKey: HUB_ZONE_REGISTRY[zoneId].audioBedKey,
    selectedMusicStateId,
    modalSuppressed: Boolean(context.modalSuppressed),
    reducedMotion: Boolean(context.reducedMotion),
    stateModel: "global-three-state",
    phaserAudio: false,
    voiceOver: false
  };
}

export function resetMusicControllerForTest(): void {
  activeMusicStateId = null;
}

function getBaseMusicState(gameState: GameState): MusicStateId {
  return gameState.expedition.active ? "planning" : "hub";
}

function hasCeremonyTransition(
  transitionKeys: readonly VillageTransitionKey[]
): boolean {
  return transitionKeys.some(
    (key) => key.startsWith("prestige:") || key === "project:mapSwitchyard"
  );
}
