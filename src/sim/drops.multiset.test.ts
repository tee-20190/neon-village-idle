import { afterEach, describe, expect, it, vi } from "vitest";
import type { DropInstance, GameState } from "./types";
import type { SetDefinition } from "../content/dropDefinitions";

describe("drop modifier multi-set cap", () => {
  afterEach(() => {
    vi.doUnmock("../content/dropDefinitions");
    vi.resetModules();
  });

  it("caps total set bonuses at 12 across multiple active sets", async () => {
    vi.resetModules();
    vi.doMock("../content/dropDefinitions", async (importActual) => {
      const actual =
        await importActual<typeof import("../content/dropDefinitions")>();
      const overflowingSets: SetDefinition[] = [
        {
          id: "canal_memory",
          name: "Canal Memory",
          pieceDefIds: ["canal_memory_lens", "canal_spool_kit"],
          bonusChannel: "route_yield",
          bonusValuePerPiece: 10,
          flavor: "test"
        },
        {
          id: "lantern_memory",
          name: "Lantern Memory",
          pieceDefIds: ["canal_memory_lens", "lantern_receipt_charm"],
          bonusChannel: "major_expedition_prep",
          bonusValuePerPiece: 10,
          flavor: "test"
        },
        {
          id: "spool_memory",
          name: "Spool Memory",
          pieceDefIds: ["canal_spool_kit", "lantern_receipt_charm"],
          bonusChannel: "supply_refund_chance",
          bonusValuePerPiece: 10,
          flavor: "test"
        }
      ];

      return {
        ...actual,
        getAllSetDefinitions: () => overflowingSets
      };
    });

    const { getActiveDropModifiers } = await import("./drops");
    const modifiers = getActiveDropModifiers(makeThreePieceState());

    expect(modifiers.totalSetBonus).toBe(12);
    expect(
      Object.values(modifiers.setBonusByChannel).reduce(
        (sum, value) => sum + value,
        0
      )
    ).toBe(12);
  });
});

function makeThreePieceState(): GameState {
  return {
    drops: {
      inventory: [
        makeDrop(1, "canal_memory_lens"),
        makeDrop(2, "canal_spool_kit"),
        makeDrop(3, "lantern_receipt_charm")
      ],
      equipped: {
        lens: 1,
        kit: 2,
        charm: 3
      },
      pity: {
        routeReturnsSinceRare: 0,
        nextGuaranteedRareAt: 20,
        unlockGuaranteeFired: true
      },
      discoveredDefs: [
        "canal_memory_lens",
        "canal_spool_kit",
        "lantern_receipt_charm"
      ],
      unlocked: true,
      nextInstanceId: 4
    }
  } as GameState;
}

function makeDrop(instanceId: number, defId: string): DropInstance {
  return {
    instanceId,
    defId,
    rolledRarity: "rare",
    rolledModifierValue: 1,
    refinementLevel: 0,
    acquiredAt: 0,
    acquiredRoute: "market_alley_ruins"
  };
}
