import type { GameState } from "../sim/types";

interface Props {
  state: GameState;
}

export function Ticker({ state }: Props) {
  // Last few log entries, newest first, displayed as horizontal strip.
  const recent = state.log.slice(-6).reverse();
  return (
    <div className="wta-ticker" role="status" aria-live="polite">
      {recent.length === 0 ? (
        <span className="wta-ticker-item">...</span>
      ) : (
        recent.map((entry) => (
          <span key={entry.id} className={`wta-ticker-item is-${entry.kind}`}>
            {entry.text}
          </span>
        ))
      )}
    </div>
  );
}
