import { activeRouteAnomaly, attentionPressureAuditRows } from "./activeTexture";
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
    }
  ];
}
