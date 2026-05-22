import type { GameState } from "../sim/types";
import { STORAGE_KEY } from "../sim/save";
import { toggleReducedMotion, toggleSound } from "../sim/engine";
import type { GameAction } from "../useGame";

interface Props {
  state: GameState;
  open: boolean;
  onClose: () => void;
  dispatch: (action: GameAction) => void;
  onHardReset: () => void;
}

export function SettingsMenu({
  state,
  open,
  onClose,
  dispatch,
  onHardReset
}: Props) {
  if (!open) return null;

  return (
    <div className="wta-settings-overlay" onClick={onClose}>
      <div
        className="wta-settings-card"
        role="dialog"
        aria-label="Settings"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="wta-settings-title">Settings</h2>
        <div className="wta-settings-row">
          <span>Reduced motion</span>
          <button
            className={`wta-toggle ${state.settings.reducedMotion ? "is-on" : ""}`}
            onClick={() => dispatch((s) => toggleReducedMotion(s))}
          >
            {state.settings.reducedMotion ? "ON" : "OFF"}
          </button>
        </div>
        <div className="wta-settings-row">
          <span>Sound</span>
          <button
            className={`wta-toggle ${state.settings.sound ? "is-on" : ""}`}
            onClick={() => dispatch((s) => toggleSound(s))}
          >
            {state.settings.sound ? "ON" : "OFF"}
          </button>
        </div>
        <hr className="wta-settings-hr" />
        <div className="wta-settings-row">
          <button
            className="wta-danger"
            onClick={() => {
              if (window.confirm("Wipe save and reset all progress?")) {
                onHardReset();
                onClose();
              }
            }}
          >
            Hard reset
          </button>
        </div>
        <div className="wta-settings-meta">
          Save key: <code>{STORAGE_KEY}</code> - Schema v{state.v}
        </div>
        <button className="wta-card-button" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
