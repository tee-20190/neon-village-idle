import type { GameState } from "../sim/types";
import { RECIPES, RECIPE_ORDER } from "../sim/content";
import {
  getWorksPosturePreview,
  refineryRateMultiplier,
  runRefineryBatch,
  setRecipeAllocation,
  toggleAutoRefinery,
  toggleRecipe
} from "../sim/engine";
import { getRefineryBatchPreview, routeLaunchReserve } from "../sim/infrastructure";
import { fmt } from "../format";
import type { GameAction } from "../useGame";
import { InfrastructureForecastCard } from "./InfrastructureForecastCard";
import { formatMissingLine, formatResources } from "./resourceText";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
}

export function RefineryPanel({
  state,
  dispatch,
  objectiveTargetId,
  highlightTargetId
}: Props) {
  const foundryPosture =
    state.worksPosture.active === "foundry"
      ? getWorksPosturePreview(state, "foundry")
      : null;
  const reserve = routeLaunchReserve(state);
  const hasReserve = Object.values(reserve).some((value) => (value ?? 0) > 0);
  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>Refinery</h2>
        <p>
          The Refinery opens after a route proves the path. It turns spare Scrap
          into route Power, then later turns surplus Power into Light. Start low;
          upgrades and routes stay ahead of raw allocation.
        </p>
        {state.ascension.count >= 1 && (
          <button
            className={`wta-toggle ${state.automation.autoRefinery ? "is-on" : ""}`}
            title="Forces enabled refinery lines to 100% allocation."
            onClick={() => dispatch((s) => toggleAutoRefinery(s))}
          >
            {state.automation.autoRefinery ? "Max Rate - ON" : "Max Rate - OFF"}
          </button>
        )}
        {foundryPosture?.unlocked ? (
          <div className="wta-card is-posture-mini">
            <div className="wta-card-row">
              <span className="wta-card-title">Works posture</span>
              <span className="wta-card-meta">
                x{refineryRateMultiplier(state).toFixed(2).replace(/0+$/, "").replace(/\.$/, "")}
              </span>
            </div>
            <div className="wta-card-desc">
              {foundryPosture.effectText}
            </div>
            <div className="wta-card-meta">Clear or switch it from Major Expedition.</div>
          </div>
        ) : null}
      </section>

      <section className="wta-panel-section" data-region="auto-refinery-reserve">
        <h2>Max Rate Reserve</h2>
        <div className="wta-card">
          <div className="wta-card-title">Route launch protection</div>
          <div className="wta-card-desc">
            Max Rate spends only spare inputs after Route Loop reserve is held.
          </div>
          <div className="wta-card-meta">
            {hasReserve
              ? `Protected now: ${formatResources(reserve)}.`
              : "No route reserve is active until Route Loop is on, Coil Ledger is built, and a route can be selected."}
          </div>
        </div>
      </section>

      <section className="wta-panel-section">
        <InfrastructureForecastCard
          state={state}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
          compact
        />
      </section>

      <section className="wta-panel-section">
        <div className="wta-stack">
          {RECIPE_ORDER.map((id) => {
            const r = RECIPES[id];
            const cfg = state.refinery[id];
            const batch = getRefineryBatchPreview(state, id);
            const unlocked =
              r.unlockResource === null ||
              state.r[r.unlockResource] >= r.unlockAmount ||
              cfg.enabled;
            const targetId = `recipe-${id}`;
            if (!unlocked) {
              return (
                <div
                  key={id}
                  className={objectiveClass(
                    targetId,
                    objectiveTargetId,
                    highlightTargetId,
                    "wta-recipe is-locked"
                  )}
                  data-objective-target={targetId}
                  tabIndex={objectiveTargetId === targetId ? -1 : undefined}
                >
                  <div className="wta-card-row">
                    <span className="wta-card-title">{r.label}</span>
                    <span className="wta-card-meta">
                      Locked - {r.unlockResource} {r.unlockAmount}
                    </span>
                  </div>
                  <div className="wta-missing-costs">
                    {r.unlockResource
                      ? formatMissingLine({
                          resource: r.unlockResource,
                          need: r.unlockAmount,
                          have: state.r[r.unlockResource],
                          missing: Math.max(0, r.unlockAmount - state.r[r.unlockResource])
                        })
                      : null}
                  </div>
                </div>
              );
            }
            return (
              <div
                key={id}
                className={objectiveClass(
                  targetId,
                  objectiveTargetId,
                  highlightTargetId,
                  `wta-recipe ${cfg.enabled ? "is-built" : "is-buildable"}`
                )}
                data-objective-target={targetId}
                tabIndex={objectiveTargetId === targetId ? -1 : undefined}
              >
                <div className="wta-card-row">
                  <span className="wta-card-title">{r.label}</span>
                  <span className="wta-card-meta">
                    {r.inputPerSec}/s {r.inputResource} to {r.outputPerSec}/s {r.outputResource}
                  </span>
                </div>
                <div className="wta-card-desc">
                  {recipeHint(id)}Net at current allocation: -
                  {fmt(r.inputPerSec * cfg.allocation, 1)} {r.inputResource}/s, +
                  {fmt(r.outputPerSec * cfg.allocation, 1)} {r.outputResource}/s.
                </div>
                {batch ? (
                  <div className="wta-card-meta">
                    Ratio: {batch.ratioLine} {batch.previewLine}
                    {batch.reserveLine ? ` ${batch.reserveLine}` : ""}
                  </div>
                ) : null}
                <div className="wta-card-row">
                  <button
                    className={`wta-toggle ${cfg.enabled ? "is-on" : ""} ${objectiveTargetId === targetId ? "is-primary-action" : ""}`}
                    onClick={() => dispatch((s) => toggleRecipe(s, id))}
                  >
                    {cfg.enabled ? "Running" : "Stopped"}
                  </button>
                  {batch ? (
                    <button
                      className={`wta-card-button ${objectiveTargetId === `recipe-batch-${id}` ? "is-primary-action" : ""}`}
                      disabled={!batch.canRun}
                      data-objective-target={`recipe-batch-${id}`}
                      title={batch.blockedReason ?? batch.previewLine}
                      onClick={() => dispatch((s) => runRefineryBatch(s, id))}
                    >
                      Batch
                    </button>
                  ) : null}
                  <span className="wta-grow" />
                  <span className="wta-card-meta">
                    Allocation {Math.round(cfg.allocation * 100)}%
                  </span>
                </div>
                {!state.automation.autoRefinery && (
                  <div className="wta-recipe-bar">
                    <span className="wta-card-meta">Low</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={cfg.allocation}
                      onChange={(e) =>
                        dispatch((s) =>
                          setRecipeAllocation(s, id, parseFloat(e.target.value))
                        )
                      }
                    />
                    <span className="wta-card-meta">Full</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Notes</h2>
        <p>
          Scrap to Power is your bridge to refining. Power to Light feeds the Charge
          column. Light is soft-capped: every threshold cuts incoming returns.
        </p>
      </section>
    </div>
  );
}

function recipeHint(id: string): string {
  if (id === "scrap_to_power") {
    return "This is a post-route bridge from spare Scrap into more route Power. ";
  }
  if (id === "power_to_light") {
    return "This feeds Light, and Light slowly blooms into Charge. ";
  }
  return "";
}

function objectiveClass(
  targetId: string,
  objectiveTargetId: string | undefined,
  highlightTargetId: string | null | undefined,
  base: string
): string {
  return `${base} ${objectiveTargetId === targetId ? "is-objective-target" : ""} ${highlightTargetId === targetId ? "is-objective-flash" : ""}`;
}
