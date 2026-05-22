import { ROUTES, ROUTE_ORDER } from "../sim/content";
import type { GameState, Resources, RouteDef } from "../sim/types";
import {
  canStartRoute,
  formatRewardLine,
  isRouteUnlocked,
  routeDurationMs,
  setPreferredRoute,
  startRoute,
  toggleAutoRefinery,
  toggleAutoRoutes
} from "../sim/engine";
import { fmt, fmtDuration } from "../format";
import type { GameAction } from "../useGame";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

export function RoutePanel({ state, dispatch }: Props) {
  const activeRoute = state.activeRoute ? ROUTES[state.activeRoute.routeId] : null;

  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>Routes <span className="wta-pill">{state.lifetime.routes} returned</span></h2>
        <p>
          Routes are timed expeditions through The Works. They add Height and
          Insight, unlock projects, and turn Charge into a real Major Expedition.
        </p>
        {activeRoute ? (
          <ActiveRoute state={state} route={activeRoute} />
        ) : (
          <p className="wta-empty">No crew is out. Pick the strongest affordable route.</p>
        )}
        {state.lastRouteReturn ? <LastRouteReturn state={state} /> : null}
        <div className="wta-card-grid">
          {ROUTE_ORDER.map((id) => (
            <RouteCard
              key={id}
              route={ROUTES[id]}
              state={state}
              onStart={() => dispatch((s) => startRoute(s, id))}
            />
          ))}
        </div>
      </section>

      <section className="wta-panel-section">
        <h2>Route Proof</h2>
        <p>
          Route returns bring Height and Insight. Workshop projects spend those
          materials to wire automation and cycle consequences back into The Works.
        </p>
      </section>

      <section className="wta-panel-section">
        <h2>Scripts</h2>
        <div className="wta-row" style={{ flexWrap: "wrap", gap: 8 }}>
          <button
            className={`wta-toggle ${state.automation.autoRefinery ? "is-on" : ""}`}
            disabled={state.ascension.count < 1 && !state.projects.pumphouse_clock}
            onClick={() => dispatch((s) => toggleAutoRefinery(s))}
          >
            Auto-Refinery {state.automation.autoRefinery ? "ON" : "OFF"}
          </button>
          <button
            className={`wta-toggle ${state.automation.autoRoutes ? "is-on" : ""}`}
            disabled={!state.projects.coil_ledger}
            onClick={() => dispatch((s) => toggleAutoRoutes(s))}
          >
            Auto-Routes {state.automation.autoRoutes ? "ON" : "OFF"}
          </button>
          <label className="wta-select">
            Preferred route
            <select
              value={state.automation.preferredRouteId}
              onChange={(event) =>
                dispatch((s) => setPreferredRoute(s, event.target.value))
              }
            >
              {ROUTE_ORDER.map((id) => (
                <option key={id} value={id}>{ROUTES[id].label}</option>
              ))}
            </select>
          </label>
        </div>
      </section>
    </div>
  );
}

function LastRouteReturn({ state }: { state: GameState }) {
  const summary = state.lastRouteReturn;
  if (!summary) return null;
  return (
    <div className="wta-card is-route-return">
      <div className="wta-card-row">
        <span className="wta-card-title">Last return: {summary.routeLabel}</span>
        <span className="wta-card-meta">{summary.completedCount} return{summary.completedCount === 1 ? "" : "s"}</span>
      </div>
      <div className="wta-card-desc">
        Crew returned with {formatRewardLine(summary.reward)}.
        {summary.firstClear ? " First clear bonus logged." : ""}
      </div>
      {(summary.foundEquipmentLabel || summary.foundRigLabel) && (
        <div className="wta-stack">
          {summary.foundEquipmentLabel && (
            <span className="wta-card-meta">New gear: {summary.foundEquipmentLabel}</span>
          )}
          {summary.foundRigLabel && (
            <span className="wta-card-meta">New rig: {summary.foundRigLabel}</span>
          )}
        </div>
      )}
    </div>
  );
}

function ActiveRoute({ state, route }: { state: GameState; route: RouteDef }) {
  const progress =
    state.activeRoute === null
      ? 0
      : 1 - state.activeRoute.msRemaining / Math.max(1, state.activeRoute.durationMs);

  return (
    <div className="wta-card is-route-active">
      <div className="wta-card-row">
        <span className="wta-card-title">{route.label}</span>
        <span className="wta-card-meta">
          {fmtDuration(state.activeRoute?.msRemaining ?? 0)} remaining
        </span>
      </div>
      <div className="wta-progress is-route">
        <div style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }} />
      </div>
      <div className="wta-card-meta">Expected haul: {formatRewardLine(route.reward)}</div>
    </div>
  );
}

function RouteCard({
  route,
  state,
  onStart
}: {
  route: RouteDef;
  state: GameState;
  onStart: () => void;
}) {
  const unlocked = isRouteUnlocked(state, route);
  const canStart = canStartRoute(state, route.id);
  const returns = state.completedRoutes[route.id] ?? 0;

  return (
    <div className={`wta-card ${unlocked ? "is-unlocked" : "is-locked"}`}>
      <div className="wta-card-row">
        <span className="wta-card-title">{route.label}</span>
        <span className="wta-card-meta">{returns} returns</span>
      </div>
      <div className="wta-card-desc">{route.description}</div>
      <div className="wta-card-meta">Cost: {formatResources(route.cost)}</div>
      <div className="wta-card-meta">
        Reward: {formatRewardLine(route.reward)}
      </div>
      <div className="wta-card-row">
        <span className="wta-card-meta">{fmtDuration(routeDurationMs(state, route))}</span>
        <button className="wta-card-button" disabled={!canStart} onClick={onStart}>
          {unlocked ? "Dispatch" : `Locked: ${route.unlockResource} ${route.unlockAmount}`}
        </button>
      </div>
    </div>
  );
}

function formatResources(cost: Partial<Resources>): string {
  const parts = Object.entries(cost)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([resource, amount]) => `${fmt(amount ?? 0, 0)} ${resource}`);
  return parts.length ? parts.join(" / ") : "none";
}
