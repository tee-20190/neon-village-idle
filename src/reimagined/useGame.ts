// React hook wrapping the sim engine. Drives the foreground and background
// tick loops, handles autosave, and exposes typed actions.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { applyQaState, initialState, tick } from "./sim/engine";
import { simulateOffline, type OfflineReport } from "./sim/offline";
import { loadState, saveState, clearSave, STORAGE_KEY } from "./sim/save";
import type { GameState } from "./sim/types";

const SAVE_INTERVAL_MS = 5_000;
const MAX_TICK_MS = 200;
const HIDDEN_TAB_TICK_MS = 1_000;

export type GameAction<S extends GameState = GameState> = (state: S) => S;

export interface UseGameApi {
  state: GameState;
  dispatch: (action: GameAction) => void;
  hardReset: () => void;
  offlineReport: OfflineReport | null;
  dismissOfflineReport: () => void;
}

export function useGame(): UseGameApi {
  const [boot] = useState(initialBootState);
  const [state, setState] = useState<GameState>(boot.state);
  const [offlineReport, setOfflineReport] = useState<OfflineReport | null>(
    boot.offline
  );
  const stateRef = useRef(state);
  stateRef.current = state;

  const lastTimeRef = useRef<number>(0);
  const lastSaveRef = useRef<number>(0);
  const saveKnownRef = useRef(boot.loadedFromStorage);

  const resetAfterExternalClear = useCallback(() => {
    const fresh = initialState();
    stateRef.current = fresh;
    setState(fresh);
    setOfflineReport(null);
    saveKnownRef.current = false;
    lastTimeRef.current = performance.now();
    lastSaveRef.current = performance.now();
  }, []);

  const persistCurrent = useCallback(() => {
    if (saveKnownRef.current && !hasStoredSave()) {
      resetAfterExternalClear();
      return;
    }
    saveState(stateRef.current);
    saveKnownRef.current = true;
  }, [resetAfterExternalClear]);

  // RAF drives foreground play; the interval keeps hidden/headless previews moving.
  useEffect(() => {
    let raf = 0;
    let interval = 0;
    const advanceTo = (now: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = now;
      const dt = now - lastTimeRef.current;
      lastTimeRef.current = now;
      // Cap dt to avoid huge jumps when tab regains focus; we run multiple steps
      // up to a budget so background-tab catch-up doesn't explode.
      let remaining = Math.min(5_000, dt);
      let nextState = stateRef.current;
      while (remaining > 0) {
        const step = Math.min(MAX_TICK_MS, remaining);
        nextState = tick(nextState, step);
        remaining -= step;
      }
      if (nextState !== stateRef.current) {
        stateRef.current = nextState;
        setState(nextState);
      }
      // Autosave
      if (now - lastSaveRef.current > SAVE_INTERVAL_MS) {
        lastSaveRef.current = now;
        persistCurrent();
      }
    };
    const loop = (now: number) => {
      advanceTo(now);
      raf = requestAnimationFrame(loop);
    };
    const catchUp = () => advanceTo(performance.now());
    raf = requestAnimationFrame(loop);
    interval = window.setInterval(catchUp, HIDDEN_TAB_TICK_MS);
    document.addEventListener("visibilitychange", catchUp);
    window.addEventListener("focus", catchUp);
    window.addEventListener("pageshow", catchUp);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", catchUp);
      window.removeEventListener("focus", catchUp);
      window.removeEventListener("pageshow", catchUp);
    };
  }, [persistCurrent]);

  // Save on tab hide
  useEffect(() => {
    const onHide = () => persistCurrent();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onHide);
    };
  }, [persistCurrent]);

  const dispatch = useCallback((action: GameAction) => {
    if (typeof action !== "function") {
      if (import.meta.env.DEV) {
        console.warn("[wta] Ignored invalid game action.", action);
      }
      return;
    }
    setState((prev) => {
      const next = action(prev);
      stateRef.current = next;
      return next;
    });
  }, []);

  const hardReset = useCallback(() => {
    clearSave();
    const fresh = initialState();
    stateRef.current = fresh;
    setState(fresh);
    setOfflineReport(null);
    saveKnownRef.current = false;
    lastTimeRef.current = performance.now();
    lastSaveRef.current = performance.now();
  }, []);

  const dismissOfflineReport = useCallback(() => setOfflineReport(null), []);

  return useMemo(
    () => ({
      state,
      dispatch,
      hardReset,
      offlineReport,
      dismissOfflineReport
    }),
    [state, dispatch, hardReset, offlineReport, dismissOfflineReport]
  );
}

function initialBootState(): {
  state: GameState;
  offline: OfflineReport | null;
  loadedFromStorage: boolean;
} {
  if (typeof window !== "undefined") {
    const qaState = new URLSearchParams(window.location.search).get("qaState");
    if (qaState) {
      return { state: applyQaState(qaState), offline: null, loadedFromStorage: false };
    }
  }
  const loaded = loadState();
  if (!loaded) {
    return { state: initialState(), offline: null, loadedFromStorage: false };
  }
  const report = simulateOffline(loaded);
  return {
    state: report.state,
    offline: report.elapsedMs >= 10_000 ? report : null,
    loadedFromStorage: true
  };
}

function hasStoredSave(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return true;
  }
}
