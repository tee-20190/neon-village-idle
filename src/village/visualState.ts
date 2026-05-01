import { getMiriDialogue } from "../sim/core";
import type { BuildingId, GameState } from "../sim/types";

export interface VillageVisualState {
  greenhouseTier: number;
  workshopTier: number;
  gateTier: number;
  activeExpedition: boolean;
  prestigeRuns: number;
  buildings: Record<
    BuildingId,
    {
      unlocked: boolean;
      visited: boolean;
      quickbarAvailable: boolean;
    }
  >;
  miriLine: string;
}

export function getVillageVisualState(state: GameState): VillageVisualState {
  return {
    greenhouseTier: Math.min(3, Math.floor(state.upgrades.better_grow_lights / 2)),
    workshopTier: Math.min(3, Math.floor(state.upgrades.recycled_tooling / 2)),
    gateTier: Math.min(
      3,
      Math.floor(
        (state.upgrades.drone_packing + state.upgrades.village_routing_terminal) / 2
      )
    ),
    activeExpedition: state.expedition.active,
    prestigeRuns: state.prestige.runs,
    buildings: {
      greenhouse: accessState(state, "greenhouse"),
      workshop: accessState(state, "workshop"),
      expedition_gate: accessState(state, "expedition_gate")
    },
    miriLine: getMiriDialogue(state)
  };
}

function accessState(state: GameState, buildingId: BuildingId) {
  const building = state.buildings[buildingId];
  return {
    unlocked: building.unlocked,
    visited: building.visited,
    quickbarAvailable: building.quickbarAvailable
  };
}
