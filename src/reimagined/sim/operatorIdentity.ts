import { PROJECTS, RIGS } from "./content";
import type { GameState, RigFrame } from "./types";

export interface OperatorIdentityRow {
  label: string;
  detail: string;
  proof: string;
}

export function deriveOperatorFrameIdentity(state: GameState): OperatorIdentityRow[] {
  const activeFrame = state.rigs.frames[state.rigs.activeFrame] ?? state.rigs.equipped;
  const projectCount = Object.values(state.projects).filter(Boolean).length;
  const routeKitCount = Object.keys(state.routeLoadoutMemory).length;
  return [
    {
      label: state.workbench.operator.callsign,
      detail: `Operator gear: ${Object.values(state.workbench.operator.equippedGear)
        .map(labelizeId)
        .join(", ")}.`,
      proof: `${state.workbench.sessions.length} Workbench session${state.workbench.sessions.length === 1 ? "" : "s"} filed.`
    },
    {
      label: `Rig Frame ${state.rigs.activeFrame}`,
      detail: frameLine(activeFrame),
      proof: "Saved and applied from Workshop rig frames."
    },
    {
      label: "Route kit memory",
      detail:
        routeKitCount > 0
          ? `${routeKitCount} route kit${routeKitCount === 1 ? "" : "s"} saved for repeat dispatch.`
          : "No route kit has been saved yet.",
      proof: "Route-specific loadout memory."
    },
    {
      label: "Workshop footprint",
      detail:
        projectCount > 0
          ? `${projectCount} project${projectCount === 1 ? "" : "s"} online: ${Object.keys(state.projects)
              .filter((id) => state.projects[id])
              .map((id) => PROJECTS[id]?.label ?? id)
              .join(", ")}.`
          : "No Workshop project is online yet.",
      proof: "Project build state."
    }
  ];
}

function labelizeId(id: string): string {
  return id
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function frameLine(frame: RigFrame): string {
  return (["lamp", "press", "compass"] as const)
    .map((slot) => {
      const id = frame[slot];
      return `${slot}: ${id ? RIGS[id]?.label ?? id : "empty"}`;
    })
    .join("; ");
}
