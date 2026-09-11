import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { dismissTitle, initialState } from "../sim/engine";
import { ResourceBar } from "./ResourceBar";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("lets a gain pulse finish during continuous production, then permits another", () => {
  vi.useFakeTimers();
  const state = dismissTitle(initialState());
  const { container, rerender } = render(
    <ResourceBar state={state} onToggleSettings={() => {}} />
  );
  const gain = (scrap: number) => rerender(
    <ResourceBar state={{ ...state, r: { ...state.r, scrap } }} onToggleSettings={() => {}} />
  );

  gain(1);
  const pill = container.querySelector(".wta-resource.is-scrap");
  expect(pill?.classList.contains("is-pulsing")).toBe(true);
  for (let scrap = 2; scrap <= 80; scrap += 1) {
    act(() => vi.advanceTimersByTime(2));
    gain(scrap);
    expect(container.querySelector(".wta-resource.is-scrap")).toBe(pill);
  }

  act(() => vi.advanceTimersByTime(62));
  expect(container.querySelector(".wta-resource.is-scrap")?.classList.contains("is-pulsing")).toBe(false);
  gain(81);
  expect(container.querySelector(".wta-resource.is-scrap")?.classList.contains("is-pulsing")).toBe(true);
});
