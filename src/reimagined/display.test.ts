import { describe, expect, it } from "vitest";

import { deriveStageProgressSurface, rarityBadgeLabel } from "./display";
import { initialState, startRoute } from "./sim/engine";

describe("display helpers", () => {
  it("formats rarity badges as text labels instead of color-only state", () => {
    expect(rarityBadgeLabel("common")).toBe("RARITY: Common");
    expect(rarityBadgeLabel("uncommon")).toBe("RARITY: Uncommon");
    expect(rarityBadgeLabel("rare")).toBe("RARITY: Rare");
    expect(rarityBadgeLabel("exotic")).toBe("RARITY: Exotic");
  });

  it("derives a Stage Progress surface with current blocker text", () => {
    const fresh = deriveStageProgressSurface(initialState());

    expect(fresh.totalCount).toBeGreaterThan(0);
    expect(fresh.currentBlocker).toContain("Sump Salvage Dive");
    expect(fresh.currentBlocker).toContain("needs 35 Scrap, 4 Power");
    expect(fresh.currentBlocker).not.toContain("launch cost");
    expect(fresh.sections.map((section) => section.label)).toEqual([
      "Routes",
      "Projects",
      "Resets"
    ]);

    const active = deriveStageProgressSurface(
      startRoute(
        {
          ...initialState(),
          r: { ...initialState().r, scrap: 100, power: 20 }
        },
        "sump_dive"
      )
    );

    expect(active.activeCount).toBe(1);
    expect(active.currentBlocker).toContain("active now");
  });
});
