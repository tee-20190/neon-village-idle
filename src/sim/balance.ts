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
  PRESTIGE_CONFIG,
  PRESTIGE_REQUIREMENTS
} from "../content/prestige";
export { RESOURCE_DEFS } from "../content/resources";
export { UPGRADE_DEFS } from "../content/upgrades";

export const SAVE_VERSION = 7;
export const OFFLINE_CAP_MS = 8 * 60 * 60 * 1000;
export const BASE_BIOMASS_PER_SECOND = 1;
export const ROUTE_MEMORY_BONUS_PER_MEMORY = 0.05;
export const BLUEPRINT_BONUS_PER_BLUEPRINT = 0.02;
export const GREENHOUSE_GROWTH_BONUS_PER_LEVEL = 1;
export const BASE_BIOMASS_PER_PART = 10;
export const MIN_BIOMASS_PER_PART = 5;
export const BIOMASS_PER_PART_DISCOUNT_PER_LEVEL = 1;
export const BASE_PARTS_PER_SUPPLY = 5;

export const INITIAL_NOTIFICATIONS = [
  "The rain stopped pretending it was normal rain.",
  "Walk to a building and press E, or click it, to unlock quick access.",
  "Rainline Commons boot sequence complete."
];
