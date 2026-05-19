export const LIGHT_SOFT_CAP_THRESHOLD = 50_000_000;
export const LIGHT_SOFT_STORAGE_LIMIT = LIGHT_SOFT_CAP_THRESHOLD * 10;
export const LIGHT_SOFT_CAP_EXCESS_FACTOR = 0.375;
export const LIGHT_PRESTIGE_ESCAPE_PREVIEW = "deferred";

export interface LightSoftCapView {
  readonly rawAmount: number;
  readonly effectiveAmount: number;
  readonly threshold: number;
  readonly penaltyFraction: number;
  readonly penaltyPercent: number;
  readonly rawPerSecond: number;
  readonly effectivePerSecond: number;
  readonly rawToEffectiveMultiplier: number;
  readonly status: "below-threshold" | "soft-capped";
  readonly timeToNextPrestige: typeof LIGHT_PRESTIGE_ESCAPE_PREVIEW;
}

export function getEffectiveLightAmount(rawAmount: number): number {
  const safeRawAmount = sanitizeLightValue(rawAmount);
  if (safeRawAmount <= LIGHT_SOFT_CAP_THRESHOLD) return safeRawAmount;

  const excess = safeRawAmount - LIGHT_SOFT_CAP_THRESHOLD;
  return LIGHT_SOFT_CAP_THRESHOLD + excess * LIGHT_SOFT_CAP_EXCESS_FACTOR;
}

export function getLightSoftCapPenaltyFraction(rawAmount: number): number {
  const safeRawAmount = sanitizeLightValue(rawAmount);
  if (safeRawAmount <= 0) return 0;
  const effectiveAmount = getEffectiveLightAmount(safeRawAmount);
  return Math.max(0, Math.min(1, 1 - effectiveAmount / safeRawAmount));
}

export function getEffectiveLightRate(
  rawPerSecond: number,
  rawAmount: number
): number {
  const safeRawRate = sanitizeLightValue(rawPerSecond);
  const safeRawAmount = sanitizeLightValue(rawAmount);
  if (safeRawAmount <= LIGHT_SOFT_CAP_THRESHOLD) return safeRawRate;

  return safeRawRate * (getEffectiveLightAmount(safeRawAmount) / safeRawAmount);
}

export function getLightSoftCapView({
  rawAmount,
  rawPerSecond
}: {
  readonly rawAmount: number;
  readonly rawPerSecond: number;
}): LightSoftCapView {
  const safeRawAmount = sanitizeLightValue(rawAmount);
  const safeRawRate = sanitizeLightValue(rawPerSecond);
  const effectiveAmount = getEffectiveLightAmount(safeRawAmount);
  const effectivePerSecond = getEffectiveLightRate(safeRawRate, safeRawAmount);
  const penaltyFraction = getLightSoftCapPenaltyFraction(safeRawAmount);

  return {
    rawAmount: safeRawAmount,
    effectiveAmount,
    threshold: LIGHT_SOFT_CAP_THRESHOLD,
    penaltyFraction,
    penaltyPercent: Math.round(penaltyFraction * 100),
    rawPerSecond: safeRawRate,
    effectivePerSecond,
    rawToEffectiveMultiplier:
      safeRawAmount > 0 ? effectiveAmount / safeRawAmount : 1,
    status:
      safeRawAmount > LIGHT_SOFT_CAP_THRESHOLD
        ? "soft-capped"
        : "below-threshold",
    timeToNextPrestige: LIGHT_PRESTIGE_ESCAPE_PREVIEW
  };
}

function sanitizeLightValue(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}
