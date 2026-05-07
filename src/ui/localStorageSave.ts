import { createInitialGameState } from "../sim/core";
import { deserializeGame, serializeGame } from "../sim/save";
import type { GameState } from "../sim/types";
import {
  mirrorDesktopSavePayload,
  readDesktopSavePayload
} from "./desktopBridge";

export const STORAGE_KEY = "neon-village-idle-save";
export const STORAGE_BACKUP_KEY = "neon-village-idle-save-backup";
export const LOCAL_STORAGE_SAVE_DEBOUNCE_MS = 5_000;
export const SAVE_EXPORT_MIME_TYPE = "application/json";

export interface SaveExport {
  filename: string;
  mimeType: typeof SAVE_EXPORT_MIME_TYPE;
  payload: string;
}

export function saveGameToLocalStorage(state: GameState): void {
  const payload = serializeGame(state);
  const previousPayload = window.localStorage.getItem(STORAGE_KEY);
  if (previousPayload) {
    window.localStorage.setItem(STORAGE_BACKUP_KEY, previousPayload);
  }
  window.localStorage.setItem(STORAGE_KEY, payload);
  mirrorDesktopSavePayload(payload);
}

export function createSaveExport(
  state: GameState,
  now = new Date()
): SaveExport {
  return {
    filename: `neon-village-save-${formatSaveExportTimestamp(now)}.json`,
    mimeType: SAVE_EXPORT_MIME_TYPE,
    payload: serializeGame(state)
  };
}

export function parseImportedSavePayload(raw: string): GameState {
  const parsed = JSON.parse(raw) as unknown;
  if (!isImportableSavePayload(parsed)) {
    throw new Error("Import file is not a Neon Village save.");
  }
  return deserializeGame(raw);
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
  const desktopPayload = readDesktopSavePayload();
  if (desktopPayload) {
    try {
      window.localStorage.setItem(STORAGE_KEY, desktopPayload);
      return deserializeGame(desktopPayload);
    } catch {
      console.warn("[desktop-save] Desktop save payload was invalid; using browser fallback.");
    }
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return createInitialGameState();

  try {
    mirrorDesktopSavePayload(raw);
    return deserializeGame(raw);
  } catch {
    return loadGameFromBackupStorage() ?? createInitialGameState();
  }
}

function loadGameFromBackupStorage(): GameState | null {
  const backup = window.localStorage.getItem(STORAGE_BACKUP_KEY);
  if (!backup) return null;

  try {
    const loaded = deserializeGame(backup);
    window.localStorage.setItem(STORAGE_KEY, backup);
    mirrorDesktopSavePayload(backup);
    return {
      ...loaded,
      notifications: [
        "Recovered from local backup save.",
        ...loaded.notifications
      ].slice(0, 8)
    };
  } catch {
    return null;
  }
}

function formatSaveExportTimestamp(now: Date): string {
  return now.toISOString().slice(0, 19).replace(/[:T]/g, "-");
}

function isImportableSavePayload(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "state" in value &&
    typeof (value as { state?: unknown }).state === "object" &&
    (value as { state?: unknown }).state !== null &&
    !Array.isArray((value as { state?: unknown }).state)
  );
}
