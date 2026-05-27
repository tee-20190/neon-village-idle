import type { NextActionTarget } from "../sim/engine";
import { formatObjectiveDisplayText } from "../display";

interface Props {
  objective: NextActionTarget;
  onAction: () => void;
  actionLabel?: string;
}

export function NextActionBar({ objective, onAction, actionLabel = "Show me" }: Props) {
  return (
    <button
      type="button"
      className="wta-nextaction"
      data-region="objective-band"
      data-tone={objective.tone}
      onClick={onAction}
    >
      <span className="wta-nextaction-kicker">Next action</span>
      <strong className="wta-nextaction-text">{formatObjectiveDisplayText(objective.text)}</strong>
      <span className="wta-nextaction-cta">
        <span>{actionLabel}</span>
        <span className="wta-nextaction-cta-glyph" aria-hidden="true">
          →
        </span>
      </span>
    </button>
  );
}
