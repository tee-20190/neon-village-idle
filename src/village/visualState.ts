import { PROJECT_ORDER, ROUTE_ORDER } from "../sim/balance";
import {
  canCompleteVillageProject,
  getMiriDialogue,
  isVillageProjectCompleted
} from "../sim/core";
import type { BuildingId, GameState, RouteId, VillageProjectId } from "../sim/types";

export interface VillageVisualState {
  greenhouseTier: number;
  workshopTier: number;
  gateTier: number;
  projectBoardTier: number;
  activeExpedition: boolean;
  affordableProjectCount: number;
  prestigeRuns: number;
  routeMemory: number;
  routeCompletionTotal: number;
  completedRoutes: Record<RouteId, boolean>;
  buildings: Record<
    BuildingId,
    {
      unlocked: boolean;
      visited: boolean;
      quickbarAvailable: boolean;
    }
  >;
  projects: Record<VillageProjectId, { completed: boolean }>;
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
    projectBoardTier: Math.min(
      3,
      PROJECT_ORDER.filter((projectId) =>
        isVillageProjectCompleted(state, projectId)
      )
        .length
    ),
    activeExpedition: state.expedition.active,
    affordableProjectCount: PROJECT_ORDER.filter((projectId) =>
      canCompleteVillageProject(state, projectId)
    ).length,
    prestigeRuns: state.prestige.runs,
    routeMemory: state.resources.routeMemory,
    routeCompletionTotal: ROUTE_ORDER.reduce(
      (sum, routeId) =>
        sum + state.prestige.lifetimeRouteCompletions[routeId],
      0
    ),
    completedRoutes: Object.fromEntries(
      ROUTE_ORDER.map((routeId) => [
        routeId,
        state.prestige.lifetimeRouteCompletions[routeId] > 0
      ])
    ) as Record<RouteId, boolean>,
    buildings: {
      greenhouse: accessState(state, "greenhouse"),
      workshop: accessState(state, "workshop"),
      expedition_gate: accessState(state, "expedition_gate"),
      project_board: accessState(state, "project_board")
    },
    projects: {
      "patch-glowhouse-skylights": projectState(
        state,
        "patch-glowhouse-skylights"
      ),
      "rig-lantern-gate-beacon": projectState(
        state,
        "rig-lantern-gate-beacon"
      ),
      "map-the-switchyard": projectState(state, "map-the-switchyard"),
      "archive-departure-plans": projectState(
        state,
        "archive-departure-plans"
      )
    },
    miriLine: getMiriDialogue(state)
  };
}

function projectState(state: GameState, projectId: VillageProjectId) {
  return {
    completed: isVillageProjectCompleted(state, projectId)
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
