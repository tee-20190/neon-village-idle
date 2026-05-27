import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import ReimaginedApp from "../App";
import { AscendPanel } from "./AscendPanel";
import { ChargePanel } from "./ChargePanel";
import { LoadoutPanel } from "./LoadoutPanel";
import { NextActionBar } from "./NextActionBar";
import { OfflineModal } from "./OfflineModal";
import { RefineryPanel } from "./RefineryPanel";
import { ResourceBar } from "./ResourceBar";
import { SettingsMenu } from "./SettingsMenu";
import { RoutePanel } from "./RoutePanel";
import { Stage } from "./Stage";
import { StageProgress } from "./StageProgress";
import { StatsPanel } from "./StatsPanel";
import {
  deriveTabViewStates,
  isRefineryTabUnlocked,
  isWorkshopTabUnlocked,
  Tabs
} from "./Tabs";
import { WorkbenchPanel } from "./WorkbenchPanel";
import { WorkshopPanel } from "./WorkshopPanel";
import { WorksPanel } from "./WorksPanel";
import { Ticker } from "./Ticker";
import {
  applyQaState,
  ascend,
  clearRouteReturn,
  completeRoute,
  dismissTitle,
  equipRig,
  getPanelReadinessCue,
  getNextActionTarget,
  initialState,
  manualWork,
  runRefineryBatch,
  saveRouteLoadoutMemory,
  setRouteDirective,
  shouldSurfaceRouteReturnNotice,
  startRoute
} from "../sim/engine";
import { clearSave, saveState } from "../sim/save";
import { simulateOffline } from "../sim/offline";
import type { Equipment, GameState } from "../sim/types";
import {
  ASCEND_CHARGE_THRESHOLD,
  ASCEND_HEIGHT_THRESHOLD,
  ASCEND_INSIGHT_THRESHOLD,
  PROJECT_ORDER,
  ROUTE_ORDER
} from "../sim/content";

afterEach(() => {
  vi.useRealTimers();
  cleanup();
  clearSave();
});

function routeMemoryCompressionReadyState(): GameState {
  let state: GameState = {
    ...initialState(),
    hasSeenTitle: true,
    r: {
      ...initialState().r,
      scrap: 1_000,
      power: 500,
      light: 200,
      charge: ASCEND_CHARGE_THRESHOLD,
      height: ASCEND_HEIGHT_THRESHOLD,
      insight: ASCEND_INSIGHT_THRESHOLD
    },
    completedRoutes: { sump_dive: 2 },
    lifetime: { ...initialState().lifetime, routes: 2 },
    projects: {
      pumphouse_clock: true,
      coil_ledger: true,
      route_memory: true
    },
    activePanel: "ascend",
    firstPrompts: {
      ...initialState().firstPrompts,
      routes: true,
      refinery: true,
      workshop: true,
      ascend: true
    }
  };
  state = completeRoute(startRoute(state, "gear_stair"));
  return {
    ...state,
    r: {
      ...state.r,
      scrap: 900,
      power: 420,
      light: 200,
      charge: ASCEND_CHARGE_THRESHOLD,
      height: ASCEND_HEIGHT_THRESHOLD,
      insight: ASCEND_INSIGHT_THRESHOLD
    },
    activePanel: "ascend"
  };
}

function RoutePanelHarness({ initial }: { initial: GameState }) {
  const [state, setState] = useState(initial);
  return (
    <RoutePanel
      state={state}
      dispatch={(action) => setState((current) => action(current))}
    />
  );
}

