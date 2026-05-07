import { afterEach, describe, expect, it, vi } from "vitest";

import * as AudioEngine from "./AudioEngine";
import { resetAmbientLoopPlayerForTest, update } from "./ambientLoopPlayer";

describe("ambientLoopPlayer", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    resetAmbientLoopPlayerForTest();
  });

  it("does not trigger fades for the initial empty loop set", () => {
    const play = vi.spyOn(AudioEngine, "playAmbientLoop");
    const stop = vi.spyOn(AudioEngine, "stopAmbientLoop");

    update([]);

    expect(play).not.toHaveBeenCalled();
    expect(stop).not.toHaveBeenCalled();
  });

  it("plays a newly active ambient loop", () => {
    const play = vi.spyOn(AudioEngine, "playAmbientLoop");

    update(["ambient_loop_beacon_slow_sweep"]);

    expect(play).toHaveBeenCalledWith("ambient_loop_beacon_slow_sweep");
  });

  it("cross-fades to a different loop and remains idempotent for unchanged loops", () => {
    const play = vi.spyOn(AudioEngine, "playAmbientLoop");

    update(["ambient_loop_beacon_slow_sweep"]);
    update(["ambient_loop_beacon_slow_sweep"]);
    update(["ambient_loop_gate_route_ready_flicker"]);

    expect(play).toHaveBeenCalledTimes(2);
    expect(play).toHaveBeenLastCalledWith("ambient_loop_gate_route_ready_flicker");
  });

  it("stops active loops when the visual layer clears them", () => {
    const stop = vi.spyOn(AudioEngine, "stopAmbientLoop");

    update(["ambient_loop_beacon_slow_sweep"]);
    update([]);

    expect(stop).toHaveBeenCalledTimes(1);
  });
});
