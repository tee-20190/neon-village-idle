import { afterEach, describe, expect, it, vi } from "vitest";

import * as AudioEngine from "./AudioEngine";
import {
  getMusicCohabitationSnapshot,
  resetMusicControllerForTest,
  update
} from "./musicController";
import { createInitialGameState } from "../sim/state";
import { getVillageVisualState } from "../village/visualState";
import type { GameState } from "../sim/types";
import type { VillageTransitionKey, VillageVisualState } from "../village/visualTypes";
import { HUB_ZONE_IDS, HUB_ZONE_REGISTRY } from "../village/hubZones";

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

  it("keeps zone audio beds advisory across every zone and music state", () => {
    const baseGame = createInitialGameState(0);
    const cases = [
      {
        expected: "hub",
        game: baseGame,
        visual: getVillageVisualState(baseGame)
      },
      {
        expected: "planning",
        game: withExpeditionActive(baseGame),
        visual: getVillageVisualState(withExpeditionActive(baseGame))
      },
      {
        expected: "ceremony",
        game: baseGame,
        visual: withTransitionKeys(getVillageVisualState(baseGame), [
          "prestige:firstWatershedComplete"
        ])
      }
    ] as const;

    for (const zoneId of HUB_ZONE_IDS) {
      for (const testCase of cases) {
        const snapshot = getMusicCohabitationSnapshot(
          testCase.visual,
          testCase.game,
          {
            currentZoneId: zoneId,
            modalSuppressed: true,
            reducedMotion: true
          }
        );

        expect(snapshot).toMatchObject({
          zoneId,
          zoneAudioBedKey: HUB_ZONE_REGISTRY[zoneId].audioBedKey,
          selectedMusicStateId: testCase.expected,
          modalSuppressed: true,
          reducedMotion: true,
          stateModel: "global-three-state",
          phaserAudio: false,
          voiceOver: false
        });
      }
    }
  });

  it("does not replay the same global music state when only zone context changes", () => {
    const play = vi.spyOn(AudioEngine, "playMusicLoop");
    const game = createInitialGameState(0);
    const visual = getVillageVisualState(game);

    update(visual, game, { currentZoneId: "commons-plaza" });
    update(visual, game, {
      currentZoneId: "rainline-dock",
      modalSuppressed: true,
      reducedMotion: true
    });

    expect(play).toHaveBeenCalledTimes(1);
    expect(play).toHaveBeenCalledWith("hub");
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
