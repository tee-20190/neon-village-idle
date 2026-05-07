# Desktop Shell Verification

Date: 2026-05-05
Latest update: 2026-05-06

| Check | Status | Evidence |
| --- | --- | --- |
| `npm install` in `/desktop` | PASS | Installed 498 packages and generated `desktop/package-lock.json`. npm reported Forge/Electron dependency audit findings. |
| Electron pinned to current 41.x | PASS | `desktop/package.json` pins `electron` to `41.5.0`; npm registry reported this as the latest 41.x release line available during implementation. |
| Strict desktop TypeScript | PASS | `npm.cmd run typecheck` in `/desktop` passed. |
| Root web build still passes | PASS | `npm.cmd run build` in repo root passed after the optional desktop bridge change. |
| Narrow save regression test | PASS | `npm.cmd test -- --run src/ui/localStorageSave.test.ts` passed 3 tests. |
| Forge packages existing web build | PASS | `npm.cmd run build` in `/desktop` passed for `win32 x64` after the App ID config changes. |
| Forge does not package Spacewar appid by default | PASS | `getForgeExtraResources` returns only `../dist` unless `NV_PACKAGE_STEAM_APPID_TXT=1` is set for an intentional local Spacewar package smoke. After packaging, `desktop/out/.../resources/dist` existed and no `steam_appid.txt` existed under `desktop/out`. |
| `npm run start` launches app | PASS | `NV_DESKTOP_SMOKE=1 npm.cmd run start` launched Electron through Forge before and after the Steam-window default change. |
| Legacy strip appeared at bottom of primary display before the Steam-window default | HISTORICAL | Earlier runtime log: `Synced strip (create); primary=347998586; bounds=0,930,1920,150`. After the 2026-05-06 lane-alignment change, this path requires `NV_DESKTOP_MODE=companion` and has not been rerun physically. |
| Transparent, frameless, always-on-top companion strip config | PASS | `getDesktopWindowOptions("companion", ...)` is covered by `/desktop` unit tests; `main.ts` calls `setAlwaysOnTop(true, "screen-saver")` and `setVisibleOnAllWorkspaces` only in companion mode. |
| Save file written to `app.getPath("userData")/save.json` | PASS | Renderer-to-preload-to-main smoke wrote `C:\Users\15516\AppData\Roaming\neon-village-idle-desktop\save.json` with root `version: 1`. |
| Desktop save reloads on restart | PASS | `NV_DESKTOP_SMOKE=1` plus `NV_DESKTOP_CLEAR_RENDERER_STORAGE=1` cleared renderer localStorage before loading the web app. The smoke failed before preload seeding was added, then passed after preload seeded `neon-village-idle-save` from `save.json` before the web bundle initialized. |
| Desktop save corruption has backup recovery | PASS | `npm.cmd test` in `/desktop` covers writing `save.backup.json`, restoring a corrupted primary `save.json` from backup, and preserving a valid backup when the primary is malformed. |
| Renderer navigation is allowlisted | PASS | `npm.cmd test` in `/desktop` covers the navigation guard allowing only bundled `dist/index.html` file navigation and blocking external protocols or other local files; `main.ts` also denies renderer window-open attempts. |
| Default Steam launch uses a normal game window | PASS | `npm.cmd test` in `/desktop` covers `resolveDesktopWindowMode()` defaulting to `game`, game-window bounds, standard chrome, taskbar presence, resizable/maximizable/fullscreenable options, and no always-on-top behavior. `NV_DESKTOP_SMOKE=1 npm.cmd run start` logged `Created Steam game window; bounds=240,66,1440,900`. |
| Companion strip is explicit opt-in | PASS | `npm.cmd test` in `/desktop` covers `NV_DESKTOP_MODE=companion`, `NV_DESKTOP_MODE=strip`, and `NV_DESKTOP_COMPANION_STRIP=1`; only companion mode enables transparent frameless bottom-strip options. |
| Steamworks App ID is configurable | PASS | `resolveSteamAppId` prefers `NV_STEAM_APP_ID`, accepts Steam-provided `SteamAppId`, falls back to Spacewar 480 only when no app id env is present, and rejects invalid app id env instead of silently using Spacewar. |
| Missing achievement IDs fail closed | PASS | `npm.cmd test` in `/desktop` proves `unlockSteamAchievement()` returns `Achievement ID is required.` without resolving or initializing Steam; local smoke passes `ACH_WIN_ONE_GAME` explicitly. |
| Steamworks initializes against App ID 480 for local smoke | PASS | After Steam was running, `NV_DESKTOP_SMOKE=1 npm.cmd run start` logged `Initialized steamworks.js for App ID 480`. This is now the explicit local-development fallback, not the production-only path. |
| Achievement IPC unlock for Spacewar achievement `ACH_WIN_ONE_GAME` | PASS | Renderer IPC smoke returned `{"ok":true,"achievementId":"ACH_WIN_ONE_GAME","activated":true,"alreadyActivated":true}`. Before the final smoke, a direct main-process probe activated the same Spacewar achievement successfully and `stats.store()` returned true. |
| Rich presence IPC set | PASS | Renderer IPC smoke returned `{"ok":true,"key":"status","value":"Testing Rainline Commons"}`. |
| Overlay activation IPC | PASS | Renderer IPC smoke returned `{"ok":true,"dialog":"Friends"}`. |
| Display added / removed keeps the companion strip on the primary display | NOT-TESTED | Requires physical or OS-level monitor swap with `NV_DESKTOP_MODE=companion`. Code listens to `display-added`, `display-removed`, and `display-metrics-changed`, then resyncs the companion strip only. |
| Display metrics / DPI scale change repositions companion strip | NOT-TESTED | Requires DPI or display metrics change with `NV_DESKTOP_MODE=companion`. Code tracks primary display id and scale factor on metrics sync. |
| Sleep / wake keeps companion strip positioned on primary display | NOT-TESTED | Requires OS suspend/resume cycle with `NV_DESKTOP_MODE=companion`. Code listens to `powerMonitor` `suspend` and `resume`, then resyncs on resume. |
| Fullscreen game-window runtime smoke after default-mode change | PASS | `NV_DESKTOP_SMOKE=1 npm.cmd run start` in `/desktop` built the web app, launched the default Steam game window, initialized steamworks.js against local Spacewar fallback, wrote the desktop save, set rich presence, unlocked `ACH_WIN_ONE_GAME`, activated the Friends overlay, and exited successfully. |

Additional runtime note: Electron intermittently logged Direct3D/EGL `EGL_BAD_ALLOC` swap-chain errors during the historical transparent-window startup, but the app still created the strip and completed the renderer IPC smoke. The default Steam game-window smoke avoided transparent-window startup by default and completed with only a non-fatal Chromium frame-latency log.
