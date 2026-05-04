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
  VillageProjectId
} from "../sim/types";
import { formatCostList, formatMissingCosts, getMissingCosts } from "./format";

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
        Route notes, scrap, relay marks, and blueprint scraps get pinned here
        before they become commons work: repaired Glowhouse glass, a steadier
        Lantern Gate beacon, switchyard mapping, and departure prep.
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
          const missingCosts = getMissingCosts(game.resources, project.cost);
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
                  <span className="project-role">{project.role}</span>
                  <p>{project.description}</p>
                </div>
                <span className="project-status">
                  {getCompletionState(completed, locked, affordable)}
                </span>
              </div>
              <div className="project-meta">
                <span className="project-purpose">
                  <b>Purpose</b> {project.boardPurpose}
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
