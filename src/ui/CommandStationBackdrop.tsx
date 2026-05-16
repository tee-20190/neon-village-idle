import type { CSSProperties } from "react";

import { PROJECT_ORDER } from "../sim/balance";
import {
  canCompleteVillageProject,
  canStartExpedition,
  getRouteCost,
  getUsefulPartsBatchPlan,
  getUsefulSupplyBatchPlan
} from "../sim/core";
import type { GameState, ResourceId, RouteId, RunObjective } from "../sim/types";
import { getMissingCosts } from "./format";

export type CommandStationFocus =
  | "grow"
  | "workshop"
  | "routes"
  | "projects"
  | "locker";

export type CommandStationScreenId =
  | "STATION_GLOWHOUSE"
  | "STATION_WORKSHOP_INTERIOR"
  | "PROJECT_BOARD_ARCHIVE"
  | "ROUTE_MANIFEST_GATE";

export type CommandStationActivity =
  | "grow-waiting"
  | "grow-ready"
  | "convert-ready"
  | "pack-ready"
  | "bench-idle"
  | "route-ready"
  | "route-locked"
  | "route-active"
  | "route-return"
  | "project-ready"
  | "project-built"
  | "project-archive";

export interface CommandStationBackdropState {
  readonly screenId: CommandStationScreenId;
  readonly focus: CommandStationFocus;
  readonly activity: CommandStationActivity;
  readonly reducedMotion: boolean;
  readonly wetBoundary: "window-rain" | "paper-dry" | "gate-rain";
  readonly biologicalTier: 0 | 1 | 2 | 3;
  readonly trayFillCount: number;
  readonly benchStackCount: number;
  readonly paperPinCount: number;
  readonly routeReady: boolean;
  readonly projectReady: boolean;
  readonly completedProjectCount: number;
}

export interface CommandStationBackdropInput {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly focus: CommandStationFocus;
  readonly selectedRoute: RouteId;
  readonly routeReturnSummary: unknown | null;
  readonly reducedMotion: boolean;
}

const MAX_TRAYS = 4;
const MAX_BENCH_STACK = 4;
const MAX_PAPER_PINS = 6;

export function getCommandStationBackdropState({
  game,
  objective,
  focus,
  selectedRoute,
  routeReturnSummary,
  reducedMotion
}: CommandStationBackdropInput): CommandStationBackdropState {
  const biologicalTier = getBiologicalTier(game.resources.biomass);
  const routeReady = canStartExpedition(game, selectedRoute);
  const routeActive = Boolean(game.expedition.active && game.expedition.routeId);
  const projectReady = PROJECT_ORDER.some((projectId) =>
    canCompleteVillageProject(game, projectId)
  );
  const completedProjectCount = game.villageProjects.completedProjectIds.length;
  const workshopMode = getWorkshopActivity(game, objective, selectedRoute);

  if (focus === "workshop") {
    return {
      screenId: "STATION_WORKSHOP_INTERIOR",
      focus,
      activity: workshopMode,
      reducedMotion,
      wetBoundary: "window-rain",
      biologicalTier,
      trayFillCount: getTrayFillCount(biologicalTier),
      benchStackCount: getBenchStackCount(game),
      paperPinCount: getPaperPinCount(game, projectReady),
      routeReady,
      projectReady,
      completedProjectCount
    };
  }

  if (focus === "projects") {
    return {
      screenId: "PROJECT_BOARD_ARCHIVE",
      focus,
      activity: projectReady
        ? "project-ready"
        : completedProjectCount > 0
          ? "project-built"
          : "project-archive",
      reducedMotion,
      wetBoundary: "paper-dry",
      biologicalTier,
      trayFillCount: getTrayFillCount(biologicalTier),
      benchStackCount: getBenchStackCount(game),
      paperPinCount: getPaperPinCount(game, projectReady),
      routeReady,
      projectReady,
      completedProjectCount
    };
  }

  if (focus === "routes" || focus === "locker") {
    return {
      screenId: "ROUTE_MANIFEST_GATE",
      focus,
      activity: routeReturnSummary
        ? "route-return"
        : routeActive
          ? "route-active"
          : routeReady
            ? "route-ready"
            : "route-locked",
      reducedMotion,
      wetBoundary: "gate-rain",
      biologicalTier,
      trayFillCount: getTrayFillCount(biologicalTier),
      benchStackCount: getBenchStackCount(game),
      paperPinCount: getPaperPinCount(game, projectReady),
      routeReady,
      projectReady,
      completedProjectCount
    };
  }

  return {
    screenId: "STATION_GLOWHOUSE",
    focus,
    activity:
      objective.targetPanel === "greenhouse" ||
      game.onboarding.firstActionAt.greenhouse === null
        ? "grow-ready"
        : "grow-waiting",
    reducedMotion,
    wetBoundary: "window-rain",
    biologicalTier,
    trayFillCount: getTrayFillCount(biologicalTier),
    benchStackCount: getBenchStackCount(game),
    paperPinCount: getPaperPinCount(game, projectReady),
    routeReady,
    projectReady,
    completedProjectCount
  };
}

