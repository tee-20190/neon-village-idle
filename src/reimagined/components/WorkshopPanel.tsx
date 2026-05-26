import type { GameState, RigFrameId, RigId } from "../sim/types";
import { PROJECTS, PROJECT_ORDER, RIGS, ROUTES } from "../sim/content";
import {
  applyRigFrame,
  buildProject,
  canBuildProject,
  equipRig,
  isProjectVisible,
  manualWorkPreview,
  pendingCogs,
  routeDurationMs,
  saveRigFrame
} from "../sim/engine";
import { fmt } from "../format";
import type { GameAction } from "../useGame";
import { InfrastructureForecastCard } from "./InfrastructureForecastCard";
import { formatMissingLine, formatResources, getMissingCosts } from "./resourceText";
import { deriveOperatorFrameIdentity } from "../sim/operatorIdentity";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
}

export function WorkshopPanel({
  state,
  dispatch,
  objectiveTargetId,
  highlightTargetId
}: Props) {
  const builtCount = Object.values(state.projects).filter(Boolean).length;
  const visibleProjectIds = PROJECT_ORDER.filter((id) => {
    const project = PROJECTS[id];
    return project && isProjectVisible(state, project);
  });
  const openProjectIds = visibleProjectIds.filter((id) => !state.projects[id]);
  const builtProjectIds = visibleProjectIds.filter((id) => state.projects[id]);
  const operatorRows = deriveOperatorFrameIdentity(state);

  return (
    <div className="wta-panel-body">
      <nav className="wta-panel-subnav" aria-label="Workshop sections">
        <a href="#wta-workshop-forecast-section">Forecast</a>
        <a href="#wta-workshop-projects">Projects</a>
        <a href="#wta-workshop-rigs">Rigs</a>
      </nav>

      <section className="wta-panel-section" id="wta-workshop-forecast-section">
        <InfrastructureForecastCard
          state={state}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
        />
      </section>

      <section className="wta-panel-section" id="wta-workshop-projects">
        <h2>
          Workshop Projects <span className="wta-pill">{builtCount} built</span>
        </h2>
        <p>
          One-time fabrications. Route proof and ingredients buy permanent
          unlocks like Refinery Max Rate, route scripts, and pressure control.
        </p>
        <div className="wta-card-grid" data-region="open-projects">
          {openProjectIds.length > 0 ? (
            openProjectIds.map((id) => (
              <ProjectCard
                key={id}
                id={id}
                state={state}
                dispatch={dispatch}
                objectiveTargetId={objectiveTargetId}
                highlightTargetId={highlightTargetId}
              />
            ))
          ) : (
            <p className="wta-empty">No visible project needs a build decision right now.</p>
          )}
        </div>
        {builtProjectIds.length > 0 ? (
          <details className="wta-solved-surface" data-region="built-projects">
            <summary>Filed infrastructure ({builtProjectIds.length})</summary>
            <div className="wta-solved-list">
              {builtProjectIds.map((id) => (
                <div key={id} className="wta-solved-row">
                  <div>
                    <strong>{PROJECTS[id].label}</strong>
                    <span>{projectEffectLine(state, id)}</span>
                  </div>
                  <span className="wta-card-badge is-online">Online</span>
                </div>
              ))}
            </div>
          </details>
        ) : null}
      </section>

      <section className="wta-panel-section" id="wta-workshop-rigs">
        <h2>
          Rigs <span className="wta-pill">{state.rigs.inventoryIds.length}</span>
        </h2>
        <p>
          Global gear modifies the whole crew. Lamp, Press, and Compass slots
          affect Light, salvage, Charge, and route speed.
        </p>
        <div className="wta-card is-built" data-region="operator-frame-identity">
          <div className="wta-card-title">Operator / Frame Identity</div>
          <div className="wta-contract-list">
            {operatorRows.map((row) => (
              <span key={row.label}>
                <strong>{row.label}</strong>
                {row.detail}
                <small>{row.proof}</small>
              </span>
            ))}
          </div>
        </div>
        <div className="wta-frame-row">
          {(["A", "B"] as const).map((frame) => {
            const isActive = state.rigs.activeFrame === frame;
            return (
              <div
                key={frame}
                className={`wta-frame ${isActive ? "is-active" : ""}`}
              >
                <span className="wta-frame-label">Frame {frame}</span>
                <FrameSlots state={state} frame={frame} />
                <div className="wta-frame-actions">
                  <button
                    className="wta-card-button"
                    onClick={() => dispatch((s) => applyRigFrame(s, frame))}
                  >
                    Apply
                  </button>
                  <button
                    className="wta-card-button"
                    onClick={() => dispatch((s) => saveRigFrame(s, frame))}
                  >
                    Save
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <h3 className="wta-subhead">Rig Inventory</h3>
        <div className="wta-card-grid">
          {state.rigs.inventoryIds.map((id) => {
            const rig = RIGS[id];
            if (!rig) return null;
            const equipped = state.rigs.equipped[rig.slot] === id;
            return (
              <div
                key={id}
                className={`wta-card ${equipped ? "is-equipped is-built" : "is-buildable"}`}
              >
                <div className="wta-card-row">
                  <span className="wta-card-title">{rig.label}</span>
                  <span className="wta-card-meta">Tier {rig.tier}</span>
                </div>
                <div className="wta-card-desc">{rig.source}</div>
                <div className="wta-card-meta">
                  {rig.slot} - {rig.stat} +{Math.round(rig.value * 100)}%
                </div>
                <div className="wta-card-meta">
                  {rigCompareLine(state, id)}
                </div>
                <div className="wta-card-row">
                  <button
                    className="wta-card-button"
                    disabled={equipped}
                    onClick={() => dispatch((s) => equipRig(s, id))}
                  >
                    {equipped ? "Equipped" : "Equip"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ProjectCard({
  id,
  state,
  dispatch,
  objectiveTargetId,
  highlightTargetId
}: {
  id: string;
  state: GameState;
  dispatch: (action: GameAction) => void;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
}) {
  const project = PROJECTS[id];
  const canBuild = canBuildProject(state, id);
  const missing = getMissingCosts(state.r, project.cost);
  const targetId = `project-${id}`;
  return (
    <div
      className={objectiveClass(
        targetId,
        objectiveTargetId,
        highlightTargetId,
        `wta-card ${canBuild ? "is-buildable" : "is-unaffordable"}`
      )}
      data-objective-target={targetId}
      tabIndex={objectiveTargetId === targetId ? -1 : undefined}
    >
      <div className="wta-card-row">
        <span className="wta-card-title">{project.label}</span>
        <span className={`wta-card-badge ${canBuild ? "is-ready" : ""}`}>
          {canBuild ? "Ready" : "Blocked"}
        </span>
      </div>
      <div className="wta-card-desc">{project.description}</div>
      <div className="wta-card-meta">Cost: {formatResources(project.cost)}</div>
      <div className="wta-card-meta">
        Effect: {projectEffectLine(state, id)}
      </div>
      {missing.length > 0 && (
        <div className="wta-missing-costs">
          {missing.map((line) => (
            <span key={line.resource}>{formatMissingLine(line)}</span>
          ))}
        </div>
      )}
      <div className="wta-card-row">
        <span className="wta-card-meta">
          Visible at: {project.unlockResource ?? "start"}{" "}
          {project.unlockResource ? fmt(project.unlockAmount, 0) : ""}
        </span>
        <button
          className={`wta-card-button ${objectiveTargetId === targetId ? "is-primary-action" : ""}`}
          disabled={!canBuild}
          onClick={() => dispatch((s) => buildProject(s, id))}
        >
          Build
        </button>
      </div>
    </div>
  );
}

function FrameSlots({ state, frame }: { state: GameState; frame: RigFrameId }) {
  const slots = state.rigs.frames[frame];
  return (
    <div className="wta-frame-slots">
      {(["lamp", "press", "compass"] as const).map((slot) => {
        const id = slots[slot] as RigId | null;
        const rig = id ? RIGS[id] : null;
        return (
          <div className="wta-frame-slot" key={slot}>
            <span className="wta-frame-slot-label">{slot}</span>
            <span className="wta-frame-slot-name">
              {rig ? rig.label : "empty"}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function projectEffectLine(state: GameState, projectId: string): string {
  const preview = {
    ...state,
    projects: { ...state.projects, [projectId]: true }
  };
  if (projectId === "pumphouse_clock") {
    return `Refinery Max Rate unlocks; crank Scrap ${fmt(manualWorkPreview(state).scrap, 1)} -> ${fmt(manualWorkPreview(preview).scrap, 1)}.`;
  }
  if (projectId === "coil_ledger") {
    const route = ROUTES[state.automation.preferredRouteId] ?? ROUTES.sump_dive;
    return `Route Loop unlocks; ${route.label} timer ${formatMs(routeDurationMs(state, route))} -> ${formatMs(routeDurationMs(preview, route))}.`;
  }
  if (projectId === "gearwell_window") {
    const before = pendingCogs(state);
    const after = pendingCogs(preview);
    return before > 0
      ? `Major Expedition Cogs ${before} -> ${after}.`
      : "+1 Cog when the Major Expedition is ready.";
  }
  if (projectId === "pressure_throttle") {
    return "Pressure Mode unlocks: faster, richer jobs with a Scrap tax.";
  }
  if (projectId === "route_memory") {
    return "Route return counts and the last return card persist into the next cycle.";
  }
  if (projectId === "charge_condenser") {
    return "Light-to-Charge channel runs 20% faster; this is Refinery v2, not a new currency.";
  }
  return "Permanent cycle infrastructure.";
}

function objectiveClass(
  targetId: string,
  objectiveTargetId: string | undefined,
  highlightTargetId: string | null | undefined,
  base: string
): string {
  return `${base} ${objectiveTargetId === targetId ? "is-objective-target" : ""} ${highlightTargetId === targetId ? "is-objective-flash" : ""}`;
}

function rigCompareLine(state: GameState, rigId: RigId): string {
  const rig = RIGS[rigId];
  if (!rig) return "";
  const currentId = state.rigs.equipped[rig.slot];
  const current = currentId ? RIGS[currentId] : null;
  if (!current) return `Fills empty ${rig.slot} slot.`;
  if (current.id === rig.id) return "Currently equipped.";
  return `Replaces ${current.label} (${current.stat} +${Math.round(current.value * 100)}%) with ${rig.stat} +${Math.round(rig.value * 100)}%.`;
}

function formatMs(ms: number): string {
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  const mins = Math.floor(ms / 60_000);
  const secs = Math.floor((ms % 60_000) / 1000);
  return `${mins}m ${secs}s`;
}
