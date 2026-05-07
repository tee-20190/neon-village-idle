import type {
  BuildingId,
  RainlineConditionId,
  ResourceId,
  RouteId,
  SignalArchiveRecordId,
  VillageProjectId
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
  | { kind: "watershed_ready" }
  | { kind: "watershed_completed"; min?: number };

export interface MiriDialogueDefinition {
  id: string;
  text: string;
  condition: MiriDialogueCondition;
}

export const MIRI_PRIMARY_DIALOGUE: MiriDialogueDefinition[] = [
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

export const MIRI_PANEL_DIALOGUE: MiriDialogueDefinition[] = [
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
