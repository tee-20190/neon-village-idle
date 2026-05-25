import { getInfrastructureForecast } from "../sim/infrastructure";
import type { GameState } from "../sim/types";

interface Props {
  state: GameState;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
  compact?: boolean;
}

export function InfrastructureForecastCard({
  state,
  objectiveTargetId,
  highlightTargetId,
  compact = false
}: Props) {
  const forecast = getInfrastructureForecast(state);
  const targetId = "wta-workshop-forecast";
  const reducerPct = Math.round(forecast.reducer.current * 100);
  const capPct = Math.round(forecast.reducer.cap * 100);
  return (
    <div
      className={objectiveClass(
        targetId,
        objectiveTargetId,
        highlightTargetId,
        "wta-card wta-infrastructure-forecast"
      )}
      data-objective-target={targetId}
      tabIndex={objectiveTargetId === targetId ? -1 : undefined}
    >
      <div className="wta-card-row">
        <span className="wta-card-title">Workshop forecast</span>
        <span className="wta-card-badge is-online">
          {reducerPct}% / {capPct}% cap
        </span>
      </div>
      <div className="wta-card-desc">
        {forecast.bestReturn
          ? `Best proof: ${forecast.bestReturn.routeLabel} with ${rewardLine(
              forecast.bestReturn.reward
            )}.`
          : "No certified route return yet. Run a route to seed the forecast."}
      </div>
      {forecast.targetRoute ? (
        <div className="wta-card-meta">
          Launch cost: {forecast.targetRoute.costLine}
        </div>
      ) : null}
      {forecast.reducer.contributions.length > 0 && !compact ? (
        <div className="wta-autopsy-grid">
          {forecast.reducer.contributions.map((item) => (
            <span key={item.label}>
              <strong>{item.label}</strong>
              {item.detail}
            </span>
          ))}
        </div>
      ) : null}
      <div className="wta-card-meta">
        Recommended side action: {forecast.recommendation.label}. {forecast.recommendation.detail}
      </div>
      {forecast.batchPreview ? (
        <div className="wta-card-meta">
          Batch preview: {forecast.batchPreview.previewLine}
        </div>
      ) : null}
    </div>
  );
}

function rewardLine(reward: Partial<GameState["r"]>): string {
  const parts = Object.entries(reward)
    .filter(([, amount]) => (amount ?? 0) > 0)
    .map(([resource, amount]) => `${Math.floor(amount ?? 0)} ${resource}`);
  return parts.length ? parts.join(", ") : "no measurable haul";
}

function objectiveClass(
  targetId: string,
  objectiveTargetId: string | undefined,
  highlightTargetId: string | null | undefined,
  base: string
): string {
  return `${base} ${objectiveTargetId === targetId ? "is-objective-target" : ""} ${highlightTargetId === targetId ? "is-objective-flash" : ""}`;
}
