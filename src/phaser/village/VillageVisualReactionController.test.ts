import { describe, expect, it, vi } from "vitest";
import { VILLAGE_VISUAL_ASSET_MANIFEST } from "../../village/visualAssetManifest";
import { BUILDING_SPRITES } from "../../village/VillageScene";
import { BUILDING_VARIANT_ASSETS } from "../../village/visualSelectors";
import { getVillageVisualTransitionKeys } from "../../village/visualState";
import { createInitialGameState } from "../../sim/core";
import { getVillageVisualState } from "../../village/visualState";
import type { GameState, VillageProjectId } from "../../sim/types";

vi.mock("phaser", () => ({
  default: {
    Scene: class Scene {},
    Input: { Keyboard: { JustDown: () => false } },
    Math: {
      Between: () => 0,
      Distance: { Between: () => 0 }
    }
  }
}));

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

  it("covers all approved building variants in the manifest", () => {
    for (const assetId of Object.values(BUILDING_VARIANT_ASSETS).flat()) {
      expect(VILLAGE_VISUAL_ASSET_MANIFEST[assetId]).toBeDefined();
      expect(VILLAGE_VISUAL_ASSET_MANIFEST[assetId].assetKind).toBe(
        "building_variant"
      );
    }
  });

  it("emits transition keys for semantic building variant changes", () => {
    const before = getVillageVisualState(createInitialGameState(0));
    const beacon = getVillageVisualState(
      completeProjectForTest(createInitialGameState(0), "rig-lantern-gate-beacon")
    );
    const archive = getVillageVisualState(
      completeProjectForTest(createInitialGameState(0), "archive-departure-plans")
    );
    const firstProject = getVillageVisualState(
      completeProjectForTest(createInitialGameState(0), "patch-glowhouse-skylights")
    );
    const threeProjects = getVillageVisualState(
      completeProjectForTest(
        completeProjectForTest(
          completeProjectForTest(createInitialGameState(0), "patch-glowhouse-skylights"),
          "map-the-switchyard"
        ),
        "rig-lantern-gate-beacon"
      )
    );

    expect(getVillageVisualTransitionKeys(before, beacon)).toContain(
      "asset:building_variant_lantern_gate_t3"
    );
    expect(getVillageVisualTransitionKeys(before, archive)).toContain(
      "asset:building_variant_solder_nook_t3"
    );
    expect(getVillageVisualTransitionKeys(before, firstProject)).toContain(
      "asset:building_variant_project_board_t2"
    );
    expect(getVillageVisualTransitionKeys(before, threeProjects)).toContain(
      "asset:building_variant_project_board_t3"
    );
  });

  it("loads three unique sprite texture keys for every building tier", () => {
    expect(BUILDING_SPRITES.greenhouse).toHaveLength(3);
    expect(BUILDING_SPRITES.workshop).toHaveLength(3);
    expect(BUILDING_SPRITES.expedition_gate).toHaveLength(3);
    expect(BUILDING_SPRITES.project_board).toHaveLength(3);

    const sprites = Object.values(BUILDING_SPRITES).flat();
    const keys = sprites.map((sprite) => sprite.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toEqual(
      expect.arrayContaining([
        "building-solder-nook-t2",
        "building-solder-nook-t3",
        "building-lantern-gate-t2",
        "building-lantern-gate-t3",
        "building-project-board-t2",
        "building-project-board-t3"
      ])
    );
    for (const sprite of sprites) {
      expect(sprite.url).toContain("visuals/generated/buildings/sprites/");
    }
  });
});

function completeProjectForTest(
  state: GameState,
  projectId: VillageProjectId
): GameState {
  return {
    ...state,
    villageProjects: {
      completedProjectIds: [
        ...new Set([...state.villageProjects.completedProjectIds, projectId])
      ]
    }
  };
}
