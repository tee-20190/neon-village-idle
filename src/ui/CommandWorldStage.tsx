import type { CSSProperties } from "react";

import { PROJECT_ORDER } from "../sim/balance";
import { canCompleteVillageProject, canStartExpedition } from "../sim/core";
import type {
  GameState,
  RouteId,
  RunObjective,
  VillageProjectId
} from "../sim/types";

export type CommandWorldScreenId =
  | "HUB_COMMONS_FRESH"
  | "DISPATCH_LANTERN_GATE"
  | "ROUTE_IN_PROGRESS"
  | "ROUTE_RETURN"
  | "PROJECT_BUILD_READY"
  | "PROJECT_BUILD";

export type CommandWorldPhase =
  | "fresh"
  | "dispatch-ready"
  | "route-in-progress"
  | "route-return"
  | "project-ready"
  | "project-built";

export type CommandWorldCordPhase = "slack" | "tight" | "launch" | "away";

export interface CommandWorldStageState {
  readonly screenId: CommandWorldScreenId;
  readonly phase: CommandWorldPhase;
  readonly biomassTier: 0 | 1 | 2 | 3;
  readonly glowhouseGlow: number;
  readonly mossSeamCount: number;
  readonly lanternCount: number;
  readonly cordPhase: CommandWorldCordPhase;
  readonly routeActive: boolean;
  readonly routeEtaRatio: number;
  readonly routeProgressRatio: number;
  readonly cratesVisible: number;
  readonly projectReadyId: VillageProjectId | null;
  readonly completedPatchIds: readonly VillageProjectId[];
  readonly reducedMotion: boolean;
}

interface RouteReturnLike {
  readonly firstClear: boolean;
}

export interface CommandWorldStageInput {
  readonly game: GameState;
  readonly objective: RunObjective;
  readonly selectedRoute: RouteId;
  readonly routeReturnSummary: RouteReturnLike | null;
  readonly reducedMotion: boolean;
}

const BIOMASS_TIER_1 = 1;
const BIOMASS_TIER_2 = 200;
const BIOMASS_TIER_3 = 360;
const CORD_LAUNCH_WINDOW_MS = 2000;
const MAX_STAGE_LANTERNS = 12;

const PATCH_PLACEMENTS: ReadonlyArray<{
  readonly left: string;
  readonly top: string;
  readonly width: string;
  readonly height: string;
}> = [
  { left: "35%", top: "48%", width: "15%", height: "10%" },
  { left: "52%", top: "43%", width: "12%", height: "9%" },
  { left: "22%", top: "53%", width: "11%", height: "8%" },
  { left: "66%", top: "52%", width: "13%", height: "9%" },
  { left: "42%", top: "36%", width: "10%", height: "7%" },
  { left: "78%", top: "40%", width: "9%", height: "7%" }
];

const MOSS_SEAM_LEFTS = ["30%", "47%", "64%"] as const;

const LANTERN_POSITIONS: ReadonlyArray<{
  readonly left: string;
  readonly top: string;
  readonly delay: string;
}> = [
  { left: "4%", top: "8px", delay: "0s" },
  { left: "12%", top: "18px", delay: "-0.24s" },
  { left: "20%", top: "11px", delay: "-0.48s" },
  { left: "28%", top: "20px", delay: "-0.72s" },
  { left: "36%", top: "12px", delay: "-0.96s" },
  { left: "44%", top: "20px", delay: "-1.2s" },
  { left: "52%", top: "12px", delay: "-1.44s" },
  { left: "60%", top: "20px", delay: "-1.68s" },
  { left: "68%", top: "11px", delay: "-1.92s" },
  { left: "76%", top: "18px", delay: "-2.16s" },
  { left: "84%", top: "8px", delay: "-2.4s" },
  { left: "92%", top: "16px", delay: "-2.64s" }
];

const PYLON_POSITIONS: ReadonlyArray<{
  readonly left: string;
  readonly height: string;
  readonly delay: string;
}> = [
  { left: "12%", height: "44%", delay: "0s" },
  { left: "34%", height: "51%", delay: "-0.45s" },
  { left: "56%", height: "57%", delay: "-0.9s" },
  { left: "78%", height: "49%", delay: "-1.35s" }
];

const CRATE_LEFTS = ["38%", "53%", "68%"] as const;

