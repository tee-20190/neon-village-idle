import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "./App";
import { createInitialGameState } from "./sim/state";
import { serializeGame } from "./sim/save";
import { STORAGE_KEY } from "./ui/localStorageSave";

vi.mock("./village/PhaserVillage", () => ({
  default: ({ onOpenAtlas }: { onOpenAtlas: () => void }) => (
    <button onClick={onOpenAtlas}>Mock Rainline Atlas</button>
  )
}));

afterEach(() => {
  cleanup();
  window.localStorage.removeItem(STORAGE_KEY);
});

describe("App atlas wiring", () => {
  it("opens the atlas from the village callback and closes through the standard panel control", async () => {
    const savedAt = Date.now();
    const state = createInitialGameState(0);
    const saved = {
      ...state,
      world: {
        ...state.world,
        firstRouteId: "market_alley_ruins" as const
      },
      prestige: {
        ...state.prestige,
        lifetimeRouteCompletions: {
          ...state.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        },
        watershed: {
          ...state.prestige.watershed,
          generation: 1,
          lifetimeMarks: 1
        }
      }
    };
    window.localStorage.setItem(STORAGE_KEY, serializeGame(saved, savedAt));

    render(<App />);

    fireEvent.click(
      await screen.findByRole("button", { name: "Mock Rainline Atlas" })
    );

    expect(screen.getByText("Tier 0 - Rainline Commons")).toBeTruthy();
    expect(screen.getByText("Tier 1 - The Greenline")).toBeTruthy();
    expect(screen.getByText("Market Alley Ruins")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Close panel" }));

    expect(screen.queryByText("Tier 0 - Rainline Commons")).toBeNull();
  });
});
