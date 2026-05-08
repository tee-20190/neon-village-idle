import type {
  RainlineConditionDefinition,
  RainlineConditionId,
  SignalArchiveRecordDefinition,
  SignalArchiveRecordId
} from "../sim/types";

export const SIGNAL_ARCHIVE_ORDER = [
  "rainline_markers",
  "dry_map_index",
  "gate_timing_notes",
  "switchyard_records",
  "condition_ledger",
  "ration_schedule",
  "floodplain_notches",
  "backup_beacon_protocol",
  "causeway_branch_index",
  "mirror_lane_bracing_notes",
  "stormglass_departure_slots",
  "aqueduct_signal_rubrics",
  "blackout_market_ledgers",
  "pumpworks_pressure_map",
  "primer_glyph_rubbing",
  "seal_carving_index",
  "glowhouse_seed_rainbook",
  "dockhand_return_notches",
  "archive_margin_stampbook",
  "sump_orchard_waterlist",
  "kettle_bridge_brace_notes",
  "ticket_hall_stub_index",
  "observatory_rainlog",
  "north_pump_causeway_roll"
] as const satisfies SignalArchiveRecordId[];

export const SLICE_0_11B_SIGNAL_ARCHIVE_RECORD_IDS = [
  "primer_glyph_rubbing",
  "seal_carving_index",
  "glowhouse_seed_rainbook",
  "dockhand_return_notches",
  "archive_margin_stampbook"
] as const satisfies SignalArchiveRecordId[];

export const SLICE_0_11C_SIGNAL_ARCHIVE_RECORD_IDS = [
  "sump_orchard_waterlist",
  "kettle_bridge_brace_notes",
  "ticket_hall_stub_index",
  "observatory_rainlog",
  "north_pump_causeway_roll"
] as const satisfies SignalArchiveRecordId[];

export const RAINLINE_CONDITION_ORDER = [
  "switchyard_blackout",
  "thin_supplies",
  "flood_season",
  "no_beacon_run",
  "mirror_lane_echoes",
  "pumpworks_backwash",
  "primer_fog",
  "seal_weight",
  "orchard_overflow",
  "bridge_crosswind",
  "ticket_static",
  "observatory_downpour"
] as const satisfies RainlineConditionId[];

export const SLICE_0_11B_RAINLINE_CONDITION_IDS = [
  "primer_fog",
  "seal_weight"
] as const satisfies RainlineConditionId[];

export const SLICE_0_11C_RAINLINE_CONDITION_IDS = [
  "orchard_overflow",
  "bridge_crosswind",
  "ticket_static",
  "observatory_downpour"
] as const satisfies RainlineConditionId[];

export const SIGNAL_ARCHIVE_COPY = {
  eyebrow: "Signal Archive",
  title: "Signal Archive",
  intro:
    "A compact map of recovered route signals. Spend route memory, blueprints, and current-run route data here so repeated clears turn into permanent planning.",
  currentLabel: "Archive records"
} as const;

export const RAINLINE_CONDITIONS_COPY = {
  eyebrow: "Rainline Conditions",
  title: "Rainline Conditions",
  intro:
    "Optional constrained departures. Conditions change the route plan for one run and pay out when a Major Expedition returns."
} as const;

