import type { GameState } from "../sim/types";
import { RECIPES, RECIPE_ORDER } from "../sim/content";
import {
  setRecipeAllocation,
  toggleAutoRefinery,
  toggleRecipe
} from "../sim/engine";
import { fmt } from "../format";
import type { GameAction } from "../useGame";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export function RefineryPanel({ state, dispatch }: Props) {
  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>Refinery</h2>
        <p>
          The Refinery converts one resource into another at a fixed exchange.
          Allocation governs how aggressively each line draws from the supply.
        </p>
        {state.ascension.count >= 1 && (
          <button
            className={`wta-toggle ${state.automation.autoRefinery ? "is-on" : ""}`}
            onClick={() => dispatch((s) => toggleAutoRefinery(s))}
          >
            {state.automation.autoRefinery ? "Auto - ON" : "Auto - OFF"}
          </button>
        )}
      </section>

      <section className="wta-panel-section">
        <div className="wta-stack">
          {RECIPE_ORDER.map((id) => {
            const r = RECIPES[id];
            const unlocked =
              r.unlockResource === null ||
              state.r[r.unlockResource] >= r.unlockAmount;
            const cfg = state.refinery[id];
            if (!unlocked) {
              return (
                <div key={id} className="wta-recipe is-locked" style={{ opacity: 0.5 }}>
                  <div className="wta-card-row">
                    <span className="wta-card-title">{r.label}</span>
                    <span className="wta-card-meta">
                      Locked - {r.unlockResource} {r.unlockAmount}
                    </span>
                  </div>
                  <div className="wta-card-desc">
                    {fmt(state.r[r.unlockResource!] ?? 0, 0)} / {r.unlockAmount} {r.unlockResource}
                  </div>
                </div>
              );
            }
            return (
              <div key={id} className="wta-recipe">
                <div className="wta-card-row">
                  <span className="wta-card-title">{r.label}</span>
                  <span className="wta-card-meta">
                    {r.inputPerSec}/s {r.inputResource} to {r.outputPerSec}/s {r.outputResource}
                  </span>
                </div>
                <div className="wta-card-row">
                  <button
                    className={`wta-toggle ${cfg.enabled ? "is-on" : ""}`}
                    onClick={() => dispatch((s) => toggleRecipe(s, id))}
                  >
                    {cfg.enabled ? "Running" : "Stopped"}
                  </button>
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
