import type { NextActionTarget } from "../sim/engine";

interface Props {
  objective: NextActionTarget;
  onAction: () => void;
}

export function NextActionBar({ objective, onAction }: Props) {
  return (
    <button
      type="button"
      className="wta-nextaction"
      data-region="objective-band"
      data-tone={objective.tone}
      onClick={onAction}
    >
      <span className="wta-nextaction-kicker">Next action</span>
      <strong className="wta-nextaction-text">{objective.text}</strong>
      <span className="wta-nextaction-cta">{objective.cta}</span>
    </button>
  );
}
