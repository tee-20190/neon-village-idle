import type { GameState, ResourceId } from "../sim/types";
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
  onClearRouteReturn?: () => void;
  onOpenRoutes?: () => void;
}

export function ResourceBar({
  state,
  onHardReset,
  onToggleSettings,
  routeReturnNoticeOpen = false,
  routeReturnSummary = null,
  onDismissRouteReturn,
  onClearRouteReturn,
  onOpenRoutes
}: Props) {
  const resources = visibleResources(state);
  const primaryResources = resources.filter((resource) => resource.tier === "primary");
  const drawerResources = resources.filter((resource) => resource.tier !== "primary");
  const production = productionSummary(state);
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
        {primaryResources.map((resource) => (
          <Resource key={resource.id} {...resource} />
        ))}
        {drawerResources.length > 0 && (
          <details className="wta-resource-drawer">
            <summary>Resources</summary>
            <div className="wta-resource-drawer-list">
              {drawerResources.map((resource) => (
                <Resource key={resource.id} {...resource} compact />
              ))}
            </div>
          </details>
        )}
      </div>
      {production && <div className="wta-rate-summary">{production}</div>}
      {routeReturnNoticeOpen && routeReturnSummary && (
        <RouteReturnNotice
          summary={routeReturnSummary}
          onDismiss={onDismissRouteReturn}
          onClear={onClearRouteReturn}
          onOpenRoutes={onOpenRoutes}
        />
      )}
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
  onClear,
  onOpenRoutes
}: {
  summary: RouteReturnSummary;
  onDismiss?: () => void;
  onClear?: () => void;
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
      {onClear && (
        <button type="button" className="wta-route-return-notice-action" onClick={onClear}>
          Keep Clear
        </button>
      )}
    </div>
  );
}

function Resource({
  cls,
  label,
  val,
  delta,
  compact = false
}: {
  cls: string;
  label: string;
  val: string;
  delta: string;
  compact?: boolean;
}) {
  return (
    <div className={`wta-resource ${cls} ${compact ? "is-compact" : ""}`}>
      <span className="wta-resource-label">{label}</span>
      <span className="wta-resource-val">{val}</span>
      {delta ? <span className="wta-resource-delta">{delta}</span> : null}
    </div>
  );
}

type ResourceTier = "primary" | "context" | "drawer";

interface ResourceView {
  id: ResourceId | "turns";
  cls: string;
  label: string;
  val: string;
  delta: string;
  tier: ResourceTier;
}

function visibleResources(state: GameState): ResourceView[] {
  const context = contextResourcesForPanel(state);
  const seenRoutes = state.r.height > 0 || state.r.insight > 0 || state.lifetime.routes > 0;
  const unlocked: ResourceView[] = [
    resourceView(state, "scrap", "Scrap", "is-scrap", "primary"),
    ...(state.lifetime.power > 0 || state.r.power > 0 || state.r.scrap >= 20
      ? [resourceView(state, "power", "Power", "is-power", "primary")]
      : []),
    ...(state.r.light > 0 || state.r.power >= 20 || context.has("light")
      ? [resourceView(state, "light", "Light", "is-light", context.has("light") ? "primary" : "context")]
      : []),
    ...(state.r.charge > 0 || state.r.light >= 30 || context.has("charge")
      ? [resourceView(state, "charge", "Charge", "is-charge", context.has("charge") ? "primary" : "context")]
      : []),
    ...(seenRoutes || context.has("height")
      ? [resourceView(state, "height", "Height", "is-height", context.has("height") ? "primary" : "context", 0)]
      : []),
    ...(seenRoutes || context.has("insight")
      ? [resourceView(state, "insight", "Insight", "is-insight", context.has("insight") ? "primary" : "context", 0)]
      : []),
    ...(state.r.cogs > 0 || state.ascension.count > 0
      ? [resourceView(state, "cogs", "Cogs", "is-cogs", context.has("cogs") ? "primary" : "context", 0)]
      : []),
    ...(state.ascension.turns > 0
      ? [
          {
            id: "turns" as const,
            cls: "is-turns",
            label: "Turns",
            val: String(state.ascension.turns),
            delta: "",
            tier: (state.activePanel === "ascend" || state.activePanel === "stats"
              ? "primary"
              : "drawer") as ResourceTier
          }
        ]
      : [])
  ];

  const primary = unlocked.filter((resource) => resource.tier === "primary");
  if (primary.length <= 5) return unlocked;
  let primaryCount = 0;
  return unlocked.map((resource) => {
    if (resource.tier !== "primary") return resource;
    primaryCount += 1;
    return primaryCount <= 5 ? resource : { ...resource, tier: "context" };
  });
}

function contextResourcesForPanel(state: GameState): Set<ResourceId> {
  switch (state.activePanel) {
    case "routes":
      return new Set(["scrap", "power", "height", "insight"]);
    case "refinery":
      return new Set(["scrap", "power", "light"]);
    case "workshop":
      return new Set(["scrap", "power", "charge", "height", "insight"]);
    case "light":
      return new Set(["power", "light", "charge"]);
    case "charge":
      return new Set(["light", "charge", "height", "insight"]);
    case "ascend":
      return new Set(["charge", "height", "insight", "cogs"]);
    case "stats":
      return new Set(["cogs"]);
    default:
      return new Set(["scrap", "power"]);
  }
}

function resourceView(
  state: GameState,
  id: ResourceId,
  label: string,
  cls: string,
  tier: ResourceTier,
  precision = 1
): ResourceView {
  const rate =
    id === "scrap" || id === "power" || id === "light" || id === "charge"
      ? signedRate(state.rates[id])
      : "";
  return {
    id,
    cls,
    label,
    val: fmt(state.r[id], precision),
    delta: rate,
    tier
  };
}

function signedRate(rate: number): string {
  if (Math.abs(rate) < 0.005) return "";
  const formatted = fmtRate(Math.abs(rate));
  return rate > 0 ? `+${formatted}` : `-${formatted}`;
}

function productionSummary(state: GameState): string {
  const parts = [
    ["Scrap", state.rates.scrap],
    ["Power", state.rates.power],
    ["Light", state.rates.light],
    ["Charge", state.rates.charge]
  ]
    .filter(([, rate]) => Math.abs(rate as number) >= 0.005)
    .map(([label, rate]) => `${label} ${signedRate(rate as number)}`);
  return parts.slice(0, 3).join(" - ");
}
