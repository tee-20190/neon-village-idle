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

  it("normalizes and persists motion and ceremony-video preferences", () => {
    expect(
      normalizeUserSettings({
        reducedMotion: true,
        ceremonyVideo: false,
        ignored: true
      })
    ).toEqual({
      reducedMotion: true,
      ceremonyVideo: false
    });

    saveUserSettings({ reducedMotion: true, ceremonyVideo: false });

    expect(loadUserSettings()).toEqual({
      reducedMotion: true,
      ceremonyVideo: false
    });
  });
});
