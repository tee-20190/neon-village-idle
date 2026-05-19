import type { ResourceDefinition, ResourceId } from "../sim/types";

export const RESOURCE_DEFS: Record<ResourceId, ResourceDefinition> = {
  biomass: {
    id: "biomass",
    displayName: "Biomass",
    source: "Produced by the Greenhouse."
  },
  parts: {
    id: "parts",
    displayName: "Parts",
    source: "Crafted by the Workshop."
  },
  scrap: {
    id: "scrap",
    displayName: "Scrap",
    source: "Recovered from expedition routes."
  },
  supplies: {
    id: "supplies",
    displayName: "Supplies",
    source: "Crafted by the Workshop and spent on expeditions."
  },
  routeData: {
    id: "routeData",
    displayName: "Route Data",
    source: "Discovered beyond the village boundary."
  },
  blueprints: {
    id: "blueprints",
    displayName: "Blueprints",
    source: "Waterproof plans recovered from routes and pinned for departure prep."
  },
  routeMemory: {
    id: "routeMemory",
    displayName: "Route Memory",
    source: "Permanent route knowledge brought home from major expeditions."
  },
  steam: {
    id: "steam",
    displayName: "Steam",
    source: "Stored by The Pumphouse after route returns."
  },
  charge: {
    id: "charge",
    displayName: "Charge",
    source: "Minted when excess Light pressure is routed through a Major Expedition."
  }
};
