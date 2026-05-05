import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createInitialGameState } from "../sim/state";
import type {
  AutomationState,
  GameState,
  RouteMemoryUpgradeId
} from "../sim/types";

import { RememberedRoutinesPanel } from "./RememberedRoutinesPanel";

function withMemoryPrimer(
  state: GameState,
  upgradeId: RouteMemoryUpgradeId
): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: Array.from(
          new Set([
            ...state.prestige.memoryPrimer.purchasedUpgradeIds,
            upgradeId
          ])
        )
      }
    }
  };
}

function withAutomation(
  state: GameState,
  automation: Partial<AutomationState>
): GameState {
  return { ...state, automation: { ...state.automation, ...automation } };
}

describe("RememberedRoutinesPanel", () => {
  it("renders three disabled rows with locked copy when no primers are purchased", () => {
    const onSetAutomation = vi.fn();
    render(
      <RememberedRoutinesPanel
        game={createInitialGameState(0)}
        onSetAutomation={onSetAutomation}
      />
    );

    const rows = screen.getAllByTestId("routine-row");
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(row.getAttribute("aria-disabled")).toBe("true");
    }
    expect(
      screen.getByText(
        "Learning Remembered Rows would teach the Solder Nook to press parts on its own."
      )
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Salvage Habits would let the Solder Nook keep supplies packed without prompting."
      )
    ).toBeTruthy();
    expect(
      screen.getByText("Lantern Recall would let a courier rerun the last route from memory.")
    ).toBeTruthy();
  });

  it("does not call onSetAutomation when a locked toggle is clicked", () => {
    const onSetAutomation = vi.fn();
    render(
      <RememberedRoutinesPanel
        game={createInitialGameState(0)}
        onSetAutomation={onSetAutomation}
      />
    );
    fireEvent.click(screen.getByLabelText(/auto-press parts/i));
    expect(onSetAutomation).not.toHaveBeenCalled();
  });

  it("calls onSetAutomation with autoPressParts:true when the earned toggle is clicked", () => {
    const onSetAutomation = vi.fn();
    const game = withAutomation(
      withMemoryPrimer(createInitialGameState(0), "remembered_rows"),
      { routinesOnboardingDismissed: true }
    );
    render(<RememberedRoutinesPanel game={game} onSetAutomation={onSetAutomation} />);
    fireEvent.click(screen.getByLabelText(/auto-press parts/i));
    expect(onSetAutomation).toHaveBeenCalledWith(
      expect.objectContaining({ autoPressParts: true })
    );
  });

  it("shows the onboarding hint when a routine is earned and the hint is not dismissed", () => {
    const game = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
    render(<RememberedRoutinesPanel game={game} onSetAutomation={vi.fn()} />);
    expect(screen.getByText(/The village can remember this rhythm now\./i)).toBeTruthy();
  });

  it("dismisses the onboarding hint when the dismiss button is clicked", () => {
    const onSetAutomation = vi.fn();
    const game = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
    render(<RememberedRoutinesPanel game={game} onSetAutomation={onSetAutomation} />);
    fireEvent.click(
      screen.getByRole("button", { name: /dismiss remembered routines hint/i })
    );
    expect(onSetAutomation).toHaveBeenCalledWith({
      routinesOnboardingDismissed: true
    });
  });

  it("keeps the onboarding hint hidden after dismissal", () => {
    const game = withAutomation(
      withMemoryPrimer(createInitialGameState(0), "remembered_rows"),
      { routinesOnboardingDismissed: true }
    );
    render(<RememberedRoutinesPanel game={game} onSetAutomation={vi.fn()} />);
    expect(screen.queryByText(/The village can remember this rhythm now\./i)).toBeNull();
  });

  it("auto-dismisses the hint when a routine is toggled on while the hint is visible", () => {
    const onSetAutomation = vi.fn();
    const game = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
    render(<RememberedRoutinesPanel game={game} onSetAutomation={onSetAutomation} />);
    fireEvent.click(screen.getByLabelText(/auto-press parts/i));

    const calls = onSetAutomation.mock.calls.flat();
    const merged = Object.assign({}, ...calls);
    expect(merged).toMatchObject({
      autoPressParts: true,
      routinesOnboardingDismissed: true
    });
  });

  it("auto-dismisses the hint when the supply target changes first", () => {
    const onSetAutomation = vi.fn();
    const game = withMemoryPrimer(createInitialGameState(0), "salvage_habits");
    render(<RememberedRoutinesPanel game={game} onSetAutomation={onSetAutomation} />);

    fireEvent.change(screen.getByLabelText(/supply target/i), {
      target: { value: "6" }
    });

    expect(onSetAutomation).toHaveBeenCalledWith({
      supplyTarget: 6,
      routinesOnboardingDismissed: true
    });
  });

  it("auto-dismisses the hint when the repeat route changes first", () => {
    const onSetAutomation = vi.fn();
    const game = withMemoryPrimer(createInitialGameState(0), "lantern_recall");
    render(<RememberedRoutinesPanel game={game} onSetAutomation={onSetAutomation} />);

    fireEvent.change(screen.getByLabelText(/repeat route/i), {
      target: { value: "market_alley_ruins" }
    });

    expect(onSetAutomation).toHaveBeenCalledWith({
      autoRepeatRouteId: "market_alley_ruins",
      routinesOnboardingDismissed: true
    });
  });
});
