import { HUB_ZONE_REGISTRY, type HubZoneId } from "./hubZones";

export type HubStoreScreenshotCandidateId =
  | "store_plaza_first_minute"
  | "store_gate_route_ready"
  | "store_board_archive_memory"
  | "store_dock_greenline_preview";

export interface HubStoreScreenshotCandidate {
  readonly id: HubStoreScreenshotCandidateId;
  readonly zoneId: HubZoneId;
  readonly label: string;
  readonly purpose: string;
  readonly requiredStateBeat: string;
  readonly requiresFinalArt: false;
}

export const HUB_STORE_SCREENSHOT_CANDIDATES: readonly HubStoreScreenshotCandidate[] = [
  {
    id: "store_plaza_first_minute",
    zoneId: "commons-plaza",
    label: "Rainline Commons plaza",
    purpose: "Show the walkable hub shell, objective strip, and core building access.",
    requiredStateBeat: "Fresh or early run with first objective visible.",
    requiresFinalArt: false
  },
  {
    id: "store_gate_route_ready",
    zoneId: "lantern-gate-plaza",
    label: "Lantern Gate route dispatch",
    purpose: "Show expedition readiness, route markers, and gate-state reactivity.",
    requiredStateBeat: "At least one route unlocked and dispatch-ready.",
    requiresFinalArt: false
  },
  {
    id: "store_board_archive_memory",
    zoneId: "project-board-archive",
    label: "Project Board archive",
    purpose: "Show projects, archive pins, conditions, and remembered-run density.",
    requiredStateBeat: "Archive unlocked with at least one record filed.",
    requiresFinalArt: false
  },
  {
    id: "store_dock_greenline_preview",
    zoneId: "rainline-dock",
    label: "Rainline Dock postcard rack",
    purpose: "Show the Atlas dock loop and Greenline locked-preview honesty.",
    requiredStateBeat: "First Watershed complete with dock access unlocked.",
    requiresFinalArt: false
  }
] as const;

export function getHubStoreScreenshotCandidates():
  readonly HubStoreScreenshotCandidate[] {
  return HUB_STORE_SCREENSHOT_CANDIDATES.filter(
    (candidate) => HUB_ZONE_REGISTRY[candidate.zoneId]
  );
}
