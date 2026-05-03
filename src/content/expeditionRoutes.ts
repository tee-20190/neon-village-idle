import type { RouteDefinition, RouteId } from "../sim/types";

export const ROUTE_ORDER: RouteId[] = [
  "market_alley_ruins",
  "flooded_server_farm",
  "canal_relay_rooftops",
  "neon_drain_switchyard",
  "old_arcology_door"
];

export const ROUTES: Record<RouteId, RouteDefinition> = {
  market_alley_ruins: {
    id: "market_alley_ruins",
    name: "Market Alley Ruins",
    description: "A one-minute shakedown past shuttered noodle stalls and vending lights.",
    returnFlavor:
      "A damp courier drone skids under the awning, tape flags fluttering from its side panels.",
    firstClearIntel:
      "First-clear intel: old stall signs still point toward a dry service path into the Flooded Server Farm.",
    durationMs: 110_000,
    cost: {
      supplies: 1
    },
    guaranteedRewards: {
      scrap: 8
    },
    firstClearRewards: [{ resource: "routeData", amount: 1 }],
    chanceRewards: []
  },
  flooded_server_farm: {
    id: "flooded_server_farm",
    name: "Flooded Server Farm",
    description: "A longer salvage route through ankle-deep water and humming memory tanks.",
    returnFlavor:
      "The crew comes back smelling like ozone and old coolant, carrying labels peeled from machines that should be dead.",
    firstClearIntel:
      "First-clear intel: the server tank labels confirm the canal relay rooftops are still wired into the old route grid.",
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
      scrap: 36,
      routeData: 2
    },
    firstClearRewards: [
      { resource: "scrap", amount: 10 },
      { resource: "routeData", amount: 2 },
      { resource: "blueprints", amount: 1 }
    ],
    chanceRewards: []
  },
  canal_relay_rooftops: {
    id: "canal_relay_rooftops",
    name: "Canal Relay Rooftops",
    description:
      "A mid-length route across slick canal roofs, relay boxes, and stubborn laundry lines.",
    returnFlavor:
      "A relay drone drops onto the dock, steaming politely while its antenna blinks out a rooftop path.",
    firstClearIntel:
      "First-clear intel: canal pings line up with switchyard breaker marks, enough for the board to sketch a safer path.",
    durationMs: 240_000,
    unlock: {
      discovery: "flooded_server_farm",
      description: "Discover Flooded Server Farm."
    },
    cost: {
      supplies: 5
    },
    guaranteedRewards: {
      scrap: 36,
      routeData: 2
    },
    firstClearRewards: [{ resource: "routeData", amount: 3 }],
    chanceRewards: []
  },
  neon_drain_switchyard: {
    id: "neon_drain_switchyard",
    name: "Neon Drain Switchyard",
    description:
      "A breaker-yard route through drain tunnels, signal pylons, and ankle-deep neon runoff.",
    returnFlavor:
      "The crew returns with taped switch labels and a map that keeps trying to glow through the bag.",
    firstClearIntel:
      "First-clear intel: the switchyard map marks a clean approach to the Old Arcology Door.",
    durationMs: 380_000,
    unlock: {
      project: "map-the-switchyard",
      description: "Complete the Map the Switchyard project."
    },
    cost: {
      supplies: 5
    },
    guaranteedRewards: {
      scrap: 48,
      routeData: 4,
      blueprints: 1
    },
    firstClearRewards: [
      { resource: "blueprints", amount: 1 },
      {
        resource: "routeData",
        amount: 10,
        notification:
          "Neon Drain Switchyard reveals a cleaner path toward the Major Expedition."
      }
    ],
    chanceRewards: []
  },
  old_arcology_door: {
    id: "old_arcology_door",
    name: "Old Arcology Door",
    description: "A long push to a megastructure hatch with polite alarms.",
    returnFlavor:
      "The gate lights dim as the crew drags home a door-sized story and one alarm tone still stuck in a recorder.",
    firstClearIntel:
      "First-clear intel: the door will not open cleanly yet, but its patrol rhythm can anchor a Major Expedition.",
    durationMs: 600_000,
    unlock: {
      discovery: "neon_drain_switchyard",
      description: "Discover Neon Drain Switchyard."
    },
    cost: {
      supplies: 10
    },
    guaranteedRewards: {
      scrap: 90,
      routeData: 4,
      blueprints: 1
    },
    firstClearRewards: [{ resource: "blueprints", amount: 1 }],
    chanceRewards: []
  }
};
