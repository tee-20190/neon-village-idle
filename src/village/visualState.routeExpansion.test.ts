import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../sim/core";
import type { GameState } from "../sim/types";
import { VILLAGE_VISUAL_ASSET_MANIFEST } from "./visualAssetManifest";
import {
  getVillageVisualState,
  getVillageVisualTransitionKeys,
  hashVillageVisualForTest
} from "./visualState";

const ROUTE_ID = "signal_lantern_causeway";
const ASSET_ID = "route_marker_r06_signal_lantern_pin";

describe("Slice 0.11.1 route visual expansion", () => {
  it("derives route06 as a locked marker on a fresh save", () => {
    const visual = getVillageVisualState(createInitialGameState(0));

    expect(visual.routes.route06.unlocked).toBe(false);
    expect(visual.routes.route06.routeId).toBe(ROUTE_ID);
    expect(visual.routes.route06.order).toBe(6);
    expect(visual.routes.route06.markerAssetId).toBe(ASSET_ID);
    expect(visual.activeAssetIds).not.toContain(ASSET_ID);
  });

  it("activates the route06 marker, hash, and transition keys when discovered", () => {
    const before = getVillageVisualState(createInitialGameState(0));
    const after = getVillageVisualState(discoverSignalLanternCauseway());
    const transitionKeys = getVillageVisualTransitionKeys(before, after);

    expect(after.routes.route06.unlocked).toBe(true);
    expect(after.routes.route06.routeId).toBe(ROUTE_ID);
    expect(after.unlockedRouteCount).toBe(before.unlockedRouteCount + 1);
    expect(after.activeAssetIds).toContain(ASSET_ID);
    expect(after.hash).not.toBe(before.hash);
    expect(hashVillageVisualForTest(after)).toBe(after.hash);
    expect(transitionKeys).toContain("route:route06");
    expect(transitionKeys).toContain(`asset:${ASSET_ID}`);
  });

  it("has manifest coverage for the route06 fallback marker", () => {
    const entry = VILLAGE_VISUAL_ASSET_MANIFEST[ASSET_ID];

    expect(entry).toBeDefined();
    expect(entry.assetKind).toBe("route_marker");
    expect(entry.path).toBe("new");
    expect(entry.fallback).toBe("vector_marker");
    expect(entry.anchor).toEqual({ x: 594, y: 456 });
    expect(entry.scale).toBe(1);
    expect(entry.alpha).toBe(0.85);
  });
});

function discoverSignalLanternCauseway(): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    discoveries: [...state.discoveries, ROUTE_ID]
  };
}
