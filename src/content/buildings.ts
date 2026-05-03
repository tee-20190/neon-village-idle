import type { BuildingDefinition, BuildingId } from "../sim/types";

export const BUILDING_ORDER: BuildingId[] = [
  "greenhouse",
  "workshop",
  "expedition_gate",
  "project_board"
];

export const BUILDINGS: Record<BuildingId, BuildingDefinition> = {
  greenhouse: {
    id: "greenhouse",
    displayName: "Glowhouse",
    shortName: "Grow",
    description: "Warm grow racks that turn rainlit runoff into steady biomass.",
    panelId: "greenhouse"
  },
  workshop: {
    id: "workshop",
    displayName: "Solder Nook",
    shortName: "Build",
    description: "A cramped bench for pressing biomass into parts and supplies.",
    panelId: "workshop"
  },
  expedition_gate: {
    id: "expedition_gate",
    displayName: "Lantern Gate",
    shortName: "Gate",
    description: "Dispatch crews past the lantern line and wait for their return.",
    panelId: "expedition_gate"
  },
  project_board: {
    id: "project_board",
    displayName: "Rainline Commons Project Board",
    shortName: "Board",
    description:
      "A rainproof planning board where expedition finds become visible village projects.",
    panelId: "project_board"
  }
};
