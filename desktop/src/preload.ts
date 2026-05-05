import { contextBridge, ipcRenderer } from "electron";
import type {
  DesktopAchievementResult,
  DesktopOverlayResult,
  DesktopRichPresenceResult,
  DesktopSaveWriteResult,
  NeonVillageDesktopApi,
  SteamOverlayDialog
} from "./bridgeTypes";

const WEB_STORAGE_SAVE_KEY = "neon-village-idle-save";

const initialSavePayload = ipcRenderer.sendSync(
  "desktop:save:read-payload"
) as string | null;

const desktopApi: NeonVillageDesktopApi = {
  save: {
    readPayload: () =>
      initialSavePayload ??
      (ipcRenderer.sendSync("desktop:save:read-payload") as string | null),
    writePayload: (payload: string) =>
      ipcRenderer.invoke(
        "desktop:save:write-payload",
        payload
      ) as Promise<DesktopSaveWriteResult>
  },
  steam: {
    unlockAchievement: (achievementId?: string) =>
      ipcRenderer.invoke(
        "desktop:steam:unlock-achievement",
        achievementId
      ) as Promise<DesktopAchievementResult>,
    setRichPresence: (key: string, value: string) =>
      ipcRenderer.invoke(
        "desktop:steam:set-rich-presence",
        key,
        value
      ) as Promise<DesktopRichPresenceResult>,
    activateOverlay: (dialog?: SteamOverlayDialog) =>
      ipcRenderer.invoke(
        "desktop:steam:activate-overlay",
        dialog
      ) as Promise<DesktopOverlayResult>
  }
};

if (initialSavePayload && !window.localStorage.getItem(WEB_STORAGE_SAVE_KEY)) {
  window.localStorage.setItem(WEB_STORAGE_SAVE_KEY, initialSavePayload);
}

contextBridge.exposeInMainWorld("neonVillageDesktop", desktopApi);
