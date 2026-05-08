import { ROUTE_ORDER, ROUTES } from "../content/expeditionRoutes";
import { WORLD_POSTCARD_DEFINITIONS } from "../content/worldEvidence";
import type { GameState, RouteId, WorldPostcardId } from "../sim/types";

export type AtlasPostcardStatus =
  | "undiscovered"
  | "discovered"
  | "remembered"
  | "locked-preview"
  | "acknowledged"
  | "featured";

export type AtlasPostcardId = WorldPostcardId;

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

export const ATLAS_POSTCARD_DEFINITIONS: readonly AtlasPostcardDefinition[] =
  WORLD_POSTCARD_DEFINITIONS;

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
  const discoveredRoutePostcards = routePostcards.filter((postcard) =>
    isDiscoveredPostcardStatus(postcard.status)
  ).length;
  const rememberedRoutePostcards = routePostcards.filter(
    (postcard) =>
      postcard.status === "remembered" ||
      postcard.status === "acknowledged" ||
      postcard.status === "featured"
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
  if (state.worldEvidence.featuredPostcardId === definition.id) {
    return "featured";
  }
  if (state.worldEvidence.acknowledgedPostcardIds.includes(definition.id)) {
    return "acknowledged";
  }
  if (state.worldEvidence.discoveredPostcardIds.includes(definition.id)) {
    return definition.lockedPreview ? "locked-preview" : "remembered";
  }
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
    case "featured":
      return "Featured";
    case "acknowledged":
      return "Acknowledged";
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

function isDiscoveredPostcardStatus(status: AtlasPostcardStatus): boolean {
  return status !== "undiscovered";
}

function hasCompletedFirstWatershed(state: GameState): boolean {
  return (
    state.prestige.watershed.lifetimeMarks > 0 ||
    state.prestige.watershed.generation > 0
  );
}