export function getCommandWorldStageState({
  game,
  objective,
  selectedRoute,
  routeReturnSummary,
  reducedMotion
}: CommandWorldStageInput): CommandWorldStageState {
  const biomassTier = getBiomassTier(game.resources.biomass);
  const projectReadyId = getProjectReadyId(game, objective);
  const completedPatchIds = [...game.villageProjects.completedProjectIds];
  const routeActive = Boolean(game.expedition.active && game.expedition.routeId);
  const routeEtaRatio = routeActive
    ? clampRatio(game.expedition.remainingMs / Math.max(1, game.expedition.durationMs))
    : 0;
  const routeProgressRatio = routeActive ? 1 - routeEtaRatio : 0;

  const phase = getCommandWorldPhase({
    game,
    selectedRoute,
    routeReturnSummary,
    projectReadyId,
    completedPatchIds,
    routeActive
  });

  return {
    screenId: getScreenIdForPhase(phase),
    phase,
    biomassTier,
    glowhouseGlow: getGlowhouseGlow(biomassTier),
    mossSeamCount: getMossSeamCount(biomassTier),
    lanternCount: getLanternCount(phase, biomassTier, completedPatchIds.length),
    cordPhase: getCordPhase(game, phase, reducedMotion),
    routeActive,
    routeEtaRatio,
    routeProgressRatio,
    cratesVisible: routeReturnSummary ? (routeReturnSummary.firstClear ? 2 : 1) : 0,
    projectReadyId,
    completedPatchIds,
    reducedMotion
  };
}

