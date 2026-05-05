import { describe, expect, it } from "vitest";
import { VILLAGE_VISUAL_ASSET_MANIFEST } from "../../village/visualAssetManifest";
import { getVillageVisualTransitionKeys } from "../../village/visualState";
import { createInitialGameState } from "../../sim/core";
import { getVillageVisualState } from "../../village/visualState";

describe("VillageVisualReactionController contract", () => {
  it("keeps manifest coverage and transition keys testable without Phaser canvas", () => {
    const before = getVillageVisualState(createInitialGameState(0));
    const after = getVillageVisualState({
      ...createInitialGameState(0),
      villageProjects: {
        completedProjectIds: ["patch-glowhouse-skylights"]
      }
    });
    expect(
      Object.keys(VILLAGE_VISUAL_ASSET_MANIFEST).length
    ).toBeGreaterThanOrEqual(24);
    expect(getVillageVisualTransitionKeys(before, after)).toContain(
      "asset:building_overlay_skylights_roof_glow"
    );
  });
});
