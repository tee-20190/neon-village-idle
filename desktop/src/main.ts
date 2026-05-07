import { app, BrowserWindow, ipcMain, powerMonitor, screen } from "electron";
import path from "node:path";
import started from "electron-squirrel-startup";
import type { DesktopSaveWriteResult, SteamOverlayDialog } from "./bridgeTypes";
import { SPACEWAR_TEST_ACHIEVEMENT } from "./bridgeTypes";
import {
  activateSteamOverlay,
  enableSteamOverlayForElectron,
  setSteamRichPresence,
  unlockSteamAchievement
} from "./steam";
import {
  getDesktopSavePath,
  readDesktopSavePayloadSync,
  writeDesktopSavePayload
} from "./saveStore";
import { isAllowedRendererNavigation } from "./navigationGuard";
import {
  getCompanionStripBounds,
  getDesktopWindowOptions,
  getGameWindowBounds,
  resolveDesktopWindowMode,
  type DesktopWindowMode
} from "./windowMode";

let desktopWindow: BrowserWindow | null = null;
let primaryDisplayId: number | null = null;
let primaryScaleFactor: number | null = null;
let syncTimer: NodeJS.Timeout | null = null;
const desktopWindowMode: DesktopWindowMode = resolveDesktopWindowMode();

if (started) {
  app.quit();
}

enableSteamOverlayForElectron();

if (desktopWindowMode === "companion") {
  app.commandLine.appendSwitch("enable-transparent-visuals");
}
app.commandLine.appendSwitch("disable-backgrounding-occluded-windows");

function createDesktopWindow(): void {
  const display = screen.getPrimaryDisplay();
  const bounds =
    desktopWindowMode === "companion"
      ? getCompanionStripBounds(display.bounds)
      : getGameWindowBounds(display.workArea);
  desktopWindow = new BrowserWindow(
    getDesktopWindowOptions(
      desktopWindowMode,
      bounds,
      path.join(__dirname, "preload.js")
    )
  );

  if (desktopWindowMode === "companion") {
    configureCompanionWindow(desktopWindow);
    syncCompanionToPrimary("create");
  } else {
    desktopWindow.maximize();
    desktopWindow.show();
    console.info(
      `[window] Created Steam game window; bounds=${bounds.x},${bounds.y},${bounds.width},${bounds.height}.`
    );
  }

  installRendererSecurityGuards(desktopWindow);
  installSmokeHook(desktopWindow);
  void loadRenderer(desktopWindow);
}

async function loadRenderer(window: BrowserWindow): Promise<void> {
  if (process.env.NV_DESKTOP_CLEAR_RENDERER_STORAGE === "1") {
    await window.webContents.session.clearStorageData({
      storages: ["localstorage"]
    });
    console.info("[desktop-smoke] Cleared renderer localStorage before load.");
  }

  await window.loadFile(getWebIndexPath());
}

function configureCompanionWindow(window: BrowserWindow): void {
  window.setIgnoreMouseEvents(false);
  window.setAlwaysOnTop(true, "screen-saver");
  window.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
}

function getWebIndexPath(): string {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "dist", "index.html");
  }
  return path.resolve(app.getAppPath(), "..", "dist", "index.html");
}

function scheduleCompanionSync(reason: string): void {
  if (desktopWindowMode !== "companion") return;

  if (syncTimer) {
    clearTimeout(syncTimer);
  }
  syncTimer = setTimeout(() => {
    syncTimer = null;
    syncCompanionToPrimary(reason);
  }, 100);
}

function syncCompanionToPrimary(reason: string): void {
  if (!desktopWindow || desktopWindow.isDestroyed()) return;

  const display = screen.getPrimaryDisplay();
  const bounds = getCompanionStripBounds(display.bounds);
  const primaryChanged = primaryDisplayId !== display.id;
  const scaleChanged = primaryScaleFactor !== display.scaleFactor;
  primaryDisplayId = display.id;
  primaryScaleFactor = display.scaleFactor;

  desktopWindow.setBounds(bounds, false);
  desktopWindow.setAlwaysOnTop(true, "screen-saver");
  desktopWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  desktopWindow.showInactive();

  console.info(
    `[window] Synced strip (${reason}); primary=${display.id}; bounds=${bounds.x},${bounds.y},${bounds.width},${bounds.height}; primaryChanged=${primaryChanged}; scaleChanged=${scaleChanged}.`
  );
}

