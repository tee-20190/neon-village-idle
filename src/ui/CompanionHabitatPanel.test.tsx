import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createInitialGameState } from "../sim/core";
import type { CompanionInstance, GameState } from "../sim/types";
import { CompanionHabitatPanel } from "./CompanionHabitatPanel";

describe("CompanionHabitatPanel", () => {
  it("renders the locked visual habitat shell before companions unlock", () => {
    const { container } = renderHabitat(createInitialGameState(0));

    const root = container.querySelector('[data-region="root"]');
    expect(root?.classList.contains("habitat-panel")).toBe(true);
    expect(root?.getAttribute("data-habitat-state")).toBe("idle");
    expect(container.querySelector('[data-region="frame"]')).toBeTruthy();
    expect(container.querySelectorAll('[data-region="perch"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-region="codex-cell"]')).toHaveLength(30);
    expect(container.querySelector('[data-region="completion-strip"]')).toBeTruthy();
    expect(container.querySelector('[data-region="slate-bond"]')).toBeTruthy();
    expect(screen.queryByText("TEXT-ONLY SURFACE")).toBeNull();
    expect(document.querySelector("img")).toBeNull();
  });

  it("renders perches, codex grid, reveal queue, and click handlers", () => {
    const handlers = makeHandlers();
    const game = withCompanions([
      makeCompanion(1, "companion.rowan_sprout"),
      makeCompanion(2, "companion.dock_mote"),
      makeCompanion(3, "companion.cinder_wisp")
    ]);

    const { container } = renderHabitat(game, handlers);

    expect(handlers.onCompanionRevealEvent).toHaveBeenCalledWith(1);
    expect(
      container.querySelector('[data-region="root"]')?.getAttribute("data-habitat-state")
    ).toBe("new-arrival");
    expect(container.querySelectorAll('[data-region="perch"]')).toHaveLength(3);
    expect(
      container.querySelectorAll('[data-region="perch"][data-occupied="true"]')
    ).toHaveLength(1);
    expect(container.querySelectorAll('[data-region="codex-cell"]')).toHaveLength(30);
    expect(
      container.querySelectorAll('[data-region="codex-cell"][data-discovered="true"]')
    ).toHaveLength(3);
    expect(
      container.querySelectorAll('[data-region="codex-cell"][data-future="true"]')
    ).toHaveLength(18);
    expect(container.querySelectorAll('[data-region="completion-tier"]')).toHaveLength(4);
    expect(
      container.querySelectorAll(
        '[data-region="reveal-card"][data-card-type="companion"]'
      )
    ).toHaveLength(3);
    expect(screen.getByText("3 / 12 known in the journal")).toBeTruthy();
    expect(screen.getAllByText("Rowan Sprout").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Dock Mote").length).toBeGreaterThan(0);
    expect(screen.getAllByText("+0.3% route yield").length).toBeGreaterThan(0);
    expect(screen.queryByText("+3 route yield")).toBeNull();
    expect(screen.getAllByText("?").length).toBeGreaterThan(0);
    expect(document.querySelector("img")).toBeNull();

    fireEvent.click(screen.getAllByRole("button", { name: "Seen" })[0]);
    expect(handlers.onAcknowledgeReveal).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByRole("button", { name: "Mark all seen" }));
    expect(handlers.onAcknowledgeAllReveals).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Discovered: Dock Mote" }));
    expect(handlers.onSelectCompanion).toHaveBeenCalledWith(2);

    fireEvent.click(screen.getAllByRole("button", { name: "Display selected" })[0]);
    expect(handlers.onDisplayCompanion).toHaveBeenCalledWith(1, 1);

    fireEvent.click(screen.getByRole("button", { name: "Clear slot" }));
    expect(handlers.onRemoveDisplayedCompanion).toHaveBeenCalledWith(0);

    fireEvent.click(
      screen.getByRole("button", { name: "Glowhouse habitat" })
    );
    expect(handlers.onSelectHabitat).toHaveBeenCalledWith("glowhouse");
  });

  it("marks the visual companion habitat when reduced motion is enabled", () => {
    const { container } = renderHabitat(
      withCompanions([makeCompanion(1, "companion.rowan_sprout")]),
      makeHandlers(),
      true
    );

    const habitat = container.querySelector(".habitat-panel");
    expect(habitat?.classList.contains("reduced-motion")).toBe(true);
    expect(habitat?.getAttribute("data-reduced-motion")).toBe("true");
    expect(habitat?.getAttribute("data-habitat-state")).toBe("reduced-motion");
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
