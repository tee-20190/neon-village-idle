import { fmt } from "../format";
import type { ResourceId, Resources } from "../sim/types";

export interface MissingCostLine {
  resource: ResourceId;
  need: number;
  have: number;
  missing: number;
}

export function formatResources(cost: Partial<Resources>): string {
  const parts = Object.entries(cost)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([resource, amount]) => `${fmt(amount ?? 0, 0)} ${resource}`);
  return parts.length ? parts.join(" / ") : "none";
}

export function getMissingCosts(
  resources: Resources,
  cost: Partial<Resources>
): MissingCostLine[] {
  return Object.entries(cost)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([resource, amount]) => {
      const id = resource as ResourceId;
      const need = amount ?? 0;
      const have = resources[id];
      return {
        resource: id,
        need,
        have,
        missing: Math.max(0, need - have)
      };
    })
    .filter((line) => line.missing > 0);
}

export function formatMissingLine(line: MissingCostLine): string {
  return `Need ${fmt(line.need, 0)} ${line.resource}. You have ${fmt(
    line.have,
    0
  )}; missing ${fmt(line.missing, 0)}.`;
}
