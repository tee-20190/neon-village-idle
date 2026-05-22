import type { GameState, RigFrameId, RigId, Resources } from "../sim/types";
import { PROJECTS, PROJECT_ORDER, RIGS } from "../sim/content";
import {
  applyRigFrame,
  buildProject,
  canBuildProject,
  equipRig,
  isProjectVisible,
  saveRigFrame
} from "../sim/engine";
import { fmt } from "../format";
import type { GameAction } from "../useGame";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export function WorkshopPanel({ state, dispatch }: Props) {
  const builtCount = Object.values(state.projects).filter(Boolean).length;

  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>
          Workshop Projects <span className="wta-pill">{builtCount} built</span>
        </h2>
        <p>
          One-time fabrications. Route proof and ingredients buy permanent
          unlocks like auto-refinery, route scripts, and pressure control.
        </p>
        <div className="wta-card-grid">
          {PROJECT_ORDER.map((id) => {
            const project = PROJECTS[id];
            const built = Boolean(state.projects[id]);
            const visible = isProjectVisible(state, project);
            if (!visible) return null;
            return (
              <div
                key={id}
                className={`wta-card ${built ? "is-built" : "is-unlocked"}`}
              >
                <div className="wta-card-row">
                  <span className="wta-card-title">{project.label}</span>
                  <span className="wta-card-meta">
                    {built ? "online" : formatResources(project.cost)}
                  </span>
                </div>
                <div className="wta-card-desc">{project.description}</div>
                <div className="wta-card-row">
                  <span className="wta-card-meta">
                    Visible at: {project.unlockResource ?? "start"}{" "}
                    {project.unlockResource ? fmt(project.unlockAmount, 0) : ""}
                  </span>
                  <button
                    className="wta-card-button"
                    disabled={built || !canBuildProject(state, id)}
                    onClick={() => dispatch((s) => buildProject(s, id))}
                  >
                    {built ? "Built" : "Build"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>
          Rigs <span className="wta-pill">{state.rigs.inventoryIds.length}</span>
        </h2>
        <p>
          Global gear modifies the whole crew. Lamp, Press, and Compass slots
          affect Light, salvage, Charge, and route speed.
        </p>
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
                className={`wta-card is-unlocked ${equipped ? "is-equipped" : ""}`}
              >
                <div className="wta-card-row">
                  <span className="wta-card-title">{rig.label}</span>
                  <span className="wta-card-meta">Tier {rig.tier}</span>
                </div>
                <div className="wta-card-desc">{rig.source}</div>
                <div className="wta-card-meta">
                  {rig.slot} - {rig.stat} +{Math.round(rig.value * 100)}%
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

function formatResources(cost: Partial<Resources>): string {
  const parts = Object.entries(cost)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([resource, amount]) => `${fmt(amount ?? 0, 0)} ${resource}`);
  return parts.length ? parts.join(" / ") : "none";
}
