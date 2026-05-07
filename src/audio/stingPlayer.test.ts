import { afterEach, describe, expect, it, vi } from "vitest";

import * as AudioEngine from "./AudioEngine";
import {
  resetStingPlayerForTest,
  setStingsSuppressed,
  updateStings
} from "./stingPlayer";

describe("stingPlayer", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    AudioEngine.destroyAudioEngine();
    resetStingPlayerForTest();
  });

  it("fires the project-complete sting for project transitions", () => {
    const play = vi.spyOn(AudioEngine, "playSting");

    updateStings(["project:beacon"]);

    expect(play).toHaveBeenCalledWith("sfx_project_complete");
  });

  it("fires the watershed ceremony sting for the first Watershed transition", () => {
    const play = vi.spyOn(AudioEngine, "playSting");

    updateStings(["prestige:firstWatershedComplete"]);

    expect(play).toHaveBeenCalledWith("sfx_watershed_ceremony");
  });

  it("does not fire while stings are suppressed", () => {
    const play = vi.spyOn(AudioEngine, "playSting");

    setStingsSuppressed(true);
    updateStings(["project:beacon"]);

    expect(play).not.toHaveBeenCalled();
  });

  it("does not fire when audio is disabled", () => {
    const play = vi.spyOn(AudioEngine, "playSting");

    AudioEngine.setAudioEnabled(false);
    updateStings(["project:beacon"]);

    expect(play).not.toHaveBeenCalled();
  });

  it("ignores unmapped keys without errors", () => {
    const play = vi.spyOn(AudioEngine, "playSting");

    updateStings(["asset:particle_archive_paper_drift"]);

    expect(play).not.toHaveBeenCalled();
  });

  it("fires multiple mapped stings in transition order", () => {
    const play = vi.spyOn(AudioEngine, "playSting");

    updateStings(["route:route01", "seal:seal01"]);

    expect(play.mock.calls.map(([stingId]) => stingId)).toEqual([
      "sfx_route_unlock",
      "sfx_seal_purchase"
    ]);
  });
});
