import {
  DROP_TABLES,
  getAllSetDefinitions,
  getDropDefinition,
  getRarityValueRange,
  type DropDefinition,
  type DropTable
} from "../content/dropDefinitions";
import { randomFromSeed } from "./rng";
import type {
  DropInstance,
  DropRarity,
  DropsState,
  GameState,
  ModifierChannel,
  RouteId
} from "./types";

const RARITY_ORDER: DropRarity[] = [
  "common",
  "uncommon",
  "rare",
  "epic",
  "legendary"
];

const MAX_ITEM_MODIFIER_VALUE = 8;
const MAX_CHANNEL_MODIFIER_VALUE = 20;
const MAX_SET_BONUS_VALUE = 6;
const MAX_TOTAL_SET_BONUS_VALUE = 12;

const MODIFIER_CHANNELS: ModifierChannel[] = [
  "route_yield",
  "route_duration",
  "condition_tolerance",
  "rare_evidence_chance",
  "major_expedition_prep",
  "supply_refund_chance"
];

export function generateDropOnRouteReturn(
  state: GameState,
  routeId: RouteId,
  seed: number
): {
  newDrop: DropInstance | null;
  updatedPity: DropsState["pity"];
  updatedNextInstanceId: number;
} {
  if (!state.drops.unlocked) {
    return {
      newDrop: null,
      updatedPity: state.drops.pity,
      updatedNextInstanceId: state.drops.nextInstanceId
    };
  }

  const table = DROP_TABLES.get(routeId);
  if (!table) {
    return {
      newDrop: null,
      updatedPity: incrementPity(state.drops.pity),
      updatedNextInstanceId: state.drops.nextInstanceId
    };
  }

  if (!state.drops.pity.unlockGuaranteeFired) {
    const definition = pickDefinition(
      table,
      routeId,
      seed,
      "unlock-definition",
      (drop) => drop.baseRarity === "common" || drop.baseRarity === "uncommon"
    );
    if (!definition) {
      return {
        newDrop: null,
        updatedPity: {
          ...incrementPity(state.drops.pity),
          unlockGuaranteeFired: true
        },
        updatedNextInstanceId: state.drops.nextInstanceId
      };
    }

    const rarity = randomUnit(seed, routeId, "unlock-rarity") < 0.5
      ? "common"
      : "uncommon";
    return {
      newDrop: createDropInstance(state, routeId, seed, definition, rarity),
      updatedPity: {
        ...incrementPity(state.drops.pity),
        unlockGuaranteeFired: true
      },
      updatedNextInstanceId: state.drops.nextInstanceId + 1
    };
  }

  const dropChance = randomUnit(seed, routeId, "drop-chance");
  if (dropChance > table.baseChance) {
    return {
      newDrop: null,
      updatedPity: incrementPity(state.drops.pity),
      updatedNextInstanceId: state.drops.nextInstanceId
    };
  }

  const definition = pickDefinition(table, routeId, seed, "definition");
  if (!definition) {
    return {
      newDrop: null,
      updatedPity: incrementPity(state.drops.pity),
      updatedNextInstanceId: state.drops.nextInstanceId
    };
  }

  const rarity = rollRarity(
    definition.baseRarity,
    state.drops.pity,
    hashSeed(seed, routeId, "rarity")
  );
  const newDrop = createDropInstance(state, routeId, seed, definition, rarity);

  return {
    newDrop,
    updatedPity: isRareOrBetter(rarity)
      ? {
          ...state.drops.pity,
          routeReturnsSinceRare: 0
        }
      : incrementPity(state.drops.pity),
    updatedNextInstanceId: state.drops.nextInstanceId + 1
  };
}

export function rollRarity(
  baseRarity: DropRarity,
  pity: DropsState["pity"],
  seed: number
): DropRarity {
  const baseIndex = RARITY_ORDER.indexOf(baseRarity);
  const value = randomFromSeed(seed).value;
  const promotion =
    value >= 0.995
      ? 4
      : value >= 0.98
        ? 3
        : value >= 0.9
          ? 2
          : value >= 0.72
            ? 1
            : 0;
  const rolledIndex = Math.min(
    RARITY_ORDER.length - 1,
    baseIndex + Math.max(0, promotion)
  );
  const rolledRarity = RARITY_ORDER[rolledIndex];

  if (
    pity.routeReturnsSinceRare >= pity.nextGuaranteedRareAt &&
    RARITY_ORDER.indexOf(rolledRarity) < RARITY_ORDER.indexOf("rare")
  ) {
    return "rare";
  }

  return rolledRarity;
}

export function rollModifierValue(
  rarity: DropRarity,
  range: [number, number],
  seed: number
): number {
  const rarityRange = getRarityValueRange(rarity);
  const lower = Math.max(0, range[0], rarityRange[0]);
  const upper = Math.min(MAX_ITEM_MODIFIER_VALUE, range[1], rarityRange[1]);
  const boundedUpper = Math.max(lower, upper);
  const value = lower + randomFromSeed(seed).value * (boundedUpper - lower);
  return Math.round(value * 100) / 100;
}

