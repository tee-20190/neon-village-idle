import type { RouteDefinition, RouteId } from "../sim/types";

export const SLICE_0_11A_ROUTE_IDS = [
  "mirror_lane_underpass",
  "stormglass_transit_yard",
  "aqueduct_signal_spine",
  "blackout_market_roofs",
  "civic_pumpworks_gallery"
] as const satisfies readonly RouteId[];

export const SLICE_0_11C_ROUTE_IDS = [
  "sump_orchard_walkway",
  "kettle_bridge_service",
  "lamplit_ticket_hall",
  "dripline_observatory_steps",
  "north_pump_causeway"
] as const satisfies readonly RouteId[];

export const STARTER_ROUTE_IDS = [
  "market_alley_ruins",
  "rooftop_scrapline",
  "flooded_server_farm"
] as const satisfies readonly RouteId[];

export const ROUTE_ORDER: RouteId[] = [
  "market_alley_ruins",
  "flooded_server_farm",
  "canal_relay_rooftops",
  "neon_drain_switchyard",
  "old_arcology_door",
  "signal_lantern_causeway",
  ...SLICE_0_11A_ROUTE_IDS,
  ...SLICE_0_11C_ROUTE_IDS
];

const STARTER_ROUTE_ID_SET: ReadonlySet<RouteId> = new Set(STARTER_ROUTE_IDS);

export const ALL_ROUTE_IDS: readonly RouteId[] = [
  ...STARTER_ROUTE_IDS,
  ...ROUTE_ORDER.filter((routeId) => !STARTER_ROUTE_ID_SET.has(routeId))
];

