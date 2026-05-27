import { activeRouteAnomaly, attentionPressureAuditRows } from "./activeTexture";
import { inventoryPressureReport } from "./inventoryPressure";
import {
  deriveRouteLaunchNetFlowPreview,
  hasAuthoredRouteMemoryPrimer
} from "./playerPanelPhase2";
import type { GameState } from "./types";

export interface DarkPatternAuditRow {
  id: string;
  label: string;
  status: "pass" | "guardrail" | "blocked";
  detail: string;
  proof: string;
}

export function deriveDarkPatternAuditRows(state: GameState): DarkPatternAuditRow[] {
  const anomaly = activeRouteAnomaly(state);
  const pressureRows = attentionPressureAuditRows(state);
  const routeNetFlow = deriveRouteLaunchNetFlowPreview(
    state,
    state.activeRoute?.routeId ?? state.automation.preferredRouteId
  );
  const salvage = inventoryPressureReport(state).autoSalvage;
  const salvageProtected =
    salvage.protectedLine.includes("equipped") &&
    salvage.protectedLine.includes("saved frames") &&
    salvage.protectedLine.includes("first-clear route gear") &&
    salvage.outputLine.includes("before deleting anything");
  return [
    {
      id: "no_daily_pressure",
      label: "No daily pressure",
      status: "pass",
      detail: "No streaks, daily claims, harvest windows, or calendar rewards exist in the WTA surface.",
      proof: "Progress comes from routes, Workshop projects, Workbench proof, and Major Expeditions."
    },
    {
      id: "deterministic_anomalies",
      label: "Deterministic anomalies",
      status: anomaly ? "guardrail" : "pass",
      detail: anomaly
        ? `${anomaly.label} is active with visible floor, ceiling, and optional resolution.`
        : "No anomaly is active; the schedule remains deterministic and inspectable.",
      proof: pressureRows.join("; ")
    },
    {
      id: "manual_overclock_optional",
      label: "Manual overclock is optional",
      status: state.worksTexture.overclockUsedInCycle ? "guardrail" : "pass",
      detail:
        "Overclock is one bounded touch per cycle and does not create open-browser vigilance as optimal play.",
      proof: state.worksTexture.overclockUsedInCycle
        ? "Used this cycle; reset only by Major Expedition."
        : "Available or inactive; offline remains competitive."
    },
    {
      id: "local_first_save",
      label: "Local-first save",
      status: "pass",
      detail: "No backend, account, cloud save, multiplayer, market sim, or live-service dependency is required.",
      proof: "Settings and export trust disclose the local storage key and schema."
    },
    {
      id: "no_hidden_odds",
      label: "No hidden odds",
      status: "pass",
      detail: "Route rewards, route feed chains, posture deltas, and formula drawers expose their sources.",
      proof: "No chance-based progression table is used for core route, Expedition, or Workshop math."
    },
    {
      id: "route_net_flow_visibility",
      label: "Route net-flow visibility",
      status: routeNetFlow?.hasVisibleNetFlow ? "pass" : "blocked",
      detail: routeNetFlow
        ? `${routeNetFlow.routeLabel} launch preview includes cost-now, current-rate carry, return payload, and net delta rows.`
        : "No selected route has a net-flow preview.",
      proof: "Route launch confirmation and Live Rates share deriveRouteLaunchNetFlowPreview."
    },
    {
      id: "irreversible_state_warning",
      label: "Irreversible-state warning",
      status: hasAuthoredRouteMemoryPrimer(state) ? "pass" : "guardrail",
      detail: hasAuthoredRouteMemoryPrimer(state)
        ? "A Route Memory primer has been authored for the next-run identity."
        : "Major Expedition confirmation warns when no Route Memory primer has been authored.",
      proof: "Ascend confirmation shows reset rows plus route-memory-primer-warning when selectedMemory is empty."
    },
    {
      id: "future_salvage_safety",
      label: "Future salvage safety",
      status: salvageProtected ? "pass" : "blocked",
      detail: salvageProtected
        ? "Auto-Salvage remains a non-destructive spec with protected gear classes and Collection Archive-first output."
        : "Auto-Salvage protection copy is missing a protected class or deletion guard.",
      proof: `${salvage.protectedLine} ${salvage.outputLine}`
    }
  ];
}
