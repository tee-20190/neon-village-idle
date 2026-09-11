import { useEffect, useRef, useState } from "react";
import type { GameState, ResourceId } from "../sim/types";
import type { RouteReturnSummary } from "../sim/types";
import { fmt, fmtRate } from "../format";
import { formatRewardLine } from "../sim/engine";
import { resourceLabel } from "../display";

interface Props {
  state: GameState;
  onToggleSettings: () => void;
  routeReturnNoticeOpen?: boolean;
  routeReturnSummary?: RouteReturnSummary | null;
  onDismissRouteReturn?: () => void;
  onClearRouteReturn?: () => void;
  onOpenRoutes?: () => void;
}

export function ResourceBar({
  state,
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
  const resourcePulseKeys = useResourceGainPulseKeys(state);

  return (
    <div className="wta-topbar">
      <div className="wta-title">What Turns Above</div>
      <div className="wta-subtitle">Cycle {state.cycle} - The Works</div>
      <div className="wta-resources">
        {primaryResources.map((resource) => {
          const pulseKey = pulseKeyForResource(resource.id, resourcePulseKeys);
          return (
            <Resource
              key={`${resource.id}:${pulseKey ?? 0}`}
              {...resource}
              pulsing={pulseKey !== undefined}
            />
          );
        })}
        {drawerResources.length > 0 && (
          <details className="wta-resource-drawer">
            <summary aria-label={`${drawerResources.length} hidden ledger resources`}>
              Ledger <span aria-hidden="true">▾{drawerResources.length}</span>
            </summary>
            <div className="wta-resource-drawer-list">
              {drawerResources.map((resource) => {
                const pulseKey = pulseKeyForResource(resource.id, resourcePulseKeys);
                return (
                  <Resource
                    key={`${resource.id}:${pulseKey ?? 0}`}
                    {...resource}
                    compact
                    pulsing={pulseKey !== undefined}
                  />
                );
              })}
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
          SETTINGS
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
  icon,
  label,
  val,
  delta,
  ghost = false,
  compact = false,
  pulsing = false
}: {
  cls: string;
  icon: string;
  label: string;
  val: string;
  delta: string;
  ghost?: boolean;
  compact?: boolean;
  pulsing?: boolean;
}) {
  const className = [
    "wta-resource",
    cls,
    ghost ? "is-ghost" : "",
    compact ? "is-compact" : "",
    pulsing ? "is-pulsing" : ""
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={className}>
      <span className="wta-resource-label">
        <span className="wta-resource-icon" aria-hidden="true">
          {icon}
        </span>
        <span>{label}</span>
      </span>
      <span className="wta-resource-val">{val}</span>
      {delta ? <span className="wta-resource-delta">{delta}</span> : null}
    </div>
  );
}

type ResourceTier = "primary" | "context" | "drawer";

interface ResourceView {
  id: ResourceId | "turns";
  cls: string;
  icon: string;
  label: string;
  val: string;
  delta: string;
  tier: ResourceTier;
  ghost?: boolean;
}

function visibleResources(state: GameState): ResourceView[] {
  const context = contextResourcesForPanel(state);
  const primaryResources: ResourceId[] = ["scrap", "power", "charge", "height", "insight"];
  const drawerResources = (["light", "cogs"] as ResourceId[]).filter((id) =>
    shouldShowResourceRow(state, id, context)
  );

  return primaryResources
    .map((id) =>
      resourceView(
        state,
        id,
        resourceLabel(id),
        `is-${id}`,
        "primary",
        id === "height" || id === "insight" ? 0 : 1,
        id !== "scrap" && !resourceHasBeenEarned(state, id)
      )
    )
    .concat(
      drawerResources.map((id) =>
        resourceView(
          state,
          id,
          resourceLabel(id),
          `is-${id}`,
          "drawer",
          id === "cogs" ? 0 : 1
        )
      ),
      ...(state.ascension.turns > 0
        ? [
            {
              id: "turns" as const,
              cls: "is-turns",
              icon: resourceIcon("turns"),
              label: "Turns",
              val: String(state.ascension.turns),
              delta: "",
              tier: "drawer" as ResourceTier
            }
          ]
        : [])
    );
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
  precision = 1,
  ghost = false
): ResourceView {
  const rate =
    id === "scrap" || id === "power" || id === "light" || id === "charge"
      ? signedRate(state.rates[id])
      : "";
  return {
    id,
    cls,
    icon: resourceIcon(id),
    label,
    val: fmt(state.r[id], precision),
    delta: rate,
    tier,
    ghost
  };
}

function resourceIcon(id: ResourceId | "turns"): string {
  switch (id) {
    case "scrap":
      return "◆";
    case "power":
      return "⚡";
    case "light":
      return "✦";
    case "charge":
      return "●";
    case "height":
      return "▲";
    case "insight":
      return "◇";
    case "cogs":
      return "◎";
    case "turns":
      return "↺";
  }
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

const PULSING_RESOURCE_IDS: ResourceId[] = ["scrap", "power", "charge", "height", "insight"];
const RESOURCE_PULSE_MS = 220;

type ResourcePulseKeys = Partial<Record<ResourceId, number>>;

function useResourceGainPulseKeys(state: GameState): ResourcePulseKeys {
  const previousValuesRef = useRef<Record<ResourceId, number>>(snapshotResourceValues(state));
  const timersRef = useRef<Partial<Record<ResourceId, number>>>({});
  const [pulseKeys, setPulseKeys] = useState<ResourcePulseKeys>({});

  useEffect(() => {
    const currentValues = snapshotResourceValues(state);
    const previousValues = previousValuesRef.current;
    previousValuesRef.current = currentValues;

    // Coalesce continuous production into one visible pulse. Restarting it on
    // every simulation frame remounts the pill and chains passive state updates.
    const increased = PULSING_RESOURCE_IDS.filter(
      (id) => currentValues[id] > previousValues[id] + 0.0001 && !timersRef.current[id]
    );
    if (increased.length === 0) return;

    const baseKey = Date.now();
    setPulseKeys((current) => {
      const next = { ...current };
      increased.forEach((id, index) => {
        next[id] = baseKey + index;
      });
      return next;
    });

    increased.forEach((id) => {
      const pulseKey = baseKey + increased.indexOf(id);
      timersRef.current[id] = window.setTimeout(() => {
        setPulseKeys((current) => {
          if (current[id] !== pulseKey) return current;
          const next = { ...current };
          delete next[id];
          return next;
        });
        delete timersRef.current[id];
      }, RESOURCE_PULSE_MS);
    });
  }, [state.r.scrap, state.r.power, state.r.charge, state.r.height, state.r.insight]);

  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((timer) => {
        if (timer) window.clearTimeout(timer);
      });
    };
  }, []);

  return pulseKeys;
}

function snapshotResourceValues(state: GameState): Record<ResourceId, number> {
  return {
    scrap: state.r.scrap,
    power: state.r.power,
    light: state.r.light,
    charge: state.r.charge,
    height: state.r.height,
    insight: state.r.insight,
    cogs: state.r.cogs
  };
}

function pulseKeyForResource(
  id: ResourceView["id"],
  pulseKeys: ResourcePulseKeys
): number | undefined {
  if (!PULSING_RESOURCE_IDS.includes(id as ResourceId)) return undefined;
  return pulseKeys[id as ResourceId];
}