export const ROUTES: Record<RouteId, RouteDefinition> = {
  market_alley_ruins: {
    id: "market_alley_ruins",
    name: "Market Alley Ruins",
    glyph: "R01",
    description: "A fast opening shakedown past shuttered noodle stalls and vending lights.",
    returnFlavor:
      "A damp courier drone skids under the awning, tape flags fluttering from its side panels.",
    firstClearIntel:
      "Stall-sign service arrows prove Flooded Server Farm has a dry approach; next, chase Skylights while Flooded Server Farm offers richer salvage.",
    durationMs: 60_000,
    cost: {
      supplies: 1
    },
    guaranteedRewards: {
      scrap: 8
    },
    firstClearRewards: [
      { resource: "scrap", amount: 20 },
      { resource: "routeData", amount: 1 }
    ],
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
  rooftop_scrapline: {
    id: "rooftop_scrapline",
    name: "Rooftop Scrapline",
    glyph: "R1B",
    description:
      "A slower starter route across awnings, antenna braces, and fuller dry-ish scrap baskets.",
    returnFlavor:
      "A rooftop runner drops in with tied scrap bundles and one smugly dry parts pouch.",
    firstClearIntel:
      "Scrapline awning marks prove the Commons has more than one safe first route; next, spend the salvage toward Skylights.",
    durationMs: 90_000,
    cost: {
      supplies: 2
    },
    guaranteedRewards: {
      scrap: 13
    },
    firstClearRewards: [
      { resource: "scrap", amount: 24 },
      { resource: "parts", amount: 1 },
      { resource: "routeData", amount: 1 }
    ],
    chanceRewards: [
      {
        resource: "scrap",
        amount: 6,
        chance: 0.05,
        notification:
          "Rooftop Scrapline side cache: an awning basket still has usable brackets."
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
      description: "Available after a starter route brings back scrap."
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
      supplies: 3
    },
    guaranteedRewards: {
      scrap: 36,
      routeData: 2
    },
    firstClearRewards: [
      { resource: "scrap", amount: 25 },
      { resource: "routeData", amount: 3 },
      { resource: "blueprints", amount: 1 }
    ],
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
      "Causeway lantern spacing proves the old routes can branch without losing home; courier traces point toward denser village work beyond the rainline.",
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
  },
  mirror_lane_underpass: {
    id: "mirror_lane_underpass",
    name: "Mirror Lane Underpass",
    glyph: "R07",
    description:
      "A post-causeway crawl through tiled service lanes where the water reflects old guide arrows twice.",
    returnFlavor:
      "The crew comes home with mirror-tile braces and a route sketch that only lines up when held under dry light.",
    firstClearIntel:
      "Mirror Lane braces prove the causeway can branch safely; next, follow transit-yard rain shelters beyond the underpass.",
    durationMs: 680_000,
    unlock: {
      discovery: "signal_lantern_causeway",
      description: "Discover Signal Lantern Causeway."
    },
    cost: {
      supplies: 13
    },
    guaranteedRewards: {
      scrap: 90,
      routeData: 7,
      blueprints: 1
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 4,
        notification:
          "Mirror Lane first clear: doubled service arrows become usable route data."
      }
    ],
    chanceRewards: [
      {
        resource: "scrap",
        amount: 20,
        chance: 0.05,
        notification:
          "Mirror Lane side cache: brace plates shake loose from a tiled alcove."
      }
    ]
  },
  stormglass_transit_yard: {
    id: "stormglass_transit_yard",
    name: "Stormglass Transit Yard",
    glyph: "R08",
    description:
      "A rain-shelter route through old transit bays, cracked stormglass, and timetable boards that still hum.",
    returnFlavor:
      "The transit crew returns with stormglass chips, shelter marks, and one timetable that keeps correcting itself.",
    firstClearIntel:
      "Stormglass bay timings prove the Aqueduct Signal Spine can route high water; next, trace the signal gutters upstream.",
    durationMs: 760_000,
    unlock: {
      discovery: "mirror_lane_underpass",
      description: "Discover Mirror Lane Underpass."
    },
    cost: {
      supplies: 14
    },
    guaranteedRewards: {
      scrap: 102,
      routeData: 7,
      blueprints: 1
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 5,
        notification:
          "Stormglass Transit Yard first clear: dry departure slots join the route board."
      }
    ],
    chanceRewards: [
      {
        resource: "routeData",
        amount: 2,
        chance: 0.05,
        notification:
          "Transit Yard side cache: a shelter timetable adds extra route data."
      }
    ]
  },
  aqueduct_signal_spine: {
    id: "aqueduct_signal_spine",
    name: "Aqueduct Signal Spine",
    glyph: "R09",
    description:
      "A high-water route along aqueduct ribs, signal gutters, and relay plates that keep blinking upstream.",
    returnFlavor:
      "The aqueduct crew drips into the gate with gutter rubbings and a signal spine map folded around a dry battery.",
    firstClearIntel:
      "Aqueduct signal rubrics connect cleanly to market roof awnings; next, scout the blackout blocks from sheltered signs.",
    durationMs: 840_000,
    unlock: {
      discovery: "stormglass_transit_yard",
      description: "Discover Stormglass Transit Yard."
    },
    cost: {
      supplies: 15
    },
    guaranteedRewards: {
      scrap: 108,
      routeData: 8,
      blueprints: 1
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 5,
        notification:
          "Aqueduct Signal Spine first clear: route rubrics dry flat on the Board."
      },
      { resource: "blueprints", amount: 1 }
    ],
    chanceRewards: [
      {
        resource: "blueprints",
        amount: 1,
        chance: 0.05,
        notification:
          "Aqueduct side cache: a gutter bracket pattern still scans as a blueprint."
      }
    ]
  },
  blackout_market_roofs: {
    id: "blackout_market_roofs",
    name: "Blackout Market Roofs",
    glyph: "R10",
    description:
      "A roofline run across dark market blocks, pinned awnings, and signs that only light when stepped around.",
    returnFlavor:
      "The roof crew comes back with awning pins, ledger strips, and a better opinion of quiet rooftops.",
    firstClearIntel:
      "Blackout Market ledgers prove the pumpworks gallery can be pressure-safe; next, read the civic valve tags before the water rises.",
    durationMs: 920_000,
    unlock: {
      discovery: "aqueduct_signal_spine",
      description: "Discover Aqueduct Signal Spine."
    },
    cost: {
      supplies: 16
    },
    guaranteedRewards: {
      scrap: 124,
      routeData: 8,
      blueprints: 1
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 6,
        notification:
          "Blackout Market Roofs first clear: awning ledgers turn into shelter math."
      }
    ],
    chanceRewards: [
      {
        resource: "scrap",
        amount: 24,
        chance: 0.05,
        notification:
          "Blackout Market side cache: awning brackets come home as dry scrap."
      }
    ]
  },
  civic_pumpworks_gallery: {
    id: "civic_pumpworks_gallery",
    name: "Civic Pumpworks Gallery",
    glyph: "R11",
    description:
      "A long pressure-gallery route past civic pumps, valve tags, and water gauges that do not like visitors.",
    returnFlavor:
      "The pumpworks crew returns with valve tags clipped to every sleeve and a pressure map nobody wants near soup.",
    firstClearIntel:
      "Pumpworks pressure notes prove backwash can be planned around; next, file the pressure map before harder condition runs.",
    durationMs: 1_020_000,
    unlock: {
      discovery: "blackout_market_roofs",
      description: "Discover Blackout Market Roofs."
    },
    cost: {
      supplies: 18
    },
    guaranteedRewards: {
      scrap: 138,
      routeData: 9,
      blueprints: 2
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 6,
        notification:
          "Civic Pumpworks Gallery first clear: pressure notes become route board evidence."
      },
      { resource: "blueprints", amount: 1 }
    ],
    chanceRewards: [
      {
        resource: "routeData",
        amount: 3,
        chance: 0.05,
        notification:
          "Pumpworks side cache: a valve tag ledger adds extra route data."
      }
    ]
  },
  sump_orchard_walkway: {
    id: "sump_orchard_walkway",
    name: "Sump Orchard Walkway",
    glyph: "R12",
    description:
      "A wet planter-pump route through sump orchards, mossed railings, and fruit tags nobody eats from.",
    returnFlavor:
      "The orchard crew comes back with pump stakes, root labels, and a rain bucket that insists it is evidence.",
    firstClearIntel:
      "Sump orchard waterlists prove late overflow can be measured; next, trace the crosswind service bridge.",
    durationMs: 1_080_000,
    unlock: {
      discovery: "civic_pumpworks_gallery",
      description: "Discover Civic Pumpworks Gallery."
    },
    cost: {
      supplies: 19
    },
    guaranteedRewards: {
      scrap: 144,
      routeData: 10,
      blueprints: 2
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 6,
        notification:
          "Sump Orchard first clear: overflow stake notes dry into usable route data."
      }
    ],
    chanceRewards: [
      {
        resource: "scrap",
        amount: 28,
        chance: 0.05,
        notification:
          "Sump Orchard side cache: planter braces come home as dry scrap."
      }
    ]
  },
  kettle_bridge_service: {
    id: "kettle_bridge_service",
    name: "Kettle Bridge Service",
    glyph: "R13",
    description:
      "A crosswind bridge route under kettle vents, service hooks, and loose cable awnings.",
    returnFlavor:
      "The bridge crew returns with brace notes tied in pairs so the wind cannot rearrange the point.",
    firstClearIntel:
      "Kettle Bridge brace notes prove the crosswind route can hold; next, follow the old ticket hall lights.",
    durationMs: 1_140_000,
    unlock: {
      discovery: "sump_orchard_walkway",
      description: "Discover Sump Orchard Walkway."
    },
    cost: {
      supplies: 20
    },
    guaranteedRewards: {
      scrap: 154,
      routeData: 10,
      blueprints: 2
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 7,
        notification:
          "Kettle Bridge first clear: brace notes stop shaking long enough to file."
      }
    ],
    chanceRewards: [
      {
        resource: "blueprints",
        amount: 1,
        chance: 0.05,
        notification:
          "Kettle Bridge side cache: a service-hook pattern still scans as a blueprint."
      }
    ]
  },
  lamplit_ticket_hall: {
    id: "lamplit_ticket_hall",
    name: "Lamplit Ticket Hall",
    glyph: "R14",
    description:
      "A route through a drowned transit hall where lamplight catches ticket stubs in the grout.",
    returnFlavor:
      "The ticket crew returns with stub bundles, a working date punch, and too many opinions about queue ropes.",
    firstClearIntel:
      "Ticket Hall stub indexes connect to observatory rainmark timestamps; next, climb the dripline steps.",
    durationMs: 1_210_000,
    unlock: {
      discovery: "kettle_bridge_service",
      description: "Discover Kettle Bridge Service."
    },
    cost: {
      supplies: 21
    },
    guaranteedRewards: {
      scrap: 164,
      routeData: 11,
      blueprints: 2
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 7,
        notification:
          "Ticket Hall first clear: stub dates become a dry departure index."
      }
    ],
    chanceRewards: [
      {
        resource: "routeData",
        amount: 4,
        chance: 0.05,
        notification:
          "Ticket Hall side cache: a date-punch strip adds extra route data."
      }
    ]
  },
  dripline_observatory_steps: {
    id: "dripline_observatory_steps",
    name: "Dripline Observatory Steps",
    glyph: "R15",
    description:
      "A steep route past old observation steps, rain gauges, and sky maps turned into waterproof lies.",
    returnFlavor:
      "The observatory crew returns with rainmark rubbings and a gauge needle wrapped like a bookmark.",
    firstClearIntel:
      "Observatory rain logs connect to the north pump causeway roll; next, seal the final causeway edge.",
    durationMs: 1_300_000,
    unlock: {
      discovery: "lamplit_ticket_hall",
      description: "Discover Lamplit Ticket Hall."
    },
    cost: {
      supplies: 22
    },
    guaranteedRewards: {
      scrap: 172,
      routeData: 12,
      blueprints: 2
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 8,
        notification:
          "Observatory first clear: rainmark logs become a route instead of weather."
      },
      { resource: "blueprints", amount: 1 }
    ],
    chanceRewards: [
      {
        resource: "routeData",
        amount: 4,
        chance: 0.05,
        notification:
          "Observatory side cache: a gauge ledger adds extra route data."
      }
    ]
  },
  north_pump_causeway: {
    id: "north_pump_causeway",
    name: "North Pump Causeway",
    glyph: "R16",
    description:
      "The final Rainline Commons density route: a long pump causeway with sealant tags and patient alarms.",
    returnFlavor:
      "The north pump crew comes home with causeway rolls tucked under sealant cloth and one alarm politely retired.",
    firstClearIntel:
      "North Pump Causeway roll proves Rainline Commons has a dry edge; next, file the causeway roll before Drops work.",
    durationMs: 1_420_000,
    unlock: {
      discovery: "dripline_observatory_steps",
      description: "Discover Dripline Observatory Steps."
    },
    cost: {
      supplies: 24
    },
    guaranteedRewards: {
      scrap: 188,
      routeData: 13,
      blueprints: 3
    },
    firstClearRewards: [
      {
        resource: "routeData",
        amount: 8,
        notification:
          "North Pump first clear: the causeway roll pins the last lower-bound route note."
      },
      { resource: "blueprints", amount: 1 }
    ],
    chanceRewards: [
      {
        resource: "blueprints",
        amount: 1,
        chance: 0.05,
        notification:
          "North Pump side cache: a sealant pattern still scans as a blueprint."
      }
    ]
  }
};
