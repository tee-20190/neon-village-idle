import { describe, expect, it } from "vitest";
import { ROUTE_ORDER, ROUTES } from "./balance";
import {
  advanceGame,
  canStartExpedition,
  createInitialGameState,
  startExpedition
} from "./core";
import { runBalanceSimulation } from "./balanceSimulation";
import type { FiniteCapSimReport } from "./finiteCap";
import { deserializeGame, serializeGame } from "./save";
import type { GameState, ResourceId, RouteId } from "./types";

const ROUTE_ID = "signal_lantern_causeway";
const EXISTING_RESOURCES: ReadonlySet<ResourceId> = new Set([
  "biomass",
  "parts",
  "supplies",
  "scrap",
  "routeData",
  "blueprints",
  "routeMemory"
]);

describe("Slice 0.11.1 route expansion", () => {
  it("keeps Signal Lantern Causeway registered as the baseline sixth route", () => {
    const route = ROUTES[ROUTE_ID];

    expect(ROUTE_ORDER[5]).toBe(ROUTE_ID);
    expect(ROUTE_ORDER.length).toBeGreaterThanOrEqual(6);
    expect(route.name).toBe("Signal Lantern Causeway");
    expect(route.unlock?.discovery).toBe("old_arcology_door");
    expect(Object.keys(route.cost)).toEqual(["supplies"]);
    expect(resourcesInRoute(route)).toEqual([]);
  });

  it("initializes new route completion keys without adding a fresh discovery", () => {
    const state = createInitialGameState(0);

    expect(state.prestige.currentRunRouteCompletions[ROUTE_ID]).toBe(0);
    expect(state.prestige.lifetimeRouteCompletions[ROUTE_ID]).toBe(0);
    expect(state.discoveries).not.toContain(ROUTE_ID);
  });

  it("unlocks, starts, and finishes after Old Arcology Door discovery", () => {
    const route = ROUTES[ROUTE_ID];
    const startState: GameState = {
      ...createInitialGameState(0),
      discoveries: ["market_alley_ruins", "old_arcology_door"],
      resources: {
        ...createInitialGameState(0).resources,
        supplies: route.cost.supplies ?? 0
      }
    };

    expect(canStartExpedition(startState, ROUTE_ID)).toBe(true);

    const dispatched = startExpedition(startState, ROUTE_ID);
    expect(dispatched.expedition.active).toBe(true);
    expect(dispatched.expedition.routeId).toBe(ROUTE_ID);

    const finished = advanceGame(dispatched, route.durationMs);
    expect(finished.expedition.active).toBe(false);
    expect(finished.prestige.currentRunRouteCompletions[ROUTE_ID]).toBe(1);
    expect(finished.prestige.lifetimeRouteCompletions[ROUTE_ID]).toBe(1);
    expect(finished.discoveries).toContain(ROUTE_ID);
    for (const amount of Object.values(finished.resources)) {
      expect(Number.isFinite(amount)).toBe(true);
      expect(amount).toBeGreaterThanOrEqual(0);
    }
  });

  it("round-trips current saves and normalizes old saves missing the route key", () => {
    const current = completedRouteState();
    const loaded = deserializeGame(serializeGame(current, 1_000), 1_000);

    expect(loaded.discoveries).toContain(ROUTE_ID);
    expect(loaded.prestige.currentRunRouteCompletions[ROUTE_ID]).toBe(1);
    expect(loaded.prestige.lifetimeRouteCompletions[ROUTE_ID]).toBe(1);

    const oldPayload = JSON.parse(
      serializeGame(createInitialGameState(1_000), 1_000)
    ) as {
      state: {
        prestige: {
          currentRunRouteCompletions: Partial<Record<RouteId, number>>;
          lifetimeRouteCompletions: Partial<Record<RouteId, number>>;
        };
      };
    };
    delete oldPayload.state.prestige.currentRunRouteCompletions[ROUTE_ID];
    delete oldPayload.state.prestige.lifetimeRouteCompletions[ROUTE_ID];

    const normalized = deserializeGame(JSON.stringify(oldPayload), 1_000);
    expect(normalized.prestige.currentRunRouteCompletions[ROUTE_ID]).toBe(0);
    expect(normalized.prestige.lifetimeRouteCompletions[ROUTE_ID]).toBe(0);
  });

  it("keeps first Major Expedition and first Watershed balance windows intact", { timeout: 120_000 }, () => {
    const result = runBalanceSimulation({
      targets: [],
      prestigeSearchLimitMs: 30 * 60 * 60 * 1000
    });

    expect(result.timeToFirstPrestigeEligibilityMs ?? 0).toBeGreaterThanOrEqual(
      75 * 60 * 1000
    );
    expect(result.timeToFirstPrestigeEligibilityMs ?? Infinity).toBeLessThanOrEqual(
      105 * 60 * 1000
    );
    expect(result.watershed.firstCompletedMs ?? 0).toBeGreaterThanOrEqual(
      3 * 60 * 60 * 1000
    );
    expect(result.watershed.firstCompletedMs ?? Infinity).toBeLessThanOrEqual(
      20 * 60 * 60 * 1000
    );
    expect(result.firstRunExpeditionCompletions[ROUTE_ID]).toBe(0);
    expectFiniteCapClampIntegrity(result.finiteCapReport);
  });
});

function expectFiniteCapClampIntegrity(report: FiniteCapSimReport): void {
  expect(report.anyResourceHitCap).toBe(false);
  for (const entry of Object.values(report.perResource)) {
    expect(entry.framesAtCap).toBe(0);
    expect(entry.peak).toBeLessThan(entry.cap);
    expect(entry.peakFractionOfCap).toBeLessThan(1);
  }
}

function resourcesInRoute(route: typeof ROUTES[typeof ROUTE_ID]): ResourceId[] {
  const resources = [
    ...Object.keys(route.cost),
    ...Object.keys(route.guaranteedRewards),
    ...(route.firstClearRewards ?? []).map((reward) => reward.resource),
    ...route.chanceRewards.map((reward) => reward.resource)
  ] as ResourceId[];
  return resources.filter((resource) => !EXISTING_RESOURCES.has(resource));
}

function completedRouteState(): GameState {
  const route = ROUTES[ROUTE_ID];
  const state: GameState = {
    ...createInitialGameState(0),
    discoveries: ["market_alley_ruins", "old_arcology_door", ROUTE_ID],
    resources: {
      ...createInitialGameState(0).resources,
      supplies: route.cost.supplies ?? 0
    }
  };
  return advanceGame(startExpedition(state, ROUTE_ID), route.durationMs);
}
