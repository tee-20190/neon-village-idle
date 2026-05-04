import type {
  RouteMemoryUpgradeDefinition,
  RouteMemoryUpgradeId,
  WatershedSealDefinition,
  WatershedSealId
} from "../sim/types";

export const PRESTIGE_CONFIG = {
  requirements: {
    routeData: 180,
    blueprints: 12,
    oldArcologyDoorCompletions: 6
  },
  reward: {
    baseRouteMemory: 1,
    routeDataPerMemory: 50,
    blueprintValue: 1,
    routeCompletionsPerMemory: 5,
    oldArcologyDoorCompletionsPerMemory: 2
  }
} as const;

export const PRESTIGE_REQUIREMENTS = PRESTIGE_CONFIG.requirements;

export const MAJOR_EXPEDITION_COPY = {
  panelIntro:
    "This is the village departure plan. Check the launch path, the return reward, and what the commons keeps before sending the crew past the Lantern Gate.",
  ceremony:
    "Miri reads the route marks aloud, the Board pins the final plan, and the crew leaves knowing what the next run should remember.",
  departureNotification:
    "Departure ceremony: Rainline Commons gathers at the Lantern Gate while Miri reads the route marks aloud and the crew carries the village plan past the rainline.",
  readinessTitle: "Readiness paths",
  rewardTitle: "Return reward",
  ledgerTitle: "Departure ledger",
  nextRunTitle: "Next run improves",
  archiveReady:
    "Archive Departure Plans is filed: this return includes the archive route-memory bonus.",
  archiveMissing:
    "Archive Departure Plans is optional prep: file it before launch for bonus route memory.",
  resetItems: [
    "Biomass, parts, supplies, scrap, and route data",
    "Current route discoveries and active expedition",
    "Project Board builds and normal upgrades"
  ],
  persistItems: [
    "Route memory and blueprints",
    "Lifetime route stats and first-clear intel",
    "Visited-building quick access and the village return marker"
  ],
  firstRunImprovementItems: [
    "Route memory unlocks remembered habits after the first return.",
    "Signal Archive opens after the first return for permanent departure planning.",
    "Later runs can launch through route data, blueprints, or Old Arcology clears."
  ],
  repeatRunImprovementItems: [
    "Purchased Route Memory habits reapply at the start of future runs.",
    "Filed Signal Archive records keep widening later departure options.",
    "Lifetime route stats continue feeding archive-backed planning."
  ],
  confirmationTitle: "Launch the Major Expedition?",
  firstConfirmation:
    "First departure from Rainline Commons. The crew will spend this run's local momentum, cross the arcology line, and come home with route memory the village can see.",
  repeatConfirmation:
    "The crew will spend this run's local momentum, cross the rainline again, and fold the return into the gate map.",
  launchReady: "Launch the Major Expedition",
  launchLocked: "Finish one readiness path first"
} as const;

export const MEMORY_PRIMER_ORDER = [
  "remembered_rows",
  "lantern_recall",
  "salvage_habits"
] as const satisfies RouteMemoryUpgradeId[];

export const MEMORY_PRIMER_EFFECTS = {
  rememberedRowsBiomassMultiplier: 1.45,
  lanternRecallSpeedBonus: 0.75,
  salvageHabitsScrap: 70
} as const;

export const MEMORY_PRIMER_COPY = {
  eyebrow: "Route Memory",
  title: "Route Memory Primer",
  intro:
    "Spend the first return's route memory on remembered habits the village can repeat next run.",
  currentLabel: "Current route memory"
} as const;

export const MEMORY_PRIMER_UPGRADES: Record<
  RouteMemoryUpgradeId,
  RouteMemoryUpgradeDefinition
> = {
  remembered_rows: {
    id: "remembered_rows",
    name: "Remembered Rows",
    description:
      "Glowhouse crews remember which rows woke fastest after the last departure.",
    effect:
      "Biomass production is 45% stronger on future runs and Solder Nook can auto-press needed parts.",
    cost: { resource: "routeMemory", amount: 1 }
  },
  lantern_recall: {
    id: "lantern_recall",
    name: "Lantern Recall",
    description:
      "Gate crews remember the first safe turns through the rainline.",
    effect: "Expedition crews are 75% faster on future runs.",
    cost: { resource: "routeMemory", amount: 1 }
  },
  salvage_habits: {
    id: "salvage_habits",
    name: "Salvage Habits",
    description:
      "The crew starts each return cycle with a practiced scrap cache big enough to change the first board choice.",
    effect: `Each run starts with ${MEMORY_PRIMER_EFFECTS.salvageHabitsScrap} scrap and Solder Nook can keep supplies packed to a target.`,
    cost: { resource: "routeMemory", amount: 1 }
  }
};

export const WATERSHED_CONFIG = {
  revealMajorExpeditions: 3,
  requiredMajorExpeditions: 10,
  markIcon: "≋",
  generationMultiplierPerLifetimeMark: 0.12,
  sealPrimerBonusPerLevel: 0.15
} as const;

export const WATERSHED_COPY = {
  eyebrow: "Watershed",
  title: "Watershed Ceremony",
  hiddenTitle: "The gate is keeping a deeper tally",
  intro:
    "After enough departures, the route map stops looking like a map and starts looking like weather. A Watershed wipes route memory and learned primers, but leaves a permanent mark under the Lantern Gate.",
  locked:
    "The gate is not ready to count a generation yet. Keep launching Major Expeditions.",
  ready:
    "The rainline is ready to fold this generation into the gate.",
  confirmationTitle: "Hold the Watershed Ceremony?",
  confirmationBody:
    "Route memory and Memory Primer purchases will be washed clean. Blueprints, lifetime route records, visited quick access, and Watershed Marks will stay.",
  launchReady: "Hold the Watershed Ceremony",
  launchLocked: "Complete more Major Expeditions",
  markName: "Watershed Mark",
  markTooltip:
    "A permanent mark cut into the Lantern Gate after a Watershed Ceremony. It survives every reset, strengthens the generation multiplier, and makes future Memory Primer habits compound."
} as const;

export const WATERSHED_SEAL_ORDER = [
  "rows_under_glass",
  "gate_afterimage",
  "dry_salvage_ledger"
] as const satisfies WatershedSealId[];

export const WATERSHED_ORDER = WATERSHED_SEAL_ORDER;

export const WATERSHED_SEALS: Record<
  WatershedSealId,
  WatershedSealDefinition
> = {
  rows_under_glass: {
    id: "rows_under_glass",
    name: "Rows Under Glass",
    primerId: "remembered_rows",
    description:
      "The Glowhouse keeps old row marks under the patched glass, even after the labels wash clean.",
    effect:
      "Strengthens Remembered Rows by 15% per seal level, after the generation multiplier."
  },
  gate_afterimage: {
    id: "gate_afterimage",
    name: "Gate Afterimage",
    primerId: "lantern_recall",
    description:
      "The Lantern Gate keeps a faint outline of the safe turn, which is rude but useful.",
    effect:
      "Strengthens Lantern Recall by 15% per seal level, after the generation multiplier."
  },
  dry_salvage_ledger: {
    id: "dry_salvage_ledger",
    name: "Dry Salvage Ledger",
    primerId: "salvage_habits",
    description:
      "A waterproof scrap list survives in the drawer nobody admits to checking.",
    effect:
      "Strengthens Salvage Habits by 15% per seal level, after the generation multiplier."
  }
};

export const WATERSHED_UPGRADES = WATERSHED_SEALS;
