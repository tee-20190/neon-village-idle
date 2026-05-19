import { describe, expect, it } from "vitest";

import {
  advanceGame,
  createInitialGameState,
  equipGearwellItem,
  getRates,
  pressureAssistBiomassToParts,
  upgradePumphouseValve
} from "./core";
import {
  LIGHT_SOFT_CAP_THRESHOLD,
  LIGHT_SOFT_STORAGE_LIMIT,
  getEffectiveLightAmount,
  getEffectiveLightRate,
  getLightSoftCapPenaltyFraction,
  getLightSoftCapPrestigePreview,
  getLightSoftCapView
} from "./lightSoftCap";
import type { GameState } from "./types";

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

  it("keeps the prestige escape preview hidden below the soft-cap threshold", () => {
    const view = getLightSoftCapView({
      rawAmount: LIGHT_SOFT_CAP_THRESHOLD - 1,
      rawPerSecond: 5.45
    });

    expect(view.timeToNextPrestige).toBeNull();
  });

  it("derives finite numerical prestige previews at the B4a probe states", () => {
    for (const rawAmount of [200_000_000, 480_000_000, LIGHT_SOFT_STORAGE_LIMIT]) {
      const preview = getLightSoftCapPrestigePreview(
        makeSoftCapPreviewState(rawAmount)
      );

      expect(preview.etaMs).not.toBeNull();
      expect(preview.etaMs ?? NaN).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(preview.etaMs ?? NaN)).toBe(true);
      expect(preview.projectedReward).toBeGreaterThan(0);
    }
  });

  it("projects a monotonic soft-cap reward up to the storage wall", () => {
    const belowThreshold = getLightSoftCapPrestigePreview(
      makeSoftCapPreviewState(LIGHT_SOFT_CAP_THRESHOLD)
    );
    const mid = getLightSoftCapPrestigePreview(
      makeSoftCapPreviewState(200_000_000)
    );
    const nearWall = getLightSoftCapPrestigePreview(
      makeSoftCapPreviewState(480_000_000)
    );
    const atWall = getLightSoftCapPrestigePreview(
      makeSoftCapPreviewState(LIGHT_SOFT_STORAGE_LIMIT)
    );

    expect(belowThreshold.projectedReward).toBe(0);
    expect(mid.projectedReward).toBeGreaterThan(0);
    expect(nearWall.projectedReward).toBeGreaterThan(mid.projectedReward);
    expect(atWall.projectedReward).toBeGreaterThan(nearWall.projectedReward);
  });

  it("changes the prestige projection when the highest Workshop rig is equipped", () => {
    const noRig = makeSoftCapPreviewState(200_000_000);
    const maxRig = equipGearwellItem(noRig, 6);

    const noRigPreview = getLightSoftCapPrestigePreview(noRig);
    const maxRigPreview = getLightSoftCapPrestigePreview(maxRig);

    expect(maxRigPreview.equipmentMultiplier).toBeGreaterThan(
      noRigPreview.equipmentMultiplier
    );
    expect(maxRigPreview.etaMs).not.toBe(noRigPreview.etaMs);
  });

  it("changes the prestige projection between valve banking and pressure-assisted press branches", () => {
    const base = makeSoftCapPreviewState(200_000_000);
    const valveBranch = upgradePumphouseValve(base);
    const pressed = pressureAssistBiomassToParts(base, 2);
    const pressBranch = {
      ...pressed,
      resources: {
        ...pressed.resources,
        biomass: base.resources.biomass
      }
    };

    const valvePreview = getLightSoftCapPrestigePreview(valveBranch);
    const pressPreview = getLightSoftCapPrestigePreview(pressBranch);

    expect(valvePreview.pumphouseBranchSignal).not.toBe(
      pressPreview.pumphouseBranchSignal
    );
    expect(valvePreview.pumphouseBranchSignal).toBeGreaterThan(
      pressPreview.pumphouseBranchSignal
    );
    expect(valvePreview.projectedReward).toBeGreaterThanOrEqual(
      pressPreview.projectedReward
    );
    expect(valvePreview.etaMs ?? Infinity).toBeLessThanOrEqual(
      pressPreview.etaMs ?? Infinity
    );
    expect(valvePreview.etaMs).not.toBe(pressPreview.etaMs);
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

function makeSoftCapPreviewState(rawAmount: number): GameState {
  const base = createInitialGameState(0);
  return {
    ...base,
    resources: {
      ...base.resources,
      biomass: rawAmount,
      steam: 10
    },
    works: {
      ...base.works,
      surfaces: {
        ...base.works.surfaces,
        pumphouse: { unlocked: true }
      },
      pumphouse: {
        ...base.works.pumphouse,
        unlocked: true,
        lastPressureSource: "B4a test branch"
      }
    }
  };
}
