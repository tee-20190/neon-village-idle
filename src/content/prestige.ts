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
  "salvage_habits",
  "skylight_seed_cache",
  "dockhand_return_drill",
  "solder_label_habit",
  "archive_margin_codes",
  "rainline_postcard_routine",
  "rain_tick_index",
  "crew_lantern_checklist",
  "mudprint_sorting_ritual"
] as const satisfies RouteMemoryUpgradeId[];

export const SLICE_0_11B_MEMORY_PRIMER_IDS = [
  "skylight_seed_cache",
  "dockhand_return_drill",
  "solder_label_habit",
  "archive_margin_codes",
  "rainline_postcard_routine"
] as const satisfies RouteMemoryUpgradeId[];

export const SLICE_0_11C_MEMORY_PRIMER_IDS = [
  "rain_tick_index",
  "crew_lantern_checklist",
  "mudprint_sorting_ritual"
] as const satisfies RouteMemoryUpgradeId[];

export const MEMORY_PRIMER_EFFECTS = {
  rememberedRowsBiomassMultiplier: 1.45,
  lanternRecallSpeedBonus: 0.75,
  salvageHabitsScrap: 70,
  skylightSeedCacheBiomassMultiplier: 1.02,
  dockhandReturnDrillSpeedBonus: 0.02,
  solderLabelHabitParts: 8,
  archiveMarginCodesRouteMemory: 1,
  rainlinePostcardRoutineRouteDataMultiplier: 1.02,
  rainTickIndexSpeedBonus: 0.015,
  crewLanternChecklistSupplies: 2,
  mudprintSortingRitualRouteDataMultiplier: 1.015,
  mudprintSortingRitualRouteMemory: 1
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
  },
  skylight_seed_cache: {
    id: "skylight_seed_cache",
    name: "Skylight Seed Cache",
    description:
      "Glowhouse crews keep dry seed trays labeled by the skylight pattern that woke them fastest.",
    effect:
      "Biomass production is 2% stronger on future runs, before Watershed seal scaling.",
    cost: { resource: "routeMemory", amount: 2 }
  },
  dockhand_return_drill: {
    id: "dockhand_return_drill",
    name: "Dockhand Return Drill",
    description:
      "Gate and dock crews rehearse the last dry return steps until the route feels less improvised.",
    effect:
      "Expedition crews are 2% faster on future runs, before Watershed seal scaling.",
    cost: { resource: "routeMemory", amount: 2 }
  },
  solder_label_habit: {
    id: "solder_label_habit",
    name: "Solder Label Habit",
    description:
      "Solder Nook stores the first useful parts bins under waterproof labels instead of memory.",
    effect: `Each run starts with ${MEMORY_PRIMER_EFFECTS.solderLabelHabitParts} parts.`,
    cost: { resource: "routeMemory", amount: 2 }
  },
  archive_margin_codes: {
    id: "archive_margin_codes",
    name: "Archive Margin Codes",
    description:
      "Project Board margin marks turn old route notes into a steadier departure reward.",
    effect:
      "Major Expedition route-memory rewards gain 1 route memory.",
    cost: { resource: "routeMemory", amount: 2 }
  },
  rainline_postcard_routine: {
    id: "rainline_postcard_routine",
    name: "Rainline Postcard Routine",
    description:
      "Crews copy the useful half of each postcard before the rain turns it into atmosphere.",
    effect:
      "Route-data rewards are 2% stronger on future runs.",
    cost: { resource: "routeMemory", amount: 2 }
  },
  rain_tick_index: {
    id: "rain_tick_index",
    name: "Rain-Tick Index",
    description:
      "Crews count late-route rain ticks by sound, then file the useful rhythm beside the gate.",
    effect:
      "Expedition crews are 1.5% faster on future runs, before Watershed seal scaling.",
    cost: { resource: "routeMemory", amount: 2 }
  },
  crew_lantern_checklist: {
    id: "crew_lantern_checklist",
    name: "Crew Lantern Checklist",
    description:
      "The dock keeps a waterproof checklist for the first useful lantern, pack, and dry knot.",
    effect: `Each run starts with ${MEMORY_PRIMER_EFFECTS.crewLanternChecklistSupplies} supplies.`,
    cost: { resource: "routeMemory", amount: 2 }
  },
  mudprint_sorting_ritual: {
    id: "mudprint_sorting_ritual",
    name: "Mudprint Sorting Ritual",
    description:
      "Muddy boot prints get sorted before they become a floor pattern nobody can use.",
    effect:
      "Route-data rewards are 1.5% stronger and Major Expedition route-memory rewards gain 1 route memory.",
    cost: { resource: "routeMemory", amount: 2 }
  }
};

