import { ROUTE_ORDER, ROUTES } from "../content/expeditionRoutes";
import type { GameState, RouteId } from "../sim/types";

export type AtlasPostcardStatus =
  | "undiscovered"
  | "discovered"
  | "remembered"
  | "locked-preview";

export type AtlasPostcardId =
  | "destination_postcard_market_alley_terraces"
  | "destination_postcard_server_farm_dome"
  | "destination_postcard_canal_relay_rooftops"
  | "destination_postcard_neon_drain_switchyard"
  | "destination_postcard_old_arcology_threshold"
  | "destination_postcard_signal_lantern_causeway"
  | "atlas_tier_1_greenline_postcard";

export interface AtlasPostcardDefinition {
  readonly id: AtlasPostcardId;
  readonly title: string;
  readonly routeId: RouteId | null;
  readonly flavor: string;
  readonly lockedPreview: boolean;
}

export interface AtlasPostcardState extends AtlasPostcardDefinition {
  readonly status: AtlasPostcardStatus;
  readonly completions: number;
  readonly playable: false;
}

export const ATLAS_POSTCARD_DEFINITIONS: readonly AtlasPostcardDefinition[] = [
  {
    id: "destination_postcard_market_alley_terraces",
    title: "Market Alley Terraces",
    routeId: "market_alley_ruins",
    flavor: "A wet row of shuttered stalls where the first safe salvage marks still glow.",
    lockedPreview: false
  },
  {
    id: "destination_postcard_server_farm_dome",
    title: "Server Farm Dome",
    routeId: "flooded_server_farm",
    flavor: "Old coolant light under a cracked civic dome, logged as route evidence.",
    lockedPreview: false
  },
  {
    id: "destination_postcard_canal_relay_rooftops",
    title: "Canal Relay Rooftops",
    routeId: "canal_relay_rooftops",
    flavor: "Relay boxes and rooflines that keep a dry path above the canal.",
    lockedPreview: false
  },
  {
    id: "destination_postcard_neon_drain_switchyard",
    title: "Neon Drain Switchyard",
    routeId: "neon_drain_switchyard",
    flavor: "Breaker marks in the runoff, pinned as proof the path repeats.",
    lockedPreview: false
  },
  {
    id: "destination_postcard_old_arcology_threshold",
    title: "Old Arcology Threshold",
    routeId: "old_arcology_door",
    flavor: "A sealed civic door that remembers every careful return.",
    lockedPreview: false
  },
  {
    id: "destination_postcard_signal_lantern_causeway",
    title: "Signal Lantern Causeway",
    routeId: "signal_lantern_causeway",
    flavor: "A line of patient lanterns across water the commons can now read.",
    lockedPreview: false
  },
  {
    id: "atlas_tier_1_greenline_postcard",
    title: "The Greenline",
    routeId: null,
    flavor: "Locked preview only: the rain stops, but the route is not playable in EA.",
    lockedPreview: true
  }
] as const;

export function getAtlasPostcardStates(
  state: GameState
): readonly AtlasPostcardState[] {
  return ATLAS_POSTCARD_DEFINITIONS.map((definition) => {
    const completions = definition.routeId
      ? state.prestige.lifetimeRouteCompletions[definition.routeId] ?? 0
      : 0;
    return {
      ...definition,
      completions,
      playable: false,
      status: getAtlasPostcardStatus(state, definition, completions)
    };
  });
}

export function getDockPostcardSummary(state: GameState): {
  readonly rememberedRoutePostcards: number;
  readonly discoveredRoutePostcards: number;
  readonly greenlinePreviewRevealed: boolean;
  readonly horizonOpacity: number;
} {
  const postcards = getAtlasPostcardStates(state);
  const routePostcards = postcards.filter((postcard) => postcard.routeId);
  const discoveredRoutePostcards = routePostcards.filter(
    (postcard) => postcard.status !== "undiscovered"
  ).length;
  const rememberedRoutePostcards = routePostcards.filter(
    (postcard) => postcard.status === "remembered"
  ).length;
  const greenlinePreviewRevealed = postcards.some(
    (postcard) =>
      postcard.id === "atlas_tier_1_greenline_postcard" &&
      postcard.status === "locked-preview"
  );
  const horizonOpacity = Math.min(
    0.72,
    0.18 +
      discoveredRoutePostcards * 0.07 +
      (greenlinePreviewRevealed ? 0.04 : 0)
  );

  return {
    rememberedRoutePostcards,
    discoveredRoutePostcards,
    greenlinePreviewRevealed,
    horizonOpacity
  };
}

export function getAtlasPostcardStatus(
  state: GameState,
  definition: AtlasPostcardDefinition,
  completions = definition.routeId
    ? state.prestige.lifetimeRouteCompletions[definition.routeId] ?? 0
    : 0
): AtlasPostcardStatus {
  if (definition.lockedPreview) {
    return hasCompletedFirstWatershed(state)
      ? "locked-preview"
      : "undiscovered";
  }
  if (!definition.routeId) return "undiscovered";
  if (completions > 0) return "remembered";
  if (state.discoveries.includes(definition.routeId)) return "discovered";
  return "undiscovered";
}

export function getPostcardRouteLabel(routeId: RouteId | null): string {
  if (!routeId) return "Future route";
  const routeIndex = ROUTE_ORDER.indexOf(routeId);
  const route = ROUTES[routeId];
  return `${route.glyph || `R0${routeIndex + 1}`} - ${route.name}`;
}

export function getPostcardStatusLabel(status: AtlasPostcardStatus): string {
  switch (status) {
    case "remembered":
      return "Remembered";
    case "discovered":
      return "Discovered";
    case "locked-preview":
      return "Locked preview";
    case "undiscovered":
      return "Undiscovered";
  }
}

function hasCompletedFirstWatershed(state: GameState): boolean {
  return (
    state.prestige.watershed.lifetimeMarks > 0 ||
    state.prestige.watershed.generation > 0
  );
}
