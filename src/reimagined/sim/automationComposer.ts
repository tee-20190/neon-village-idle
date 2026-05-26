import { CALIBRATION_PUZZLES } from "./workbenchContent";
import type { GameState } from "./types";

export interface AutomationComposerRow {
  id: string;
  label: string;
  status: "locked" | "armed" | "running";
  detail: string;
  source: string;
}

export function deriveAutomationComposerRows(state: GameState): AutomationComposerRow[] {
  const learnedWorkbenchRules = state.workbench.automation.rules.filter(
    (rule) => state.workbench.operator.puzzleMastery[rule.puzzleType] >= rule.minMastery
  );
  const enabledWorkbenchRules = learnedWorkbenchRules.filter((rule) => rule.enabled);
  return [
    {
      id: "route_loop",
      label: "Route Loop",
      status: state.projects.coil_ledger
        ? state.automation.autoRoutes
          ? "running"
          : "armed"
        : "locked",
      detail: state.projects.coil_ledger
        ? `Preferred route: ${state.automation.preferredRouteId}. Fires only while no crew is out.`
        : "Locked until Coil Ledger proves route scripting.",
      source: "Routes panel"
    },
    {
      id: "refinery_max",
      label: "Refinery Max Rate",
      status: state.projects.pumphouse_clock
        ? state.automation.autoRefinery
          ? "running"
          : "armed"
        : "locked",
      detail: state.projects.pumphouse_clock
        ? "Forces enabled refinery lines to max allocation while preserving launch reserves."
        : "Locked until Pumphouse Clock proves Refinery control.",
      source: "Refinery panel"
    },
    {
      id: "auto_patrol",
      label: "Auto-Patrol",
      status: state.ascension.count > 0
        ? state.automation.autoPatrol
          ? "running"
          : "armed"
        : "locked",
      detail:
        state.ascension.count > 0
          ? "Redispatches idle fixers after the player has completed a Major Expedition."
          : "Locked until the first Major Expedition.",
      source: "Major Expedition panel"
    },
    {
      id: "workbench_rules",
      label: "Workbench rules",
      status: learnedWorkbenchRules.length > 0
        ? enabledWorkbenchRules.length > 0
          ? "running"
          : "armed"
        : "locked",
      detail:
        learnedWorkbenchRules.length > 0
          ? `${enabledWorkbenchRules.length}/${learnedWorkbenchRules.length} learned rule${learnedWorkbenchRules.length === 1 ? "" : "s"} enabled.`
          : `No learned calibration rule yet; file ${CALIBRATION_PUZZLES.pressure_stabilizer.name} and matching signals first.`,
      source: "Workbench Mastery & Presets"
    }
  ];
}
