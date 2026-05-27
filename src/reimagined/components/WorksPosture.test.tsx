import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AscendPanel } from "./AscendPanel";
import { RefineryPanel } from "./RefineryPanel";
import { SettingsMenu } from "./SettingsMenu";
import { StatsPanel } from "./StatsPanel";
import { Tabs } from "./Tabs";
import { WorkbenchPanel } from "./WorkbenchPanel";
import {
  applyQaState,
  getNextActionTarget,
  getPanelReadinessCue,
  initialState,
  selectWorksPosture,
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
    expect(screen.getAllByText("Survey Posture").length).toBeGreaterThan(0);
    expect(screen.getByText("Active")).toBeTruthy();
    expect(screen.getAllByText(/forecast/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/No Cogs, Charge, Light/).length).toBeGreaterThan(0);
    expect(screen.getByText("Posture comprehension check")).toBeTruthy();
    expect(screen.getByText("What is your active posture?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Clear posture" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Switch posture" }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Clear posture" }));
    const clearAction = dispatch.mock.calls[0][0];
    expect(clearAction(state).worksPosture.active).toBe("balanced");
  });

  it("dispatches a selected posture from the preview surface", () => {
    const state = postureState(false);
    const dispatch = vi.fn();
    render(<AscendPanel state={state} dispatch={dispatch} />);

    fireEvent.click(screen.getAllByRole("button", { name: "Select posture" })[0]);

    const action = dispatch.mock.calls[0][0];
    expect(action(state).worksPosture.active).toBe("survey");
  });

  it("shows selected posture on Refinery and Stats without making it mandatory", () => {
    const base = postureState(false);
    const refineryState = selectWorksPosture(base, "foundry");

    render(
      <>
        <WorkbenchPanel state={selectWorksPosture(base, "lamplight")} dispatch={vi.fn()} />
        <RefineryPanel state={refineryState} dispatch={vi.fn()} />
        <StatsPanel state={refineryState} />
      </>
    );

    expect(screen.getAllByText("Works posture").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Workbench slots now/)).toBeNull();
    expect(screen.getAllByText(/Foundry Posture/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Clear or switch it from Major Expedition|switch or clear from Major Expedition/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Current bottleneck:/)).toBeTruthy();
    expect(screen.getByText(/Other postures remain viable/)).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Trust Drawers/ })).toBeTruthy();
    expect(screen.getByText("Shared allocation grammar")).toBeTruthy();
    expect(screen.getByText("Formula source drawers")).toBeTruthy();
    expect(screen.getByText("Save/export trust")).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Progression Museum/ })).toBeTruthy();
    expect(screen.getByText("Audio identity hooks")).toBeTruthy();
    expect(screen.getAllByText(/Procedural Web Audio bridge/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("The Works Ledger").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Certified route return").length).toBeGreaterThan(0);
    expect(screen.getByText("Terms used by the Ledger")).toBeTruthy();
    expect(screen.getByText("Works Glossary")).toBeTruthy();
    expect(screen.getAllByText("Major Expedition").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Manual overclock").length).toBeGreaterThan(0);
    expect(screen.getByText("Atlas clue ledger")).toBeTruthy();
    expect(screen.getByText(/Route Memory permanence/)).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Closed-Beta Readiness/ })).toBeTruthy();
    expect(screen.getAllByText("Local QA instrumentation").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: /Dark-Pattern Audit/ })).toBeTruthy();
    expect(screen.getByText("No daily pressure")).toBeTruthy();
  });

  it("surfaces density controls and save export trust in settings", () => {
    const state = postureState(false);
    const dispatch = vi.fn();
    render(
      <SettingsMenu
        state={state}
        open
        onClose={vi.fn()}
        dispatch={dispatch}
        onHardReset={vi.fn()}
      />
    );

    expect(screen.getByText("Panel density")).toBeTruthy();
    expect(screen.getByText("Quiet Hours")).toBeTruthy();
    expect(screen.getByText("Capture / presentation options")).toBeTruthy();
    expect(screen.getByText("Save/export trust")).toBeTruthy();
    expect(screen.getByText(/checksum/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy export" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Download backup" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Compact" }));
    const action = dispatch.mock.calls[0][0];
    expect(action(state).settings.densityMode).toBe("compact");

    fireEvent.click(screen.getAllByRole("button", { name: "OFF" })[1]);
    const quietAction = dispatch.mock.calls[1][0];
    expect(quietAction(state).settings.quietMode).toBe(true);
  });

  it("does not create tab badge pressure from posture state alone", () => {
    const state: GameState = {
      ...initialState(),
      hasSeenTitle: true,
      ascension: { count: 1, perks: {}, turns: 1 },
      cycle: 2,
      worksPosture: {
        unlocked: true,
        active: "foundry",
        unlockedIds: ["survey", "lamplight", "foundry"],
        retunesThisExpedition: 1,
        lastRetunedAtExpedition: 1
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
