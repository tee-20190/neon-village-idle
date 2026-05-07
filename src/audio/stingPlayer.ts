import { getAudioState, playSting } from "./AudioEngine";
import type { VillageTransitionKey } from "../village/visualTypes";

const TRANSITION_STING_MAP: Partial<Record<VillageTransitionKey, string>> = {
  "project:skylights": "sfx_project_complete",
  "project:beacon": "sfx_project_complete",
  "project:mapSwitchyard": "sfx_project_complete",
  "project:archiveDeparturePlans": "sfx_project_complete",
  "project:causewayChimes": "sfx_project_complete",
  "route:route01": "sfx_route_unlock",
  "route:route02": "sfx_route_unlock",
  "route:route03": "sfx_route_unlock",
  "route:route04": "sfx_route_unlock",
  "route:route05": "sfx_route_unlock",
  "route:route06": "sfx_route_unlock",
  "seal:seal01": "sfx_seal_purchase",
  "seal:seal02": "sfx_seal_purchase",
  "seal:seal03": "sfx_seal_purchase",
  "primer:primer01": "sfx_primer_purchase",
  "primer:primer02": "sfx_primer_purchase",
  "primer:primer03": "sfx_primer_purchase",
  "prestige:firstWatershedComplete": "sfx_watershed_ceremony",
  "prestige:majorExpeditionCompleteThisWatershed":
    "sfx_major_expedition_launch"
};

let stingsSuppressed = false;

export function updateStings(
  transitionKeys: readonly VillageTransitionKey[]
): void {
  if (stingsSuppressed || !getAudioState().audioEnabled) return;

  for (const transitionKey of transitionKeys) {
    const stingId = TRANSITION_STING_MAP[transitionKey];
    if (stingId) playSting(stingId);
  }
}

export function setStingsSuppressed(suppressed: boolean): void {
  stingsSuppressed = suppressed;
}

export function resetStingPlayerForTest(): void {
  stingsSuppressed = false;
}
