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
    x: 246,
    y: 214,
    width: 172,
    height: 116,
    color: 0x2fd68f,
    glow: 0x84f7d5
  },
  workshop: {
    id: "workshop",
    x: 714,
    y: 214,
    width: 172,
    height: 116,
    color: 0xff8c8c,
    glow: 0xffca7a
  },
  project_board: {
    id: "project_board",
    x: 480,
    y: 224,
    width: 150,
    height: 78,
    color: 0xffca7a,
    glow: 0x84f7d5
  },
  expedition_gate: {
    id: "expedition_gate",
    x: 480,
    y: 408,
    width: 204,
    height: 94,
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
        .text(780, 502, "WASD/arrows - visit buildings for quick access.", {
          fontFamily: "monospace",
          fontSize: "28px",
          color: "#ecfff8",
          backgroundColor: "rgba(7, 11, 18, 0.72)",
          padding: { x: 20, y: 12 },
          align: "center",
          wordWrap: { width: 640 },
          resolution: 2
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
    graphics.fillStyle(0x090f1d, 1).fillRect(0, 0, VILLAGE_SCENE_WIDTH, 176);
    graphics.fillStyle(0x0d1626, 1).fillRect(0, 176, VILLAGE_SCENE_WIDTH, 120);
    graphics.fillStyle(0x0f1724, 1).fillRect(0, 296, VILLAGE_SCENE_WIDTH, 244);
    graphics.fillStyle(0x132033, 0.92).fillRect(0, 252, VILLAGE_SCENE_WIDTH, 82);

    const skyline = [
      { x: -28, y: 98, width: 86, height: 174, color: 0x0b1324 },
      { x: 72, y: 118, width: 118, height: 142, color: 0x0d1728 },
      { x: 232, y: 72, width: 96, height: 190, color: 0x0a1222 },
      { x: 606, y: 90, width: 104, height: 176, color: 0x0c1526 },
      { x: 750, y: 126, width: 90, height: 138, color: 0x0a1222 },
      { x: 858, y: 78, width: 82, height: 190, color: 0x0d1728 }
    ];

    for (const tower of skyline) {
      graphics.fillStyle(tower.color, 0.9).fillRoundedRect(
        tower.x,
        tower.y,
        tower.width,
        tower.height,
        8
      );
      graphics.fillStyle(0x79d9ff, 0.05).fillRect(
        tower.x,
        tower.y,
        tower.width,
        12
      );
      for (let y = tower.y + 24; y < tower.y + tower.height - 12; y += 26) {
        for (let x = tower.x + 14; x < tower.x + tower.width - 10; x += 28) {
          const glow = (x + y) % 3 === 0 ? 0xffca7a : 0x79d9ff;
          graphics.fillStyle(glow, 0.19).fillRoundedRect(x, y, 9, 5, 2);
        }
      }
    }

    graphics.lineStyle(2, 0x84f7d5, 0.16).lineBetween(0, 250, VILLAGE_SCENE_WIDTH, 238);
    graphics.lineStyle(1, 0x79d9ff, 0.12).lineBetween(0, 286, VILLAGE_SCENE_WIDTH, 276);
    for (let x = -80; x < VILLAGE_SCENE_WIDTH + 120; x += 64) {
      graphics.lineStyle(1, 0x79d9ff, 0.08);
      graphics.lineBetween(x, 8, x - 116, VILLAGE_SCENE_HEIGHT);
    }

    for (let x = 0; x < VILLAGE_SCENE_WIDTH; x += 48) {
      graphics.lineStyle(1, 0x203149, 0.16);
      graphics.lineBetween(x, 252, x, VILLAGE_SCENE_HEIGHT);
    }
    for (let y = 0; y < VILLAGE_SCENE_HEIGHT; y += 48) {
      graphics.lineStyle(1, 0x203149, 0.16);
      graphics.lineBetween(0, y, VILLAGE_SCENE_WIDTH, y);
    }

    graphics.fillStyle(0x101827, 0.92).fillRoundedRect(392, 0, 176, VILLAGE_SCENE_HEIGHT, 20);
    graphics.fillStyle(0x17273a, 0.9).fillRoundedRect(410, 92, 140, 362, 22);
    graphics.fillStyle(0x182b35, 1).fillRoundedRect(178, 360, 604, 46, 15);
    graphics.fillStyle(0x1a3542, 1).fillRoundedRect(422, 148, 116, 300, 20);
    graphics.fillStyle(0x213650, 0.96).fillRoundedRect(236, 206, 488, 76, 20);
    graphics.fillStyle(0x070b12, 0.46).fillEllipse(480, 314, 300, 88);
    graphics.fillStyle(0x79d9ff, 0.13).fillEllipse(314, 398, 142, 20);
    graphics.fillStyle(0xffca7a, 0.16).fillEllipse(664, 396, 112, 16);
    graphics.fillStyle(0x84f7d5, 0.1).fillEllipse(492, 250, 218, 28);

    for (const puddle of [
      { x: 204, y: 470, width: 124, height: 22, color: 0x79d9ff },
      { x: 750, y: 474, width: 148, height: 24, color: 0x84f7d5 },
      { x: 516, y: 428, width: 180, height: 20, color: 0xffca7a }
    ]) {
      graphics.fillStyle(puddle.color, 0.1).fillEllipse(
        puddle.x,
        puddle.y,
        puddle.width,
        puddle.height
      );
      graphics.fillStyle(0xecfff8, 0.055).fillEllipse(
        puddle.x - 18,
        puddle.y - 2,
        puddle.width * 0.44,
        puddle.height * 0.36
      );
    }

    for (let x = 214; x < 750; x += 54) {
      graphics.fillStyle(0x84f7d5, 0.28).fillRect(x, 378, 20, 4);
      graphics.fillStyle(0x84f7d5, 0.08).fillRect(x - 5, 372, 30, 16);
    }
    for (let y = 172; y < 420; y += 42) {
      graphics.fillStyle(0xffca7a, 0.24).fillRect(478, y, 4, 18);
      graphics.fillStyle(0xffca7a, 0.06).fillRect(470, y - 5, 20, 28);
    }
    for (let x = 282; x <= 678; x += 44) {
      const color = x % 88 === 0 ? 0xffca7a : 0x84f7d5;
      graphics.fillStyle(color, 0.55).fillCircle(x, 286, 4);
      graphics.lineStyle(2, 0x84f7d5, 0.16);
      graphics.lineBetween(x - 22, 282, x, 286);
      graphics.lineBetween(x, 286, x + 22, 282);
    }

    graphics.fillStyle(0x0c111d, 0.82).fillRoundedRect(56, 106, 160, 98, 10);
    graphics.fillStyle(0x0c111d, 0.82).fillRoundedRect(752, 100, 158, 110, 10);
    graphics.fillStyle(0x0c111d, 0.82).fillRoundedRect(64, 418, 174, 72, 10);
    graphics.fillStyle(0x0c111d, 0.82).fillRoundedRect(724, 414, 172, 74, 10);
    for (const window of [
      { x: 82, y: 128, color: 0xffca7a },
      { x: 128, y: 128, color: 0x84f7d5 },
      { x: 774, y: 124, color: 0x79d9ff },
      { x: 826, y: 124, color: 0xff8c8c },
      { x: 96, y: 440, color: 0xffca7a },
      { x: 752, y: 436, color: 0x84f7d5 },
      { x: 808, y: 436, color: 0x79d9ff }
    ]) {
      graphics.fillStyle(window.color, 0.52).fillRoundedRect(window.x, window.y, 24, 10, 4);
      graphics.fillStyle(window.color, 0.12).fillRoundedRect(window.x - 6, window.y - 4, 34, 18, 6);
    }

    graphics.fillStyle(0x84f7d5, 0.08).fillRoundedRect(330, 306, 300, 18, 9);
    graphics.fillStyle(0xffca7a, 0.08).fillRoundedRect(356, 334, 248, 12, 6);

    this.add.text(430, 314, "RAINLINE COMMONS", {
      fontFamily: "Inter, Segoe UI, sans-serif",
      fontSize: "16px",
      color: "#79d9ff",
      resolution: 2
    }).setAlpha(0.42);

    this.runMarker = this.add
      .text(900, 250, "V1", {
        fontFamily: "monospace",
        fontSize: "18px",
        color: "#79d9ff",
        resolution: 2
      })
      .setAlpha(0);

    this.firstPrestigeMarkerLabel = this.add
      .text(392, 352, "RETURN MARKER", {
        fontFamily: "monospace",
        fontSize: "20px",
        color: "#ffca7a",
        resolution: 2
      })
      .setOrigin(0.5)
      .setDepth(7)
      .setAlpha(0);

    this.walkingMomentLabel = this.add
      .text(918, 118, getWalkingMomentFromVisual(this.visualState), {
        fontFamily: "Inter, Segoe UI, sans-serif",
        fontSize: "16px",
        color: "#ecfff8",
        align: "right",
        backgroundColor: "rgba(7, 11, 18, 0.62)",
        padding: { x: 16, y: 8 },
        wordWrap: { width: 300 },
        resolution: 2
      })
      .setOrigin(1, 0.5)
      .setDepth(8)
      .setAlpha(this.mode === "expanded" ? 0.88 : 0);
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
        .setDisplaySize(def.width, def.height)
        .setDepth(3)
        .setAlpha(0.96);
      const zone = this.add
        .zone(def.x, def.y, def.width + 72, def.height + 72)
        .setInteractive({ useHandCursor: true });
      zone.on("pointerdown", () => this.visitBuilding(sprite));
      this.addBlocker(def.x, def.y, def.width - 24, def.height - 24);

      const label = this.add
        .text(def.x, def.y + def.height / 2 + 36, def.name, {
          fontFamily: "Inter, Segoe UI, sans-serif",
          fontSize: "18px",
          color: "#ecfff8",
          backgroundColor: "rgba(7, 11, 18, 0.58)",
          padding: { x: 10, y: 4 },
          align: "center",
          wordWrap: { width: 220 },
          resolution: 2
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
        building.y + building.width / 2 - 22,
        building.width * 0.84,
        28
      );

      building.label.setAlpha(1);
    }
  }

  private updateReactiveVisuals(time: number) {
    if (!this.reactiveVisuals) return;

    this.reactiveVisuals.clear();
    this.drawObjectiveTarget(this.reactiveVisuals, time);
    this.drawRouteMemoryDetail(this.reactiveVisuals);
    this.drawFirstPrestigeMarker(this.reactiveVisuals, time);
    this.drawRouteMarkers(this.reactiveVisuals);
    this.drawProjectBoardIndicator(this.reactiveVisuals, time);
    this.drawLanternGateActivity(this.reactiveVisuals, time);
  }

  private drawObjectiveTarget(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    const targetBuildingId = this.visualState.objective.targetBuildingId;
    if (!targetBuildingId) return;

    const def = BUILDING_RENDER_DEFS[targetBuildingId];
    const pulse = 0.5 + Math.sin(time / 190) * 0.5;
    const color = this.visualState.objective.availableNow ? 0x84f7d5 : 0xffca7a;
    const baseY = def.y + def.height / 2 + 12;
    const ringWidth = def.width * 0.72 + pulse * 10;
    const ringHeight = 30 + pulse * 8;

    graphics.fillStyle(color, 0.05 + pulse * 0.045);
    graphics.fillEllipse(def.x, baseY, ringWidth + 26, ringHeight + 12);
    graphics.lineStyle(3, color, 0.32 + pulse * 0.28);
    graphics.strokeEllipse(def.x, baseY, ringWidth, ringHeight);
    graphics.fillStyle(color, 0.52 + pulse * 0.18);
    graphics.fillTriangle(
      def.x,
      def.y - def.height / 2 - 18,
      def.x - 10,
      def.y - def.height / 2 - 34,
      def.x + 10,
      def.y - def.height / 2 - 34
    );
  }

  private drawLanternGateActivity(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    const hasBeacon = this.visualState.projects.beacon.completed;
    const pulse = 0.5 + Math.sin(time / 170) * 0.5;

    if (hasBeacon) {
      const beaconAlpha = 0.3;
      graphics.lineStyle(4, 0xffca7a, 0.78);
      graphics.lineBetween(480, 356, 480, 326);
      graphics.fillStyle(0xffca7a, 0.9);
      graphics.fillCircle(480, 326, 6);
      graphics.lineStyle(2, 0xffca7a, beaconAlpha + pulse * 0.18);
      graphics.strokeCircle(480, 326, 18);
      graphics.fillStyle(0xffca7a, 0.08 + pulse * 0.06);
      graphics.fillCircle(480, 326, 24);
    }
  }

  private drawProjectBoardIndicator(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    if (this.visualState.completedProjectCount <= 0) return;

    const pulse = 0.5 + Math.sin(time / 220) * 0.5;
    graphics.fillStyle(0xffca7a, 0.08 + pulse * 0.08);
    graphics.fillCircle(536, 196, 18);
    graphics.fillStyle(0xffca7a, 0.7 + pulse * 0.18);
    graphics.fillCircle(536, 196, 4);
  }

  private drawRouteMarkers(graphics: Phaser.GameObjects.Graphics) {
    const completedRoutes = this.getCompletedRouteIds();
    const colors = [0x84f7d5, 0x79d9ff, 0xffca7a, 0xff8c8c, 0x9aa2ff];

    for (const [index] of completedRoutes.entries()) {
      const x = 404 + index * 38;
      const y = 456;
      const color = colors[index % colors.length];
      graphics.lineStyle(2, color, 0.48);
      graphics.lineBetween(x, y + 4, x, y + 18);
      graphics.fillStyle(color, 0.16);
      graphics.fillCircle(x, y, 12);
      graphics.fillStyle(color, 0.84);
      graphics.fillCircle(x, y, 4);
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
    graphics.fillRoundedRect(356, 332, 72, 46, 8);
    graphics.lineStyle(4, 0xffca7a, 0.55 + pulse * 0.18);
    graphics.strokeRoundedRect(356, 332, 72, 46, 8);
    graphics.lineStyle(4, 0x84f7d5, 0.56);
    graphics.lineBetween(372, 366, 412, 366);
    graphics.fillStyle(0x84f7d5, 0.82);
    graphics.fillCircle(392, 366, 6);
    graphics.fillStyle(0xffca7a, 0.7);
    graphics.fillRect(388, 340, 8, 18);
  }

  private drawRouteMemoryDetail(graphics: Phaser.GameObjects.Graphics) {
    if (
      this.visualState.purchasedPrimerCount <= 0 &&
      this.visualState.purchasedSealCount <= 0
    ) {
      return;
    }

    graphics.lineStyle(4, 0x79d9ff, 0.42);
    graphics.lineBetween(392, 304, 570, 304);
    graphics.lineStyle(2, 0x9aa2ff, 0.36);
    for (let i = 0; i < 6; i += 1) {
      const x = 414 + i * 24;
      graphics.lineBetween(x, 298, x + 8, 312);
    }
    graphics.fillStyle(0x07111e, 0.82);
    graphics.fillRoundedRect(574, 294, 22, 20, 4);
    graphics.lineStyle(2, 0x79d9ff, 0.72);
    graphics.strokeRoundedRect(574, 294, 22, 20, 4);
    graphics.fillStyle(0x84f7d5, 0.68);
    graphics.fillRect(580, 300, 12, 4);
    graphics.fillRect(580, 306, 8, 4);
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
        x: 344,
        y: 318,
        width: 34,
        height: 58,
        color: 0x16314a,
        accent: 0xff8c8c,
        blocker: true
      },
      {
        name: "sign",
        x: 480,
        y: 164,
        width: 84,
        height: 24,
        color: 0x101827,
        accent: 0x84f7d5
      },
      {
        name: "barrel",
        x: 612,
        y: 326,
        width: 30,
        height: 34,
        color: 0x1f3247,
        accent: 0x79d9ff,
        blocker: true
      },
      {
        name: "dock",
        x: 620,
        y: 416,
        width: 80,
        height: 28,
        color: 0x1b2233,
        accent: 0xffca7a,
        blocker: true
      },
      {
        name: "planter",
        x: 374,
        y: 238,
        width: 48,
        height: 20,
        color: 0x132033,
        accent: 0x2fd68f,
        blocker: true
      },
      {
        name: "bench",
        x: 302,
        y: 372,
        width: 58,
        height: 18,
        color: 0x251a24,
        accent: 0xffca7a
      },
      {
        name: "lantern",
        x: 706,
        y: 354,
        width: 20,
        height: 50,
        color: 0x102235,
        accent: 0x84f7d5
      },
      {
        name: "steam",
        x: 250,
        y: 306,
        width: 28,
        height: 16,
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
      prop.x - prop.width / 2 - 12,
      prop.y - prop.height / 2 - 12,
      prop.width + 24,
      prop.height + 24,
      16
    );
    graphics.fillStyle(prop.color, 0.96);
    graphics.fillRoundedRect(
      prop.x - prop.width / 2,
      prop.y - prop.height / 2,
      prop.width,
      prop.height,
      10
    );
    graphics.lineStyle(4, prop.accent, 0.68);
    graphics.strokeRoundedRect(
      prop.x - prop.width / 2,
      prop.y - prop.height / 2,
      prop.width,
      prop.height,
      10
    );

    switch (prop.name) {
      case "vending":
        graphics.fillStyle(0x84f7d5, 0.72).fillRect(prop.x - 20, prop.y - 36, 40, 24);
        graphics.fillStyle(0xffca7a, 0.82).fillRect(prop.x - 20, prop.y + 8, 14, 14);
        graphics.fillRect(prop.x + 6, prop.y + 8, 14, 14);
        this.add
          .text(prop.x, prop.y + 22, "SODA?", {
            fontFamily: "monospace",
            fontSize: "14px",
            color: "#ffca7a",
            resolution: 2
          })
          .setOrigin(0.5)
          .setDepth(4);
        break;
      case "sign":
        this.add
          .text(prop.x, prop.y, "OPENISH", {
            fontFamily: "monospace",
            fontSize: "16px",
            color: "#84f7d5",
            resolution: 2
          })
          .setOrigin(0.5)
          .setDepth(4);
        break;
      case "barrel":
        graphics.lineStyle(4, 0x79d9ff, 0.5);
        graphics.lineBetween(prop.x - 12, prop.y - 6, prop.x + 12, prop.y - 6);
        graphics.lineBetween(prop.x - 12, prop.y + 8, prop.x + 12, prop.y + 8);
        break;
      case "dock":
        graphics.fillStyle(0x79d9ff, 0.64).fillRect(prop.x - 26, prop.y - 6, 18, 10);
        graphics.fillStyle(0xffca7a, 0.72).fillRect(prop.x + 10, prop.y - 6, 28, 12);
        this.add
          .text(prop.x, prop.y + 24, "DRONE DOCK", {
            fontFamily: "monospace",
            fontSize: "13px",
            color: "#ecfff8",
            resolution: 2
          })
          .setOrigin(0.5)
          .setDepth(4)
          .setAlpha(0.68);
        break;
      case "planter":
        graphics.fillStyle(0x2fd68f, 0.6);
        graphics.fillTriangle(prop.x - 14, prop.y - 6, prop.x - 4, prop.y - 20, prop.x + 2, prop.y - 6);
        graphics.fillTriangle(prop.x + 8, prop.y - 6, prop.x + 18, prop.y - 18, prop.x + 20, prop.y - 6);
        break;
      case "bench":
        graphics.fillStyle(0xffca7a, 0.58).fillRect(prop.x - 22, prop.y - 4, 44, 4);
        graphics.fillStyle(0x9aa2ff, 0.42).fillRect(prop.x - 18, prop.y + 6, 36, 4);
        graphics.fillStyle(0x84f7d5, 0.18).fillEllipse(prop.x, prop.y + 14, 64, 8);
        break;
      case "lantern":
        graphics.lineStyle(4, 0x84f7d5, 0.46);
        graphics.lineBetween(prop.x, prop.y - 24, prop.x, prop.y + 20);
        graphics.fillStyle(0xffca7a, 0.82).fillCircle(prop.x, prop.y - 4, 8);
        graphics.fillStyle(0xffca7a, 0.12).fillCircle(prop.x, prop.y - 4, 22);
        break;
      case "steam":
        graphics.lineStyle(4, 0x79d9ff, 0.28);
        graphics.lineBetween(prop.x - 8, prop.y - 6, prop.x - 14, prop.y - 24);
        graphics.lineBetween(prop.x, prop.y - 6, prop.x + 4, prop.y - 28);
        graphics.lineBetween(prop.x + 10, prop.y - 6, prop.x + 16, prop.y - 22);
        break;
    }
  }

  private createNpc() {
    const npc = this.add.graphics().setDepth(5);
    npc.fillStyle(0x9aa2ff, 0.22).fillCircle(566, 354, 18);
    npc.fillStyle(0xffca7a, 1).fillRect(558, 346, 16, 22);
    npc.fillStyle(0x10131f, 1).fillRect(562, 352, 4, 4);
    npc.fillRect(570, 352, 4, 4);
    npc.fillStyle(0x84f7d5, 0.8).fillRect(558, 342, 18, 4);
    this.add
      .zone(MIRI_NPC_ANCHOR.x, MIRI_NPC_ANCHOR.y, 64, 72)
      .setDepth(8)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.talkToNpc());

    this.add
      .text(566, 380, "Miri", {
        fontFamily: "Inter, Segoe UI, sans-serif",
        fontSize: "16px",
        color: "#ffca7a",
        resolution: 2
      })
      .setOrigin(0.5)
      .setDepth(7);

    this.npcBubble = this.add
      .text(650, 346, getVisualMiriLine(this.visualState), {
        fontFamily: "Inter, Segoe UI, sans-serif",
        fontSize: "15px",
        color: "#ecfff8",
        backgroundColor: "rgba(7, 11, 18, 0.72)",
        padding: { x: 12, y: 8 },
        wordWrap: { width: 270 },
        resolution: 2
      })
      .setDepth(7)
      .setAlpha(this.mode === "expanded" ? 0.88 : 0);
  }

  private createPlayer() {
    if (this.textures.exists("player-avatar")) {
      this.textures.remove("player-avatar");
    }

    const texture = this.textures.createCanvas("player-avatar", 64, 80);
    const ctx = texture!.getContext();

    ctx.shadowColor = "#84f7d5";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "rgba(132, 247, 213, 0.28)";
    ctx.fillRect(8, 8, 48, 64);
    ctx.shadowBlur = 0;

    ctx.strokeStyle = "#ffca7a";
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 52, 68);
    ctx.fillStyle = "#07111e";
    ctx.fillRect(18, 6, 28, 24);
    ctx.fillRect(14, 30, 36, 42);
    ctx.fillStyle = "#84f7d5";
    ctx.fillRect(22, 10, 20, 16);
    ctx.fillStyle = "#20263a";
    ctx.fillRect(18, 30, 28, 36);
    ctx.fillStyle = "#ffca7a";
    ctx.fillRect(24, 40, 6, 8);
    ctx.fillRect(36, 40, 6, 8);
    ctx.fillStyle = "#ecfff8";
    ctx.fillRect(26, 14, 4, 4);
    ctx.fillRect(36, 14, 4, 4);
    ctx.strokeStyle = "#84f7d5";
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 28, 32, 40);
    ctx.fillStyle = "#ffca7a";
    ctx.beginPath();
    ctx.moveTo(32, 78);
    ctx.lineTo(20, 68);
    ctx.lineTo(44, 68);
    ctx.closePath();
    ctx.fill();
    texture!.refresh();

    this.player = this.physics.add.sprite(PLAYER_SPAWN.x, PLAYER_SPAWN.y, "player-avatar");
    this.player.setSize(36, 48).setOffset(14, 20);
    this.player.setDepth(10);
    this.player.setCollideWorldBounds(true);
  }

  private createRain() {
    this.rain = this.add.group();
    for (let i = 0; i < 86; i += 1) {
      const line = this.add
        .rectangle(
          Phaser.Math.Between(0, VILLAGE_SCENE_WIDTH),
          Phaser.Math.Between(0, VILLAGE_SCENE_HEIGHT),
          i % 7 === 0 ? 3 : 2,
          Phaser.Math.Between(16, 36),
          0x79d9ff,
          i % 6 === 0 ? 0.32 : 0.2
        )
        .setDepth(12);
      this.rain.add(line);
    }
  }

  private updatePlayer() {
    if (!this.player || !this.cursors || !this.keys) return;
    const speed = 312;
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
    this.nearNpc = npcDistance < 76 && npcDistance <= nearestDistance;
    this.nearestBuilding = nearestDistance < 128 ? nearest : null;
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
    const distance = delta * 0.5;
    this.rain.children.each((child) => {
      const drop = child as Phaser.GameObjects.Rectangle;
      drop.y += distance;
      drop.x -= distance * 0.2;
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
