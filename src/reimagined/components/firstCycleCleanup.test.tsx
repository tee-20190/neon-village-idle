import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AscendPanel } from "./AscendPanel";
import { RefineryPanel } from "./RefineryPanel";
import { ResourceBar } from "./ResourceBar";
import { RoutePanel } from "./RoutePanel";
import { Stage } from "./Stage";
import { isRefineryTabUnlocked, isWorkshopTabUnlocked, Tabs } from "./Tabs";
import { WorkbenchPanel } from "./WorkbenchPanel";
import {
  clearRouteReturn,
  completeRoute,
  dismissTitle,
  initialState,
  manualWork,
  startRoute
} from "../sim/engine";

afterEach(() => {
  cleanup();
});

describe("first-cycle cleanup truthfulness", () => {
  it("does not unlock Workshop from starter rigs alone", () => {
    const fresh = initialState();

    expect(fresh.rigs.inventoryIds.length).toBeGreaterThan(0);
    expect(isWorkshopTabUnlocked(fresh)).toBe(false);
  });

  it("hides the Workshop tab until its context exists", () => {
    const { rerender } = render(
      <Tabs state={initialState()} onSelect={vi.fn()} />
    );

    expect(screen.queryByRole("tab", { name: "Workshop" })).toBeNull();

    rerender(
      <Tabs
        state={{
          ...initialState(),
          r: { ...initialState().r, height: 12, insight: 2 },
          lifetime: { ...initialState().lifetime, routes: 1 }
        }}
        onSelect={vi.fn()}
      />
    );

    const workshop = screen.getByRole("tab", { name: "Workshop" });
    expect((workshop as HTMLButtonElement).disabled).toBe(false);
  });

  it("keeps late systems out of the fresh tab row", () => {
    render(<Tabs state={initialState()} onSelect={vi.fn()} />);

    expect(screen.getByRole("tab", { name: "The Works" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Routes" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Refinery" })).toBeTruthy();
    expect(screen.queryByRole("tab", { name: "Light" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Loadout" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Charge" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Ascend" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Stats" })).toBeNull();
  });

  it("keeps Refinery reachable while an enabled line can drain its own inputs", () => {
    const trapped = {
      ...initialState(),
      hasSeenTitle: true,
      r: { ...initialState().r, scrap: 0, power: 0 },
      refinery: {
        ...initialState().refinery,
        power_to_light: { ...initialState().refinery.power_to_light, enabled: true }
      }
    };

    expect(isRefineryTabUnlocked(trapped)).toBe(true);

    render(<Tabs state={trapped} onSelect={vi.fn()} />);
    expect((screen.getByRole("tab", { name: "Refinery" }) as HTMLButtonElement).disabled).toBe(
      false
    );
  });

  it("keeps an enabled drained refinery line controllable", () => {
    const trapped = {
      ...initialState(),
      hasSeenTitle: true,
      activePanel: "refinery" as const,
      r: { ...initialState().r, scrap: 0, power: 0 },
      refinery: {
        ...initialState().refinery,
        power_to_light: { ...initialState().refinery.power_to_light, enabled: true }
      }
    };
    const dispatch = vi.fn();

    render(<RefineryPanel state={trapped} dispatch={dispatch} />);

    const running = screen.getByRole("button", { name: "Running" });
    fireEvent.click(running);
    expect(dispatch).toHaveBeenCalledTimes(1);

    const action = dispatch.mock.calls[0][0];
    expect(action(trapped).refinery.power_to_light.enabled).toBe(false);
  });

  it("unlocks Workshop after route proof or project context exists", () => {
    const routeProof = {
      ...initialState(),
      r: { ...initialState().r, height: 12, insight: 2 },
      lifetime: { ...initialState().lifetime, routes: 1 }
    };
    const projectContext = {
      ...initialState(),
      projects: { pumphouse_clock: true }
    };

    expect(isWorkshopTabUnlocked(routeProof)).toBe(true);
    expect(isWorkshopTabUnlocked(projectContext)).toBe(true);
  });

  it("keeps project build cards out of Routes", () => {
    render(
      <RoutePanel
        state={{
          ...initialState(),
          r: { ...initialState().r, scrap: 200, power: 80, height: 12, insight: 4 }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(screen.queryByRole("heading", { name: "Projects" })).toBeNull();
    expect(screen.queryByText("Pumphouse Clock")).toBeNull();
    expect(screen.getByText(/Workshop projects spend those materials/)).toBeTruthy();
  });

  it("shows a visible route return summary after the first expedition returns", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 } };
    state = startRoute(state, "sump_dive");
    state = completeRoute(state);

    render(<RoutePanel state={state} dispatch={vi.fn()} />);

    expect(screen.getByText(/Route returned:/)).toBeTruthy();
    expect(screen.getAllByText(/Sump Salvage Dive/).length).toBeGreaterThan(0);
    expect(screen.getByText(/New gear recovered:/)).toBeTruthy();
    expect(screen.getByText(/Salvage Sense/)).toBeTruthy();
    expect(screen.getByText(/New rig recovered:/)).toBeTruthy();
    expect(screen.getByText(/Coil Basket/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Review Gear" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Keep Clear" })).toBeTruthy();
  });

  it("clears a reviewed route-return summary from sim state", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 } };
    state = completeRoute(startRoute(state, "sump_dive"));

    expect(state.lastRouteReturn).not.toBeNull();
    expect(clearRouteReturn(state).lastRouteReturn).toBeNull();
  });

  it("labels unaffordable unlocked routes as locked with missing resources", () => {
    const state = {
      ...initialState(),
      r: { ...initialState().r, height: 12 },
      lifetime: { ...initialState().lifetime, routes: 1 },
      activePanel: "routes" as const
    };

    render(<RoutePanel state={state} dispatch={vi.fn()} />);

    const button = screen.getByRole("button", {
      name: "Locked: Scrap 90 / Power 18"
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("mounts the Workbench pressure tune and dispatches a real calibration action", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 } };
    state = startRoute(state, "sump_dive");
    const dispatch = vi.fn();

    render(<WorkbenchPanel state={state} dispatch={dispatch} />);

    expect(screen.getByRole("heading", { name: /Workbench/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Pressure Stabilizer/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Charge Routing/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /Kit Packing/ })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Apply Calibration" }));
    expect(dispatch).toHaveBeenCalledTimes(1);

    const action = dispatch.mock.calls[0][0];
    const next = action(state);
    expect(next.activeRoute?.calibration.slotsUsed).toBe(1);
    expect(next.workbench.ledgerEntries.length).toBe(1);
  });

  it("renders route returns as a small dismissible topbar notice", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 } };
    state = completeRoute(startRoute(state, "sump_dive"));
    const onDismiss = vi.fn();
    const onOpenRoutes = vi.fn();

    render(
      <ResourceBar
        state={state}
        onHardReset={vi.fn()}
        onToggleSettings={vi.fn()}
        routeReturnNoticeOpen
        routeReturnSummary={state.lastRouteReturn}
        onDismissRouteReturn={onDismiss}
        onOpenRoutes={onOpenRoutes}
      />
    );

    expect(screen.getByText("Route returned")).toBeTruthy();
    expect(screen.getByText("Sump Salvage Dive")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Routes" }));
    expect(onOpenRoutes).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss route return notification" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("keeps the Stage out of persistent route-return overlay mode after notice dismissal", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 } };
    state = completeRoute(startRoute(state, "sump_dive"));

    const { container } = render(
      <Stage state={state} showRouteReturnEvent={false} />
    );

    expect(container.querySelector('[data-region="route-return-stamp"]')).toBeNull();
    expect(container.querySelector('[data-region="route-return-handoff"]')).toBeNull();
    expect(container.querySelector(".wta-stage")?.getAttribute("data-phase")).toBe("routeReady");
  });

  it("keeps route-return copy in the topbar notice instead of a Stage card", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 } };
    state = completeRoute(startRoute(state, "sump_dive"));

    const { container } = render(<Stage state={state} showRouteReturnEvent />);

    expect(container.querySelector('[data-region="route-return-stamp"]')).toBeNull();
    expect(container.querySelector('[data-region="route-return-handoff"]')).toBeNull();
    expect(container.querySelector('[data-region="route-return-flash"]')).not.toBeNull();
    expect(container.querySelector(".wta-stage")?.getAttribute("data-phase")).toBe("routeReturned");
  });

  it("does not surface Auto-Loadout or its no-op perk promise", () => {
    render(
      <AscendPanel
        state={{
          ...initialState(),
          ascension: { count: 1, perks: { automationTier: 1 }, turns: 1 },
          automation: { ...initialState().automation, autoLoadout: true },
          r: { ...initialState().r, cogs: 10 }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(screen.queryByText(/Auto-Loadout/)).toBeNull();
    expect(screen.queryByText("Automation Tier")).toBeNull();
  });

  it("softens frantic crank spam instead of rewarding same-frame clicks", () => {
    let state = initialState();
    state = { ...state, hasSeenTitle: true, t: 1_000 };
    state = manualWork(state);
    const firstPull = state.manual.lastScrap;
    state = manualWork(state);

    expect(state.manual.lastScrap).toBeLessThan(firstPull);
    expect(state.manual.streak).toBe(1);
  });
});
