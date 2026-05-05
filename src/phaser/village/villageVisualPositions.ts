export type VillageVisualAnchorId =
  | "glowhouseRoof"
  | "glowhouseWindows"
  | "solderNookBench"
  | "lanternGateLens"
  | "lanternGatePosts"
  | "projectBoardFace"
  | "archiveShelf"
  | "routeMapLeft"
  | "routeMapMidLeft"
  | "routeMapCenter"
  | "routeMapMidRight"
  | "routeMapRight"
  | "skyWash"
  | "streetReflection";

const ANCHORS: Record<VillageVisualAnchorId, { x: number; y: number }> = {
  glowhouseRoof: { x: 123, y: 77 },
  glowhouseWindows: { x: 123, y: 92 },
  solderNookBench: { x: 159, y: 186 },
  lanternGateLens: { x: 240, y: 163 },
  lanternGatePosts: { x: 240, y: 198 },
  projectBoardFace: { x: 240, y: 103 },
  archiveShelf: { x: 357, y: 108 },
  routeMapLeft: { x: 202, y: 228 },
  routeMapMidLeft: { x: 221, y: 228 },
  routeMapCenter: { x: 240, y: 228 },
  routeMapMidRight: { x: 259, y: 228 },
  routeMapRight: { x: 278, y: 228 },
  skyWash: { x: 240, y: 60 },
  streetReflection: { x: 240, y: 195 }
};

export function getVillageVisualAnchor(
  anchorId: VillageVisualAnchorId
): { x: number; y: number } {
  return ANCHORS[anchorId];
}
