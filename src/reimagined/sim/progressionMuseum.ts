import { PROJECTS } from "./content";
import type { GameState } from "./types";

export type MuseumStatus = "locked" | "visible" | "remembered";

export interface ProgressionMuseumExhibit {
  id: string;
  label: string;
  status: MuseumStatus;
  detail: string;
  proof: string;
  stageCue: string;
}

export function deriveProgressionMuseumExhibits(state: GameState): ProgressionMuseumExhibit[] {
  const builtProjects = Object.keys(state.projects)
    .filter((id) => state.projects[id])
    .sort();
  return [
    {
      id: "first_route_return",
      label: "First route return",
      status: state.lifetime.routes > 0 ? "remembered" : "locked",
      detail:
        state.lifetime.routes > 0
          ? `${state.lifetime.routes} route return${state.lifetime.routes === 1 ? "" : "s"} filed in The Works.`
          : "Dispatch and complete a route to give The Works its first filed proof.",
      proof: "Completed route count and latest route-return summary.",
      stageCue: "Route spine memory marks and route-return handoff."
    },
    {
      id: "workshop_station",
      label: "Workshop station online",
      status: builtProjects.length > 0 ? "visible" : "locked",
      detail:
        builtProjects.length > 0
          ? `${builtProjects.length} project${builtProjects.length === 1 ? "" : "s"} online: ${builtProjects
              .map((id) => PROJECTS[id]?.label ?? id)
              .join(", ")}.`
          : "Build a Workshop project to add a physical station plate.",
      proof: "Project build state.",
      stageCue: "Project plates mounted in The Works floor."
    },
    {
      id: "route_memory",
      label: "Route Memory archive",
      status: state.projects.route_memory ? "remembered" : "locked",
      detail: state.projects.route_memory
        ? "Route Memory preserves route proof through Major Expeditions."
        : "Build Route Memory after enough proof to preserve routes through reset.",
      proof: "Route Memory project flag.",
      stageCue: "Ledger plate and persistent route memory marks."
    },
    {
      id: "major_expedition",
      label: "Major Expedition seal",
      status: state.ascension.count > 0 ? "remembered" : "locked",
      detail:
        state.ascension.count > 0
          ? `${state.ascension.count} Major Expedition${state.ascension.count === 1 ? "" : "s"} completed; Turn ${Math.max(1, state.ascension.turns)} is visible.`
          : "Complete the first Major Expedition to stamp a cycle memory seal.",
      proof: "Ascension count and Turns Above.",
      stageCue: "Cycle memory seals at the bottom rail."
    },
    {
      id: "calibration_rail",
      label: "Calibration Rail mark",
      status: state.worksLedger.railXp > 0 ? "visible" : "locked",
      detail:
        state.worksLedger.railXp > 0
          ? `${state.worksLedger.railXp} Calibration Rail XP filed.`
          : "Complete a Major Expedition with proof to file the first rail mark.",
      proof: "The Works Ledger rail XP.",
      stageCue: "Stats Ledger and Route Duration formula source."
    }
  ];
}

export function progressionMuseumMilestoneCount(state: GameState): number {
  return deriveProgressionMuseumExhibits(state).filter((row) => row.status !== "locked").length;
}
