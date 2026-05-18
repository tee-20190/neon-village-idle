import { describe, expect, it } from "vitest";
import {
  advanceGame,
  createInitialGameState,
  getPressureAssistedPressPreview,
  getPumphouseValvePreview,
  getRates,
  getRouteSteamReward,
  pressureAssistBiomassToParts,
  startExpedition,
  upgradePumphouseValve
} from "./core";
import { deserializeGame, serializeGame } from "./save";

describe("B2 Pumphouse Steam interlock", () => {
  it("route returns unlock The Pumphouse and store Steam", () => {
    const start = {
      ...createInitialGameState(1_000),
      resources: {
        ...createInitialGameState(1_000).resources,
        supplies: 1
      }
    };
    const running = startExpedition(start, "market_alley_ruins");
    const returned = advanceGame(running, running.expedition.durationMs);

    expect(returned.works.pumphouse.unlocked).toBe(true);
    expect(returned.works.surfaces.pumphouse.unlocked).toBe(true);
    expect(returned.resources.steam).toBe(2);
    expect(returned.notifications[0]).toContain("steam");
    expect(returned.notifications).toContain(
      "The Pumphouse woke on the route return and stored 2 Steam."
    );
  });

  it("spends Steam to reduce a Light to Salvage conversion", () => {
    const start = {
      ...createInitialGameState(1_000),
      resources: {
        ...createInitialGameState(1_000).resources,
        biomass: getRates(createInitialGameState(1_000)).biomassPerPart,
        steam: 1
      },
      works: {
        ...createInitialGameState(1_000).works,
        surfaces: {
          ...createInitialGameState(1_000).works.surfaces,
          pumphouse: { unlocked: true }
        },
        pumphouse: {
          ...createInitialGameState(1_000).works.pumphouse,
          unlocked: true
        }
      }
    };
    const preview = getPressureAssistedPressPreview(start);
    const pressed = pressureAssistBiomassToParts(start, 1);

    expect(preview.baselineBiomassCost).toBe(120);
    expect(preview.effectiveBiomassCost).toBe(90);
    expect(preview.savedBiomass).toBe(30);
    expect(pressed.resources.parts).toBe(1);
    expect(pressed.resources.biomass).toBe(30);
    expect(pressed.resources.steam).toBe(0);
    expect(pressed.works.pumphouse.totalSteamSpent).toBe(1);
    expect(pressed.works.pumphouse.lastPressureSource).toBe(
      "Pressure-Assisted Press"
    );
  });

  it("lets the player save Steam for a valve that improves future route yield", () => {
    const start = {
      ...createInitialGameState(1_000),
      resources: {
        ...createInitialGameState(1_000).resources,
        steam: 5
      },
      works: {
        ...createInitialGameState(1_000).works,
        surfaces: {
          ...createInitialGameState(1_000).works.surfaces,
          pumphouse: { unlocked: true }
        },
        pumphouse: {
          ...createInitialGameState(1_000).works.pumphouse,
          unlocked: true
        }
      }
    };
    const beforeReward = getRouteSteamReward(start, "market_alley_ruins");
    const preview = getPumphouseValvePreview(start);
    const upgraded = upgradePumphouseValve(start);

    expect(preview.canUpgrade).toBe(true);
    expect(upgraded.resources.steam).toBe(0);
    expect(upgraded.works.pumphouse.pressureValveLevel).toBe(1);
    expect(getRouteSteamReward(upgraded, "market_alley_ruins")).toBe(
      beforeReward + 1
    );
  });

  it("persists Steam and Pumphouse state through save/load", () => {
    const state = upgradePumphouseValve({
      ...createInitialGameState(1_000),
      resources: {
        ...createInitialGameState(1_000).resources,
        steam: 5
      },
      works: {
        ...createInitialGameState(1_000).works,
        surfaces: {
          ...createInitialGameState(1_000).works.surfaces,
          pumphouse: { unlocked: true }
        },
        pumphouse: {
          ...createInitialGameState(1_000).works.pumphouse,
          unlocked: true
        }
      }
    });

    const loaded = deserializeGame(serializeGame(state, 2_000), 2_000);

    expect(loaded.resources.steam).toBe(state.resources.steam);
    expect(loaded.works).toEqual(state.works);
  });
});
