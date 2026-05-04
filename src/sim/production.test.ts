import { describe, expect, it } from "vitest";
import {
  convertBiomassToParts,
  convertPartsToSupplies,
  getMaxBiomassToPartsBatches,
  getMaxPartsToSuppliesBatches,
  getRates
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
});
