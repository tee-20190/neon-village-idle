import type { BuildingDefinition, BuildingId } from "../sim/types";

export const BUILDING_ORDER: BuildingId[] = [
  "greenhouse",
  "workshop",
  "expedition_gate"
];

export const BUILDINGS: Record<BuildingId, BuildingDefinition> = {
  greenhouse: {
    id: "greenhouse",
    displayName: "Greenhouse",
    shortName: "Grow",
    description: "Biomass racks, warm mist, and very suspicious herbs.",
    panelId: "greenhouse"
  },
  workshop: {
    id: "workshop",
    displayName: "Workshop",
    shortName: "Build",
    description: "Turns wet biomass into parts, expedition supplies, and better tools.",
    panelId: "workshop"
  },
  expedition_gate: {
    id: "expedition_gate",
    displayName: "Expedition Gate",
    shortName: "Gate",
    description: "Dispatches crews past the lantern line.",
    panelId: "expedition_gate"
  }
};
