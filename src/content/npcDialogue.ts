import type {
  BuildingId,
  RainlineConditionId,
  ResourceId,
  RouteMemoryUpgradeId,
  RouteId,
  SignalArchiveRecordId,
  VillageProjectId,
  WatershedSealId
} from "../sim/types";

export type MiriDialogueCondition =
  | { kind: "active_expedition" }
  | { kind: "all_buildings_quickbar" }
  | { kind: "always" }
  | { kind: "all"; conditions: MiriDialogueCondition[] }
  | { kind: "building_visited"; buildingId: BuildingId }
  | { kind: "blueprints"; min: number }
  | { kind: "expedition_count"; min?: number; max?: number }
  | { kind: "prestige_nearly_ready" }
  | { kind: "prestige_ready" }
  | { kind: "prestige_runs"; min?: number; max?: number }
  | { kind: "memory_primer"; upgradeId: RouteMemoryUpgradeId }
  | { kind: "project_affordable"; projectId: VillageProjectId }
  | { kind: "project_available"; projectId: VillageProjectId }
  | { kind: "project_completed"; projectId: VillageProjectId }
  | { kind: "project_count"; min?: number; max?: number }
  | { kind: "resource"; resource: ResourceId; min: number }
  | { kind: "rainline_condition_active"; conditionId?: RainlineConditionId }
  | { kind: "rainline_condition_completed"; conditionId: RainlineConditionId }
  | { kind: "route_completed"; routeId: RouteId; min: number }
  | { kind: "route_completions"; min: number }
  | { kind: "signal_archive_record"; recordId: SignalArchiveRecordId }
  | { kind: "watershed_seal"; sealId: WatershedSealId }
  | { kind: "watershed_ready" }
  | { kind: "watershed_completed"; min?: number };

export interface MiriDialogueDefinition {
  id: string;
  text: string;
  condition: MiriDialogueCondition;
}

export const SLICE_0_11A_PRIMARY_DIALOGUE: MiriDialogueDefinition[] = [
  {
    id: "slice-0-11a-primary-route-mirror-lane",
    text: "Miri: Mirror Lane is logged. If the route reflects twice, trust the one with boot mud.",
    condition: { kind: "route_completed", routeId: "mirror_lane_underpass", min: 1 }
  },
  {
    id: "slice-0-11a-primary-route-stormglass",
    text: "Miri: Stormglass Transit Yard still keeps a timetable. Rude, but useful.",
    condition: { kind: "route_completed", routeId: "stormglass_transit_yard", min: 1 }
  },
  {
    id: "slice-0-11a-primary-route-aqueduct",
    text: "Miri: The aqueduct spine has rules. Water hates rules. Write them down anyway.",
    condition: { kind: "route_completed", routeId: "aqueduct_signal_spine", min: 1 }
  },
  {
    id: "slice-0-11a-primary-route-blackout-market",
    text: "Miri: Blackout Market Roofs are mapped. Dark signs, dry awnings, fewer bad guesses.",
    condition: { kind: "route_completed", routeId: "blackout_market_roofs", min: 1 }
  },
  {
    id: "slice-0-11a-primary-route-pumpworks",
    text: "Miri: Pumpworks Gallery is real. The pressure tags are bossy, which I respect.",
    condition: { kind: "route_completed", routeId: "civic_pumpworks_gallery", min: 1 }
  },
  {
    id: "slice-0-11a-primary-project-ready-mirror",
    text: "Miri: Mirror Lane braces are ready. The underpass can stop making us squint.",
    condition: { kind: "project_available", projectId: "brace-mirror-lane-underpass" }
  },
  {
    id: "slice-0-11a-primary-project-ready-transit",
    text: "Miri: Transit beacons are ready. Stormglass looks dramatic, but it still conducts.",
    condition: { kind: "project_available", projectId: "tune-transit-yard-beacons" }
  },
  {
    id: "slice-0-11a-primary-project-ready-aqueduct",
    text: "Miri: Aqueduct gutters are ready. High water gets one less excuse.",
    condition: { kind: "project_available", projectId: "fit-aqueduct-signal-gutters" }
  },
  {
    id: "slice-0-11a-primary-project-ready-market",
    text: "Miri: Market awnings are ready. A roof is a plan if you pin it hard enough.",
    condition: { kind: "project_available", projectId: "pin-blackout-market-awnings" }
  },
  {
    id: "slice-0-11a-primary-project-ready-pumpworks",
    text: "Miri: Pumpworks valves are ready. Try not to make the water feel consulted.",
    condition: { kind: "project_available", projectId: "restore-pumpworks-gallery-valves" }
  },
  {
    id: "slice-0-11a-primary-project-built-mirror",
    text: "Miri: Mirror Lane braces are in. The underpass now lies in labeled sections.",
    condition: { kind: "project_completed", projectId: "brace-mirror-lane-underpass" }
  },
  {
    id: "slice-0-11a-primary-project-built-transit",
    text: "Miri: Transit beacons are tuned. The yard can blink like it means it.",
    condition: { kind: "project_completed", projectId: "tune-transit-yard-beacons" }
  },
  {
    id: "slice-0-11a-primary-project-built-aqueduct",
    text: "Miri: Aqueduct gutters are fitted. The route board looks smug and drier.",
    condition: { kind: "project_completed", projectId: "fit-aqueduct-signal-gutters" }
  },
  {
    id: "slice-0-11a-primary-project-built-market",
    text: "Miri: Blackout Market awnings are pinned. Sheltered scouting is still scouting.",
    condition: { kind: "project_completed", projectId: "pin-blackout-market-awnings" }
  },
  {
    id: "slice-0-11a-primary-project-built-pumpworks",
    text: "Miri: Pumpworks valves are tagged. The pressure map stopped looking like a dare.",
    condition: { kind: "project_completed", projectId: "restore-pumpworks-gallery-valves" }
  },
  {
    id: "slice-0-11a-primary-archive-causeway-branch",
    text: "Miri: Causeway Branch Index is filed. The lantern paths finally admit they fork.",
    condition: { kind: "signal_archive_record", recordId: "causeway_branch_index" }
  },
  {
    id: "slice-0-11a-primary-archive-mirror-notes",
    text: "Miri: Mirror Lane Bracing Notes are filed. The false reflection gets no vote.",
    condition: { kind: "signal_archive_record", recordId: "mirror_lane_bracing_notes" }
  },
  {
    id: "slice-0-11a-primary-archive-stormglass-slots",
    text: "Miri: Stormglass Departure Slots are filed. The timetable can be useful and haunted.",
    condition: { kind: "signal_archive_record", recordId: "stormglass_departure_slots" }
  },
  {
    id: "slice-0-11a-primary-archive-aqueduct-rubrics",
    text: "Miri: Aqueduct Signal Rubrics are filed. High water has handwriting now.",
    condition: { kind: "signal_archive_record", recordId: "aqueduct_signal_rubrics" }
  },
  {
    id: "slice-0-11a-primary-archive-market-ledgers",
    text: "Miri: Blackout Market Ledgers are filed. Dark roofs, dry math, small mercy.",
    condition: { kind: "signal_archive_record", recordId: "blackout_market_ledgers" }
  },
  {
    id: "slice-0-11a-primary-archive-pumpworks-map",
    text: "Miri: Pumpworks Pressure Map is filed. The valves are still rude, but now specific.",
    condition: { kind: "signal_archive_record", recordId: "pumpworks_pressure_map" }
  },
  {
    id: "slice-0-11a-primary-condition-mirror-active",
    text: "Miri: Mirror Lane Echoes is active. Count supplies once, then count the reflection.",
    condition: { kind: "rainline_condition_active", conditionId: "mirror_lane_echoes" }
  },
  {
    id: "slice-0-11a-primary-condition-mirror-mastered",
    text: "Miri: Mirror Lane Echoes is mastered. The underpass tried to duplicate the bill and failed.",
    condition: { kind: "rainline_condition_completed", conditionId: "mirror_lane_echoes" }
  },
  {
    id: "slice-0-11a-primary-condition-pumpworks-active",
    text: "Miri: Pumpworks Backwash is active. Slower routes, better notes, wetter socks.",
    condition: { kind: "rainline_condition_active", conditionId: "pumpworks_backwash" }
  },
  {
    id: "slice-0-11a-primary-condition-pumpworks-mastered",
    text: "Miri: Pumpworks Backwash is mastered. Pressure is not the same as panic.",
    condition: { kind: "rainline_condition_completed", conditionId: "pumpworks_backwash" }
  }
];

