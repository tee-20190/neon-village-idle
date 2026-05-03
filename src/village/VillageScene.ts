import Phaser from "phaser";
import { BUILDINGS, ROUTE_ORDER } from "../sim/balance";
import type { BuildingId, RouteId } from "../sim/types";
import type { VillageVisualState } from "./visualState";

interface BuildingSprite {
  id: BuildingId;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
  glow: number;
  label: Phaser.GameObjects.Text;
  zone: Phaser.GameObjects.Zone;
  graphics: Phaser.GameObjects.Graphics;
}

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

const DEFAULT_VISUAL_STATE: VillageVisualState = {
  greenhouseTier: 0,
  workshopTier: 0,
  gateTier: 0,
  projectBoardTier: 0,
  activeExpedition: false,
  affordableProjectCount: 0,
  prestigeRuns: 0,
  routeMemory: 0,
  routeCompletionTotal: 0,
  completedRoutes: {
    market_alley_ruins: false,
    flooded_server_farm: false,
    canal_relay_rooftops: false,
    neon_drain_switchyard: false,
    old_arcology_door: false
  },
  buildings: {
    greenhouse: {
      unlocked: true,
      visited: false,
      quickbarAvailable: false
    },
    workshop: {
      unlocked: true,
      visited: false,
      quickbarAvailable: false
    },
    expedition_gate: {
      unlocked: true,
      visited: false,
      quickbarAvailable: false
    },
    project_board: {
      unlocked: true,
      visited: false,
      quickbarAvailable: false
    }
  },
  projects: {
    "patch-glowhouse-skylights": {
      completed: false
    },
    "rig-lantern-gate-beacon": {
      completed: false
    },
    "map-the-switchyard": {
      completed: false
    },
    "archive-departure-plans": {
      completed: false
    }
  },
  miriLine: "Miri: I can fix anything here except the rain's attitude."
};

