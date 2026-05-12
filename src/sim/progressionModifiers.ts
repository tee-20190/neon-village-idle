import { getActiveCompanionModifiers } from "./companions";
import { getActiveDropModifiers } from "./drops";
import { randomFromSeed } from "./rng";
import type { GameState, ModifierChannel, RouteId } from "./types";

// Duration bonuses compound through repeat-route automation, so keep them tiny
// until route-data pacing gets its own balance pass.
export const ROUTE_YIELD_POINT_TO_PERCENT = 0.1;
export const ROUTE_DURATION_POINT_TO_PERCENT = 0.005;
export const CONDITION_TOLERANCE_POINT_TO_RELIEF_PERCENT = 0.5;
export const SUPPLY_REFUND_POINT_TO_CHANCE_PERCENT = 0.5;
export const MAX_EFFECTIVE_ROUTE_YIELD_PERCENT = 4;
export const MAX_EFFECTIVE_ROUTE_DURATION_REDUCTION_PERCENT = 1;
export const MAX_EFFECTIVE_CONDITION_PENALTY_RELIEF_PERCENT = 20;
export const MAX_EFFECTIVE_SUPPLY_REFUND_CHANCE_PERCENT = 20;
export const MAX_SUPPLY_REFUND_AMOUNT = 4;

const RESERVED_CHANNEL_LABELS: Partial<Record<ModifierChannel, string>> = {
  rare_evidence_chance: "reserved evidence note",
  major_expedition_prep: "reserved departure note"
};

export interface EffectiveProgressionModifiers {
  readonly byChannel: Record<ModifierChannel, number>;
  readonly routeYieldMultiplier: number;
  readonly routeDurationMultiplier: number;
  readonly routeYieldPercent: number;
  readonly routeDurationReductionPercent: number;
  readonly conditionPenaltyReliefPercent: number;
  readonly supplyRefundChancePercent: number;
}

const MODIFIER_CHANNELS: ModifierChannel[] = [
  "route_yield",
  "route_duration",
  "condition_tolerance",
  "rare_evidence_chance",
  "major_expedition_prep",
  "supply_refund_chance"
];

export function getEffectiveProgressionModifiers(
  state: GameState
): EffectiveProgressionModifiers {
  const dropModifiers = getActiveDropModifiers(state);
  const companionModifiers = getActiveCompanionModifiers(state);
  const byChannel = createEmptyModifierRecord();

  for (const channel of MODIFIER_CHANNELS) {
    byChannel[channel] = roundModifier(
      dropModifiers.byChannel[channel] +
        dropModifiers.setBonusByChannel[channel] +
        companionModifiers.byChannel[channel] +
        companionModifiers.codexByChannel[channel]
    );
  }

  const routeYieldPercent = Math.min(
    MAX_EFFECTIVE_ROUTE_YIELD_PERCENT,
    byChannel.route_yield * ROUTE_YIELD_POINT_TO_PERCENT
  );
  const routeDurationReductionPercent = Math.min(
    MAX_EFFECTIVE_ROUTE_DURATION_REDUCTION_PERCENT,
    byChannel.route_duration * ROUTE_DURATION_POINT_TO_PERCENT
  );
  const conditionPenaltyReliefPercent = Math.min(
    MAX_EFFECTIVE_CONDITION_PENALTY_RELIEF_PERCENT,
    byChannel.condition_tolerance * CONDITION_TOLERANCE_POINT_TO_RELIEF_PERCENT
  );
  const supplyRefundChancePercent = Math.min(
    MAX_EFFECTIVE_SUPPLY_REFUND_CHANCE_PERCENT,
    byChannel.supply_refund_chance * SUPPLY_REFUND_POINT_TO_CHANCE_PERCENT
  );

  return {
    byChannel,
    routeYieldMultiplier: roundMultiplier(1 + routeYieldPercent / 100),
    routeDurationMultiplier: roundMultiplier(
      1 - routeDurationReductionPercent / 100
    ),
    routeYieldPercent,
    routeDurationReductionPercent,
    conditionPenaltyReliefPercent,
    supplyRefundChancePercent
  };
}

export function applyConditionToleranceToPenaltyMultiplier(
  multiplier: number,
  conditionPenaltyReliefPercent: number
): number {
  if (multiplier <= 1) return multiplier;

  const reliefRatio =
    Math.min(
      MAX_EFFECTIVE_CONDITION_PENALTY_RELIEF_PERCENT,
      Math.max(0, conditionPenaltyReliefPercent)
    ) / 100;
  const penaltyPortion = multiplier - 1;
  return roundMultiplier(1 + penaltyPortion * (1 - reliefRatio));
}

export function rollSupplyRefundAmount(
  modifiers: Pick<EffectiveProgressionModifiers, "supplyRefundChancePercent">,
  suppliesSpent: number,
  expeditionSeed: number,
  routeId: RouteId
): number {
  const spent = Math.max(0, Math.floor(suppliesSpent));
  if (spent <= 0) return 0;

  const chancePercent = Math.min(
    MAX_EFFECTIVE_SUPPLY_REFUND_CHANCE_PERCENT,
    Math.max(0, modifiers.supplyRefundChancePercent)
  );
  if (chancePercent <= 0) return 0;

  const roll = randomUnit(expeditionSeed, routeId, "supply-refund");
  if (roll > chancePercent / 100) return 0;

  return Math.min(spent, MAX_SUPPLY_REFUND_AMOUNT);
}

export function formatEffectiveModifierLabel(
  channel: ModifierChannel,
  value: number
): string {
  if (RESERVED_CHANNEL_LABELS[channel]) {
    return formatReservedModifierLabel(channel);
  }

  switch (channel) {
    case "route_yield":
      return `+${formatEffectivePercent(
        value * ROUTE_YIELD_POINT_TO_PERCENT
      )}% route yield`;
    case "route_duration":
      return `-${formatEffectivePercent(
        value * ROUTE_DURATION_POINT_TO_PERCENT
      )}% route time`;
    case "condition_tolerance":
      return `${formatEffectivePercent(
        value * CONDITION_TOLERANCE_POINT_TO_RELIEF_PERCENT
      )}% condition relief`;
    case "supply_refund_chance":
      return `+${formatEffectivePercent(
        value * SUPPLY_REFUND_POINT_TO_CHANCE_PERCENT
      )}% supply refund chance`;
    default:
      return formatReservedModifierLabel(channel);
  }
}

function formatReservedModifierLabel(channel: ModifierChannel): string {
  return `${
    RESERVED_CHANNEL_LABELS[channel] ?? channel.replaceAll("_", " ")
  } (reserved, no active effect)`;
}

function createEmptyModifierRecord(): Record<ModifierChannel, number> {
  return Object.fromEntries(
    MODIFIER_CHANNELS.map((channel) => [channel, 0])
  ) as Record<ModifierChannel, number>;
}

function roundModifier(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function roundMultiplier(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function formatEffectivePercent(value: number): string {
  if (value === 0) return "0";
  if (Math.abs(value) < 0.1) return value.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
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
