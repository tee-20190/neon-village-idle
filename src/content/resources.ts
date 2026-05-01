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
    source: "Rare expedition finds used for prestige-adjacent unlocks."
  },
  routeMemory: {
    id: "routeMemory",
    displayName: "Route Memory",
    source: "Permanent prestige currency from major expeditions."
  }
};
