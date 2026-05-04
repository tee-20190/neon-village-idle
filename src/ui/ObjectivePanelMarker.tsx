import type { RunObjective } from "../sim/types";
import { formatNumber as format } from "./format";

export function ObjectivePanelMarker({ objective }: { objective: RunObjective }) {
  return (
    <div className="objective-panel-marker">
      <span>Next Commons Step</span>
      <strong>{objective.title}</strong>
      {objective.progress && (
        <small>
          {objective.progress.label}: {format(objective.progress.current)} /{" "}
          {format(objective.progress.required)}
        </small>
      )}
    </div>
  );
}
