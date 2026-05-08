import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createInitialGameState } from "../sim/core";
import type { DropInstance, GameState } from "../sim/types";
import { DispatchLockerPanel } from "./DispatchLockerPanel";

describe("DispatchLockerPanel", () => {
  it("renders the locked text-only placeholder before drops unlock", () => {
    renderLocker(createInitialGameState(0));

    expect(screen.getByLabelText("Dispatch Locker")).toBeTruthy();
    expect(screen.getByText("Locked")).toBeTruthy();
    expect(screen.getByText("TEXT PLACEHOLDER")).toBeTruthy();
    expect(document.querySelector("img")).toBeNull();
  });

  it("renders empty unlocked locker state", () => {
    renderLocker({
      ...createInitialGameState(0),
      drops: {
        ...createInitialGameState(0).drops,
        unlocked: true
      }
    });

    expect(screen.getByText("Drops and reveals")).toBeTruthy();
    expect(screen.getByText("Routes are ready. No drop has come home yet.")).toBeTruthy();
  });

  it("renders inventory, reveal queue, and calls text-only click handlers", () => {
    const handlers = makeHandlers();
    const game = withDrops([
      makeDrop(1, "drop.silt_glass", "common", 2),
      makeDrop(2, "drop.canal_spool", "uncommon", 4),
      makeDrop(3, "drop.pebble_knot", "rare", 5)
    ]);

    renderLocker(game, handlers);

    expect(handlers.onDropRevealEvent).toHaveBeenCalledWith(1);
    expect(screen.getByText("New route finds")).toBeTruthy();
    expect(screen.getAllByText("Silt Glass").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Canal Spool").length).toBeGreaterThan(0);
    expect(screen.getByText("3 drops")).toBeTruthy();
    expect(document.querySelector("img")).toBeNull();

    fireEvent.click(screen.getAllByRole("button", { name: "Seen" })[0]);
    expect(handlers.onAcknowledgeReveal).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByRole("button", { name: "Mark all seen" }));
    expect(handlers.onAcknowledgeAllReveals).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByRole("button", { name: "Equip Kit" })[0]);
    expect(handlers.onEquipDrop).toHaveBeenCalledWith(2);
  });

  it("renders equipped and selected detail state", () => {
    const game = withDrops([
      makeDrop(1, "drop.silt_glass", "common", 2),
      makeDrop(2, "drop.canal_spool", "uncommon", 4),
      makeDrop(3, "drop.pebble_knot", "rare", 5)
    ]);

    renderLocker({
      ...game,
      drops: {
        ...game.drops,
        equipped: {
          lens: 1,
          kit: 2,
          charm: null
        },
        locker: {
          ...game.drops.locker,
          selectedInstanceId: 2,
          acknowledgedInstanceIds: [1, 2, 3]
        }
      }
    });

    expect(screen.getByText("Selected drop")).toBeTruthy();
    expect(screen.getAllByText("Canal Spool").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Equipped").length).toBeGreaterThan(0);
    expect(screen.queryByText("New route finds")).toBeNull();
  });
});

function renderLocker(game: GameState, handlers = makeHandlers()) {
  render(
    <DispatchLockerPanel
      game={game}
      onSelectDrop={handlers.onSelectDrop}
      onEquipDrop={handlers.onEquipDrop}
      onAcknowledgeReveal={handlers.onAcknowledgeReveal}
      onAcknowledgeAllReveals={handlers.onAcknowledgeAllReveals}
      onDropRevealEvent={handlers.onDropRevealEvent}
    />
  );
}

function makeHandlers() {
  return {
    onSelectDrop: vi.fn(),
    onEquipDrop: vi.fn(),
    onAcknowledgeReveal: vi.fn(),
    onAcknowledgeAllReveals: vi.fn(),
    onDropRevealEvent: vi.fn()
  };
}

function withDrops(drops: DropInstance[]): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    drops: {
      ...state.drops,
      inventory: drops,
      discoveredDefs: Array.from(new Set(drops.map((drop) => drop.defId))),
      unlocked: true,
      nextInstanceId: drops.length + 1
    }
  };
}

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
