import { useEffect, useRef } from "react";
import { PROJECT_ORDER, PROJECTS, ROUTES } from "../sim/balance";
import {
  canCompleteVillageProject,
  getAvailableVillageProjectIds,
  getVillageProjectLockReason,
  isVillageProjectCompleted
} from "../sim/core";
import type {
  Cost,
  GameState,
  ResourceId,
  VillageProjectId
} from "../sim/types";

const RESOURCE_LABELS: Record<ResourceId, string> = {
  biomass: "biomass",
  parts: "parts",
  supplies: "supplies",
  scrap: "scrap",
  routeData: "route data",
  blueprints: "blueprints",
  routeMemory: "route memory"
};

function format(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const absolute = Math.abs(value);
  if (absolute >= 1_000_000) return `${trimCompact(value / 1_000_000)}m`;
  if (absolute >= 1_000) return `${trimCompact(value / 1_000)}k`;

  const maximumFractionDigits =
    Number.isInteger(value) || absolute >= 100 ? 0 : 1;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits
  }).format(value);
}

function trimCompact(value: number): string {
  return value.toFixed(value >= 100 ? 0 : 1).replace(/\.0$/, "");
}

function formatCostList(costs: Cost[]) {
  return costs
    .map((cost) => `${format(cost.amount)} ${RESOURCE_LABELS[cost.resource]}`)
    .join(", ");
}

function formatMissingCosts(costs: Cost[]) {
  return costs
    .map(
      (cost) =>
        `${format(cost.amount)} more ${RESOURCE_LABELS[cost.resource]}`
    )
    .join(", ");
}

function getMissingCosts(game: GameState, costs: Cost[]): Cost[] {
  return costs
    .map((cost) => ({
      ...cost,
      amount: Math.max(0, cost.amount - game.resources[cost.resource])
    }))
    .filter((cost) => cost.amount > 0);
}

function getCompletionState(
  completed: boolean,
  locked: boolean,
  affordable: boolean
) {
  if (completed) return "Completed";
  if (locked) return "Locked";
  if (affordable) return "Ready";
  return "Needs resources";
}

function getAffordabilityCopy({
  completed,
  locked,
  lockReason,
  missingCosts,
  affordable
}: {
  completed: boolean;
  locked: boolean;
  lockReason: string | null;
  missingCosts: Cost[];
  affordable: boolean;
}) {
  if (completed) return "Built and active in the village.";
  if (locked) return `Hint: ${lockReason ?? "Complete earlier projects."}`;
  if (affordable) return "Affordable now.";
  return `Missing ${formatMissingCosts(missingCosts)}.`;
}

function getProjectRole(projectId: VillageProjectId): string {
  switch (projectId) {
    case "patch-glowhouse-skylights":
      return "Home upgrade";
    case "rig-lantern-gate-beacon":
      return "Expedition upgrade";
    case "map-the-switchyard":
      return "Route unlock";
    case "archive-departure-plans":
      return "Major expedition prep";
  }
}

export function ProjectBoardPanel({
  game,
  highlightedProjectId,
  objectiveActionLabel,
  onComplete
}: {
  game: GameState;
  highlightedProjectId?: VillageProjectId;
  objectiveActionLabel?: string;
  onComplete: (projectId: VillageProjectId) => void;
}) {
  const availableProjectIds = new Set(getAvailableVillageProjectIds(game));
  const completedCount = PROJECT_ORDER.filter((projectId) =>
    isVillageProjectCompleted(game, projectId)
  ).length;
  const firstAffordableProjectId = PROJECT_ORDER.find((projectId) =>
    canCompleteVillageProject(game, projectId)
  );
  const targetRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!targetRef.current?.scrollIntoView) return;
    targetRef.current.scrollIntoView({
      block: "nearest",
      behavior: "smooth"
    });
  }, [highlightedProjectId]);

  return (
    <div className="panel-grid">
      <p className="panel-copy">
        Expedition finds become home here. Some projects visibly improve the
        commons, some strengthen routes, and the final prep makes the major
        expedition return with more route memory.
      </p>
      <div className="state-card">
        <div>
          <span>Projects complete</span>
          <strong>
            {completedCount} / {PROJECT_ORDER.length}
          </strong>
          <small>
            First clears and route completions decide what the board can build.
          </small>
        </div>
      </div>
      <div className="project-list">
        {PROJECT_ORDER.map((projectId) => {
          const project = PROJECTS[projectId];
          const completed = isVillageProjectCompleted(game, projectId);
          const locked = !availableProjectIds.has(projectId);
          const lockReason = getVillageProjectLockReason(game, projectId);
          const affordable = canCompleteVillageProject(game, projectId);
          const missingCosts = getMissingCosts(game, project.cost);
          const isFirstAffordable = projectId === firstAffordableProjectId;
          const isObjectiveTarget = projectId === highlightedProjectId;

          return (
            <article
              ref={isObjectiveTarget ? targetRef : undefined}
              id={`project-${projectId}`}
              key={projectId}
              className={[
                "project-card",
                completed ? "complete" : "",
                locked ? "locked" : "",
                affordable ? "affordable" : "",
                isFirstAffordable ? "featured" : "",
                isObjectiveTarget ? "objective-target" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              aria-current={isObjectiveTarget ? "step" : undefined}
            >
              <div className="project-card-header">
                <div>
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                </div>
                <span className="project-status">
                  {getCompletionState(completed, locked, affordable)}
                </span>
              </div>
              <div className="project-meta">
                <span>
                  <b>Role</b> {getProjectRole(projectId)}
                </span>
                <span>
                  <b>Cost</b> {formatCostList(project.cost)}
                </span>
                <span>
                  <b>Effect</b> {project.effects.join(" ")}
                </span>
                {project.unlocksRoute && (
                  <span>
                    <b>Route</b> Unlocks {ROUTES[project.unlocksRoute].name}
                  </span>
                )}
                <span className="project-affordability">
                  <b>State</b>{" "}
                  {getAffordabilityCopy({
                    completed,
                    locked,
                    lockReason,
                    missingCosts,
                    affordable
                  })}
                </span>
              </div>
              {isFirstAffordable && (
                <div className="first-affordable">First ready project</div>
              )}
              {isObjectiveTarget && (
                <div className="objective-target-label">Next commons step</div>
              )}
              <button
                aria-current={isObjectiveTarget ? "step" : undefined}
                disabled={!affordable}
                onClick={() => onComplete(projectId)}
              >
                {completed
                  ? "Completed"
                  : locked
                    ? "Locked"
                    : affordable
                      ? isObjectiveTarget
                        ? objectiveActionLabel ?? "Complete project"
                        : "Complete project"
                      : "Need resources"}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
