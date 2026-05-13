import { ALL_ROUTE_IDS } from "./expeditionRoutes";
import type {
  DropDefId,
  DropRarity,
  DropSlot,
  ModifierChannel,
  RouteId,
  SetId
} from "../sim/types";

/** Data-only definition for one expedition drop item. */
export interface DropDefinition {
  id: DropDefId;
  name: string;
  slot: DropSlot;
  baseRarity: DropRarity;
  modifierChannel: ModifierChannel;
  modifierValueRange: [number, number];
  setMembership: SetId | null;
  acquisitionRouteHint: RouteId | null;
  iconPath: string;
  flavor: string;
}

/** Data-only definition for a drop set bonus keyed by drop definition ids. */
export interface SetDefinition {
  id: SetId;
  name: string;
  pieceDefIds: DropDefId[];
  bonusChannel: ModifierChannel;
  bonusValuePerPiece: number;
  flavor: string;
}

/** Per-route drop chance and weighted item entries used by the sim engine. */
export interface DropTable {
  baseChance: number;
  rarityWeights: Record<DropRarity, number>;
  weights: Array<{ defId: DropDefId; weight: number }>;
}

const RARITY_VALUE_RANGES: Record<DropRarity, [number, number]> = {
  common: [1, 3],
  uncommon: [2, 5],
  rare: [4, 6],
  epic: [5, 7],
  legendary: [6, 8]
};

const SET_IDS = [
  "canal_silt",
  "lantern_watch",
  "greenline_cuttings",
  "beacon_relay",
  "switchyard_hand",
  "hatch_dust"
] as const satisfies readonly SetId[];

type CanonicalSetId = (typeof SET_IDS)[number];

