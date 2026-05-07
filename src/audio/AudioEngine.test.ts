import { afterEach, describe, expect, it } from "vitest";

import {
  destroyAudioEngine,
  getAudioState,
  initAudioEngine,
  playMusicLoop,
  setAudioEnabled,
  setMasterVolume
} from "./AudioEngine";

describe("AudioEngine Section A", () => {
  afterEach(() => {
    destroyAudioEngine();
  });

  it("keeps init a no-op in the test environment", () => {
    expect(() => initAudioEngine()).not.toThrow();
    expect(() => initAudioEngine()).not.toThrow();

    expect(getAudioState()).toMatchObject({
      initialized: false,
      audioEnabled: true,
      masterVolume: 80,
      musicVolume: 75,
      sfxVolume: 85,
      activeMusicStateId: null,
      activeAmbientLoopId: null
    });
  });

  it("stores master volume and enabled state without starting audio", () => {
    setMasterVolume(42);
    setAudioEnabled(false);

    expect(getAudioState()).toMatchObject({
      initialized: false,
      audioEnabled: false,
      masterVolume: 42
    });
  });

  it("stores music state and ignores duplicate music-loop requests", () => {
    playMusicLoop("hub");
    playMusicLoop("hub");

    expect(getAudioState().activeMusicStateId).toBe("hub");
  });
});
