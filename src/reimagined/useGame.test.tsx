import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect } from "react";

import { useGame, type GameAction } from "./useGame";
import { clearSave, STORAGE_KEY } from "./sim/save";

function TimeProbe() {
  const { state } = useGame();
  return <output aria-label="sim time">{state.t}</output>;
}

function InvalidDispatchProbe() {
  const { state, dispatch } = useGame();

  useEffect(() => {
    dispatch({ bad: true } as unknown as GameAction);
  }, [dispatch]);

  return <output aria-label="scrap">{state.r.scrap}</output>;
}

function AutosaveProbe() {
  const { state, dispatch } = useGame();

  useEffect(() => {
    dispatch((s) => ({ ...s, r: { ...s.r, scrap: 42 } }));
  }, [dispatch]);

  return <output aria-label="scrap">{state.r.scrap}</output>;
}

describe("useGame loop", () => {
  beforeEach(() => {
    clearSave();
    vi.useFakeTimers();
    vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 1);
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    clearSave();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("keeps ticking through the interval heartbeat when animation frames do not fire", () => {
    render(<TimeProbe />);

    expect(Number(screen.getByLabelText("sim time").textContent)).toBe(0);

    act(() => {
      vi.advanceTimersByTime(2_200);
    });

    expect(Number(screen.getByLabelText("sim time").textContent)).toBeGreaterThan(0);
  });

  it("ignores non-function action payloads instead of crashing the app shell", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});

    render(<InvalidDispatchProbe />);

    expect(screen.getByLabelText("scrap").textContent).toBe("0");
  });

  it("heals missing storage by re-saving the mounted state", () => {
    render(<AutosaveProbe />);

    expect(screen.getByLabelText("scrap").textContent).toBe("42");

    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}").r.scrap).toBe(42);

    window.localStorage.clear();

    act(() => {
      window.dispatchEvent(new Event("beforeunload"));
    });

    expect(screen.getByLabelText("scrap").textContent).toBe("42");
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}").r.scrap).toBe(42);
  });
});
