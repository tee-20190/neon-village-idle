import type { ResourceId, Resources } from "./types";

export interface AboveNumber {
  mantissa: number;
  exponent: number;
}

export type AboveResources = Record<ResourceId, AboveNumber>;

export const ABOVE_RESOURCE_IDS: ResourceId[] = [
  "scrap",
  "power",
  "light",
  "charge",
  "height",
  "insight",
  "cogs"
];

export const ABOVE_ZERO: AboveNumber = Object.freeze({ mantissa: 0, exponent: 0 });

export function aboveFromNumber(value: number): AboveNumber {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid AboveNumber input: ${value}`);
  }
  if (value === 0) return ABOVE_ZERO;
  const exponent = Math.floor(Math.log10(value));
  return normalizeAbove({ mantissa: value / Math.pow(10, exponent), exponent });
}

export function aboveFromString(value: string): AboveNumber {
  const trimmed = value.trim().toLowerCase();
  const match = trimmed.match(/^(\d+(?:\.\d+)?|\.\d+)(?:e([+-]?\d+))?$/);
  if (!match) {
    throw new Error(`Invalid AboveNumber string: ${value}`);
  }
  const mantissa = Number(match[1]);
  const exponent = Number(match[2] ?? 0);
  if (!Number.isFinite(mantissa) || !Number.isFinite(exponent)) {
    throw new Error(`Invalid AboveNumber string: ${value}`);
  }
  return normalizeAbove({ mantissa, exponent });
}

export function aboveAdd(left: AboveNumber, right: AboveNumber): AboveNumber {
  const a = normalizeAbove(left);
  const b = normalizeAbove(right);
  if (isAboveZero(a)) return b;
  if (isAboveZero(b)) return a;
  const exponent = Math.max(a.exponent, b.exponent);
  const aScaled = a.mantissa * Math.pow(10, a.exponent - exponent);
  const bScaled = b.mantissa * Math.pow(10, b.exponent - exponent);
  return normalizeAbove({ mantissa: aScaled + bScaled, exponent });
}

export function aboveSubtract(left: AboveNumber, right: AboveNumber): AboveNumber {
  const a = normalizeAbove(left);
  const b = normalizeAbove(right);
  if (isAboveZero(b)) return a;
  if (aboveCompare(a, b) <= 0) return ABOVE_ZERO;
  const exponent = Math.max(a.exponent, b.exponent);
  const aScaled = a.mantissa * Math.pow(10, a.exponent - exponent);
  const bScaled = b.mantissa * Math.pow(10, b.exponent - exponent);
  return normalizeAbove({ mantissa: aScaled - bScaled, exponent });
}

export function aboveScale(value: AboveNumber, factor: number): AboveNumber {
  if (!Number.isFinite(factor) || factor < 0) {
    throw new Error(`Invalid AboveNumber scale: ${factor}`);
  }
  return normalizeAbove({ mantissa: value.mantissa * factor, exponent: value.exponent });
}

export function aboveCompare(left: AboveNumber, right: AboveNumber): number {
  const a = normalizeAbove(left);
  const b = normalizeAbove(right);
  if (a.exponent !== b.exponent) return a.exponent > b.exponent ? 1 : -1;
  if (a.mantissa === b.mantissa) return 0;
  return a.mantissa > b.mantissa ? 1 : -1;
}

export function aboveGte(left: AboveNumber, right: AboveNumber): boolean {
  return aboveCompare(left, right) >= 0;
}

export function aboveToNumber(value: AboveNumber): number | null {
  const normalized = normalizeAbove(value);
  if (isAboveZero(normalized)) return 0;
  if (normalized.exponent > 308) return null;
  const out = normalized.mantissa * Math.pow(10, normalized.exponent);
  return Number.isFinite(out) ? out : null;
}

export function aboveFormat(value: AboveNumber, precision = 2): string {
  const normalized = normalizeAbove(value);
  if (isAboveZero(normalized)) return "0";
  if (normalized.exponent < 6) {
    const asNumber = aboveToNumber(normalized);
    return asNumber === null ? `${normalized.mantissa.toFixed(precision)}e${normalized.exponent}` : asNumber.toFixed(0);
  }
  return `${normalized.mantissa.toFixed(precision)}e${normalized.exponent}`;
}

export function wrapResourcesAsAbove(resources: Resources): AboveResources {
  return ABOVE_RESOURCE_IDS.reduce<AboveResources>((out, id) => {
    out[id] = aboveFromNumber(resources[id]);
    return out;
  }, {} as AboveResources);
}

export function serializeAboveResources(resources: AboveResources): Record<ResourceId, AboveNumber> {
  return ABOVE_RESOURCE_IDS.reduce<Record<ResourceId, AboveNumber>>((out, id) => {
    out[id] = normalizeAbove(resources[id]);
    return out;
  }, {} as Record<ResourceId, AboveNumber>);
}

export function addAboveResourcePatch(
  resources: AboveResources,
  patch: Partial<Record<ResourceId, AboveNumber>>
): AboveResources {
  const next = { ...resources };
  for (const id of ABOVE_RESOURCE_IDS) {
    const amount = patch[id];
    if (!amount) continue;
    next[id] = aboveAdd(next[id], amount);
  }
  return next;
}

export function payAboveCost(
  resources: AboveResources,
  cost: Partial<Record<ResourceId, AboveNumber>>
): AboveResources {
  const next = { ...resources };
  for (const id of ABOVE_RESOURCE_IDS) {
    const amount = cost[id];
    if (!amount) continue;
    next[id] = aboveSubtract(next[id], amount);
  }
  return next;
}

export function canAffordAboveCost(
  resources: AboveResources,
  cost: Partial<Record<ResourceId, AboveNumber>>
): boolean {
  return ABOVE_RESOURCE_IDS.every((id) => {
    const amount = cost[id];
    return !amount || aboveGte(resources[id], amount);
  });
}

export function normalizeAbove(value: AboveNumber): AboveNumber {
  if (!Number.isFinite(value.mantissa) || !Number.isFinite(value.exponent)) {
    throw new Error("AboveNumber must stay finite");
  }
  if (value.mantissa <= 0) return ABOVE_ZERO;
  const shift = Math.floor(Math.log10(value.mantissa));
  const mantissa = value.mantissa / Math.pow(10, shift);
  const exponent = Math.floor(value.exponent + shift);
  return { mantissa, exponent };
}

function isAboveZero(value: AboveNumber): boolean {
  return value.mantissa === 0;
}
