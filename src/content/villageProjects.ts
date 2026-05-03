import type { ProjectDefinition, VillageProjectId } from "../sim/types";

export const PROJECT_ORDER: VillageProjectId[] = [
  "patch-glowhouse-skylights",
  "rig-lantern-gate-beacon",
  "map-the-switchyard",
  "archive-departure-plans"
];

export const PROJECTS: Record<VillageProjectId, ProjectDefinition> = {
  "patch-glowhouse-skylights": {
    id: "patch-glowhouse-skylights",
    name: "Patch Glowhouse Skylights",
    shortName: "Skylights",
    description:
      "Seal the warm glass seams and fit recovered skylight panels so the Glowhouse can work through heavier rain.",
    unlock: {
      routeId: "market_alley_ruins",
      routeCompletions: 1,
      description: "Clear Market Alley Ruins once."
    },
    cost: [
      { resource: "scrap", amount: 65 },
      { resource: "biomass", amount: 600 }
    ],
    effects: [
      "Biomass production is 10% higher.",
      "Adds patched skylights to the Glowhouse."
    ]
  },
  "rig-lantern-gate-beacon": {
    id: "rig-lantern-gate-beacon",
    name: "Rig Lantern Gate Beacon",
    shortName: "Beacon",
    description:
      "Mount a waterproof relay above the Lantern Gate and point crews toward rooftop canal signals.",
    unlock: {
      project: "patch-glowhouse-skylights",
      description: "Complete Patch Glowhouse Skylights."
    },
    cost: [
      { resource: "scrap", amount: 70 },
      { resource: "routeData", amount: 10 }
    ],
    effects: [
      "Expeditions are 10% faster.",
      "Adds a beacon pulse to the Lantern Gate."
    ]
  },
  "map-the-switchyard": {
    id: "map-the-switchyard",
    name: "Map the Switchyard",
    shortName: "Switchyard",
    description:
      "Turn canal relay pings into a dry-foot route map through the old switchyard breakers.",
    unlock: {
      project: "rig-lantern-gate-beacon",
      description: "Complete Rig Lantern Gate Beacon."
    },
    cost: [
      { resource: "scrap", amount: 80 },
      { resource: "routeData", amount: 10 }
    ],
    effects: [
      "Unlocks the Neon Drain Switchyard route.",
      "Adds switchyard markings to the commons board."
    ],
    unlocksRoute: "neon_drain_switchyard"
  },
  "archive-departure-plans": {
    id: "archive-departure-plans",
    name: "Archive Departure Plans",
    shortName: "Archive",
    description:
      "File dry maps, labeled batteries, blueprint notes, and one emotionally suspicious snack for the major expedition push.",
    unlock: {
      project: "map-the-switchyard",
      description: "Complete Map the Switchyard."
    },
    cost: [
      { resource: "blueprints", amount: 2 },
      { resource: "routeData", amount: 75 }
    ],
    effects: [
      "Major expeditions gain 2 extra route memory.",
      "Adds an archive terminal near the project board."
    ]
  }
};
