import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WorkbenchPanel } from "./WorkbenchPanel";
import { initialState, startRoute } from "../sim/engine";

afterEach(() => {
  cleanup();
});

function workbenchState() {
  return startRoute(
    {
      ...initialState(),
      hasSeenTitle: true,
      r: { ...initialState().r, scrap: 160, power: 40, light: 40 }
    },
    "sump_dive"
  );
}

describe("WorkbenchPanel full calibration UI", () => {
  it("switches puzzle families and dispatches a real charge-routing reward", () => {
    const state = workbenchState();
    const dispatch = vi.fn();

    render(<WorkbenchPanel state={state} dispatch={dispatch} />);

    fireEvent.click(screen.getByRole("tab", { name: /Charge Routing/ }));
    expect(screen.getByRole("button", { name: "Safe Venting" })).toBeTruthy();
    expect(screen.getByText("Projected grade")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Apply Calibration" }));

    expect(dispatch).toHaveBeenCalledTimes(1);
    const action = dispatch.mock.calls[0][0];
    const next = action(state);
    expect(next.activeRoute?.calibration.stabilityBoost).toBeGreaterThan(0);
    expect(next.activeRoute?.calibration.sessions[0].puzzleType).toBe("charge_routing");
  });

  it("mounts the promoted Pumphouse visual derivative without replacing controls", () => {
    const state = workbenchState();
    const { container } = render(<WorkbenchPanel state={state} dispatch={vi.fn()} />);

    const plate = container.querySelector<HTMLElement>(
      '[data-region="pumphouse-visual-plate"]'
    );
    const image = plate?.querySelector<HTMLImageElement>("img");

    expect(plate).toBeTruthy();
    expect(image?.getAttribute("src")).toContain("gearwell_pumphouse_panel_1280.webp");
    expect(screen.getByRole("tab", { name: /Pressure Stabilizer/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Apply Calibration" })).toBeTruthy();
  });

  it("keeps abandon non-punitive", () => {
    const state = workbenchState();
    const dispatch = vi.fn();

    render(<WorkbenchPanel state={state} dispatch={dispatch} />);
    fireEvent.click(screen.getByRole("button", { name: "Abandon" }));

    const action = dispatch.mock.calls[0][0];
    const next = action(state);
    expect(next.activeRoute?.calibration.slotsUsed).toBe(0);
    expect(next.r).toEqual(state.r);
  });
});
