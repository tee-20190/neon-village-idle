import { playMusicLoop } from "./AudioEngine";
import type { GameState } from "../sim/types";
import type { VillageTransitionKey, VillageVisualState } from "../village/visualTypes";

type MusicStateId = "hub" | "planning" | "ceremony";

let activeMusicStateId: MusicStateId | null = null;

export function update(
  visualState: VillageVisualState,
  gameState: GameState
): void {
  const nextStateId = hasCeremonyTransition(visualState.activeTransitionKeys)
    ? "ceremony"
    : getBaseMusicState(gameState);

  if (nextStateId === activeMusicStateId) return;

  activeMusicStateId = nextStateId;
  playMusicLoop(nextStateId);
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
