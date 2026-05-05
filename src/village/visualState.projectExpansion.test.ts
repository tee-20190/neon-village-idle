import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../sim/core";
import type { GameState } from "../sim/types";
import { VILLAGE_VISUAL_ASSET_MANIFEST } from "./visualAssetManifest";
import {
  getVillageVisualState,
  getVillageVisualTransitionKeys,
  hashVillageVisualForTest
} from "./visualState";

const PROJECT_ID = "tune-causeway-wind-chimes";
const VISUAL_KEY = "causewayChimes";
const ASSET_ID = "building_overlay_causeway_wind_chimes";

describe("Slice 0.11.2 project visual expansion", () => {
  it("derives Causeway Chimes as an incomplete project visual on a fresh save", () => {
    const visual = getVillageVisualState(createInitialGameState(0));

    expect(visual.projects[VISUAL_KEY].completed).toBe(false);
    expect(visual.projects[VISUAL_KEY].projectId).toBe(PROJECT_ID);
    expect(visual.projects[VISUAL_KEY].assetIds).not.toContain(ASSET_ID);
    expect(visual.activeAssetIds).not.toContain(ASSET_ID);
  });

  it("activates the chime overlay, hash, count, and transition keys on completion", () => {
    const before = getVillageVisualState(createInitialGameState(0));
    const after = getVillageVisualState(completeCausewayChimes());
    const transitionKeys = getVillageVisualTransitionKeys(before, after);

    expect(after.projects[VISUAL_KEY].completed).toBe(true);
    expect(after.projects[VISUAL_KEY].projectId).toBe(PROJECT_ID);
    expect(after.projects[VISUAL_KEY].assetIds).toEqual([ASSET_ID]);
    expect(after.activeAssetIds).toContain(ASSET_ID);
    expect(after.completedProjectCount).toBe(before.completedProjectCount + 1);
    expect(after.hash).not.toBe(before.hash);
    expect(hashVillageVisualForTest(after)).toBe(after.hash);
    expect(transitionKeys).toContain(`project:${VISUAL_KEY}`);
    expect(transitionKeys).toContain(`asset:${ASSET_ID}`);
  });

  it("has manifest coverage for the tint-only building overlay fallback", () => {
    const entry = VILLAGE_VISUAL_ASSET_MANIFEST[ASSET_ID];

    expect(entry).toBeDefined();
    expect(entry.assetKind).toBe("building_overlay");
    expect(entry.path).toBe("new");
    expect(entry.fallback).toBe("tint_only");
    expect(entry.anchor).toEqual({ x: 263, y: 191 });
    expect(entry.scale).toBe(1);
    expect(entry.alpha).toBe(0.72);
  });
});

function completeCausewayChimes(): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    villageProjects: {
      completedProjectIds: [PROJECT_ID]
    }
  };
}
