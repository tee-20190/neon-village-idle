export const VILLAGE_SCENE_WIDTH = 960;
export const VILLAGE_SCENE_HEIGHT = 540;
export const MIRI_NPC_ANCHOR = {
  x: VILLAGE_SCENE_WIDTH * 0.45,
  y: VILLAGE_SCENE_HEIGHT * 0.72
} as const;
export const PLAYER_SPAWN = { x: 480, y: 318 } as const;
export type VillageSceneMode = "strip" | "expanded" | "full";