const DROP_DEFINITIONS: DropDefinition[] = [
  {
    id: "drop.silt_glass",
    name: "Silt Glass",
    slot: "lens",
    baseRarity: "common",
    modifierChannel: "route_yield",
    modifierValueRange: RARITY_VALUE_RANGES.common,
    setMembership: "canal_silt",
    acquisitionRouteHint: "market_alley_ruins",
    iconPath: "visuals/generated/drops/drop.silt_glass.png",
    flavor: "Clouded canal glass makes faded salvage marks easier to trust."
  },
  {
    id: "drop.canal_spool",
    name: "Canal Spool",
    slot: "kit",
    baseRarity: "uncommon",
    modifierChannel: "supply_refund_chance",
    modifierValueRange: RARITY_VALUE_RANGES.uncommon,
    setMembership: "canal_silt",
    acquisitionRouteHint: "flooded_server_farm",
    iconPath: "visuals/generated/drops/drop.canal_spool.png",
    flavor: "Minted copper wire keeps one more bridge note dry."
  },
  {
    id: "drop.drain_hook",
    name: "Drain Hook",
    slot: "kit",
    baseRarity: "uncommon",
    modifierChannel: "route_duration",
    modifierValueRange: RARITY_VALUE_RANGES.uncommon,
    setMembership: "canal_silt",
    acquisitionRouteHint: "neon_drain_switchyard",
    iconPath: "visuals/generated/drops/drop.drain_hook.png",
    flavor: "A mossed hook turns awkward canal reaches into familiar handholds."
  },
  {
    id: "drop.pebble_knot",
    name: "Pebble Knot",
    slot: "charm",
    baseRarity: "common",
    modifierChannel: "condition_tolerance",
    modifierValueRange: RARITY_VALUE_RANGES.common,
    setMembership: "canal_silt",
    acquisitionRouteHint: "market_alley_ruins",
    iconPath: "visuals/generated/drops/drop.pebble_knot.png",
    flavor: "Three rain-smooth stones give the crew a small steady ritual."
  },
  {
    id: "drop.amber_loupe",
    name: "Amber Loupe",
    slot: "lens",
    baseRarity: "uncommon",
    modifierChannel: "route_yield",
    modifierValueRange: RARITY_VALUE_RANGES.uncommon,
    setMembership: "lantern_watch",
    acquisitionRouteHint: "signal_lantern_causeway",
    iconPath: "visuals/generated/drops/drop.amber_loupe.png",
    flavor: "Warm glass catches the small marks lantern crews tend to miss."
  },
  {
    id: "drop.wick_trimmer",
    name: "Wick Trimmer",
    slot: "kit",
    baseRarity: "rare",
    modifierChannel: "route_duration",
    modifierValueRange: RARITY_VALUE_RANGES.rare,
    setMembership: "lantern_watch",
    acquisitionRouteHint: "signal_lantern_causeway",
    iconPath: "visuals/generated/drops/drop.wick_trimmer.png",
    flavor: "Old brass scissors make signal stops feel less improvised."
  },
  {
    id: "drop.match_tin",
    name: "Match Tin",
    slot: "charm",
    baseRarity: "common",
    modifierChannel: "supply_refund_chance",
    modifierValueRange: RARITY_VALUE_RANGES.common,
    setMembership: "lantern_watch",
    acquisitionRouteHint: "lamplit_ticket_hall",
    iconPath: "visuals/generated/drops/drop.match_tin.png",
    flavor: "A battered tin keeps dry count of what can come back unused."
  },
  {
    id: "drop.lantern_bead",
    name: "Lantern Bead",
    slot: "charm",
    baseRarity: "legendary",
    modifierChannel: "route_duration",
    modifierValueRange: RARITY_VALUE_RANGES.legendary,
    setMembership: "lantern_watch",
    acquisitionRouteHint: "signal_lantern_causeway",
    iconPath: "visuals/generated/drops/drop.lantern_bead.png",
    flavor: "A single amber bead remembers patient causeway timing."
  },
  {
    id: "drop.mossglass",
    name: "Mossglass",
    slot: "lens",
    baseRarity: "common",
    modifierChannel: "route_yield",
    modifierValueRange: RARITY_VALUE_RANGES.common,
    setMembership: "greenline_cuttings",
    acquisitionRouteHint: "sump_orchard_walkway",
    iconPath: "visuals/generated/drops/drop.mossglass.png",
    flavor: "Living green leaves one clear corner for reading damp labels."
  },
  {
    id: "drop.fern_tube",
    name: "Fern Tube",
    slot: "lens",
    baseRarity: "rare",
    modifierChannel: "condition_tolerance",
    modifierValueRange: RARITY_VALUE_RANGES.rare,
    setMembership: "greenline_cuttings",
    acquisitionRouteHint: "sump_orchard_walkway",
    iconPath: "visuals/generated/drops/drop.fern_tube.png",
    flavor: "A curled fern peep makes flood-season markers feel less harsh."
  },
  {
    id: "drop.graft_tube",
    name: "Graft Tube",
    slot: "kit",
    baseRarity: "epic",
    modifierChannel: "condition_tolerance",
    modifierValueRange: RARITY_VALUE_RANGES.epic,
    setMembership: "greenline_cuttings",
    acquisitionRouteHint: "civic_pumpworks_gallery",
    iconPath: "visuals/generated/drops/drop.graft_tube.png",
    flavor: "A tiny green shoot suspended in sap marks patient repair work."
  },
  {
    id: "drop.seed_pod",
    name: "Seed Pod",
    slot: "charm",
    baseRarity: "uncommon",
    modifierChannel: "route_yield",
    modifierValueRange: RARITY_VALUE_RANGES.uncommon,
    setMembership: "greenline_cuttings",
    acquisitionRouteHint: "sump_orchard_walkway",
    iconPath: "visuals/generated/drops/drop.seed_pod.png",
    flavor: "A closed pod waits for the right route note before splitting."
  },
  {
    id: "drop.pylon_mirror",
    name: "Pylon Mirror",
    slot: "lens",
    baseRarity: "rare",
    modifierChannel: "route_duration",
    modifierValueRange: RARITY_VALUE_RANGES.rare,
    setMembership: "beacon_relay",
    acquisitionRouteHint: "canal_relay_rooftops",
    iconPath: "visuals/generated/drops/drop.pylon_mirror.png",
    flavor: "A tiny dish catches relay truth from crooked angles."
  },
  {
    id: "drop.antenna_glass",
    name: "Antenna Glass",
    slot: "lens",
    baseRarity: "epic",
    modifierChannel: "route_duration",
    modifierValueRange: RARITY_VALUE_RANGES.epic,
    setMembership: "beacon_relay",
    acquisitionRouteHint: "aqueduct_signal_spine",
    iconPath: "visuals/generated/drops/drop.antenna_glass.png",
    flavor: "A wire-wrapped peep finds the signal lane before boots do."
  },
  {
    id: "drop.relay_coil",
    name: "Relay Coil",
    slot: "kit",
    baseRarity: "uncommon",
    modifierChannel: "route_duration",
    modifierValueRange: RARITY_VALUE_RANGES.uncommon,
    setMembership: "beacon_relay",
    acquisitionRouteHint: "canal_relay_rooftops",
    iconPath: "visuals/generated/drops/drop.relay_coil.png",
    flavor: "A round coil keeps departure chatter from fraying."
  },
  {
    id: "drop.signal_pip",
    name: "Signal Pip",
    slot: "charm",
    baseRarity: "common",
    modifierChannel: "condition_tolerance",
    modifierValueRange: RARITY_VALUE_RANGES.common,
    setMembership: "beacon_relay",
    acquisitionRouteHint: "stormglass_transit_yard",
    iconPath: "visuals/generated/drops/drop.signal_pip.png",
    flavor: "A violet pip gives a quiet blink when the route wants patience."
  },
  {
    id: "drop.wrench_lens",
    name: "Wrench Lens",
    slot: "lens",
    baseRarity: "uncommon",
    modifierChannel: "route_duration",
    modifierValueRange: RARITY_VALUE_RANGES.uncommon,
    setMembership: "switchyard_hand",
    acquisitionRouteHint: "neon_drain_switchyard",
    iconPath: "visuals/generated/drops/drop.wrench_lens.png",
    flavor: "A magnifier set into a wrench jaw turns repairs into shortcuts."
  },
  {
    id: "drop.pipe_strap",
    name: "Pipe Strap",
    slot: "kit",
    baseRarity: "rare",
    modifierChannel: "supply_refund_chance",
    modifierValueRange: RARITY_VALUE_RANGES.rare,
    setMembership: "switchyard_hand",
    acquisitionRouteHint: "civic_pumpworks_gallery",
    iconPath: "visuals/generated/drops/drop.pipe_strap.png",
    flavor: "An oil-dark strap keeps loose kit from becoming a route tax."
  },
  {
    id: "drop.oil_cloth",
    name: "Oil Cloth",
    slot: "kit",
    baseRarity: "common",
    modifierChannel: "condition_tolerance",
    modifierValueRange: RARITY_VALUE_RANGES.common,
    setMembership: "switchyard_hand",
    acquisitionRouteHint: "blackout_market_roofs",
    iconPath: "visuals/generated/drops/drop.oil_cloth.png",
    flavor: "A folded cloth makes wet switches less dramatic."
  },
  {
    id: "drop.bolt_lanyard",
    name: "Bolt Lanyard",
    slot: "charm",
    baseRarity: "epic",
    modifierChannel: "route_yield",
    modifierValueRange: RARITY_VALUE_RANGES.epic,
    setMembership: "switchyard_hand",
    acquisitionRouteHint: "kettle_bridge_service",
    iconPath: "visuals/generated/drops/drop.bolt_lanyard.png",
    flavor: "A worn bolt on cord reminds the crew which braces mattered."
  },
  {
    id: "drop.etched_glass",
    name: "Etched Glass",
    slot: "lens",
    baseRarity: "legendary",
    modifierChannel: "route_yield",
    modifierValueRange: RARITY_VALUE_RANGES.legendary,
    setMembership: "hatch_dust",
    acquisitionRouteHint: "old_arcology_door",
    iconPath: "visuals/generated/drops/drop.etched_glass.png",
    flavor: "Unreadable rim marks still point toward useful hidden edges."
  },
  {
    id: "drop.hatch_wrench",
    name: "Hatch Wrench",
    slot: "kit",
    baseRarity: "epic",
    modifierChannel: "route_duration",
    modifierValueRange: RARITY_VALUE_RANGES.epic,
    setMembership: "hatch_dust",
    acquisitionRouteHint: "old_arcology_door",
    iconPath: "visuals/generated/drops/drop.hatch_wrench.png",
    flavor: "A heavy wrench carries the calm of doors opened carefully."
  },
  {
    id: "drop.patina_coin",
    name: "Patina Coin",
    slot: "charm",
    baseRarity: "rare",
    modifierChannel: "supply_refund_chance",
    modifierValueRange: RARITY_VALUE_RANGES.rare,
    setMembership: "hatch_dust",
    acquisitionRouteHint: "lamplit_ticket_hall",
    iconPath: "visuals/generated/drops/drop.patina_coin.png",
    flavor: "A half-faced coin keeps old hall ledgers from feeling lost."
  },
  {
    id: "drop.dust_vial",
    name: "Dust Vial",
    slot: "charm",
    baseRarity: "uncommon",
    modifierChannel: "condition_tolerance",
    modifierValueRange: RARITY_VALUE_RANGES.uncommon,
    setMembership: "hatch_dust",
    acquisitionRouteHint: "dripline_observatory_steps",
    iconPath: "visuals/generated/drops/drop.dust_vial.png",
    flavor: "A sealed vial lets the crew compare bad air to known dust."
  }
];

