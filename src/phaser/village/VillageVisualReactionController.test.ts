import { describe, expect, it, vi } from "vitest";
import { VILLAGE_VISUAL_ASSET_MANIFEST } from "../../village/visualAssetManifest";
import { BUILDING_SPRITES } from "../../village/VillageScene";
import {
  AMBIENT_CUE_ASSETS,
  BUILDING_VARIANT_ASSETS
} from "../../village/visualSelectors";
import { getVillageVisualTransitionKeys } from "../../village/visualState";
import {
  createVillageVisualReactionController,
  getVillageManifestTextureKey,
  registerManifestTextures
} from "./VillageVisualReactionController";
import { createInitialGameState } from "../../sim/core";
import { getVillageVisualState } from "../../village/visualState";
import type { GameState, VillageProjectId } from "../../sim/types";
import type { VillageAssetId, VillageVisualState } from "../../village/visualTypes";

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

const NON_ALPHA_CLEAN_BUILDING_TEXTURE_PATHS = new Set([
  "visuals/generated/buildings/glowhouse_t3.png",
  "visuals/generated/buildings/lantern_gate_t3.png",
  "visuals/generated/buildings/project_board_t3.png",
  "visuals/generated/buildings/solder_nook_t3.png"
]);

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

  it("registers every renderable manifest-backed texture with a debuggable key", () => {
    const scene = createMockScene();
    const expected = getManifestTextureRegistrations();

    registerManifestTextures(scene as never);

    expect(scene.load.image.mock.calls).toEqual(
      expected.map(({ key, path }) => [key, path])
    );
  });

  it("does not double-load building variant manifest entries", () => {
    const scene = createMockScene();
    const buildingVariantKeys = new Set(
      Object.values(BUILDING_VARIANT_ASSETS)
        .flat()
        .map((assetId) => getVillageManifestTextureKey(assetId))
    );

    registerManifestTextures(scene as never);

    expect(
      scene.load.image.mock.calls.some(([key]) => buildingVariantKeys.has(key))
    ).toBe(false);
  });

  it("does not render building variant tint fallbacks over the painted hub", () => {
    const scene = createMockScene();
    const controller = createVillageVisualReactionController(scene as never, {
      layerRootName: "village-visual-reactions",
      reducedMotion: true
    });

    controller.applyVisualState(
      createVisualStateForAssets(["building_variant_glowhouse_t1"])
    );

    expect(scene.add.createdImages).toEqual([]);
    for (const graphics of scene.add.createdGraphics) {
      expect(graphics.fillEllipse).not.toHaveBeenCalled();
      expect(graphics.fillCircle).not.toHaveBeenCalled();
      expect(graphics.fillRect).not.toHaveBeenCalled();
    }
  });

  it("does not load full-building overlays that render through vector fallbacks", () => {
    const scene = createMockScene();
    const skippedKeys = [...NON_ALPHA_CLEAN_BUILDING_TEXTURE_PATHS].map(
      (path) => {
        const entry = Object.entries(VILLAGE_VISUAL_ASSET_MANIFEST).find(
          ([, candidate]) => candidate.path === path
        );
        expect(entry).toBeDefined();
        return getVillageManifestTextureKey(entry![0] as VillageAssetId);
      }
    );

    registerManifestTextures(scene as never);

    expect(scene.load.image.mock.calls.map(([key]) => key)).not.toEqual(
      expect.arrayContaining(skippedKeys)
    );
  });

  it("points seal 01 at the approved leafline PNG", () => {
    expect(
      VILLAGE_VISUAL_ASSET_MANIFEST.gate_carving_seal_01_leafline.path
    ).toBe("visuals/generated/seals/seal_01_leafline.png");
  });

  it("points seal 02 at the approved circuit PNG", () => {
    expect(
      VILLAGE_VISUAL_ASSET_MANIFEST.gate_carving_seal_02_circuit.path
    ).toBe("visuals/generated/seals/seal_02_circuit.png");
  });

  it("points seal 03 at the approved rainstar PNG", () => {
    expect(
      VILLAGE_VISUAL_ASSET_MANIFEST.gate_carving_seal_03_rainstar.path
    ).toBe("visuals/generated/seals/seal_03_rainstar.png");
  });

  it("points skylights lane lighting at the approved alpha PNG", () => {
    expect(
      VILLAGE_VISUAL_ASSET_MANIFEST.lighting_change_skylights_lane_reflections.path
    ).toBe("visuals/generated/lighting/skylights_lane_reflection.png");
  });

  it("points beacon warm pool lighting at the approved alpha PNG", () => {
    expect(
      VILLAGE_VISUAL_ASSET_MANIFEST.lighting_change_beacon_warm_pool.path
    ).toBe("visuals/generated/lighting/beacon_warm_pool.png");
  });

  it("does not register path-new vector fallback assets", () => {
    const scene = createMockScene();
    const fallbackKey = getVillageManifestTextureKey("route_marker_r01_rain_puddle_pin");

    registerManifestTextures(scene as never);

    expect(scene.load.image.mock.calls.map(([key]) => key)).not.toContain(
      fallbackKey
    );
  });

  it("shows only active loaded manifest images during visual-state draws", () => {
    const imageKey = getVillageManifestTextureKey(
      "gate_carving_seal_01_leafline"
    );
    const scene = createMockScene({ existingTextureKeys: [imageKey] });
    const controller = createVillageVisualReactionController(scene as never, {
      layerRootName: "village-visual-reactions",
      reducedMotion: true,
      currentZoneId: "lantern-gate-plaza"
    });

    controller.applyVisualState(
      createVisualStateForAssets(["gate_carving_seal_01_leafline"])
    );

    expect(
      scene.add.createdImages.map((img) => ({
        key: img.key,
        visibleCalls: img.setVisible.mock.calls
      }))
    ).toEqual([{ key: imageKey, visibleCalls: [[true]] }]);
  });

  it("filters rendered manifest assets to the active hub zone", () => {
    const gateImageKey = getVillageManifestTextureKey(
      "gate_carving_seal_01_leafline"
    );
    const scene = createMockScene({ existingTextureKeys: [gateImageKey] });
    const controller = createVillageVisualReactionController(scene as never, {
      layerRootName: "village-visual-reactions",
      reducedMotion: true,
      currentZoneId: "project-board-archive"
    });
    const visualState = createVisualStateForAssets([
      "gate_carving_seal_01_leafline",
      "building_overlay_archive_pin_01"
    ]);

    controller.applyVisualState(visualState);
    expect(scene.add.createdImages).toEqual([]);
    expect(controller.currentHash).toBe(visualState.hash);

    controller.setCurrentHubZone("lantern-gate-plaza");

    expect(scene.add.createdImages.map((img) => img.key)).toEqual([
      gateImageKey
    ]);
    expect(controller.currentHash).toBe(visualState.hash);
  });

  it("keeps current full-building overlay paths on vector fallback rendering", () => {
    const imageKey = getVillageManifestTextureKey(
      "building_overlay_skylights_roof_glow"
    );
    const scene = createMockScene({ existingTextureKeys: [imageKey] });
    const controller = createVillageVisualReactionController(scene as never, {
      layerRootName: "village-visual-reactions",
      reducedMotion: true
    });

    controller.applyVisualState(
      createVisualStateForAssets(["building_overlay_skylights_roof_glow"])
    );

    expect(scene.add.createdImages).toEqual([]);
  });

  it("draws a transient cue burst for ambient cue transitions", () => {
    const scene = createMockScene();
    const controller = createVillageVisualReactionController(scene as never, {
      layerRootName: "village-visual-reactions",
      reducedMotion: false,
      currentZoneId: "solder-nook-interior"
    });
    const cueLayer = scene.add.createdGraphics[1];

    controller.applyVisualState(getVillageVisualState(createInitialGameState(0)));
    controller.applyVisualState(getVillageVisualState(createAmbientCueReadyState()));

    expect(
      scene.tweens.add.mock.calls.some(([config]) => config.targets === cueLayer)
    ).toBe(true);
    expect(cueLayer.fillCircle).toHaveBeenCalled();
    expect(cueLayer.strokeCircle).toHaveBeenCalled();
  });

  it("does not draw cue bursts when active cue assets are hidden in the current zone", () => {
    const scene = createMockScene();
    const controller = createVillageVisualReactionController(scene as never, {
      layerRootName: "village-visual-reactions",
      reducedMotion: false,
      currentZoneId: "rainline-dock"
    });
    const cueLayer = scene.add.createdGraphics[1];

    controller.applyVisualState(getVillageVisualState(createInitialGameState(0)));
    controller.applyVisualState(getVillageVisualState(createAmbientCueReadyState()));

    expect(
      scene.tweens.add.mock.calls.some(([config]) => config.targets === cueLayer)
    ).toBe(false);
    expect(cueLayer.fillCircle).not.toHaveBeenCalled();
  });

  it("suppresses ambient cue bursts while modal surfaces are open", () => {
    const scene = createMockScene();
    const controller = createVillageVisualReactionController(scene as never, {
      layerRootName: "village-visual-reactions",
      reducedMotion: false
    });
    const cueLayer = scene.add.createdGraphics[1];

    controller.applyVisualState(getVillageVisualState(createInitialGameState(0)));
    controller.setAmbientCuesSuppressed(true);
    controller.applyVisualState(getVillageVisualState(createAmbientCueReadyState()));

    expect(
      scene.tweens.add.mock.calls.some(([config]) => config.targets === cueLayer)
    ).toBe(false);
    expect(cueLayer.fillCircle).not.toHaveBeenCalled();
  });

  it("keeps ambient cues static under reduced motion", () => {
    const scene = createMockScene();
    const controller = createVillageVisualReactionController(scene as never, {
      layerRootName: "village-visual-reactions",
      reducedMotion: true
    });
    const cueLayer = scene.add.createdGraphics[1];

    controller.applyVisualState(getVillageVisualState(createInitialGameState(0)));
    controller.applyVisualState(getVillageVisualState(createAmbientCueReadyState()));

    expect(scene.tweens.add).not.toHaveBeenCalled();
    expect(cueLayer.fillCircle).not.toHaveBeenCalled();
  });

  it("keeps all ambient cue assets manifest-backed", () => {
    for (const assetId of Object.values(AMBIENT_CUE_ASSETS)) {
      expect(VILLAGE_VISUAL_ASSET_MANIFEST[assetId]).toMatchObject({
        assetId,
        path: "new"
      });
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

function createAmbientCueReadyState(): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    resources: {
      ...state.resources,
      biomass: 400,
      supplies: 1
    }
  };
}

function getManifestTextureRegistrations() {
  return (Object.entries(VILLAGE_VISUAL_ASSET_MANIFEST) as Array<
    [VillageAssetId, (typeof VILLAGE_VISUAL_ASSET_MANIFEST)[VillageAssetId]]
  >)
    .filter(([, entry]) => entry.path !== "new")
    .filter(([, entry]) => entry.assetKind !== "building_variant")
    .filter(([, entry]) => !NON_ALPHA_CLEAN_BUILDING_TEXTURE_PATHS.has(entry.path))
    .map(([assetId, entry]) => ({
      key: getVillageManifestTextureKey(assetId),
      path: entry.path
    }));
}

function createVisualStateForAssets(
  activeAssetIds: readonly VillageAssetId[]
): VillageVisualState {
  return {
    ...getVillageVisualState(createInitialGameState(0)),
    hash: `village:test:${activeAssetIds.join("|")}`,
    activeAssetIds,
    ambience: {
      lightingMode: "baselineRain",
      activeParticles: [],
      activeAmbientLoops: [],
      activeCueKeys: [],
      cues: getVillageVisualState(createInitialGameState(0)).ambience.cues
    }
  };
}

function createMockScene(options?: {
  readonly existingTextureKeys?: readonly string[];
}) {
  const existingTextureKeys = new Set(options?.existingTextureKeys ?? []);
  const createdImages: MockImage[] = [];
  const createdGraphics: MockGraphics[] = [];
  const load = {
    image: vi.fn(),
    isLoading: vi.fn(() => false),
    once: vi.fn(),
    start: vi.fn()
  };
  const scene = {
    add: {
      container: vi.fn(() => createMockContainer()),
      graphics: vi.fn(() => {
        const graphics = createMockGraphics();
        createdGraphics.push(graphics);
        return graphics;
      }),
      image: vi.fn((x: number, y: number, key: string) => {
        const image = createMockImage(x, y, key);
        createdImages.push(image);
        return image;
      }),
      text: vi.fn(() => createMockText())
    },
    load,
    textures: {
      exists: vi.fn((key: string) => existingTextureKeys.has(key))
    },
    tweens: {
      add: vi.fn()
    }
  };
  return Object.assign(scene, {
    add: Object.assign(scene.add, { createdImages, createdGraphics })
  });
}

function createMockContainer() {
  return {
    add: vi.fn().mockReturnThis(),
    destroy: vi.fn().mockReturnThis(),
    setDepth: vi.fn().mockReturnThis(),
    setName: vi.fn().mockReturnThis()
  };
}

type MockGraphics = ReturnType<typeof createMockGraphics>;

function createMockGraphics() {
  return {
    clear: vi.fn().mockReturnThis(),
    fillCircle: vi.fn().mockReturnThis(),
    fillEllipse: vi.fn().mockReturnThis(),
    fillRect: vi.fn().mockReturnThis(),
    fillStyle: vi.fn().mockReturnThis(),
    fillTriangle: vi.fn().mockReturnThis(),
    lineBetween: vi.fn().mockReturnThis(),
    lineStyle: vi.fn().mockReturnThis(),
    setAlpha: vi.fn().mockReturnThis(),
    setDepth: vi.fn().mockReturnThis(),
    strokeCircle: vi.fn().mockReturnThis(),
    strokeRoundedRect: vi.fn().mockReturnThis()
  };
}

interface MockImage {
  readonly key: string;
  readonly setAlpha: ReturnType<typeof vi.fn>;
  readonly setDepth: ReturnType<typeof vi.fn>;
  readonly setPosition: ReturnType<typeof vi.fn>;
  readonly setScale: ReturnType<typeof vi.fn>;
  readonly setVisible: ReturnType<typeof vi.fn>;
}

function createMockImage(_x: number, _y: number, key: string): MockImage {
  return {
    key,
    setAlpha: vi.fn().mockReturnThis(),
    setDepth: vi.fn().mockReturnThis(),
    setPosition: vi.fn().mockReturnThis(),
    setScale: vi.fn().mockReturnThis(),
    setVisible: vi.fn().mockReturnThis()
  };
}

function createMockText() {
  return {
    setAlpha: vi.fn().mockReturnThis(),
    setDepth: vi.fn().mockReturnThis(),
    setText: vi.fn().mockReturnThis()
  };
}