export function CommandStationBackdrop({
  bindings,
  placement = "panel"
}: {
  readonly bindings: CommandStationBackdropState;
  readonly placement?: "panel" | "stage";
}) {
  const style = {
    "--station-tray-fill": bindings.trayFillCount,
    "--station-bench-stack": bindings.benchStackCount,
    "--station-paper-pins": bindings.paperPinCount
  } as CSSProperties;

  return (
    <div
      className="command-station-backdrop"
      data-region="command-station-backdrop"
      data-placement={placement}
      data-screen-id={bindings.screenId}
      data-focus={bindings.focus}
      data-activity={bindings.activity}
      data-wet-boundary={bindings.wetBoundary}
      data-biological-tier={bindings.biologicalTier}
      data-tray-fill-count={bindings.trayFillCount}
      data-bench-stack-count={bindings.benchStackCount}
      data-paper-pin-count={bindings.paperPinCount}
      data-route-ready={bindings.routeReady ? "true" : "false"}
      data-project-ready={bindings.projectReady ? "true" : "false"}
      data-completed-project-count={bindings.completedProjectCount}
      data-reduced-motion={bindings.reducedMotion ? "true" : "false"}
      aria-hidden="true"
      style={style}
    >
      <div className="command-station-rain-window" />
      <div className="command-station-glowhouse-plate">
        <span className="command-station-glass-boundary" />
        <span className="command-station-drip-channel" />
        <span className="command-station-mist" />
        <div className="command-station-trays">
          {Array.from({ length: MAX_TRAYS }, (_, index) => (
            <span
              key={index}
              data-filled={index < bindings.trayFillCount ? "true" : "false"}
            />
          ))}
        </div>
      </div>
      <div className="command-station-workshop-plate">
        <span className="command-station-pegboard" />
        <span className="command-station-solder-lamp" />
        <span className="command-station-lamp-cone" />
        <span className="command-station-steam-vent" />
        <div className="command-station-crate-stack">
          {Array.from({ length: MAX_BENCH_STACK }, (_, index) => (
            <span
              key={index}
              data-filled={index < bindings.benchStackCount ? "true" : "false"}
            />
          ))}
        </div>
      </div>
      <div className="command-station-project-plate">
        <span className="command-station-board-grain" />
        <span className="command-station-twine" />
        <span className="command-station-chalk-frame" />
        <div className="command-station-paper-stack">
          {Array.from({ length: MAX_PAPER_PINS }, (_, index) => (
            <span
              key={index}
              data-pinned={index < bindings.paperPinCount ? "true" : "false"}
            />
          ))}
        </div>
      </div>
      <div className="command-station-manifest-plate">
        <span className="command-station-manifest-table" />
        <span className="command-station-route-stamp" />
        <span className="command-station-gate-cord" />
        <span className="command-station-gate-ring" />
        <span className="command-station-signoff" />
      </div>
    </div>
  );
}

function getBiologicalTier(biomass: number): 0 | 1 | 2 | 3 {
  if (biomass >= 360) return 3;
  if (biomass >= 200) return 2;
  if (biomass >= 1) return 1;
  return 0;
}

function getTrayFillCount(tier: 0 | 1 | 2 | 3): number {
  return [1, 2, 3, 4][tier];
}

function getBenchStackCount(game: GameState): number {
  return Math.max(
    1,
    Math.min(
      MAX_BENCH_STACK,
      Math.ceil((game.resources.parts + game.resources.supplies * 2) / 2)
    )
  );
}

function getPaperPinCount(game: GameState, projectReady: boolean): number {
  const visibleProjectCount = PROJECT_ORDER.filter(
    (projectId) =>
      canCompleteVillageProject(game, projectId) ||
      game.villageProjects.completedProjectIds.includes(projectId)
  ).length;
  return Math.max(
    projectReady ? 3 : 2,
    Math.min(MAX_PAPER_PINS, visibleProjectCount + 2)
  );
}

function getWorkshopActivity(
  game: GameState,
  objective: RunObjective,
  selectedRoute: RouteId
): Extract<
  CommandStationActivity,
  "convert-ready" | "pack-ready" | "bench-idle"
> {
  const partsPlan = getUsefulPartsBatchPlan(game, objective, {
    selectedRouteId: selectedRoute
  });
  const supplyPlan = getUsefulSupplyBatchPlan(game, objective, {
    selectedRouteId: selectedRoute
  });
  const routeCost = getRouteCost(game, selectedRoute);
  const routeMissing = getMissingCosts(
    game.resources,
    Object.entries(routeCost).map(([resource, amount]) => ({
      resource: resource as ResourceId,
      amount: amount ?? 0
    }))
  );
  const needsSupplies = routeMissing.some((missing) => missing.resource === "supplies");

  if (supplyPlan.enabled && (objective.id === "craft_supplies" || needsSupplies)) {
    return "pack-ready";
  }
  if (partsPlan.enabled || objective.id === "craft_parts") {
    return "convert-ready";
  }
  return "bench-idle";
}
