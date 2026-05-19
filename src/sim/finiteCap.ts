import type { GameState, ResourceBag, ResourceId } from "./types";
import {
  CHARGE_STORAGE_LIMIT,
  LIGHT_SOFT_CAP_THRESHOLD,
  LIGHT_SOFT_STORAGE_LIMIT
} from "./lightSoftCap";

export const RESOURCE_HARD_CAPS: Readonly<Record<ResourceId, number>> = {
  biomass: LIGHT_SOFT_CAP_THRESHOLD,
  parts: 1_000,
  supplies: 500,
  scrap: 1_500_000,
  routeData: 80_000,
  blueprints: 10_000,
  routeMemory: 80_000,
  steam: 250,
  // B4b Charge probe mints roughly 30-75 Charge per Major Expedition across
  // the 200m-500m Light range with the strongest test rig, so 1,000 is a
  // non-load-bearing overflow wall at more than 10x the per-run storage-wall mint.
  charge: CHARGE_STORAGE_LIMIT
};

export const RESOURCE_STORAGE_LIMITS: Readonly<Record<ResourceId, number>> = {
  ...RESOURCE_HARD_CAPS,
  biomass: LIGHT_SOFT_STORAGE_LIMIT
};

export interface FiniteCapSimReport {
  readonly perResource: Readonly<
    Record<
      ResourceId,
      {
        readonly peak: number;
        readonly cap: number;
        readonly peakFractionOfCap: number;
        readonly framesAtCap: number;
      }
    >
  >;
  readonly anyResourceHitCap: boolean;
  readonly worstHeadroomFraction: number;
}

const RESOURCE_IDS: readonly ResourceId[] = [
  "biomass",
  "parts",
  "supplies",
  "scrap",
  "routeData",
  "blueprints",
  "routeMemory",
  "steam",
  "charge"
];

export function clampResourceAmount(
  resource: ResourceId,
  value: number
): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(value, RESOURCE_STORAGE_LIMITS[resource]);
}

export function clampResourceBag(bag: ResourceBag): ResourceBag {
  return {
    biomass: clampResourceAmount("biomass", bag.biomass),
    parts: clampResourceAmount("parts", bag.parts),
    supplies: clampResourceAmount("supplies", bag.supplies),
    scrap: clampResourceAmount("scrap", bag.scrap),
    routeData: clampResourceAmount("routeData", bag.routeData),
    blueprints: clampResourceAmount("blueprints", bag.blueprints),
    routeMemory: clampResourceAmount("routeMemory", bag.routeMemory),
    steam: clampResourceAmount("steam", bag.steam),
    charge: clampResourceAmount("charge", bag.charge)
  };
}

export function isResourceAtCap(
  resource: ResourceId,
  value: number,
  threshold = 1
): boolean {
  if (!Number.isFinite(value) || value < 0) return false;
  const capThreshold = Math.max(0, Math.min(1, threshold));
  return value >= RESOURCE_HARD_CAPS[resource] * capThreshold;
}

export function createFiniteCapSimTracker(): {
  readonly report: () => FiniteCapSimReport;
  readonly observe: (state: GameState, elapsedSeconds: number) => void;
} {
  const peaks = zeroResourceBag();
  const framesAtCap = zeroResourceBag();
  let observed = false;

  return {
    observe(state) {
      observed = true;
      for (const resource of RESOURCE_IDS) {
        const value = clampResourceAmount(resource, state.resources[resource]);
        peaks[resource] = Math.max(peaks[resource], value);
        if (isResourceAtCap(resource, value)) {
          framesAtCap[resource] += 1;
        }
      }
    },
    report() {
      const perResource = RESOURCE_IDS.reduce((report, resource) => {
        const peak = peaks[resource];
        const cap = RESOURCE_HARD_CAPS[resource];
        report[resource] = {
          peak,
          cap,
          peakFractionOfCap: peak / cap,
          framesAtCap: framesAtCap[resource]
        };
        return report;
      }, {} as Record<ResourceId, FiniteCapSimReport["perResource"][ResourceId]>);
      const headroomFractions = RESOURCE_IDS.map((resource) =>
        Math.max(0, 1 - perResource[resource].peakFractionOfCap)
      );

      return {
        perResource,
        anyResourceHitCap: RESOURCE_IDS.some(
          (resource) => framesAtCap[resource] > 0
        ),
        worstHeadroomFraction: observed ? Math.min(...headroomFractions) : 1
      };
    }
  };
}

function zeroResourceBag(): ResourceBag {
  return {
    biomass: 0,
    parts: 0,
    supplies: 0,
    scrap: 0,
    routeData: 0,
    blueprints: 0,
    routeMemory: 0,
    steam: 0,
    charge: 0
  };
}
