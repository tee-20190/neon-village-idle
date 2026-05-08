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
    description:
      "Repaired glass, warm racks, and rain gutters that turn runoff into biomass.",
    panelId: "greenhouse"
  },
  workshop: {
    id: "workshop",
    displayName: "Solder Nook",
    shortName: "Solder",
    description:
      "A dry solder bench that presses biomass into parts and packs route supplies.",
    panelId: "workshop"
  },
  expedition_gate: {
    id: "expedition_gate",
    displayName: "Lantern Gate",
    shortName: "Gate",
    description:
      "A beacon gate where supplied crews leave and return with route notes.",
    panelId: "expedition_gate"
  },
  project_board: {
    id: "project_board",
    displayName: "Rainline Commons Project Board",
    shortName: "Build",
    description:
      "A rainproof board for turning scrap, relays, and route notes into repairs.",
    panelId: "project_board"
  }
};