export const SLICE_0_11B_PRIMARY_DIALOGUE: MiriDialogueDefinition[] = [
  {
    id: "slice-0-11b-primary-pair-seed-vellum",
    text: "Miri: Seed cache plus vellum. The Glowhouse has a memory with a backup memory. Excessive. Useful.",
    condition: { kind: "all", conditions: [{ kind: "memory_primer", upgradeId: "skylight_seed_cache" }, { kind: "watershed_seal", sealId: "seed_cache_vellum" }] }
  },
  {
    id: "slice-0-11b-primary-primer-seed-cache",
    text: "Miri: Skylight Seed Cache is learned. The Glowhouse has started labeling hope by leak pattern.",
    condition: { kind: "memory_primer", upgradeId: "skylight_seed_cache" }
  },
  {
    id: "slice-0-11b-primary-primer-dockhand-drill",
    text: "Miri: Dockhand Return Drill is learned. Last dry steps count as infrastructure now.",
    condition: { kind: "memory_primer", upgradeId: "dockhand_return_drill" }
  },
  {
    id: "slice-0-11b-primary-primer-solder-labels",
    text: "Miri: Solder Label Habit is learned. The parts bins are smug, but they are correct.",
    condition: { kind: "memory_primer", upgradeId: "solder_label_habit" }
  },
  {
    id: "slice-0-11b-primary-primer-archive-margins",
    text: "Miri: Archive Margin Codes are learned. The useful notes finally outrank the pretty ones.",
    condition: { kind: "memory_primer", upgradeId: "archive_margin_codes" }
  },
  {
    id: "slice-0-11b-primary-primer-postcards",
    text: "Miri: Rainline Postcard Routine is learned. We copy the useful half before the rain edits it.",
    condition: { kind: "memory_primer", upgradeId: "rainline_postcard_routine" }
  },
  {
    id: "slice-0-11b-primary-seal-seed-cache",
    text: "Miri: Seed Cache Vellum is set. The Glowhouse gets to remember even when the route memory washes out.",
    condition: { kind: "watershed_seal", sealId: "seed_cache_vellum" }
  },
  {
    id: "slice-0-11b-primary-seal-dock-knot",
    text: "Miri: Dock Return Knot is set. The gate has a knot for the part where everyone gets home.",
    condition: { kind: "watershed_seal", sealId: "dock_return_knot" }
  },
  {
    id: "slice-0-11b-primary-seal-margin-stamp",
    text: "Miri: Archive Margin Stamp is set. The Board margins survived and are acting very official.",
    condition: { kind: "watershed_seal", sealId: "archive_margin_stamp" }
  },
  {
    id: "slice-0-11b-primary-archive-primer-rubbing",
    text: "Miri: Primer Glyph Rubbing is filed. The glyphs are now data, which makes them less mysterious and more useful.",
    condition: { kind: "signal_archive_record", recordId: "primer_glyph_rubbing" }
  },
  {
    id: "slice-0-11b-primary-archive-seal-index",
    text: "Miri: Seal Carving Index is filed. The gate marks have names and fewer excuses.",
    condition: { kind: "signal_archive_record", recordId: "seal_carving_index" }
  },
  {
    id: "slice-0-11b-primary-archive-seed-rainbook",
    text: "Miri: Glowhouse Seed Rainbook is filed. The tray notes smell like rain and competence.",
    condition: { kind: "signal_archive_record", recordId: "glowhouse_seed_rainbook" }
  },
  {
    id: "slice-0-11b-primary-archive-dockhand-notches",
    text: "Miri: Dockhand Return Notches are filed. A wet dock with measured steps is still a plan.",
    condition: { kind: "signal_archive_record", recordId: "dockhand_return_notches" }
  },
  {
    id: "slice-0-11b-primary-archive-stampbook",
    text: "Miri: Archive Margin Stampbook is filed. The margin notes have promoted themselves.",
    condition: { kind: "signal_archive_record", recordId: "archive_margin_stampbook" }
  },
  {
    id: "slice-0-11b-primary-condition-primer-fog-active",
    text: "Miri: Primer Fog is active. Slower routes, better data, same weather pretending it is deep.",
    condition: { kind: "rainline_condition_active", conditionId: "primer_fog" }
  },
  {
    id: "slice-0-11b-primary-condition-seal-weight-active",
    text: "Miri: Seal Weight is active. The packs are heavier because the gate got sentimental.",
    condition: { kind: "rainline_condition_active", conditionId: "seal_weight" }
  },
  {
    id: "slice-0-11b-primary-condition-primer-fog-mastered",
    text: "Miri: Primer Fog is mastered. The blurred marks failed to become a personality.",
    condition: { kind: "rainline_condition_completed", conditionId: "primer_fog" }
  },
  {
    id: "slice-0-11b-primary-condition-seal-weight-mastered",
    text: "Miri: Seal Weight is mastered. The gate marks are heavy, but now they pay rent.",
    condition: { kind: "rainline_condition_completed", conditionId: "seal_weight" }
  },
  {
    id: "slice-0-11b-primary-pair-dock-knot",
    text: "Miri: Dock drill plus return knot. The last steps home have stopped being folklore.",
    condition: { kind: "all", conditions: [{ kind: "memory_primer", upgradeId: "dockhand_return_drill" }, { kind: "watershed_seal", sealId: "dock_return_knot" }] }
  },
  {
    id: "slice-0-11b-primary-pair-margin-stamp",
    text: "Miri: Margin codes plus archive stamp. The Board is now annotating its annotations.",
    condition: { kind: "all", conditions: [{ kind: "memory_primer", upgradeId: "archive_margin_codes" }, { kind: "watershed_seal", sealId: "archive_margin_stamp" }] }
  },
  {
    id: "slice-0-11b-primary-primer-seed-fog",
    text: "Miri: Seed cache notes make Primer Fog less theatrical. Still fog. Better paperwork.",
    condition: { kind: "all", conditions: [{ kind: "memory_primer", upgradeId: "skylight_seed_cache" }, { kind: "rainline_condition_active", conditionId: "primer_fog" }] }
  },
  {
    id: "slice-0-11b-primary-seal-weight-stamp",
    text: "Miri: Archive Margin Stamp makes Seal Weight feel official. Sadly, still heavy.",
    condition: { kind: "all", conditions: [{ kind: "watershed_seal", sealId: "archive_margin_stamp" }, { kind: "rainline_condition_active", conditionId: "seal_weight" }] }
  },
  {
    id: "slice-0-11b-primary-solder-labels-condition",
    text: "Miri: Solder labels plus a condition run. This is how you make panic file a ticket.",
    condition: { kind: "all", conditions: [{ kind: "memory_primer", upgradeId: "solder_label_habit" }, { kind: "rainline_condition_active" }] }
  },
  {
    id: "slice-0-11b-primary-postcards-dock",
    text: "Miri: Postcard routine is live. The dock gets proof before it gets poetry.",
    condition: { kind: "all", conditions: [{ kind: "memory_primer", upgradeId: "rainline_postcard_routine" }, { kind: "watershed_completed", min: 1 }] }
  },
  {
    id: "slice-0-11b-primary-archive-chain-complete",
    text: "Miri: Primer marks, seal marks, and margin stamps all filed. The Board may need a smugness cap.",
    condition: { kind: "signal_archive_record", recordId: "archive_margin_stampbook" }
  }
];

