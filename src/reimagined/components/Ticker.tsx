import type { GameState } from "../sim/types";

interface Props {
  state: GameState;
}

export function Ticker({ state }: Props) {
  const recent = state.log.slice(-6).reverse();
  const latest = recent[0] ?? null;
  return (
    <div className="wta-ticker" role="status" aria-live="polite">
      <details>
        <summary>
          <span className="wta-ticker-label">Latest event</span>
          <span className={`wta-ticker-item ${latest ? `is-${latest.kind}` : ""}`}>
            {latest ? latest.text : "..."}
          </span>
        </summary>
        <div className="wta-ticker-log">
          {recent.map((entry) => (
            <span key={entry.id} className={`wta-ticker-item is-${entry.kind}`}>
              {entry.text}
            </span>
          ))}
        </div>
      </details>
    </div>
  );
}
