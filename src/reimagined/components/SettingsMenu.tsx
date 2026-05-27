import { useMemo, useState } from "react";
import type { GameState } from "../sim/types";
import { buildSaveExportBundle, STORAGE_KEY } from "../sim/save";
import {
  setDensityMode,
  toggleCaptureMode,
  toggleQuietMode,
  toggleReducedMotion,
  toggleSound
} from "../sim/engine";
import type { GameAction } from "../useGame";

interface Props {
  state: GameState;
  open: boolean;
  onClose: () => void;
  dispatch: (action: GameAction) => void;
  onHardReset: () => void;
  stageView?: StageViewMode;
  onStageViewChange?: (mode: StageViewMode) => void;
}

type StageViewMode = "play" | "capture" | "presentation";

export function SettingsMenu({
  state,
  open,
  onClose,
  dispatch,
  onHardReset,
  stageView,
  onStageViewChange
}: Props) {
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const exportBundle = useMemo(() => buildSaveExportBundle(state), [state]);
  const activeStageView: StageViewMode = stageView ?? (state.settings.captureMode ? "capture" : "play");

  if (!open) return null;

  const copyExport = () => {
    const write = navigator.clipboard?.writeText(exportBundle.json);
    if (!write) {
      setCopyStatus("Clipboard unavailable. Export checksum is still visible.");
      return;
    }
    void write
      .then(() => setCopyStatus("Export copied with checksum."))
      .catch(() => setCopyStatus("Clipboard blocked. Export checksum is still visible."));
  };

  const downloadBackup = () => {
    const blob = new Blob([exportBundle.json], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = exportBundle.filename;
    anchor.click();
    URL.revokeObjectURL(href);
    setCopyStatus("Backup file prepared with checksum.");
  };

  const changeStageView = (mode: StageViewMode) => {
    if (onStageViewChange) {
      onStageViewChange(mode);
      return;
    }
    if (mode === "capture" && !state.settings.captureMode) {
      dispatch((s) => toggleCaptureMode(s));
    }
    if (mode === "play" && state.settings.captureMode) {
      dispatch((s) => toggleCaptureMode(s));
    }
  };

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
        <div className="wta-settings-row">
          <div>
            <span>Quiet Hours</span>
            <div className="wta-settings-meta">
              Dims noncritical motion and stops automatic route-return popups.
            </div>
          </div>
          <button
            className={`wta-toggle ${state.settings.quietMode ? "is-on" : ""}`}
            onClick={() => dispatch((s) => toggleQuietMode(s))}
          >
            {state.settings.quietMode ? "ON" : "OFF"}
          </button>
        </div>
        <div className="wta-settings-row is-stage-view">
          <div>
            <span>Stage view</span>
            <div
              className="wta-settings-meta"
              title="Capture mode stabilizes screenshots; Presentation adds a Gearwell wordmark without changing the sim."
            >
              Capture / presentation options
            </div>
          </div>
          <div className="wta-segmented" role="group" aria-label="Stage view">
            {(["play", "capture", "presentation"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className={activeStageView === mode ? "is-on" : ""}
                aria-pressed={activeStageView === mode}
                onClick={() => changeStageView(mode)}
              >
                {mode === "play" ? "Play" : mode === "capture" ? "Capture" : "Presentation"}
              </button>
            ))}
          </div>
        </div>
        <div className="wta-settings-row">
          <span>Panel density</span>
          <div className="wta-segmented" role="group" aria-label="Panel density">
            {(["standard", "compact"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className={state.settings.densityMode === mode ? "is-on" : ""}
                aria-pressed={state.settings.densityMode === mode}
                onClick={() => dispatch((s) => setDensityMode(s, mode))}
              >
                {mode === "standard" ? "Standard" : "Compact"}
              </button>
            ))}
          </div>
        </div>
        <hr className="wta-settings-hr" />
        <div className="wta-settings-row">
          <div>
            <span>Save/export trust</span>
            <div className="wta-settings-meta">
              Schema v{state.v}; checksum <code>{exportBundle.checksum}</code>
            </div>
            <div className="wta-settings-meta">{exportBundle.filename}</div>
          </div>
          <button className="wta-card-button" onClick={copyExport}>
            Copy export
          </button>
          <button className="wta-card-button" onClick={downloadBackup}>
            Download backup
          </button>
        </div>
        <div className="wta-settings-meta">
          Migration defaults are local and deterministic; missing v18 display
          settings load as OFF without altering resources or route proof.
        </div>
        {copyStatus ? <div className="wta-settings-meta">{copyStatus}</div> : null}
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