export const SLICE_0_11C_PRIMARY_DIALOGUE: MiriDialogueDefinition[] = [
  {
    id: "slice-0-11c-primary-route-sump-orchard",
    text: "Miri: Sump Orchard Walkway is logged. The fruit tags are route notes now. Nobody taste-tests evidence.",
    condition: { kind: "route_completed", routeId: "sump_orchard_walkway", min: 1 }
  },
  {
    id: "slice-0-11c-primary-route-kettle-bridge",
    text: "Miri: Kettle Bridge is mapped. Crosswind gets less mysterious when you bolt notes down.",
    condition: { kind: "route_completed", routeId: "kettle_bridge_service", min: 1 }
  },
  {
    id: "slice-0-11c-primary-route-ticket-hall",
    text: "Miri: Ticket Hall stubs are sorted. The old queue finally did one useful thing.",
    condition: { kind: "route_completed", routeId: "lamplit_ticket_hall", min: 1 }
  },
  {
    id: "slice-0-11c-primary-route-observatory",
    text: "Miri: Observatory Steps are real. A rain gauge is just a clock that complains.",
    condition: { kind: "route_completed", routeId: "dripline_observatory_steps", min: 1 }
  },
  {
    id: "slice-0-11c-primary-route-north-pump",
    text: "Miri: North Pump Causeway is pinned. That's the map edge, not an invitation to sprint past it.",
    condition: { kind: "route_completed", routeId: "north_pump_causeway", min: 1 }
  },
  {
    id: "slice-0-11c-primary-project-sump-ready",
    text: "Miri: Orchard stakes are ready. Overflow is easier to respect when it has little signs.",
    condition: { kind: "project_available", projectId: "stake-sump-orchard-walkway" }
  },
  {
    id: "slice-0-11c-primary-project-bridge-ready",
    text: "Miri: Kettle Bridge braces are ready. The wind can object in writing.",
    condition: { kind: "project_available", projectId: "brace-kettle-bridge-service" }
  },
  {
    id: "slice-0-11c-primary-project-ticket-ready",
    text: "Miri: Ticket stubs are ready to sort. Somehow the damp paper has standards.",
    condition: { kind: "project_available", projectId: "sort-ticket-hall-stubs" }
  },
  {
    id: "slice-0-11c-primary-project-observatory-ready",
    text: "Miri: Observatory rainmarks are ready. Let us make the sky cite sources.",
    condition: { kind: "project_available", projectId: "calibrate-observatory-rainmarks" }
  },
  {
    id: "slice-0-11c-primary-project-north-pump-ready",
    text: "Miri: North Pump sealant is ready. A dry edge is still an edge.",
    condition: { kind: "project_available", projectId: "seal-north-pump-causeway" }
  },
  {
    id: "slice-0-11c-primary-primer-rain-tick",
    text: "Miri: Rain-Tick Index learned. The gate is counting weather like it owes us parts.",
    condition: { kind: "memory_primer", upgradeId: "rain_tick_index" }
  },
  {
    id: "slice-0-11c-primary-primer-lantern-checklist",
    text: "Miri: Crew Lantern Checklist learned. Starting prepared is less dramatic and better.",
    condition: { kind: "memory_primer", upgradeId: "crew_lantern_checklist" }
  },
  {
    id: "slice-0-11c-primary-primer-mudprint",
    text: "Miri: Mudprint Sorting Ritual learned. We have promoted footprints into accounting.",
    condition: { kind: "memory_primer", upgradeId: "mudprint_sorting_ritual" }
  },
  {
    id: "slice-0-11c-primary-seal-rain-tick",
    text: "Miri: Rain-Tick Bell is set. If the rain gets rhythm, we get a schedule.",
    condition: { kind: "watershed_seal", sealId: "rain_tick_bell" }
  },
  {
    id: "slice-0-11c-primary-seal-lantern-wick",
    text: "Miri: Lantern Checklist Wick is set. The first pack step now survives the ceremony.",
    condition: { kind: "watershed_seal", sealId: "lantern_checklist_wick" }
  },
  {
    id: "slice-0-11c-primary-seal-mudprint",
    text: "Miri: Mudprint Stamp is set. The boot tray has become an archive, which tracks.",
    condition: { kind: "watershed_seal", sealId: "mudprint_stamp" }
  },
  {
    id: "slice-0-11c-primary-archive-sump",
    text: "Miri: Sump Orchard Waterlist filed. Overflow gets one less excuse.",
    condition: { kind: "signal_archive_record", recordId: "sump_orchard_waterlist" }
  },
  {
    id: "slice-0-11c-primary-archive-bridge",
    text: "Miri: Kettle Bridge Brace Notes filed. The crosswind has been annotated.",
    condition: { kind: "signal_archive_record", recordId: "kettle_bridge_brace_notes" }
  },
  {
    id: "slice-0-11c-primary-archive-ticket",
    text: "Miri: Ticket Hall Stub Index filed. Old transit bureaucracy finally paid rent.",
    condition: { kind: "signal_archive_record", recordId: "ticket_hall_stub_index" }
  },
  {
    id: "slice-0-11c-primary-archive-observatory",
    text: "Miri: Observatory Rainlog filed. Downpour math is still math.",
    condition: { kind: "signal_archive_record", recordId: "observatory_rainlog" }
  },
  {
    id: "slice-0-11c-primary-archive-north-pump",
    text: "Miri: North Pump Causeway Roll filed. Rainline Commons has a dry edge.",
    condition: { kind: "signal_archive_record", recordId: "north_pump_causeway_roll" }
  },
  {
    id: "slice-0-11c-primary-condition-orchard",
    text: "Miri: Orchard Overflow mastered. The stakes held, and nobody had to pretend floating was strategy.",
    condition: { kind: "rainline_condition_completed", conditionId: "orchard_overflow" }
  },
  {
    id: "slice-0-11c-primary-condition-bridge",
    text: "Miri: Bridge Crosswind mastered. Slower, yes. Guessier, no.",
    condition: { kind: "rainline_condition_completed", conditionId: "bridge_crosswind" }
  },
  {
    id: "slice-0-11c-primary-condition-ticket",
    text: "Miri: Ticket Static mastered. The stubs were noisy, but they paid out.",
    condition: { kind: "rainline_condition_completed", conditionId: "ticket_static" }
  },
  {
    id: "slice-0-11c-primary-condition-observatory",
    text: "Miri: Observatory Downpour mastered. The rainlog got smug. It also got useful.",
    condition: { kind: "rainline_condition_completed", conditionId: "observatory_downpour" }
  }
];

