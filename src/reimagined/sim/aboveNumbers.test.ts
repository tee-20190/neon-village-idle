import { describe, expect, it } from "vitest";

import {
  aboveAdd,
  aboveFormat,
  aboveFromNumber,
  aboveFromString,
  aboveGte,
  aboveSubtract,
  aboveToNumber,
  canAffordAboveCost,
  payAboveCost,
  serializeAboveResources,
  wrapResourcesAsAbove
} from "./aboveNumbers";

describe("AboveNumber spike math", () => {
  it("keeps values beyond JS number range finite and formatted", () => {
    const huge = aboveFromString("1e420");
    const bigger = aboveAdd(huge, aboveFromString("2.5e419"));

    expect(bigger.mantissa).toBeCloseTo(1.25);
    expect(bigger.exponent).toBe(420);
    expect(aboveToNumber(bigger)).toBeNull();
    expect(aboveFormat(bigger)).toBe("1.25e420");
  });

  it("pays costs and serializes mantissa/exponent resources without Infinity", () => {
    const resources = wrapResourcesAsAbove({
      scrap: 10,
      power: 0,
      light: 0,
      charge: 0,
      height: 0,
      insight: 0,
      cogs: 0
    });
    const hugeResources = {
      ...resources,
      scrap: aboveAdd(resources.scrap, aboveFromString("1e420"))
    };
    const cost = { scrap: aboveFromString("2e419") };

    expect(canAffordAboveCost(hugeResources, cost)).toBe(true);
    const paid = payAboveCost(hugeResources, cost);

    expect(aboveGte(paid.scrap, aboveFromString("7.9e419"))).toBe(true);
    expect(aboveSubtract(aboveFromNumber(5), aboveFromNumber(8))).toEqual({
      mantissa: 0,
      exponent: 0
    });
    const payload = JSON.stringify(serializeAboveResources(paid));
    expect(payload).not.toContain("Infinity");
    expect(payload).not.toContain("NaN");
  });
});