const DROP_SET_DEFINITIONS: SetDefinition[] = [
  {
    id: "canal_silt",
    name: "Canal Silt",
    pieceDefIds: [
      "drop.silt_glass",
      "drop.canal_spool",
      "drop.drain_hook",
      "drop.pebble_knot"
    ],
    bonusChannel: "route_yield",
    bonusValuePerPiece: 1.5,
    flavor: "Canal keepsakes help the crew read small salvage signs together."
  },
  {
    id: "lantern_watch",
    name: "Lantern Watch",
    pieceDefIds: [
      "drop.amber_loupe",
      "drop.wick_trimmer",
      "drop.match_tin",
      "drop.lantern_bead"
    ],
    bonusChannel: "supply_refund_chance",
    bonusValuePerPiece: 1.5,
    flavor: "Lantern tools keep departure supplies counted and dry."
  },
  {
    id: "greenline_cuttings",
    name: "Greenline Cuttings",
    pieceDefIds: [
      "drop.mossglass",
      "drop.fern_tube",
      "drop.graft_tube",
      "drop.seed_pod"
    ],
    bonusChannel: "condition_tolerance",
    bonusValuePerPiece: 1.5,
    flavor: "Living cuttings make hard-weather route notes easier to trust."
  },
  {
    id: "beacon_relay",
    name: "Beacon Relay",
    pieceDefIds: [
      "drop.pylon_mirror",
      "drop.antenna_glass",
      "drop.relay_coil",
      "drop.signal_pip"
    ],
    bonusChannel: "route_duration",
    bonusValuePerPiece: 1.5,
    flavor: "Relay pieces turn scattered signals into better evidence reads."
  },
  {
    id: "switchyard_hand",
    name: "Switchyard Hand",
    pieceDefIds: [
      "drop.wrench_lens",
      "drop.pipe_strap",
      "drop.oil_cloth",
      "drop.bolt_lanyard"
    ],
    bonusChannel: "route_duration",
    bonusValuePerPiece: 1.5,
    flavor: "Switchyard hand tools shorten the route by making repairs plain."
  },
  {
    id: "hatch_dust",
    name: "Hatch Dust",
    pieceDefIds: [
      "drop.etched_glass",
      "drop.hatch_wrench",
      "drop.patina_coin",
      "drop.dust_vial"
    ],
    bonusChannel: "condition_tolerance",
    bonusValuePerPiece: 1.5,
    flavor: "Hatch relics make major departures feel rehearsed instead of rushed."
  }
];

