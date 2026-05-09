import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createInitialGameState } from "../sim/core";
import type { CompanionInstance, GameState } from "../sim/types";
import { CompanionHabitatPanel } from "./CompanionHabitatPanel";

describe("CompanionHabitatPanel", () => {
  it("renders the locked text-only placeholder before companions unlock", () => {
    renderHabitat(createInitialGameState(0));

    expect(screen.getByLabelText("Companion Habitat")).toBeTruthy();
    expect(screen.getByText("Habitat quiet")).toBeTruthy();
    expect(screen.getByText("TEXT-ONLY SURFACE")).toBeTruthy();
    expect(screen.getByText(/Remembered Rows opens this habitat/)).toBeTruthy();
    expect(document.querySelector("img")).toBeNull();
  });

  it("renders displayed slots, reveal queue, codex rows, and click handlers", () => {
    const handlers = makeHandlers();
    const game = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote"),
      makeCompanion(3, "companion.cinder_wisp")
    ]);

    const { container } = renderHabitat(game, handlers);

    expect(handlers.onCompanionRevealEvent).toHaveBeenCalledWith(1);
    expect(screen.getByText("New companions")).toBeTruthy();
    expect(
      container.querySelectorAll(
        '[data-region="reveal-card"][data-card-type="companion"]'
      )
    ).toHaveLength(3);
    expect(
      container.querySelector(
        '[data-region="reveal-card"][data-card-rarity="common"]'
      )
    ).toBeTruthy();
    expect(
      screen.getAllByText("A leaf-bright visitor that keeps returning to warm rows.")
        .length
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("Rowan Sprout").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Dock Mote").length).toBeGreaterThan(0);
    expect(screen.getByText("3 companions")).toBeTruthy();
    expect(screen.getByText("3/12")).toBeTruthy();
    expect(screen.getAllByText("Undiscovered").length).toBe(9);
    expect(screen.getAllByText("Commons Plaza habitat trace waiting.").length)
      .toBeGreaterThan(0);
    expect(document.querySelector("img")).toBeNull();

    fireEvent.click(screen.getAllByRole("button", { name: "Seen" })[0]);
    expect(handlers.onAcknowledgeReveal).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByRole("button", { name: "Mark all seen" }));
    expect(handlers.onAcknowledgeAllReveals).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Dock Mote/ }));
    expect(handlers.onSelectCompanion).toHaveBeenCalledWith(2);

    fireEvent.click(screen.getAllByRole("button", { name: "Display" })[0]);
    expect(handlers.onDisplayCompanion).toHaveBeenCalledWith(2, 0);

    fireEvent.click(screen.getByRole("button", { name: "Clear slot" }));
    expect(handlers.onRemoveDisplayedCompanion).toHaveBeenCalledWith(0);

    fireEvent.click(
      screen.getByRole("button", { name: "Glowhouse habitat" })
    );
    expect(handlers.onSelectHabitat).toHaveBeenCalledWith("glowhouse");
  });

  it("marks the text-only companion surface when reduced motion is enabled", () => {
    const { container } = renderHabitat(
      withCompanions([makeCompanion(1, "companion.rowan_sprout")]),
      makeHandlers(),
      true
    );

    const habitat = container.querySelector(".companion-habitat");
    expect(habitat?.classList.contains("reduced-motion")).toBe(true);
    expect(habitat?.getAttribute("data-reduced-motion")).toBe("true");
  });
});

function renderHabitat(
  game: GameState,
  handlers = makeHandlers(),
  reducedMotion = false
) {
  return render(
    <CompanionHabitatPanel
      game={game}
      onSelectCompanion={handlers.onSelectCompanion}
      onDisplayCompanion={handlers.onDisplayCompanion}
      onRemoveDisplayedCompanion={handlers.onRemoveDisplayedCompanion}
      onSelectHabitat={handlers.onSelectHabitat}
      onAcknowledgeReveal={handlers.onAcknowledgeReveal}
      onAcknowledgeAllReveals={handlers.onAcknowledgeAllReveals}
      onCompanionRevealEvent={handlers.onCompanionRevealEvent}
      reducedMotion={reducedMotion}
    />
  );
}

function makeHandlers() {
  return {
    onSelectCompanion: vi.fn(),
    onDisplayCompanion: vi.fn(),
    onRemoveDisplayedCompanion: vi.fn(),
    onSelectHabitat: vi.fn(),
    onAcknowledgeReveal: vi.fn(),
    onAcknowledgeAllReveals: vi.fn(),
    onCompanionRevealEvent: vi.fn()
  };
}

function withCompanions(companions: CompanionInstance[]): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    companions: {
      ...state.companions,
      unlocked: true,
      inventory: companions,
      discoveredDefs: Array.from(new Set(companions.map((item) => item.defId))),
      displayed: [1, null, null],
      nextInstanceId: companions.length + 1
    }
  };
}

function makeCompanion(
  instanceId: number,
  defId: string
): CompanionInstance {
  return {
    instanceId,
    defId,
    bondXp: 0,
    bondLevel: 0,
    discoveredAt: instanceId * 100,
    discoveredFromRoute: "market_alley_ruins",
    lastBondedAt: null
  };
}
