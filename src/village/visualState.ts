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
  walkingMoment: string;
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
    miriLine: getMiriDialogue(state),
    walkingMoment: getWalkingMoment(state)
  };
}

function getWalkingMoment(state: GameState): string {
  if (state.prestige.runs > 0) {
    return "The return marker hums by the Lantern Gate. This run starts familiar.";
  }
  if (isVillageProjectCompleted(state, "archive-departure-plans")) {
    return "The Board archive blinks dry and stubborn beside the route notes.";
  }
  if (state.expedition.active) {
    return "A crew light slides past the Lantern Gate, tiny and determined.";
  }
  if (isVillageProjectCompleted(state, "map-the-switchyard")) {
    return "Switchyard marks glow across the Board like a path that finally admitted it exists.";
  }
  if (isVillageProjectCompleted(state, "rig-lantern-gate-beacon")) {
    return "The Lantern Gate beacon pulses through the rain and makes the commons feel watched over.";
  }
  if (isVillageProjectCompleted(state, "patch-glowhouse-skylights")) {
    return "Patched Glowhouse skylights throw warm squares onto the wet path.";
  }
  if (state.prestige.lifetimeRouteCompletions.market_alley_ruins > 0) {
    return "Fresh scrap is drying by the Board. The village has proof the first route was real.";
  }
  return "Rain ticks on the Commons while Miri keeps one eye on the gutters.";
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
