import type { RouteDefinition, RouteId } from "../sim/types";

export const ROUTE_ORDER: RouteId[] = [
  "market_alley_ruins",
  "flooded_server_farm",
  "canal_relay_rooftops",
  "neon_drain_switchyard",
  "old_arcology_door",
  "signal_lantern_causeway"
];

export const ROUTES: Record<RouteId, RouteDefinition> = {
  market_alley_ruins: {
    id: "market_alley_ruins",
    name: "Market Alley Ruins",
    glyph: "R01",
    description: "A one-minute shakedown past shuttered noodle stalls and vending lights.",
    returnFlavor:
      "A damp courier drone skids under the awning, tape flags fluttering from its side panels.",
    firstClearIntel:
      "Stall-sign service arrows prove Flooded Server Farm has a dry approach; next, run it for scrap and Board-ready route data.",
    durationMs: 110_000,
    cost: {
      supplies: 1
    },
    guaranteedRewards: {
      scrap: 8
    },
    firstClearRewards: [{ resource: "routeData", amount: 1 }],
    chanceRewards: [
      {
        resource: "scrap",
        amount: 4,
        chance: 0.05,
        notification:
          "Market Alley side cache: a vending alcove coughs up usable scrap."
      }
    ]
  },
  flooded_server_farm: {
    id: "flooded_server_farm",
    name: "Flooded Server Farm",
    glyph: "R02",
    description: "A longer salvage route through ankle-deep water and humming memory tanks.",
    returnFlavor:
      "The crew comes back smelling like ozone and old coolant, carrying labels peeled from machines that should be dead.",
    firstClearIntel:
      "Server tank labels connect the farm to Canal Relay Rooftops; next, use that rooftop route to trace the switchyard grid.",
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
    chanceRewards: [
      {
        resource: "routeData",
        amount: 1,
        chance: 0.05,
        notification:
          "Server Farm side cache: a dry label strip adds a little route data."
      }
    ]
  },
  canal_relay_rooftops: {
    id: "canal_relay_rooftops",
    name: "Canal Relay Rooftops",
    glyph: "R03",
    description:
      "A mid-length route across slick canal roofs, relay boxes, and stubborn laundry lines.",
    returnFlavor:
      "A relay drone drops onto the dock, steaming politely while its antenna blinks out a rooftop path.",
    firstClearIntel:
      "Canal relay pings prove the breaker marks match Map the Switchyard; next, build that Board project to open Neon Drain Switchyard.",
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
    chanceRewards: [
      {
        resource: "scrap",
        amount: 12,
        chance: 0.05,
        notification:
          "Rooftop side cache: a relay locker still has salvageable brackets."
      }
    ]
  },
  neon_drain_switchyard: {
    id: "neon_drain_switchyard",
    name: "Neon Drain Switchyard",
    glyph: "R04",
    description:
      "A breaker-yard route through drain tunnels, signal pylons, and ankle-deep neon runoff.",
    returnFlavor:
      "The crew returns with taped switch labels and a map that keeps trying to glow through the bag.",
    firstClearIntel:
      "Switchyard breaker map connects a clean line to the Old Arcology Door; next, clear the door repeatedly for first Major Expedition readiness.",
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
    chanceRewards: [
      {
        resource: "routeData",
        amount: 2,
        chance: 0.05,
        notification:
          "Switchyard side cache: breaker tags add extra route data."
      }
    ]
  },
  old_arcology_door: {
    id: "old_arcology_door",
    name: "Old Arcology Door",
    glyph: "R05",
    description: "A long push to a megastructure hatch with polite alarms.",
    returnFlavor:
      "The gate lights dim as the crew drags home a door-sized story and one alarm tone still stuck in a recorder.",
    firstClearIntel:
      "Arcology patrol rhythm proves the door can anchor a Major Expedition; next, finish six Old Arcology Door returns to launch.",
    durationMs: 500_000,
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
    chanceRewards: [
      {
        resource: "blueprints",
        amount: 1,
        chance: 0.05,
        notification:
          "Old Door side cache: a sealed panel sketch still scans clean."
      }
    ]
  },
  signal_lantern_causeway: {
    id: "signal_lantern_causeway",
    name: "Signal Lantern Causeway",
    glyph: "R06",
    description:
      "A late route across rain-polished service spans where courier lanterns blink through old signal fog.",
    returnFlavor:
      "The crew returns with lantern glass wrapped in cable cloth and a causeway map still blinking in six patient colors.",
    firstClearIntel:
      "Causeway lantern spacing proves the old routes can branch without losing home; future 0.11 slices can turn these courier traces into denser village work.",
    durationMs: 620_000,
    unlock: {
      discovery: "old_arcology_door",
      description: "Discover Old Arcology Door."
    },
    cost: {
      supplies: 12
    },
    guaranteedRewards: {
      scrap: 84,
      routeData: 6,
      blueprints: 1
    },
    firstClearRewards: [
      { resource: "routeData", amount: 4 },
      {
        resource: "blueprints",
        amount: 1,
        notification:
          "Signal Lantern Causeway first clear: a dry service sketch folds cleanly into the Board archive."
      }
    ],
    chanceRewards: [
      {
        resource: "routeData",
        amount: 2,
        chance: 0.05,
        notification:
          "Causeway side cache: lantern timing tags add a little route data."
      }
    ]
  }
};
