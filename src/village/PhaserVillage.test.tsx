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
    Game: phaserMocks.Game.mockImplementation(function () {
      return { destroy: phaserMocks.destroy };
    })
  }
}));

vi.mock("./VillageScene", () => ({
  VillageScene: sceneMocks.VillageScene.mockImplementation(function () {
    return {
      setAmbientCuesSuppressed: vi.fn(),
      setVisualState: vi.fn()
    };
  })
}));

vi.mock("./HubZonePlate", () => ({
  default: ({
    zoneId,
    state
  }: {
    readonly zoneId: string;
    readonly state: string;
  }) => <div data-testid="hub-zone-plate" data-zone-id={zoneId} data-state={state} />,
  getHubZonePlateState: () => "active",
  isHubZonePlateZoneId: () => true
}));

afterEach(() => {
  cleanup();
  phaserMocks.destroy.mockClear();
  phaserMocks.Game.mockClear();
  sceneMocks.VillageScene.mockClear();
});

describe("PhaserVillage plate bridge", () => {
  it("renders the shared hub zone plate for default Commons", () => {
    const visualState = getVillageVisualState(createInitialGameState(0));

    render(
      <PhaserVillage
        visualState={visualState}
        onVisitBuilding={vi.fn()}
        onTalkToNpc={vi.fn()}
      />
    );

    expect(screen.getByTestId("hub-zone-plate")).toBeTruthy();
    expect(screen.getByTestId("hub-zone-plate").getAttribute("data-zone-id")).toBe(
      "commons-plaza"
    );
    expect(phaserMocks.Game).toHaveBeenCalledTimes(1);
  });

  it("renders the V2 hub zone plate for non-Commons zones", () => {
    const visualState = getVillageVisualState(createInitialGameState(0));

    render(
      <PhaserVillage
        visualState={visualState}
        currentZoneId="lantern-gate-plaza"
        onVisitBuilding={vi.fn()}
        onTalkToNpc={vi.fn()}
      />
    );

    expect(screen.getByTestId("hub-zone-plate")).toBeTruthy();
    expect(screen.getByTestId("hub-zone-plate").getAttribute("data-zone-id")).toBe(
      "lantern-gate-plaza"
    );
    expect(phaserMocks.Game).toHaveBeenCalledTimes(1);
  });
});