export const MIRI_PRIMARY_DIALOGUE: MiriDialogueDefinition[] = [
  ...SLICE_0_11C_PRIMARY_DIALOGUE,
  ...SLICE_0_11B_PRIMARY_DIALOGUE,
  ...SLICE_0_11A_PRIMARY_DIALOGUE,
  {
    id: "condition-no-beacon-run",
    text: "Miri: No Beacon Run is mastered. The gate went quiet and you came back anyway.",
    condition: {
      kind: "rainline_condition_completed",
      conditionId: "no_beacon_run"
    }
  },
  {
    id: "condition-flood-season",
    text: "Miri: Flood Season is mastered. The water got extra opinions. You wrote them down.",
    condition: {
      kind: "rainline_condition_completed",
      conditionId: "flood_season"
    }
  },
  {
    id: "condition-thin-supplies",
    text: "Miri: Thin Supplies is mastered. Everyone dislikes the lighter packs except the people carrying them.",
    condition: {
      kind: "rainline_condition_completed",
      conditionId: "thin_supplies"
    }
  },
  {
    id: "condition-switchyard-blackout",
    text: "Miri: Switchyard Blackout is mastered. A dark switchyard is still a switchyard if the route is honest.",
    condition: {
      kind: "rainline_condition_completed",
      conditionId: "switchyard_blackout"
    }
  },
  {
    id: "active-rainline-condition",
    text: "Miri: Condition run is set. That means fewer excuses, not fewer mistakes.",
    condition: { kind: "rainline_condition_active" }
  },
  {
    id: "archive-backup-beacon-protocol",
    text: "Miri: Backup Beacon Protocol is filed. The gate can be wrong now and still not be fatal.",
    condition: {
      kind: "signal_archive_record",
      recordId: "backup_beacon_protocol"
    }
  },
  {
    id: "archive-floodplain-notches",
    text: "Miri: Floodplain Notches are filed. High water is still bad, but now it leaves better marks.",
    condition: {
      kind: "signal_archive_record",
      recordId: "floodplain_notches"
    }
  },
  {
    id: "archive-ration-schedule",
    text: "Miri: Ration Schedule is filed. Solder Nook has stopped packing like the route is a picnic.",
    condition: {
      kind: "signal_archive_record",
      recordId: "ration_schedule"
    }
  },
  {
    id: "archive-condition-ledger",
    text: "Miri: Condition Ledger is filed. The bad runs have names now, which means they can start paying rent.",
    condition: {
      kind: "signal_archive_record",
      recordId: "condition_ledger"
    }
  },
  {
    id: "watershed-completed",
    text: "Miri: The route memory washed out. The mark stayed. I would call that comforting if it were less accurate.",
    condition: { kind: "watershed_completed", min: 1 }
  },
  {
    id: "watershed-ready",
    text: "Miri: The gate has started counting in weather. That is usually when I stop joking.",
    condition: { kind: "watershed_ready" }
  },
  {
    id: "first-prestige-return",
    text: "Miri: See that mark by the gate? That is us coming back with proof, not just stories.",
    condition: { kind: "prestige_runs", min: 1 }
  },
  {
    id: "prestige-ready",
    text: "Miri: If we go, we come back different. Better maps. Fewer excuses.",
    condition: { kind: "prestige_ready" }
  },
  {
    id: "prestige-nearly-ready",
    text: "Miri: You're close to the kind of trip people pretend they're not scared of.",
    condition: { kind: "prestige_nearly_ready" }
  },
  {
    id: "old-arcology-first-clear",
    text: "Miri: The old door heard you knock. That makes the Major Expedition real trouble, not theory.",
    condition: { kind: "route_completed", routeId: "old_arcology_door", min: 1 }
  },
  {
    id: "switchyard-first-clear",
    text: "Miri: That route's ugly, but it points straight at the old door.",
    condition: { kind: "route_completed", routeId: "neon_drain_switchyard", min: 1 }
  },
  {
    id: "canal-relay-first-clear",
    text: "Miri: The canal relays are still talking. Half the trick is getting them to admit it.",
    condition: { kind: "route_completed", routeId: "canal_relay_rooftops", min: 1 }
  },
  {
    id: "server-farm-first-clear",
    text: "Miri: Flooded Server Farm means the city still has a memory. Rude place to keep one.",
    condition: { kind: "route_completed", routeId: "flooded_server_farm", min: 1 }
  },
  {
    id: "route-memory",
    text: "Miri: The gate remembers you now. That is useful, and rude.",
    condition: { kind: "resource", resource: "routeMemory", min: 1 }
  },
  {
    id: "departure-plans",
    text: "Miri: Departure archive is filed. If the snack speaks, do not answer during the briefing.",
    condition: { kind: "project_completed", projectId: "archive-departure-plans" }
  },
  {
    id: "switchyard-mapped",
    text: "Miri: The switchyard lines finally hold still on the Board. I almost trust them.",
    condition: { kind: "project_completed", projectId: "map-the-switchyard" }
  },
  {
    id: "lantern-beacon",
    text: "Miri: The gate beacon works. Crews now get lost ten percent faster, which is progress.",
    condition: { kind: "project_completed", projectId: "rig-lantern-gate-beacon" }
  },
  {
    id: "skylights-patched",
    text: "Miri: Glowhouse is patched. The plants look smug, which is probably healthy.",
    condition: { kind: "project_completed", projectId: "patch-glowhouse-skylights" }
  },
  {
    id: "switchyard-map-ready",
    text: "Miri: If you can trace the switchyard, the Lantern Gate can stop guessing.",
    condition: { kind: "project_available", projectId: "map-the-switchyard" }
  },
  {
    id: "blueprints",
    text: "Miri: Keep the blueprints dry. They get opinionated when damp.",
    condition: { kind: "blueprints", min: 1 }
  },
  {
    id: "active-expedition",
    text: "Miri: Gate is out. If the drones whistle twice, ignore the first whistle.",
    condition: { kind: "active_expedition" }
  },
  {
    id: "first-project-ready",
    text: "Miri: You've got enough to patch the Glowhouse. Rain gets into everything eventually.",
    condition: { kind: "project_affordable", projectId: "patch-glowhouse-skylights" }
  },
  {
    id: "board-discovered-no-projects",
    text: "Miri: The Board is where we stop surviving and start choosing what this place becomes.",
    condition: {
      kind: "all",
      conditions: [
        { kind: "building_visited", buildingId: "project_board" },
        { kind: "project_count", max: 0 }
      ]
    }
  },
  {
    id: "first-return",
    text: "Miri: The scrap's not junk. Around here, scrap is tomorrow's furniture.",
    condition: { kind: "route_completed", routeId: "market_alley_ruins", min: 1 }
  },
  {
    id: "quickbar-complete",
    text: "Miri: Whole hub is mapped. Try not to look too competent.",
    condition: { kind: "all_buildings_quickbar" }
  },
  {
    id: "scrap",
    text: "Miri: Good scrap. Mostly not haunted by warranty stickers.",
    condition: { kind: "resource", resource: "scrap", min: 1 }
  },
  {
    id: "biomass-ready",
    text: "Miri: That is enough biomass to press parts. The bench is pretending to be patient.",
    condition: { kind: "resource", resource: "biomass", min: 10 }
  },
  {
    id: "gate-visited",
    text: "Miri: The Lantern Gate likes supplies, clean boots, and unreasonable optimism.",
    condition: { kind: "building_visited", buildingId: "expedition_gate" }
  },
  {
    id: "board-visited",
    text: "Miri: Project Board rule: spend finds on lights now or hoard data for bigger trouble.",
    condition: { kind: "building_visited", buildingId: "project_board" }
  },
  {
    id: "workshop-visited",
    text: "Miri: Solder Nook rule: if it hisses, stand left and call it testing.",
    condition: { kind: "building_visited", buildingId: "workshop" }
  },
  {
    id: "greenhouse-visited",
    text: "Miri: Glowhouse mist is good for plants and terrible for hair.",
    condition: { kind: "building_visited", buildingId: "greenhouse" }
  },
  {
    id: "default",
    text: "Miri: I can fix anything here except the rain's attitude.",
    condition: { kind: "always" }
  }
];