export class VillageScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private buildings: BuildingSprite[] = [];
  private prompt!: Phaser.GameObjects.Text;
  private npcBubble!: Phaser.GameObjects.Text;
  private runMarker!: Phaser.GameObjects.Text;
  private firstPrestigeMarkerLabel!: Phaser.GameObjects.Text;
  private rain!: Phaser.GameObjects.Group;
  private reactiveVisuals!: Phaser.GameObjects.Graphics;
  private blockers!: Phaser.Physics.Arcade.StaticGroup;
  private visualState = DEFAULT_VISUAL_STATE;
  private nearestBuilding: BuildingSprite | null = null;
  private nearNpc = false;

  constructor(
    private readonly onVisitBuilding: (buildingId: BuildingId) => void,
    private readonly onTalkToNpc: () => void
  ) {
    super("VillageScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#070b12");
    this.physics.world.setBounds(0, 0, 960, 540);
    this.blockers = this.physics.add.staticGroup();

    this.drawVillage();
    this.createBuildings();
    this.createProps();
    this.reactiveVisuals = this.add.graphics().setDepth(6);
    this.createNpc();
    this.createPlayer();
    this.createRain();
    this.physics.add.collider(this.player, this.blockers);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys("W,A,S,D,E") as Record<
      string,
      Phaser.Input.Keyboard.Key
    >;

    this.prompt = this.add
      .text(480, 496, "WASD/arrows - visit buildings for quick access.", {
        fontFamily: "monospace",
        fontSize: "14px",
        color: "#ecfff8",
        backgroundColor: "rgba(7, 11, 18, 0.72)",
        padding: { x: 10, y: 6 }
      })
      .setOrigin(0.5)
      .setDepth(20);
  }

  update(time: number, delta: number) {
    this.updatePlayer();
    this.updateInteractionPrompt();
    this.updateReactiveVisuals(time);
    this.updateRain(delta);

    if (
      this.nearNpc &&
      Phaser.Input.Keyboard.JustDown(this.keys.E)
    ) {
      this.talkToNpc();
      return;
    }

    if (
      this.nearestBuilding &&
      Phaser.Input.Keyboard.JustDown(this.keys.E)
    ) {
      this.visitBuilding(this.nearestBuilding);
    }
  }

  setVisualState(state: VillageVisualState) {
    this.visualState = state;
    if (this.buildings.length > 0) {
      this.redrawBuildings();
    }
    this.npcBubble?.setText(state.miriLine);
    this.runMarker?.setText(`RUN ${state.prestigeRuns + 1}`);
    this.firstPrestigeMarkerLabel?.setAlpha(state.prestigeRuns > 0 ? 0.86 : 0);
    if (this.reactiveVisuals && this.time) {
      this.updateReactiveVisuals(this.time.now);
    }
  }

  private drawVillage() {
    const graphics = this.add.graphics();

    graphics.fillStyle(0x070b12, 1).fillRect(0, 0, 960, 540);
    graphics.fillStyle(0x0f1724, 1).fillRect(0, 318, 960, 222);
    graphics.fillStyle(0x132033, 1).fillRect(0, 252, 960, 82);
    graphics.fillStyle(0x101827, 1).fillRect(390, 0, 180, 540);

    for (let x = 0; x < 960; x += 48) {
      graphics.lineStyle(1, 0x1f3247, 0.45);
      graphics.lineBetween(x, 0, x, 540);
    }
    for (let y = 0; y < 540; y += 48) {
      graphics.lineStyle(1, 0x1f3247, 0.45);
      graphics.lineBetween(0, y, 960, y);
    }

    graphics.fillStyle(0x182b35, 1).fillRoundedRect(186, 360, 588, 42, 14);
    graphics.fillStyle(0x1b3a45, 1).fillRoundedRect(424, 148, 112, 294, 18);
    graphics.fillStyle(0x1f3247, 1).fillRoundedRect(250, 206, 460, 72, 18);
    graphics.fillStyle(0x070b12, 0.38).fillEllipse(480, 312, 260, 82);
    graphics.fillStyle(0x79d9ff, 0.1).fillEllipse(314, 398, 120, 18);
    graphics.fillStyle(0xffca7a, 0.12).fillEllipse(664, 396, 94, 14);
    graphics.fillStyle(0x84f7d5, 0.08).fillEllipse(492, 250, 188, 24);

    for (let x = 214; x < 750; x += 54) {
      graphics.fillStyle(0x84f7d5, 0.22).fillRect(x, 378, 18, 4);
    }
    for (let y = 172; y < 420; y += 42) {
      graphics.fillStyle(0xffca7a, 0.18).fillRect(478, y, 4, 16);
    }
    for (let x = 282; x <= 678; x += 44) {
      const color = x % 88 === 0 ? 0xffca7a : 0x84f7d5;
      graphics.fillStyle(color, 0.55).fillCircle(x, 286, 4);
      graphics.lineStyle(1, 0x84f7d5, 0.16);
      graphics.lineBetween(x - 22, 281, x, 286);
      graphics.lineBetween(x, 286, x + 22, 281);
    }

    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(56, 106, 160, 98, 10);
    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(752, 100, 158, 110, 10);
    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(64, 418, 174, 72, 10);
    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(724, 414, 172, 74, 10);
    for (const window of [
      { x: 82, y: 128, color: 0xffca7a },
      { x: 128, y: 128, color: 0x84f7d5 },
      { x: 774, y: 124, color: 0x79d9ff },
      { x: 826, y: 124, color: 0xff8c8c },
      { x: 96, y: 440, color: 0xffca7a },
      { x: 752, y: 436, color: 0x84f7d5 },
      { x: 808, y: 436, color: 0x79d9ff }
    ]) {
      graphics.fillStyle(window.color, 0.52).fillRoundedRect(window.x, window.y, 24, 10, 3);
      graphics.fillStyle(window.color, 0.12).fillRoundedRect(window.x - 5, window.y - 4, 34, 18, 5);
    }

    this.add.text(454, 314, "rainline", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#79d9ff"
    }).setAlpha(0.58);

    this.runMarker = this.add
      .text(782, 292, "V1", {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#79d9ff"
      })
      .setAlpha(0.7);

    this.firstPrestigeMarkerLabel = this.add
      .text(392, 352, "RETURN MARKER", {
        fontFamily: "monospace",
        fontSize: "10px",
        color: "#ffca7a"
      })
      .setOrigin(0.5)
      .setDepth(7)
      .setAlpha(0);
  }

  private createBuildings() {
    const definitions: Array<Omit<BuildingSprite, "label" | "zone" | "graphics">> = [
      {
        id: "greenhouse",
        name: BUILDINGS.greenhouse.displayName,
        x: 246,
        y: 214,
        width: 172,
        height: 116,
        color: 0x2fd68f,
        glow: 0x84f7d5
      },
      {
        id: "workshop",
        name: BUILDINGS.workshop.displayName,
        x: 714,
        y: 214,
        width: 172,
        height: 116,
        color: 0xff8c8c,
        glow: 0xffca7a
      },
      {
        id: "project_board",
        name: BUILDINGS.project_board.displayName,
        x: 480,
        y: 224,
        width: 150,
        height: 78,
        color: 0xffca7a,
        glow: 0x84f7d5
      },
      {
        id: "expedition_gate",
        name: BUILDINGS.expedition_gate.displayName,
        x: 480,
        y: 408,
        width: 204,
        height: 94,
        color: 0x79d9ff,
        glow: 0x9aa2ff
      }
    ];

    for (const def of definitions) {
      const graphics = this.add.graphics().setDepth(2);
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
      const access = this.visualState.buildings[building.id];
      const alpha = access.unlocked ? 1 : 0.36;
      const projectGlowBoost = this.getProjectGlowBoost(building.id);
      building.graphics.clear();
      building.graphics.fillStyle(
        building.glow,
        (0.08 + tier * 0.035 + projectGlowBoost) * alpha
      );
      building.graphics.fillRect(
        building.x - building.width / 2 - 10,
        building.y - building.height / 2 - 10,
        building.width + 20,
        building.height + 20
      );
      building.graphics.fillStyle(0x0d1320, 0.96);
      building.graphics.fillRect(
        building.x - building.width / 2,
        building.y - building.height / 2,
        building.width,
        building.height
      );
      building.graphics.lineStyle(3, building.color, 0.7);
      building.graphics.strokeRect(
        building.x - building.width / 2,
        building.y - building.height / 2,
        building.width,
        building.height
      );

      const rows = 3 + tier;
      this.drawBuildingDetails(building, rows, alpha);

      if (access.quickbarAvailable) {
        building.graphics.fillStyle(0x84f7d5, 0.9);
        building.graphics.fillCircle(
          building.x + building.width / 2 - 16,
          building.y - building.height / 2 + 16,
          5
        );
      }

      if (building.id === "expedition_gate" && this.visualState.activeExpedition) {
        building.graphics.lineStyle(4, 0x84f7d5, 0.9);
        building.graphics.lineBetween(building.x - 42, building.y, building.x + 42, building.y);
      }
      building.label.setAlpha(access.unlocked ? 1 : 0.45);
    }
  }

  private drawBuildingDetails(
    building: BuildingSprite,
    rows: number,
    alpha: number
  ) {
    if (building.id === "greenhouse") {
      building.graphics.fillStyle(0x101827, 1);
      building.graphics.fillTriangle(
        building.x - building.width / 2,
        building.y - building.height / 2,
        building.x,
        building.y - building.height / 2 - 34,
        building.x + building.width / 2,
        building.y - building.height / 2
      );
      building.graphics.lineStyle(2, building.glow, 0.7 * alpha);
      for (let i = 0; i < rows; i += 1) {
        const x = building.x - building.width / 2 + 26 + i * 24;
        building.graphics.lineBetween(
          x,
          building.y - building.height / 2 + 8,
          x + 22,
          building.y + building.height / 2 - 16
        );
      }
      if (this.visualState.projects["patch-glowhouse-skylights"].completed) {
        building.graphics.lineStyle(3, 0x84f7d5, 0.78 * alpha);
        building.graphics.lineBetween(
          building.x - building.width / 2 + 6,
          building.y - building.height / 2 - 3,
          building.x,
          building.y - building.height / 2 - 29
        );
        building.graphics.lineBetween(
          building.x,
          building.y - building.height / 2 - 29,
          building.x + building.width / 2 - 6,
          building.y - building.height / 2 - 3
        );
        building.graphics.fillStyle(0x84f7d5, 0.5 * alpha);
        for (let i = 0; i < 3; i += 1) {
          building.graphics.fillRoundedRect(
            building.x - 46 + i * 34,
            building.y - building.height / 2 - 12,
            24,
            8,
            3
          );
        }
        for (let i = 0; i < 4; i += 1) {
          building.graphics.fillStyle(i % 2 === 0 ? 0x84f7d5 : 0xffca7a, 0.72 * alpha);
          building.graphics.fillRoundedRect(
            building.x - 58 + i * 34,
            building.y + 35,
            18,
            8,
            3
          );
        }
        building.graphics.lineStyle(2, 0xffca7a, 0.72 * alpha);
        building.graphics.lineBetween(building.x - 54, building.y - 8, building.x + 54, building.y - 8);
      }
      building.graphics.fillStyle(0x2fd68f, 0.42 * alpha);
      building.graphics.fillRoundedRect(
        building.x - 46,
        building.y + 10,
        92,
        22,
        8
      );
      return;
    }

    if (building.id === "workshop") {
      building.graphics.fillStyle(0x1b2233, 1);
      building.graphics.fillRect(
        building.x - building.width / 2 + 22,
        building.y - building.height / 2 - 22,
        28,
        24
      );
      building.graphics.fillStyle(0xffca7a, 0.48 * alpha);
      for (let i = 0; i < rows; i += 1) {
        building.graphics.fillRect(
          building.x - building.width / 2 + 24 + i * 22,
          building.y - 22 + (i % 2) * 24,
          16,
          10
        );
      }
      building.graphics.lineStyle(3, 0xff8c8c, 0.75 * alpha);
      building.graphics.strokeCircle(building.x + 48, building.y + 16, 17);
      return;
    }

    if (building.id === "project_board") {
      building.graphics.fillStyle(0x1b2233, 1);
      building.graphics.fillRect(
        building.x - building.width / 2 + 12,
        building.y + building.height / 2 - 8,
        building.width - 24,
        12
      );
      building.graphics.lineStyle(2, 0xffca7a, 0.74 * alpha);
      for (let i = 0; i < 4; i += 1) {
        const y = building.y - building.height / 2 + 15 + i * 14;
        building.graphics.lineBetween(
          building.x - building.width / 2 + 16,
          y,
          building.x + building.width / 2 - 16,
          y
        );
      }
      const completedProjects = Object.values(this.visualState.projects).filter(
        (project) => project.completed
      ).length;
      for (let i = 0; i < completedProjects; i += 1) {
        const color = [0x84f7d5, 0x79d9ff, 0xffca7a, 0xff8c8c][i % 4];
        building.graphics.fillStyle(color, 0.82 * alpha);
        building.graphics.fillRoundedRect(
          building.x - 58 + i * 28,
          building.y - 11,
          12,
          10,
          2
        );
        building.graphics.fillStyle(color, 0.22 * alpha);
        building.graphics.fillCircle(building.x - 52 + i * 28, building.y - 6, 11);
      }
      if (this.visualState.affordableProjectCount > 0) {
        building.graphics.fillStyle(0xffca7a, 0.22 * alpha);
        building.graphics.fillCircle(building.x + 56, building.y - 26, 14);
        building.graphics.fillStyle(0xffca7a, 0.9 * alpha);
        building.graphics.fillTriangle(
          building.x + 50,
          building.y - 32,
          building.x + 64,
          building.y - 32,
          building.x + 57,
          building.y - 19
        );
      }
      const routePips = Math.min(ROUTE_ORDER.length, this.getCompletedRouteIds().length);
      for (let i = 0; i < routePips; i += 1) {
        building.graphics.fillStyle(0xff8c8c, 0.72 * alpha);
        building.graphics.fillRect(building.x - 54 + i * 24, building.y + 20, 12, 5);
      }
      if (this.visualState.projects["map-the-switchyard"].completed) {
        building.graphics.lineStyle(2, 0x79d9ff, 0.78 * alpha);
        building.graphics.lineBetween(building.x - 56, building.y + 28, building.x - 18, building.y + 12);
        building.graphics.lineBetween(building.x - 18, building.y + 12, building.x + 28, building.y + 30);
        building.graphics.fillStyle(0x79d9ff, 0.7 * alpha);
        building.graphics.fillCircle(building.x + 34, building.y + 30, 4);
      }
      if (this.visualState.projects["archive-departure-plans"].completed) {
        building.graphics.fillStyle(0x101827, 0.96 * alpha);
        building.graphics.fillRoundedRect(building.x + 43, building.y - 30, 26, 24, 4);
        building.graphics.lineStyle(2, 0xffca7a, 0.78 * alpha);
        building.graphics.strokeRoundedRect(building.x + 43, building.y - 30, 26, 24, 4);
        building.graphics.fillStyle(0x84f7d5, 0.76 * alpha);
        building.graphics.fillRect(building.x + 48, building.y - 25, 16, 4);
        building.graphics.fillRect(building.x + 48, building.y - 17, 10, 3);
      }
      return;
    }

    building.graphics.lineStyle(5, building.glow, 0.78 * alpha);
    building.graphics.strokeRoundedRect(
      building.x - 54,
      building.y - 30,
      108,
      62,
      16
    );
    building.graphics.lineStyle(2, 0x79d9ff, 0.62 * alpha);
    for (let i = 0; i < rows; i += 1) {
      const x = building.x - 42 + i * 21;
      building.graphics.lineBetween(x, building.y - 28, x + 10, building.y + 28);
    }
    if (this.visualState.projects["rig-lantern-gate-beacon"].completed) {
      const pulseAlpha = this.visualState.activeExpedition ? 0.28 : 0.16;
      building.graphics.lineStyle(2, 0xffca7a, 0.82 * alpha);
      building.graphics.lineBetween(building.x, building.y - 52, building.x, building.y - 30);
      building.graphics.fillStyle(0xffca7a, 0.9 * alpha);
      building.graphics.fillCircle(building.x, building.y - 58, 7);
      building.graphics.fillStyle(0xffca7a, pulseAlpha * alpha);
      building.graphics.fillCircle(building.x, building.y - 58, this.visualState.activeExpedition ? 30 : 20);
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
    const hasBeacon = this.visualState.projects["rig-lantern-gate-beacon"].completed;
    const pulse = 0.5 + Math.sin(time / 170) * 0.5;

    if (this.visualState.activeExpedition) {
      const progress = (time % 1400) / 1400;
      const lightX = 420 + progress * 120;
      const lightY = 408 - 8 + Math.sin(progress * Math.PI * 2) * 10;

      graphics.lineStyle(2, 0x84f7d5, 0.24 + pulse * 0.18);
      graphics.strokeRoundedRect(416, 370, 128, 76, 16);
      graphics.fillStyle(0x84f7d5, 0.16 + pulse * 0.08);
      graphics.fillCircle(lightX, lightY, 17);
      graphics.fillStyle(hasBeacon ? 0xffca7a : 0x84f7d5, 0.92);
      graphics.fillCircle(lightX, lightY, 4);
    }

    if (hasBeacon) {
      const beaconAlpha = this.visualState.activeExpedition ? 0.48 : 0.3;
      graphics.lineStyle(2, 0xffca7a, 0.78);
      graphics.lineBetween(480, 356, 480, 326);
      graphics.fillStyle(0xffca7a, 0.9);
      graphics.fillCircle(480, 326, 5);
      graphics.lineStyle(1, 0xffca7a, beaconAlpha + pulse * 0.18);
      graphics.strokeCircle(480, 326, this.visualState.activeExpedition ? 24 + pulse * 12 : 18);
      graphics.fillStyle(0xffca7a, 0.08 + pulse * 0.06);
      graphics.fillCircle(480, 326, this.visualState.activeExpedition ? 34 : 24);
    }
  }

  private drawProjectBoardIndicator(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    if (this.visualState.affordableProjectCount <= 0) return;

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
      graphics.lineStyle(1, color, 0.48);
      graphics.lineBetween(x, y + 4, x, y + 18);
      graphics.fillStyle(color, 0.16);
      graphics.fillCircle(x, y, 11);
      graphics.fillStyle(color, 0.84);
      graphics.fillCircle(x, y, 4);
    }
  }

  private drawFirstPrestigeMarker(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    if (this.visualState.prestigeRuns <= 0) return;

    const pulse = 0.5 + Math.sin(time / 260) * 0.5;
    graphics.fillStyle(0xffca7a, 0.08 + pulse * 0.05);
    graphics.fillRoundedRect(356, 332, 72, 46, 8);
    graphics.lineStyle(2, 0xffca7a, 0.55 + pulse * 0.18);
    graphics.strokeRoundedRect(356, 332, 72, 46, 8);
    graphics.lineStyle(2, 0x84f7d5, 0.56);
    graphics.lineBetween(372, 366, 412, 366);
    graphics.fillStyle(0x84f7d5, 0.82);
    graphics.fillCircle(392, 366, 5);
    graphics.fillStyle(0xffca7a, 0.7);
    graphics.fillRect(388, 340, 8, 18);
  }

  private drawRouteMemoryDetail(graphics: Phaser.GameObjects.Graphics) {
    if (this.visualState.prestigeRuns <= 0 && this.visualState.routeMemory <= 0) {
      return;
    }

    graphics.lineStyle(2, 0x79d9ff, 0.42);
    graphics.lineBetween(392, 304, 570, 304);
    graphics.lineStyle(1, 0x9aa2ff, 0.36);
    for (let i = 0; i < 6; i += 1) {
      const x = 414 + i * 24;
      graphics.lineBetween(x, 298, x + 8, 311);
    }
    graphics.fillStyle(0x07111e, 0.82);
    graphics.fillRoundedRect(574, 294, 22, 20, 3);
    graphics.lineStyle(1, 0x79d9ff, 0.72);
    graphics.strokeRoundedRect(574, 294, 22, 20, 3);
    graphics.fillStyle(0x84f7d5, 0.68);
    graphics.fillRect(579, 299, 12, 3);
    graphics.fillRect(579, 306, 8, 3);
  }

  private getCompletedRouteIds(): RouteId[] {
    return ROUTE_ORDER.filter((routeId) => this.visualState.completedRoutes[routeId]);
  }

  private getProjectGlowBoost(buildingId: BuildingId): number {
    if (
      buildingId === "greenhouse" &&
      this.visualState.projects["patch-glowhouse-skylights"].completed
    ) {
      return 0.08;
    }
    if (
      buildingId === "expedition_gate" &&
      this.visualState.projects["rig-lantern-gate-beacon"].completed
    ) {
      return this.visualState.activeExpedition ? 0.08 : 0.05;
    }
    if (
      buildingId === "project_board" &&
      this.visualState.affordableProjectCount > 0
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
          .text(prop.x, prop.y + 22, "SODA?", {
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
        graphics.lineBetween(prop.x - 12, prop.y - 5, prop.x + 12, prop.y - 5);
        graphics.lineBetween(prop.x - 12, prop.y + 7, prop.x + 12, prop.y + 7);
        break;
      case "dock":
        graphics.fillStyle(0x79d9ff, 0.64).fillRect(prop.x - 26, prop.y - 5, 18, 10);
        graphics.fillStyle(0xffca7a, 0.72).fillRect(prop.x + 10, prop.y - 6, 28, 12);
        this.add
          .text(prop.x, prop.y + 23, "DRONE DOCK", {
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
        graphics.fillTriangle(prop.x - 14, prop.y - 6, prop.x - 4, prop.y - 20, prop.x + 1, prop.y - 6);
        graphics.fillTriangle(prop.x + 8, prop.y - 6, prop.x + 17, prop.y - 18, prop.x + 20, prop.y - 6);
        break;
      case "bench":
        graphics.fillStyle(0xffca7a, 0.58).fillRect(prop.x - 22, prop.y - 4, 44, 3);
        graphics.fillStyle(0x9aa2ff, 0.42).fillRect(prop.x - 18, prop.y + 5, 36, 3);
        graphics.fillStyle(0x84f7d5, 0.18).fillEllipse(prop.x, prop.y + 13, 64, 8);
        break;
      case "lantern":
        graphics.lineStyle(2, 0x84f7d5, 0.46);
        graphics.lineBetween(prop.x, prop.y - 24, prop.x, prop.y + 20);
        graphics.fillStyle(0xffca7a, 0.82).fillCircle(prop.x, prop.y - 4, 7);
        graphics.fillStyle(0xffca7a, 0.12).fillCircle(prop.x, prop.y - 4, 22);
        break;
      case "steam":
        graphics.lineStyle(2, 0x79d9ff, 0.28);
        graphics.lineBetween(prop.x - 8, prop.y - 5, prop.x - 14, prop.y - 24);
        graphics.lineBetween(prop.x, prop.y - 5, prop.x + 4, prop.y - 28);
        graphics.lineBetween(prop.x + 9, prop.y - 5, prop.x + 16, prop.y - 22);
        break;
    }
  }

  private createNpc() {
    const npc = this.add.graphics().setDepth(5);
    npc.fillStyle(0x9aa2ff, 0.22).fillCircle(566, 354, 18);
    npc.fillStyle(0xffca7a, 1).fillRect(558, 346, 16, 22);
    npc.fillStyle(0x10131f, 1).fillRect(562, 352, 3, 3);
    npc.fillRect(569, 352, 3, 3);
    npc.fillStyle(0x84f7d5, 0.8).fillRect(557, 342, 18, 4);
    this.add
      .zone(566, 358, 64, 72)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.talkToNpc());

    this.add
      .text(566, 381, "Miri", {
        fontFamily: "monospace",
        fontSize: "11px",
        color: "#ffca7a"
      })
      .setOrigin(0.5)
      .setDepth(7);

    this.npcBubble = this.add
      .text(590, 334, this.visualState.miriLine, {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#ecfff8",
        backgroundColor: "rgba(7, 11, 18, 0.72)",
        padding: { x: 8, y: 5 },
        wordWrap: { width: 280 }
      })
      .setDepth(7);
  }

  private createPlayer() {
    const texture = this.textures.createCanvas("player-avatar", 18, 24);
    const ctx = texture!.getContext();
    ctx.fillStyle = "#84f7d5";
    ctx.fillRect(4, 2, 10, 8);
    ctx.fillStyle = "#20263a";
    ctx.fillRect(3, 10, 12, 12);
    ctx.fillStyle = "#ffca7a";
    ctx.fillRect(5, 13, 3, 3);
    ctx.fillRect(10, 13, 3, 3);
    texture!.refresh();

    this.player = this.physics.add.sprite(480, 318, "player-avatar");
    this.player.setDepth(10);
    this.player.setCollideWorldBounds(true);
  }

  private createRain() {
    this.rain = this.add.group();
    for (let i = 0; i < 60; i += 1) {
      const line = this.add
        .rectangle(
          Phaser.Math.Between(0, 960),
          Phaser.Math.Between(0, 540),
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
      566,
      358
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
    const distance = delta * 0.22;
    this.rain.children.each((child) => {
      const drop = child as Phaser.GameObjects.Rectangle;
      drop.y += distance;
      drop.x -= distance * 0.18;
      if (drop.y > 560) {
        drop.y = -20;
        drop.x = Phaser.Math.Between(0, 960);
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
    this.npcBubble.setText(this.visualState.miriLine);
    this.cameras.main.flash(90, 255, 202, 122, false);
  }

  private getTier(buildingId: BuildingId): number {
    switch (buildingId) {
      case "greenhouse":
        return this.visualState.greenhouseTier;
      case "workshop":
        return this.visualState.workshopTier;
      case "expedition_gate":
        return this.visualState.gateTier;
      case "project_board":
        return this.visualState.projectBoardTier;
    }
  }

  private addBlocker(x: number, y: number, width: number, height: number) {
    const blocker = this.add.rectangle(x, y, width, height, 0xffffff, 0);
    this.physics.add.existing(blocker, true);
    this.blockers.add(blocker);
  }
}
