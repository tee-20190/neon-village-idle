export {
  ACHIEVEMENT_ORDER,
  ACHIEVEMENTS
} from "../content/achievements";
export { BUILDING_ORDER, BUILDINGS } from "../content/buildings";
export {
  COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS,
  SLICE_0_11B_COMPANION_DISCOVERY_WEIGHTS,
  SLICE_0_11C_COMPANION_DISCOVERY_WEIGHTS
} from "../content/companionDiscoveryWeights";
export {
  ALL_ROUTE_IDS,
  ROUTE_ORDER,
  ROUTES,
  SLICE_0_11A_ROUTE_IDS,
  SLICE_0_11C_ROUTE_IDS,
  STARTER_ROUTE_IDS
} from "../content/expeditionRoutes";
export {
  MIRI_PANEL_DIALOGUE,
  MIRI_PRIMARY_DIALOGUE
} from "../content/npcDialogue";
export type { MiriDialogueCondition } from "../content/npcDialogue";
export {
  MAJOR_EXPEDITION_COPY,
  MEMORY_PRIMER_COPY,
  MEMORY_PRIMER_EFFECTS,
  MEMORY_PRIMER_ORDER,
  MEMORY_PRIMER_UPGRADES,
  PRESTIGE_CONFIG,
  PRESTIGE_REQUIREMENTS,
  SLICE_0_11B_MEMORY_PRIMER_IDS,
  SLICE_0_11B_WATERSHED_SEAL_IDS,
  SLICE_0_11C_MEMORY_PRIMER_IDS,
  SLICE_0_11C_WATERSHED_SEAL_IDS,
  WATERSHED_CONFIG,
  WATERSHED_COPY,
  WATERSHED_ORDER,
  WATERSHED_SEAL_ORDER,
  WATERSHED_SEALS,
  WATERSHED_UPGRADES
} from "../content/prestige";
export {
  PROJECT_ORDER,
  PROJECTS,
  SLICE_0_11A_PROJECT_IDS,
  SLICE_0_11C_PROJECT_IDS
} from "../content/villageProjects";
export {
  RAINLINE_CONDITION_ORDER,
  RAINLINE_CONDITIONS,
  RAINLINE_CONDITIONS_COPY,
  SLICE_0_11B_RAINLINE_CONDITION_IDS,
  SLICE_0_11B_SIGNAL_ARCHIVE_RECORD_IDS,
  SLICE_0_11C_RAINLINE_CONDITION_IDS,
  SLICE_0_11C_SIGNAL_ARCHIVE_RECORD_IDS,
  SIGNAL_ARCHIVE_COPY,
  SIGNAL_ARCHIVE_EFFECTS,
  SIGNAL_ARCHIVE_ORDER,
  SIGNAL_ARCHIVE_RECORDS
} from "../content/signalArchive";
export { RESOURCE_DEFS } from "../content/resources";
export { UPGRADE_DEFS } from "../content/upgrades";

export const OFFLINE_CAP_MS = 8 * 60 * 60 * 1000;
export const BASE_BIOMASS_PER_SECOND = 5;
export const PATCH_GLOWHOUSE_BIOMASS_MULTIPLIER = 1.1;
export const LANTERN_GATE_BEACON_SPEED_BONUS = 0.1;
export const ARCHIVE_DEPARTURE_ROUTE_MEMORY_BONUS = 2;
export const ROUTE_MEMORY_BONUS_PER_MEMORY = 0.005;
export const BLUEPRINT_BONUS_PER_BLUEPRINT = 0.02;
export const GREENHOUSE_GROWTH_BONUS_PER_LEVEL = 1;
export const BASE_BIOMASS_PER_PART = 120;
export const MIN_BIOMASS_PER_PART = 60;
export const BIOMASS_PER_PART_DISCOUNT_PER_LEVEL = 6;
export const BASE_PARTS_PER_SUPPLY = 3;

export { SAVE_VERSION } from "./saveVersion";

export const INITIAL_NOTIFICATIONS = [
  "Rainline Commons is awake. Start by visiting the glowing buildings.",
  "Walk with WASD or arrows. Click a building to step inside. Press E or click an object to interact.",
  "Visited buildings unlock the bottom quickbar and the Map shortcut."
];
