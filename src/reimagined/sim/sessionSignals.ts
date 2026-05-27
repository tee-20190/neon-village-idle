import { ROUTE_ORDER } from "./content";
import {
  canAscend,
  canStartRoute,
  shouldSurfaceRouteReturnNotice
} from "./engine";
import type { GameState, LogEntry } from "./types";

export type TickerEventTag =
  | "route"
  | "drop"
  | "milestone"
  | "ascend"
  | "action"
  | "system";

export function countUnreadLogEntries(
  log: LogEntry[],
  lastSeenLogId: string | null
): number {
  if (log.length === 0) return 0;
  if (!lastSeenLogId) return log.length;
  const seenIndex = log.findIndex((entry) => entry.id === lastSeenLogId);
  if (seenIndex < 0) return log.length;
  return Math.max(0, log.length - seenIndex - 1);
}

export function tickerEventTag(entry: LogEntry | null): TickerEventTag {
  if (!entry) return "system";
  if (entry.text.includes(" returned with ") || entry.text.includes(" departed for ")) {
    return "route";
  }
  if (entry.kind === "drop") return "drop";
  if (entry.kind === "milestone") return "milestone";
  if (entry.kind === "ascend") return "ascend";
  if (entry.kind === "action") return "action";
  return "system";
}

export function tickerEventTagLabel(entry: LogEntry | null): string {
  return tickerEventTag(entry).toUpperCase();
}

export function deriveDocumentTitle(
  state: GameState,
  unreadEventCount = 0
): string {
  const unreadPrefix = unreadEventCount > 0 ? `(${unreadEventCount}) ` : "";
  return `${unreadPrefix}${deriveDocumentTitleStatus(state)} - What Turns Above`;
}

export function deriveDocumentTitleStatus(state: GameState): string {
  if (!state.hasSeenTitle) return "Idle";
  if (canAscend(state)) return "Major Expedition ready";
  if (
    state.lastRouteReturn &&
    state.lastRouteReturn.filedAtCycle === state.cycle &&
    shouldSurfaceRouteReturnNotice(state)
  ) {
    return "Route returned";
  }
  if (ROUTE_ORDER.some((routeId) => canStartRoute(state, routeId))) {
    return "Route ready";
  }
  return "Idle";
}
