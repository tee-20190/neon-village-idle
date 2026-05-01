import Phaser from "phaser";
import { BUILDINGS } from "../sim/balance";
import type { BuildingId } from "../sim/types";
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
  activeExpedition: false,
  prestigeRuns: 0,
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
  private rain!: Phaser.GameObjects.Group;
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
      .text(480, 496, "WASD/arrows to walk. Press E or click/tap a hotspot.", {
        fontFamily: "monospace",
        fontSize: "14px",
        color: "#ecfff8",
        backgroundColor: "rgba(7, 11, 18, 0.72)",
        padding: { x: 10, y: 6 }
      })
      .setOrigin(0.5)
      .setDepth(20);
  }

  update(_: number, delta: number) {
    this.updatePlayer();
    this.updateInteractionPrompt();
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

    for (let x = 214; x < 750; x += 54) {
      graphics.fillStyle(0x84f7d5, 0.22).fillRect(x, 378, 18, 4);
    }
    for (let y = 172; y < 420; y += 42) {
      graphics.fillStyle(0xffca7a, 0.18).fillRect(478, y, 4, 16);
    }

    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(56, 106, 160, 98, 10);
    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(752, 100, 158, 110, 10);
    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(64, 418, 174, 72, 10);
    graphics.fillStyle(0x0c111d, 0.86).fillRoundedRect(724, 414, 172, 74, 10);

    this.add.text(454, 314, "rainline", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#79d9ff"
    }).setAlpha(0.58);

    this.add
      .text(782, 292, "V1", {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#79d9ff"
      })
      .setAlpha(0.7);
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
          align: "center"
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
      building.graphics.clear();
      building.graphics.fillStyle(building.glow, (0.08 + tier * 0.035) * alpha);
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
      this.prompt.setText("Press E: Talk to Miri");
    } else if (this.nearestBuilding) {
      this.prompt.setText(`Press E / click: ${this.nearestBuilding.name}`);
    } else {
      this.prompt.setText("WASD/arrows to walk. Press E or click/tap a hotspot.");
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
    }
  }

  private addBlocker(x: number, y: number, width: number, height: number) {
    const blocker = this.add.rectangle(x, y, width, height, 0xffffff, 0);
    this.physics.add.existing(blocker, true);
    this.blockers.add(blocker);
  }
}
