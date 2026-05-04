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
    role: "Home upgrade",
    boardPurpose:
      "Home upgrade: raises Glowhouse biomass output so the commons can fund route supplies and later board work faster.",
    description:
      "Seal the warm glass seams and fit recovered skylight panels so the Glowhouse can work through heavier rain.",
    completionFeedLine:
      "Glowhouse skylights patched: warmer panes are throwing dry amber light across the growing rows.",
    unlock: {
      routeId: "market_alley_ruins",
      routeCompletions: 1,
      description: "Clear Market Alley Ruins once."
    },
    cost: [
      { resource: "scrap", amount: 50 },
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
    role: "Expedition upgrade",
    boardPurpose:
      "Expedition upgrade: shortens every route timer, making repeated Switchyard and Old Door clears less punishing.",
    description:
      "Mount a waterproof relay above the Lantern Gate and point crews toward rooftop canal signals.",
    completionFeedLine:
      "Lantern Gate beacon rigged: route timers now run on cleaner signal instead of guesswork.",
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
    role: "Route unlock",
    boardPurpose:
      "Route unlock: turns canal relay intel into the Neon Drain Switchyard route, which points directly at the Old Arcology Door.",
    description:
      "Turn canal relay pings into a dry-foot route map through the old switchyard breakers.",
    completionFeedLine:
      "Switchyard map pinned: the commons board now marks the Neon Drain route in bright waterproof ink.",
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
    role: "Major Expedition prep",
    boardPurpose:
      "Major Expedition prep: converts stored maps and blueprint notes into bonus route memory on the next Major Expedition return.",
    description:
      "File dry maps, labeled batteries, blueprint notes, and one emotionally suspicious snack for the major expedition push.",
    completionFeedLine:
      "Departure plans archived: waterproof magnets hold the route plan where the whole commons can see the reward.",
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
