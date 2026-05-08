import { ROUTE_ORDER } from "./expeditionRoutes";
import type {
  DropDefId,
  DropRarity,
  DropSlot,
  ModifierChannel,
  RouteId,
  SetId
} from "../sim/types";

/** Data-only definition for one expedition drop starter item. */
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

/** Data-only definition for a starter set bonus keyed by drop definition ids. */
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

const STARTER_DROP_DEFINITIONS: DropDefinition[] = [
  {
    id: "silt_glass_lens",
    name: "Silt Glass Lens",
    slot: "lens",
    baseRarity: "common",
    modifierChannel: "route_yield",
    modifierValueRange: RARITY_VALUE_RANGES.common,
    setMembership: null,
    acquisitionRouteHint: "market_alley_ruins",
    iconPath: "visuals/generated/drops/silt_glass.png",
    flavor: "A washed-clear bottle curve that makes small salvage markings easier to read."
  },
  {
    id: "canal_memory_lens",
    name: "Canal Memory Lens",
    slot: "lens",
    baseRarity: "rare",
    modifierChannel: "rare_evidence_chance",
    modifierValueRange: RARITY_VALUE_RANGES.rare,
    setMembership: "canal_memory",
    acquisitionRouteHint: "canal_relay_rooftops",
    iconPath: "visuals/generated/drops/silt_glass.png",
    flavor: "Its rim holds a soft relay reflection, like the rain kept one useful note."
  },
  {
    id: "drain_hook_kit",
    name: "Drain Hook Kit",
    slot: "kit",
    baseRarity: "uncommon",
    modifierChannel: "route_duration",
    modifierValueRange: RARITY_VALUE_RANGES.uncommon,
    setMembership: null,
    acquisitionRouteHint: "neon_drain_switchyard",
    iconPath: "visuals/generated/drops/drain_hook.png",
    flavor: "A neat coil of grab hooks and dry tape for making awkward routes feel familiar."
  },
  {
    id: "canal_spool_kit",
    name: "Canal Memory Spool",
    slot: "kit",
    baseRarity: "epic",
    modifierChannel: "major_expedition_prep",
    modifierValueRange: RARITY_VALUE_RANGES.epic,
    setMembership: "canal_memory",
    acquisitionRouteHint: "flooded_server_farm",
    iconPath: "visuals/generated/drops/canal_spool.png",
    flavor: "A careful spool of marked wire that remembers which bridges stayed kind."
  },
  {
    id: "pebble_knot_charm",
    name: "Pebble Knot Charm",
    slot: "charm",
    baseRarity: "common",
    modifierChannel: "condition_tolerance",
    modifierValueRange: RARITY_VALUE_RANGES.common,
    setMembership: null,
    acquisitionRouteHint: "market_alley_ruins",
    iconPath: "visuals/generated/drops/pebble_knot.png",
    flavor: "Two rain-smooth stones tied in cable thread for steady hands on rough nights."
  },
  {
    id: "lantern_receipt_charm",
    name: "Lantern Receipt Charm",
    slot: "charm",
    baseRarity: "legendary",
    modifierChannel: "supply_refund_chance",
    modifierValueRange: RARITY_VALUE_RANGES.legendary,
    setMembership: null,
    acquisitionRouteHint: "signal_lantern_causeway",
    iconPath: "visuals/generated/drops/pebble_knot.png",
    flavor: "A folded causeway chit that somehow always points back to a stocked shelf."
  }
];

const STARTER_SET_DEFINITIONS: SetDefinition[] = [
  {
    id: "canal_memory",
    name: "Canal Memory",
    pieceDefIds: ["canal_memory_lens", "canal_spool_kit"],
    bonusChannel: "route_yield",
    bonusValuePerPiece: 3,
    flavor: "Matched canal keepsakes make the crew better at reading what the rain left behind."
  }
];

const STARTER_DROP_WEIGHTS = STARTER_DROP_DEFINITIONS.map((definition) => ({
  defId: definition.id,
  weight: 1
}));

const STARTER_RARITY_WEIGHTS: Record<DropRarity, number> = {
  common: 52,
  uncommon: 28,
  rare: 14,
  epic: 5,
  legendary: 1
};

/** Minimal 0.14 drop tables; 0.15 differentiates per-route weights. */
export const DROP_TABLES: ReadonlyMap<RouteId, DropTable> = new Map(
  ROUTE_ORDER.map((routeId) => [
    routeId,
    {
      baseChance: 0.15,
      rarityWeights: STARTER_RARITY_WEIGHTS,
      weights: STARTER_DROP_WEIGHTS
    }
  ])
);

const DROP_DEFINITIONS_BY_ID = new Map(
  STARTER_DROP_DEFINITIONS.map((definition) => [definition.id, definition])
);
const SET_DEFINITIONS_BY_ID = new Map(
  STARTER_SET_DEFINITIONS.map((definition) => [definition.id, definition])
);

/** Returns a starter drop definition by id, or undefined for unknown ids. */
export function getDropDefinition(
  id: DropDefId
): DropDefinition | undefined {
  return DROP_DEFINITIONS_BY_ID.get(id);
}

/** Returns a starter set definition by id, or undefined for unknown ids. */
export function getSetDefinition(id: SetId): SetDefinition | undefined {
  return SET_DEFINITIONS_BY_ID.get(id);
}

/** Returns the canonical modifier value range for a rolled rarity. */
export function getRarityValueRange(rarity: DropRarity): [number, number] {
  return [...RARITY_VALUE_RANGES[rarity]];
}

/** Returns all starter drop definitions in stable roster order. */
export function getAllDropDefinitions(): DropDefinition[] {
  return [...STARTER_DROP_DEFINITIONS];
}

/** Returns all starter set definitions in stable roster order. */
export function getAllSetDefinitions(): SetDefinition[] {
  return [...STARTER_SET_DEFINITIONS];
}
