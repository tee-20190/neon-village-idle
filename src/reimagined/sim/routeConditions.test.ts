import { describe, expect, it } from "vitest";

import { ROUTES } from "./content";
import {
  activateRouteCondition,
  routeConditionRows,
  routeConditionLightSoftCapBonus
} from "./routeConditions";
import {
  completeRoute,
  equipItem,
  initialState,
  manualWork,
  routeDurationMs,
  routeRewardPreview,
  startRoute
} from "./engine";
import { effectiveLightCaps, effectiveRouteCost } from "./infrastructure";
import type { Equipment, GameState } from "./types";

describe("route Conditions and Seals", () => {
  it("keeps starter Conditions locked until automation and expedition proof exist", () => {
    const rows = routeConditionRows(initialState());

    expect(rows).toHaveLength(5);
    expect(rows.every((row) => row.status === "locked")).toBe(true);
  });

  it("activates No Crank, disables manual crank, and awards a Sump Seal on route return", () => {
    let state = conditionReadyState();
    const beforeDuration = routeDurationMs(state, ROUTES.sump_dive);

    state = activateRouteCondition(state, "no_crank");
    const afterManual = manualWork(state);
    const activeDuration = routeDurationMs(state, ROUTES.sump_dive);

    expect(state.conditions.activeId).toBe("no_crank");
    expect(afterManual.r.scrap).toBe(state.r.scrap);
    expect(activeDuration).toBeGreaterThan(beforeDuration);

    state = completeRoute(startRoute(state, "sump_dive"));

    expect(state.conditions.activeId).toBeNull();
    expect(state.conditions.completed.no_crank).toBe(true);
    expect(state.conditions.seals.no_crank).toBe(1);
    expect(routeDurationMs(state, ROUTES.sump_dive)).toBeLessThan(beforeDuration);
  });

  it("makes Heavy Gear raise route costs while doubling loadout impact", () => {
    const wrench: Equipment = {
      id: "condition_wrench",
      kind: "tool",
      defId: "wrench",
      rarity: "common",
      strength: 1
    };
    let state: GameState = {
      ...conditionReadyState(),
      completedRoutes: { gear_stair: 2 },
      inventory: [wrench]
    };
    state = equipItem(state, "fx_1", "condition_wrench");
    const baseCost = effectiveRouteCost(state, ROUTES.gear_stair.cost, ROUTES.gear_stair);
    const baseReward = routeRewardPreview(state, "gear_stair").scrap ?? 0;

    state = activateRouteCondition(state, "heavy_gear");
    const conditionCost = effectiveRouteCost(state, ROUTES.gear_stair.cost, ROUTES.gear_stair);
    const conditionReward = routeRewardPreview(state, "gear_stair").scrap ?? 0;

    expect(conditionCost.scrap ?? 0).toBeGreaterThan(baseCost.scrap ?? 0);
    expect(conditionReward).toBeGreaterThan(baseReward);
  });

  it("awards Blackout Seal as a real Light soft-cap lift", () => {
    let state: GameState = {
      ...conditionReadyState(),
      projects: {
        ...conditionReadyState().projects,
        route_memory: true
      },
      completedRoutes: { riser_echo: 1 }
    };
    const beforeCap = effectiveLightCaps(state)[0].threshold;

    state = activateRouteCondition(state, "blackout");
    state = completeRoute(startRoute(state, "riser_echo"));

    expect(state.conditions.completed.blackout).toBe(true);
    expect(routeConditionLightSoftCapBonus(state)).toBe(1);
    expect(effectiveLightCaps(state)[0].threshold).toBeGreaterThan(beforeCap);
  });
});

function conditionReadyState(): GameState {
  return {
    ...initialState(),
    hasSeenTitle: true,
    ascension: { count: 1, perks: {}, turns: 1 },
    projects: { coil_ledger: true },
    r: {
      ...initialState().r,
      scrap: 2_000,
      power: 900,
      light: 260,
      charge: 620,
      height: 340,
      insight: 100
    }
  };
}
