import { describe, expect, it } from "vitest";
import {
  COMPANION_STRIP_HEIGHT_PX,
  getCompanionStripBounds,
  getDesktopWindowOptions,
  getGameWindowBounds,
  resolveDesktopWindowMode
} from "./windowMode";
import type { Rectangle } from "electron";

const DISPLAY_BOUNDS: Rectangle = {
  x: 0,
  y: 0,
  width: 1920,
  height: 1080
};

const WORK_AREA: Rectangle = {
  x: 0,
  y: 0,
  width: 1920,
  height: 1040
};

describe("desktop window mode", () => {
  it("defaults Steam launches to a normal game window", () => {
    expect(resolveDesktopWindowMode({})).toBe("game");
    expect(
      resolveDesktopWindowMode({
        NV_DESKTOP_MODE: "game"
      })
    ).toBe("game");
  });

  it("keeps the legacy strip behind an explicit companion mode", () => {
    expect(
      resolveDesktopWindowMode({
        NV_DESKTOP_MODE: "companion"
      })
    ).toBe("companion");
    expect(
      resolveDesktopWindowMode({
        NV_DESKTOP_MODE: "strip"
      })
    ).toBe("companion");
    expect(
      resolveDesktopWindowMode({
        NV_DESKTOP_COMPANION_STRIP: "1"
      })
    ).toBe("companion");
  });

  it("centers the Steam game window before the runtime maximizes it", () => {
    expect(getGameWindowBounds(WORK_AREA)).toEqual({
      x: 240,
      y: 70,
      width: 1440,
      height: 900
    });
  });

  it("anchors the companion strip to the bottom of the primary display", () => {
    expect(getCompanionStripBounds(DISPLAY_BOUNDS)).toEqual({
      x: 0,
      y: 1080 - COMPANION_STRIP_HEIGHT_PX,
      width: 1920,
      height: COMPANION_STRIP_HEIGHT_PX
    });
  });

  it("uses Steam-friendly window chrome by default", () => {
    const options = getDesktopWindowOptions(
      "game",
      getGameWindowBounds(WORK_AREA),
      "C:\\app\\preload.js"
    );

    expect(options).toMatchObject({
      frame: true,
      transparent: false,
      resizable: true,
      movable: true,
      minimizable: true,
      maximizable: true,
      fullscreenable: true,
      alwaysOnTop: false,
      skipTaskbar: false,
      autoHideMenuBar: true
    });
    expect(options.webPreferences).toMatchObject({
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    });
  });

  it("keeps companion mode frameless, transparent, and off the taskbar", () => {
    const options = getDesktopWindowOptions(
      "companion",
      getCompanionStripBounds(DISPLAY_BOUNDS),
      "C:\\app\\preload.js"
    );

    expect(options).toMatchObject({
      frame: false,
      transparent: true,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      hasShadow: false
    });
  });
});
