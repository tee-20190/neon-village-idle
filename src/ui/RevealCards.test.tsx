import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createInitialGameState } from "../sim/core";
import { getCompanionHabitatView } from "../sim/companionHabitat";
import { getDispatchLockerView } from "../sim/dropLocker";
import type {
  CompanionInstance,
  DropInstance,
  GameState
} from "../sim/types";
import { RARITY_FRAME_TIERS, RarityFrame } from "./RarityFrame";
import {
  CompanionRevealCard,
  DropRevealCard,
  getCompanionRevealTier
} from "./RevealCards";

describe("RarityFrame", () => {
  it("renders the five cumulative rarity frame tiers", () => {
    const { container } = render(
      <>
        {RARITY_FRAME_TIERS.map((tier) => (
          <RarityFrame key={tier} tier={tier} dataRegion="frame-legend-cell" />
        ))}
      </>
    );

    const common = getFrame(container, "common");
    const uncommon = getFrame(container, "uncommon");
    const rare = getFrame(container, "rare");
    const epic = getFrame(container, "epic");
    const legendary = getFrame(container, "legendary");

    expect(common.querySelector(".frame-inner-hair")).toBeNull();
    expect(uncommon.querySelector(".frame-inner-hair")).toBeTruthy();
    expect(rare.querySelector(".frame-inner-hair")).toBeTruthy();
    expect(rare.querySelector(".frame-pinpoint")).toBeTruthy();
    expect(epic.querySelector(".frame-violet-ring")).toBeTruthy();
    expect(epic.querySelector(".frame-pinpoint")).toBeTruthy();
    expect(legendary.querySelector(".frame-violet-ring")).toBeTruthy();
    expect(legendary.querySelector(".frame-line-strong-inner")).toBeTruthy();
    expect(legendary.querySelector(".wax-seal")).toBeTruthy();
  });
});

describe("Reveal cards", () => {
  it("renders a drop reveal card from the existing locker view model", () => {
    const onAcknowledge = vi.fn();
    const item = getDispatchLockerView(
      withDrops([makeDrop(1, "drop.canal_spool", "uncommon", 4)])
    ).inventory[0];

    const { container } = render(
      <DropRevealCard item={item} onAcknowledge={onAcknowledge} />
    );

    const card = container.querySelector('[data-region="reveal-card"]');
    expect(card?.getAttribute("data-card-type")).toBe("drop");
    expect(card?.getAttribute("data-card-rarity")).toBe("uncommon");
    expect(container.querySelector('[data-region="card-icon"]')).toBeTruthy();
    expect(
      container.querySelector(
        '[data-region="drop-icon"][data-drop-id="drop.canal_spool"][data-drop-icon-size="hero"][data-drop-icon-state="asset"] img'
      )
    ).toBeTruthy();
    expect(screen.getByText("Canal Spool")).toBeTruthy();
    expect(screen.getByText("Kit")).toBeTruthy();
    expect(screen.getByText("+2% supply refund chance")).toBeTruthy();
    expect(screen.getByText("from: market alley ruins")).toBeTruthy();
    expect(screen.getByText("Minted copper wire keeps one more bridge note dry."))
      .toBeTruthy();
    expect(container.querySelector('[data-region="set-badge"]')).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Seen" }));
    expect(onAcknowledge).toHaveBeenCalledTimes(1);
  });

  it("renders a companion reveal card with a visual-only derived tier", () => {
    const onAcknowledge = vi.fn();
    const item = getCompanionHabitatView(
      withCompanions([makeCompanion(1, "companion.mudprint_fern")])
    ).inventory[0];

    const { container } = render(
      <CompanionRevealCard item={item} onAcknowledge={onAcknowledge} />
    );

    expect(getCompanionRevealTier(item)).toBe("epic");
    const card = container.querySelector('[data-region="reveal-card"]');
    expect(card?.getAttribute("data-card-type")).toBe("companion");
    expect(card?.getAttribute("data-card-rarity")).toBe("epic");
    expect(screen.getByText("Mudprint Fern")).toBeTruthy();
    expect(screen.getByText("glowhouse")).toBeTruthy();
    expect(screen.getByText("1% condition relief")).toBeTruthy();
    expect(screen.getByText("habitat: glowhouse habitat")).toBeTruthy();
    expect(
      screen.getByText("A damp little frond that keeps track of where boots sank deepest.")
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Seen" }));
    expect(onAcknowledge).toHaveBeenCalledTimes(1);
  });
});

function getFrame(container: HTMLElement, tier: string): Element {
  const frame = container.querySelector(`[data-card-rarity="${tier}"]`);
  expect(frame).toBeTruthy();
  return frame!;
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

function withCompanions(companions: CompanionInstance[]): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    companions: {
      ...state.companions,
      unlocked: true,
      inventory: companions,
      discoveredDefs: Array.from(new Set(companions.map((item) => item.defId))),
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
