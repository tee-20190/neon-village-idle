import type {
  RouteId,
  SisterSceneId,
  WorldEvidenceId,
  WorldPostcardId
} from "../sim/types";

export type WorldEvidenceSource =
  | { kind: "route_first_clear"; routeId: RouteId }
  | { kind: "first_watershed" };

export interface WorldEvidenceDefinition {
  id: WorldEvidenceId;
  title: string;
  source: WorldEvidenceSource;
  ledgerCopy: string;
  statusCopy: string;
  postcardId: WorldPostcardId;
  audioCueKey: "sfx_world_evidence_postcard";
}

export interface WorldPostcardDefinition {
  id: WorldPostcardId;
  evidenceId: WorldEvidenceId;
  title: string;
  routeId: RouteId | null;
  flavor: string;
  lockedPreview: boolean;
  visualReplacementKind: "route_postcard" | "greenline_locked_preview";
}

export const WORLD_POSTCARD_DEFINITIONS: readonly WorldPostcardDefinition[] = [
  {
    id: "destination_postcard_market_alley_terraces",
    evidenceId: "evidence.market_alley_terraces",
    title: "Market Alley Terraces",
    routeId: "market_alley_ruins",
    flavor: "A wet row of shuttered stalls where the first safe salvage marks still glow.",
    lockedPreview: false,
    visualReplacementKind: "route_postcard"
  },
  {
    id: "destination_postcard_server_farm_dome",
    evidenceId: "evidence.server_farm_dome",
    title: "Server Farm Dome",
    routeId: "flooded_server_farm",
    flavor: "Old coolant light under a cracked civic dome, logged as route evidence.",
    lockedPreview: false,
    visualReplacementKind: "route_postcard"
  },
  {
    id: "destination_postcard_canal_relay_rooftops",
    evidenceId: "evidence.canal_relay_rooftops",
    title: "Canal Relay Rooftops",
    routeId: "canal_relay_rooftops",
    flavor: "Relay boxes and rooflines that keep a dry path above the canal.",
    lockedPreview: false,
    visualReplacementKind: "route_postcard"
  },
  {
    id: "destination_postcard_neon_drain_switchyard",
    evidenceId: "evidence.neon_drain_switchyard",
    title: "Neon Drain Switchyard",
    routeId: "neon_drain_switchyard",
    flavor: "Breaker marks in the runoff, pinned as proof the path repeats.",
    lockedPreview: false,
    visualReplacementKind: "route_postcard"
  },
  {
    id: "destination_postcard_old_arcology_threshold",
    evidenceId: "evidence.old_arcology_threshold",
    title: "Old Arcology Threshold",
    routeId: "old_arcology_door",
    flavor: "A sealed civic door that remembers every careful return.",
    lockedPreview: false,
    visualReplacementKind: "route_postcard"
  },
  {
    id: "destination_postcard_signal_lantern_causeway",
    evidenceId: "evidence.signal_lantern_causeway",
    title: "Signal Lantern Causeway",
    routeId: "signal_lantern_causeway",
    flavor: "A line of patient lanterns across water the commons can now read.",
    lockedPreview: false,
    visualReplacementKind: "route_postcard"
  },
  {
    id: "atlas_tier_1_greenline_postcard",
    evidenceId: "evidence.greenline_locked_preview",
    title: "The Greenline",
    routeId: null,
    flavor: "Locked preview only: the rain stops, but the route is not open in EA.",
    lockedPreview: true,
    visualReplacementKind: "greenline_locked_preview"
  }
] as const;

export const WORLD_EVIDENCE_DEFINITIONS: readonly WorldEvidenceDefinition[] =
  WORLD_POSTCARD_DEFINITIONS.map((postcard) => ({
    id: postcard.evidenceId,
    title: postcard.lockedPreview
      ? "Greenline boundary proof"
      : `${postcard.title} route proof`,
    source: postcard.routeId
      ? { kind: "route_first_clear", routeId: postcard.routeId }
      : { kind: "first_watershed" },
    ledgerCopy: postcard.lockedPreview
      ? "The Atlas keeps one Greenline card sealed as proof the world continues beyond Rainline Commons."
      : `The crew brought back a waterproof route note for ${postcard.title}.`,
    statusCopy: postcard.lockedPreview
      ? "Locked preview, not a travel route."
      : "Filed expedition evidence.",
    postcardId: postcard.id,
    audioCueKey: "sfx_world_evidence_postcard"
  }));

export const SISTER_SCENE_IDS = [
  "sister.dock_first_watershed",
  "sister.first_evidence_line",
  "sister.greenline_warning"
] as const satisfies readonly SisterSceneId[];

export function getAllWorldEvidenceDefinitions() {
  return WORLD_EVIDENCE_DEFINITIONS;
}

export function getAllWorldPostcardDefinitions() {
  return WORLD_POSTCARD_DEFINITIONS;
}

export function getWorldEvidenceDefinition(id: WorldEvidenceId) {
  return WORLD_EVIDENCE_DEFINITIONS.find((definition) => definition.id === id);
}

export function getWorldPostcardDefinition(id: WorldPostcardId) {
  return WORLD_POSTCARD_DEFINITIONS.find((definition) => definition.id === id);
}

export function getWorldPostcardForRoute(routeId: RouteId) {
  return WORLD_POSTCARD_DEFINITIONS.find(
    (definition) => definition.routeId === routeId
  );
}

export function isWorldEvidenceId(id: unknown): id is WorldEvidenceId {
  return (
    typeof id === "string" &&
    WORLD_EVIDENCE_DEFINITIONS.some((definition) => definition.id === id)
  );
}

export function isWorldPostcardId(id: unknown): id is WorldPostcardId {
  return (
    typeof id === "string" &&
    WORLD_POSTCARD_DEFINITIONS.some((definition) => definition.id === id)
  );
}

export function isSisterSceneId(id: unknown): id is SisterSceneId {
  return (
    typeof id === "string" &&
    SISTER_SCENE_IDS.some((sceneId) => sceneId === id)
  );
}
