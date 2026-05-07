import { afterEach, describe, expect, it, vi } from "vitest";

import * as AudioEngine from "./AudioEngine";
import { resetMusicControllerForTest, update } from "./musicController";
import { createInitialGameState } from "../sim/state";
import { getVillageVisualState } from "../village/visualState";
import type { GameState } from "../sim/types";
import type { VillageTransitionKey, VillageVisualState } from "../village/visualTypes";

describe("musicController", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    resetMusicControllerForTest();
  });

  it("selects hub music when no expedition is active", () => {
    const play = vi.spyOn(AudioEngine, "playMusicLoop");
    const game = createInitialGameState(0);

    update(getVillageVisualState(game), game);

    expect(play).toHaveBeenCalledWith("hub");
  });

  it("selects planning music while an expedition is active", () => {
    const play = vi.spyOn(AudioEngine, "playMusicLoop");
    const game = withExpeditionActive(createInitialGameState(0));

    update(getVillageVisualState(game), game);

    expect(play).toHaveBeenCalledWith("planning");
  });

  it("plays the ceremony one-shot for prestige transitions and returns to hub", () => {
    const play = vi.spyOn(AudioEngine, "playMusicLoop");
    const game = createInitialGameState(0);
    const visual = withTransitionKeys(getVillageVisualState(game), [
      "prestige:firstWatershedComplete"
    ]);

    update(visual, game);
    update(getVillageVisualState(game), game);

    expect(play.mock.calls.map(([stateId]) => stateId)).toEqual([
      "ceremony",
      "hub"
    ]);
  });
});

function withExpeditionActive(game: GameState): GameState {
  return {
    ...game,
    expedition: {
      ...game.expedition,
      active: true
    }
  };
}

function withTransitionKeys(
  visual: VillageVisualState,
  activeTransitionKeys: readonly VillageTransitionKey[]
): VillageVisualState {
  return {
    ...visual,
    activeTransitionKeys
  };
}