export const SIGNAL_ARCHIVE_EFFECTS = {
  rainlineMarkersFlatRouteMemory: 2,
  rainlineMarkersLifetimeClearsPerMemory: 20,
  gateTimingSupplyTargetBonus: 10,
  switchyardBlackoutRequiredSwitchyardClears: 3,
  switchyardBlackoutRouteMemoryReward: 3,
  thinSuppliesSupplyMultiplier: 1.5,
  thinSuppliesRouteMemoryReward: 4,
  floodSeasonDurationMultiplier: 1.25,
  floodSeasonRouteDataMultiplier: 1.25,
  floodSeasonRouteMemoryReward: 5,
  noBeaconRunRouteMemoryReward: 4,
  conditionLedgerRouteMemoryPerCondition: 1,
  rationScheduleSupplyTargetBonus: 10,
  floodplainNotchesRouteDataMultiplier: 1.1,
  backupBeaconProtocolSpeedBonus: 0.05,
  mirrorLaneEchoesSupplyMultiplier: 1.15,
  mirrorLaneEchoesRouteMemoryReward: 3,
  pumpworksBackwashDurationMultiplier: 1.12,
  pumpworksBackwashRouteDataMultiplier: 1.12,
  pumpworksBackwashRouteMemoryReward: 5,
  primerFogDurationMultiplier: 1.04,
  primerFogRouteDataMultiplier: 1.04,
  primerFogRouteMemoryReward: 4,
  sealWeightSupplyMultiplier: 1.06,
  sealWeightRouteMemoryReward: 4,
  orchardOverflowSupplyMultiplier: 1.05,
  orchardOverflowRouteMemoryReward: 4,
  bridgeCrosswindDurationMultiplier: 1.05,
  bridgeCrosswindRouteMemoryReward: 4,
  ticketStaticRouteDataMultiplier: 1.05,
  ticketStaticRouteMemoryReward: 4,
  observatoryDownpourDurationMultiplier: 1.08,
  observatoryDownpourRouteDataMultiplier: 1.08,
  observatoryDownpourRouteMemoryReward: 5
} as const;

export const SIGNAL_ARCHIVE_RECORDS: Record<
  SignalArchiveRecordId,
  SignalArchiveRecordDefinition
