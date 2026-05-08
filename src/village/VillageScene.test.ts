import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";

import {
  MIRI_NPC_ANCHOR,
  PLAYER_SPAWN,
  VILLAGE_SCENE_HEIGHT,
  VILLAGE_SCENE_WIDTH
} from "./sceneDimensions";
import {
  BUILDING_RENDER_DEFS,
  EXPANDED_KEY_BINDINGS,
  HUB_BACKDROP_TEXTURE_KEY,
  HUB_BACKDROP_URL,
  PAINTED_HIT_ZONES,
  VillageScene,
  shouldShowRainlineAtlas
} from "./VillageScene";
import { createInitialGameState } from "../sim/state";
import { deserializeGame, serializeGame } from "../sim/save";
import { getVillageVisualState } from "./visualState";
import {
  HUB_BUILDING_TARGET_ZONE_IDS,
  HUB_ZONE_REGISTRY,
  getPanelTriggerForBuilding,
  type HubZoneId
} from "./hubZones";

vi.mock("phaser", () => ({
  default: {
    Scene: class Scene {
      constructor(public key?: string) {}
    },
    Input: { Keyboard: { JustDown: () => false } },
    Math: {
      Between: () => 0,
      Distance: { Between: () => 0 }
    }
  }
}));

describe("VillageScene layout contract", () => {
  it("keeps player spawn and NPC anchor inside the restored scene buffer", () => {
    expect(VILLAGE_SCENE_WIDTH).toBe(960);
    expect(VILLAGE_SCENE_HEIGHT).toBe(540);
    expect(PLAYER_SPAWN.x).toBeGreaterThanOrEqual(0);
    expect(PLAYER_SPAWN.x).toBeLessThanOrEqual(VILLAGE_SCENE_WIDTH);
    expect(PLAYER_SPAWN.y).toBeGreaterThanOrEqual(0);
    expect(PLAYER_SPAWN.y).toBeLessThanOrEqual(VILLAGE_SCENE_HEIGHT);
    expect(MIRI_NPC_ANCHOR.x).toBeLessThanOrEqual(VILLAGE_SCENE_WIDTH);
    expect(MIRI_NPC_ANCHOR.y).toBeLessThanOrEqual(VILLAGE_SCENE_HEIGHT);
    expect(MIRI_NPC_ANCHOR.x).toBeCloseTo(VILLAGE_SCENE_WIDTH * 0.45);
    expect(MIRI_NPC_ANCHOR.y).toBeCloseTo(VILLAGE_SCENE_HEIGHT * 0.72);
  });

  it("loads the painted backdrop as the first image before preserved sprite textures", () => {
    const scene = new VillageScene(vi.fn(), vi.fn());
    const image = vi.fn();
    (scene as unknown as { load: { image: typeof image } }).load = { image };

    scene.preload();

    expect(image.mock.calls[0]).toEqual([
      HUB_BACKDROP_TEXTURE_KEY,
      HUB_BACKDROP_URL
    ]);
    expect(HUB_BACKDROP_URL).toContain(
      "visuals/generated/runtime/hub_backdrop_v2_2048.jpg"
    );
    expect(image.mock.calls.length).toBeGreaterThan(1);
  });

  it("keeps the legacy raster backdrop available while allowing the DOM plate to hide it", () => {
    const scene = new VillageScene(vi.fn(), vi.fn(), {
      domBackdropActive: true,
      legacyHub: true
    });
    const setBackgroundColor = vi.fn();
    const setVisible = vi.fn();
    (
      scene as unknown as {
        cameras: { main: { setBackgroundColor: typeof setBackgroundColor } };
        backdropImage: { setVisible: typeof setVisible };
      }
    ).cameras = {
      main: { setBackgroundColor }
    };
    (
      scene as unknown as {
        backdropImage: { setVisible: typeof setVisible };
      }
    ).backdropImage = { setVisible };

    scene.setDomBackdropActive(true);
    scene.setDomBackdropActive(false);

    expect(setBackgroundColor).toHaveBeenNthCalledWith(1, "rgba(0, 0, 0, 0)");
    expect(setVisible).toHaveBeenNthCalledWith(1, false);
    expect(setBackgroundColor).toHaveBeenNthCalledWith(2, "#070b12");
    expect(setVisible).toHaveBeenNthCalledWith(2, true);
  });

  it("keeps painted building hit zones inside the strip scene bounds", () => {
    for (const definition of Object.values(BUILDING_RENDER_DEFS)) {
      expect(definition.x).toBeGreaterThanOrEqual(0);
      expect(definition.x).toBeLessThanOrEqual(VILLAGE_SCENE_WIDTH);
      expect(definition.y).toBeGreaterThanOrEqual(0);
      expect(definition.y).toBeLessThanOrEqual(VILLAGE_SCENE_HEIGHT);
      expect(definition.width).toBeLessThanOrEqual(VILLAGE_SCENE_WIDTH / 2);
      expect(definition.height).toBeLessThanOrEqual(VILLAGE_SCENE_HEIGHT / 2);
    }
  });

  it("routes plaza painted hit-zone clicks into zones instead of opening panels", () => {
    const onVisitBuilding = vi.fn();
    const onEnterZone = vi.fn();
    const scene = new VillageScene(onVisitBuilding, vi.fn(), {
      reducedMotion: true,
      onEnterZone
    });
    const enterZone = vi.fn();
    (scene as unknown as { enterZone: typeof enterZone }).enterZone = enterZone;
    const zones: Array<{
      handlers: Record<string, () => void>;
      setName: ReturnType<typeof vi.fn>;
      setInteractive: ReturnType<typeof vi.fn>;
      on: ReturnType<typeof vi.fn>;
    }> = [];
    const zone = vi.fn(() => {
      const mockZone = {
        handlers: {} as Record<string, () => void>,
        setName: vi.fn(function setName() {
          return mockZone;
        }),
        setInteractive: vi.fn(function setInteractive() {
          return mockZone;
        }),
        on: vi.fn(function on(eventName: string, handler: () => void) {
          mockZone.handlers[eventName] = handler;
          return mockZone;
        })
      };
      zones.push(mockZone);
      return mockZone;
    });
    (
      scene as unknown as {
        add: { zone: typeof zone };
        buildings: unknown[];
      }
    ).add = { zone };
    (scene as unknown as { buildings: unknown[] }).buildings = [];

    (scene as unknown as { createBuildings: () => void }).createBuildings();
    for (const mockZone of zones) {
      mockZone.handlers.pointerdown();
    }

    expect(onVisitBuilding).not.toHaveBeenCalled();
    expect(enterZone.mock.calls.map(([zoneId]) => zoneId)).toEqual([
      HUB_BUILDING_TARGET_ZONE_IDS.greenhouse,
      HUB_BUILDING_TARGET_ZONE_IDS.workshop,
      HUB_BUILDING_TARGET_ZONE_IDS.project_board,
      HUB_BUILDING_TARGET_ZONE_IDS.expedition_gate
    ]);
    for (const mockZone of zones) {
      expect(mockZone.setInteractive).toHaveBeenCalledWith({
        useHandCursor: true
      });
    }
  });

  it("keeps the inspected painted hit-zone percentages stable", () => {
    expect(PAINTED_HIT_ZONES).toEqual({
      greenhouse: { xPct: 0.815, yPct: 0.32, wPct: 0.18, hPct: 0.39 },
      workshop: { xPct: 0.03, yPct: 0.33, wPct: 0.32, hPct: 0.36 },
      project_board: { xPct: 0.692, yPct: 0.34, wPct: 0.13, hPct: 0.26 },
      expedition_gate: { xPct: 0.43, yPct: 0.28, wPct: 0.16, hPct: 0.25 }
    });
    expectRect(BUILDING_RENDER_DEFS.greenhouse, 0.905, 0.515, 0.18, 0.39);
    expectRect(BUILDING_RENDER_DEFS.workshop, 0.19, 0.51, 0.32, 0.36);
    expectRect(BUILDING_RENDER_DEFS.project_board, 0.757, 0.47, 0.13, 0.26);
    expectRect(BUILDING_RENDER_DEFS.expedition_gate, 0.51, 0.405, 0.16, 0.25);
  });

  it("removes the T-key tier cycler and debug world sign hooks", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/village/VillageScene.ts"),
      "utf8"
    );

    expect(EXPANDED_KEY_BINDINGS.split(",")).not.toContain("T");
    expect(source).not.toContain("cycleGlowhouseSmokeTier");
    expect(source).not.toContain("keys.T");
    expect(source).not.toContain("W,A,S,D,E,T");
    expect(source).not.toContain("OPENISH");
    expect(source).not.toContain("getBuildingTextureKey");
    expect(source).not.toContain("`DEV ");
    expect(source).not.toContain("E / click:");
  });

  it("defaults to full mode while keeping strip and expanded modes reachable", () => {
    const defaultScene = new VillageScene(vi.fn(), vi.fn());
    const stripScene = new VillageScene(vi.fn(), vi.fn(), { mode: "strip" });
    const expandedScene = new VillageScene(vi.fn(), vi.fn(), {
      mode: "expanded"
    });
    const fullScene = new VillageScene(vi.fn(), vi.fn(), {
      mode: "full"
    });

    expect((defaultScene as unknown as { mode: string }).mode).toBe("full");
    expect((stripScene as unknown as { mode: string }).mode).toBe("strip");
    expect((stripScene as unknown as { player?: unknown }).player).toBeUndefined();
    expect((expandedScene as unknown as { mode: string }).mode).toBe("expanded");
    expect((fullScene as unknown as { mode: string }).mode).toBe("full");
  });

  it("does not mount PhaserVillage in strip mode by default from the app shell", () => {
    const appSource = readFileSync(resolve(process.cwd(), "src/App.tsx"), "utf8");
    const phaserSource = readFileSync(
      resolve(process.cwd(), "src/village/PhaserVillage.tsx"),
      "utf8"
    );

    expect(appSource).not.toContain('mode="strip"');
    expect(phaserSource).not.toContain('mode = "strip"');
  });

  it("derives rainline atlas visibility from completed Watershed state", () => {
    const before = createInitialGameState(0);
    const after = {
      ...before,
      prestige: {
        ...before.prestige,
        watershed: {
          ...before.prestige.watershed,
          generation: 1,
          lifetimeMarks: 1
        }
      }
    };

    expect(shouldShowRainlineAtlas(getVillageVisualState(before))).toBe(false);
    expect(shouldShowRainlineAtlas(getVillageVisualState(after))).toBe(true);
  });

  it("wires the rainline atlas hit zone to the atlas panel callback", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/village/VillageScene.ts"),
      "utf8"
    );
    const onOpenAtlas = vi.fn();
    const scene = new VillageScene(vi.fn(), vi.fn(), { onOpenAtlas });

    (scene as unknown as { openRainlineAtlas: () => void }).openRainlineAtlas();

    expect(onOpenAtlas).toHaveBeenCalledTimes(1);
    expect(source).toContain("rainline-atlas-hit-zone");
    expect(source).toContain(".setInteractive({ useHandCursor: true })");
    expect(source).toContain("openRainlineAtlas");
  });

  it("opens each existing building panel from its in-zone trigger object", () => {
    const onVisitBuilding = vi.fn();
    const scene = new VillageScene(onVisitBuilding, vi.fn(), {
      reducedMotion: true
    });
    const zones: MockZone[] = [];
    (scene as unknown as { add: ReturnType<typeof createMockAdd> }).add =
      createMockAdd(zones);

    for (const zoneId of [
      "glowhouse-interior",
      "solder-nook-interior",
      "project-board-archive",
      "lantern-gate-plaza"
    ] as const satisfies readonly HubZoneId[]) {
      (scene as unknown as {
        createZonePanelTriggers: (triggers: readonly unknown[]) => void;
      }).createZonePanelTriggers(HUB_ZONE_REGISTRY[zoneId].panelTriggers);
    }

    for (const mockZone of zones) {
      mockZone.handlers.pointerdown();
    }

    expect(onVisitBuilding.mock.calls.map(([buildingId]) => buildingId)).toEqual([
      "greenhouse",
      "workshop",
      "project_board",
      "expedition_gate"
    ]);
    expect(
      getPanelTriggerForBuilding("commons-plaza", "greenhouse")
    ).toBeUndefined();
  });

  it("transitions immediately when reduced motion is enabled", () => {
    const onEnterZone = vi.fn();
    const flash = vi.fn();
    const setPosition = vi.fn();
    const buildActiveZone = vi.fn();
    const scene = new VillageScene(vi.fn(), vi.fn(), {
      reducedMotion: true,
      onEnterZone
    });
    (scene as unknown as { buildActiveZone: typeof buildActiveZone })
      .buildActiveZone = buildActiveZone;
    (scene as unknown as { player: { setPosition: typeof setPosition } })
      .player = { setPosition };
    (scene as unknown as { cameras: { main: { flash: typeof flash } } })
      .cameras = { main: { flash } };

    scene.enterZone("glowhouse-interior");

    expect(onEnterZone).toHaveBeenCalledWith("glowhouse-interior");
    expect(buildActiveZone).toHaveBeenCalledTimes(1);
    expect(setPosition).toHaveBeenCalledWith(
      HUB_ZONE_REGISTRY["glowhouse-interior"].defaultSpawnPoint.x,
      HUB_ZONE_REGISTRY["glowhouse-interior"].defaultSpawnPoint.y
    );
    expect(flash).not.toHaveBeenCalled();
  });

  it("constructs the scene at the last saved currentZoneId after reload", () => {
    const saved = {
      ...createInitialGameState(1_000),
      currentZoneId: "solder-nook-interior" as const
    };
    const loaded = deserializeGame(serializeGame(saved, 2_000), 2_000);
    const scene = new VillageScene(vi.fn(), vi.fn(), {
      currentZoneId: loaded.currentZoneId
    });

    expect((scene as unknown as { currentZoneId: HubZoneId }).currentZoneId)
      .toBe("solder-nook-interior");
  });

  it("loads old saves without currentZoneId into commons-plaza", () => {
    const {
      currentZoneId: _currentZoneId,
      ...legacyState
    } = createInitialGameState(1_000);

    const loaded = deserializeGame(
      JSON.stringify({
        version: 19,
        lastSavedAt: 1_000,
        state: legacyState
      }),
      1_000
    );

    expect(loaded.currentZoneId).toBe("commons-plaza");
  });

  it("defensively keeps pre-Watershed saves out of the Rainline Dock", () => {
    const loaded = deserializeGame(
      JSON.stringify({
        version: 19,
        lastSavedAt: 1_000,
        state: {
          ...createInitialGameState(1_000),
          currentZoneId: "rainline-dock"
        }
      }),
      1_000
    );

    expect(loaded.currentZoneId).toBe("commons-plaza");
  });
});

