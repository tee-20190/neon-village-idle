import { describe, expect, it } from "vitest";
import { SPACEWAR_APP_ID } from "./bridgeTypes";
import { resolveSteamAppId } from "./steamConfig";

describe("desktop Steam app id config", () => {
  it("uses the explicit Neon Village Steam app id env first", () => {
    expect(
      resolveSteamAppId({
        NV_STEAM_APP_ID: "1234560",
        SteamAppId: "480"
      })
    ).toEqual({
      appId: 1234560,
      source: "NV_STEAM_APP_ID"
    });
  });

  it("accepts the Steam-provided app id env when launched by Steam", () => {
    expect(resolveSteamAppId({ SteamAppId: "7654321" })).toEqual({
      appId: 7654321,
      source: "SteamAppId"
    });
  });

  it("falls back to Spacewar only when no app id env is present", () => {
    const resolution = resolveSteamAppId({});

    expect(resolution.appId).toBe(SPACEWAR_APP_ID);
    expect(resolution.source).toBe("spacewar-fallback");
    expect(resolution.warning).toContain("Spacewar App ID 480");
  });

  it("rejects invalid app id env instead of silently using Spacewar", () => {
    const resolution = resolveSteamAppId({ NV_STEAM_APP_ID: "not-real" });

    expect(resolution.appId).toBeNull();
    expect(resolution.source).toBe("invalid-env");
    expect(resolution.error).toBe(
      "NV_STEAM_APP_ID must be a positive integer Steam App ID."
    );
  });
});
