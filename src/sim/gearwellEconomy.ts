import type { ResourceId } from "./types";

export type GearwellResourceMappingStatus =
  | "rename"
  | "provisional"
  | "new/not implemented";

export interface GearwellImplementedResourceMapping {
  readonly resourceId: ResourceId;
  readonly fictionLabel: string;
  readonly displayLabel: string;
  readonly status: GearwellResourceMappingStatus;
  readonly implementation: "current";
}

export interface GearwellFutureResourceMapping {
  readonly resourceId: "steam" | "charge" | "lore";
  readonly fictionLabel: string;
  readonly displayLabel: string;
  readonly status: "new/not implemented";
  readonly implementation: "future";
}

export const GEARWELL_RESOURCE_MAPPINGS: readonly GearwellImplementedResourceMapping[] = [
  {
    resourceId: "biomass",
    fictionLabel: "Light",
    displayLabel: "Light",
    status: "rename",
    implementation: "current"
  },
  {
    resourceId: "parts",
    fictionLabel: "Salvage",
    displayLabel: "Salvage",
    status: "rename",
    implementation: "current"
  },
  {
    resourceId: "scrap",
    fictionLabel: "Slag",
    displayLabel: "Slag",
    status: "provisional",
    implementation: "current"
  },
  {
    resourceId: "supplies",
    fictionLabel: "Provisions",
    displayLabel: "Provisions",
    status: "provisional",
    implementation: "current"
  },
  {
    resourceId: "routeData",
    fictionLabel: "Intel",
    displayLabel: "Intel",
    status: "provisional",
    implementation: "current"
  },
  {
    resourceId: "blueprints",
    fictionLabel: "Schematics",
    displayLabel: "Schematics",
    status: "provisional",
    implementation: "current"
  },
  {
    resourceId: "routeMemory",
    fictionLabel: "Time",
    displayLabel: "Time",
    status: "rename",
    implementation: "current"
  }
] as const;

export const GEARWELL_FUTURE_RESOURCE_MAPPINGS: readonly GearwellFutureResourceMapping[] = [
  {
    resourceId: "steam",
    fictionLabel: "Steam",
    displayLabel: "Steam",
    status: "new/not implemented",
    implementation: "future"
  },
  {
    resourceId: "charge",
    fictionLabel: "Charge",
    displayLabel: "Charge",
    status: "new/not implemented",
    implementation: "future"
  },
  {
    resourceId: "lore",
    fictionLabel: "Lore",
    displayLabel: "Lore",
    status: "new/not implemented",
    implementation: "future"
  }
] as const;