export function getActiveDropModifiers(state: GameState): {
  byChannel: Record<ModifierChannel, number>;
  setBonusByChannel: Record<ModifierChannel, number>;
  totalSetBonus: number;
  aggregateMaxApplied: number;
} {
  const equippedDrops = Object.values(state.drops.equipped)
    .map((instanceId) =>
      state.drops.inventory.find((drop) => drop.instanceId === instanceId)
    )
    .filter((drop): drop is DropInstance => Boolean(drop));
  const byChannel = createEmptyModifierRecord();
  const setBonusByChannel = createEmptyModifierRecord();

  for (const drop of equippedDrops) {
    const definition = getDropDefinition(drop.defId);
    if (!definition) continue;
    byChannel[definition.modifierChannel] = Math.min(
      MAX_CHANNEL_MODIFIER_VALUE,
      byChannel[definition.modifierChannel] +
        Math.min(MAX_ITEM_MODIFIER_VALUE, Math.max(0, drop.rolledModifierValue))
    );
  }

  let totalSetBonus = 0;
  for (const set of getAllSetDefinitions()) {
    const equippedPieceCount = equippedDrops.filter((drop) =>
      set.pieceDefIds.includes(drop.defId)
    ).length;
    if (equippedPieceCount < 2) continue;

    const setBonus = Math.min(
      MAX_SET_BONUS_VALUE,
      set.bonusValuePerPiece * Math.min(equippedPieceCount, 4)
    );
    const appliedSetBonus = Math.min(
      setBonus,
      MAX_TOTAL_SET_BONUS_VALUE - totalSetBonus
    );
    if (appliedSetBonus <= 0) continue;

    setBonusByChannel[set.bonusChannel] += appliedSetBonus;
    totalSetBonus += appliedSetBonus;
  }

  const aggregateMaxApplied =
    sumModifierRecord(byChannel) + sumModifierRecord(setBonusByChannel);

  return {
    byChannel,
    setBonusByChannel,
    totalSetBonus,
    aggregateMaxApplied
  };
}

function createDropInstance(
  state: GameState,
  routeId: RouteId,
  seed: number,
  definition: DropDefinition,
  rarity: DropRarity
): DropInstance {
  return {
    instanceId: state.drops.nextInstanceId,
    defId: definition.id,
    rolledRarity: rarity,
    rolledModifierValue: rollModifierValue(
      rarity,
      getRarityValueRange(rarity),
      hashSeed(seed, routeId, "modifier")
    ),
    refinementLevel: 0,
    acquiredAt: state.totalElapsedMs,
    acquiredRoute: routeId
  };
}

function pickDefinition(
  table: DropTable,
  routeId: RouteId,
  seed: number,
  field: string,
  predicate: (definition: DropDefinition) => boolean = () => true
): DropDefinition | null {
  const weighted: Array<{ definition: DropDefinition; weight: number }> = [];
  for (const entry of table.weights) {
    const definition = getDropDefinition(entry.defId);
    const weight = Math.max(0, entry.weight);
    if (definition && weight > 0 && predicate(definition)) {
      weighted.push({ definition, weight });
    }
  }
  const totalWeight = weighted.reduce((sum, entry) => sum + entry.weight, 0);
  if (totalWeight <= 0) return null;

  let cursor = randomUnit(seed, routeId, field) * totalWeight;
  for (const entry of weighted) {
    cursor -= entry.weight;
    if (cursor <= 0) return entry.definition;
  }
  return weighted.at(-1)?.definition ?? null;
}

function randomUnit(seed: number, routeId: RouteId, field: string): number {
  return randomFromSeed(hashSeed(seed, routeId, field)).value;
}

function hashSeed(seed: number, routeId: RouteId, field: string): number {
  let hash = (seed ^ 0x811c9dc5) >>> 0;
  const text = `${routeId}:${field}`;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function incrementPity(pity: DropsState["pity"]): DropsState["pity"] {
  return {
    ...pity,
    routeReturnsSinceRare: Math.min(
      pity.nextGuaranteedRareAt + 1,
      pity.routeReturnsSinceRare + 1
    )
  };
}

function isRareOrBetter(rarity: DropRarity): boolean {
  return RARITY_ORDER.indexOf(rarity) >= RARITY_ORDER.indexOf("rare");
}

function createEmptyModifierRecord(): Record<ModifierChannel, number> {
  return Object.fromEntries(
    MODIFIER_CHANNELS.map((channel) => [channel, 0])
  ) as Record<ModifierChannel, number>;
}

function sumModifierRecord(record: Record<ModifierChannel, number>): number {
  return MODIFIER_CHANNELS.reduce((sum, channel) => sum + record[channel], 0);
}
