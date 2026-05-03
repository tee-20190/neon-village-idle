import { createInitialGameState } from "../sim/core";
import { deserializeGame, serializeGame } from "../sim/save";
import type { GameState } from "../sim/types";

export const STORAGE_KEY = "neon-village-idle-save";
export const LOCAL_STORAGE_SAVE_DEBOUNCE_MS = 5_000;

export function saveGameToLocalStorage(state: GameState): void {
  window.localStorage.setItem(STORAGE_KEY, serializeGame(state));
}

export function createDebouncedLocalStorageSave(
  delayMs = LOCAL_STORAGE_SAVE_DEBOUNCE_MS
) {
  let latestState: GameState | null = null;
  let pendingTimer: number | null = null;

  const cancel = () => {
    if (pendingTimer === null) return;
    window.clearTimeout(pendingTimer);
    pendingTimer = null;
  };

  const flush = () => {
    if (!latestState) return;
    cancel();
    saveGameToLocalStorage(latestState);
    latestState = null;
  };

  return {
    schedule(state: GameState): void {
      latestState = state;
      if (pendingTimer !== null) return;
      pendingTimer = window.setTimeout(() => {
        flush();
      }, delayMs);
    },
    saveNow(state: GameState): void {
      latestState = state;
      flush();
    },
    flush,
    cancel
  };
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
