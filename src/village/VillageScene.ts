import Phaser from "phaser";
import { BUILDINGS, ROUTE_ORDER } from "../sim/balance";
import { createInitialGameState } from "../sim/state";
import type { BuildingId, RouteId } from "../sim/types";
import {
  getVillageVisualState
} from "./visualState";
import type { VillageVisualState } from "./visualTypes";
import {
  createVillageVisualReactionController,
  getVillageReducedMotionPreference,
  type VillageVisualReactionController
} from "../phaser/village/VillageVisualReactionController";
import {
  MIRI_NPC_ANCHOR,
  PLAYER_SPAWN,
  VILLAGE_SCENE_HEIGHT,
  VILLAGE_SCENE_WIDTH,
  type VillageSceneMode
} from "./sceneDimensions";

export const BUILDING_SPRITES = {
  greenhouse: [
    {
      key: "building-glowhouse-t1",
      url: new URL(
        "../../visuals/generated/buildings/sprites/glowhouse_t1.png",
        import.meta.url
      ).href
    },
    {
      key: "building-glowhouse-t2",
      url: new URL(
        "../../visuals/generated/buildings/sprites/glowhouse_t2.png",
        import.meta.url
      ).href
    },
    {
      key: "building-glowhouse-t3",
      url: new URL(
        "../../visuals/generated/buildings/sprites/glowhouse_t3.png",
        import.meta.url
      ).href
    }
  ],
  workshop: [
    {
      key: "building-solder-nook-t1",
      url: new URL(
        "../../visuals/generated/buildings/sprites/solder_nook_t1.png",
        import.meta.url
      ).href
    },
    {
      key: "building-solder-nook-t2",
      url: new URL(
        "../../visuals/generated/buildings/sprites/solder_nook_t2.png",
        import.meta.url
      ).href
    },
    {
      key: "building-solder-nook-t3",
      url: new URL(
        "../../visuals/generated/buildings/sprites/solder_nook_t3.png",
        import.meta.url
      ).href
    }
  ],
  expedition_gate: [
    {
      key: "building-lantern-gate-t1",
      url: new URL(
        "../../visuals/generated/buildings/sprites/lantern_gate_t1.png",
        import.meta.url
      ).href
    },
    {
      key: "building-lantern-gate-t2",
      url: new URL(
        "../../visuals/generated/buildings/sprites/lantern_gate_t2.png",
        import.meta.url
      ).href
    },
    {
      key: "building-lantern-gate-t3",
      url: new URL(
        "../../visuals/generated/buildings/sprites/lantern_gate_t3.png",
        import.meta.url
      ).href
    }
  ],
  project_board: [
    {
      key: "building-project-board-t1",
      url: new URL(
        "../../visuals/generated/buildings/sprites/project_board_t1.png",
        import.meta.url
      ).href
    },
    {
      key: "building-project-board-t2",
      url: new URL(
        "../../visuals/generated/buildings/sprites/project_board_t2.png",
        import.meta.url
      ).href
    },
    {
      key: "building-project-board-t3",
      url: new URL(
        "../../visuals/generated/buildings/sprites/project_board_t3.png",
        import.meta.url
      ).href
    }
  ]
} as const satisfies Record<BuildingId, Array<{ key: string; url: string }>>;

interface BuildingSprite {
  id: BuildingId;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
  glow: number;
  image: Phaser.GameObjects.Image | null;
  label: Phaser.GameObjects.Text;
  zone: Phaser.GameObjects.Zone;
  graphics: Phaser.GameObjects.Graphics;
}

interface BuildingRenderDefinition {
  id: BuildingId;
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
  glow: number;
}

export const BUILDING_RENDER_DEFS: Record<BuildingId, BuildingRenderDefinition> = {
  greenhouse: {
    id: "greenhouse",
    x: 123,
    y: 107,
    width: 86,
    height: 58,
    color: 0x2fd68f,
    glow: 0x84f7d5
  },
  workshop: {
    id: "workshop",
    x: 357,
    y: 107,
    width: 86,
    height: 58,
    color: 0xff8c8c,
    glow: 0xffca7a
  },
  project_board: {
    id: "project_board",
    x: 240,
    y: 112,
    width: 75,
    height: 39,
    color: 0xffca7a,
    glow: 0x84f7d5
  },
  expedition_gate: {
    id: "expedition_gate",
    x: 240,
    y: 204,
    width: 102,
    height: 47,
    color: 0x79d9ff,
    glow: 0x9aa2ff
  }
};

interface DecorProp {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
  accent: number;
  blocker?: boolean;
}