export function CommandWorldStageOverlay({
  bindings
}: {
  readonly bindings: CommandWorldStageState;
}) {
  const stageStyle = {
    "--command-world-glow": bindings.glowhouseGlow.toFixed(2),
    "--command-route-eta": bindings.routeEtaRatio.toFixed(3),
    "--command-route-progress": bindings.routeProgressRatio.toFixed(3),
    "--command-pylon-duration": `${(5.8 - bindings.routeProgressRatio * 2).toFixed(2)}s`
  } as CSSProperties;

  return (
    <div
      className="command-world-stage"
      data-region="command-world-stage"
      data-screen-id={bindings.screenId}
      data-phase={bindings.phase}
      data-biomass-tier={bindings.biomassTier}
      data-cord-phase={bindings.cordPhase}
      data-crates-visible={bindings.cratesVisible}
      data-project-ready-id={bindings.projectReadyId ?? undefined}
      data-completed-patches={bindings.completedPatchIds.join("|")}
      data-reduced-motion={bindings.reducedMotion ? "true" : "false"}
      data-route-active={bindings.routeActive ? "true" : "false"}
      data-route-eta-ratio={bindings.routeEtaRatio.toFixed(3)}
      aria-hidden="true"
      style={stageStyle}
    >
      <div className="command-world-weather command-world-weather-back" />
      <div className="command-world-pylon-field">
        {PYLON_POSITIONS.map((pylon, index) => (
          <span
            key={index}
            className="command-world-pylon"
            style={
              {
                "--pylon-left": pylon.left,
                "--pylon-height": pylon.height,
                "--pylon-delay": pylon.delay
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="command-world-glowhouse">
        <span className="command-world-glowhouse-mask" />
        {Array.from({ length: bindings.mossSeamCount }, (_, index) => (
          <span
            key={index}
            className="command-world-moss-seam"
            style={
              {
                "--moss-left": MOSS_SEAM_LEFTS[index] ?? MOSS_SEAM_LEFTS[0],
                "--moss-height": `${22 + index * 6}px`
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="command-world-lantern-wire">
        {LANTERN_POSITIONS.map((lantern, index) => (
          <span
            key={index}
            className="command-world-lantern"
            data-lit={index < bindings.lanternCount ? "true" : "false"}
            style={
              {
                "--lantern-left": lantern.left,
                "--lantern-top": lantern.top,
                "--lantern-delay": lantern.delay
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="command-world-gate">
        <span className="command-world-gate-ring" />
        <svg
          className="command-world-cord"
          viewBox="0 0 100 46"
          preserveAspectRatio="none"
          focusable="false"
        >
          <path className="command-world-cord-slack" d="M10 31 C 28 38, 48 38, 68 30 S 88 27, 96 31" />
          <path className="command-world-cord-tight" d="M9 30 C 38 24, 66 18, 98 9" />
          <path className="command-world-cord-away" d="M4 28 C 30 16, 58 6, 100 2" />
        </svg>
      </div>
      <div className="command-world-return">
        <span className="command-world-door" />
        {Array.from({ length: bindings.cratesVisible }, (_, index) => (
          <span
            key={index}
            className="command-world-crate"
            style={
              {
                "--crate-left": CRATE_LEFTS[index] ?? CRATE_LEFTS[0],
                "--crate-delay": `${index * 0.12}s`
              } as CSSProperties
            }
          />
        ))}
        <span className="command-world-puddle" />
      </div>
      <div className="command-world-project-site">
        <span className="command-world-chalk" />
        <span className="command-world-ladder" />
        <span className="command-world-plans" />
      </div>
      <div className="command-world-patches">
        {bindings.completedPatchIds.slice(0, PATCH_PLACEMENTS.length).map((patchId, index) => {
          const placement = PATCH_PLACEMENTS[index];
          return (
            <span
              key={patchId}
              className="command-world-patch"
              data-project-id={patchId}
              style={
                {
                  "--patch-left": placement.left,
                  "--patch-top": placement.top,
                  "--patch-width": placement.width,
                  "--patch-height": placement.height
                } as CSSProperties
              }
            />
          );
        })}
      </div>
      <div className="command-world-weather command-world-weather-front" />
    </div>
  );
}

function getCommandWorldPhase({
  game,
  selectedRoute,
  routeReturnSummary,
  projectReadyId,
  completedPatchIds,
  routeActive
}: {
  readonly game: GameState;
  readonly selectedRoute: RouteId;
  readonly routeReturnSummary: RouteReturnLike | null;
  readonly projectReadyId: VillageProjectId | null;
  readonly completedPatchIds: readonly VillageProjectId[];
  readonly routeActive: boolean;
}): CommandWorldPhase {
  if (routeReturnSummary) return "route-return";
  if (routeActive) return "route-in-progress";
  if (projectReadyId) return "project-ready";
  if (canStartExpedition(game, selectedRoute)) return "dispatch-ready";
  if (completedPatchIds.length > 0) return "project-built";
  return "fresh";
}

function getScreenIdForPhase(phase: CommandWorldPhase): CommandWorldScreenId {
  switch (phase) {
    case "dispatch-ready":
      return "DISPATCH_LANTERN_GATE";
    case "route-in-progress":
      return "ROUTE_IN_PROGRESS";
    case "route-return":
      return "ROUTE_RETURN";
    case "project-ready":
      return "PROJECT_BUILD_READY";
    case "project-built":
      return "PROJECT_BUILD";
    case "fresh":
      return "HUB_COMMONS_FRESH";
  }
}

function getProjectReadyId(
  game: GameState,
  objective: RunObjective
): VillageProjectId | null {
  if (
    objective.targetProjectId &&
    canCompleteVillageProject(game, objective.targetProjectId)
  ) {
    return objective.targetProjectId;
  }
  return (
    PROJECT_ORDER.find((projectId) => canCompleteVillageProject(game, projectId)) ??
    null
  );
}

function getBiomassTier(biomass: number): 0 | 1 | 2 | 3 {
  if (biomass >= BIOMASS_TIER_3) return 3;
  if (biomass >= BIOMASS_TIER_2) return 2;
  if (biomass >= BIOMASS_TIER_1) return 1;
  return 0;
}

function getGlowhouseGlow(tier: 0 | 1 | 2 | 3): number {
  return [0.12, 0.28, 0.45, 0.62][tier];
}

function getMossSeamCount(tier: 0 | 1 | 2 | 3): number {
  return [0, 1, 2, 3][tier];
}

function getLanternCount(
  phase: CommandWorldPhase,
  biomassTier: 0 | 1 | 2 | 3,
  completedPatchCount: number
): number {
  const base =
    phase === "dispatch-ready"
      ? 11
      : phase === "route-in-progress"
        ? 7
        : phase === "route-return"
          ? 9
          : phase === "project-ready"
            ? 8
            : phase === "project-built"
              ? 9
              : 3 + biomassTier;

  return Math.min(MAX_STAGE_LANTERNS, base + completedPatchCount);
}

function getCordPhase(
  game: GameState,
  phase: CommandWorldPhase,
  reducedMotion: boolean
): CommandWorldCordPhase {
  if (phase === "dispatch-ready") return "tight";
  if (phase === "route-in-progress") {
    const elapsedSinceLaunch = Math.max(
      0,
      game.totalElapsedMs - game.expedition.startedAtMs
    );
    return !reducedMotion && elapsedSinceLaunch < CORD_LAUNCH_WINDOW_MS
      ? "launch"
      : "away";
  }
  return "slack";
}

function clampRatio(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}
