export { BUILDING_ORDER, BUILDINGS } from "../content/buildings";
export {
  ROUTE_ORDER,
  ROUTES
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
  PRESTIGE_REQUIREMENTS
} from "../content/prestige";
export {
  PROJECT_ORDER,
  PROJECTS
} from "../content/villageProjects";
export { RESOURCE_DEFS } from "../content/resources";
export { UPGRADE_DEFS } from "../content/upgrades";

export const SAVE_VERSION = 10;
export const OFFLINE_CAP_MS = 8 * 60 * 60 * 1000;
export const BASE_BIOMASS_PER_SECOND = 5;
export const PATCH_GLOWHOUSE_BIOMASS_MULTIPLIER = 1.1;
export const LANTERN_GATE_BEACON_SPEED_BONUS = 0.1;
export const ARCHIVE_DEPARTURE_ROUTE_MEMORY_BONUS = 2;
export const ROUTE_MEMORY_BONUS_PER_MEMORY = 0.05;
export const BLUEPRINT_BONUS_PER_BLUEPRINT = 0.02;
export const GREENHOUSE_GROWTH_BONUS_PER_LEVEL = 1;
export const BASE_BIOMASS_PER_PART = 120;
export const MIN_BIOMASS_PER_PART = 60;
export const BIOMASS_PER_PART_DISCOUNT_PER_LEVEL = 6;
export const BASE_PARTS_PER_SUPPLY = 3;

export const INITIAL_NOTIFICATIONS = [
  "Rainline Commons is awake. Start by visiting the glowing buildings.",
  "Walk with WASD or arrows. Press E, click, or tap a hotspot to open it.",
  "Visited buildings unlock the bottom quickbar and the Map shortcut."
];
