import { describe, expect, it, vi } from "vitest";

import {
  MIRI_NPC_ANCHOR,
  PLAYER_SPAWN,
  VILLAGE_SCENE_HEIGHT,
  VILLAGE_SCENE_WIDTH
} from "./sceneDimensions";
import { BUILDING_RENDER_DEFS, VillageScene } from "./VillageScene";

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

describe("VillageScene strip layout contract", () => {
  it("keeps player spawn and NPC anchor inside the restored scene buffer", () => {
    expect(VILLAGE_SCENE_WIDTH).toBe(960);
    expect(VILLAGE_SCENE_HEIGHT).toBe(540);
    expect(PLAYER_SPAWN.x).toBeGreaterThanOrEqual(0);
    expect(PLAYER_SPAWN.x).toBeLessThanOrEqual(VILLAGE_SCENE_WIDTH);
    expect(PLAYER_SPAWN.y).toBeGreaterThanOrEqual(0);
    expect(PLAYER_SPAWN.y).toBeLessThanOrEqual(VILLAGE_SCENE_HEIGHT);
    expect(MIRI_NPC_ANCHOR.x).toBeLessThanOrEqual(VILLAGE_SCENE_WIDTH);
    expect(MIRI_NPC_ANCHOR.y).toBeLessThanOrEqual(VILLAGE_SCENE_HEIGHT);
  });

  it("keeps building render anchors inside the strip scene bounds", () => {
    for (const definition of Object.values(BUILDING_RENDER_DEFS)) {
      expect(definition.x).toBeGreaterThanOrEqual(0);
      expect(definition.x).toBeLessThanOrEqual(VILLAGE_SCENE_WIDTH);
      expect(definition.y).toBeGreaterThanOrEqual(0);
      expect(definition.y).toBeLessThanOrEqual(VILLAGE_SCENE_HEIGHT);
      expect(definition.width).toBeLessThanOrEqual(VILLAGE_SCENE_WIDTH / 2);
      expect(definition.height).toBeLessThanOrEqual(VILLAGE_SCENE_HEIGHT / 2);
    }
  });

  it("keeps the known building anchors on the 960 by 540 village grid", () => {
    expect(BUILDING_RENDER_DEFS.greenhouse).toMatchObject({
      x: 246,
      y: 214,
      width: 172,
      height: 116
    });
    expect(BUILDING_RENDER_DEFS.workshop).toMatchObject({
      x: 714,
      y: 214,
      width: 172,
      height: 116
    });
    expect(BUILDING_RENDER_DEFS.project_board).toMatchObject({
      x: 480,
      y: 224,
      width: 150,
      height: 78
    });
    expect(BUILDING_RENDER_DEFS.expedition_gate).toMatchObject({
      x: 480,
      y: 408,
      width: 204,
      height: 94
    });
  });

  it("defaults to strip mode with no player object before expanded creation", () => {
    const stripScene = new VillageScene(vi.fn(), vi.fn());
    const expandedScene = new VillageScene(vi.fn(), vi.fn(), {
      mode: "expanded"
    });

    expect((stripScene as unknown as { mode: string }).mode).toBe("strip");
    expect((stripScene as unknown as { player?: unknown }).player).toBeUndefined();
    expect((expandedScene as unknown as { mode: string }).mode).toBe("expanded");
  });
});
