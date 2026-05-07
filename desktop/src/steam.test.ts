import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  achievementActivateMock,
  achievementIsActivatedMock,
  applySteamAppIdEnvMock,
  electronEnableSteamOverlayMock,
  initMock,
  resolveSteamAppIdMock,
  setRichPresenceMock
} = vi.hoisted(() => ({
  achievementActivateMock: vi.fn(),
  achievementIsActivatedMock: vi.fn(),
  applySteamAppIdEnvMock: vi.fn(),
  electronEnableSteamOverlayMock: vi.fn(),
  initMock: vi.fn(),
  resolveSteamAppIdMock: vi.fn(),
  setRichPresenceMock: vi.fn()
}));

vi.mock("steamworks.js", () => ({
  electronEnableSteamOverlay: electronEnableSteamOverlayMock,
  init: initMock
}));

vi.mock("./steamConfig", () => ({
  applySteamAppIdEnv: applySteamAppIdEnvMock,
  resolveSteamAppId: resolveSteamAppIdMock
}));

describe("desktop Steam bridge", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    resolveSteamAppIdMock.mockReturnValue({
      appId: 1234560,
      source: "NV_STEAM_APP_ID"
    });
    achievementActivateMock.mockReturnValue(true);
    achievementIsActivatedMock.mockReturnValue(false);
    setRichPresenceMock.mockReturnValue(undefined);
    initMock.mockReturnValue({
      achievement: {
        activate: achievementActivateMock,
        isActivated: achievementIsActivatedMock
      },
      localplayer: {
        setRichPresence: setRichPresenceMock
      },
      overlay: {
        activateDialog: vi.fn()
      }
    });
  });

  it("rejects missing achievement ids without initializing Steam", async () => {
    const { unlockSteamAchievement } = await import("./steam");

    expect(unlockSteamAchievement()).toEqual({
      ok: false,
      achievementId: "",
      error: "Achievement ID is required."
    });
    expect(resolveSteamAppIdMock).not.toHaveBeenCalled();
    expect(initMock).not.toHaveBeenCalled();
  });

  it("unlocks only the explicit achievement id provided by the renderer", async () => {
    const { unlockSteamAchievement } = await import("./steam");

    expect(unlockSteamAchievement("FIRST_CREW_HOME")).toEqual({
      ok: true,
      achievementId: "FIRST_CREW_HOME",
      activated: true,
      alreadyActivated: false,
      error: undefined
    });
    expect(applySteamAppIdEnvMock).toHaveBeenCalledWith(1234560);
    expect(initMock).toHaveBeenCalledWith(1234560);
    expect(achievementIsActivatedMock).toHaveBeenCalledWith("FIRST_CREW_HOME");
    expect(achievementActivateMock).toHaveBeenCalledWith("FIRST_CREW_HOME");
  });
});
