import { describe, expect, it } from "vitest";

import {
  completeRoute,
  initialState,
  startRoute
} from "./engine";
import {
  countUnreadLogEntries,
  deriveDocumentTitle,
  tickerEventTag,
  tickerEventTagLabel
} from "./sessionSignals";

describe("session signal helpers", () => {
  it("counts unread log entries since the last ticker look", () => {
    const log = initialState().log;
    const firstSeen = log[0].id;
    const withMore = [
      ...log,
      { id: "a", kind: "action" as const, text: "Hand Crank pulled 1 time.", t: 1 },
      { id: "b", kind: "milestone" as const, text: "10-pull snack milestone filed.", t: 2 }
    ];

    expect(countUnreadLogEntries(withMore, firstSeen)).toBe(2);
    expect(countUnreadLogEntries(withMore, "b")).toBe(0);
    expect(countUnreadLogEntries(withMore, "missing")).toBe(withMore.length);
  });

  it("derives title states for idle, route-ready, route-returned, expedition-ready, and unread counts", () => {
    const idle = { ...initialState(), hasSeenTitle: true };
    expect(deriveDocumentTitle(idle)).toBe("Idle - What Turns Above");

    const routeReady = {
      ...idle,
      r: { ...idle.r, scrap: 35, power: 4 }
    };
    expect(deriveDocumentTitle(routeReady, 3)).toBe(
      "(3) Route ready - What Turns Above"
    );

    const routeReturned = completeRoute(startRoute(routeReady, "sump_dive"));
    expect(deriveDocumentTitle(routeReturned)).toBe(
      "Route returned - What Turns Above"
    );

    const expeditionReady = {
      ...routeReturned,
      r: {
        ...routeReturned.r,
        charge: 500,
        height: 200,
        insight: 50
      }
    };
    expect(deriveDocumentTitle(expeditionReady)).toBe(
      "Major Expedition ready - What Turns Above"
    );
  });

  it("adds text event tags for route, milestone, drop, ascend, action, and system rows", () => {
    expect(tickerEventTag(null)).toBe("system");
    expect(
      tickerEventTag({
        id: "route",
        kind: "action",
        text: "Sump Salvage Dive returned with +12 Height.",
        t: 1
      })
    ).toBe("route");
    expect(tickerEventTagLabel({ id: "drop", kind: "drop", text: "Drop found.", t: 1 })).toBe(
      "DROP"
    );
    expect(tickerEventTag({ id: "m", kind: "milestone", text: "Ready.", t: 1 })).toBe(
      "milestone"
    );
    expect(tickerEventTag({ id: "a", kind: "ascend", text: "Major Expedition.", t: 1 })).toBe(
      "ascend"
    );
    expect(tickerEventTag({ id: "x", kind: "action", text: "Crank.", t: 1 })).toBe(
      "action"
    );
  });
});
