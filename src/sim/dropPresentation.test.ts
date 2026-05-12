import { describe, expect, it } from "vitest";
import { getDropPresentationCopy } from "./dropPresentation";
import type { DropInstance } from "./types";

const FORBIDDEN_COPY = [
  "casino",
  "jackpot",
  "loot",
  "slot machine",
  "gamble",
  "gacha",
  "drop rate"
];

describe("drop presentation copy", () => {
  it("builds cozy route-find copy for common, uncommon, and rare finds", () => {
    const copies = [
      makeDrop(1, "drop.silt_glass", "common", 2),
      makeDrop(2, "drop.canal_spool", "uncommon", 4),
      makeDrop(3, "drop.pebble_knot", "rare", 5)
    ].map((drop) => getDropPresentationCopy(drop));

    expect(copies).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Silt Glass",
          rarityLabel: "Common",
          slotLabel: "Lens",
          originName: "Market Alley Ruins",
          setName: "Canal Silt",
          modifierLabel: "+0.2% route yield"
        }),
        expect.objectContaining({
          title: "Canal Spool",
          rarityLabel: "Uncommon",
          slotLabel: "Kit",
          modifierLabel: "+2% supply refund chance"
        }),
        expect.objectContaining({
          title: "Pebble Knot",
          rarityLabel: "Rare",
          slotLabel: "Charm",
          modifierLabel: "2.5% condition relief"
        })
      ])
    );
  });

  it("keeps route-find copy out of casino language", () => {
    const copy = [
      getDropPresentationCopy(makeDrop(1, "drop.silt_glass", "common", 2)),
      getDropPresentationCopy(makeDrop(2, "drop.canal_spool", "uncommon", 4)),
      getDropPresentationCopy(makeDrop(3, "drop.pebble_knot", "rare", 5))
    ]
      .flatMap((entry) =>
        entry
          ? [entry.title, entry.revealBody, entry.detailLine, entry.returnNote]
          : []
      )
      .join(" ")
      .toLowerCase();

    for (const word of FORBIDDEN_COPY) {
      expect(copy).not.toContain(word);
    }
  });

  it("returns null for unknown definitions", () => {
    expect(
      getDropPresentationCopy(makeDrop(1, "missing_drop", "common", 1))
    ).toBeNull();
  });
});

function makeDrop(
  instanceId: number,
  defId: string,
  rarity: DropInstance["rolledRarity"],
  value: number
): DropInstance {
  return {
    instanceId,
    defId,
    rolledRarity: rarity,
    rolledModifierValue: value,
    refinementLevel: 0,
    acquiredAt: instanceId * 100,
    acquiredRoute: "market_alley_ruins"
  };
}