const RARITY_WEIGHTS: Record<DropRarity, number> = {
  common: 52,
  uncommon: 28,
  rare: 14,
  epic: 5,
  legendary: 1
};

type DropTableProfile = {
  baseChance: number;
  setWeights: Record<CanonicalSetId, number>;
};

const BASE_SET_WEIGHTS: Record<CanonicalSetId, number> = {
  canal_silt: 1,
  lantern_watch: 1,
  greenline_cuttings: 1,
  beacon_relay: 1,
  switchyard_hand: 1,
  hatch_dust: 1
};

const ROUTE_DROP_PROFILES: Record<RouteId, DropTableProfile> = {
  market_alley_ruins: routeProfile(0.15, "canal_silt", "lantern_watch"),
  rooftop_scrapline: routeProfile(0.15, "lantern_watch", "canal_silt"),
  flooded_server_farm: routeProfile(0.16, "canal_silt", "hatch_dust"),
  canal_relay_rooftops: routeProfile(0.16, "beacon_relay", "canal_silt"),
  neon_drain_switchyard: routeProfile(0.17, "switchyard_hand", "canal_silt"),
  old_arcology_door: routeProfile(0.17, "hatch_dust", "beacon_relay"),
  signal_lantern_causeway: routeProfile(0.17, "lantern_watch", "beacon_relay"),
  mirror_lane_underpass: routeProfile(0.18, "lantern_watch", "hatch_dust"),
  stormglass_transit_yard: routeProfile(0.18, "beacon_relay", "lantern_watch"),
  aqueduct_signal_spine: routeProfile(0.18, "beacon_relay", "greenline_cuttings"),
  blackout_market_roofs: routeProfile(0.18, "switchyard_hand", "lantern_watch"),
  civic_pumpworks_gallery: routeProfile(0.19, "switchyard_hand", "hatch_dust"),
  sump_orchard_walkway: routeProfile(0.19, "greenline_cuttings", "canal_silt"),
  kettle_bridge_service: routeProfile(0.19, "switchyard_hand", "beacon_relay"),
  lamplit_ticket_hall: routeProfile(0.19, "lantern_watch", "hatch_dust"),
  dripline_observatory_steps: routeProfile(0.2, "hatch_dust", "beacon_relay"),
  north_pump_causeway: routeProfile(0.2, "hatch_dust", "switchyard_hand")
};

