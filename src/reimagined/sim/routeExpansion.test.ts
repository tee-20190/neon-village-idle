import { describe, expect, it } from "vitest";

import { ROUTES, ROUTE_ORDER } from "./content";
import { getRouteForecast, getRouteTopology } from "./diagnostics";
import {
  canStartRoute,
  completeRoute,
  initialState,
  isRouteUnlocked,
  startRoute
} from "./engine";
import type { GameState } from "./types";

describe("route expansion", () => {
  it("adds Pressure Drain and Switchback Relay as route-proof-gated nodes", () => {
    const pressureIndex = ROUTE_ORDER.indexOf("pressure_drain");
    const gearIndex = ROUTE_ORDER.indexOf("gear_stair");
    const switchbackIndex = ROUTE_ORDER.indexOf("switchback_relay");

    expect(pressureIndex).toBeGreaterThan(ROUTE_ORDER.indexOf("sump_dive"));
    expect(pressureIndex).toBeLessThan(gearIndex);
    expect(switchbackIndex).toBeGreaterThan(gearIndex);
    expect(ROUTES.pressure_drain).toMatchObject({
      family: "sump",
      unlockRouteId: "sump_dive",
      unlockRouteReturns: 2,
      firstClearProjectHook: "pressure_throttle"
    });
    expect(ROUTES.switchback_relay).toMatchObject({
      family: "gear",
      unlockRouteId: "gear_stair",
      unlockRouteReturns: 2,
      firstClearProjectHook: "coil_ledger"
    });
  });

  it("unlocks Pressure Drain from filed Sump proof and awards authored first-clear gear once", () => {
    let state = fundedState();

    expect(isRouteUnlocked(state, ROUTES.pressure_drain)).toBe(false);
    let topology = getRouteTopology(state);
    expect(topology.nodes.find((node) => node.routeId === "pressure_drain")?.status).toContain(
      "file 2 more Sump Salvage Dive returns"
    );

    state = completeRoute(startRoute(state, "sump_dive"));
    expect(isRouteUnlocked(state, ROUTES.pressure_drain)).toBe(false);
    topology = getRouteTopology(state);
    expect(topology.nodes.find((node) => node.routeId === "pressure_drain")?.status).toContain(
      "file 1 more Sump Salvage Dive return"
    );

    state = completeRoute(startRoute(fundedState(state), "sump_dive"));
    expect(isRouteUnlocked(state, ROUTES.pressure_drain)).toBe(true);
    expect(canStartRoute(fundedState(state), "pressure_drain")).toBe(true);

    state = completeRoute(startRoute(fundedState(state), "pressure_drain"));
    expect(state.completedRoutes.pressure_drain).toBe(1);
    expect(state.lastRouteReturn?.foundEquipmentLabel).toBe("Spent Battery");
    expect(state.inventory.map((item) => item.id)).toContain("route_pressure_drain_battery");

    state = completeRoute(startRoute(fundedState(state), "pressure_drain"));
    expect(state.inventory.filter((item) => item.id === "route_pressure_drain_battery")).toHaveLength(1);
  });

  it("unlocks Switchback Relay from filed Gear proof and feeds the original Gear route", () => {
    let state = fundedState({
      ...initialState(),
      completedRoutes: { gear_stair: 2 }
    });

    expect(isRouteUnlocked(state, ROUTES.switchback_relay)).toBe(true);
    expect(canStartRoute(state, "switchback_relay")).toBe(true);

    state = completeRoute(startRoute(state, "switchback_relay"));
    const gearFeed = getRouteForecast(state, "gear_stair").feedChains.find(
      (feed) => feed.id === "switchback_relay_gear_return"
    );

    expect(state.lastRouteReturn?.foundEquipmentLabel).toBe("Far Stride");
    expect(state.inventory.map((item) => item.id)).toContain("route_switchback_relay_stride");
    expect(gearFeed?.stacks).toBe(1);
    expect(gearFeed?.effectText).toContain("safer main Gear Stair route");
  });
});

function fundedState(base: GameState = initialState()): GameState {
  return {
    ...base,
    r: {
      ...base.r,
      scrap: 2_000,
      power: 800,
      light: 200,
      charge: 500,
      height: 260,
      insight: 80
    }
  };
}
