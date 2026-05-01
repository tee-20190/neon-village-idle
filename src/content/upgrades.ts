import type { Cost, UpgradeId } from "../sim/types";

export const UPGRADE_DEFS: Record<
  UpgradeId,
  {
    displayName: string;
    description: string;
    baseCosts: Cost[];
    costGrowth: number;
    maxLevel?: number;
  }
> = {
  better_grow_lights: {
    displayName: "Better Grow Lights",
    description: "Adds 1 biomass/sec to passive greenhouse production.",
    baseCosts: [{ resource: "biomass", amount: 25 }],
    costGrowth: 1.55
  },
  recycled_tooling: {
    displayName: "Recycled Tooling",
    description: "Reduces biomass required for each part.",
    baseCosts: [{ resource: "parts", amount: 12 }],
    costGrowth: 1.62
  },
  drone_packing: {
    displayName: "Drone Packing",
    description: "Increases expedition rewards.",
    baseCosts: [
      { resource: "parts", amount: 18 },
      { resource: "supplies", amount: 6 }
    ],
    costGrowth: 1.7
  },
  village_routing_terminal: {
    displayName: "Village Routing Terminal",
    description: "Improves expedition speed and route planning.",
    baseCosts: [
      { resource: "routeData", amount: 2 },
      { resource: "parts", amount: 20 }
    ],
    costGrowth: 1.65
  }
};
