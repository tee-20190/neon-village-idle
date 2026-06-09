import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import ReimaginedApp from "../App";
import { dismissTitle, getNextActionTarget, initialState } from "../sim/engine";
import { clearSave } from "../sim/save";
import { ResourceBar } from "./ResourceBar";
import { SettingsMenu } from "./SettingsMenu";
import { Stage } from "./Stage";
import { Tabs } from "./Tabs";
import { TitleOverlay } from "./TitleOverlay";

afterEach(() => {
  cleanup();
  clearSave();
});

describe("V27 intro video gap pass", () => {
  it("pulses a resource pill when its value increments", async () => {
    const state = dismissTitle(initialState());
    const { container, rerender } = render(
      <ResourceBar state={state} onToggleSettings={vi.fn()} />
    );

    rerender(
      <ResourceBar
        state={{
          ...state,
          r: { ...state.r, scrap: state.r.scrap + 1 },
          lifetime: { ...state.lifetime, scrap: state.lifetime.scrap + 1 }
        }}
        onToggleSettings={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(container.querySelector(".wta-resource.is-scrap")?.className).toContain(
        "is-pulsing"
      );
    });
  });

  it("shows a centered milestone card when the 10-pull milestone fires", async () => {
    render(<ReimaginedApp />);

    fireEvent.click(screen.getByRole("button", { name: "Enter The Works" }));
    const crank = await screen.findByRole("button", { name: "Crank The Works" });

    for (let i = 0; i < 10; i += 1) {
      fireEvent.click(crank);
    }

    const toast = await screen.findByRole("button", {
      name: "Dismiss milestone filed notice"
    });
    expect(toast.textContent).toContain("10-pull snack milestone");
    expect(toast.textContent).toContain("Filed");
  });

  it("renders slow CSS-owned gear motion and a visible tier pressure rail", () => {
    const { container } = render(<Stage state={dismissTitle(initialState())} />);

    const gears = Array.from(container.querySelectorAll<SVGGElement>(".wta-stage-gear"));
    const gearDurations = gears.map(readGearDuration).filter((duration) => duration > 0);
    expect(gears.length).toBeGreaterThan(0);
    expect(gearDurations.some((duration) => duration >= 55 && duration <= 70)).toBe(true);
    expect(
      gears.some(
        (gear) =>
          gear.classList.contains("is-reverse") &&
          readGearDuration(gear) >= 85 &&
          readGearDuration(gear) <= 105
      )
    ).toBe(true);

    expect(container.querySelector('[data-region="tier-rail-pressure"]')).not.toBeNull();
    expect(container.querySelector(".wta-tier-current-anchor")).not.toBeNull();
    expect(container.textContent).toContain("YOU ARE HERE: THE WORKS - TIER 1");
    expect(container.textContent).toContain("LOCKED - TIER 5");
  });

  it("keeps fresh-state tab pills free of ellipsized descriptions", () => {
    const { container } = render(
      <Tabs state={dismissTitle(initialState())} onSelect={vi.fn()} />
    );

    expect(container.querySelector(".wta-tab-unlock")).toBeNull();
    const tabText = Array.from(container.querySelectorAll("[role='tab']")).map(
      (tab) => tab.textContent ?? ""
    );
    expect(tabText.join(" ")).not.toContain("…");
    expect(tabText.join(" ")).not.toContain("...");
  });

  it("keeps reset out of the topbar and behind Settings confirmation", () => {
    const onHardReset = vi.fn();
    const onClose = vi.fn();
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    const state = dismissTitle(initialState());

    render(
      <>
        <ResourceBar state={state} onToggleSettings={vi.fn()} />
        <SettingsMenu
          state={state}
          open
          onClose={onClose}
          dispatch={vi.fn()}
          onHardReset={onHardReset}
        />
      </>
    );

    const topbarButtons = Array.from(document.querySelectorAll(".wta-topbar button")).map(
      (button) => button.textContent
    );
    expect(topbarButtons).toEqual(["SETTINGS"]);

    fireEvent.click(screen.getByRole("button", { name: "Reset save" }));
    expect(confirmSpy).toHaveBeenCalledWith("Wipe save and reset all progress?");
    expect(onHardReset).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    confirmSpy.mockRestore();
  });

  it("surfaces Gearwell on the title screen without adding intro paragraphs", () => {
    render(<TitleOverlay onEnter={vi.fn()} />);

    expect(screen.getByText("What Turns Above")).toBeTruthy();
    expect(screen.getByText("Climb the deeps of the Gearwell.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Enter The Works" })).toBeTruthy();
    expect(document.querySelectorAll(".wta-title-tag").length).toBe(1);
  });

  it("verifies the fresh NextAction crank objective and Hire-Fixer promotion", () => {
    const fresh = dismissTitle(initialState());
    const freshObjective = getNextActionTarget(fresh);
    expect(freshObjective.text).toBe("Pull the Hand Crank for immediate Scrap.");
    expect(freshObjective.cta).toBe("Pull the Hand Crank");
    expect(freshObjective.targetId).toBe("manual-crank");

    const hireReadyObjective = getNextActionTarget({
      ...fresh,
      manual: { ...fresh.manual, clicks: 1 },
      r: { ...fresh.r, scrap: 8 },
      lifetime: { ...fresh.lifetime, scrap: 8 }
    });
    expect(hireReadyObjective.text).toBe("Hire another Fixer to parallelize The Works.");
    expect(hireReadyObjective.cta).toBe("Hire Fixer");
    expect(hireReadyObjective.targetId).toBe("upgrade-fixer_slot");
  });
});

function readGearDuration(gear: SVGGElement): number {
  const match = /--wta-gear-duration:\s*([0-9.]+)s/.exec(gear.getAttribute("style") ?? "");
  return match ? Number(match[1]) : 0;
}
