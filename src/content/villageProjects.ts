import type { ProjectDefinition, VillageProjectId } from "../sim/types";

export const SLICE_0_11A_PROJECT_IDS = [
  "brace-mirror-lane-underpass",
  "tune-transit-yard-beacons",
  "fit-aqueduct-signal-gutters",
  "pin-blackout-market-awnings",
  "restore-pumpworks-gallery-valves"
] as const satisfies readonly VillageProjectId[];

export const SLICE_0_11C_PROJECT_IDS = [
  "stake-sump-orchard-walkway",
  "brace-kettle-bridge-service",
  "sort-ticket-hall-stubs",
  "calibrate-observatory-rainmarks",
  "seal-north-pump-causeway"
] as const satisfies readonly VillageProjectId[];

export const PROJECT_ORDER: VillageProjectId[] = [
  "patch-glowhouse-skylights",
  "rig-lantern-gate-beacon",
  "map-the-switchyard",
  "archive-departure-plans",
  "tune-causeway-wind-chimes",
  ...SLICE_0_11A_PROJECT_IDS,
  ...SLICE_0_11C_PROJECT_IDS
];

export const PROJECTS: Record<VillageProjectId, ProjectDefinition> = {
  "patch-glowhouse-skylights": {
    id: "patch-glowhouse-skylights",
    name: "Patch Glowhouse Skylights",
    shortName: "Skylights",
    role: "Home upgrade",
    boardPurpose:
      "Home upgrade: raises Glowhouse biomass output so the commons can fund route supplies and later board work faster.",
    description:
      "Seal the warm glass seams and fit recovered skylight panels so the Glowhouse can work through heavier rain.",
    completionFeedLine:
      "Glowhouse skylights patched: warmer panes are throwing dry amber light across the growing rows.",
    unlock: {
      routeId: "market_alley_ruins",
      routeIds: [
        "market_alley_ruins",
        "rooftop_scrapline",
        "flooded_server_farm"
      ],
      routeCompletions: 1,
      description: "Clear any starter route once."
    },
    cost: [
      { resource: "scrap", amount: 50 },
      { resource: "biomass", amount: 600 }
    ],
    effects: [
      "Biomass production is 10% higher.",
      "Adds patched skylights to the Glowhouse."
    ]
  },
  "rig-lantern-gate-beacon": {
    id: "rig-lantern-gate-beacon",
    name: "Rig Lantern Gate Beacon",
    shortName: "Beacon",
    role: "Expedition upgrade",
    boardPurpose:
      "Expedition upgrade: shortens every route timer, making repeated Switchyard and Old Door clears less punishing.",
    description:
      "Mount a waterproof relay above the Lantern Gate and point crews toward rooftop canal signals.",
    completionFeedLine:
      "Lantern Gate beacon rigged: route timers now run on cleaner signal instead of guesswork.",
    unlock: {
      project: "patch-glowhouse-skylights",
      description: "Complete Patch Glowhouse Skylights."
    },
    cost: [
      { resource: "scrap", amount: 70 },
      { resource: "routeData", amount: 10 }
    ],
    effects: [
      "Expeditions are 10% faster.",
      "Adds a beacon pulse to the Lantern Gate."
    ]
  },
  "map-the-switchyard": {
    id: "map-the-switchyard",
    name: "Map the Switchyard",
    shortName: "Switchyard",
    role: "Route unlock",
    boardPurpose:
      "Route unlock: turns canal relay intel into the Neon Drain Switchyard route, which points directly at the Old Arcology Door.",
    description:
      "Turn canal relay pings into a dry-foot route map through the old switchyard breakers.",
    completionFeedLine:
      "Switchyard map pinned: the commons board now marks the Neon Drain route in bright waterproof ink.",
    unlock: {
      project: "rig-lantern-gate-beacon",
      description: "Complete Rig Lantern Gate Beacon."
    },
    cost: [
      { resource: "scrap", amount: 80 },
      { resource: "routeData", amount: 10 }
    ],
    effects: [
      "Unlocks the Neon Drain Switchyard route.",
      "Adds switchyard markings to the commons board."
    ],
    unlocksRoute: "neon_drain_switchyard"
  },
  "archive-departure-plans": {
    id: "archive-departure-plans",
    name: "Archive Departure Plans",
    shortName: "Archive",
    role: "Major Expedition prep",
    boardPurpose:
      "Major Expedition prep: converts stored maps and blueprint notes into bonus route memory on the next Major Expedition return.",
    description:
      "File dry maps, labeled batteries, blueprint notes, and one emotionally suspicious snack for the major expedition push.",
    completionFeedLine:
      "Departure plans archived: waterproof magnets hold the route plan where the whole commons can see the reward.",
    unlock: {
      project: "map-the-switchyard",
      description: "Complete Map the Switchyard."
    },
    cost: [
      { resource: "blueprints", amount: 2 },
      { resource: "routeData", amount: 75 }
    ],
    effects: [
      "Major expeditions gain 2 extra route memory.",
      "Adds an archive terminal near the project board."
    ]
  },
  "tune-causeway-wind-chimes": {
    id: "tune-causeway-wind-chimes",
    name: "Tune Causeway Wind Chimes",
    shortName: "Chimes",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: tunes signal lanterns into a chime line so courier returns carry a little more route memory home.",
    description:
      "String old lantern glass and switchyard wire into wind chimes along the causeway, then tune them to the night signal pattern.",
    completionFeedLine:
      "Causeway chimes tuned: every returning crew now hears home before they see it, and brings back a little more route memory.",
    unlock: {
      routeId: "signal_lantern_causeway",
      routeCompletions: 1,
      description: "Clear Signal Lantern Causeway once."
    },
    cost: [
      { resource: "scrap", amount: 110 },
      { resource: "routeData", amount: 14 }
    ],
    effects: [
      "Expedition route data yield is 5% higher.",
      "Hangs lantern-glass wind chimes near the Lantern Gate."
    ]
  },
  "brace-mirror-lane-underpass": {
    id: "brace-mirror-lane-underpass",
    name: "Brace Mirror Lane Underpass",
    shortName: "Mirror Braces",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: turns Mirror Lane's double-reflection route notes into stable underpass braces the gate crew can label.",
    description:
      "Bolt recovered mirror-lane plates under the service tiles and mark which reflections lie.",
    completionFeedLine:
      "Mirror Lane braces set: the underpass route now has labeled supports instead of lucky guesses.",
    unlock: {
      routeId: "mirror_lane_underpass",
      routeCompletions: 1,
      description: "Clear Mirror Lane Underpass once."
    },
    cost: [
      { resource: "scrap", amount: 130 },
      { resource: "routeData", amount: 20 }
    ],
    effects: [
      "Adds brace labels to the underpass route notes.",
      "Adds a text-only underpass brace marker to the village."
    ]
  },
  "tune-transit-yard-beacons": {
    id: "tune-transit-yard-beacons",
    name: "Tune Transit Yard Beacons",
    shortName: "Transit Beacons",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: tunes stormglass shelter beacons so late-route crews can read departure slots in the rain.",
    description:
      "Wire stormglass shards into quiet beacon tags and set them against the old timetable rhythm.",
    completionFeedLine:
      "Transit yard beacons tuned: the route board now marks dry shelter slots in careful green text.",
    unlock: {
      routeId: "stormglass_transit_yard",
      routeCompletions: 1,
      description: "Clear Stormglass Transit Yard once."
    },
    cost: [
      { resource: "scrap", amount: 150 },
      { resource: "routeData", amount: 24 }
    ],
    effects: [
      "Adds transit beacon labels to the route board.",
      "Adds a text-only stormglass beacon marker to the village."
    ]
  },
  "fit-aqueduct-signal-gutters": {
    id: "fit-aqueduct-signal-gutters",
    name: "Fit Aqueduct Signal Gutters",
    shortName: "Aqueduct Gutters",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: converts aqueduct signal rubrics into gutter labels crews can read before water climbs.",
    description:
      "Fit narrow gutters along the signal-spine sketches and paint the safe-flow marks in dry ink.",
    completionFeedLine:
      "Aqueduct signal gutters fitted: the Board stops treating high water like a surprise.",
    unlock: {
      routeId: "aqueduct_signal_spine",
      routeCompletions: 1,
      description: "Clear Aqueduct Signal Spine once."
    },
    cost: [
      { resource: "scrap", amount: 170 },
      { resource: "routeData", amount: 28 },
      { resource: "blueprints", amount: 1 }
    ],
    effects: [
      "Adds aqueduct gutter labels to route planning.",
      "Adds a text-only aqueduct gutter marker to the village."
    ]
  },
  "pin-blackout-market-awnings": {
    id: "pin-blackout-market-awnings",
    name: "Pin Blackout Market Awnings",
    shortName: "Market Awnings",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: pins blackout-market awning paths so sheltered supply scouting has a remembered lane.",
    description:
      "Sort the awning brackets, mark which roof signs still hold, and pin the dry market lane on the Board.",
    completionFeedLine:
      "Blackout Market awnings pinned: the commons has a sheltered route label for the next ugly rain.",
    unlock: {
      routeId: "blackout_market_roofs",
      routeCompletions: 1,
      description: "Clear Blackout Market Roofs once."
    },
    cost: [
      { resource: "scrap", amount: 190 },
      { resource: "routeData", amount: 32 },
      { resource: "blueprints", amount: 1 }
    ],
    effects: [
      "Adds awning labels to blackout-market route notes.",
      "Adds a text-only market awning marker to the village."
    ]
  },
  "restore-pumpworks-gallery-valves": {
    id: "restore-pumpworks-gallery-valves",
    name: "Restore Pumpworks Gallery Valves",
    shortName: "Pumpworks Valves",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: turns pumpworks pressure tags into valve labels the village can trust before later conditions.",
    description:
      "Clean civic valve tags, line them up with the pressure map, and hang the safe-turn order by the Board.",
    completionFeedLine:
      "Pumpworks valves restored: pressure tags now sit where crews can read them before the water argues.",
    unlock: {
      routeId: "civic_pumpworks_gallery",
      routeCompletions: 1,
      description: "Clear Civic Pumpworks Gallery once."
    },
    cost: [
      { resource: "scrap", amount: 220 },
      { resource: "routeData", amount: 38 },
      { resource: "blueprints", amount: 2 }
    ],
    effects: [
      "Adds valve labels to pumpworks route planning.",
      "Adds a text-only pumpworks valve marker to the village."
    ]
  },
  "stake-sump-orchard-walkway": {
    id: "stake-sump-orchard-walkway",
    name: "Stake Sump Orchard Walkway",
    shortName: "Orchard Stakes",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: turns sump orchard waterlists into stable overflow stakes crews can read in the rain.",
    description:
      "Hammer dry stakes beside the orchard pump path and paint each overflow mark twice.",
    completionFeedLine:
      "Sump Orchard stakes set: overflow notes now stand upright instead of floating downstream.",
    unlock: {
      routeId: "sump_orchard_walkway",
      routeCompletions: 1,
      description: "Clear Sump Orchard Walkway once."
    },
    cost: [
      { resource: "scrap", amount: 240 },
      { resource: "routeData", amount: 44 },
      { resource: "blueprints", amount: 2 }
    ],
    effects: [
      "Adds sump orchard stake labels to late-route planning.",
      "Adds a text-only orchard stake marker to the village."
    ]
  },
  "brace-kettle-bridge-service": {
    id: "brace-kettle-bridge-service",
    name: "Brace Kettle Bridge Service",
    shortName: "Kettle Braces",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: anchors crosswind bridge notes so crews can stage supplies without guessing.",
    description:
      "Bolt service hooks into paired bridge braces and tag the side that faces the rain.",
    completionFeedLine:
      "Kettle Bridge braces set: the Board keeps its crosswind notes clipped in the right order.",
    unlock: {
      routeId: "kettle_bridge_service",
      routeCompletions: 1,
      description: "Clear Kettle Bridge Service once."
    },
    cost: [
      { resource: "scrap", amount: 260 },
      { resource: "routeData", amount: 50 },
      { resource: "blueprints", amount: 2 }
    ],
    effects: [
      "Adds kettle bridge brace labels to route planning.",
      "Adds a text-only bridge brace marker to the village."
    ]
  },
  "sort-ticket-hall-stubs": {
    id: "sort-ticket-hall-stubs",
    name: "Sort Ticket Hall Stubs",
    shortName: "Ticket Stubs",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: sorts ticket-hall stub dates into a departure index for later condition work.",
    description:
      "Dry the ticket stubs, punch the useful dates, and pin the queue order by the Board.",
    completionFeedLine:
      "Ticket Hall stubs sorted: the commons can read late departures without squinting at wet paper.",
    unlock: {
      routeId: "lamplit_ticket_hall",
      routeCompletions: 1,
      description: "Clear Lamplit Ticket Hall once."
    },
    cost: [
      { resource: "scrap", amount: 285 },
      { resource: "routeData", amount: 56 },
      { resource: "blueprints", amount: 2 }
    ],
    effects: [
      "Adds ticket-stub labels to archive planning.",
      "Adds a text-only ticket-stub sorter marker to the village."
    ]
  },
  "calibrate-observatory-rainmarks": {
    id: "calibrate-observatory-rainmarks",
    name: "Calibrate Observatory Rainmarks",
    shortName: "Rainmarks",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: turns observatory gauges into calibrated rainmark labels for high-water runs.",
    description:
      "Line up gauge needles, sky-map scraps, and wet-step measurements until the rain tells one story.",
    completionFeedLine:
      "Observatory rainmarks calibrated: the Board can now tell downpour from bad handwriting.",
    unlock: {
      routeId: "dripline_observatory_steps",
      routeCompletions: 1,
      description: "Clear Dripline Observatory Steps once."
    },
    cost: [
      { resource: "scrap", amount: 310 },
      { resource: "routeData", amount: 64 },
      { resource: "blueprints", amount: 3 }
    ],
    effects: [
      "Adds observatory rainmark labels to route planning.",
      "Adds a text-only observatory rainmark marker to the village."
    ]
  },
  "seal-north-pump-causeway": {
    id: "seal-north-pump-causeway",
    name: "Seal North Pump Causeway",
    shortName: "North Pump",
    role: "Route upgrade",
    boardPurpose:
      "Route upgrade: seals the final lower-bound causeway notes so they remain Rainline Commons work, not a new region.",
    description:
      "Brush sealant over pump-causeway rolls and hang the readable copy under the archive lip.",
    completionFeedLine:
      "North Pump causeway sealed: the first Rainline Commons density map now has a dry edge.",
    unlock: {
      routeId: "north_pump_causeway",
      routeCompletions: 1,
      description: "Clear North Pump Causeway once."
    },
    cost: [
      { resource: "scrap", amount: 340 },
      { resource: "routeData", amount: 72 },
      { resource: "blueprints", amount: 3 }
    ],
    effects: [
      "Adds north pump causeway rolls to the archive edge.",
      "Adds a text-only north pump sealant marker to the village."
    ]
  }
};
