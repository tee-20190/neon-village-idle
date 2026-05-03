import type {
  RouteMemoryUpgradeDefinition,
  RouteMemoryUpgradeId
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
    "This is not a quiet reset. The village gathers at the gate, the crew carries every hard-won route note beyond the rainline, and the return leaves a permanent mark on the next run.",
  ceremony:
    "Miri calls it a departure ceremony because a whole run should end as a village event, not a button press.",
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
  rememberedRowsBiomassMultiplier: 1.25,
  lanternRecallSpeedBonus: 0.15,
  salvageHabitsScrap: 10
} as const;

export const MEMORY_PRIMER_COPY = {
  eyebrow: "Route Memory",
  title: "Route Memory Event",
  intro:
    "After the first return, the gate keeps a few dry marks. Spend route memory on small habits the village can repeat after the next departure."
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
    effect: "Biomass production is 25% stronger on future runs.",
    cost: { resource: "routeMemory", amount: 1 }
  },
  lantern_recall: {
    id: "lantern_recall",
    name: "Lantern Recall",
    description:
      "Gate crews remember the first safe turns through the rainline.",
    effect: "Expedition timers are 15% faster.",
    cost: { resource: "routeMemory", amount: 1 }
  },
  salvage_habits: {
    id: "salvage_habits",
    name: "Salvage Habits",
    description:
      "The crew starts each return cycle with a small practiced scrap cache.",
    effect: `Each run starts with ${MEMORY_PRIMER_EFFECTS.salvageHabitsScrap} scrap.`,
    cost: { resource: "routeMemory", amount: 1 }
  }
};
