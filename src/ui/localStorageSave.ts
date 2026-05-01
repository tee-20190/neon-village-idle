import { createInitialGameState } from "../sim/core";
import { deserializeGame, serializeGame } from "../sim/save";
import type { GameState } from "../sim/types";

export const STORAGE_KEY = "neon-village-idle-save";

export function saveGameToLocalStorage(state: GameState): void {
  window.localStorage.setItem(STORAGE_KEY, serializeGame(state));
}

export function loadGameFromLocalStorage(): GameState {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return createInitialGameState();

  try {
    return deserializeGame(raw);
  } catch {
    return createInitialGameState();
  }
}
