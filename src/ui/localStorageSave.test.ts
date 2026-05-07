import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAVE_VERSION } from "../sim/balance";
import { createInitialGameState } from "../sim/core";
import {
  createDebouncedLocalStorageSave,
  createSaveExport,
  LOCAL_STORAGE_SAVE_DEBOUNCE_MS,
  loadGameFromLocalStorage,
  parseImportedSavePayload,
  SAVE_EXPORT_MIME_TYPE,
  saveGameToLocalStorage,
  STORAGE_BACKUP_KEY,
  STORAGE_KEY
} from "./localStorageSave";

describe("localStorage save adapter", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(20_000);
  });

  afterEach(() => {
    vi.useRealTimers();
    window.localStorage.clear();
  });

  it("persists and loads a versioned save payload with lastSavedAt", () => {
    const state = {
      ...createInitialGameState(1000),
      resources: {
        ...createInitialGameState(1000).resources,
        biomass: 42
      }
    };

    saveGameToLocalStorage(state);

    const raw = window.localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();

    const payload = JSON.parse(raw ?? "{}");
    expect(payload.version).toBe(SAVE_VERSION);
    expect(payload.lastSavedAt).toBe(20_000);
    expect(payload.state.resources.biomass).toBe(42);
    expect(loadGameFromLocalStorage().resources.biomass).toBe(42);
  });

  it("debounces automatic saves and writes the latest state", () => {
    const debouncedSave = createDebouncedLocalStorageSave();
    const first = {
      ...createInitialGameState(1000),
      resources: {
        ...createInitialGameState(1000).resources,
        biomass: 1
      }
    };
    const latest = {
      ...first,
      resources: {
        ...first.resources,
        biomass: 99
      }
    };

    debouncedSave.schedule(first);
    debouncedSave.schedule(latest);

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    vi.advanceTimersByTime(LOCAL_STORAGE_SAVE_DEBOUNCE_MS - 1);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    vi.advanceTimersByTime(1);

    const payload = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(payload.state.resources.biomass).toBe(99);
  });

  it("can flush a pending debounced save immediately", () => {
    const debouncedSave = createDebouncedLocalStorageSave();
    const state = {
      ...createInitialGameState(1000),
      resources: {
        ...createInitialGameState(1000).resources,
        biomass: 7
      }
    };

    debouncedSave.schedule(state);
    debouncedSave.flush();

    const payload = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(payload.state.resources.biomass).toBe(7);
  });

  it("creates a portable save export with a stable file contract", () => {
    const state = {
      ...createInitialGameState(1000),
      resources: {
        ...createInitialGameState(1000).resources,
        biomass: 12
      }
    };

    const saveExport = createSaveExport(
      state,
      new Date("2026-05-06T20:00:00.000Z")
    );

    expect(saveExport.filename).toBe("neon-village-save-2026-05-06-20-00-00.json");
    expect(saveExport.mimeType).toBe(SAVE_EXPORT_MIME_TYPE);
    expect(parseImportedSavePayload(saveExport.payload).resources.biomass).toBe(12);
  });

  it("rejects invalid import payloads instead of replacing the save with a new game", () => {
    expect(() => parseImportedSavePayload("[]")).toThrow(
      "Import file is not a Neon Village save."
    );
    expect(() => parseImportedSavePayload("{")).toThrow();
  });

  it("recovers from the local backup slot when the primary save is corrupted", () => {
    const first = {
      ...createInitialGameState(1000),
      resources: {
        ...createInitialGameState(1000).resources,
        biomass: 21
      }
    };
    const second = {
      ...createInitialGameState(1000),
      resources: {
        ...createInitialGameState(1000).resources,
        biomass: 99
      }
    };

    saveGameToLocalStorage(first);
    saveGameToLocalStorage(second);
    expect(window.localStorage.getItem(STORAGE_BACKUP_KEY)).not.toBeNull();

    window.localStorage.setItem(STORAGE_KEY, "{");

    const recovered = loadGameFromLocalStorage();

    expect(recovered.resources.biomass).toBe(21);
    expect(recovered.notifications[0]).toBe("Recovered from local backup save.");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(
      window.localStorage.getItem(STORAGE_BACKUP_KEY)
    );
  });
});
