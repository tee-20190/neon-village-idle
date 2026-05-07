import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createInitialGameState } from "../sim/state";
import { getVillageVisualState } from "./visualState";
import PhaserVillage from "./PhaserVillage";

const phaserMocks = vi.hoisted(() => ({
  destroy: vi.fn(),
  Game: vi.fn()
}));

const sceneMocks = vi.hoisted(() => ({
  VillageScene: vi.fn()
}));

vi.mock("phaser", () => ({
  default: {
    AUTO: "AUTO",
    Scale: {
      FIT: "FIT",
      CENTER_BOTH: "CENTER_BOTH"
    },
    Game: phaserMocks.Game.mockImplementation(() => ({
      destroy: phaserMocks.destroy
    }))
  }
}));

vi.mock("./VillageScene", () => ({
  VillageScene: sceneMocks.VillageScene.mockImplementation(() => ({
    setAmbientCuesSuppressed: vi.fn(),
    setVisualState: vi.fn()
  }))
}));

vi.mock("./RainlinePlate", () => ({
  default: () => <div data-testid="rainline-plate" />
}));

afterEach(() => {
  cleanup();
  phaserMocks.destroy.mockClear();
  phaserMocks.Game.mockClear();
  sceneMocks.VillageScene.mockClear();
});

describe("PhaserVillage plate bridge", () => {
  it("does not crash when a stale scene instance lacks the DOM backdrop hook", () => {
    const visualState = getVillageVisualState(createInitialGameState(0));

    render(
      <PhaserVillage
        visualState={visualState}
        onVisitBuilding={vi.fn()}
        onTalkToNpc={vi.fn()}
      />
    );

    expect(screen.getByTestId("rainline-plate")).toBeTruthy();
    expect(phaserMocks.Game).toHaveBeenCalledTimes(1);
  });
});
