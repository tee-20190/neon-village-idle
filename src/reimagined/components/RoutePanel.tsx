import { useState, type CSSProperties } from "react";
import { ROUTE_DIRECTIVES, ROUTE_DIRECTIVE_ORDER, ROUTES, ROUTE_ORDER } from "../sim/content";
import type {
  GameState,
  RouteDef,
  RouteDirectiveId,
  RouteConditionId,
  RouteLoopMode,
  RouteLoopStopCondition
} from "../sim/types";
import {
  canStartRoute,
  clearRouteReturn,
  applyRouteLoadoutMemory,
  formatRewardLine,
  getRouteLoopDecision,
  isRouteCardPruned,
  isRouteUnlocked,
  routeDurationMs,
  routeRewardPreview,
  saveRouteLoadoutMemory,
  setRouteDirective,
  setRouteLoopMode,
  setRouteLoopStopCondition,
  setPanel,
  setPreferredRoute,
  startRoute,
  toggleAutoRefinery,
  toggleAutoRoutes
} from "../sim/engine";
import { fmt, fmtDuration } from "../format";
import type { GameAction } from "../useGame";
import { formatMissingLine, formatResources, getMissingCosts } from "./resourceText";
import {
  getRouteForecast,
  getRouteTopology,
  getRouteReturnAutopsy,
  type RouteForecast,
  type RouteTopology
} from "../sim/diagnostics";
import {
  ROUTE_FAMILY_ORDER,
  deriveRouteFamilyMemoryLine,
  deriveRouteReturnAutopsyRows,
  projectLabel,
  resourceLabel,
  routeFamilyToken
} from "../display";
import { WORKS_POSTURES } from "../sim/worksPosture";
import { formatRouteFeedEffect, formatRouteFeedPotential } from "../sim/routeFeeds";
import { effectiveRouteCost, routeCostReducerBreakdown } from "../sim/infrastructure";
import {
  acknowledgeRouteAnomaly,
  activeRouteAnomaly,
  attentionPressureAuditRows,
  manualOverclockPreview,
  manualOverclockRoute,
  routeDurationChamberSummary
} from "../sim/activeTexture";
import { deriveAutomationComposerRows } from "../sim/automationComposer";
import {
  activateRouteCondition,
  clearActiveRouteCondition,
  routeConditionRows
} from "../sim/routeConditions";
import {
  deriveRouteLaunchNetFlowPreview,
  type RouteLaunchNetFlowPreview
} from "../sim/playerPanelPhase2";

interface Props {
  state: GameState;
  dispatch: (action: GameAction) => void;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
}