export const SLICE_0_11A_PANEL_DIALOGUE: MiriDialogueDefinition[] = [
  {
    id: "slice-0-11a-panel-route-mirror-lane",
    text: "Mirror Lane Underpass adds a post-causeway branch and underpass brace notes.",
    condition: { kind: "route_completed", routeId: "mirror_lane_underpass", min: 1 }
  },
  {
    id: "slice-0-11a-panel-route-stormglass",
    text: "Stormglass Transit Yard adds shelter timing and transit beacon planning.",
    condition: { kind: "route_completed", routeId: "stormglass_transit_yard", min: 1 }
  },
  {
    id: "slice-0-11a-panel-route-aqueduct",
    text: "Aqueduct Signal Spine turns high-water gutter marks into route rules.",
    condition: { kind: "route_completed", routeId: "aqueduct_signal_spine", min: 1 }
  },
  {
    id: "slice-0-11a-panel-route-blackout-market",
    text: "Blackout Market Roofs adds sheltered scouting and awning-ledger route notes.",
    condition: { kind: "route_completed", routeId: "blackout_market_roofs", min: 1 }
  },
  {
    id: "slice-0-11a-panel-route-pumpworks",
    text: "Civic Pumpworks Gallery adds pressure-map preparation for later condition runs.",
    condition: { kind: "route_completed", routeId: "civic_pumpworks_gallery", min: 1 }
  },
  {
    id: "slice-0-11a-panel-ready-mirror",
    text: "Brace Mirror Lane Underpass is available after the first Mirror Lane clear.",
    condition: { kind: "project_available", projectId: "brace-mirror-lane-underpass" }
  },
  {
    id: "slice-0-11a-panel-ready-transit",
    text: "Tune Transit Yard Beacons is available after the first Stormglass clear.",
    condition: { kind: "project_available", projectId: "tune-transit-yard-beacons" }
  },
  {
    id: "slice-0-11a-panel-ready-aqueduct",
    text: "Fit Aqueduct Signal Gutters is available after the first Aqueduct clear.",
    condition: { kind: "project_available", projectId: "fit-aqueduct-signal-gutters" }
  },
  {
    id: "slice-0-11a-panel-ready-market",
    text: "Pin Blackout Market Awnings is available after the first Blackout Market clear.",
    condition: { kind: "project_available", projectId: "pin-blackout-market-awnings" }
  },
  {
    id: "slice-0-11a-panel-ready-pumpworks",
    text: "Restore Pumpworks Gallery Valves is available after the first Pumpworks clear.",
    condition: { kind: "project_available", projectId: "restore-pumpworks-gallery-valves" }
  },
  {
    id: "slice-0-11a-panel-built-mirror",
    text: "Mirror braces add a text-only underpass marker for the later visual lane.",
    condition: { kind: "project_completed", projectId: "brace-mirror-lane-underpass" }
  },
  {
    id: "slice-0-11a-panel-built-transit",
    text: "Transit beacons add a text-only stormglass marker for the later visual lane.",
    condition: { kind: "project_completed", projectId: "tune-transit-yard-beacons" }
  },
  {
    id: "slice-0-11a-panel-built-aqueduct",
    text: "Aqueduct gutters add a text-only signal gutter marker for the later visual lane.",
    condition: { kind: "project_completed", projectId: "fit-aqueduct-signal-gutters" }
  },
  {
    id: "slice-0-11a-panel-built-market",
    text: "Market awnings add a text-only shelter marker for the later visual lane.",
    condition: { kind: "project_completed", projectId: "pin-blackout-market-awnings" }
  },
  {
    id: "slice-0-11a-panel-built-pumpworks",
    text: "Pumpworks valves add a text-only pressure tag marker for the later visual lane.",
    condition: { kind: "project_completed", projectId: "restore-pumpworks-gallery-valves" }
  },
  {
    id: "slice-0-11a-panel-archive-causeway",
    text: "Causeway Branch Index starts the post-causeway archive chain.",
    condition: { kind: "signal_archive_record", recordId: "causeway_branch_index" }
  },
  {
    id: "slice-0-11a-panel-archive-mirror",
    text: "Mirror Lane Bracing Notes unlock Mirror Lane Echoes.",
    condition: { kind: "signal_archive_record", recordId: "mirror_lane_bracing_notes" }
  },
  {
    id: "slice-0-11a-panel-archive-stormglass",
    text: "Stormglass Departure Slots keeps late-route shelter timing visible.",
    condition: { kind: "signal_archive_record", recordId: "stormglass_departure_slots" }
  },
  {
    id: "slice-0-11a-panel-archive-aqueduct",
    text: "Aqueduct Signal Rubrics keeps high-water signal rules visible.",
    condition: { kind: "signal_archive_record", recordId: "aqueduct_signal_rubrics" }
  },
  {
    id: "slice-0-11a-panel-archive-market",
    text: "Blackout Market Ledgers connect sheltered supply scouting to the archive.",
    condition: { kind: "signal_archive_record", recordId: "blackout_market_ledgers" }
  },
  {
    id: "slice-0-11a-panel-archive-pumpworks",
    text: "Pumpworks Pressure Map unlocks Pumpworks Backwash.",
    condition: { kind: "signal_archive_record", recordId: "pumpworks_pressure_map" }
  },
  {
    id: "slice-0-11a-panel-condition-mirror-active",
    text: "Mirror Lane Echoes makes route supply costs 15% higher for the active run.",
    condition: { kind: "rainline_condition_active", conditionId: "mirror_lane_echoes" }
  },
  {
    id: "slice-0-11a-panel-condition-mirror-mastered",
    text: "Mastered Mirror Lane Echoes stays filed as a permanent condition proof.",
    condition: { kind: "rainline_condition_completed", conditionId: "mirror_lane_echoes" }
  },
  {
    id: "slice-0-11a-panel-condition-pumpworks-active",
    text: "Pumpworks Backwash slows routes by 12% and raises route-data rewards by 12%.",
    condition: { kind: "rainline_condition_active", conditionId: "pumpworks_backwash" }
  },
  {
    id: "slice-0-11a-panel-condition-pumpworks-mastered",
    text: "Mastered Pumpworks Backwash stays filed as a permanent condition proof.",
    condition: { kind: "rainline_condition_completed", conditionId: "pumpworks_backwash" }
  }
];

