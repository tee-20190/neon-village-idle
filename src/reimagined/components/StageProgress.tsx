import { deriveStageProgressSurface } from "../display";
import type { GameState } from "../sim/types";

interface Props {
  state: GameState;
}

export function StageProgress({ state }: Props) {
  const progress = deriveStageProgressSurface(state);
  return (
    <details className="wta-stage-progress" data-region="stage-progress">
      <summary>
        <span className="wta-stage-progress-summary-copy">
          <strong>Next milestone</strong>
          <span>{progress.currentBlocker}</span>
        </span>
        <span className="wta-stage-progress-count">
          {progress.completeCount}/{progress.totalCount} milestones reached
        </span>
      </summary>
      <div className="wta-stage-progress-body">
        <div className="wta-stage-progress-blocker">
          <strong>Next milestone</strong>
          <span>{progress.currentBlocker}</span>
        </div>
        <div className="wta-stage-progress-sections" aria-label="Stage progress groups">
          {progress.sections.map((section) => (
            <span key={section.kind}>
              <strong>{section.label}</strong>
              {section.completeCount}/{section.totalCount}
            </span>
          ))}
        </div>
        <div className="wta-stage-progress-marks" aria-label="Stage progress checklist">
          {progress.marks.map((mark) => (
            <span key={mark.id} className={`wta-stage-progress-mark ${stageStatusClass(mark.status)}`}>
              <span
                className="wta-stage-progress-icon"
                aria-label={`${mark.label} ${stageStatusLabel(mark.status)}`}
              >
                {stageStatusGlyph(mark.status)}
              </span>
              <strong>{mark.label}</strong>
            </span>
          ))}
        </div>
      </div>
    </details>
  );
}

function stageStatusClass(status: string): string {
  switch (status) {
    case "lit":
      return "is-stage-reached";
    case "active":
      return "is-stage-active";
    case "ready":
      return "is-stage-ready";
    default:
      return "is-stage-locked";
  }
}

function stageStatusGlyph(status: string): string {
  switch (status) {
    case "lit":
      return "✓";
    case "active":
      return "▶";
    case "ready":
      return "!";
    default:
      return "○";
  }
}

function stageStatusLabel(status: string): string {
  switch (status) {
    case "lit":
      return "reached";
    case "active":
      return "active";
    case "ready":
      return "ready";
    default:
      return "locked";
  }
}
