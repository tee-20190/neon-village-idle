import { afterEach, describe, expect, it, vi } from "vitest";
import { createInitialGameState } from "./core";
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
          id: "canal_silt",
          name: "Canal Silt",
          pieceDefIds: ["drop.silt_glass", "drop.canal_spool"],
          bonusChannel: "route_yield",
          bonusValuePerPiece: 10,
          flavor: "test"
        },
        {
          id: "lantern_watch",
          name: "Lantern Watch",
          pieceDefIds: ["drop.silt_glass", "drop.pebble_knot"],
          bonusChannel: "major_expedition_prep",
          bonusValuePerPiece: 10,
          flavor: "test"
        },
        {
          id: "hatch_dust",
          name: "Hatch Dust",
          pieceDefIds: ["drop.canal_spool", "drop.pebble_knot"],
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
  const state = createInitialGameState(0);
  return {
    ...state,
    drops: {
      ...state.drops,
      inventory: [
        makeDrop(1, "drop.silt_glass"),
        makeDrop(2, "drop.canal_spool"),
        makeDrop(3, "drop.pebble_knot")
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
        "drop.silt_glass",
        "drop.canal_spool",
        "drop.pebble_knot"
      ],
      unlocked: true,
      nextInstanceId: 4,
      locker: {
        selectedInstanceId: null,
        acknowledgedInstanceIds: [],
        lastRevealInstanceId: null
      }
    }
  };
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
