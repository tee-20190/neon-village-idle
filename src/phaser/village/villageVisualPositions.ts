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
  glowhouseRoof: { x: 246, y: 154 },
  glowhouseWindows: { x: 246, y: 184 },
  solderNookBench: { x: 318, y: 372 },
  lanternGateLens: { x: 480, y: 326 },
  lanternGatePosts: { x: 480, y: 396 },
  projectBoardFace: { x: 480, y: 205 },
  archiveShelf: { x: 714, y: 215 },
  routeMapLeft: { x: 404, y: 456 },
  routeMapMidLeft: { x: 442, y: 456 },
  routeMapCenter: { x: 480, y: 456 },
  routeMapMidRight: { x: 518, y: 456 },
  routeMapRight: { x: 556, y: 456 },
  skyWash: { x: 480, y: 120 },
  streetReflection: { x: 480, y: 390 }
};

export function getVillageVisualAnchor(
  anchorId: VillageVisualAnchorId
): { x: number; y: number } {
  return ANCHORS[anchorId];
}
