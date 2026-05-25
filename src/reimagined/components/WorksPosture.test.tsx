import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AscendPanel } from "./AscendPanel";
import { RefineryPanel } from "./RefineryPanel";
import { StatsPanel } from "./StatsPanel";
import { Tabs } from "./Tabs";
import { WorkbenchPanel } from "./WorkbenchPanel";
import {
  applyQaState,
  getNextActionTarget,
  getPanelReadinessCue,
  initialState,
  selectWorksPosture,
  startRoute
} from "../sim/engine";
import type { GameState } from "../sim/types";

afterEach(() => {
  cleanup();
});

function postureState(selected = false): GameState {
  const state = applyQaState("session7-posture");
  return selected
    ? state
    : {
        ...state,
        worksPosture: initialState().worksPosture
      };
}

describe("Works posture UI", () => {
  it("renders preview deltas, active state, and clear/switch clarity", () => {
    const state = postureState(true);
    const dispatch = vi.fn();
    render(<AscendPanel state={state} dispatch={dispatch} />);

    expect(screen.getByRole("heading", { name: /Works Posture/ })).toBeTruthy();
    expect(screen.getByText("Route Charter")).toBeTruthy();
    expect(screen.getByText("Active")).toBeTruthy();
    expect(screen.getAllByText(/Riser Echo Run forecast/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/No Cogs, Charge, Light/).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Clear posture" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Switch posture" }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Clear posture" }));
    const clearAction = dispatch.mock.calls[0][0];
    expect(clearAction(state).worksPosture.selectedId).toBeNull();
  });

  it("dispatches a selected posture from the preview surface", () => {
    const state = postureState(false);
    const dispatch = vi.fn();
    render(<AscendPanel state={state} dispatch={dispatch} />);

    fireEvent.click(screen.getAllByRole("button", { name: "Select posture" })[0]);

    const action = dispatch.mock.calls[0][0];
    expect(action(state).worksPosture.selectedId).toBe("route_charter");
  });

  it("shows selected posture on Workbench, Refinery, and Stats without making it mandatory", () => {
    const base = postureState(false);
    const benchState = startRoute(selectWorksPosture(base, "bench_steward"), "gear_stair");
    const refineryState = selectWorksPosture(base, "refinery_governor");

    render(
      <>
        <WorkbenchPanel state={benchState} dispatch={vi.fn()} />
        <RefineryPanel state={refineryState} dispatch={vi.fn()} />
        <StatsPanel state={refineryState} />
      </>
    );

    expect(screen.getAllByText("Works posture").length).toBeGreaterThan(0);
    expect(screen.getByText("Bench Steward")).toBeTruthy();
    expect(screen.getByText(/Workbench slots now: 6 optional/)).toBeTruthy();
    expect(screen.getAllByText(/Refinery Governor/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Clear or switch it from Major Expedition|switch or clear from Major Expedition/).length).toBeGreaterThan(0);
  });

  it("does not create tab badge pressure from posture state alone", () => {
    const state: GameState = {
      ...initialState(),
      hasSeenTitle: true,
      ascension: { count: 1, perks: {}, turns: 1 },
      cycle: 2,
      worksPosture: {
        selectedId: "refinery_governor",
        changedAtCycle: 2,
        changeCount: 1
      }
    };
    const objective = getNextActionTarget(state);
    const ascendCue = getPanelReadinessCue(state, "ascend", objective);
    const { container } = render(
      <Tabs state={state} objective={objective} onSelect={vi.fn()} />
    );

    const ascendTab = screen.getByRole("tab", { name: "Ascend" });
    expect(ascendCue.status).not.toBe("ready");
    expect(ascendTab.className).not.toContain("is-cue-ready");
    expect(ascendTab.className).not.toContain("is-objective-tab");
    expect(container.querySelector(".wta-tab-badge")).toBeNull();
  });
});