export const SLICE_0_11B_PANEL_DIALOGUE: MiriDialogueDefinition[] = [
  {
    id: "slice-0-11b-panel-primer-seed-cache",
    text: "Skylight Seed Cache adds a text-only Glowhouse primer glyph and a small biomass memory bonus.",
    condition: { kind: "memory_primer", upgradeId: "skylight_seed_cache" }
  },
  {
    id: "slice-0-11b-panel-primer-dockhand-drill",
    text: "Dockhand Return Drill adds a text-only dock primer glyph and a modest route-timer bonus.",
    condition: { kind: "memory_primer", upgradeId: "dockhand_return_drill" }
  },
  {
    id: "slice-0-11b-panel-primer-solder-labels",
    text: "Solder Label Habit adds a text-only Nook primer glyph and starts future runs with parts.",
    condition: { kind: "memory_primer", upgradeId: "solder_label_habit" }
  },
  {
    id: "slice-0-11b-panel-primer-archive-margins",
    text: "Archive Margin Codes adds a text-only Board primer glyph and a small route-memory return bonus.",
    condition: { kind: "memory_primer", upgradeId: "archive_margin_codes" }
  },
  {
    id: "slice-0-11b-panel-primer-postcards",
    text: "Rainline Postcard Routine adds a text-only dock primer glyph and improves route-data returns.",
    condition: { kind: "memory_primer", upgradeId: "rainline_postcard_routine" }
  },
  {
    id: "slice-0-11b-panel-seal-seed-cache",
    text: "Seed Cache Vellum adds a permanent text-only gate carving for the seed-cache primer.",
    condition: { kind: "watershed_seal", sealId: "seed_cache_vellum" }
  },
  {
    id: "slice-0-11b-panel-seal-dock-knot",
    text: "Dock Return Knot adds a permanent text-only gate carving for return cadence.",
    condition: { kind: "watershed_seal", sealId: "dock_return_knot" }
  },
  {
    id: "slice-0-11b-panel-seal-margin-stamp",
    text: "Archive Margin Stamp adds a permanent text-only gate carving for archive-margin planning.",
    condition: { kind: "watershed_seal", sealId: "archive_margin_stamp" }
  },
  {
    id: "slice-0-11b-panel-archive-primer-rubbing",
    text: "Primer Glyph Rubbing starts the primer-density archive chain.",
    condition: { kind: "signal_archive_record", recordId: "primer_glyph_rubbing" }
  },
  {
    id: "slice-0-11b-panel-archive-seal-index",
    text: "Seal Carving Index links purchased Watershed seals into archive progression.",
    condition: { kind: "signal_archive_record", recordId: "seal_carving_index" }
  },
  {
    id: "slice-0-11b-panel-archive-seed-rainbook",
    text: "Glowhouse Seed Rainbook unlocks Primer Fog.",
    condition: { kind: "signal_archive_record", recordId: "glowhouse_seed_rainbook" }
  },
  {
    id: "slice-0-11b-panel-archive-dockhand-notches",
    text: "Dockhand Return Notches keeps dock return cadence visible in the archive.",
    condition: { kind: "signal_archive_record", recordId: "dockhand_return_notches" }
  },
  {
    id: "slice-0-11b-panel-archive-stampbook",
    text: "Archive Margin Stampbook unlocks Seal Weight.",
    condition: { kind: "signal_archive_record", recordId: "archive_margin_stampbook" }
  },
  {
    id: "slice-0-11b-panel-condition-primer-fog-active",
    text: "Primer Fog slows routes by 4% and raises route-data rewards by 4%.",
    condition: { kind: "rainline_condition_active", conditionId: "primer_fog" }
  },
  {
    id: "slice-0-11b-panel-condition-seal-weight-active",
    text: "Seal Weight raises route supply costs by 6% for the active run.",
    condition: { kind: "rainline_condition_active", conditionId: "seal_weight" }
  },
  {
    id: "slice-0-11b-panel-condition-primer-fog-mastered",
    text: "Mastered Primer Fog stays filed as a permanent condition proof.",
    condition: { kind: "rainline_condition_completed", conditionId: "primer_fog" }
  },
  {
    id: "slice-0-11b-panel-condition-seal-weight-mastered",
    text: "Mastered Seal Weight stays filed as a permanent condition proof.",
    condition: { kind: "rainline_condition_completed", conditionId: "seal_weight" }
  },
  {
    id: "slice-0-11b-panel-weight-glowhouse",
    text: "Companion placeholder weight: Skylight Seed Cache favors future Glowhouse affinity.",
    condition: { kind: "memory_primer", upgradeId: "skylight_seed_cache" }
  },
  {
    id: "slice-0-11b-panel-weight-dockhand",
    text: "Companion placeholder weight: Dockhand Return Drill favors future dock affinity.",
    condition: { kind: "memory_primer", upgradeId: "dockhand_return_drill" }
  },
  {
    id: "slice-0-11b-panel-weight-solder",
    text: "Companion placeholder weight: Solder Label Habit favors future Solder Nook affinity.",
    condition: { kind: "memory_primer", upgradeId: "solder_label_habit" }
  },
  {
    id: "slice-0-11b-panel-weight-archive",
    text: "Companion placeholder weight: Archive Margin Codes favors future archive affinity.",
    condition: { kind: "memory_primer", upgradeId: "archive_margin_codes" }
  },
  {
    id: "slice-0-11b-panel-weight-postcard",
    text: "Companion placeholder weight: Rainline Postcard Routine favors future dock evidence affinity.",
    condition: { kind: "memory_primer", upgradeId: "rainline_postcard_routine" }
  },
  {
    id: "slice-0-11b-panel-paired-seed-cache",
    text: "Paired proof: Seed Cache Vellum strengthens Skylight Seed Cache through Watershed scaling.",
    condition: { kind: "all", conditions: [{ kind: "memory_primer", upgradeId: "skylight_seed_cache" }, { kind: "watershed_seal", sealId: "seed_cache_vellum" }] }
  },
  {
    id: "slice-0-11b-panel-paired-dock-knot",
    text: "Paired proof: Dock Return Knot strengthens Dockhand Return Drill through Watershed scaling.",
    condition: { kind: "all", conditions: [{ kind: "memory_primer", upgradeId: "dockhand_return_drill" }, { kind: "watershed_seal", sealId: "dock_return_knot" }] }
  },
  {
    id: "slice-0-11b-panel-paired-margin-stamp",
    text: "Paired proof: Archive Margin Stamp strengthens Archive Margin Codes through Watershed scaling.",
    condition: { kind: "all", conditions: [{ kind: "memory_primer", upgradeId: "archive_margin_codes" }, { kind: "watershed_seal", sealId: "archive_margin_stamp" }] }
  }
];

