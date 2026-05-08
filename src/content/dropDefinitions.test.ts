import { describe, expect, it } from "vitest";
import { ROUTE_ORDER } from "./expeditionRoutes";
import {
  DROP_TABLES,
  getAllDropDefinitions,
  getAllSetDefinitions,
  getDropDefinition,
  getRarityValueRange,
  getSetDefinition
} from "./dropDefinitions";

describe("drop definition taxonomy", () => {
  it("looks up drop and set definitions by id", () => {
    expect(getDropDefinition("silt_glass_lens")).toMatchObject({
      id: "silt_glass_lens",
      slot: "lens",
      baseRarity: "common"
    });
    expect(getSetDefinition("canal_memory")).toMatchObject({
      id: "canal_memory",
      pieceDefIds: ["canal_memory_lens", "canal_spool_kit"]
    });
  });

  it("returns undefined for unknown definition ids", () => {
    expect(getDropDefinition("missing_drop")).toBeUndefined();
    expect(getSetDefinition("missing_set")).toBeUndefined();
  });

  it("keeps rarity value ranges centralized and bounded", () => {
    expect(getRarityValueRange("common")).toEqual([1, 3]);
    expect(getRarityValueRange("uncommon")).toEqual([2, 5]);
    expect(getRarityValueRange("rare")).toEqual([4, 6]);
    expect(getRarityValueRange("epic")).toEqual([5, 7]);
    expect(getRarityValueRange("legendary")).toEqual([6, 8]);
  });

  it("defines starter route tables for every route", () => {
    const knownDropIds = new Set(getAllDropDefinitions().map((drop) => drop.id));

    for (const routeId of ROUTE_ORDER) {
      const table = DROP_TABLES.get(routeId);

      expect(table?.baseChance).toBeGreaterThan(0);
      expect(table?.baseChance).toBeLessThanOrEqual(1);
      expect(table?.rarityWeights).toEqual({
        common: 52,
        uncommon: 28,
        rare: 14,
        epic: 5,
        legendary: 1
      });
      expect(table?.weights).toHaveLength(6);
      expect(
        table?.weights.every(
          (entry) => knownDropIds.has(entry.defId) && entry.weight > 0
        )
      ).toBe(true);
    }
  });

  it("exports one starter set that references existing starter drops", () => {
    const drops = getAllDropDefinitions();
    const sets = getAllSetDefinitions();
    const knownDropIds = new Set(drops.map((drop) => drop.id));

    expect(sets).toHaveLength(1);
    expect(
      sets[0].pieceDefIds.every((defId) => knownDropIds.has(defId))
    ).toBe(true);
  });

  it("ships exactly six starter drops with the required slot and rarity coverage", () => {
    const drops = getAllDropDefinitions();
    const rarities = new Set(drops.map((drop) => drop.baseRarity));

    expect(drops).toHaveLength(6);
    expect(rarities).toEqual(
      new Set(["common", "uncommon", "rare", "epic", "legendary"])
    );
    expect(drops.filter((drop) => drop.slot === "lens")).toHaveLength(2);
    expect(drops.filter((drop) => drop.slot === "kit")).toHaveLength(2);
    expect(drops.filter((drop) => drop.slot === "charm")).toHaveLength(2);
  });

  it("defines Canal Memory as the single two-piece starter set", () => {
    expect(getAllSetDefinitions()).toEqual([
      {
        id: "canal_memory",
        name: "Canal Memory",
        pieceDefIds: ["canal_memory_lens", "canal_spool_kit"],
        bonusChannel: "route_yield",
        bonusValuePerPiece: 3,
        flavor:
          "Matched canal keepsakes make the crew better at reading what the rain left behind."
      }
    ]);
  });

  it("keeps starter modifier ranges inside the rarity table", () => {
    for (const drop of getAllDropDefinitions()) {
      const [min, max] = drop.modifierValueRange;
      const [rarityMin, rarityMax] = getRarityValueRange(drop.baseRarity);

      expect(min).toBeGreaterThanOrEqual(rarityMin);
      expect(max).toBeLessThanOrEqual(rarityMax);
      expect(max).toBeLessThanOrEqual(8);
    }
  });

  it("keeps names and flavor diegetic instead of casino-coded", () => {
    const forbiddenWords = [
      "casino",
      "jackpot",
      "loot",
      "slot machine",
      "gamble",
      "gacha",
      "drop rate"
    ];
    const copy = getAllDropDefinitions()
      .flatMap((drop) => [drop.name, drop.flavor])
      .join(" ")
      .toLowerCase();

    for (const word of forbiddenWords) {
      expect(copy).not.toContain(word);
    }
  });
});
