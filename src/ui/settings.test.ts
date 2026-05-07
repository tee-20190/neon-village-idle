import { afterEach, describe, expect, it } from "vitest";

import {
  DEFAULT_USER_SETTINGS,
  loadUserSettings,
  normalizeUserSettings,
  saveUserSettings,
  USER_SETTINGS_KEY
} from "./settings";

describe("user settings persistence", () => {
  afterEach(() => {
    window.localStorage.removeItem(USER_SETTINGS_KEY);
  });

  it("loads defaults when settings are missing or malformed", () => {
    expect(loadUserSettings()).toEqual(DEFAULT_USER_SETTINGS);

    window.localStorage.setItem(USER_SETTINGS_KEY, "{");
    expect(loadUserSettings()).toEqual(DEFAULT_USER_SETTINGS);
  });

  it("normalizes and persists motion, ceremony-video, and audio preferences", () => {
    expect(
      normalizeUserSettings({
        reducedMotion: true,
        ceremonyVideo: false,
        audioEnabled: false,
        masterVolume: 42,
        musicVolume: 33,
        sfxVolume: 91,
        ignored: true
      })
    ).toEqual({
      reducedMotion: true,
      ceremonyVideo: false,
      audioEnabled: false,
      masterVolume: 42,
      musicVolume: 33,
      sfxVolume: 91
    });

    saveUserSettings({
      reducedMotion: true,
      ceremonyVideo: false,
      audioEnabled: false,
      masterVolume: 42,
      musicVolume: 33,
      sfxVolume: 91
    });

    expect(loadUserSettings()).toEqual({
      reducedMotion: true,
      ceremonyVideo: false,
      audioEnabled: false,
      masterVolume: 42,
      musicVolume: 33,
      sfxVolume: 91
    });
  });

  it("defaults audio settings and clamps volume fields", () => {
    expect(
      normalizeUserSettings({
        reducedMotion: false,
        ceremonyVideo: true,
        masterVolume: 140,
        musicVolume: -5,
        sfxVolume: 88
      })
    ).toEqual({
      reducedMotion: false,
      ceremonyVideo: true,
      audioEnabled: true,
      masterVolume: 100,
      musicVolume: 0,
      sfxVolume: 88
    });
  });
});
