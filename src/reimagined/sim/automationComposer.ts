import { CALIBRATION_PUZZLES } from "./workbenchContent";
import { getRouteLoopDecision } from "./engine";
import type { GameState } from "./types";

export interface AutomationComposerRow {
  id: string;
  label: string;
  status: "locked" | "armed" | "running";
  detail: string;
  source: string;
  whyUnlocked: string;
  lastFired: string;
  nextStopCondition: string;
}

export function deriveAutomationComposerRows(state: GameState): AutomationComposerRow[] {
  const routeLoop = getRouteLoopDecision(state);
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
        ? `${routeLoop.modeLabel}. Next: ${routeLoop.stopReason ?? routeLoop.routeLabel ?? "No affordable route"}. ${routeLoop.fallbackLine}`
        : "Locked until Coil Ledger proves route scripting.",
      source: "Routes panel",
      whyUnlocked: state.projects.coil_ledger
        ? "Coil Ledger is built from route and Insight proof."
        : "Needs Coil Ledger.",
      lastFired: state.activeRoute
        ? `${state.activeRoute.routeId} is currently out.`
        : lastLogText(state, "departed for") ?? "No route-loop dispatch in the visible log.",
      nextStopCondition: routeLoop.stopReason ?? routeLoop.stopConditionLabel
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
      source: "Refinery panel",
      whyUnlocked: state.projects.pumphouse_clock
        ? "Pumphouse Clock is built from first route proof."
        : "Needs Pumphouse Clock.",
      lastFired: state.automation.autoRefinery
        ? "Runs on every tick with enabled refinery lines."
        : "Not running.",
      nextStopCondition: "Stops when enabled lines run out of spare input after route reserves."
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
      source: "Major Expedition panel",
      whyUnlocked: state.ascension.count > 0
        ? "First Major Expedition completed."
        : "Needs first Major Expedition.",
      lastFired:
        state.automation.autoPatrol && state.fixers.some((fixer) => fixer.jobMsRemaining > 0)
          ? "At least one fixer is currently working."
          : "Not running.",
      nextStopCondition: "Stops when no unlocked job is affordable or Auto-Patrol is off."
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
      source: "Workbench Mastery & Presets",
      whyUnlocked: learnedWorkbenchRules.length > 0
        ? "Calibration mastery met at least one rule threshold."
        : "Needs matching signal mastery.",
      lastFired: state.workbench.automation.lastRun ?? "No Workbench rule has fired.",
      nextStopCondition: "Stops when no live route signal matches an enabled learned rule or route slots are full."
    }
  ];
}

function lastLogText(state: GameState, fragment: string): string | null {
  return [...state.log].reverse().find((entry) => entry.text.includes(fragment))?.text ?? null;
}
