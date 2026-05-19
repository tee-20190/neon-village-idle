import { describe, expect, it } from "vitest";

import {
  advanceGame,
  createInitialGameState,
  equipGearwellItem,
  getRates
} from "./core";
import {
  LIGHT_PRESTIGE_ESCAPE_PREVIEW,
  LIGHT_SOFT_CAP_THRESHOLD,
  getEffectiveLightAmount,
  getEffectiveLightRate,
  getLightSoftCapPenaltyFraction,
  getLightSoftCapView
} from "./lightSoftCap";

describe("B3 Light soft-cap bridge", () => {
  it("keeps Light raw and effective equal below the old cap territory", () => {
    const rawAmount = LIGHT_SOFT_CAP_THRESHOLD - 1;
    const view = getLightSoftCapView({ rawAmount, rawPerSecond: 5.45 });

    expect(view.rawAmount).toBe(rawAmount);
    expect(view.effectiveAmount).toBe(rawAmount);
    expect(view.penaltyPercent).toBe(0);
    expect(view.rawPerSecond).toBe(5.45);
    expect(view.effectivePerSecond).toBe(5.45);
    expect(view.status).toBe("below-threshold");
  });

  it("derives raw/effective Light amount and penalty above the old cap territory", () => {
    const rawAmount = 52_400_000;
    const view = getLightSoftCapView({ rawAmount, rawPerSecond: 5.45 });

    expect(view.rawAmount).toBe(rawAmount);
    expect(view.effectiveAmount).toBe(50_900_000);
    expect(view.penaltyPercent).toBe(3);
    expect(view.status).toBe("soft-capped");
  });

  it("applies the same soft-cap penalty to effective Light/sec", () => {
    const rawAmount = 52_400_000;
    const rawRate = 5.45;
    const effectiveRate = getEffectiveLightRate(rawRate, rawAmount);

    expect(effectiveRate).toBeCloseTo(5.294, 3);
  });

  it("keeps the prestige escape valve as an explicit deferred placeholder", () => {
    const view = getLightSoftCapView({
      rawAmount: 52_400_000,
      rawPerSecond: 5.45
    });

    expect(view.timeToNextPrestige).toBe(LIGHT_PRESTIGE_ESCAPE_PREVIEW);
  });

  it("does not create a dead zone immediately above the old cap territory", () => {
    const atThreshold = getEffectiveLightAmount(LIGHT_SOFT_CAP_THRESHOLD);
    const justAbove = getEffectiveLightAmount(LIGHT_SOFT_CAP_THRESHOLD + 1);

    expect(justAbove).toBeGreaterThan(atThreshold);
    expect(getLightSoftCapPenaltyFraction(LIGHT_SOFT_CAP_THRESHOLD + 1)).toBeLessThan(
      0.000001
    );
  });

  it("advances the sim by effective Light/sec while preserving raw Light storage", () => {
    const base = equipGearwellItem(createInitialGameState(0), 2);
    const start = {
      ...base,
      resources: {
        ...base.resources,
        biomass: 52_400_000
      }
    };
    const rates = getRates(start);
    const advanced = advanceGame(start, 1_000);

    expect(rates.rawBiomassPerSecond).toBeCloseTo(5.45, 3);
    expect(rates.biomassPerSecond).toBeCloseTo(5.294, 3);
    expect(advanced.resources.biomass).toBeCloseTo(
      52_400_000 + rates.biomassPerSecond,
      3
    );
  });
});
