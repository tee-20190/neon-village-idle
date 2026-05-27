import { deriveStageProgressSurface } from "../display";
import type { GameState } from "../sim/types";

interface Props {
  state: GameState;
}

export function StageProgress({ state }: Props) {
  const progress = deriveStageProgressSurface(state);
  return (
    <details className="wta-stage-progress" data-region="stage-progress" open>
      <summary>
        <span>Stage Progress</span>
        <span>
          {progress.completeCount}/{progress.totalCount} lit
        </span>
      </summary>
      <div className="wta-stage-progress-body">
        <div className="wta-stage-progress-blocker">
          <strong>Current blocker</strong>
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
            <span key={mark.id} data-status={mark.status}>
              <strong>{mark.label}</strong>
              {mark.status}
            </span>
          ))}
        </div>
      </div>
    </details>
  );
}