export const WATERSHED_CONFIG = {
  revealMajorExpeditions: 3,
  requiredMajorExpeditions: 10,
  markIcon: "≋",
  generationMultiplierPerLifetimeMark: 0.13,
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
  "dry_salvage_ledger",
  "seed_cache_vellum",
  "dock_return_knot",
  "archive_margin_stamp",
  "rain_tick_bell",
  "lantern_checklist_wick",
  "mudprint_stamp"
] as const satisfies WatershedSealId[];

export const SLICE_0_11B_WATERSHED_SEAL_IDS = [
  "seed_cache_vellum",
  "dock_return_knot",
  "archive_margin_stamp"
] as const satisfies WatershedSealId[];

export const SLICE_0_11C_WATERSHED_SEAL_IDS = [
  "rain_tick_bell",
  "lantern_checklist_wick",
  "mudprint_stamp"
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
  },
  seed_cache_vellum: {
    id: "seed_cache_vellum",
    name: "Seed Cache Vellum",
    primerId: "skylight_seed_cache",
    description:
      "A vellum strip under the Glowhouse shelf keeps the seed-cache marks legible after every ceremony.",
    effect:
      "Strengthens Skylight Seed Cache by 15% per seal level, after the generation multiplier."
  },
  dock_return_knot: {
    id: "dock_return_knot",
    name: "Dock Return Knot",
    primerId: "dockhand_return_drill",
    description:
      "A return-line knot hangs at the gate so dockhands keep the last dry steps after the rain resets the rest.",
    effect:
      "Strengthens Dockhand Return Drill by 15% per seal level, after the generation multiplier."
  },
  archive_margin_stamp: {
    id: "archive_margin_stamp",
    name: "Archive Margin Stamp",
    primerId: "archive_margin_codes",
    description:
      "A small stamp beside the Board margins preserves which notes kept the next departure honest.",
    effect:
      "Strengthens Archive Margin Codes by 15% per seal level, after the generation multiplier."
  },
  rain_tick_bell: {
    id: "rain_tick_bell",
    name: "Rain-Tick Bell",
    primerId: "rain_tick_index",
    description:
      "A small bell under the gate lip keeps the rain-tick index audible after every ceremony.",
    effect:
      "Strengthens Rain-Tick Index by 15% per seal level, after the generation multiplier."
  },
  lantern_checklist_wick: {
    id: "lantern_checklist_wick",
    name: "Lantern Checklist Wick",
    primerId: "crew_lantern_checklist",
    description:
      "A marked wick survives beside the checklist so the first useful pack step starts lit.",
    effect:
      "Strengthens Crew Lantern Checklist by 15% per seal level, after the generation multiplier."
  },
  mudprint_stamp: {
    id: "mudprint_stamp",
    name: "Mudprint Stamp",
    primerId: "mudprint_sorting_ritual",
    description:
      "A little stamp beside the boot tray proves which mudprint rows become routes.",
    effect:
      "Strengthens Mudprint Sorting Ritual by 15% per seal level, after the generation multiplier."
  }
};

export const WATERSHED_UPGRADES = WATERSHED_SEALS;