export function RoutePanel({
  state,
  dispatch,
  objectiveTargetId,
  highlightTargetId
}: Props) {
  const activeRoute = state.activeRoute ? ROUTES[state.activeRoute.routeId] : null;
  const routeIds = ROUTE_ORDER.filter(
    (id) => !isRouteCardPruned(state, id, objectiveTargetId ?? null)
  );
  const routeGroups = groupRouteIdsByFamily(routeIds);
  const filedRouteIds = ROUTE_ORDER.filter((id) =>
    isRouteCardPruned(state, id, objectiveTargetId ?? null)
  );
  const automationRows = deriveAutomationComposerRows(state);
  const conditionRows = routeConditionRows(state);
  const routeLoop = getRouteLoopDecision(state);
  const [pendingRouteId, setPendingRouteId] = useState<string | null>(null);
  const pendingRoutePreview = pendingRouteId
    ? deriveRouteLaunchNetFlowPreview(state, pendingRouteId)
    : null;
  const confirmRouteLaunch = () => {
    if (!pendingRouteId || !canStartRoute(state, pendingRouteId)) {
      setPendingRouteId(null);
      return;
    }
    dispatch((s) => startRoute(s, pendingRouteId));
    setPendingRouteId(null);
  };

  return (
    <div className="wta-panel-body">
      <section className="wta-panel-section">
        <h2>Routes <span className="wta-pill">{state.lifetime.routes} returned</span></h2>
        <p>
          Routes are timed expeditions through The Works. They add Height and
          Insight, unlock projects, and turn Charge into a real Major Expedition.
        </p>
        {activeRoute ? (
          <ActiveRoute
            state={state}
            route={activeRoute}
            dispatch={dispatch}
            objectiveTargetId={objectiveTargetId}
            highlightTargetId={highlightTargetId}
          />
        ) : (
          <p className="wta-empty">No crew is out. Pick the strongest affordable route.</p>
        )}
        <RouteTopologyStrip topology={getRouteTopology(state)} />
        <RouteTexturePanel state={state} dispatch={dispatch} />
        {state.lastRouteReturn ? (
          <LastRouteReturn
            state={state}
            dispatch={dispatch}
            objectiveTargetId={objectiveTargetId}
            highlightTargetId={highlightTargetId}
          />
        ) : null}
        <div className="wta-route-family-groups" data-region="active-route-choices">
          {routeGroups.map(({ family, ids }) => (
            <RouteFamilyGroup
              key={family}
              family={family}
              routeIds={ids}
              state={state}
              objectiveTargetId={objectiveTargetId}
              highlightTargetId={highlightTargetId}
              onStartRoute={(id) => setPendingRouteId(id)}
              onSetDirective={(id, directiveId) =>
                dispatch((s) => setRouteDirective(s, id, directiveId))
              }
              onSaveKit={(id) => dispatch((s) => saveRouteLoadoutMemory(s, id))}
              onApplyKit={(id) => dispatch((s) => applyRouteLoadoutMemory(s, id))}
            />
          ))}
        </div>
        {filedRouteIds.length > 0 ? (
          <details className="wta-solved-surface" data-region="filed-routes">
            <summary>Filed routes ({filedRouteIds.length})</summary>
            <div className="wta-solved-list">
              {filedRouteIds.map((id) => (
                <FiledRouteRow
                  key={id}
                  route={ROUTES[id]}
                  state={state}
                  onStart={() => setPendingRouteId(id)}
                />
              ))}
            </div>
          </details>
        ) : null}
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
            title="Forces enabled refinery lines to 100% allocation."
            onClick={() => dispatch((s) => toggleAutoRefinery(s))}
          >
            Refinery Max Rate {state.automation.autoRefinery ? "ON" : "OFF"}
          </button>
          <button
            className={`wta-toggle ${state.automation.autoRoutes ? "is-on" : ""}`}
            disabled={!state.projects.coil_ledger}
            onClick={() => dispatch((s) => toggleAutoRoutes(s))}
          >
            Route Loop {state.automation.autoRoutes ? "ON" : "OFF"}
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
          <label className="wta-select">
            Route Loop mode
            <select
              value={state.automation.routeLoopMode}
              onChange={(event) =>
                dispatch((s) =>
                  setRouteLoopMode(s, event.target.value as RouteLoopMode)
                )
              }
            >
              <option value="bestAffordable">Best affordable</option>
              <option value="preferredThenFallback">Preferred then fallback</option>
            </select>
          </label>
          <label className="wta-select">
            Stop condition
            <select
              value={state.automation.routeLoopStopCondition}
              onChange={(event) =>
                dispatch((s) =>
                  setRouteLoopStopCondition(
                    s,
                    event.target.value as RouteLoopStopCondition
                  )
                )
              }
            >
              <option value="majorExpeditionReady">Major Expedition ready</option>
              <option value="nextBreakpoint">Next route-memory breakpoint</option>
              <option value="never">No stop</option>
            </select>
          </label>
        </div>
        <p className="wta-card-meta">
          {routeLoop.modeLabel}. {routeLoop.fallbackLine} Next stop:{" "}
          {routeLoop.stopReason ?? routeLoop.stopConditionLabel}. Max Rate keeps
          launch reserves before draining refinery inputs.
        </p>
        <details className="wta-solved-surface" data-region="conditions-seals-panel">
          <summary>
            <span>Conditions / Seals</span>
            <span className="wta-card-meta">
              {conditionRows.filter((row) => row.status === "sealed").length}/{conditionRows.length} sealed
            </span>
          </summary>
          <div className="wta-contract-list">
            {conditionRows.map((row) => (
              <div key={row.id} className="wta-contract-row">
                <strong>{row.label}</strong>
                <span>{row.ruleText}</span>
                <small>Unlock: {row.unlockText}</small>
                <small>Seal: {row.sealText}</small>
                <div className="wta-card-row">
                  <span className="wta-card-meta">Status: {row.status}</span>
                  {row.status === "active" ? (
                    <button
                      type="button"
                      className="wta-card-button"
                      onClick={() => dispatch((s) => clearActiveRouteCondition(s))}
                    >
                      Clear
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="wta-card-button"
                      disabled={row.status !== "ready"}
                      onClick={() =>
                        dispatch((s) => activateRouteCondition(s, row.id as RouteConditionId))
                      }
                    >
                      {row.status === "sealed" ? "Sealed" : "Activate"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </details>
        <details className="wta-solved-surface" data-region="automation-audit-panel">
          <summary>
            <span>Automation audit</span>
            <span className="wta-card-meta">Automation composer</span>
          </summary>
          <div className="wta-contract-list">
            {automationRows.map((row) => (
              <span key={row.id}>
                <strong>{row.label}</strong>
                {row.detail}
                <small>Status: {row.status}; source: {row.source}</small>
                <small>Unlock: {row.whyUnlocked}</small>
                <small>Last fired: {row.lastFired}</small>
                <small>Stop: {row.nextStopCondition}</small>
              </span>
            ))}
          </div>
          </details>
        </section>
        {pendingRoutePreview ? (
          <RouteLaunchConfirm
            preview={pendingRoutePreview}
            onCancel={() => setPendingRouteId(null)}
            onConfirm={confirmRouteLaunch}
          />
        ) : null}
    </div>
  );
}

function RouteFamilyGroup({
  family,
  routeIds,
  state,
  objectiveTargetId,
  highlightTargetId,
  onStartRoute,
  onSetDirective,
  onSaveKit,
  onApplyKit
}: {
  family: RouteDef["family"];
  routeIds: string[];
  state: GameState;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
  onStartRoute: (id: string) => void;
  onSetDirective: (id: string, directiveId: RouteDirectiveId) => void;
  onSaveKit: (id: string) => void;
  onApplyKit: (id: string) => void;
}) {
  const token = routeFamilyToken(family);
  const returns = routeIds.reduce(
    (total, id) => total + (state.completedRoutes[id] ?? 0),
    0
  );
  const style = familyVars(family);

  return (
    <section className="wta-route-family-group" data-family={family} style={style}>
      <header className="wta-route-family-head">
        <span className="wta-route-family-stripe" aria-hidden="true" />
        <div>
          <h3>
            {token.label.toUpperCase()} - proven {returns}x
          </h3>
          <p>{token.feedLine}</p>
          <small>{deriveRouteFamilyMemoryLine(state, family)}</small>
        </div>
      </header>
      <div className="wta-route-family-rail">
        {routeIds.map((id) => (
          <RouteCard
            key={id}
            route={ROUTES[id]}
            state={state}
            objectiveTargetId={objectiveTargetId}
            highlightTargetId={highlightTargetId}
            onStart={() => onStartRoute(id)}
            onSetDirective={(directiveId) => onSetDirective(id, directiveId)}
            onSaveKit={() => onSaveKit(id)}
            onApplyKit={() => onApplyKit(id)}
          />
        ))}
      </div>
    </section>
  );
}

function LastRouteReturn({
  state,
  dispatch,
  objectiveTargetId,
  highlightTargetId
}: {
  state: GameState;
  dispatch: (action: GameAction) => void;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
}) {
  const summary = state.lastRouteReturn;
  if (!summary) return null;
  const rows = deriveRouteReturnAutopsyRows(state);
  const targetId = "route-return";
  return (
    <div
      className={objectiveClass(
        targetId,
        objectiveTargetId,
        highlightTargetId,
        "wta-card is-route-return is-reward-card"
      )}
      data-objective-target={targetId}
      tabIndex={objectiveTargetId === targetId ? -1 : undefined}
    >
      <div className="wta-card-row">
        <span className="wta-card-title">Route returned: {summary.routeLabel}</span>
        <span className="wta-card-badge is-reward">
          {summary.firstClear ? "First clear" : `${summary.completedCount} returns`}
        </span>
      </div>
      <div className="wta-card-meta">Return autopsy</div>
      {rows ? (
        <div className="wta-return-autopsy-rows" aria-label="Route return autopsy">
          {rows.map((row) => (
            <div key={row.title} className="wta-return-autopsy-row">
              <strong>{row.title}</strong>
              <ul>
                {row.lines.map((line) => (
                  <li key={line}>
                    <AutopsyLine line={line} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
      <div className="wta-card-row">
        <span className="wta-card-desc">Payload landed at The Works. Review it before repeating the route.</span>
        <div className="wta-row">
          {summary.foundEquipmentLabel && (
            <button
              type="button"
              className="wta-card-button is-primary-action"
              onClick={() => dispatch((s) => setPanel(s, "loadout"))}
            >
              Review Gear
            </button>
          )}
          {summary.foundRigLabel && (
            <button
              type="button"
              className="wta-card-button"
              onClick={() => dispatch((s) => setPanel(s, "workshop"))}
            >
              Inspect Rigs
            </button>
          )}
          <button
            type="button"
            className="wta-card-button"
            onClick={() => dispatch((s) => clearRouteReturn(s))}
          >
            Keep Clear
          </button>
        </div>
      </div>
    </div>
  );
}

function AutopsyLine({ line }: { line: string }) {
  const routeBaselinePrefix = "Route baseline: ";
  if (!line.startsWith(routeBaselinePrefix)) return <>{line}</>;
  const detail = line.slice(routeBaselinePrefix.length);
  return (
    <>
      <strong className="wta-autopsy-label">Route baseline</strong>: {detail}
    </>
  );
}

function RouteTopologyStrip({ topology }: { topology: RouteTopology }) {
  return (
    <div className="wta-route-topology" aria-label="Compact Works route topology">
      <div className="wta-card-row">
        <strong>The Works topology</strong>
        <span className="wta-card-meta">districts, stations, bottlenecks, and capped feed chains</span>
      </div>
      <div className="wta-route-topology-nodes">
        {topology.nodes.map((node) => (
          <span key={node.routeId} className="wta-route-topology-node" data-status={node.state}>
            <strong>{node.district}</strong>
            {node.routeLabel}
            <small>Tier {node.tier}; stage {node.visualStateHook}</small>
            <small>Status: {node.status}</small>
            <small>Bottleneck: {node.bottleneck}</small>
            <small>Station: {node.stationContext}</small>
            <small>Next: {node.nextUnlock}</small>
            {node.firstClearProjectHook ? (
              <small>First-clear hook: {projectLabel(node.firstClearProjectHook)}</small>
            ) : null}
          </span>
        ))}
      </div>
      <div className="wta-route-station-cue" data-status={topology.stationCue.status}>
        <strong>Station context: {topology.stationCue.station}</strong>
        <span>{topology.stationCue.detail}</span>
        <small>{topology.stationCue.source}</small>
      </div>
      <div className="wta-route-station-rail" aria-label="Station topology rail">
        {topology.stations.map((station) => (
          <span
            key={station.projectId}
            className="wta-route-station-node"
            data-status={station.status}
          >
            <strong>{station.station}</strong>
            <small>{station.sourceDistrict}</small>
            <small>{station.relationship}</small>
            <small>{station.unlockText}</small>
            <small>{station.costText}</small>
          </span>
        ))}
      </div>
      {topology.links.map((link) => (
        <div key={link.id} className="wta-route-feed-line">
          <strong>{link.sourceDistrict}{" -> "}{link.targetDistrict}</strong>
          <span>{link.topologyText}</span>
          <span>{link.effectText}</span>
          <span>State: {link.status}; bottleneck: {link.bottleneck}.</span>
        </div>
      ))}
    </div>
  );
}

function ActiveRoute({
  state,
  route,
  dispatch,
  objectiveTargetId,
  highlightTargetId
}: {
  state: GameState;
  route: RouteDef;
  dispatch: (action: GameAction) => void;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
}) {
  const progress =
    state.activeRoute === null
      ? 0
      : 1 - state.activeRoute.msRemaining / Math.max(1, state.activeRoute.durationMs);
  const overclock = manualOverclockPreview(state);

  const targetId = `route-active-${route.id}`;
  return (
    <div
      className={objectiveClass(
        targetId,
        objectiveTargetId,
        highlightTargetId,
        "wta-card is-route-active"
      )}
      data-objective-target={targetId}
      tabIndex={objectiveTargetId === targetId ? -1 : undefined}
    >
      <div className="wta-card-row">
        <span className="wta-card-title">{route.label}</span>
        <span className="wta-card-meta">
          {fmtDuration(state.activeRoute?.msRemaining ?? 0)} remaining
        </span>
      </div>
      <div className="wta-progress is-route">
        <div style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }} />
      </div>
      <div className="wta-card-meta">
        Expected haul: {formatRewardLine(routeRewardPreview(state, route.id))}
      </div>
      {state.activeRoute?.directiveId ? (
        <div className="wta-card-meta">
          Directive: {ROUTE_DIRECTIVES[state.activeRoute.directiveId].label} -{" "}
          {ROUTE_DIRECTIVES[state.activeRoute.directiveId].effectText}
        </div>
      ) : null}
      {state.activeRoute?.worksPostureId && state.activeRoute.worksPostureId !== "balanced" ? (
        <div className="wta-card-meta">
          Works posture locked at launch: {WORKS_POSTURES[state.activeRoute.worksPostureId].label}
        </div>
      ) : null}
      {state.activeRoute?.loadoutIntent ? (
        <div className="wta-card-meta">
          Route kit: {state.activeRoute.loadoutIntent.detail}
        </div>
      ) : null}
      {state.activeRoute?.calibration && (
        <div className="wta-card-meta">
          Workbench: {state.activeRoute.calibration.slotsUsed}/
          {state.activeRoute.calibration.slotCapacity} calibration slot
          {state.activeRoute.calibration.speedBoost > 0
            ? `, +${Math.round(state.activeRoute.calibration.speedBoost * 100)}% speed`
            : ""}
          {state.activeRoute.calibration.qualityBoost > 0
            ? `, +${Math.round(state.activeRoute.calibration.qualityBoost * 100)}% quality`
            : ""}
          {state.activeRoute.calibration.choiceBoost > 0
            ? `, +${Math.round(state.activeRoute.calibration.choiceBoost * 100)}% choice`
            : ""}
          {state.activeRoute.calibration.stabilityBoost > 0
            ? `, +${Math.round(state.activeRoute.calibration.stabilityBoost * 100)}% stability`
            : ""}
        </div>
      )}
      <div className="wta-card-row">
        <span className="wta-card-meta">{overclock.reason}</span>
        <button
          type="button"
          className="wta-card-button"
          disabled={!overclock.available}
          onClick={() => dispatch((s) => manualOverclockRoute(s))}
        >
          Manual overclock: {overclock.label}
        </button>
      </div>
    </div>
  );
}

function RouteTexturePanel({
  state,
  dispatch
}: {
  state: GameState;
  dispatch: (action: GameAction) => void;
}) {
  const anomaly = activeRouteAnomaly(state);
  const chamber = routeDurationChamberSummary(state);
  const auditRows = attentionPressureAuditRows(state);
  return (
    <div className="wta-route-feed-line" data-region="route-active-texture">
      <strong>Route Duration Chamber</strong>
      <span>{chamber.detail}</span>
      <span>
        Shared grammar: route duration, Sump family only, level {chamber.level}/{chamber.cap}.
      </span>
      {anomaly ? (
        <div className="wta-route-directive-return" data-region="route-anomaly">
          <strong>{anomaly.label}</strong>
          <span>{anomaly.detail}</span>
          <span>{anomaly.floor}</span>
          <span>{anomaly.ceiling}</span>
          <button
            type="button"
            className="wta-card-button"
            onClick={() => dispatch((s) => acknowledgeRouteAnomaly(s))}
          >
            File anomaly context
          </button>
        </div>
      ) : null}
      <details>
        <summary>Attention pressure audit</summary>
        <div className="wta-stack">
          {auditRows.map((row) => (
            <span key={row}>{row}</span>
          ))}
        </div>
      </details>
    </div>
  );
}

function RouteCard({
  route,
  state,
  objectiveTargetId,
  highlightTargetId,
  onStart,
  onSetDirective,
  onSaveKit,
  onApplyKit
}: {
  route: RouteDef;
  state: GameState;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
  onStart: () => void;
  onSetDirective: (directiveId: RouteDirectiveId) => void;
  onSaveKit: () => void;
  onApplyKit: () => void;
}) {
  const unlocked = isRouteUnlocked(state, route);
  const canStart = canStartRoute(state, route.id);
  const returns = state.completedRoutes[route.id] ?? 0;
  const effectiveCost = effectiveRouteCost(state, route.cost, route);
  const missing = getMissingCosts(state.r, effectiveCost);
  const buttonLabel = routeButtonLabel(route, unlocked, missing);
  const forecast = getRouteForecast(state, route.id);
  const reducer = routeCostReducerBreakdown(state);
  const targetId = `route-${route.id}`;
  const kitTargetId = `route-kit-${route.id}`;
  const hasSavedKit = Boolean(state.routeLoadoutMemory[route.id]);
  const kitLearned = returns > 0 || hasSavedKit;
  const cardClass = !unlocked
    ? "is-locked"
    : canStart
      ? "is-buildable"
      : "is-unaffordable";
  const token = routeFamilyToken(route.family);
  const statusLine = !unlocked
    ? `Locked - ${route.nextUnlockHint}`
    : canStart
      ? "Ready at the station rail"
      : missing.length > 0
        ? `Waiting on ${missing.map((line) => `${fmt(line.missing, 0)} ${formatRouteResource(line.resource)}`).join(" / ")}`
        : "Waiting on active route";
  const threshold = forecast.nextThreshold;
  const memoryLine = `${token.shortLabel} memory: ${returns} return${
    returns === 1 ? "" : "s"
  }; ${threshold.label} ${Math.round(threshold.forecastProgress * 100)}% after run.`;

  const triggerStart = () => {
    if (canStart) onStart();
  };

  return (
    <div
      className={objectiveClass(
        targetId,
        objectiveTargetId,
        highlightTargetId,
        `wta-card ${cardClass}`
      )}
      data-route-family={route.family}
      style={familyVars(route.family)}
      data-objective-target={targetId}
      role={canStart ? "button" : undefined}
      tabIndex={canStart || objectiveTargetId === targetId ? 0 : undefined}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("button")) return;
        triggerStart();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          triggerStart();
        }
      }}
    >
      <div className="wta-card-row">
        <span className="wta-card-title">{route.label}</span>
        <span className="wta-card-meta">{returns} returns</span>
      </div>
      <div className="wta-card-desc">{route.description}</div>
      <div className="wta-route-card-ledger" aria-label={`${route.label} route ledger`}>
        <span>
          <strong>Duration</strong>
          {fmtDuration(routeDurationMs(state, route))}
        </span>
        <span>
          <strong>Purpose</strong>
          {formatRewardLine(route.reward)}
        </span>
        <span>
          <strong>Status</strong>
          {statusLine}
        </span>
        <span>
          <strong>Memory</strong>
          {memoryLine}
        </span>
      </div>
      <div className="wta-card-meta">
        Cost: {formatRouteCost(state, route, effectiveCost)}
      </div>
      {reducer.current > 0 ? (
        <div className="wta-card-meta">
          Infrastructure reducer: -{Math.round(reducer.current * 100)}% launch cost, capped at{" "}
          {Math.round(reducer.cap * 100)}%.
        </div>
      ) : null}
      <RouteForecastBlock forecast={forecast} />
      <RouteDirectivePicker
        route={route}
        forecast={forecast}
        selectedId={state.routeDirectives[route.id] ?? "survey"}
        onSelect={onSetDirective}
      />
      {unlocked && kitLearned ? (
        <div className="wta-route-kit-actions">
          <button
            type="button"
            className="wta-card-button"
            disabled={Boolean(state.activeRoute)}
            onClick={onSaveKit}
          >
            Save current kit for {route.label}
          </button>
          <button
            type="button"
            className={`wta-card-button ${objectiveTargetId === kitTargetId ? "is-primary-action" : ""}`}
            data-objective-target={kitTargetId}
            disabled={!hasSavedKit || Boolean(state.activeRoute)}
            onClick={onApplyKit}
          >
            Apply saved kit for {route.label}
          </button>
        </div>
      ) : null}
      {!unlocked && route.unlockResource ? (
        <div className="wta-missing-costs">
          {formatMissingLine({
            resource: route.unlockResource,
            need: route.unlockAmount,
            have: state.r[route.unlockResource],
            missing: Math.max(0, route.unlockAmount - state.r[route.unlockResource])
          })}
        </div>
      ) : null}
      {unlocked && missing.length > 0 ? (
        <div className="wta-missing-costs">
          {missing.map((line) => (
            <span key={line.resource}>{formatMissingLine(line)}</span>
          ))}
        </div>
      ) : null}
      <div className="wta-card-row">
        <span className="wta-card-meta">{fmtDuration(routeDurationMs(state, route))}</span>
        <button
          className={`wta-card-button ${objectiveTargetId === targetId ? "is-primary-action" : ""}`}
          disabled={!canStart}
          onClick={onStart}
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}

function FiledRouteRow({
  route,
  state,
  onStart
}: {
  route: RouteDef;
  state: GameState;
  onStart: () => void;
}) {
  const canStart = canStartRoute(state, route.id);
  const returns = state.completedRoutes[route.id] ?? 0;
  const forecast = getRouteForecast(state, route.id);
  return (
    <div className="wta-solved-row">
      <div>
        <strong>{route.label}</strong>
        <span>{returns} returns filed; {forecast.district.leverage}</span>
      </div>
      <button
        type="button"
        className="wta-card-button"
        disabled={!canStart}
        onClick={onStart}
      >
        Dispatch
      </button>
    </div>
  );
}

function RouteForecastBlock({ forecast }: { forecast: RouteForecast }) {
  const threshold = forecast.nextThreshold;
  const progressPct = Math.round(threshold.progress * 100);
  const forecastPct = Math.round(threshold.forecastProgress * 100);
  return (
    <div className="wta-route-forecast">
      <div className="wta-route-district">
        <span>
          <strong>District</strong>
          {forecast.district.district}
        </span>
        <span>
          <strong>Export</strong>
          {forecast.district.primaryExport}
        </span>
        <span>
          <strong>Find</strong>
          {forecast.district.secondaryDiscovery}
        </span>
        <span>
          <strong>Leverage</strong>
          {forecast.district.leverage}
        </span>
      </div>
      <div className="wta-card-meta">Forecast: {forecast.expectedRewardLine}</div>
      <div className="wta-card-meta">Bottleneck: {forecast.bottleneck}</div>
      {forecast.loadout.status !== "unsaved" ? (
        <RouteKitForecast forecast={forecast} />
      ) : null}
      {forecast.feedChains.length > 0 ? (
        <div className="wta-route-feed-line">
          <strong>Feed chain</strong>
          {forecast.feedChains.map((feed) => (
            <span key={feed.id}>{formatRouteFeedEffect(feed)}</span>
          ))}
        </div>
      ) : null}
      {forecast.outgoingFeedChains.length > 0 ? (
        <div className="wta-route-feed-line">
          <strong>Route family leverage</strong>
          {forecast.outgoingFeedChains.map((feed) => (
            <span key={feed.id}>{formatRouteFeedPotential(feed)}</span>
          ))}
        </div>
      ) : null}
      {forecast.worksPosture ? (
        <div className="wta-route-feed-line">
          <strong>Works posture</strong>
          <span>{forecast.worksPosture.label}: {forecast.worksPosture.effectText}</span>
          <span>{forecast.worksPosture.sourceMetric}</span>
        </div>
      ) : null}
      <div className="wta-route-threshold">
        <div className="wta-card-row">
          <span className="wta-card-meta">{threshold.label}</span>
          <span className="wta-card-meta">
            {formatThresholdValue(threshold.current, threshold.resource)} -&gt;{" "}
            {formatThresholdValue(threshold.after, threshold.resource)} /{" "}
            {formatThresholdValue(threshold.target, threshold.resource)}
          </span>
        </div>
        <div className="wta-progress is-route-threshold" aria-label={`${threshold.label} ${forecastPct}% after return`}>
          <div style={{ width: `${forecastPct}%` }} />
          <span style={{ width: `${progressPct}%` }} />
        </div>
        <div className="wta-card-meta">{threshold.note}</div>
        {threshold.beforeText && threshold.afterText ? (
          <div className="wta-breakpoint-copy">
            <span>
              <strong>Now</strong>
              {threshold.beforeText}
            </span>
            <span>
              <strong>Breakpoint</strong>
              {threshold.afterText}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function RouteDirectivePicker({
  route,
  forecast,
  selectedId,
  onSelect
}: {
  route: RouteDef;
  forecast: RouteForecast;
  selectedId: RouteDirectiveId;
  onSelect: (directiveId: RouteDirectiveId) => void;
}) {
  return (
    <div className="wta-route-directive">
      <div className="wta-card-row">
        <span className="wta-card-meta">Route purpose</span>
        <span className="wta-card-badge is-online">{forecast.directive.label}</span>
      </div>
      <div className="wta-card-meta">{forecast.directive.purpose}</div>
      <div className="wta-card-meta">Expected payoff: {forecast.directive.effectText}</div>
      {forecast.directive.readinessText ? (
        <div className="wta-card-meta">Readiness: {forecast.directive.readinessText}</div>
      ) : null}
      <div className="wta-directive-options" role="group" aria-label={`Route purpose for ${route.label}`}>
        {ROUTE_DIRECTIVE_ORDER.map((id) => {
          const directive = ROUTE_DIRECTIVES[id];
          return (
            <button
              key={id}
              type="button"
              className={`wta-card-button ${selectedId === id ? "is-primary-action" : ""}`}
              onClick={() => onSelect(id)}
              title={directive.purpose}
            >
              {directive.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RouteKitForecast({ forecast }: { forecast: RouteForecast }) {
  const kit = forecast.loadout;
  const statusLabel =
    kit.status === "applied"
      ? "Applied"
      : kit.status === "saved"
        ? "Saved"
        : kit.status === "unavailable"
          ? "Missing"
          : "Current";
  return (
    <div className="wta-route-kit">
      <div className="wta-card-row">
        <span className="wta-card-meta">Route kit</span>
        <span className={`wta-card-badge ${kit.status === "applied" ? "is-ready" : ""}`}>
          {statusLabel}
        </span>
      </div>
      <div className="wta-card-meta">{kit.currentSummary}</div>
      {kit.savedSummary ? (
        <div className="wta-card-meta">Saved: {kit.savedSummary}</div>
      ) : null}
      {kit.savedRewardLine && kit.savedDurationMs ? (
        <div className="wta-card-meta">
          {kit.status === "applied" ? "Applied kit forecast" : "Saved kit forecast"}:{" "}
          {kit.savedRewardLine} in {fmtDuration(kit.savedDurationMs)}
        </div>
      ) : null}
      {kit.deltaText ? <div className="wta-card-meta">{kit.deltaText}</div> : null}
    </div>
  );
}

function RouteLaunchConfirm({
  preview,
  onCancel,
  onConfirm
}: {
  preview: RouteLaunchNetFlowPreview;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div
      className="wta-confirm-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wta-route-launch-confirm-title"
    >
      <div className="wta-confirm-card">
        <span className="wta-offline-kicker">Route launch</span>
        <h3 id="wta-route-launch-confirm-title">Dispatch {preview.routeLabel}?</h3>
        <p>
          Cost is paid now. The ledger below projects current rates and the route
          return over {fmtDuration(preview.durationMs)} so the launch does not read
          as pure loss.
        </p>
        {preview.reducerPercent > 0 ? (
          <div className="wta-card-meta">
            Launch compression active: -{Math.round(preview.reducerPercent * 100)}%.
          </div>
        ) : null}
        <div className="wta-live-diff-table is-net-flow" role="table" aria-label="Route launch net-flow preview">
          <div role="row" className="wta-live-diff-head">
            <span>Resource</span>
            <span>Cost now</span>
            <span>While route runs</span>
            <span>Return</span>
            <span>Net</span>
          </div>
          {preview.rows.map((row) => (
            <div key={row.resource} role="row" className="wta-live-diff-row">
              <span>{resourceLabel(row.resource)}</span>
              <span>{formatSignedValue(-row.costNow)}</span>
              <span>{formatSignedValue(row.generatedDuringRoute)}</span>
              <span>{formatSignedValue(row.rewardOnReturn)}</span>
              <span>{formatSignedValue(row.netDelta)}</span>
            </div>
          ))}
        </div>
        <div className="wta-row-end">
          <button className="wta-card-button" onClick={onCancel}>
            Cancel
          </button>
          <button className="wta-card-button is-primary-action" onClick={onConfirm}>
            Dispatch route
          </button>
        </div>
      </div>
    </div>
  );
}

function routeButtonLabel(
  route: RouteDef,
  unlocked: boolean,
  missing: ReturnType<typeof getMissingCosts>
): string {
  if (!unlocked) {
    return `Locked: ${formatRouteResource(route.unlockResource)} ${route.unlockAmount}`;
  }
  if (missing.length > 0) {
    return `Locked: ${missing
      .map((line) => `${formatRouteResource(line.resource)} ${fmt(line.missing, 0)}`)
      .join(" / ")}`;
  }
  return "Dispatch";
}

function formatRouteCost(
  state: GameState,
  route: RouteDef,
  effectiveCost: Partial<GameState["r"]>
): string {
  const base = formatResources(route.cost);
  const reduced = formatResources(effectiveCost);
  if (routeCostReducerBreakdown(state).current <= 0 || base === reduced) return base;
  return `${base} -> ${reduced}`;
}

function formatRouteResource(resource: string | null): string {
  if (!resource) return "Requirement";
  return resource.charAt(0).toUpperCase() + resource.slice(1);
}

function formatSignedValue(value: number): string {
  if (Math.abs(value) < 0.005) return "0";
  return `${value > 0 ? "+" : ""}${fmt(value, Math.abs(value) < 10 ? 1 : 0)}`;
}

function formatThresholdValue(value: number, resource: RouteForecast["nextThreshold"]["resource"]): string {
  if (resource === "returns") return String(Math.round(value));
  return fmt(value, value < 10 ? 1 : 0);
}

function groupRouteIdsByFamily(routeIds: string[]): {
  family: RouteDef["family"];
  ids: string[];
}[] {
  return ROUTE_FAMILY_ORDER.map((family) => ({
    family,
    ids: routeIds.filter((id) => ROUTES[id]?.family === family)
  })).filter((group) => group.ids.length > 0);
}

function familyVars(family: RouteDef["family"]): CSSProperties {
  const token = routeFamilyToken(family);
  return {
    "--wta-family-color": token.color,
    "--wta-family-soft": token.softColor
  } as CSSProperties;
}

function objectiveClass(
  targetId: string,
  objectiveTargetId: string | undefined,
  highlightTargetId: string | null | undefined,
  base: string
): string {
  return `${base} ${objectiveTargetId === targetId ? "is-objective-target" : ""} ${highlightTargetId === targetId ? "is-objective-flash" : ""}`;
}
