import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../sim/core";
import { getVillageVisualState } from "./visualState";
import { getVillageVisualStateHash } from "./visualHash";

describe("village visual hash", () => {
  it("hashes visual facts without object identity dependence", () => {
    const visual = getVillageVisualState(createInitialGameState(0));
    const clone = structuredClone(visual);
    expect(getVillageVisualStateHash(visual)).toBe(
      getVillageVisualStateHash(clone)
    );
  });
});