function installDisplayHandlers(): void {
  screen.on("display-added", () => scheduleCompanionSync("display-added"));
  screen.on("display-removed", () => scheduleCompanionSync("display-removed"));
  screen.on("display-metrics-changed", (_event, _display, metrics) => {
    scheduleCompanionSync(`display-metrics-changed:${metrics.join(",")}`);
  });

  powerMonitor.on("suspend", () => {
    console.info("[power] suspend");
  });
  powerMonitor.on("resume", () => {
    console.info("[power] resume");
    scheduleCompanionSync("power-resume");
  });
}

function installRendererSecurityGuards(window: BrowserWindow): void {
  window.webContents.setWindowOpenHandler(({ url }) => {
    console.warn(`[security] Blocked renderer window open to ${url}.`);
    return { action: "deny" };
  });

  window.webContents.on("will-navigate", (event, url) => {
    if (isAllowedRendererNavigation(url, getWebIndexPath())) return;

    event.preventDefault();
    console.warn(`[security] Blocked renderer navigation to ${url}.`);
  });
}

function installIpcHandlers(): void {
  ipcMain.on("desktop:save:read-payload", (event) => {
    event.returnValue = readDesktopSavePayloadSync();
  });

  ipcMain.handle(
    "desktop:save:write-payload",
    async (_event, payload: unknown): Promise<DesktopSaveWriteResult> => {
      if (typeof payload !== "string") {
        return { ok: false, error: "Payload must be a serialized save string." };
      }

      try {
        const savePath = await writeDesktopSavePayload(payload);
        return { ok: true, path: savePath };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
  );

  ipcMain.handle("desktop:steam:unlock-achievement", (_event, achievementId?: unknown) =>
    unlockSteamAchievement(typeof achievementId === "string" ? achievementId : undefined)
  );
  ipcMain.handle(
    "desktop:steam:set-rich-presence",
    (_event, key: unknown, value: unknown) =>
      setSteamRichPresence(String(key), String(value))
  );
  ipcMain.handle("desktop:steam:activate-overlay", (_event, dialog?: unknown) =>
    activateSteamOverlay(isSteamOverlayDialog(dialog) ? dialog : undefined)
  );
}

function isSteamOverlayDialog(value: unknown): value is SteamOverlayDialog {
  return (
    value === "Friends" ||
    value === "Community" ||
    value === "Players" ||
    value === "Settings" ||
    value === "OfficialGameGroup" ||
    value === "Stats" ||
    value === "Achievements"
  );
}

function installSmokeHook(window: BrowserWindow): void {
  if (process.env.NV_DESKTOP_SMOKE !== "1") return;

  const requireReloadedPayload =
    process.env.NV_DESKTOP_CLEAR_RENDERER_STORAGE === "1";

  window.webContents.once("did-finish-load", () => {
    void window.webContents
      .executeJavaScript(
        `new Promise((resolve) => setTimeout(resolve, 6500)).then(() => {
          const localPayload = window.localStorage.getItem("neon-village-idle-save");
          if (${requireReloadedPayload ? "true" : "false"} && !localPayload) {
            const desktopPayload = window.neonVillageDesktop.save.readPayload();
            throw new Error(
              "Renderer localStorage was cleared and was not repopulated from desktop save. " +
              "desktopPayloadAvailable=" + Boolean(desktopPayload)
            );
          }
          const payload = localPayload ??
            JSON.stringify({ version: 16, lastSavedAt: Date.now(), state: { version: 16 } });
          return Promise.all([
            window.neonVillageDesktop.save.writePayload(payload),
            window.neonVillageDesktop.steam.setRichPresence("status", "Testing Rainline Commons"),
            window.neonVillageDesktop.steam.unlockAchievement("${SPACEWAR_TEST_ACHIEVEMENT}"),
            window.neonVillageDesktop.steam.activateOverlay("Friends")
          ]);
        })`,
        true
      )
      .then((results: unknown) => {
        if (
          Array.isArray(results) &&
          results.some(
            (result) =>
              typeof result === "object" &&
              result !== null &&
              (result as { ok?: unknown }).ok === false
          )
        ) {
          throw new Error(JSON.stringify(results));
        }
        console.info(`[desktop-smoke] ${JSON.stringify(results)}`);
        console.info(`[desktop-smoke] savePath=${getDesktopSavePath()}`);
        app.quit();
      })
      .catch((error: unknown) => {
        console.error("[desktop-smoke] failed", error);
        app.exit(1);
      });
  });
}

app.whenReady().then(() => {
  installIpcHandlers();
  installDisplayHandlers();
  createDesktopWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createDesktopWindow();
  }
});

// Steam handles updates for the Steam branch. If a direct-download branch is
// added later, wire Electron Forge's update flow then instead of adding an
// in-app updater to this Steam-targeted shell.
