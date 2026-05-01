import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAVE_VERSION } from "../sim/balance";
import { createInitialGameState } from "../sim/core";
import {
  loadGameFromLocalStorage,
  saveGameToLocalStorage,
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
});
