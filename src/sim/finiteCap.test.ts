import { describe, expect, it } from "vitest";

import {
  advanceGame,
  createInitialGameState
} from "./core";
import {
  RESOURCE_HARD_CAPS,
  clampResourceAmount,
  clampResourceBag,
  isResourceAtCap
} from "./finiteCap";
import type { ResourceBag } from "./types";

describe("finite resource caps", () => {
  it("clamps a resource value above cap to exactly cap", () => {
    expect(
      clampResourceAmount("biomass", RESOURCE_HARD_CAPS.biomass + 1)
    ).toBe(RESOURCE_HARD_CAPS.biomass);
  });

  it("leaves a resource value below cap unchanged", () => {
    const belowCap = RESOURCE_HARD_CAPS.biomass - 50;

    expect(clampResourceAmount("biomass", belowCap)).toBe(belowCap);
  });

  it("normalizes invalid resource values to zero", () => {
    expect(clampResourceAmount("biomass", Number.NaN)).toBe(0);
    expect(clampResourceAmount("biomass", Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampResourceAmount("biomass", Number.NEGATIVE_INFINITY)).toBe(0);
    expect(clampResourceAmount("biomass", -1)).toBe(0);
  });

  it("clamps every resource in a bag without mutating the input", () => {
    const input: ResourceBag = {
      biomass: RESOURCE_HARD_CAPS.biomass + 10,
      parts: RESOURCE_HARD_CAPS.parts - 10,
      supplies: RESOURCE_HARD_CAPS.supplies + 10,
      scrap: 10,
      routeData: RESOURCE_HARD_CAPS.routeData + 10,
      blueprints: Number.POSITIVE_INFINITY,
      routeMemory: -5,
      steam: RESOURCE_HARD_CAPS.steam + 10
    };

    const clamped = clampResourceBag(input);

    expect(clamped.biomass).toBe(RESOURCE_HARD_CAPS.biomass);
    expect(clamped.parts).toBe(RESOURCE_HARD_CAPS.parts - 10);
    expect(clamped.supplies).toBe(RESOURCE_HARD_CAPS.supplies);
    expect(clamped.scrap).toBe(10);
    expect(clamped.routeData).toBe(RESOURCE_HARD_CAPS.routeData);
    expect(clamped.blueprints).toBe(0);
    expect(clamped.routeMemory).toBe(0);
    expect(clamped.steam).toBe(RESOURCE_HARD_CAPS.steam);
    expect(input.biomass).toBe(RESOURCE_HARD_CAPS.biomass + 10);
  });

  it("detects exact cap and threshold cap states", () => {
    expect(isResourceAtCap("biomass", RESOURCE_HARD_CAPS.biomass)).toBe(true);
    expect(
      isResourceAtCap("biomass", RESOURCE_HARD_CAPS.biomass - 0.001)
    ).toBe(false);
    expect(
      isResourceAtCap("biomass", RESOURCE_HARD_CAPS.biomass * 0.95, 0.95)
    ).toBe(true);
  });

  it("keeps initial resources inside caps", () => {
    const state = createInitialGameState();

    expect(state.resources.biomass).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.biomass
    );
    expect(state.resources.parts).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.parts);
    expect(state.resources.supplies).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.supplies
    );
    expect(state.resources.scrap).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.scrap);
    expect(state.resources.routeData).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.routeData
    );
    expect(state.resources.blueprints).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.blueprints
    );
    expect(state.resources.routeMemory).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.routeMemory
    );
    expect(state.resources.steam).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.steam);
  });

  it("clamps production-layer output above cap to exactly cap", () => {
    const initial = createInitialGameState(0);
    const start = {
      ...initial,
      resources: {
        ...initial.resources,
        biomass: RESOURCE_HARD_CAPS.biomass + 50
      }
    };

    const after = advanceGame(start, 1_000);

    expect(after.resources.biomass).toBe(RESOURCE_HARD_CAPS.biomass);
  });

  it("does not alter production-layer output below cap except for existing production", () => {
    const initial = createInitialGameState(0);
    const belowCap = RESOURCE_HARD_CAPS.biomass - 100;
    const start = {
      ...initial,
      resources: {
        ...initial.resources,
        biomass: belowCap
      }
    };

    const after = advanceGame(start, 0);

    expect(after.resources.biomass).toBe(belowCap);
  });
});
