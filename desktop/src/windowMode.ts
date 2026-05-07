import type {
  BrowserWindowConstructorOptions,
  Rectangle
} from "electron";

export type DesktopWindowMode = "game" | "companion";

export const COMPANION_STRIP_HEIGHT_PX = 150;
const GAME_MIN_WIDTH_PX = 1024;
const GAME_MIN_HEIGHT_PX = 640;
const GAME_TARGET_WIDTH_PX = 1440;
const GAME_TARGET_HEIGHT_PX = 900;

export function resolveDesktopWindowMode(
  env: NodeJS.ProcessEnv = process.env
): DesktopWindowMode {
  const requestedMode = env.NV_DESKTOP_MODE?.trim().toLowerCase();
  if (
    requestedMode === "companion" ||
    requestedMode === "strip" ||
    env.NV_DESKTOP_COMPANION_STRIP === "1"
  ) {
    return "companion";
  }
  return "game";
}

export function getGameWindowBounds(workArea: Rectangle): Rectangle {
  const width = Math.min(GAME_TARGET_WIDTH_PX, workArea.width);
  const height = Math.min(GAME_TARGET_HEIGHT_PX, workArea.height);

  return {
    x: workArea.x + Math.max(0, Math.floor((workArea.width - width) / 2)),
    y: workArea.y + Math.max(0, Math.floor((workArea.height - height) / 2)),
    width,
    height
  };
}

export function getCompanionStripBounds(displayBounds: Rectangle): Rectangle {
  return {
    x: displayBounds.x,
    y: displayBounds.y + displayBounds.height - COMPANION_STRIP_HEIGHT_PX,
    width: displayBounds.width,
    height: COMPANION_STRIP_HEIGHT_PX
  };
}

export function getDesktopWindowOptions(
  mode: DesktopWindowMode,
  bounds: Rectangle,
  preloadPath: string
): BrowserWindowConstructorOptions {
  const webPreferences: BrowserWindowConstructorOptions["webPreferences"] = {
    preload: preloadPath,
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: false
  };

  if (mode === "companion") {
    return {
      ...bounds,
      show: false,
      frame: false,
      transparent: true,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      hasShadow: false,
      webPreferences
    };
  }

  return {
    ...bounds,
    show: false,
    minWidth: Math.min(GAME_MIN_WIDTH_PX, bounds.width),
    minHeight: Math.min(GAME_MIN_HEIGHT_PX, bounds.height),
    frame: true,
    transparent: false,
    resizable: true,
    movable: true,
    minimizable: true,
    maximizable: true,
    fullscreenable: true,
    alwaysOnTop: false,
    skipTaskbar: false,
    hasShadow: true,
    autoHideMenuBar: true,
    backgroundColor: "#05070a",
    webPreferences
  };
}