/** Full 0.15 drop tables with route-specific set weighting. */
export const DROP_TABLES: ReadonlyMap<RouteId, DropTable> = new Map(
  ALL_ROUTE_IDS.map((routeId) => {
    const profile = ROUTE_DROP_PROFILES[routeId];
    return [
      routeId,
      {
        baseChance: profile.baseChance,
        rarityWeights: RARITY_WEIGHTS,
        weights: buildWeightedEntries(profile)
      }
    ];
  })
);

const DROP_DEFINITIONS_BY_ID = new Map(
  DROP_DEFINITIONS.map((definition) => [definition.id, definition])
);
const SET_DEFINITIONS_BY_ID = new Map(
  DROP_SET_DEFINITIONS.map((definition) => [definition.id, definition])
);

/** Returns a drop definition by id, or undefined for unknown ids. */
export function getDropDefinition(
  id: DropDefId
): DropDefinition | undefined {
  return DROP_DEFINITIONS_BY_ID.get(id);
}

/** Returns a set definition by id, or undefined for unknown ids. */
export function getSetDefinition(id: SetId): SetDefinition | undefined {
  return SET_DEFINITIONS_BY_ID.get(id);
}

/** Returns the canonical modifier value range for a rolled rarity. */
export function getRarityValueRange(rarity: DropRarity): [number, number] {
  return [...RARITY_VALUE_RANGES[rarity]];
}

/** Returns all drop definitions in stable roster order. */
export function getAllDropDefinitions(): DropDefinition[] {
  return [...DROP_DEFINITIONS];
}

/** Returns all set definitions in stable roster order. */
export function getAllSetDefinitions(): SetDefinition[] {
  return [...DROP_SET_DEFINITIONS];
}

function routeProfile(
  baseChance: number,
  primarySet: CanonicalSetId,
  secondarySet: CanonicalSetId
): DropTableProfile {
  return {
    baseChance,
    setWeights: {
      ...BASE_SET_WEIGHTS,
      [primarySet]: 4,
      [secondarySet]: 2
    }
  };
}

function buildWeightedEntries(
  profile: DropTableProfile
): Array<{ defId: DropDefId; weight: number }> {
  return DROP_DEFINITIONS.map((definition) => ({
    defId: definition.id,
    weight: profile.setWeights[definition.setMembership as CanonicalSetId]
  }));
}
