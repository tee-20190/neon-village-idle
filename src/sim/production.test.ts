import { describe, expect, it } from "vitest";
import {
  convertBiomassToParts,
  convertPartsToSupplies,
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  getRates,
  getUpgradeEffectPreview
} from "./production";
import { createInitialGameState } from "./state";

describe("production and conversion helpers", () => {
  it("clamps biomass-to-parts conversion to the available batch count", () => {
    const start = createInitialGameState();
    const biomassPerPart = getRates(start).biomassPerPart;
    const ready = {
      ...start,
      resources: {
        ...start.resources,
        biomass: biomassPerPart * 2 + 10
      }
    };

    expect(getMaxBiomassToPartsBatches(ready)).toBe(2);

    const converted = convertBiomassToParts(ready, 99);

    expect(converted.resources.parts).toBe(2);
    expect(converted.resources.biomass).toBe(10);
    expect(converted.notifications[0]).toContain(
      "Workshop pressed 240 biomass into 2 parts."
    );
  });

  it("clamps parts-to-supplies conversion to the available batch count", () => {
    const start = createInitialGameState();
    const ready = {
      ...start,
      resources: {
        ...start.resources,
        parts: getRates(start).partsPerSupply * 2 + 1
      }
    };

    expect(getMaxPartsToSuppliesBatches(ready)).toBe(2);

    const converted = convertPartsToSupplies(ready, 99);

    expect(converted.resources.supplies).toBe(2);
    expect(converted.resources.parts).toBe(1);
    expect(converted.notifications[0]).toContain(
      "Workshop packed 6 parts into 2 supplies."
    );
  });

  it("keeps Glowhouse upgrade preview compact below the Light soft-cap threshold", () => {
    const start = createInitialGameState();

    const preview = getUpgradeEffectPreview(start, "better_grow_lights");

    expect(preview.current).toBe("+0 biomass/sec");
    expect(preview.next).toBe("+1 biomass/sec");
  });

  it("labels Glowhouse upgrade preview as effective once Light is soft-capped", () => {
    const start = createInitialGameState();
    const softCapped = {
      ...start,
      resources: {
        ...start.resources,
        biomass: 200_000_000
      },
      upgrades: {
        ...start.upgrades,
        better_grow_lights: 100
      }
    };

    const preview = getUpgradeEffectPreview(softCapped, "better_grow_lights");

    expect(preview.current).toContain("effective Light");
    expect(preview.next).toContain("effective Light");
    expect(preview.current).not.toContain("biomass/sec");
    expect(preview.next).not.toContain("biomass/sec");
  });
});
