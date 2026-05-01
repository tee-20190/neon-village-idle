export const PRESTIGE_CONFIG = {
  requirements: {
    routeData: 100,
    blueprints: 5,
    oldArcologyDoorCompletions: 3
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
