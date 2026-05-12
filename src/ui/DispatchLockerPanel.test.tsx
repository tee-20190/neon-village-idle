import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createInitialGameState } from "../sim/core";
import type { DropInstance, GameState } from "../sim/types";
import { DispatchLockerPanel } from "./DispatchLockerPanel";

describe("DispatchLockerPanel", () => {
  it("renders the locked visual locker shell before drops unlock", () => {
    const { container } = renderLocker(createInitialGameState(0));

    expect(screen.getByLabelText("Dispatch Locker")).toBeTruthy();
    expect(
      screen.getByText("Flooded Server Farm opens this shelf after the crew proves the route.")
    ).toBeTruthy();
    expect(container.querySelector('[data-region="root"]')).toBeTruthy();
    expect(container.querySelector('[data-region="frame"]')).toBeTruthy();
    expect(container.querySelector('[data-region="lantern-bulb"]')).toBeTruthy();
    expect(container.querySelectorAll('[data-region="equipped-pedestal"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-region="inventory-cubby"]')).toHaveLength(24);
    expect(container.querySelectorAll('[data-region="set-row"]').length).toBeGreaterThan(0);
    expect(container.querySelector('[data-region="chalkboard-pity"]')).toBeTruthy();
    expect(screen.queryByText("TEXT PLACEHOLDER")).toBeNull();
  });

  it("renders empty unlocked locker state", () => {
    const { container } = renderLocker({
      ...createInitialGameState(0),
      drops: {
        ...createInitialGameState(0).drops,
        unlocked: true
      }
    });

    expect(screen.getByText("0 / 24 stowed")).toBeTruthy();
    expect(screen.getByText("Routes are ready. No route find has come home yet.")).toBeTruthy();
    expect(
      Array.from(container.querySelectorAll('[data-region="equipped-pedestal"]')).every(
        (node) => node.getAttribute("data-equipped") === "false"
      )
    ).toBe(true);
    expect(
      Array.from(container.querySelectorAll('[data-region="inventory-cubby"]')).every(
        (node) => node.getAttribute("data-occupied") === "false"
      )
    ).toBe(true);
  });

  it("renders inventory, reveal queue, and calls locker click handlers", () => {
    const handlers = makeHandlers();
    const game = withSelectedDrop(withDrops([
      makeDrop(1, "drop.silt_glass", "common", 2),
      makeDrop(2, "drop.canal_spool", "uncommon", 4),
      makeDrop(3, "drop.pebble_knot", "rare", 5)
    ]), 2);

    const { container } = renderLocker(game, handlers);

    expect(handlers.onDropRevealEvent).toHaveBeenCalledWith(1);
    expect(screen.getByText("New route finds")).toBeTruthy();
    expect(screen.getAllByText("Silt Glass").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Canal Spool").length).toBeGreaterThan(0);
    expect(screen.getAllByText("+2% supply refund chance").length).toBeGreaterThan(0);
    expect(screen.queryByText("+4 supply return")).toBeNull();
    expect(screen.getByText("3 / 24 stowed")).toBeTruthy();
    expect(
      container.querySelectorAll('[data-region="reveal-card"][data-card-type="drop"]')
    ).toHaveLength(3);
    expect(
      container.querySelector(
        '[data-region="reveal-card"][data-card-rarity="common"]'
      )
    ).toBeTruthy();
    expect(screen.getByText("Clouded canal glass makes faded salvage marks easier to trust."))
      .toBeTruthy();
    expect(screen.getByText("Canal Silt - 1/4")).toBeTruthy();
    expect(container.querySelectorAll('[data-region="inventory-cubby"]')).toHaveLength(24);
    expect(container.querySelectorAll('[data-region="inventory-cubby"][data-occupied="true"]')).toHaveLength(3);
    expect(
      container.querySelector(
        '[data-region="inventory-cubby"][data-instance-id="2"] [data-region="drop-icon"][data-drop-id="drop.canal_spool"][data-drop-icon-state="asset"] img'
      )
    ).toBeTruthy();
    expect(
      container.querySelector(
        '[data-region="reveal-card"] [data-region="drop-icon"][data-drop-icon-size="hero"][data-drop-icon-state="asset"]'
      )
    ).toBeTruthy();

    const selectedCubby = container.querySelector(
      '[data-region="inventory-cubby"][data-instance-id="2"]'
    );
    expect(selectedCubby?.getAttribute("data-slot")).toBe("kit");
    expect(selectedCubby?.getAttribute("data-rarity")).toBe("uncommon");
    expect(selectedCubby?.getAttribute("data-selected")).toBe("true");

    fireEvent.click(screen.getAllByRole("button", { name: "Seen" })[0]);
    expect(handlers.onAcknowledgeReveal).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByRole("button", { name: "Mark all seen" }));
    expect(handlers.onAcknowledgeAllReveals).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Stowed: Canal Spool" }));
    expect(handlers.onSelectDrop).toHaveBeenCalledWith(2);

    fireEvent.click(screen.getAllByRole("button", { name: "Equip Kit" })[0]);
    expect(handlers.onEquipDrop).toHaveBeenCalledWith(2);
  });

  it("renders equipped and selected detail state", () => {
    const game = withDrops([
      makeDrop(1, "drop.silt_glass", "common", 2),
      makeDrop(2, "drop.canal_spool", "uncommon", 4),
      makeDrop(3, "drop.pebble_knot", "rare", 5)
    ]);

    const { container } = renderLocker({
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

    expect(screen.getByText("Selected find")).toBeTruthy();
    expect(screen.getAllByText("Canal Spool").length).toBeGreaterThan(0);
    expect(screen.getAllByText("+2% supply refund chance").length).toBeGreaterThan(0);
    expect(screen.queryByText("+4 supply return")).toBeNull();
    expect(screen.getAllByText("Equipped").length).toBeGreaterThan(0);
    expect(screen.queryByText("New route finds")).toBeNull();
    expect(
      container.querySelector(
        '[data-region="equipped-pedestal"][data-slot="lens"][data-equipped="true"]'
      )
    ).toBeTruthy();
    expect(
      container.querySelector(
        '[data-region="equipped-pedestal"][data-slot="kit"][data-equipped="true"]'
      )
    ).toBeTruthy();
    expect(
      container.querySelector(
        '[data-region="equipped-pedestal"][data-slot="charm"][data-equipped="false"]'
      )
    ).toBeTruthy();
    expect(
      container.querySelector(
        '[data-region="equipped-pedestal"][data-slot="kit"] [data-region="drop-icon"][data-drop-id="drop.canal_spool"][data-drop-icon-state="asset"]'
      )
    ).toBeTruthy();
    expect(
      container.querySelector(
        '.locker-detail [data-region="drop-icon"][data-drop-id="drop.canal_spool"][data-drop-icon-size="detail"]'
      )
    ).toBeTruthy();
    expect(
      container.querySelector(
        '[data-region="equipped-pedestal"][data-slot="charm"] [data-region="drop-icon"]'
      )
    ).toBeNull();
  });

  it("marks the visual locker when explicit reduced motion is enabled", () => {
    const { container } = renderLocker(
      withDrops([makeDrop(1, "drop.silt_glass", "common", 2)]),
      makeHandlers(),
      true
    );

    const locker = container.querySelector(".dispatch-locker");
    expect(locker?.classList.contains("reduced-motion")).toBe(true);
    expect(locker?.getAttribute("data-reduced-motion")).toBe("true");
    expect(container.querySelector('[data-region="root"]')).toBeTruthy();
    expect(container.querySelector('[data-region="inventory-grid"]')).toBeTruthy();
  });
});

function renderLocker(
  game: GameState,
  handlers = makeHandlers(),
  reducedMotion = false
) {
  return render(
    <DispatchLockerPanel
      game={game}
      onSelectDrop={handlers.onSelectDrop}
      onEquipDrop={handlers.onEquipDrop}
      onAcknowledgeReveal={handlers.onAcknowledgeReveal}
      onAcknowledgeAllReveals={handlers.onAcknowledgeAllReveals}
      onDropRevealEvent={handlers.onDropRevealEvent}
      reducedMotion={reducedMotion}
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

function withSelectedDrop(game: GameState, selectedInstanceId: number): GameState {
  return {
    ...game,
    drops: {
      ...game.drops,
      locker: {
        ...game.drops.locker,
        selectedInstanceId
      }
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
