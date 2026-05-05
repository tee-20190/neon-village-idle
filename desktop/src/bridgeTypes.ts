export const SPACEWAR_APP_ID = 480;
export const SPACEWAR_TEST_ACHIEVEMENT = "ACH_WIN_ONE_GAME";

export type SteamOverlayDialog =
  | "Friends"
  | "Community"
  | "Players"
  | "Settings"
  | "OfficialGameGroup"
  | "Stats"
  | "Achievements";

export interface DesktopIpcResult {
  readonly ok: boolean;
  readonly error?: string;
}

export interface DesktopSaveReadResult extends DesktopIpcResult {
  readonly payload: string | null;
  readonly path?: string;
}

export interface DesktopSaveWriteResult extends DesktopIpcResult {
  readonly path?: string;
}

export interface DesktopAchievementResult extends DesktopIpcResult {
  readonly achievementId: string;
  readonly activated?: boolean;
  readonly alreadyActivated?: boolean;
}

export interface DesktopRichPresenceResult extends DesktopIpcResult {
  readonly key: string;
  readonly value: string;
}

export interface DesktopOverlayResult extends DesktopIpcResult {
  readonly dialog: SteamOverlayDialog;
}

export interface NeonVillageDesktopApi {
  readonly save: {
    readPayload: () => string | null;
    writePayload: (payload: string) => Promise<DesktopSaveWriteResult>;
  };
  readonly steam: {
    unlockAchievement: (
      achievementId?: string
    ) => Promise<DesktopAchievementResult>;
    setRichPresence: (
      key: string,
      value: string
    ) => Promise<DesktopRichPresenceResult>;
    activateOverlay: (
      dialog?: SteamOverlayDialog
    ) => Promise<DesktopOverlayResult>;
  };
}
