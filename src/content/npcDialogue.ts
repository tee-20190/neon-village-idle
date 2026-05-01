import type { BuildingId, ResourceId } from "../sim/types";

export type MiriDialogueCondition =
  | { kind: "active_expedition" }
  | { kind: "all_buildings_quickbar" }
  | { kind: "always" }
  | { kind: "building_visited"; buildingId: BuildingId }
  | { kind: "blueprints"; min: number }
  | { kind: "expedition_count"; min?: number; max?: number }
  | { kind: "prestige_ready" }
  | { kind: "resource"; resource: ResourceId; min: number }
  | { kind: "route_completions"; min: number };

export interface MiriDialogueDefinition {
  id: string;
  text: string;
  condition: MiriDialogueCondition;
}

export const MIRI_PRIMARY_DIALOGUE: MiriDialogueDefinition[] = [
  {
    id: "route-memory",
    text: "Miri: The gate remembers you now. That is useful, and rude.",
    condition: { kind: "resource", resource: "routeMemory", min: 1 }
  },
  {
    id: "blueprints",
    text: "Miri: Keep the blueprints dry. They get opinionated when damp.",
    condition: { kind: "blueprints", min: 1 }
  },
  {
    id: "active-expedition",
    text: "Miri: If the drones whistle twice, ignore the first whistle.",
    condition: { kind: "active_expedition" }
  },
  {
    id: "first-return",
    text: "Miri: The gate coughed. That means the drone came back, probably on purpose.",
    condition: { kind: "route_completions", min: 1 }
  },
  {
    id: "scrap",
    text: "Miri: Good scrap. Mostly not haunted by warranty stickers.",
    condition: { kind: "resource", resource: "scrap", min: 1 }
  },
  {
    id: "quickbar-complete",
    text: "Miri: Whole hub is mapped. Try not to look too competent.",
    condition: { kind: "all_buildings_quickbar" }
  },
  {
    id: "default",
    text: "Miri: I can fix anything here except the rain's attitude.",
    condition: { kind: "always" }
  }
];

export const MIRI_PANEL_DIALOGUE: MiriDialogueDefinition[] = [
  {
    id: "greenhouse-visited",
    text: "The greenhouse likes compliments. It grows faster when ignored.",
    condition: { kind: "building_visited", buildingId: "greenhouse" }
  },
  {
    id: "workshop-visited",
    text: "Workshop rule: if it hisses, call it a feature and stand left.",
    condition: { kind: "building_visited", buildingId: "workshop" }
  },
  {
    id: "gate-visited",
    text: "Gate crews need supplies, nerves, and a convincing little wave.",
    condition: { kind: "building_visited", buildingId: "expedition_gate" }
  },
  {
    id: "no-expeditions",
    text: "No crew has crossed the lantern line yet. That is almost responsible.",
    condition: { kind: "expedition_count", max: 0 }
  },
  {
    id: "first-route",
    text: "First route is logged. The village is pretending not to be proud.",
    condition: { kind: "expedition_count", min: 1 }
  },
  {
    id: "prestige-ready",
    text: "The big route is ready. Pack light; the map will remember the rest.",
    condition: { kind: "prestige_ready" }
  },
  {
    id: "route-memory",
    text: "Route memory makes shortcuts feel like deja vu with better boots.",
    condition: { kind: "resource", resource: "routeMemory", min: 1 }
  }
];