export const SLICE_0_11C_PANEL_DIALOGUE: MiriDialogueDefinition[] = [
  {
    id: "slice-0-11c-panel-route-sump",
    text: "Sump Orchard Walkway logged: stake overflow before it becomes a surprise.",
    condition: { kind: "route_completed", routeId: "sump_orchard_walkway", min: 1 }
  },
  {
    id: "slice-0-11c-panel-route-bridge",
    text: "Kettle Bridge Service logged: crosswind notes need braces, not optimism.",
    condition: { kind: "route_completed", routeId: "kettle_bridge_service", min: 1 }
  },
  {
    id: "slice-0-11c-panel-route-ticket",
    text: "Lamplit Ticket Hall logged: stub dates can become route dates.",
    condition: { kind: "route_completed", routeId: "lamplit_ticket_hall", min: 1 }
  },
  {
    id: "slice-0-11c-panel-route-observatory",
    text: "Dripline Observatory logged: rainmarks are now board marks.",
    condition: { kind: "route_completed", routeId: "dripline_observatory_steps", min: 1 }
  },
  {
    id: "slice-0-11c-panel-route-north-pump",
    text: "North Pump Causeway logged: lower-bound Rainline Commons route set is closed.",
    condition: { kind: "route_completed", routeId: "north_pump_causeway", min: 1 }
  },
  {
    id: "slice-0-11c-panel-project-sump",
    text: "Stake Sump Orchard Walkway is available; build the text-only orchard stake marker.",
    condition: { kind: "project_available", projectId: "stake-sump-orchard-walkway" }
  },
  {
    id: "slice-0-11c-panel-project-bridge",
    text: "Brace Kettle Bridge Service is available; build the text-only bridge brace marker.",
    condition: { kind: "project_available", projectId: "brace-kettle-bridge-service" }
  },
  {
    id: "slice-0-11c-panel-project-ticket",
    text: "Sort Ticket Hall Stubs is available; build the text-only ticket sorter marker.",
    condition: { kind: "project_available", projectId: "sort-ticket-hall-stubs" }
  },
  {
    id: "slice-0-11c-panel-project-observatory",
    text: "Calibrate Observatory Rainmarks is available; build the text-only rainmark marker.",
    condition: { kind: "project_available", projectId: "calibrate-observatory-rainmarks" }
  },
  {
    id: "slice-0-11c-panel-project-north-pump",
    text: "Seal North Pump Causeway is available; build the text-only north pump marker.",
    condition: { kind: "project_available", projectId: "seal-north-pump-causeway" }
  },
  {
    id: "slice-0-11c-panel-primer-rain-tick",
    text: "Rain-Tick Index: route timers keep a small remembered cadence.",
    condition: { kind: "memory_primer", upgradeId: "rain_tick_index" }
  },
  {
    id: "slice-0-11c-panel-primer-checklist",
    text: "Crew Lantern Checklist: future runs begin with a small supply floor.",
    condition: { kind: "memory_primer", upgradeId: "crew_lantern_checklist" }
  },
  {
    id: "slice-0-11c-panel-primer-mudprint",
    text: "Mudprint Sorting Ritual: route-data and route-memory planning get a small lift.",
    condition: { kind: "memory_primer", upgradeId: "mudprint_sorting_ritual" }
  },
  {
    id: "slice-0-11c-panel-seal-rain-tick",
    text: "Rain-Tick Bell set: the rain cadence survives Watershed wash.",
    condition: { kind: "watershed_seal", sealId: "rain_tick_bell" }
  },
  {
    id: "slice-0-11c-panel-seal-wick",
    text: "Lantern Checklist Wick set: the checklist starts lit next generation.",
    condition: { kind: "watershed_seal", sealId: "lantern_checklist_wick" }
  },
  {
    id: "slice-0-11c-panel-seal-mudprint",
    text: "Mudprint Stamp set: sorted boot marks persist as planning marks.",
    condition: { kind: "watershed_seal", sealId: "mudprint_stamp" }
  },
  {
    id: "slice-0-11c-panel-archive-sump",
    text: "Archive filed: Sump Orchard Waterlist unlocks Orchard Overflow.",
    condition: { kind: "signal_archive_record", recordId: "sump_orchard_waterlist" }
  },
  {
    id: "slice-0-11c-panel-archive-bridge",
    text: "Archive filed: Kettle Bridge Brace Notes unlocks Bridge Crosswind.",
    condition: { kind: "signal_archive_record", recordId: "kettle_bridge_brace_notes" }
  },
  {
    id: "slice-0-11c-panel-archive-ticket",
    text: "Archive filed: Ticket Hall Stub Index unlocks Ticket Static.",
    condition: { kind: "signal_archive_record", recordId: "ticket_hall_stub_index" }
  },
  {
    id: "slice-0-11c-panel-archive-observatory",
    text: "Archive filed: Observatory Rainlog unlocks Observatory Downpour.",
    condition: { kind: "signal_archive_record", recordId: "observatory_rainlog" }
  },
  {
    id: "slice-0-11c-panel-archive-north-pump",
    text: "Archive filed: North Pump Causeway Roll closes the 0.11c evidence chain.",
    condition: { kind: "signal_archive_record", recordId: "north_pump_causeway_roll" }
  },
  {
    id: "slice-0-11c-panel-condition-orchard",
    text: "Condition mastered: Orchard Overflow.",
    condition: { kind: "rainline_condition_completed", conditionId: "orchard_overflow" }
  },
  {
    id: "slice-0-11c-panel-condition-bridge",
    text: "Condition mastered: Bridge Crosswind.",
    condition: { kind: "rainline_condition_completed", conditionId: "bridge_crosswind" }
  },
  {
    id: "slice-0-11c-panel-condition-ticket",
    text: "Condition mastered: Ticket Static.",
    condition: { kind: "rainline_condition_completed", conditionId: "ticket_static" }
  },
  {
    id: "slice-0-11c-panel-condition-observatory",
    text: "Condition mastered: Observatory Downpour.",
    condition: { kind: "rainline_condition_completed", conditionId: "observatory_downpour" }
  }
];

