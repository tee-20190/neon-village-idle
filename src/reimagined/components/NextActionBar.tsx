import type { GameState } from "../sim/types";
import { getNextAction } from "../sim/engine";

interface Props {
  state: GameState;
}

export function NextActionBar({ state }: Props) {
  return (
    <div className="wta-nextaction" data-region="objective-band">
      <span className="wta-nextaction-kicker">Next action</span>
      <strong className="wta-nextaction-text">{getNextAction(state)}</strong>
    </div>
  );
}
