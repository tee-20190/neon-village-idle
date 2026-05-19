import { RESOURCE_HARD_CAPS } from "../sim/finiteCap";
import type { Cost, ResourceBag, ResourceId } from "../sim/types";
export { formatDurationCompact } from "../sim/timeFormat";

export const RESOURCE_LABELS: Record<ResourceId, string> = {
  biomass: "biomass",
  parts: "parts",
  supplies: "supplies",
  scrap: "scrap",
  routeData: "route data",
  blueprints: "blueprints",
  routeMemory: "route memory",
  steam: "steam",
  charge: "charge"
};

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const absolute = Math.abs(value);
  if (absolute >= 1_000_000) return `${trimCompact(value / 1_000_000)}m`;
  if (absolute >= 1_000) return `${trimCompact(value / 1_000)}k`;

  const maximumFractionDigits =
    Number.isInteger(value) || absolute >= 100 ? 0 : 1;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits
  }).format(value);
}

export function formatCount(
  value: number,
  singular: string,
  plural = `${singular}s`
): string {
  const formatted = formatNumber(value);
  return `${formatted} ${value === 1 ? singular : plural}`;
}

export function formatResourceAmount(
  resource: ResourceId,
  amount: number
): string {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const formatted = formatCompactNumber(safeAmount);
  return safeAmount === RESOURCE_HARD_CAPS[resource]
    ? `${formatted} at cap`
    : formatted;
}

export function formatRate(amount: number, perSeconds: number): string {
  if (!Number.isFinite(amount) || !Number.isFinite(perSeconds) || perSeconds <= 0) {
    return "0/s";
  }

  return `${formatCompactNumber(Math.max(0, amount / perSeconds))}/s`;
}

export function formatCostList(costs: Cost[]): string {
  return costs
    .map(
      (cost) =>
        `${formatResourceAmount(cost.resource, cost.amount)} ${
          RESOURCE_LABELS[cost.resource]
        }`
    )
    .join(", ");
}

export function formatCostObject(
  costs: Partial<Record<ResourceId, number>>
): string {
  return formatCostList(
    Object.entries(costs).map(([resource, amount]) => ({
      resource: resource as ResourceId,
      amount: amount ?? 0
    }))
  );
}

export function formatResourceObject(
  resources: Partial<Record<ResourceId, number>>,
  multiplier = 1
): string {
  const entries = Object.entries(resources);
  if (entries.length === 0) return "none";
  return formatCostList(
    entries.map(([resource, amount]) => ({
      resource: resource as ResourceId,
      amount: (amount ?? 0) * multiplier
    }))
  );
}

export function formatRewardDefinitions(
  rewards: Cost[],
  multiplier = 1
): string {
  if (rewards.length === 0) return "none";
  return formatCostList(
    rewards.map((reward) => ({
      resource: reward.resource,
      amount: reward.amount * multiplier
    }))
  );
}

export function formatChanceRewards(
  rewards: Array<{ resource: ResourceId; amount: number; chance: number }>,
  multiplier = 1
): string {
  if (rewards.length === 0) return "none";
  return rewards
    .map(
      (reward) =>
        `${Math.round(reward.chance * 100)}% ${formatResourceAmount(
          reward.resource,
          reward.amount * multiplier
        )} ${RESOURCE_LABELS[reward.resource]}`
    )
    .join(", ");
}

export function formatTimer(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${minutes.toString().padStart(2, "0")}m`;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatTimerPair(
  remainingMs: number,
  durationMs: number
): string {
  return `${formatClock(remainingMs)} / ${formatClock(durationMs)}`;
}

export function formatExpeditionProgress({
  remainingMs,
  durationMs,
  now = Date.now()
}: {
  remainingMs: number;
  durationMs: number;
  now?: number;
}): {
  progressFraction: number;
  remainingLabel: string;
  etaLabel: string | null;
} {
  const safeDuration = Math.max(0, durationMs);
  const safeRemaining = Math.max(0, remainingMs);
  const progressFraction =
    safeDuration > 0
      ? Math.min(1, Math.max(0, (safeDuration - safeRemaining) / safeDuration))
      : 0;
  const etaDate = new Date(now + safeRemaining);
  const etaLabel =
    safeRemaining > 0
      ? `returns at ${etaDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        })}`
      : null;

  return {
    progressFraction,
    remainingLabel: formatClock(safeRemaining),
    etaLabel
  };
}

export function formatRequirementProgress(
  current: number | boolean,
  required: number | boolean
): string {
  if (typeof current === "boolean" || typeof required === "boolean") {
    return current === required ? "Complete" : "Pending";
  }
  return `${formatNumber(current)} / ${formatNumber(required)}`;
}

export function formatMissingCosts(costs: Cost[]): string {
  return costs
    .map(
      (cost) =>
        `${formatResourceAmount(cost.resource, cost.amount)} more ${
          RESOURCE_LABELS[cost.resource]
        }`
    )
    .join(", ");
}

export function getMissingCosts(resources: ResourceBag, costs: Cost[]): Cost[] {
  return costs
    .map((cost) => ({
      resource: cost.resource,
      amount: Math.max(0, cost.amount - resources[cost.resource])
    }))
    .filter((cost) => cost.amount > 0);
}

function trimCompact(value: number): string {
  return value.toFixed(value >= 100 ? 0 : 1).replace(/\.0$/, "");
}

function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const safeValue = Math.max(0, value);
  const absolute = Math.abs(safeValue);
  if (absolute >= 1_000_000_000) {
    return `${trimCompact(safeValue / 1_000_000_000)}b`;
  }
  if (absolute >= 1_000_000) {
    return `${trimCompact(safeValue / 1_000_000)}m`;
  }
  if (absolute >= 1_000) return `${trimCompact(safeValue / 1_000)}k`;

  const maximumFractionDigits =
    Number.isInteger(safeValue) || absolute >= 100 ? 0 : 1;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits
  }).format(safeValue);
}
