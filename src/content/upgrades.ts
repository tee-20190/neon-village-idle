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
    displayName: "Warmer Grow Lights",
    description: "Adds 1 biomass/sec. The racks glow brighter and fill faster.",
    baseCosts: [{ resource: "biomass", amount: 25 }],
    costGrowth: 1.55
  },
  recycled_tooling: {
    displayName: "Recycled Tooling",
    description: "Reduces the biomass needed for each part pressed at the bench.",
    baseCosts: [{ resource: "parts", amount: 12 }],
    costGrowth: 1.62
  },
  drone_packing: {
    displayName: "Padded Drone Packs",
    description: "Increases expedition rewards by helping crews bring more home.",
    baseCosts: [
      { resource: "parts", amount: 18 },
      { resource: "supplies", amount: 6 }
    ],
    costGrowth: 1.7
  },
  village_routing_terminal: {
    displayName: "Rainline Routing Terminal",
    description: "Shortens expedition timers with better route planning.",
    baseCosts: [
      { resource: "routeData", amount: 2 },
      { resource: "parts", amount: 20 }
    ],
    costGrowth: 1.65
  }
};