interface MockZone {
  handlers: Record<string, () => void>;
}

function createMockAdd(zones: MockZone[]) {
  return {
    container: vi.fn(() => chain({ add: vi.fn() })),
    graphics: vi.fn(() => chain({})),
    text: vi.fn(() => chain({})),
    zone: vi.fn(() => {
      const mockZone = chain({
        handlers: {} as Record<string, () => void>,
        on: vi.fn(function on(eventName: string, handler: () => void) {
          mockZone.handlers[eventName] = handler;
          return mockZone;
        })
      });
      zones.push(mockZone);
      return mockZone;
    })
  };
}

function chain<T extends object>(target: T): T & Record<string, ReturnType<typeof vi.fn>> {
  const methods = [
    "setName",
    "setDepth",
    "setInteractive",
    "setOrigin",
    "setAlpha",
    "fillStyle",
    "fillRoundedRect",
    "lineStyle",
    "strokeRoundedRect",
    "fillRect",
    "fillCircle",
    "fillTriangle",
    "add"
  ];
  for (const method of methods) {
    if (method in target) continue;
    (target as Record<string, ReturnType<typeof vi.fn>>)[method] = vi.fn(
      () => target
    );
  }
  return target as T & Record<string, ReturnType<typeof vi.fn>>;
}

function expectRect(
  rect: { x: number; y: number; width: number; height: number },
  xPct: number,
  yPct: number,
  wPct: number,
  hPct: number
) {
  expect(rect.x).toBeCloseTo(VILLAGE_SCENE_WIDTH * xPct);
  expect(rect.y).toBeCloseTo(VILLAGE_SCENE_HEIGHT * yPct);
  expect(rect.width).toBeCloseTo(VILLAGE_SCENE_WIDTH * wPct);
  expect(rect.height).toBeCloseTo(VILLAGE_SCENE_HEIGHT * hPct);
}
