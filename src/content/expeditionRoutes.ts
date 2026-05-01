import type { RouteDefinition, RouteId } from "../sim/types";

export const ROUTE_ORDER: RouteId[] = [
  "market_alley_ruins",
  "flooded_server_farm",
  "old_arcology_door"
];

export const ROUTES: Record<RouteId, RouteDefinition> = {
  market_alley_ruins: {
    id: "market_alley_ruins",
    name: "Market Alley Ruins",
    description: "Short run past shuttered noodle stalls and vending lights.",
    durationMs: 60_000,
    cost: {
      supplies: 1
    },
    guaranteedRewards: {
      scrap: 8
    },
    chanceRewards: [
      {
        resource: "routeData",
        amount: 1,
        chance: 0.25,
        notification: "Market Alley Ruins mapped a shortcut under a sleepy sign."
      }
    ]
  },
  flooded_server_farm: {
    id: "flooded_server_farm",
    name: "Flooded Server Farm",
    description: "Cold aisles, ankle-deep water, and very stubborn memory tanks.",
    durationMs: 180_000,
    unlock: {
      resource: "scrap",
      amount: 1,
      description: "Needs scrap from a first Market Alley return."
    },
    cost: {
      supplies: 3
    },
    guaranteedRewards: {
      scrap: 24,
      routeData: 1
    },
    chanceRewards: [
      {
        resource: "blueprints",
        amount: 0.5,
        chance: 0.18,
        notification: "Flooded Server Farm coughed up a laminated blueprint shard."
      }
    ]
  },
  old_arcology_door: {
    id: "old_arcology_door",
    name: "Old Arcology Door",
    description: "A long push to a locked megastructure hatch with polite alarms.",
    durationMs: 600_000,
    unlock: {
      resource: "routeData",
      amount: 1,
      discovery: "flooded_server_farm",
      description: "Needs 1 route data or the Flooded Server Farm discovery."
    },
    cost: {
      supplies: 10
    },
    guaranteedRewards: {
      scrap: 90,
      routeData: 4
    },
    chanceRewards: [
      {
        resource: "blueprints",
        amount: 1,
        chance: 0.45,
        notification: "Old Arcology Door yielded a blueprint with bite marks."
      }
    ]
  }
};
