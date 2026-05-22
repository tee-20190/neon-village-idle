import type { GameState } from "../sim/types";
import type { RouteReturnSummary } from "../sim/types";
import { fmt, fmtRate } from "../format";
import { formatRewardLine } from "../sim/engine";

interface Props {
  state: GameState;
  onHardReset: () => void;
  onToggleSettings: () => void;
  routeReturnNoticeOpen?: boolean;
  routeReturnSummary?: RouteReturnSummary | null;
  onDismissRouteReturn?: () => void;
  onOpenRoutes?: () => void;
}

export function ResourceBar({
  state,
  onHardReset,
  onToggleSettings,
  routeReturnNoticeOpen = false,
  routeReturnSummary = null,
  onDismissRouteReturn,
  onOpenRoutes
}: Props) {
  const unlockPower = state.lifetime.power > 0 || state.r.power > 0 || state.r.scrap >= 20;
  const unlockLight = state.r.light > 0 || state.r.power >= 20;
  const unlockCharge = state.r.charge > 0 || state.r.light >= 30;
  const unlockRoutes = state.r.height > 0 || state.r.insight > 0 || state.lifetime.routes > 0;
  const unlockCogs = state.r.cogs > 0 || state.ascension.count > 0;
  const unlockTurns = state.ascension.turns > 0;
  const confirmHardReset = () => {
    if (window.confirm("Wipe save and reset all progress?")) {
      onHardReset();
    }
  };

  return (
    <div className="wta-topbar">
      <div className="wta-title">What Turns Above</div>
      <div className="wta-subtitle">Cycle {state.cycle} - The Works</div>
      <div className="wta-resources">
        <Resource
          cls="is-scrap"
          label="Scrap"
          val={fmt(state.r.scrap)}
          delta={fmtRate(state.rates.scrap)}
        />
        {unlockPower && (
          <Resource
            cls="is-power"
            label="Power"
            val={fmt(state.r.power)}
            delta={fmtRate(state.rates.power)}
          />
        )}
        {unlockLight && (
          <Resource
            cls="is-light"
            label="Light"
            val={fmt(state.r.light)}
            delta={fmtRate(state.rates.light)}
          />
        )}
        {unlockCharge && (
          <Resource
            cls="is-charge"
            label="Charge"
            val={fmt(state.r.charge)}
            delta={fmtRate(state.rates.charge)}
          />
        )}
        {unlockRoutes && (
          <div className="wta-route-return-anchor">
            <Resource cls="is-height" label="Height" val={fmt(state.r.height, 0)} delta="" />
            {routeReturnNoticeOpen && routeReturnSummary && (
              <RouteReturnNotice
                summary={routeReturnSummary}
                onDismiss={onDismissRouteReturn}
                onOpenRoutes={onOpenRoutes}
              />
            )}
          </div>
        )}
        {unlockRoutes && (
          <Resource cls="is-insight" label="Insight" val={fmt(state.r.insight, 0)} delta="" />
        )}
        {unlockCogs && (
          <Resource cls="is-cogs" label="Cogs" val={fmt(state.r.cogs, 0)} delta="" />
        )}
        {unlockTurns && (
          <Resource
            cls="is-turns"
            label="Turns"
            val={String(state.ascension.turns)}
            delta=""
          />
        )}
      </div>
      <div className="wta-options">
        <button title="Open settings" onClick={onToggleSettings}>
          Menu
        </button>
        <button title="Wipe save and start over" onClick={confirmHardReset}>
          Reset
        </button>
      </div>
    </div>
  );
}

function RouteReturnNotice({
  summary,
  onDismiss,
  onOpenRoutes
}: {
  summary: RouteReturnSummary;
  onDismiss?: () => void;
  onOpenRoutes?: () => void;
}) {
  return (
    <div className="wta-route-return-notice" aria-live="polite">
      <div className="wta-route-return-notice-head">
        <strong>Route returned</strong>
        <button
          type="button"
          className="wta-route-return-notice-close"
          aria-label="Dismiss route return notification"
          onClick={onDismiss}
        >
          x
        </button>
      </div>
      <span>{summary.routeLabel}</span>
      <small>{formatRewardLine(summary.reward)}</small>
      <button type="button" className="wta-route-return-notice-action" onClick={onOpenRoutes}>
        Routes
      </button>
    </div>
  );
}

function Resource({
  cls,
  label,
  val,
  delta
}: {
  cls: string;
  label: string;
  val: string;
  delta: string;
}) {
  return (
    <div className={`wta-resource ${cls}`}>
      <span className="wta-resource-label">{label}</span>
      <span className="wta-resource-val">{val}</span>
      {delta ? <span className="wta-resource-delta">{delta}</span> : null}
    </div>
  );
}
