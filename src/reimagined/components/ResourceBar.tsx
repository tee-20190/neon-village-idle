import type { GameState, ResourceId } from "../sim/types";
import type { RouteReturnSummary } from "../sim/types";
import { fmt, fmtRate } from "../format";
import { formatRewardLine } from "../sim/engine";
import { resourceLabel } from "../display";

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
            <summary aria-label={`${drawerResources.length} hidden ledger resources`}>
              Ledger <span aria-hidden="true">▾{drawerResources.length}</span>
            </summary>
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
  const resources: ResourceId[] = [
    "scrap",
    "power",
    "light",
    "charge",
    "height",
    "insight",
    "cogs"
  ];
  const unlocked: ResourceView[] = resources
    .filter((id) => id === "scrap" || shouldShowResourceRow(state, id, context))
    .map((id) =>
      resourceView(
        state,
        id,
        resourceLabel(id),
        `is-${id}`,
        shouldPromoteResource(state, id, context) ? "primary" : "drawer",
        id === "height" || id === "insight" || id === "cogs" ? 0 : 1
      )
    )
    .concat(
    ...(state.ascension.turns > 0
      ? [
          {
            id: "turns" as const,
            cls: "is-turns",
            label: "Turns",
            val: String(state.ascension.turns),
            delta: "",
            tier: (state.activePanel === "ascend" && primaryResourceCount(state, context) < 3
              ? "primary"
              : "drawer") as ResourceTier
          }
        ]
      : [])
    );

  const primary = unlocked.filter((resource) => resource.tier === "primary");
  if (primary.length <= 3) return unlocked;
  let primaryCount = 0;
  return unlocked.map((resource) => {
    if (resource.tier !== "primary") return resource;
    primaryCount += 1;
    return primaryCount <= 3 ? resource : { ...resource, tier: "drawer" };
  });
}

function shouldShowResourceRow(
  state: GameState,
  id: ResourceId,
  context: Set<ResourceId>
): boolean {
  if (resourceHasBeenEarned(state, id)) return true;
  if (!context.has(id)) return false;
  switch (id) {
    case "light":
      return state.r.power >= 30 || state.refinery.power_to_light?.enabled === true;
    case "charge":
      return state.r.light >= 50 || state.charging;
    case "height":
    case "insight":
      return state.lifetime.routes > 0 || state.activePanel === "routes";
    case "cogs":
      return state.ascension.count > 0 || state.activePanel === "ascend";
    case "power":
      return state.lifetime.power > 0 || state.r.power > 0 || state.rates.power > 0;
    case "scrap":
      return true;
  }
}

function shouldPromoteResource(
  state: GameState,
  id: ResourceId,
  context: Set<ResourceId>
): boolean {
  if (id === "scrap") return true;
  if (id === "power") return resourceHasBeenEarned(state, id);
  if (!context.has(id)) return false;
  return resourceHasBeenEarned(state, id);
}

function primaryResourceCount(state: GameState, context: Set<ResourceId>): number {
  return (["scrap", "power", "light", "charge", "height", "insight", "cogs"] as ResourceId[])
    .filter((id) => id === "scrap" || shouldShowResourceRow(state, id, context))
    .filter((id) => {
      if (id === "scrap") return true;
      if (id === "power") return resourceHasBeenEarned(state, id);
      return context.has(id) && resourceHasBeenEarned(state, id);
    }).length;
}

function resourceHasBeenEarned(state: GameState, id: ResourceId): boolean {
  if (state.r[id] > 0) return true;
  if (id === "scrap" || id === "power" || id === "height" || id === "insight") {
    return state.lifetime[id] > 0;
  }
  if (id === "light") return state.rates.light > 0;
  if (id === "charge") return state.rates.charge > 0 || state.chargeRate > 0;
  if (id === "cogs") return state.ascension.count > 0;
  return false;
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
