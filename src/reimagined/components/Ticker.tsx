import type { GameState } from "../sim/types";
import { formatTickerLine } from "../display";
import { tickerEventTag, tickerEventTagLabel } from "../sim/sessionSignals";

interface Props {
  state: GameState;
  unreadCount: number;
  onMarkRead: () => void;
}

export function Ticker({ state, unreadCount, onMarkRead }: Props) {
  const recent = state.log.slice(-6).reverse();
  const latest = recent[0] ?? null;
  const latestTag = tickerEventTag(latest);
  return (
    <div className="wta-ticker" role="status" aria-live="polite">
      <details
        onToggle={(event) => {
          if (event.currentTarget.open) onMarkRead();
        }}
      >
        <summary>
          <span className="wta-ticker-label">Latest event</span>
          <span className="wta-ticker-unread">
            {unreadCount > 0 ? `${unreadCount} unread` : "read"}
          </span>
          <span className={`wta-ticker-item is-${latestTag}`}>
            <span className="wta-ticker-kind">[{tickerEventTagLabel(latest)}]</span>
            {formatTickerLine(latest)}
          </span>
        </summary>
        <div className="wta-ticker-log">
          {recent.map((entry) => {
            const tag = tickerEventTag(entry);
            return (
              <span key={entry.id} className={`wta-ticker-item is-${tag}`}>
                <span className="wta-ticker-kind">[{tickerEventTagLabel(entry)}]</span>
                {formatTickerLine(entry)}
              </span>
            );
          })}
        </div>
      </details>
    </div>
  );
}