export const MIRI_PANEL_DIALOGUE: MiriDialogueDefinition[] = [
  ...SLICE_0_11C_PANEL_DIALOGUE,
  ...SLICE_0_11B_PANEL_DIALOGUE,
  ...SLICE_0_11A_PANEL_DIALOGUE,
  {
    id: "panel-condition-ledger",
    text: "Condition Ledger turns mastered Rainline Conditions into extra route-memory value at departure.",
    condition: {
      kind: "signal_archive_record",
      recordId: "condition_ledger"
    }
  },
  {
    id: "panel-ration-schedule",
    text: "Ration Schedule raises the Solder Nook automation target so long condition runs need less babysitting.",
    condition: {
      kind: "signal_archive_record",
      recordId: "ration_schedule"
    }
  },
  {
    id: "panel-floodplain-notches",
    text: "Floodplain Notches make route-data rewards stronger after the village proves it can read the water.",
    condition: {
      kind: "signal_archive_record",
      recordId: "floodplain_notches"
    }
  },
  {
    id: "panel-backup-beacon-protocol",
    text: "Backup Beacon Protocol keeps crews faster after a mastered no-beacon departure.",
    condition: {
      kind: "signal_archive_record",
      recordId: "backup_beacon_protocol"
    }
  },
  {
    id: "panel-rainline-condition-active",
    text: "Active Rainline Conditions constrain the next Major Expedition and pay through the archive if the run proves out.",
    condition: { kind: "rainline_condition_active" }
  },
  {
    id: "panel-rainline-condition-mastered",
    text: "Mastered Rainline Conditions stay in the archive as permanent proof, not one-run flavor.",
    condition: {
      kind: "rainline_condition_completed",
      conditionId: "switchyard_blackout"
    }
  },
  {
    id: "greenhouse-visited",
    text: "Glowhouse first: repaired glass keeps the rain out just long enough to grow biomass.",
    condition: { kind: "building_visited", buildingId: "greenhouse" }
  },
  {
    id: "workshop-visited",
    text: "Solder Nook keeps the dry work dry: biomass to parts, parts to packed supplies.",
    condition: { kind: "building_visited", buildingId: "workshop" }
  },
  {
    id: "gate-visited",
    text: "Lantern Gate crews need supplies before they cross the drains. Route notes are how we make the next run less stupid.",
    condition: { kind: "building_visited", buildingId: "expedition_gate" }
  },
  {
    id: "board-visited",
    text: "The Project Board turns wet scrap, relay marks, and route notes into repairs people can point at.",
    condition: { kind: "building_visited", buildingId: "project_board" }
  },
  {
    id: "market-clear",
    text: "Market Alley first-clear data can fund the board, or you can save it for routing and departure prep.",
    condition: { kind: "route_completed", routeId: "market_alley_ruins", min: 1 }
  },
  {
    id: "server-farm-clear",
    text: "Flooded Server Farm confirms the first route was not luck; follow the relay labels toward canal rooftops.",
    condition: { kind: "route_completed", routeId: "flooded_server_farm", min: 1 }
  },
  {
    id: "canal-relay-clear",
    text: "Canal Relay Rooftops gives the board enough signal context to make the switchyard feel less like a dare.",
    condition: { kind: "route_completed", routeId: "canal_relay_rooftops", min: 1 }
  },
  {
    id: "old-arcology-clear",
    text: "Old Arcology Door clears prove the major route is repeatable enough to make leaving worth it.",
    condition: { kind: "route_completed", routeId: "old_arcology_door", min: 1 }
  },
  {
    id: "canal-beacon",
    text: "Rig Lantern Gate Beacon shortens expedition timers and makes active crews easier to spot.",
    condition: { kind: "project_completed", projectId: "rig-lantern-gate-beacon" }
  },
  {
    id: "switchyard-map",
    text: "Map the Switchyard opens the Neon Drain Switchyard route between the server farm and the old door.",
    condition: { kind: "project_completed", projectId: "map-the-switchyard" }
  },
  {
    id: "active-route",
    text: "When a crew is out, watch the expedition card. The route pays out when the timer hits zero.",
    condition: { kind: "active_expedition" }
  },
  {
    id: "no-expeditions",
    text: "No crew has crossed the lantern line yet. That is almost responsible.",
    condition: { kind: "expedition_count", max: 0 }
  },
  {
    id: "first-route",
    text: "First route is logged. The village feed will call out what came back.",
    condition: { kind: "expedition_count", min: 1 }
  },
  {
    id: "quickbar-complete",
    text: "All four stops are marked now. The Map is just the dry version of our soaked route board.",
    condition: { kind: "all_buildings_quickbar" }
  },
  {
    id: "prestige-ready",
    text: "The departure checklist has at least one green path. Launch when you are done squeezing this run.",
    condition: { kind: "prestige_ready" }
  },
  {
    id: "route-memory",
    text: "Route memory makes shortcuts feel like deja vu with better boots.",
    condition: { kind: "resource", resource: "routeMemory", min: 1 }
  }
];
