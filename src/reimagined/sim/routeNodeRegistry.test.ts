import { describe, expect, it } from "vitest";

import { PROJECTS, ROUTES, ROUTE_ORDER } from "./content";
import { getRouteForecast, getRouteTopology } from "./diagnostics";
import { initialState } from "./engine";

describe("route node registry", () => {
  it("keeps every route's topology-critical fields in route content", () => {
    for (const routeId of ROUTE_ORDER) {
      const route = ROUTES[routeId];

      expect(route.tier).toBeGreaterThan(0);
      expect(route.family.length).toBeGreaterThan(0);
      expect(route.bottleneckText.length).toBeGreaterThan(0);
      expect(route.nextUnlockHint.length).toBeGreaterThan(0);
      expect(route.visualStateHook).toMatch(/^stage\.route\./);

      if (route.firstClearProjectHook) {
        expect(PROJECTS[route.firstClearProjectHook]).toBeTruthy();
      }
    }
  });

  it("feeds route topology and route forecasts from the registry fields", () => {
    const state = initialState();
    const topology = getRouteTopology(state);
    const nodes = new Map(topology.nodes.map((node) => [node.routeId, node]));

    for (const routeId of ROUTE_ORDER) {
      const route = ROUTES[routeId];
      const node = nodes.get(routeId);
      const forecast = getRouteForecast(state, routeId);

      expect(node?.tier).toBe(route.tier);
      expect(node?.visualStateHook).toBe(route.visualStateHook);
      expect(node?.firstClearProjectHook).toBe(route.firstClearProjectHook ?? null);
      expect(node?.nextUnlock).toBe(route.nextUnlockHint);
      expect(forecast.district.bottleneck).toBe(route.bottleneckText);
      expect(forecast.district.nextUnlock).toBe(route.nextUnlockHint);
    }
  });
});