const DEFAULT_VISUAL_STATE: VillageVisualState = getVillageVisualState(
  createInitialGameState(0)
);

export class VillageScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Sprite;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: Record<string, Phaser.Input.Keyboard.Key>;
  private buildings: BuildingSprite[] = [];
  private prompt!: Phaser.GameObjects.Text;
  private npcBubble!: Phaser.GameObjects.Text;
  private walkingMomentLabel!: Phaser.GameObjects.Text;
  private runMarker!: Phaser.GameObjects.Text;
  private firstPrestigeMarkerLabel!: Phaser.GameObjects.Text;
  private rain!: Phaser.GameObjects.Group;
  private reactiveVisuals!: Phaser.GameObjects.Graphics;
  private reactionController: VillageVisualReactionController | null = null;
  private blockers!: Phaser.Physics.Arcade.StaticGroup;
  private visualState = DEFAULT_VISUAL_STATE;
  private nearestBuilding: BuildingSprite | null = null;
  private nearNpc = false;
  private glowhouseSmokeTier = 0;
  private readonly mode: VillageSceneMode;

  constructor(
    private readonly onVisitBuilding: (buildingId: BuildingId) => void,
    private readonly onTalkToNpc: () => void,
    options: { mode?: VillageSceneMode } = {}
  ) {
    super("VillageScene");
    this.mode = options.mode ?? "strip";
  }

  preload() {
    for (const sprites of Object.values(BUILDING_SPRITES)) {
      for (const sprite of sprites) {
        this.load.image(sprite.key, sprite.url);
      }
    }
  }

  create() {
    this.cameras.main.setBackgroundColor("#070b12");
    this.physics.world.setBounds(0, 0, VILLAGE_SCENE_WIDTH, VILLAGE_SCENE_HEIGHT);
    this.blockers = this.physics.add.staticGroup();

    this.drawVillage();
    this.createBuildings();
    this.createProps();
    this.reactiveVisuals = this.add.graphics().setDepth(6);
    this.reactionController = createVillageVisualReactionController(this, {
      layerRootName: "village-visual-reactions",
      reducedMotion: getVillageReducedMotionPreference()
    });
    this.createNpc();
    if (this.mode === "expanded") {
      this.createPlayer();
    }
    this.createRain();
    if (this.player) {
      this.physics.add.collider(this.player, this.blockers);
    }

    if (this.mode === "expanded") {
      this.cursors = this.input.keyboard!.createCursorKeys();
      this.keys = this.input.keyboard!.addKeys("W,A,S,D,E,T") as Record<
        string,
        Phaser.Input.Keyboard.Key
      >;

      this.prompt = this.add
        .text(390, 251, "WASD/arrows - visit buildings for quick access.", {
          fontFamily: "monospace",
          fontSize: "14px",
          color: "#ecfff8",
          backgroundColor: "rgba(7, 11, 18, 0.72)",
          padding: { x: 10, y: 6 },
          align: "center",
          wordWrap: { width: 320 }
        })
        .setOrigin(0.5)
        .setDepth(20);
    }
  }

  update(time: number, delta: number) {
    if (this.mode === "expanded") {
      this.updatePlayer();
      this.updateInteractionPrompt();
    }
    this.updateReactiveVisuals(time);
    this.updateRain(delta);

    if (this.keys && Phaser.Input.Keyboard.JustDown(this.keys.T)) {
      this.cycleGlowhouseSmokeTier();
    }

    if (
      this.nearNpc &&
      this.keys &&
      Phaser.Input.Keyboard.JustDown(this.keys.E)
    ) {
      this.talkToNpc();
      return;
    }

    if (
      this.nearestBuilding &&
      this.keys &&
      Phaser.Input.Keyboard.JustDown(this.keys.E)
    ) {
      this.visitBuilding(this.nearestBuilding);
    }
  }

  setVisualState(state: VillageVisualState) {
    this.visualState = state;
    this.reactionController?.applyVisualState(state);
    if (this.buildings.length > 0) {
      this.redrawBuildings();
    }
    this.npcBubble?.setText(getVisualMiriLine(state));
    this.runMarker?.setText(state.hash.replace("village:", "V "));
    this.firstPrestigeMarkerLabel?.setAlpha(
      state.prestige.majorExpeditionCompleteThisWatershed ||
        state.prestige.firstWatershedComplete
        ? 0.86
        : 0
    );
    this.walkingMomentLabel?.setText(getWalkingMomentFromVisual(state));
    if (this.reactiveVisuals && this.time) {
      this.updateReactiveVisuals(this.time.now);
    }
  }

  private drawVillage() {
    const graphics = this.add.graphics();

    graphics.fillStyle(0x070b12, 1).fillRect(0, 0, VILLAGE_SCENE_WIDTH, VILLAGE_SCENE_HEIGHT);
    graphics.fillStyle(0x0f1724, 1).fillRect(0, 159, VILLAGE_SCENE_WIDTH, 111);
    graphics.fillStyle(0x132033, 1).fillRect(0, 126, VILLAGE_SCENE_WIDTH, 41);
    graphics.fillStyle(0x101827, 1).fillRect(195, 0, 90, VILLAGE_SCENE_HEIGHT);

    for (let x = 0; x < VILLAGE_SCENE_WIDTH; x += 24) {
      graphics.lineStyle(1, 0x1f3247, 0.45);
      graphics.lineBetween(x, 0, x, VILLAGE_SCENE_HEIGHT);
    }
    for (let y = 0; y < VILLAGE_SCENE_HEIGHT; y += 24) {
      graphics.lineStyle(1, 0x1f3247, 0.45);
      graphics.lineBetween(0, y, VILLAGE_SCENE_WIDTH, y);
    }

    graphics.fillStyle(0x182b35, 1).fillRoundedRect(93, 180, 294, 21, 7);
    graphics.fillStyle(0x1b3a45, 1).fillRoundedRect(212, 74, 56, 147, 9);
    graphics.fillStyle(0x1f3247, 1).fillRoundedRect(125, 103, 230, 36, 9);
    graphics.fillStyle(0x070b12, 0.38).fillEllipse(240, 156, 130, 41);
    graphics.fillStyle(0x79d9ff, 0.1).fillEllipse(157, 199, 60, 9);
    graphics.fillStyle(0xffca7a, 0.12).fillEllipse(332, 198, 47, 7);
    graphics.fillStyle(0x84f7d5, 0.08).fillEllipse(246, 125, 94, 12);

    for (let x = 107; x < 375; x += 27) {
      graphics.fillStyle(0x84f7d5, 0.22).fillRect(x, 189, 9, 2);
    }
    for (let y = 86; y < 210; y += 21) {
      graphics.fillStyle(0xffca7a, 0.18).fillRect(239, y, 2, 8);
    }
    for (let x = 141; x <= 339; x += 22) {
      const color = x % 88 === 0 ? 0xffca7a : 0x84f7d5;
      graphics.fillStyle(color, 0.55).fillCircle(x, 143, 2);
      graphics.lineStyle(1, 0x84f7d5, 0.16);
      graphics.lineBetween(x - 11, 141, x, 143);
      graphics.lineBetween(x, 143, x + 11, 141);
    }

    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(28, 53, 80, 49, 5);
    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(376, 50, 79, 55, 5);
    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(32, 209, 87, 36, 5);
    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(362, 207, 86, 37, 5);
    for (const window of [
      { x: 41, y: 64, color: 0xffca7a },
      { x: 64, y: 64, color: 0x84f7d5 },
      { x: 387, y: 62, color: 0x79d9ff },
      { x: 413, y: 62, color: 0xff8c8c },
      { x: 48, y: 220, color: 0xffca7a },
      { x: 376, y: 218, color: 0x84f7d5 },
      { x: 404, y: 218, color: 0x79d9ff }
    ]) {
      graphics.fillStyle(window.color, 0.52).fillRoundedRect(window.x, window.y, 12, 5, 2);
      graphics.fillStyle(window.color, 0.12).fillRoundedRect(window.x - 3, window.y - 2, 17, 9, 3);
    }

    this.add.text(227, 157, "rainline", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#79d9ff"
    }).setAlpha(0.58);

    this.runMarker = this.add
      .text(391, 146, "V1", {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#79d9ff"
      })
      .setAlpha(0.7);

    this.firstPrestigeMarkerLabel = this.add
      .text(196, 176, "RETURN MARKER", {
        fontFamily: "monospace",
        fontSize: "10px",
        color: "#ffca7a"
      })
      .setOrigin(0.5)
      .setDepth(7)
      .setAlpha(0);

    this.walkingMomentLabel = this.add
      .text(345, 66, getWalkingMomentFromVisual(this.visualState), {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#ecfff8",
        align: "right",
        backgroundColor: "rgba(7, 11, 18, 0.62)",
        padding: { x: 9, y: 5 },
        wordWrap: { width: 180 }
      })
      .setOrigin(1, 0.5)
      .setDepth(8)
      .setAlpha(0.88);
  }

  private createBuildings() {
    const definitions = ([
      "greenhouse",
      "workshop",
      "project_board",
      "expedition_gate"
    ] as const).map((buildingId) => ({
      ...BUILDING_RENDER_DEFS[buildingId],
      name: getVillageBuildingLabel(buildingId)
    }));

    for (const def of definitions) {
      const graphics = this.add.graphics().setDepth(2);
      const image = this.add
        .image(def.x, def.y, this.getBuildingTextureKey(def.id))
        .setDisplaySize(def.width, def.width)
        .setDepth(3)
        .setAlpha(0.96);
      const zone = this.add
        .zone(def.x, def.y, def.width + 36, def.height + 36)
        .setInteractive({ useHandCursor: true });
      zone.on("pointerdown", () => this.visitBuilding(sprite));
      this.addBlocker(def.x, def.y, def.width - 12, def.height - 12);

      const label = this.add
        .text(def.x, def.y + def.height / 2 + 18, def.name, {
          fontFamily: "monospace",
          fontSize: "13px",
          color: "#ecfff8",
          align: "center",
          wordWrap: { width: 220 }
        })
        .setOrigin(0.5)
        .setDepth(4);

      const sprite: BuildingSprite = {
        ...def,
        graphics,
        image,
        label,
        zone
      };
      this.buildings.push(sprite);
    }

    this.redrawBuildings();
  }

  private redrawBuildings() {
    for (const building of this.buildings) {
      const tier = this.getTier(building.id);
      const alpha = 1;
      const projectGlowBoost = this.getProjectGlowBoost(building.id);
      building.image?.setTexture(this.getBuildingTextureKey(building.id));
      building.image?.setAlpha(alpha);
      building.graphics.clear();
      building.graphics.fillStyle(
        building.glow,
        (0.1 + tier * 0.035 + projectGlowBoost) * alpha
      );
      building.graphics.fillEllipse(
        building.x,
        building.y + building.width / 2 - 11,
        building.width * 0.84,
        14
      );

      building.label.setAlpha(1);
    }
  }

  private updateReactiveVisuals(time: number) {
    if (!this.reactiveVisuals) return;

    this.reactiveVisuals.clear();
    this.drawRouteMemoryDetail(this.reactiveVisuals);
    this.drawFirstPrestigeMarker(this.reactiveVisuals, time);
    this.drawRouteMarkers(this.reactiveVisuals);
    this.drawProjectBoardIndicator(this.reactiveVisuals, time);
    this.drawLanternGateActivity(this.reactiveVisuals, time);
  }

  private drawLanternGateActivity(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    const hasBeacon = this.visualState.projects.beacon.completed;
    const pulse = 0.5 + Math.sin(time / 170) * 0.5;

    if (hasBeacon) {
      const beaconAlpha = 0.3;
      graphics.lineStyle(2, 0xffca7a, 0.78);
      graphics.lineBetween(240, 178, 240, 163);
      graphics.fillStyle(0xffca7a, 0.9);
      graphics.fillCircle(240, 163, 3);
      graphics.lineStyle(1, 0xffca7a, beaconAlpha + pulse * 0.18);
      graphics.strokeCircle(240, 163, 9);
      graphics.fillStyle(0xffca7a, 0.08 + pulse * 0.06);
      graphics.fillCircle(240, 163, 12);
    }
  }

  private drawProjectBoardIndicator(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    if (this.visualState.completedProjectCount <= 0) return;

    const pulse = 0.5 + Math.sin(time / 220) * 0.5;
    graphics.fillStyle(0xffca7a, 0.08 + pulse * 0.08);
    graphics.fillCircle(268, 98, 9);
    graphics.fillStyle(0xffca7a, 0.7 + pulse * 0.18);
    graphics.fillCircle(268, 98, 2);
  }

  private drawRouteMarkers(graphics: Phaser.GameObjects.Graphics) {
    const completedRoutes = this.getCompletedRouteIds();
    const colors = [0x84f7d5, 0x79d9ff, 0xffca7a, 0xff8c8c, 0x9aa2ff];

    for (const [index] of completedRoutes.entries()) {
      const x = 202 + index * 19;
      const y = 228;
      const color = colors[index % colors.length];
      graphics.lineStyle(1, color, 0.48);
      graphics.lineBetween(x, y + 2, x, y + 9);
      graphics.fillStyle(color, 0.16);
      graphics.fillCircle(x, y, 6);
      graphics.fillStyle(color, 0.84);
      graphics.fillCircle(x, y, 2);
    }
  }

  private drawFirstPrestigeMarker(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    if (
      !this.visualState.prestige.majorExpeditionCompleteThisWatershed &&
      !this.visualState.prestige.firstWatershedComplete
    ) return;

    const pulse = 0.5 + Math.sin(time / 260) * 0.5;
    graphics.fillStyle(0xffca7a, 0.08 + pulse * 0.05);
    graphics.fillRoundedRect(178, 166, 36, 23, 4);
    graphics.lineStyle(2, 0xffca7a, 0.55 + pulse * 0.18);
    graphics.strokeRoundedRect(178, 166, 36, 23, 4);
    graphics.lineStyle(2, 0x84f7d5, 0.56);
    graphics.lineBetween(186, 183, 206, 183);
    graphics.fillStyle(0x84f7d5, 0.82);
    graphics.fillCircle(196, 183, 3);
    graphics.fillStyle(0xffca7a, 0.7);
    graphics.fillRect(194, 170, 4, 9);
  }

  private drawRouteMemoryDetail(graphics: Phaser.GameObjects.Graphics) {
    if (
      this.visualState.purchasedPrimerCount <= 0 &&
      this.visualState.purchasedSealCount <= 0
    ) {
      return;
    }

    graphics.lineStyle(2, 0x79d9ff, 0.42);
    graphics.lineBetween(196, 152, 285, 152);
    graphics.lineStyle(1, 0x9aa2ff, 0.36);
    for (let i = 0; i < 6; i += 1) {
      const x = 207 + i * 12;
      graphics.lineBetween(x, 149, x + 4, 156);
    }
    graphics.fillStyle(0x07111e, 0.82);
    graphics.fillRoundedRect(287, 147, 11, 10, 2);
    graphics.lineStyle(1, 0x79d9ff, 0.72);
    graphics.strokeRoundedRect(287, 147, 11, 10, 2);
    graphics.fillStyle(0x84f7d5, 0.68);
    graphics.fillRect(290, 150, 6, 2);
    graphics.fillRect(290, 153, 4, 2);
  }

  private getCompletedRouteIds(): RouteId[] {
    return ROUTE_ORDER.filter((_routeId, index) => {
      const key = `route0${index + 1}` as keyof VillageVisualState["routes"];
      return this.visualState.routes[key].unlocked;
    });
  }

  private getProjectGlowBoost(buildingId: BuildingId): number {
    if (
      buildingId === "greenhouse" &&
      this.visualState.projects.skylights.completed
    ) {
      return 0.08;
    }
    if (
      buildingId === "expedition_gate" &&
      this.visualState.projects.beacon.completed
    ) {
      return 0.05;
    }
    if (
      buildingId === "project_board" &&
      this.visualState.projects.mapSwitchyard.completed
    ) {
      return 0.04;
    }
    return 0;
  }

  private createProps() {
    const props: DecorProp[] = [
      {
        name: "vending",
        x: 172,
        y: 159,
        width: 17,
        height: 29,
        color: 0x16314a,
        accent: 0xff8c8c,
        blocker: true
      },
      {
        name: "sign",
        x: 240,
        y: 82,
        width: 42,
        height: 12,
        color: 0x101827,
        accent: 0x84f7d5
      },
      {
        name: "barrel",
        x: 306,
        y: 163,
        width: 15,
        height: 17,
        color: 0x1f3247,
        accent: 0x79d9ff,
        blocker: true
      },
      {
        name: "dock",
        x: 310,
        y: 208,
        width: 40,
        height: 14,
        color: 0x1b2233,
        accent: 0xffca7a,
        blocker: true
      },
      {
        name: "planter",
        x: 187,
        y: 119,
        width: 24,
        height: 10,
        color: 0x132033,
        accent: 0x2fd68f,
        blocker: true
      },
      {
        name: "bench",
        x: 151,
        y: 186,
        width: 29,
        height: 9,
        color: 0x251a24,
        accent: 0xffca7a
      },
      {
        name: "lantern",
        x: 353,
        y: 177,
        width: 10,
        height: 25,
        color: 0x102235,
        accent: 0x84f7d5
      },
      {
        name: "steam",
        x: 125,
        y: 153,
        width: 14,
        height: 8,
        color: 0x101827,
        accent: 0x79d9ff
      }
    ];

    for (const prop of props) {
      this.drawProp(prop);
      if (prop.blocker) {
        this.addBlocker(prop.x, prop.y, prop.width, prop.height);
      }
    }
  }

  private drawProp(prop: DecorProp) {
    const graphics = this.add.graphics().setDepth(3);
    graphics.fillStyle(prop.accent, 0.08);
    graphics.fillRoundedRect(
      prop.x - prop.width / 2 - 6,
      prop.y - prop.height / 2 - 6,
      prop.width + 12,
      prop.height + 12,
      8
    );
    graphics.fillStyle(prop.color, 0.96);
    graphics.fillRoundedRect(
      prop.x - prop.width / 2,
      prop.y - prop.height / 2,
      prop.width,
      prop.height,
      5
    );
    graphics.lineStyle(2, prop.accent, 0.68);
    graphics.strokeRoundedRect(
      prop.x - prop.width / 2,
      prop.y - prop.height / 2,
      prop.width,
      prop.height,
      5
    );

    switch (prop.name) {
      case "vending":
        graphics.fillStyle(0x84f7d5, 0.72).fillRect(prop.x - 10, prop.y - 18, 20, 12);
        graphics.fillStyle(0xffca7a, 0.82).fillRect(prop.x - 10, prop.y + 4, 7, 7);
        graphics.fillRect(prop.x + 3, prop.y + 4, 7, 7);
        this.add
          .text(prop.x, prop.y + 11, "SODA?", {
            fontFamily: "monospace",
            fontSize: "9px",
            color: "#ffca7a"
          })
          .setOrigin(0.5)
          .setDepth(4);
        break;
      case "sign":
        this.add
          .text(prop.x, prop.y, "OPENISH", {
            fontFamily: "monospace",
            fontSize: "12px",
            color: "#84f7d5"
          })
          .setOrigin(0.5)
          .setDepth(4);
        break;
      case "barrel":
        graphics.lineStyle(2, 0x79d9ff, 0.5);
        graphics.lineBetween(prop.x - 6, prop.y - 3, prop.x + 6, prop.y - 3);
        graphics.lineBetween(prop.x - 6, prop.y + 4, prop.x + 6, prop.y + 4);
        break;
      case "dock":
        graphics.fillStyle(0x79d9ff, 0.64).fillRect(prop.x - 13, prop.y - 3, 9, 5);
        graphics.fillStyle(0xffca7a, 0.72).fillRect(prop.x + 5, prop.y - 3, 14, 6);
        this.add
          .text(prop.x, prop.y + 12, "DRONE DOCK", {
            fontFamily: "monospace",
            fontSize: "9px",
            color: "#ecfff8"
          })
          .setOrigin(0.5)
          .setDepth(4)
          .setAlpha(0.68);
        break;
      case "planter":
        graphics.fillStyle(0x2fd68f, 0.6);
        graphics.fillTriangle(prop.x - 7, prop.y - 3, prop.x - 2, prop.y - 10, prop.x + 1, prop.y - 3);
        graphics.fillTriangle(prop.x + 4, prop.y - 3, prop.x + 9, prop.y - 9, prop.x + 10, prop.y - 3);
        break;
      case "bench":
        graphics.fillStyle(0xffca7a, 0.58).fillRect(prop.x - 11, prop.y - 2, 22, 2);
        graphics.fillStyle(0x9aa2ff, 0.42).fillRect(prop.x - 9, prop.y + 3, 18, 2);
        graphics.fillStyle(0x84f7d5, 0.18).fillEllipse(prop.x, prop.y + 7, 32, 4);
        break;
      case "lantern":
        graphics.lineStyle(2, 0x84f7d5, 0.46);
        graphics.lineBetween(prop.x, prop.y - 12, prop.x, prop.y + 10);
        graphics.fillStyle(0xffca7a, 0.82).fillCircle(prop.x, prop.y - 2, 4);
        graphics.fillStyle(0xffca7a, 0.12).fillCircle(prop.x, prop.y - 2, 11);
        break;
      case "steam":
        graphics.lineStyle(2, 0x79d9ff, 0.28);
        graphics.lineBetween(prop.x - 4, prop.y - 3, prop.x - 7, prop.y - 12);
        graphics.lineBetween(prop.x, prop.y - 3, prop.x + 2, prop.y - 14);
        graphics.lineBetween(prop.x + 5, prop.y - 3, prop.x + 8, prop.y - 11);
        break;
    }
  }

  private createNpc() {
    const npc = this.add.graphics().setDepth(5);
    npc.fillStyle(0x9aa2ff, 0.22).fillCircle(283, 177, 9);
    npc.fillStyle(0xffca7a, 1).fillRect(279, 173, 8, 11);
    npc.fillStyle(0x10131f, 1).fillRect(281, 176, 2, 2);
    npc.fillRect(285, 176, 2, 2);
    npc.fillStyle(0x84f7d5, 0.8).fillRect(279, 171, 9, 2);
    if (this.mode === "expanded") {
      this.add
        .zone(MIRI_NPC_ANCHOR.x, MIRI_NPC_ANCHOR.y, 32, 36)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", () => this.talkToNpc());
    }

    this.add
      .text(283, 190, "Miri", {
        fontFamily: "monospace",
        fontSize: "11px",
        color: "#ffca7a"
      })
      .setOrigin(0.5)
      .setDepth(7);

    this.npcBubble = this.add
      .text(295, 167, getVisualMiriLine(this.visualState), {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#ecfff8",
        backgroundColor: "rgba(7, 11, 18, 0.72)",
        padding: { x: 8, y: 5 },
        wordWrap: { width: 140 }
      })
      .setDepth(7);
  }

  private createPlayer() {
    if (this.textures.exists("player-avatar")) {
      this.textures.remove("player-avatar");
    }

    const texture = this.textures.createCanvas("player-avatar", 32, 40);
    const ctx = texture!.getContext();

    ctx.shadowColor = "#84f7d5";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "rgba(132, 247, 213, 0.28)";
    ctx.fillRect(4, 4, 24, 32);
    ctx.shadowBlur = 0;

    ctx.strokeStyle = "#ffca7a";
    ctx.lineWidth = 2;
    ctx.strokeRect(3, 3, 26, 34);
    ctx.fillStyle = "#07111e";
    ctx.fillRect(9, 3, 14, 12);
    ctx.fillRect(7, 15, 18, 21);
    ctx.fillStyle = "#84f7d5";
    ctx.fillRect(11, 5, 10, 8);
    ctx.fillStyle = "#20263a";
    ctx.fillRect(9, 15, 14, 18);
    ctx.fillStyle = "#ffca7a";
    ctx.fillRect(12, 20, 3, 4);
    ctx.fillRect(18, 20, 3, 4);
    ctx.fillStyle = "#ecfff8";
    ctx.fillRect(13, 7, 2, 2);
    ctx.fillRect(18, 7, 2, 2);
    ctx.strokeStyle = "#84f7d5";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 14, 16, 20);
    ctx.fillStyle = "#ffca7a";
    ctx.beginPath();
    ctx.moveTo(16, 39);
    ctx.lineTo(10, 34);
    ctx.lineTo(22, 34);
    ctx.closePath();
    ctx.fill();
    texture!.refresh();

    this.player = this.physics.add.sprite(PLAYER_SPAWN.x, PLAYER_SPAWN.y, "player-avatar");
    this.player.setSize(18, 24).setOffset(7, 10);
    this.player.setDepth(10);
    this.player.setCollideWorldBounds(true);
  }

  private createRain() {
    this.rain = this.add.group();
    for (let i = 0; i < 60; i += 1) {
      const line = this.add
        .rectangle(
          Phaser.Math.Between(0, VILLAGE_SCENE_WIDTH),
          Phaser.Math.Between(0, VILLAGE_SCENE_HEIGHT),
          1,
          Phaser.Math.Between(8, 18),
          0x79d9ff,
          0.25
        )
        .setDepth(12);
      this.rain.add(line);
    }
  }

  private updatePlayer() {
    if (!this.player || !this.cursors || !this.keys) return;
    const speed = 156;
    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.keys.A.isDown) vx -= speed;
    if (this.cursors.right.isDown || this.keys.D.isDown) vx += speed;
    if (this.cursors.up.isDown || this.keys.W.isDown) vy -= speed;
    if (this.cursors.down.isDown || this.keys.S.isDown) vy += speed;

    if (vx !== 0 && vy !== 0) {
      vx *= 0.707;
      vy *= 0.707;
    }

    this.player.setVelocity(vx, vy);
  }

  private updateInteractionPrompt() {
    if (!this.player || !this.prompt) return;
    let nearest: BuildingSprite | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const building of this.buildings) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        building.x,
        building.y
      );
      if (distance < nearestDistance) {
        nearest = building;
        nearestDistance = distance;
      }
    }

    const npcDistance = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      MIRI_NPC_ANCHOR.x,
      MIRI_NPC_ANCHOR.y
    );
    this.nearNpc = npcDistance < 38 && npcDistance <= nearestDistance;
    this.nearestBuilding = nearestDistance < 64 ? nearest : null;
    if (this.nearNpc) {
      this.nearestBuilding = null;
      this.prompt.setText("E: Talk to Miri");
    } else if (this.nearestBuilding) {
      this.prompt.setText(`E / click: ${this.nearestBuilding.name}`);
    } else {
      this.prompt.setText("WASD/arrows - visit buildings for quick access.");
    }
  }

  private updateRain(delta: number) {
    const distance = delta * 0.22;
    this.rain.children.each((child) => {
      const drop = child as Phaser.GameObjects.Rectangle;
      drop.y += distance;
      drop.x -= distance * 0.18;
      if (drop.y > VILLAGE_SCENE_HEIGHT + 20) {
        drop.y = -20;
        drop.x = Phaser.Math.Between(0, VILLAGE_SCENE_WIDTH);
      }
      return true;
    });
  }

  private visitBuilding(building: BuildingSprite) {
    this.onVisitBuilding(building.id);
    this.cameras.main.flash(120, 132, 247, 213, false);
  }

  private talkToNpc() {
    this.onTalkToNpc();
    this.npcBubble.setText(getVisualMiriLine(this.visualState));
    this.cameras.main.flash(90, 255, 202, 122, false);
  }

  private getTier(buildingId: BuildingId): number {
    switch (buildingId) {
      case "greenhouse":
        return this.visualState.projects.skylights.completed ? 3 : 0;
      case "workshop":
        return this.visualState.projects.archiveDeparturePlans.completed ? 3 : 0;
      case "expedition_gate":
        return this.visualState.projects.beacon.completed ? 3 : 0;
      case "project_board":
        return Math.min(3, this.visualState.completedProjectCount);
    }
  }

  private getBuildingTextureKey(buildingId: BuildingId): string {
    const sprites = BUILDING_SPRITES[buildingId];

    // Glowhouse keeps the existing T-key smoke-test selector; sim-derived
    // Glowhouse tiering is not unified in Slice 0.10.5.
    if (buildingId === "greenhouse") {
      const debugIndex = Math.max(
        0,
        Math.min(this.glowhouseSmokeTier, sprites.length - 1)
      );
      return sprites[debugIndex]?.key ?? sprites[0].key;
    }

    const tier = this.getTier(buildingId);
    const tierIndex =
      tier <= 0
        ? 0
        : tier >= 3
          ? sprites.length - 1
          : Math.min(1, sprites.length - 1);

    return sprites[tierIndex]?.key ?? sprites[0].key;
  }

  private cycleGlowhouseSmokeTier() {
    this.glowhouseSmokeTier =
      (this.glowhouseSmokeTier + 1) % BUILDING_SPRITES.greenhouse.length;
    this.redrawBuildings();
  }

  private addBlocker(x: number, y: number, width: number, height: number) {
    const blocker = this.add.rectangle(x, y, width, height, 0xffffff, 0);
    this.physics.add.existing(blocker, true);
    this.blockers.add(blocker);
  }
}

