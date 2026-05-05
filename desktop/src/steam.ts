import * as steamworks from "steamworks.js";
import type {
  DesktopAchievementResult,
  DesktopOverlayResult,
  DesktopRichPresenceResult,
  SteamOverlayDialog
} from "./bridgeTypes";
import {
  SPACEWAR_APP_ID,
  SPACEWAR_TEST_ACHIEVEMENT
} from "./bridgeTypes";

type SteamClient = ReturnType<typeof steamworks.init>;

const OVERLAY_DIALOGS: Record<SteamOverlayDialog, number> = {
  Friends: 0,
  Community: 1,
  Players: 2,
  Settings: 3,
  OfficialGameGroup: 4,
  Stats: 5,
  Achievements: 6
};

let steamClient: SteamClient | null = null;
let initError: string | null = null;

export function enableSteamOverlayForElectron(): void {
  steamworks.electronEnableSteamOverlay();
}

export function getSteamClient(): SteamClient | null {
  if (steamClient) return steamClient;
  if (initError) return null;

  try {
    process.env.SteamAppId = String(SPACEWAR_APP_ID);
    process.env.SteamGameId = String(SPACEWAR_APP_ID);
    steamClient = steamworks.init(SPACEWAR_APP_ID);
    console.info(`[steam] Initialized steamworks.js for App ID ${SPACEWAR_APP_ID}.`);
    return steamClient;
  } catch (error) {
    initError = error instanceof Error ? error.message : String(error);
    console.error(
      `[steam] steamworks.js init failed for App ID ${SPACEWAR_APP_ID}: ${initError}`
    );
    return null;
  }
}

export function unlockSteamAchievement(
  achievementId = SPACEWAR_TEST_ACHIEVEMENT
): DesktopAchievementResult {
  const client = getSteamClient();
  if (!client) return steamUnavailable(achievementId);

  try {
    const alreadyActivated = client.achievement.isActivated(achievementId);
    const activated = alreadyActivated
      ? true
      : client.achievement.activate(achievementId);
    return {
      ok: activated,
      achievementId,
      activated,
      alreadyActivated,
      error: activated ? undefined : "Steam returned false from achievement.activate."
    };
  } catch (error) {
    return {
      ok: false,
      achievementId,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

export function setSteamRichPresence(
  key: string,
  value: string
): DesktopRichPresenceResult {
  const client = getSteamClient();
  if (!client) {
    return {
      ok: false,
      key,
      value,
      error: initError ?? "Steam client is unavailable."
    };
  }

  try {
    client.localplayer.setRichPresence(key, value);
    return { ok: true, key, value };
  } catch (error) {
    return {
      ok: false,
      key,
      value,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

export function activateSteamOverlay(
  dialog: SteamOverlayDialog = "Friends"
): DesktopOverlayResult {
  const client = getSteamClient();
  if (!client) {
    return {
      ok: false,
      dialog,
      error: initError ?? "Steam client is unavailable."
    };
  }

  try {
    client.overlay.activateDialog(OVERLAY_DIALOGS[dialog]);
    return { ok: true, dialog };
  } catch (error) {
    return {
      ok: false,
      dialog,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

function steamUnavailable(achievementId: string): DesktopAchievementResult {
  return {
    ok: false,
    achievementId,
    error: initError ?? "Steam client is unavailable."
  };
}