> = {
  rainline_markers: {
    id: "rainline_markers",
    name: "Rainline Markers",
    description:
      "Permanent pins for the places crews can now find without arguing with the rain.",
    effect:
      "Major Expedition route-memory rewards gain a flat bonus and later add value from lifetime route clears.",
    cost: [{ resource: "routeMemory", amount: 2 }],
    requires: {
      prestigeRuns: 1,
      routeIntel: ["market_alley_ruins", "flooded_server_farm"]
    }
  },
  dry_map_index: {
    id: "dry_map_index",
    name: "Dry Map Index",
    description:
      "A waterproof route index that turns recovered first-clear intel into a readiness map.",
    effect:
      "The Major Expedition plan names Archive-backed readiness and keeps route-data and blueprint paths visible after the first return.",
    cost: [
      { resource: "routeData", amount: 12 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      routeIntel: [
        "market_alley_ruins",
        "flooded_server_farm",
        "canal_relay_rooftops"
      ],
      recordId: "rainline_markers"
    }
  },
  gate_timing_notes: {
    id: "gate_timing_notes",
    name: "Gate Timing Notes",
    description:
      "A narrow stack of departure windows, supply targets, and rainy return margins.",
    effect:
      "Solder Nook automation can hold a larger supply target for longer route plans.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 18 }
    ],
    requires: {
      prestigeRuns: 1,
      routeIntel: ["old_arcology_door"],
      recordId: "dry_map_index"
    }
  },
  switchyard_records: {
    id: "switchyard_records",
    name: "Switchyard Records",
    description:
      "Annotated breaker-yard returns that make the first constrained rainline run legible.",
    effect:
      "Unlocks Switchyard Blackout, the first Rainline Condition.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "blueprints", amount: 3 }
    ],
    requires: {
      prestigeRuns: 1,
      routeIntel: ["neon_drain_switchyard"],
      lifetimeRouteCompletions: {
        neon_drain_switchyard: 3
      },
      recordId: "gate_timing_notes"
    },
    unlocksConditionId: "switchyard_blackout"
  },
  condition_ledger: {
    id: "condition_ledger",
    name: "Condition Ledger",
    description:
      "A dry table of constrained departures, mistakes survived, and routes that still paid out.",
    effect:
      "Major Expedition route-memory rewards gain value from mastered Rainline Conditions.",
    cost: [
      { resource: "routeMemory", amount: 3 },
      { resource: "routeData", amount: 25 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "switchyard_records",
      completedConditionIds: ["switchyard_blackout"]
    }
  },
  ration_schedule: {
    id: "ration_schedule",
    name: "Ration Schedule",
    description:
      "Thin Supplies notes rewritten into a calm Solder Nook packing table.",
    effect:
      "Solder Nook automation can hold a higher supply target for longer condition runs.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "condition_ledger",
      completedConditionIds: ["thin_supplies"]
    }
  },
  floodplain_notches: {
    id: "floodplain_notches",
    name: "Floodplain Notches",
    description:
      "Scratch marks that turn high-water routes into better data instead of a longer complaint.",
    effect: "All route-data rewards are 10% stronger.",
    cost: [
      { resource: "routeData", amount: 40 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "condition_ledger",
      completedConditionIds: ["flood_season"]
    }
  },
  backup_beacon_protocol: {
    id: "backup_beacon_protocol",
    name: "Backup Beacon Protocol",
    description:
      "A route fallback for the nights when the Lantern Gate signal cuts out and everyone pretends that was planned.",
    effect: "Expedition crews are 5% faster on future runs.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "condition_ledger",
      completedConditionIds: ["no_beacon_run"]
    }
  },
  causeway_branch_index: {
    id: "causeway_branch_index",
    name: "Causeway Branch Index",
    description:
      "A dry index of lantern branches that keeps post-causeway routes from looking like guesses.",
    effect:
      "Makes Mirror Lane and later causeway branches visible in the Signal Archive chain.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 30 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "dry_map_index",
      routeIntel: ["signal_lantern_causeway"]
    }
  },
  mirror_lane_bracing_notes: {
    id: "mirror_lane_bracing_notes",
    name: "Mirror Lane Bracing Notes",
    description:
      "Underpass brace marks copied twice so the false reflection stops counting as a route.",
    effect:
      "Unlocks Mirror Lane Echoes, a light supply-pressure condition for the next run.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "causeway_branch_index",
      routeIntel: ["mirror_lane_underpass"],
      lifetimeRouteCompletions: {
        mirror_lane_underpass: 1
      }
    },
    unlocksConditionId: "mirror_lane_echoes"
  },
  stormglass_departure_slots: {
    id: "stormglass_departure_slots",
    name: "Stormglass Departure Slots",
    description:
      "Transit-yard shelter timings rewritten as a route table instead of an argument under wet lights.",
    effect:
      "Adds stormglass departure slots to the archive's late-route planning chain.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 34 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "mirror_lane_bracing_notes",
      routeIntel: ["stormglass_transit_yard"]
    }
  },
  aqueduct_signal_rubrics: {
    id: "aqueduct_signal_rubrics",
    name: "Aqueduct Signal Rubrics",
    description:
      "High-water gutter notes sorted into signal rules the Board can read before the rain rises.",
    effect:
      "Adds aqueduct signal logic to the route-density archive chain.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 38 },
      { resource: "blueprints", amount: 1 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "stormglass_departure_slots",
      routeIntel: ["aqueduct_signal_spine"]
    }
  },
  blackout_market_ledgers: {
    id: "blackout_market_ledgers",
    name: "Blackout Market Ledgers",
    description:
      "Awnings, dark roof signs, and supply ledgers pinned into one shelter-minded route sheet.",
    effect:
      "Connects blackout-market shelter math to the pumpworks pressure map.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 42 },
      { resource: "blueprints", amount: 1 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "aqueduct_signal_rubrics",
      routeIntel: ["blackout_market_roofs"]
    }
  },
  pumpworks_pressure_map: {
    id: "pumpworks_pressure_map",
    name: "Pumpworks Pressure Map",
    description:
      "Valve tags and civic pump notes translated into a pressure map the next crew can actually carry.",
    effect:
      "Unlocks Pumpworks Backwash, a longer route-data condition for pressure-heavy runs.",
    cost: [
      { resource: "routeMemory", amount: 3 },
      { resource: "routeData", amount: 48 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "blackout_market_ledgers",
      routeIntel: ["civic_pumpworks_gallery"],
      lifetimeRouteCompletions: {
        civic_pumpworks_gallery: 1
      }
    },
    unlocksConditionId: "pumpworks_backwash"
  },
  primer_glyph_rubbing: {
    id: "primer_glyph_rubbing",
    name: "Primer Glyph Rubbing",
    description:
      "A dry copy of the first route-memory glyphs, kept beside the Board so new primer marks do not become decoration only.",
    effect:
      "Opens the primer-density archive chain and gives future companion tables a stable primer source.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 30 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "condition_ledger",
      memoryPrimers: ["remembered_rows"]
    }
  },
  seal_carving_index: {
    id: "seal_carving_index",
    name: "Seal Carving Index",
    description:
      "Lantern Gate carvings copied by notch order so Watershed marks can be read after the rain resets the labels.",
    effect:
      "Links Watershed seal purchases into the Signal Archive without adding a new panel.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "primer_glyph_rubbing",
      watershedSeals: ["rows_under_glass"]
    }
  },
  glowhouse_seed_rainbook: {
    id: "glowhouse_seed_rainbook",
    name: "Glowhouse Seed Rainbook",
    description:
      "Seed-cache marks sorted by skylight leak, tray row, and which memory survived the last ceremony.",
    effect:
      "Unlocks Primer Fog, a light route-timing condition tied to primer density.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 36 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "seal_carving_index",
      memoryPrimers: ["skylight_seed_cache"]
    },
    unlocksConditionId: "primer_fog"
  },
  dockhand_return_notches: {
    id: "dockhand_return_notches",
    name: "Dockhand Return Notches",
    description:
      "Return-line notches from the gate and dock, rewritten so crews stop arguing about which last step was dry.",
    effect:
      "Adds dockhand return cadence to the primer-density archive chain.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 40 },
      { resource: "blueprints", amount: 1 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "glowhouse_seed_rainbook",
      memoryPrimers: ["dockhand_return_drill"]
    }
  },
  archive_margin_stampbook: {
    id: "archive_margin_stampbook",
    name: "Archive Margin Stampbook",
    description:
      "A stamped ledger of the margin codes that actually changed a departure, not every pretty note Miri liked.",
    effect:
      "Unlocks Seal Weight, a supply-pressure condition for seal-heavy planning.",
    cost: [
      { resource: "routeMemory", amount: 3 },
      { resource: "routeData", amount: 44 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "dockhand_return_notches",
      memoryPrimers: ["archive_margin_codes"],
      watershedSeals: ["archive_margin_stamp"]
    },
    unlocksConditionId: "seal_weight"
  },
  sump_orchard_waterlist: {
    id: "sump_orchard_waterlist",
    name: "Sump Orchard Waterlist",
    description:
      "Overflow stake notes copied into a route table so orchard water stops surprising crews.",
    effect:
      "Unlocks Orchard Overflow, a light supply-pressure condition for late-route runs.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 48 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "pumpworks_pressure_map",
      routeIntel: ["sump_orchard_walkway"],
      lifetimeRouteCompletions: {
        sump_orchard_walkway: 1
      }
    },
    unlocksConditionId: "orchard_overflow"
  },
  kettle_bridge_brace_notes: {
    id: "kettle_bridge_brace_notes",
    name: "Kettle Bridge Brace Notes",
    description:
      "Crosswind brace marks translated into a bridge service sheet the Board can keep clipped.",
    effect:
      "Unlocks Bridge Crosswind, a light route-duration condition for bridge-heavy plans.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 52 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "sump_orchard_waterlist",
      routeIntel: ["kettle_bridge_service"],
      lifetimeRouteCompletions: {
        kettle_bridge_service: 1
      }
    },
    unlocksConditionId: "bridge_crosswind"
  },
  ticket_hall_stub_index: {
    id: "ticket_hall_stub_index",
    name: "Ticket Hall Stub Index",
    description:
      "Ticket-stub dates sorted into a quiet index of which lamplit hall paths still count.",
    effect:
      "Unlocks Ticket Static, a route-data condition for stub-indexed runs.",
    cost: [
      { resource: "routeMemory", amount: 2 },
      { resource: "routeData", amount: 56 },
      { resource: "blueprints", amount: 2 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "kettle_bridge_brace_notes",
      routeIntel: ["lamplit_ticket_hall"],
      lifetimeRouteCompletions: {
        lamplit_ticket_hall: 1
      }
    },
    unlocksConditionId: "ticket_static"
  },
  observatory_rainlog: {
    id: "observatory_rainlog",
    name: "Observatory Rainlog",
    description:
      "Rain gauge rows and step rubbings filed together so downpour math becomes route math.",
    effect:
      "Unlocks Observatory Downpour, a heavier route-data condition for late runs.",
    cost: [
      { resource: "routeMemory", amount: 3 },
      { resource: "routeData", amount: 62 },
      { resource: "blueprints", amount: 3 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "ticket_hall_stub_index",
      routeIntel: ["dripline_observatory_steps"],
      lifetimeRouteCompletions: {
        dripline_observatory_steps: 1
      }
    },
    unlocksConditionId: "observatory_downpour"
  },
  north_pump_causeway_roll: {
    id: "north_pump_causeway_roll",
    name: "North Pump Causeway Roll",
    description:
      "The final lower-bound Rainline Commons route roll, sealed as evidence instead of expansion bait.",
    effect:
      "Closes the 0.11c archive chain and gives later Atlas evidence work a stable Rainline Commons endpoint.",
    cost: [
      { resource: "routeMemory", amount: 3 },
      { resource: "routeData", amount: 68 },
      { resource: "blueprints", amount: 3 }
    ],
    requires: {
      prestigeRuns: 1,
      recordId: "observatory_rainlog",
      routeIntel: ["north_pump_causeway"],
      lifetimeRouteCompletions: {
        north_pump_causeway: 1
      },
      completedConditionIds: ["observatory_downpour"]
    }
  }
};

export const RAINLINE_CONDITIONS: Record<
  RainlineConditionId,
  RainlineConditionDefinition
> = {
  switchyard_blackout: {
    id: "switchyard_blackout",
    name: "Switchyard Blackout",
    description:
      "Run the next departure under bad breaker-yard signal and prove the Switchyard route is more than an unlock step.",
    constraint:
      "Old Arcology Door stays unavailable until the current run has three Neon Drain Switchyard clears.",
    reward:
      "The returning Major Expedition adds route memory and files the condition as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.switchyardBlackoutRouteMemoryReward
      }
    ],
    requiresRecordId: "switchyard_records"
  },
  thin_supplies: {
    id: "thin_supplies",
    name: "Thin Supplies",
    description:
      "Send a whole run with lighter packs and prove the commons can plan around scarcity instead of waiting for perfect stockpiles.",
    constraint:
      "Every route costs 50% more supplies for this run. The Major Expedition can still launch through any normal readiness path.",
    reward:
      "The returning Major Expedition adds route memory and files the ration plan as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.thinSuppliesRouteMemoryReward
      }
    ],
    requiresRecordId: "switchyard_records"
  },
  flood_season: {
    id: "flood_season",
    name: "Flood Season",
    description:
      "Depart while the old canals are swollen and make the longer route math worth it.",
    constraint:
      "Every route takes 25% longer this run, but route-data rewards are 25% higher.",
    reward:
      "The returning Major Expedition adds route memory and files the flood pattern as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.floodSeasonRouteMemoryReward
      }
    ],
    requiresRecordId: "switchyard_records"
  },
  no_beacon_run: {
    id: "no_beacon_run",
    name: "No Beacon Run",
    description:
      "Launch without the Lantern Gate beacon and see whether the route plan still holds when the village loses its cleanest signal.",
    constraint:
      "The Rig Lantern Gate Beacon project does not shorten route timers for this run.",
    reward:
      "The returning Major Expedition adds route memory and files the backup departure plan as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.noBeaconRunRouteMemoryReward
      }
    ],
    requiresRecordId: "switchyard_records"
  },
  mirror_lane_echoes: {
    id: "mirror_lane_echoes",
    name: "Mirror Lane Echoes",
    description:
      "Depart while the underpass keeps reflecting bad supply counts and prove the route notes still hold.",
    constraint:
      "Every route costs 15% more supplies for this run while crews double-check mirrored lane marks.",
    reward:
      "The returning Major Expedition adds route memory and files the underpass echo pattern as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.mirrorLaneEchoesRouteMemoryReward
      }
    ],
    requiresRecordId: "mirror_lane_bracing_notes"
  },
  pumpworks_backwash: {
    id: "pumpworks_backwash",
    name: "Pumpworks Backwash",
    description:
      "Depart during a pressure surge and decide whether the extra water marks are worth the slower route math.",
    constraint:
      "Every route takes 12% longer this run, but route-data rewards are 12% higher.",
    reward:
      "The returning Major Expedition adds route memory and files the pumpworks backwash pattern as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.pumpworksBackwashRouteMemoryReward
      }
    ],
    requiresRecordId: "pumpworks_pressure_map"
  },
  primer_fog: {
    id: "primer_fog",
    name: "Primer Fog",
    description:
      "Depart while old memory marks blur under the glass and prove the route notes can still find their shape.",
    constraint:
      "Every route takes 4% longer this run, but route-data rewards are 4% higher.",
    reward:
      "The returning Major Expedition adds route memory and files the primer-fog pattern as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.primerFogRouteMemoryReward
      }
    ],
    requiresRecordId: "glowhouse_seed_rainbook"
  },
  seal_weight: {
    id: "seal_weight",
    name: "Seal Weight",
    description:
      "Carry heavier gate-seal copies through a whole run and decide which permanent marks are worth the extra packing.",
    constraint:
      "Every route costs 6% more supplies for this run while crews carry the seal rubbings.",
    reward:
      "The returning Major Expedition adds route memory and files the seal-weight pattern as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.sealWeightRouteMemoryReward
      }
    ],
    requiresRecordId: "archive_margin_stampbook"
  },
  orchard_overflow: {
    id: "orchard_overflow",
    name: "Orchard Overflow",
    description:
      "Depart while sump orchard overflow is high and prove the stake notes hold under extra packing pressure.",
    constraint:
      "Every route costs 5% more supplies for this run while crews carry overflow stakes.",
    reward:
      "The returning Major Expedition adds route memory and files the orchard overflow pattern as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.orchardOverflowRouteMemoryReward
      }
    ],
    requiresRecordId: "sump_orchard_waterlist"
  },
  bridge_crosswind: {
    id: "bridge_crosswind",
    name: "Bridge Crosswind",
    description:
      "Depart while bridge winds are bad and prove the brace notes make slower routing worth it.",
    constraint:
      "Every route takes 5% longer this run while crews double-check crosswind braces.",
    reward:
      "The returning Major Expedition adds route memory and files the bridge crosswind pattern as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.bridgeCrosswindRouteMemoryReward
      }
    ],
    requiresRecordId: "kettle_bridge_brace_notes"
  },
  ticket_static: {
    id: "ticket_static",
    name: "Ticket Static",
    description:
      "Depart while the ticket hall lamps flicker and let stub-indexed routes pay out better route data.",
    constraint:
      "Route-data rewards are 5% higher this run while ticket-stub static is active.",
    reward:
      "The returning Major Expedition adds route memory and files the ticket static pattern as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.ticketStaticRouteMemoryReward
      }
    ],
    requiresRecordId: "ticket_hall_stub_index"
  },
  observatory_downpour: {
    id: "observatory_downpour",
    name: "Observatory Downpour",
    description:
      "Depart under a measured downpour and trade slower crews for cleaner rainlog data.",
    constraint:
      "Every route takes 8% longer this run, but route-data rewards are 8% higher.",
    reward:
      "The returning Major Expedition adds route memory and files the observatory downpour pattern as mastered.",
    rewardPreview: [
      {
        resource: "routeMemory",
        amount: SIGNAL_ARCHIVE_EFFECTS.observatoryDownpourRouteMemoryReward
      }
    ],
    requiresRecordId: "observatory_rainlog"
  }
};