function getVillageBuildingLabel(buildingId: BuildingId): string {
  if (buildingId === "project_board") return "Project Board";
  return BUILDINGS[buildingId].displayName;
}

function getVisualMiriLine(visualState: VillageVisualState): string {
  if (visualState.prestige.firstWatershedComplete) {
    return "Miri: The gate remembers the rainline now. That mark did not wash out.";
  }
  if (visualState.prestige.majorExpeditionCompleteThisWatershed) {
    return "Miri: Homecoming flags stay up until the next Watershed takes the run apart.";
  }
  if (visualState.purchasedPrimerCount > 0) {
    return "Miri: The Archive glyphs are subtle, but they are permanent until the sim says otherwise.";
  }
  return "Miri: I can fix anything here except the rain's attitude.";
}

function getWalkingMomentFromVisual(visualState: VillageVisualState): string {
  if (visualState.prestige.firstWatershedComplete) {
    return "A blue rim clings to the Lantern Gate where the first Watershed survived.";
  }
  if (visualState.prestige.majorExpeditionCompleteThisWatershed) {
    return "Homecoming flags flicker by the gate after the Major Expedition return.";
  }
  if (visualState.projects.archiveDeparturePlans.completed) {
    return "The Board archive blinks dry and stubborn beside the route notes.";
  }
  if (visualState.projects.mapSwitchyard.completed) {
    return "Switchyard marks glow across the Board like a path that finally admitted it exists.";
  }
  if (visualState.projects.beacon.completed) {
    return "The Lantern Gate beacon pulses through the rain and makes the commons feel watched over.";
  }
  if (visualState.projects.skylights.completed) {
    return "Patched Glowhouse skylights throw warm squares onto the wet path.";
  }
  return "Rain ticks on the Commons while Miri keeps one eye on the gutters.";
}