describe("first-cycle cleanup truthfulness", () => {
  it("does not unlock Workshop from starter rigs alone", () => {
    const fresh = initialState();

    expect(fresh.rigs.inventoryIds.length).toBeGreaterThan(0);
    expect(isWorkshopTabUnlocked(fresh)).toBe(false);
  });

  it("hides the Workshop tab behind the unlock placeholder until its context exists", () => {
    const { rerender } = render(
      <Tabs state={initialState()} onSelect={vi.fn()} />
    );

    expect(screen.queryByRole("tab", { name: "Workshop" })).toBeNull();
    expect(screen.getByText("More to unlock (9)")).toBeTruthy();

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

  it("shows the fresh system map as The Works plus one unlock placeholder", () => {
    render(<Tabs state={initialState()} onSelect={vi.fn()} />);

    expect(screen.getByRole("tab", { name: "The Works" })).toBeTruthy();
    expect(screen.queryByRole("tab", { name: "Routes" })).toBeNull();
    expect(screen.queryByRole("tab", { name: "Stats" })).toBeNull();
    expect(screen.getByText("More to unlock (9)")).toBeTruthy();
    expect(deriveTabViewStates(initialState()).find((tab) => tab.id === "stats")?.unlocked).toBe(false);
    expect(screen.getByRole("tab", { name: "The Works" }).textContent).toContain("▶");
  });

  it("adds shape badges to loud objective tabs", () => {
    const state: GameState = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 40, power: 4 }
    };
    const objective = {
      text: "Start Sump Salvage Dive.",
      cta: "Start Route",
      panel: "routes",
      targetId: "route-sump_dive",
      priority: "route",
      tone: "ready"
    } as const;

    const { container } = render(<Tabs state={state} objective={objective} onSelect={vi.fn()} />);
    const routesTab = screen.getByRole("tab", { name: "Routes" });

    expect(routesTab.className).toContain("is-objective-tab");
    expect(container.querySelector(".wta-tab-badge")?.textContent).toBe("!");
  });

  it("collapses Stage Progress to a plain next-milestone summary", () => {
    const { container } = render(<StageProgress state={initialState()} />);
    const disclosure = container.querySelector(".wta-stage-progress") as HTMLDetailsElement;

    expect(disclosure.open).toBe(false);
    expect(disclosure.textContent).toContain("Next milestone");
    expect(disclosure.textContent).toContain("Sump Salvage Dive needs 35 Scrap, 4 Power.");
    expect(disclosure.textContent).toContain("0/14 milestones reached");
    expect(disclosure.textContent).not.toMatch(/\bdark\b|\blit\b/i);
  });

  it("keeps Works section prose behind help controls by default", () => {
    const { container } = render(<WorksPanel state={initialState()} dispatch={vi.fn()} />);

    expect(screen.getByLabelText("Hand Crank help")).toBeTruthy();
    expect(screen.getByLabelText("Upgrades help")).toBeTruthy();
    expect(screen.getByLabelText("Fixers help")).toBeTruthy();
    expect(screen.getByLabelText("Jobs help")).toBeTruthy();
    expect(screen.queryByText(/Active clicking speeds the first loop/)).toBeNull();
    expect(screen.queryByText(/routing more economy/)).toBeNull();
    expect(screen.queryByText(/snack milestone/)).toBeNull();
    expect(screen.queryByText(/grace pulls/)).toBeNull();
    expect(screen.getByText(/pulls to first reward/)).toBeTruthy();
    expect(screen.getByText(/free pulls/)).toBeTruthy();
    expect(container.querySelector(".wta-fixer.is-selected .wta-fixer-selected-glyph")?.textContent).toBe("✓");
  });

  it("renders Next Action CTA as destination copy with an arrow glyph", () => {
    const objective = {
      text: "Open Routes.",
      cta: "Start Route",
      panel: "routes",
      targetId: "route-sump_dive",
      priority: "route",
      tone: "ready"
    } as const;
    const { container } = render(
      <NextActionBar objective={objective} actionLabel="Routes" onAction={vi.fn()} />
    );

    const cta = container.querySelector(".wta-nextaction-cta");
    expect(cta?.textContent).toContain("Routes");
    expect(cta?.textContent).toContain("→");
    expect(cta?.textContent).not.toMatch(/show me/i);
  });

  it("keeps soft Workbench route-wait guidance out of orange tab-badge pressure", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 } };
    state = startRoute(state, "sump_dive");

    const objective = getNextActionTarget(state);
    const { container } = render(
      <Tabs state={state} objective={objective} onSelect={vi.fn()} />
    );
    const workbench = screen.getByRole("tab", { name: "Workbench" });

    expect(workbench.className).toContain("is-cue-soft");
    expect(workbench.className).not.toContain("is-objective-tab");
    expect(container.querySelector(".wta-tab-badge")).toBeNull();
  });

  it("keeps Upgrades before jobs in the first Works viewport", () => {
    const { container } = render(<WorksPanel state={initialState()} dispatch={vi.fn()} />);

    const upgrades = screen.getByRole("heading", { name: "Upgrades" });
    const jobs = screen.getByRole("heading", { name: "Jobs" });
    expect(container.querySelector(".wta-works-priority")?.contains(upgrades)).toBe(true);
    expect(container.querySelector(".wta-works-secondary")?.contains(jobs)).toBe(true);
    expect(upgrades.compareDocumentPosition(jobs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("keeps Refinery locked until first route proof", () => {
    const scrapOnly = {
      ...initialState(),
      hasSeenTitle: true,
      r: { ...initialState().r, scrap: 80, power: 8 }
    };
    const routeProof = {
      ...scrapOnly,
      r: { ...scrapOnly.r, height: 12, insight: 2 },
      lifetime: { ...scrapOnly.lifetime, routes: 1 }
    };

    expect(isRefineryTabUnlocked(scrapOnly)).toBe(false);
    expect(isRefineryTabUnlocked(routeProof)).toBe(true);
  });

  it("starts Refinery allocation low after route proof", () => {
    render(
      <RefineryPanel
        state={{
          ...initialState(),
          hasSeenTitle: true,
          r: { ...initialState().r, scrap: 80, power: 8, height: 12 },
          lifetime: { ...initialState().lifetime, routes: 1 }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(screen.getByText("Allocation 20%")).toBeTruthy();
    expect(screen.getByText(/Start low/)).toBeTruthy();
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
    expect(screen.queryByRole("button", { name: /Pumphouse Clock/ })).toBeNull();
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
    expect(screen.getAllByText(/Salvage Sense/).length).toBeGreaterThan(0);
    expect(screen.getByText(/New rig recovered:/)).toBeTruthy();
    expect(screen.getAllByText(/Coil Basket/).length).toBeGreaterThan(0);
    expect(screen.getByText("Return autopsy")).toBeTruthy();
    expect(screen.getByText(/Main source:/)).toBeTruthy();
    expect(screen.getByText("Route baseline")).toBeTruthy();
    expect(screen.getAllByText(/Bottleneck:/).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Review Gear" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Keep Clear" })).toBeTruthy();
  });

  it("shows route district forecast, bottleneck, and threshold bars on route cards", () => {
    render(
      <RoutePanel
        state={{
          ...initialState(),
          r: { ...initialState().r, scrap: 100, power: 20 }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(screen.getAllByText("Export").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Forecast:/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Sump Light Filter/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Now").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Breakpoint").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Future Sump returns also bring a small Light sample/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Bottleneck:/).length).toBeGreaterThan(0);
  });

  it("confirms route launch with current-rate net-flow math before spending", () => {
    const dispatch = vi.fn();
    render(
      <RoutePanel
        state={{
          ...initialState(),
          r: { ...initialState().r, scrap: 100, power: 20 },
          rates: { scrap: 1, power: 0.5, light: 0, charge: 0 }
        }}
        dispatch={dispatch}
      />
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Dispatch" })[0]);

    expect(screen.getByRole("dialog", { name: "Dispatch Sump Salvage Dive?" })).toBeTruthy();
    expect(screen.getByText("Cost now")).toBeTruthy();
    expect(screen.getByText("While route runs")).toBeTruthy();
    expect(screen.getAllByText("-35").length).toBeGreaterThan(0);
    expect(screen.getByRole("dialog", { name: "Dispatch Sump Salvage Dive?" }).textContent).toMatch(/\+\d/);
    expect(dispatch).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Dispatch route" }));
    expect(dispatch).toHaveBeenCalledTimes(1);
  });

  it("surfaces Crown Intake and the automation composer as existing route grammar", () => {
    render(
      <RoutePanel
        state={{
          ...initialState(),
          hasSeenTitle: true,
          r: {
            ...initialState().r,
            scrap: 1_000,
            power: 500,
            light: 240,
            charge: 220,
            height: 160,
            insight: 40
          }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(screen.getAllByText(/Crown Intake Sounding/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Crown Intake/).length).toBeGreaterThan(0);
    expect(screen.getByText("Automation composer")).toBeTruthy();
    expect(screen.getByText("Route Loop")).toBeTruthy();
  });

  it("shows compact route topology and capped feed-chain context on route surfaces", () => {
    render(
      <RoutePanel
        state={{
          ...initialState(),
          r: {
            ...initialState().r,
            scrap: 500,
            power: 220,
            light: 80,
            height: 80,
            insight: 12
          },
          completedRoutes: { riser_echo: 1 },
          lifetime: { ...initialState().lifetime, routes: 1 }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(screen.getByText("The Works topology")).toBeTruthy();
    expect(screen.getAllByText("Sump Works").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Gear Stair").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Riser Vents").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Gear Stair -> Sump Works/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Sump Works -> Gear Stair/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Riser Vents -> Gear Stair/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Station:/).length).toBeGreaterThan(0);
    expect(screen.getByText("Station context: Pumphouse Clock")).toBeTruthy();
    expect(screen.getByText(/Station available: Workshop can build Pumphouse Clock/)).toBeTruthy();
    expect(screen.getByLabelText("Station topology rail")).toBeTruthy();
    expect(screen.getAllByText("Coil Ledger").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Route Memory").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Deep route proof preserves filed route history/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Route family leverage").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Sump proof primes Gear Stair/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/1\/2, -5% route time/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/exposed-stair timer/).length).toBeGreaterThan(0);
  });

  it("shows deterministic route anomalies as optional filed context", () => {
    const dispatch = vi.fn();
    const state: GameState = {
      ...initialState(),
      completedRoutes: { sump_dive: 4 },
      lifetime: { ...initialState().lifetime, routes: 4 }
    };

    render(<RoutePanel state={state} dispatch={dispatch} />);

    expect(screen.getByText("Deterministic route anomaly")).toBeTruthy();
    expect(screen.getByText(/No reward is lost while it waits/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "File anomaly context" }));

    const action = dispatch.mock.calls[0][0];
    expect(action(state).worksTexture.acknowledgedAnomalyAtRouteCount).toBe(4);
  });

  it("shows manual overclock only as a capped active-route convenience", () => {
    const dispatch = vi.fn();
    const ready: GameState = {
      ...initialState(),
      cycle: 5,
      r: { ...initialState().r, scrap: 100, power: 20 }
    };
    const state = startRoute(ready, "sump_dive");

    render(<RoutePanel state={state} dispatch={dispatch} />);

    expect(screen.getByText(/grants no unique reward/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Manual overclock:/ }));

    const action = dispatch.mock.calls[0][0];
    expect(action(state).activeRoute?.msRemaining).toBeLessThan(
      state.activeRoute?.msRemaining ?? 0
    );
  });

  it("shows locked station context without pretending the station is a new task", () => {
    render(
      <RoutePanel
        state={{
          ...dismissTitle(initialState()),
          r: { ...initialState().r, insight: 1 }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(screen.getByText("Station context: Pumphouse Clock")).toBeTruthy();
    expect(screen.getByText(/Locked system: Pumphouse Clock needs 1 more Insight/)).toBeTruthy();
    expect(screen.getByText(/Sump Works -> Workshop station/)).toBeTruthy();
  });

  it("shows route directive controls and updates the bounded payoff before dispatch", () => {
    render(
      <RoutePanelHarness
        initial={{
          ...initialState(),
          r: { ...initialState().r, scrap: 100, power: 20 }
        }}
      />
    );

    expect(screen.getAllByText("Route purpose").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Balanced survey").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Expected payoff: No modifier/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole("button", { name: "Proof" })[0]);

    expect(screen.getAllByText("Route proof").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+12% Height\/Insight\/Charge/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Forecast:/).length).toBeGreaterThan(0);
  });

  it("attributes expedition prep directives and readiness stacks in the return summary", () => {
    let state: GameState = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 220, power: 18, height: 10 },
      completedRoutes: { gear_stair: 5 },
      lifetime: { ...initialState().lifetime, routes: 5 },
      activePanel: "routes"
    };
    state = setRouteDirective(state, "gear_stair", "expeditionPrep");
    state = completeRoute(startRoute(state, "gear_stair"));

    render(<RoutePanel state={state} dispatch={vi.fn()} />);

    expect(screen.getByText("Directive: Expedition prep")).toBeTruthy();
    expect(screen.getAllByText(/Expedition prep filed a capped readiness stack/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Readiness stack").length).toBeGreaterThan(0);
    expect(screen.getByText(/Gear Stair: 1\/2/)).toBeTruthy();
    expect(screen.getByText(/Consumed on the next Major Expedition reward/)).toBeTruthy();
  });

  it("attributes route-feed chain progress in the return summary", () => {
    let state: GameState = {
      ...dismissTitle(initialState()),
      r: {
        ...initialState().r,
        scrap: 1_000,
        power: 500,
        light: 180,
        height: 100,
        insight: 20
      },
      activePanel: "routes"
    };
    state = completeRoute(startRoute(state, "riser_echo"));

    render(<RoutePanel state={state} dispatch={vi.fn()} />);

    expect(screen.getAllByText("Feed chain").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Riser Vents -> Gear Stair: 1\/2, -5% route time/).length).toBeGreaterThan(0);
    expect(screen.getByText(/No tab or Next Action fires just because this capped feed exists/)).toBeTruthy();
  });

  it("shows route-memory breakpoint text after per-route breakpoints are filed", () => {
    render(
      <RoutePanel
        state={{
          ...initialState(),
          r: { ...initialState().r, scrap: 120, power: 30 },
          completedRoutes: { sump_dive: 3 },
          projects: { ...initialState().projects, coil_ledger: true }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(screen.getAllByText(/Route Memory: Two-Launch Reserve/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/protects one launch cost/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/protects two launch costs/).length).toBeGreaterThan(0);
  });

  it("shows player-visible route kit save/apply controls and forecast text", () => {
    let state: GameState = {
      ...initialState(),
      r: { ...initialState().r, scrap: 400, power: 140, height: 20 },
      rigs: {
        ...initialState().rigs,
        inventoryIds: [...initialState().rigs.inventoryIds, "coilBasket" as const]
      }
    };
    state = equipRig(state, "coilBasket");
    state = saveRouteLoadoutMemory(state, "gear_stair");
    state = equipRig(state, "salvageYoke");

    render(<RoutePanelHarness initial={state} />);

    expect(
      screen.getByRole("button", { name: "Save current kit for Gear Stair Survey" })
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Apply saved kit for Gear Stair Survey" })
    ).toBeTruthy();
    expect(screen.getByText(/Saved kit forecast:/)).toBeTruthy();
    expect(screen.getByText(/Saved kit delta:/)).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Apply saved kit for Gear Stair Survey" })
    );

    expect(screen.getByText(/Applied kit forecast:/)).toBeTruthy();
    expect(screen.getAllByText(/Tib Frame A/).length).toBeGreaterThan(0);
  });

  it("hides route kit convenience until the route loop has been learned or saved", () => {
    render(
      <RoutePanel
        state={{
          ...initialState(),
          r: { ...initialState().r, scrap: 100, power: 20 }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(
      screen.queryByRole("button", { name: "Save current kit for Sump Salvage Dive" })
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Apply saved kit for Sump Salvage Dive" })
    ).toBeNull();
  });

  it("moves solved route clutter into filed routes without deleting dispatch access", () => {
    const { container } = render(
      <RoutePanel
        state={{
          ...initialState(),
          r: { ...initialState().r, scrap: 500, power: 160, height: 20 },
          completedRoutes: { sump_dive: 6 }
        }}
        dispatch={vi.fn()}
      />
    );

    const activeChoices = container.querySelector('[data-region="active-route-choices"]');
    const filedRoutes = container.querySelector('[data-region="filed-routes"]');
    const activeRouteTitles = Array.from(
      activeChoices?.querySelectorAll(".wta-card-title") ?? []
    ).map((element) => element.textContent ?? "");

    expect(activeRouteTitles).not.toContain("Sump Salvage Dive");
    expect(filedRoutes?.textContent).toContain("Sump Salvage Dive");
    expect(filedRoutes?.textContent).toContain("primes Gear Stair");
    expect(filedRoutes?.textContent).toContain("Dispatch");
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

  it("explains that routes are the main Major Expedition Charge path", () => {
    render(
      <ChargePanel
        state={{
          ...initialState(),
          r: { ...initialState().r, charge: 12, light: 1 },
          rates: { ...initialState().rates, charge: 0.09 }
        }}
      />
    );

    expect(screen.getByText(/Routes are the main way to fill this meter/)).toBeTruthy();
    expect(screen.getByText(/Passive Light pressure is supplemental/)).toBeTruthy();
  });

  it("scrolls the Next Action target's primary control into view", async () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView
    });
    saveState({
      ...dismissTitle(initialState()),
      manual: { ...initialState().manual, clicks: 1 },
      r: { ...initialState().r, scrap: 8 },
      activePanel: "works"
    });

    render(<ReimaginedApp />);
    fireEvent.click(screen.getByRole("button", { name: /Hire another Fixer/ }));

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    const target = document.querySelector<HTMLElement>(
      '[data-objective-target="upgrade-fixer_slot"] .is-primary-action'
    );
    expect(target).toBeTruthy();
    expect(scrollIntoView.mock.contexts[0]).toBe(target);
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

  it("keeps Workbench automation hidden until a signal has been learned", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 } };
    state = startRoute(state, "sump_dive");

    render(<WorkbenchPanel state={state} dispatch={vi.fn()} />);

    expect(screen.queryByText("Mastery & Presets")).toBeNull();
    expect(screen.queryByText(/If High Pressure/)).toBeNull();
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
        onClearRouteReturn={onDismiss}
        onOpenRoutes={onOpenRoutes}
      />
    );

    expect(screen.getByText("Route returned")).toBeTruthy();
    expect(screen.getByText("Sump Salvage Dive")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Routes" }));
    expect(onOpenRoutes).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss route return notification" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Keep Clear" }));
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it("shows five primary resource slots with glyphs on a fresh header", () => {
    render(
      <ResourceBar
        state={dismissTitle(initialState())}
        onHardReset={vi.fn()}
        onToggleSettings={vi.fn()}
      />
    );

    for (const label of ["Scrap", "Power", "Charge", "Height", "Insight"]) {
      expect(screen.getByText(label)).toBeTruthy();
    }

    const icons = Array.from(document.querySelectorAll(".wta-resource-icon")).map(
      (icon) => icon.textContent
    );
    expect(icons).toEqual(expect.arrayContaining(["◆", "⚡", "●", "▲", "◇"]));
    expect(document.querySelectorAll(".wta-resource.is-ghost").length).toBe(4);
  });

  it("labels settings plainly and keeps Stage view help to one default line", () => {
    const state = dismissTitle(initialState());

    render(
      <>
        <ResourceBar
          state={state}
          onHardReset={vi.fn()}
          onToggleSettings={vi.fn()}
        />
        <SettingsMenu
          state={state}
          open
          onClose={vi.fn()}
          dispatch={vi.fn()}
          onHardReset={vi.fn()}
        />
      </>
    );

    expect(screen.getByRole("button", { name: "SETTINGS" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Menu" })).toBeNull();
    const stageViewHelp = screen.getByText("Capture / presentation options");
    expect(stageViewHelp.getAttribute("title")).toContain("Capture mode stabilizes screenshots");
    expect(screen.queryByText(/Presentation adds a Gearwell wordmark/)).toBeNull();
  });

  it("keeps the Stage footer to signed non-zero rates", () => {
    const state: GameState = {
      ...dismissTitle(initialState()),
      rates: { ...initialState().rates, scrap: 1.75, power: 0, light: 0, charge: 0 }
    };

    render(<Stage state={state} />);

    expect(screen.getByText("Rates: +1.8/s Scrap")).toBeTruthy();
    expect(screen.queryByText(/0\.0\/s power/i)).toBeNull();
    expect(screen.queryByText(/0m \/ 0 insight/i)).toBeNull();
  });

  it("labels the current Stage map tier and marks future tiers as locked", () => {
    const { container } = render(<Stage state={initialState()} />);

    expect(container.textContent).toContain("YOU ARE HERE: THE WORKS - TIER 1");
    expect(container.textContent).toContain("LOCKED - TIER 2");
    expect(container.textContent).toContain("LOCKED - TIER 6");
  });

  it("strips bracket debug tags from player-visible ticker entries", () => {
    const state: GameState = {
      ...dismissTitle(initialState()),
      log: [
        { id: "debug-action", kind: "action", text: "[ACTION] Pulled the hand crank.", t: 1 },
        { id: "debug-star", kind: "system", text: "[*] Gearwell woke.", t: 2 }
      ]
    };

    render(<Ticker state={state} unreadCount={2} onMarkRead={vi.fn()} />);

    const ticker = screen.getByRole("status");
    expect(ticker.textContent).not.toMatch(/\[[^\]]+\]/);
    expect(ticker.textContent).toContain("gearwell woke");
    expect(ticker.textContent).toContain("pulled the hand crank");
  });

  it("does not open the app-level route return notice for a trivial repeat return", () => {
    let state: GameState = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 100, power: 20 },
      completedRoutes: { sump_dive: 5 },
      lifetime: { ...initialState().lifetime, routes: 5 },
      activePanel: "works" as const
    };
    state = completeRoute(startRoute(state, "sump_dive"));
    saveState(state);

    render(<ReimaginedApp />);

    expect(screen.queryByText("Route returned")).toBeNull();
    expect(screen.getByRole("button", { name: /Hire Fixer is affordable|Optimize jobs/ })).toBeTruthy();
  });

  it("keeps prep readiness out of app-level route-return and tab badge pressure", () => {
    let state: GameState = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, scrap: 220, power: 18, height: 10 },
      completedRoutes: { gear_stair: 5 },
      lifetime: { ...initialState().lifetime, routes: 5 },
      activePanel: "routes"
    };
    state = setRouteDirective(state, "gear_stair", "expeditionPrep");
    state = completeRoute(startRoute(state, "gear_stair"));
    saveState(state);

    render(<ReimaginedApp />);

    expect(screen.queryByText("Route returned")).toBeNull();
    const routesTab = screen.getByRole("tab", { name: "Routes" });
    expect(routesTab.className).not.toContain("is-cue-reward");
    expect(routesTab.textContent).not.toContain("!");
  });

  it("keeps route-feed topology out of app-level route-return and tab badge pressure", () => {
    const state: GameState = {
      ...dismissTitle(initialState()),
      r: { ...initialState().r, height: 100, insight: 20 },
      completedRoutes: { sump_dive: 4, riser_echo: 2 },
      lifetime: { ...initialState().lifetime, routes: 6 },
      activePanel: "works",
      lastRouteReturn: null
    };
    saveState(state);

    render(<ReimaginedApp />);

    expect(screen.queryByText("Route returned")).toBeNull();
    const routesTab = screen.getByRole("tab", { name: "Routes" });
    expect(routesTab.className).not.toContain("is-cue-reward");
    expect(routesTab.textContent).not.toContain("!");
  });

  it("keeps locked station context out of Next Action and tab badge pressure", () => {
    saveState({
      ...dismissTitle(initialState()),
      r: { ...initialState().r, insight: 1 },
      activePanel: "works"
    });

    render(<ReimaginedApp />);

    const objectiveBand = screen.getByText("Next action").closest("button");
    expect(objectiveBand?.textContent).not.toContain("Pumphouse Clock");
    expect(screen.queryByRole("tab", { name: "Routes" })).toBeNull();
    expect(screen.getByText("More to unlock (8)")).toBeTruthy();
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

  it("keeps the route-return backplate, stamp, and handoff behind the notice while open", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 } };
    state = completeRoute(startRoute(state, "sump_dive"));

    const { container } = render(<Stage state={state} showRouteReturnEvent />);

    const backplate = container.querySelector('[data-region="route-return-backplate"] image');
    expect(backplate?.getAttribute("href")).toContain(
      "gearwell_route_return_backplate_1280.webp"
    );
    expect(container.querySelector('[data-region="route-return-stamp"]')).not.toBeNull();
    expect(container.querySelector('[data-region="route-return-handoff"]')).not.toBeNull();
    expect(container.querySelector('[data-region="route-return-flash"]')).not.toBeNull();
    expect(container.querySelector(".wta-stage")?.getAttribute("data-phase")).toBe("routeReturned");
  });

  it("renders Gearwell anomaly cues as non-interactive visual state", () => {
    const state: GameState = {
      ...dismissTitle(initialState()),
      completedRoutes: { sump_dive: 4 },
      lifetime: { ...initialState().lifetime, routes: 4 }
    };

    const { container } = render(<Stage state={state} />);
    const anomaly = container.querySelector('[data-region="gearwell-anomaly"]');

    expect(anomaly).not.toBeNull();
    expect(anomaly?.getAttribute("pointer-events") ?? anomaly?.getAttribute("pointerEvents")).toBe("none");
  });

  it("renders the Gearwell state checklist marks from derived route, project, and reset truth", () => {
    const { container } = render(<Stage state={applyQaState("workshop")} />);
    const stage = container.querySelector(".wta-stage");
    const checklist = container.querySelector('[data-region="gearwell-state-checklist"]');

    expect(stage?.getAttribute("data-gearwell-checklist-complete")).toBe("true");
    expect(checklist?.getAttribute("data-route-marks")).toBe(String(ROUTE_ORDER.length));
    expect(checklist?.getAttribute("data-project-marks")).toBe(String(PROJECT_ORDER.length));
    expect(checklist?.getAttribute("data-reset-marks")).toBe("2");
    expect(checklist?.querySelector('[data-mark-id="route:sump_dive"]')).not.toBeNull();
    expect(checklist?.querySelector('[data-mark-id="reset:major-expedition"]')).not.toBeNull();
    expect(checklist?.querySelector('[data-mark-id="reset:watershed"]')).not.toBeNull();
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

  it("renders inventory pressure and the non-destructive Auto-Salvage spec", () => {
    const routeDrop: Equipment = {
      id: "route_sump_dive_salvage",
      kind: "mod",
      defId: "salvage",
      rarity: "uncommon",
      strength: 1.1
    };
    const bestWrench: Equipment = {
      id: "best_wrench",
      kind: "tool",
      defId: "wrench",
      rarity: "uncommon",
      strength: 1.25
    };
    const weakWrenches: Equipment[] = Array.from({ length: 16 }, (_, index) => ({
      id: `weak_wrench_${index}`,
      kind: "tool",
      defId: "wrench",
      rarity: "common",
      strength: 0.85 + index * 0.005
    }));
    const state: GameState = {
      ...initialState(),
      inventory: [routeDrop, bestWrench, ...weakWrenches]
    };

    const { container } = render(<LoadoutPanel state={state} dispatch={vi.fn()} />);
    const pressure = container.querySelector('[data-region="inventory-pressure"]');

    expect(pressure?.textContent).toContain("Inventory Pressure");
    expect(pressure?.textContent).toContain("Auto-Salvage spec");
    expect(pressure?.textContent).toContain("Protected:");
    expect(pressure?.textContent).toContain("Safe candidates:");
    expect(container.textContent).toContain("Safe duplicate");
    expect(container.textContent).toContain("Protected");
  });

  it("renders Watershed proof contract in the Ascend surface", () => {
    const state: GameState = {
      ...initialState(),
      ascension: { count: 2, perks: {}, turns: 4 },
      conditions: {
        activeId: null,
        completed: { no_crank: true, heavy_gear: true },
        seals: { no_crank: 1, heavy_gear: 1 }
      },
      completedRoutes: {
        sump_dive: 3,
        gear_stair: 3,
        riser_echo: 1,
        crown_intake: 1
      },
      projects: {
        coil_ledger: true,
        route_memory: true
      }
    };

    const { container } = render(<AscendPanel state={state} dispatch={vi.fn()} />);
    const watershed = container.querySelector('[data-region="watershed-proof"]');

    expect(watershed?.textContent).toContain("Watershed ready");
    expect(watershed?.textContent).toContain("one Echo");
    expect(watershed?.textContent).toContain("Above Engine proof passed");
    expect(watershed?.textContent).toContain("Route family proof");
    expect(watershed?.textContent).toContain("Proof marks");
    expect(screen.getByRole("button", { name: "Hold Watershed" })).toBeTruthy();
  });

  it("moves built Workshop projects into filed infrastructure", () => {
    const { container } = render(
      <WorkshopPanel
        state={{
          ...initialState(),
          projects: { ...initialState().projects, pumphouse_clock: true }
        }}
        dispatch={vi.fn()}
      />
    );

    const openProjects = container.querySelector('[data-region="open-projects"]');
    const builtProjects = container.querySelector('[data-region="built-projects"]');

    expect(openProjects?.textContent).not.toContain("Pumphouse Clock");
    expect(openProjects?.textContent).toContain("No visible project needs");
    expect(builtProjects?.textContent).toContain("Pumphouse Clock");
  });

  it("renders Charge Condenser and Operator / Frame Identity as Workshop v2 surfaces", () => {
    render(
      <WorkshopPanel
        state={{
          ...initialState(),
          hasSeenTitle: true,
          r: {
            ...initialState().r,
            light: 130,
            charge: 90,
            insight: 24
          }
        }}
        dispatch={vi.fn()}
      />
    );

    expect(screen.getByText("Charge Condenser")).toBeTruthy();
    expect(screen.getAllByText(/Light-to-Charge channel/).length).toBeGreaterThan(0);
    expect(screen.getByText("Operator / Frame Identity")).toBeTruthy();
    expect(screen.getByText("Kettle-9")).toBeTruthy();
  });

  it("renders player-visible Workshop forecast and capped reducer math", () => {
    render(<WorkshopPanel state={applyQaState("session4-infrastructure")} dispatch={vi.fn()} />);

    expect(screen.getByText("Workshop forecast")).toBeTruthy();
    expect(screen.getByText(/Best proof: Gear Stair Survey/)).toBeTruthy();
    expect(screen.getByText(/Launch cost:/)).toBeTruthy();
    expect(screen.getAllByText(/cap/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Batch preview:/)).toBeTruthy();
  });

  it("does not render zero-output batch math once the route bottleneck is compressed", () => {
    const ready = runRefineryBatch(applyQaState("session4-infrastructure"), "scrap_to_power");

    render(<WorkshopPanel state={ready} dispatch={vi.fn()} />);

    expect(screen.queryByText(/Batch 0 Scrap -> 0 Power/)).toBeNull();
    expect(screen.queryByText(/Batch preview:/)).toBeNull();
  });

  it("renders Refinery batch preview and dispatches the exact batch action", () => {
    const state = applyQaState("session4-infrastructure");
    const dispatch = vi.fn();
    render(
      <RefineryPanel
        state={state}
        dispatch={dispatch}
        objectiveTargetId="recipe-batch-scrap_to_power"
      />
    );

    expect(screen.getByText(/Ratio: 4 Scrap -> 1 Power/)).toBeTruthy();
    expect(screen.getAllByText(/90% efficiency/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole("button", { name: "Batch" })[0]);

    expect(dispatch).toHaveBeenCalledTimes(1);
    const action = dispatch.mock.calls[0][0];
    const next = action(state);
    expect(next.r.power).toBeGreaterThan(state.r.power);
    expect(next.r.scrap).toBeLessThan(state.r.scrap);
  });

  it("does not badge Refinery when batch conversion cannot change the route bottleneck", () => {
    const weak: GameState = {
      ...applyQaState("session4-infrastructure"),
      activePanel: "works",
      r: {
        ...applyQaState("session4-infrastructure").r,
        scrap: 40,
        power: 0
      },
      refinery: {
        ...applyQaState("session4-infrastructure").refinery,
        scrap_to_power: {
          ...applyQaState("session4-infrastructure").refinery.scrap_to_power,
          allocation: 0.2
        }
      }
    };
    const objective = getNextActionTarget(weak);
    const { container } = render(<Tabs state={weak} onSelect={vi.fn()} objective={objective} />);
    const refineryTab = screen.getByRole("tab", { name: "Refinery" });

    expect(objective.priority).not.toBe("refinery");
    expect(refineryTab.className).not.toContain("is-cue-ready");
    expect(container.textContent).not.toContain("!");
  });

  it("renders Stats current-state diagnosis and horizon roadmap", () => {
    const { container } = render(<StatsPanel state={applyQaState("stats")} />);

    expect(screen.getByRole("heading", { name: /Current Works State/ })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Bottleneck Roadmap/ })).toBeTruthy();
    expect(screen.getByRole("heading", { name: /Live Rates/ })).toBeTruthy();
    expect(screen.getByText("Scrap/sec")).toBeTruthy();
    expect(screen.getByText("Refinery throughput")).toBeTruthy();
    expect(screen.getByText(/Selected route:/)).toBeTruthy();
    expect(screen.getByText(/Route forecasts use the same reward scaler/)).toBeTruthy();
    expect(container.textContent).not.toContain("scrap_bonus");
    expect(screen.getByRole("button", { name: "Away" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Away" }));
    expect(screen.getByText("Away run")).toBeTruthy();
  });

  it("renders Major Expedition kept/reset preview and one-more-route consequence", () => {
    render(
      <AscendPanel
        state={applyQaState("ascension-ready")}
        dispatch={vi.fn()}
      />
    );

    expect(screen.getByRole("heading", { name: "Expedition Preview" })).toBeTruthy();
    expect(screen.getByText("Expedition readiness")).toBeTruthy();
    expect(screen.getAllByText("Route Memory project").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Cycle resources").length).toBeGreaterThan(0);
    expect(screen.getByText(/One more route/)).toBeTruthy();
    expect(screen.getByText(/Deltas:/)).toBeTruthy();
    expect(screen.getByText(/After expedition:/)).toBeTruthy();
  });

  it("warns before Major Expedition when no Route Memory primer is authored", () => {
    render(<AscendPanel state={routeMemoryCompressionReadyState()} dispatch={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Crank the Major Expedition" }));

    expect(screen.getByText("Route Memory primer not authored")).toBeTruthy();
    expect(screen.getByText(/no Workbench primer has been chosen/)).toBeTruthy();
  });

  it("renders Major Expedition converted, newly easier, and post-reset memory proof", () => {
    render(
      <AscendPanel
        state={routeMemoryCompressionReadyState()}
        dispatch={vi.fn()}
      />
    );

    expect(screen.getAllByText("Converted").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Newly easier").length).toBeGreaterThan(0);
    expect(screen.getByText("Post-reset proof")).toBeTruthy();
    expect(screen.getAllByText("Certified return").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/launch-cost compression/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/still certified in The Works Ledger/).length).toBeGreaterThan(0);
  });

  it("runs Major Expedition through a visible ceremony state machine before reset", async () => {
    vi.useFakeTimers();
    const dispatch = vi.fn();
    const state = routeMemoryCompressionReadyState();
    render(
      <AscendPanel
        state={{ ...state, settings: { ...state.settings, reducedMotion: true } }}
        dispatch={dispatch}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Crank the Major Expedition" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Crank the Major Expedition" }).at(-1)!);

    expect(screen.getByRole("dialog", { name: "Departing The Works" })).toBeTruthy();
    expect(screen.getByText("Above the Gearwell")).toBeTruthy();
    expect(screen.getByText("Returned to The Works")).toBeTruthy();
    expect(screen.getByText("Memory mark filed")).toBeTruthy();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Complete ceremony" }));
    });

    expect(dispatch).toHaveBeenCalledTimes(1);
  });

  it("shows post-reset machine memory without stale Next Action or tab badge pressure", () => {
    const ascended = ascend(routeMemoryCompressionReadyState());
    const post = {
      ...ascended,
      r: { ...ascended.r, cogs: 0 },
      activePanel: "ascend" as const
    };
    const objective = getNextActionTarget({ ...post, activePanel: "works" });
    const routeCue = getPanelReadinessCue(post, "routes", objective);
    render(
      <>
        <AscendPanel state={post} dispatch={vi.fn()} />
        <StatsPanel state={post} />
        <Tabs state={{ ...post, activePanel: "works" }} onSelect={vi.fn()} objective={objective} />
      </>
    );

    expect(screen.getAllByText("Machine Remembers").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/still certified in The Works Ledger/).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: /Major Expedition 1 complete/ })).toBeTruthy();
    expect(screen.getByText("Completion report")).toBeTruthy();
    expect(screen.getAllByText("Ledger permanence").length).toBeGreaterThan(0);
    expect(screen.getByText(/Next bottleneck:/)).toBeTruthy();
    expect(shouldSurfaceRouteReturnNotice(post)).toBe(false);
    expect(objective.priority).not.toBe("route-return");
    expect(routeCue.status).not.toBe("reward");
    const routesTab = screen.getByRole("tab", { name: "Routes" });
    expect(routesTab.className).not.toContain("is-cue-reward");
    expect(routesTab.querySelector(".wta-tab-badge")).toBeNull();
  });

  it("renders offline return diagnosis with efficiency, cap, routes, and bottleneck", () => {
    let state = dismissTitle(initialState());
    state = { ...state, r: { ...state.r, scrap: 100, power: 20 }, lastTickWall: 10_000 };
    state = startRoute(state, "sump_dive");
    const report = simulateOffline(state, 80_000);

    render(<OfflineModal report={report} onDismiss={vi.fn()} />);

    expect(screen.getByText(/Offline route work settled cleanly/)).toBeTruthy();
    expect(screen.getByText("Productive uptime")).toBeTruthy();
    expect(screen.getByText("Offline cap")).toBeTruthy();
    expect(screen.getByText("While away")).toBeTruthy();
    expect(screen.getByText("Forward projection")).toBeTruthy();
    expect(screen.getAllByText("Routes").length).toBeGreaterThan(0);
    expect(screen.getByText(/Bottleneck:/)).toBeTruthy();
    expect(screen.getByText(/capped at 24 hours/)).toBeTruthy();
  });

  it("softens frantic crank spam after the first 10 grace pulls", () => {
    let state = initialState();
    state = { ...state, hasSeenTitle: true, t: 1_000 };
    while (state.manual.clicks < 10) {
      state = manualWork(state);
    }
    const gracePull = state.manual.lastScrap;
    state = manualWork(state);

    expect(state.manual.lastScrap).toBeLessThan(gracePull);
    expect(state.manual.streak).toBe(10);
  });
});
