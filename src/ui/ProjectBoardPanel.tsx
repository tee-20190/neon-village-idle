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

const PROJECT_ICON_URLS: Partial<Record<VillageProjectId, string>> = {
  "patch-glowhouse-skylights": new URL(
    "../../visuals/generated/runtime/proj_skylights_256.png",
    import.meta.url
  ).href,
  "rig-lantern-gate-beacon": new URL(
    "../../visuals/generated/runtime/proj_beacon_256.jpg",
    import.meta.url
  ).href,
  "map-the-switchyard": new URL(
    "../../visuals/generated/runtime/proj_switchyard_map_256.png",
    import.meta.url
  ).href,
  "archive-departure-plans": new URL(
    "../../visuals/generated/runtime/proj_archive_terminal_256.png",
    import.meta.url
  ).href
};

export const PROJECT_BOARD_FEATURE_ART_URLS = {
  switchyardActive: new URL(
    "../../visuals/generated/runtime/project_board_switchyard_active_512.webp",
    import.meta.url
  ).href
} as const;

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

function getMissingResourceSourceCopy(missingCosts: Cost[]): string | null {
  const resources = new Set(missingCosts.map((cost) => cost.resource));
  if (resources.has("scrap")) return "Get scrap from Flooded Server Farm.";
  if (resources.has("routeData")) return "Get route data from Canal Relay Rooftops.";
  if (resources.has("blueprints")) return "Get blueprints from Neon Drain Switchyard.";
  if (resources.has("biomass")) return "Grow biomass in the Glowhouse.";
  if (resources.has("supplies")) return "Pack supplies at the Solder Nook.";
  if (resources.has("parts")) return "Press parts at the Solder Nook.";
  return null;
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
  const switchyardMapped = isVillageProjectCompleted(game, "map-the-switchyard");
  const allProjectsComplete = completedCount === PROJECT_ORDER.length;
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
          <div className="project-progress-rail" aria-hidden="true">
            {PROJECT_ORDER.map((projectId) => {
              const completed = isVillageProjectCompleted(game, projectId);
              const locked = !availableProjectIds.has(projectId);
              const affordable = canCompleteVillageProject(game, projectId);
              return (
                <span
                  key={projectId}
                  className={[
                    completed ? "complete" : "",
                    locked ? "locked" : "",
                    affordable ? "ready" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                />
              );
            })}
          </div>
        </div>
      </div>
      {switchyardMapped && (
        <section
          className="project-board-feature-art"
          data-project-art="map-the-switchyard"
          data-state="switchyard-mapped"
          aria-label="Switchyard mapped board art"
        >
          <img
            src={PROJECT_BOARD_FEATURE_ART_URLS.switchyardActive}
            alt=""
            loading="lazy"
            decoding="async"
            onError={(event) => {
              event.currentTarget.hidden = true;
            }}
          />
          <div className="project-board-feature-copy">
            <span>Board state</span>
            <strong>Switchyard mapped</strong>
            <small>
              Route stringlines are active. The Neon Drain Switchyard is a
              commons plan now, not a rumor.
            </small>
          </div>
        </section>
      )}
      <div
        className={
          allProjectsComplete ? "project-list all-complete" : "project-list"
        }
      >
        {PROJECT_ORDER.map((projectId) => {
          const project = PROJECTS[projectId];
          const completed = isVillageProjectCompleted(game, projectId);
          const locked = !availableProjectIds.has(projectId);
          const lockReason = getVillageProjectLockReason(game, projectId);
          const affordable = canCompleteVillageProject(game, projectId);
          const missingCosts = getMissingCosts(game.resources, project.cost);
          const isFirstAffordable = projectId === firstAffordableProjectId;
          const isObjectiveTarget = projectId === highlightedProjectId;
          const compactCompleted = completed && !isObjectiveTarget;
          const compactLocked = locked && !isObjectiveTarget && !isFirstAffordable;
          const projectIconUrl = PROJECT_ICON_URLS[projectId];
          const missingSourceCopy = getMissingResourceSourceCopy(missingCosts);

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
                compactCompleted ? "compact-complete" : "",
                compactLocked ? "compact-locked" : "",
                isFirstAffordable ? "featured" : "",
                isObjectiveTarget ? "objective-target" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              aria-current={isObjectiveTarget ? "step" : undefined}
            >
              <div className="project-card-header">
                <div className="project-card-heading">
                  <span
                    className={[
                      "project-icon-wrap",
                      projectIconUrl ? "" : "project-icon-fallback"
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    aria-hidden="true"
                  >
                    {projectIconUrl ? (
                      <img src={projectIconUrl} alt="" />
                    ) : (
                      <span className="project-icon-fallback-label">
                        {project.shortName}
                      </span>
                    )}
                  </span>
                  <div>
                    <h3>{project.name}</h3>
                    <span className="project-role">{project.role}</span>
                    <p>{project.description}</p>
                  </div>
                </div>
                <span className="project-status">
                  {getCompletionState(completed, locked, affordable)}
                </span>
              </div>
              <div className="project-meta">
                <span className="project-purpose">
                  <b>Purpose</b> {project.boardPurpose}
                </span>
                <span className="project-cost">
                  <b>Cost</b> {formatCostList(project.cost)}
                </span>
                <span className="project-effect">
                  <b>Effect</b> {project.effects.join(" ")}
                </span>
                {project.unlocksRoute && (
                  <span className="project-route">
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
                {!completed && !locked && missingSourceCopy && (
                  <span className="project-source">
                    <b>Source</b> {missingSourceCopy}
                  </span>
                )}
              </div>
              {isObjectiveTarget ? (
                <div className="objective-target-label">Next commons step</div>
              ) : isFirstAffordable ? (
                <div className="first-affordable">First ready project</div>
              ) : null}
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
