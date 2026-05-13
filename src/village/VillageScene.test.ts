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
  PLAYER_AVATAR_TEXTURE_HEIGHT,
  PLAYER_AVATAR_TEXTURE_WIDTH,
  VillageScene,
  shouldShowRainlineAtlas
} from "./VillageScene";
import { createEmptyRouteCompletions, createInitialGameState } from "../sim/state";
import { deserializeGame, serializeGame } from "../sim/save";
import type { GameState } from "../sim/types";
import { getVillageVisualState } from "./visualState";
import {
  HUB_BUILDING_TARGET_ZONE_IDS,
  HUB_ZONE_IDS,
  HUB_ZONE_REGISTRY,
  getPanelTriggerForBuilding,
  type HubZoneId,
  type HubZonePanelTrigger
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

  it("does not update Phaser rain before the rain group exists", () => {
    const scene = new VillageScene(vi.fn(), vi.fn(), {
      domBackdropActive: true
    });

    expect(() =>
      (scene as unknown as { updateRain: (delta: number) => void }).updateRain(16)
    ).not.toThrow();
  });

  it("keeps Phaser fallback paint behind the DOM hub plate while the DOM backdrop is active", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/village/VillageScene.ts"),
      "utf8"
    );

    expect(source).toContain("if (!this.domBackdropActive) {\n      this.createRain();");
    expect(source).toContain(
      "if (!this.domBackdropActive) {\n      this.renderFallbackPlate(zone);"
    );
    expect(source).toContain("if (!this.domBackdropActive) {\n        this.createProps();");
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

  it("renders text-only companion placeholders for the active habitat zone", () => {
    const scene = new VillageScene(vi.fn(), vi.fn(), {
      currentZoneId: "glowhouse-interior"
    });
    const containers: Array<{
      add: ReturnType<typeof vi.fn>;
      destroy: ReturnType<typeof vi.fn>;
      setDepth: ReturnType<typeof vi.fn>;
      setName: ReturnType<typeof vi.fn>;
    }> = [];
    (scene as unknown as { add: ReturnType<typeof mockSceneAdd> }).add =
      mockSceneAdd(containers);

    scene.setCompanionPlaceholders([
      {
        instanceId: 1,
        defId: "companion.rowan_sprout",
        name: "Rowan Sprout",
        initials: "RS",
        paletteKey: "leafline",
        habitat: "glowhouse",
        zoneId: "glowhouse-interior",
        slotIndex: 0,
        anchor: { x: 330, y: 330 }
      },
      {
        instanceId: 2,
        defId: "companion.dock_mote",
        name: "Dock Mote",
        initials: "DM",
        paletteKey: "docklight",
        habitat: "plaza",
        zoneId: "commons-plaza",
        slotIndex: 1,
        anchor: { x: 458, y: 392 }
      }
    ]);

    expect(containers).toHaveLength(1);
    expect(containers[0].setName).toHaveBeenCalledWith(
      "companion-placeholder:1"
    );
    expect(containers[0].add).toHaveBeenCalledTimes(1);
    expect(scene.getSceneDiagnosticsForTest().mountedZoneRefs).toContain(
      "companionPlaceholder:1"
    );

    (scene as unknown as { currentZoneId: HubZoneId }).currentZoneId =
      "commons-plaza";
    scene.setCompanionPlaceholders([
      {
        instanceId: 2,
        defId: "companion.dock_mote",
        name: "Dock Mote",
        initials: "DM",
        paletteKey: "docklight",
        habitat: "plaza",
        zoneId: "commons-plaza",
        slotIndex: 1,
        anchor: { x: 458, y: 392 }
      }
    ]);

    expect(containers[0].destroy).toHaveBeenCalledTimes(1);
    expect(containers).toHaveLength(2);
    expect(containers[1].setName).toHaveBeenCalledWith(
      "companion-placeholder:2"
    );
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

  it("routes Phaser world text through the visual QA surface registry", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/village/VillageScene.ts"),
      "utf8"
    );
    const reactionControllerSource = readFileSync(
      resolve(process.cwd(), "src/phaser/village/VillageVisualReactionController.ts"),
      "utf8"
    );
    const directTextFactoryCalls =
      source.match(/\bthis\.add\s*\.\s*text\s*\(/g) ?? [];
    const controllerTextFactoryCalls =
      reactionControllerSource.match(/\bscene\.add\s*\.\s*text\s*\(/g) ?? [];

    expect(directTextFactoryCalls).toHaveLength(1);
    expect(controllerTextFactoryCalls).toHaveLength(1);
    expect(source).toContain("private addVisualQaTextSurface(");
    expect(source).toContain("private registerVisualQaRectSurface(");
    expect(source).toContain("window.__NEON_VISUAL_QA_WORLD__");
    expect(source).toContain("surfaces,");
    expect(reactionControllerSource).toContain("private debugLabel");
    expect(reactionControllerSource).toContain(".setAlpha(0)");
    expect(source).not.toContain("getVisualQaTextSurface(");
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

  it("keeps the procedural avatar placeholder on the M2 runtime contract", () => {
    const source = readFileSync(
      resolve(process.cwd(), "src/village/VillageScene.ts"),
      "utf8"
    );

    expect(PLAYER_AVATAR_TEXTURE_WIDTH).toBe(64);
    expect(PLAYER_AVATAR_TEXTURE_HEIGHT).toBe(96);
    expect(source).toContain("width: 28");
    expect(source).toContain("height: 18");
    expect(source).toContain("offsetY: 72");
    expect(source).not.toContain("fillText");
  });

  it("creates click-to-walk targets and cancels them on keyboard movement", () => {
    const scene = new VillageScene(vi.fn(), vi.fn());
    const player = createMockPlayer(0, 0);
    (scene as unknown as { player: ReturnType<typeof createMockPlayer> })
      .player = player;
    setMovementKeys(scene, {});

    scene.walkTo(100, 20);
    expect((scene as unknown as { walkTarget: unknown }).walkTarget).toEqual({
      x: 100,
      y: 20
    });

    (scene as unknown as { updatePlayer: (delta: number) => void })
      .updatePlayer(100);
    expect(player.setVelocity).toHaveBeenLastCalledWith(
      expect.any(Number),
      expect.any(Number)
    );

    setMovementKeys(scene, { right: true });
    (scene as unknown as { updatePlayer: (delta: number) => void })
      .updatePlayer(16);

    expect((scene as unknown as { walkTarget: unknown }).walkTarget).toBeNull();
    expect(player.setVelocity).toHaveBeenLastCalledWith(
      expect.any(Number),
      0
    );
  });

  it("defers plaza building entry until the avatar reaches the entry point", () => {
    const scene = new VillageScene(vi.fn(), vi.fn());
    const player = createMockPlayer(0, 0);
    const enterZone = vi.fn();
    (scene as unknown as { player: ReturnType<typeof createMockPlayer> })
      .player = player;
    (scene as unknown as { enterZone: typeof enterZone }).enterZone = enterZone;
    setMovementKeys(scene, {});

    const transition = HUB_ZONE_REGISTRY["commons-plaza"].transitions.find(
      (candidate) => candidate.sourceBuildingId === "greenhouse"
    )!;
    (scene as unknown as { enterZoneFromBuilding: (building: unknown) => void })
      .enterZoneFromBuilding({ id: "greenhouse" });

    expect(enterZone).not.toHaveBeenCalled();
    expect((scene as unknown as { walkTarget: unknown }).walkTarget).toEqual(
      transition.entryPoint
    );

    player.x = transition.entryPoint.x;
    player.y = transition.entryPoint.y;
    (scene as unknown as { updatePlayer: (delta: number) => void })
      .updatePlayer(16);

    expect(enterZone).toHaveBeenCalledWith("glowhouse-interior");
  });

  it("defers in-zone panel opening until the avatar reaches the object", () => {
    const onVisitBuilding = vi.fn();
    const scene = new VillageScene(onVisitBuilding, vi.fn());
    const player = createMockPlayer(0, 0);
    const flash = vi.fn();
    (scene as unknown as { player: ReturnType<typeof createMockPlayer> })
      .player = player;
    (scene as unknown as { cameras: { main: { flash: typeof flash } } })
      .cameras = { main: { flash } };
    setMovementKeys(scene, {});

    const trigger = HUB_ZONE_REGISTRY["glowhouse-interior"].panelTriggers[0];
    (scene as unknown as {
      enterPanelFromTrigger: (
        trigger: HubZonePanelTrigger,
        x: number,
        y: number
      ) => void;
    }).enterPanelFromTrigger(trigger, trigger.anchor.x, trigger.anchor.y);

    expect(onVisitBuilding).not.toHaveBeenCalled();

    player.x = trigger.anchor.x;
    player.y = trigger.anchor.y;
    (scene as unknown as { updatePlayer: (delta: number) => void })
      .updatePlayer(16);

    expect(onVisitBuilding).toHaveBeenCalledWith("greenhouse");
  });

  it("keeps reduced-motion pointer interactions instant", () => {
    const onVisitBuilding = vi.fn();
    const run = vi.fn();
    const enterZone = vi.fn();
    const flash = vi.fn();
    const scene = new VillageScene(onVisitBuilding, vi.fn(), {
      reducedMotion: true
    });
    (scene as unknown as { enterZone: typeof enterZone }).enterZone = enterZone;
    (scene as unknown as { cameras: { main: { flash: typeof flash } } })
      .cameras = { main: { flash } };

    (scene as unknown as { enterZoneFromBuilding: (building: unknown) => void })
      .enterZoneFromBuilding({ id: "greenhouse" });
    const trigger = HUB_ZONE_REGISTRY["glowhouse-interior"].panelTriggers[0];
    (scene as unknown as {
      enterPanelFromTrigger: (
        trigger: HubZonePanelTrigger,
        x: number,
        y: number
      ) => void;
    }).enterPanelFromTrigger(trigger, trigger.anchor.x, trigger.anchor.y);
    (scene as unknown as {
      queueInteractionAt: (
        x: number,
        y: number,
        facing: "up",
        run: () => void
      ) => void;
    }).queueInteractionAt(1, 1, "up", run);

    expect(enterZone).toHaveBeenCalledWith("glowhouse-interior");
    expect(onVisitBuilding).toHaveBeenCalledWith("greenhouse");
    expect(run).toHaveBeenCalledTimes(1);
    expect(flash).not.toHaveBeenCalled();
  });

  it("shows each zone arrival label only once per scene", () => {
    const scene = new VillageScene(vi.fn(), vi.fn());
    const text = vi.fn(() => chain({}));
    (scene as unknown as { add: { text: typeof text } }).add = { text };

    (scene as unknown as { showZoneArrivalLabel: () => void })
      .showZoneArrivalLabel();
    (scene as unknown as { showZoneArrivalLabel: () => void })
      .showZoneArrivalLabel();
    (scene as unknown as { currentZoneId: HubZoneId }).currentZoneId =
      "lantern-gate-plaza";
    (scene as unknown as { showZoneArrivalLabel: () => void })
      .showZoneArrivalLabel();

    expect(text).toHaveBeenCalledTimes(2);
  });

  it("scopes hand-drawn reactive overlays to the current hub zone", () => {
    const scene = new VillageScene(vi.fn(), vi.fn());
    const visualState = getVillageVisualState({
      ...createInitialGameState(0),
      discoveries: ["market_alley_ruins", "flooded_server_farm"],
      villageProjects: {
        completedProjectIds: [
          "patch-glowhouse-skylights",
          "rig-lantern-gate-beacon"
        ]
      }
    });
    (scene as unknown as { visualState: typeof visualState }).visualState =
      visualState;

    const hiddenGraphics = chain({});
    (scene as unknown as { currentZoneId: HubZoneId }).currentZoneId =
      "glowhouse-interior";
    (scene as unknown as {
      drawProjectBoardIndicator: (
        graphics: typeof hiddenGraphics,
        time: number
      ) => void;
      drawLanternGateActivity: (
        graphics: typeof hiddenGraphics,
        time: number
      ) => void;
      drawRouteMarkers: (graphics: typeof hiddenGraphics) => void;
    }).drawProjectBoardIndicator(hiddenGraphics, 0);
    (scene as unknown as {
      drawLanternGateActivity: (
        graphics: typeof hiddenGraphics,
        time: number
      ) => void;
    }).drawLanternGateActivity(hiddenGraphics, 0);
    (scene as unknown as {
      drawRouteMarkers: (graphics: typeof hiddenGraphics) => void;
    }).drawRouteMarkers(hiddenGraphics);

    expect(hiddenGraphics.fillCircle).not.toHaveBeenCalled();
    expect(hiddenGraphics.lineBetween).not.toHaveBeenCalled();

    const boardGraphics = chain({});
    (scene as unknown as { currentZoneId: HubZoneId }).currentZoneId =
      "project-board-archive";
    (scene as unknown as {
      drawProjectBoardIndicator: (
        graphics: typeof boardGraphics,
        time: number
      ) => void;
    }).drawProjectBoardIndicator(boardGraphics, 0);
    expect(boardGraphics.fillCircle).toHaveBeenCalled();

    const gateGraphics = chain({});
    (scene as unknown as { currentZoneId: HubZoneId }).currentZoneId =
      "lantern-gate-plaza";
    (scene as unknown as {
      drawLanternGateActivity: (
        graphics: typeof gateGraphics,
        time: number
      ) => void;
      drawRouteMarkers: (graphics: typeof gateGraphics) => void;
    }).drawLanternGateActivity(gateGraphics, 0);
    (scene as unknown as {
      drawRouteMarkers: (graphics: typeof gateGraphics) => void;
    }).drawRouteMarkers(gateGraphics);
    expect(gateGraphics.fillCircle).toHaveBeenCalled();
    expect(gateGraphics.lineBetween).toHaveBeenCalled();
  });

  it("gates the Sister placeholder to post-Watershed Rainline Dock", () => {
    const scene = new VillageScene(vi.fn(), vi.fn());
    (scene as unknown as { currentZoneId: HubZoneId }).currentZoneId =
      "rainline-dock";
    (scene as unknown as {
      visualState: ReturnType<typeof getVillageVisualState>;
    }).visualState = getVillageVisualState(createInitialGameState(0));

    expect(
      (scene as unknown as { getActiveNpcAnchor: () => unknown })
        .getActiveNpcAnchor()
    ).toBeNull();

    (scene as unknown as {
      visualState: ReturnType<typeof getVillageVisualState>;
    }).visualState = getVillageVisualState(createPostWatershedState());

    expect(
      (scene as unknown as {
        getActiveNpcAnchor: () => { npcId: string; priority: number };
      }).getActiveNpcAnchor()
    ).toMatchObject({ npcId: "sister", priority: 10 });
  });

  it("summarizes dock postcard placeholders only after Atlas reveal", () => {
    const scene = new VillageScene(vi.fn(), vi.fn());
    const setVisible = vi.fn();
    const setText = vi.fn();
    (scene as unknown as {
      dockPostcardRack: { setVisible: typeof setVisible };
      dockPostcardRackText: { setText: typeof setText };
      visualState: ReturnType<typeof getVillageVisualState>;
    }).dockPostcardRack = { setVisible };
    (scene as unknown as {
      dockPostcardRackText: { setText: typeof setText };
    }).dockPostcardRackText = { setText };

    (scene as unknown as {
      visualState: ReturnType<typeof getVillageVisualState>;
    }).visualState = getVillageVisualState(createInitialGameState(0));
    (scene as unknown as { updateDockPostcardRackText: () => void })
      .updateDockPostcardRackText();
    expect(setVisible).toHaveBeenLastCalledWith(false);
    expect(setText).toHaveBeenLastCalledWith("");

    (scene as unknown as {
      visualState: ReturnType<typeof getVillageVisualState>;
    }).visualState = getVillageVisualState({
      ...createPostWatershedState(),
      discoveries: [
        "market_alley_ruins",
        "flooded_server_farm",
        "canal_relay_rooftops"
      ],
      prestige: {
        ...createPostWatershedState().prestige,
        lifetimeRouteCompletions: {
          ...createEmptyRouteCompletions(),
          market_alley_ruins: 2,
          flooded_server_farm: 1
        }
      }
    });
    (scene as unknown as { updateDockPostcardRackText: () => void })
      .updateDockPostcardRackText();

    expect(setVisible).toHaveBeenLastCalledWith(true);
    expect(setText.mock.calls.at(-1)?.[0]).toContain("Remembered postcards: 2/6");
    expect(setText.mock.calls.at(-1)?.[0]).toContain("not open in EA");
    expect(setText.mock.calls.at(-1)?.[0]).toContain(
      "Sister recognition: spend a Watershed Seal"
    );

    (scene as unknown as {
      visualState: ReturnType<typeof getVillageVisualState>;
    }).visualState = getVillageVisualState(
      withFirstSeal({
        ...createPostWatershedState(),
        prestige: {
          ...createPostWatershedState().prestige,
          lifetimeRouteCompletions: {
            ...createEmptyRouteCompletions(),
            market_alley_ruins: 1
          }
        }
      })
    );
    (scene as unknown as { updateDockPostcardRackText: () => void })
      .updateDockPostcardRackText();

    expect(setText.mock.calls.at(-1)?.[0]).toContain(
      "Sister recognition: 3 pending"
    );
  });

  it("clears tracked zone objects and zone-only refs during repeated zone switches", () => {
    const scene = new VillageScene(vi.fn(), vi.fn(), { reducedMotion: true });
    const destroyed: string[] = [];

    for (let cycle = 0; cycle < 4; cycle += 1) {
      for (const zoneId of HUB_ZONE_IDS) {
        (scene as unknown as { currentZoneId: HubZoneId }).currentZoneId =
          zoneId;
        const first = createDestroyableZoneObject(`${cycle}:${zoneId}:first`, destroyed);
        const second = createDestroyableZoneObject(`${cycle}:${zoneId}:second`, destroyed);
        (scene as unknown as {
          trackZoneObject: <T>(object: T) => T;
        }).trackZoneObject(first);
        (scene as unknown as {
          trackZoneObject: <T>(object: T) => T;
        }).trackZoneObject(second);

        if (zoneId === "rainline-dock") {
          (scene as unknown as {
            atlasContainer: unknown;
            atlasZone: unknown;
            atlasTooltip: unknown;
            dockPostcardRack: unknown;
            dockPostcardRackText: unknown;
          }).atlasContainer = {};
          (scene as unknown as { atlasZone: unknown }).atlasZone = {};
          (scene as unknown as { atlasTooltip: unknown }).atlasTooltip = {};
          (scene as unknown as { dockPostcardRack: unknown })
            .dockPostcardRack = {};
          (scene as unknown as { dockPostcardRackText: unknown })
            .dockPostcardRackText = {};
        }

        expect(scene.getSceneDiagnosticsForTest()).toMatchObject({
          currentZoneId: zoneId,
          trackedZoneObjectCount: 2
        });

        (scene as unknown as { teardownActiveZone: () => void })
          .teardownActiveZone();

        expect(scene.getSceneDiagnosticsForTest()).toMatchObject({
          currentZoneId: zoneId,
          trackedZoneObjectCount: 0,
          mountedZoneRefs: []
        });
      }
    }

    expect(destroyed).toHaveLength(HUB_ZONE_IDS.length * 4 * 2);
  });

  it("keeps Miri and Sister NPC talk paths derived and side-effect scoped", () => {
    const onTalkToNpc = vi.fn();
    const setText = vi.fn();
    const flash = vi.fn();
    const scene = new VillageScene(vi.fn(), onTalkToNpc);
    (scene as unknown as { npcBubble: { setText: typeof setText } })
      .npcBubble = { setText };
    (scene as unknown as { cameras: { main: { flash: typeof flash } } })
      .cameras = { main: { flash } };
    (scene as unknown as { visualState: ReturnType<typeof getVillageVisualState> })
      .visualState = getVillageVisualState(createInitialGameState(0));
    (scene as unknown as { currentZoneId: HubZoneId }).currentZoneId =
      "commons-plaza";
    (scene as unknown as {
      npcInteractionAnchor: {
        x: number;
        y: number;
        label: string;
        npcId: "miri" | "sister";
      };
    }).npcInteractionAnchor = { x: 0, y: 0, label: "Miri", npcId: "miri" };

    (scene as unknown as { talkToNpc: () => void }).talkToNpc();

    expect(onTalkToNpc).toHaveBeenCalledTimes(1);
    expect(setText.mock.calls.at(-1)?.[0]).toContain("Miri:");

    onTalkToNpc.mockClear();
    (scene as unknown as { visualState: ReturnType<typeof getVillageVisualState> })
      .visualState = getVillageVisualState(createPostWatershedState());
    (scene as unknown as { currentZoneId: HubZoneId }).currentZoneId =
      "rainline-dock";
    (scene as unknown as {
      npcInteractionAnchor: {
        x: number;
        y: number;
        label: string;
        npcId: "miri" | "sister";
      };
    }).npcInteractionAnchor = {
      x: 0,
      y: 0,
      label: "Sister",
      npcId: "sister"
    };

    (scene as unknown as { talkToNpc: () => void }).talkToNpc();

    expect(onTalkToNpc).not.toHaveBeenCalled();
    expect(setText.mock.calls.at(-1)?.[0]).toContain("Sister:");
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
    expect(
      getPanelTriggerForBuilding(
        HUB_BUILDING_TARGET_ZONE_IDS.greenhouse,
        "greenhouse"
      )
    ).toMatchObject({ opensPanelFor: "greenhouse" });
    expect(
      getPanelTriggerForBuilding(HUB_BUILDING_TARGET_ZONE_IDS.workshop, "workshop")
    ).toMatchObject({ opensPanelFor: "workshop" });
    expect(
      getPanelTriggerForBuilding(
        HUB_BUILDING_TARGET_ZONE_IDS.project_board,
        "project_board"
      )
    ).toMatchObject({ opensPanelFor: "project_board" });
    expect(
      getPanelTriggerForBuilding(
        HUB_BUILDING_TARGET_ZONE_IDS.expedition_gate,
        "expedition_gate"
      )
    ).toMatchObject({ opensPanelFor: "expedition_gate" });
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

function createMockPlayer(x: number, y: number) {
  const player = {
    x,
    y,
    setVelocity: vi.fn(() => player),
    setPosition: vi.fn((nextX: number, nextY: number) => {
      player.x = nextX;
      player.y = nextY;
      return player;
    }),
    setFlipX: vi.fn(() => player)
  };
  return player;
}

function createPostWatershedState(): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    prestige: {
      ...state.prestige,
      watershed: {
        ...state.prestige.watershed,
        generation: 1,
        lifetimeMarks: 1
      }
    }
  };
}

function withFirstSeal(state: GameState): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      watershed: {
        ...state.prestige.watershed,
        sealLevels: {
          ...state.prestige.watershed.sealLevels,
          rows_under_glass: 1
        }
      }
    }
  };
}

function createDestroyableZoneObject(label: string, destroyed: string[]) {
  return {
    destroy: vi.fn(() => {
      destroyed.push(label);
    })
  };
}

function setMovementKeys(
  scene: VillageScene,
  pressed: Partial<Record<"left" | "right" | "up" | "down", boolean>>
) {
  (scene as unknown as {
    cursors: Record<"left" | "right" | "up" | "down", { isDown: boolean }>;
    keys: Record<"A" | "D" | "W" | "S", { isDown: boolean }>;
  }).cursors = {
    left: { isDown: Boolean(pressed.left) },
    right: { isDown: Boolean(pressed.right) },
    up: { isDown: Boolean(pressed.up) },
    down: { isDown: Boolean(pressed.down) }
  };
  (scene as unknown as {
    keys: Record<"A" | "D" | "W" | "S", { isDown: boolean }>;
  }).keys = {
    A: { isDown: Boolean(pressed.left) },
    D: { isDown: Boolean(pressed.right) },
    W: { isDown: Boolean(pressed.up) },
    S: { isDown: Boolean(pressed.down) }
  };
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

function mockSceneAdd(
  containers: Array<{
    add: ReturnType<typeof vi.fn>;
    destroy: ReturnType<typeof vi.fn>;
    setDepth: ReturnType<typeof vi.fn>;
    setName: ReturnType<typeof vi.fn>;
  }>
) {
  return {
    container: vi.fn(() => {
      const container = chain({ add: vi.fn(), destroy: vi.fn() });
      containers.push(container as (typeof containers)[number]);
      return container;
    }),
    graphics: vi.fn(() => chain({ destroy: vi.fn() })),
    text: vi.fn(() => chain({ destroy: vi.fn() }))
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
    "fillEllipse",
    "fillRoundedRect",
    "lineStyle",
    "lineBetween",
    "strokeCircle",
    "strokeEllipse",
    "strokeRoundedRect",
    "fillRect",
    "fillCircle",
    "fillTriangle",
    "add",
    "destroy"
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
