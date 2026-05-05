# Desktop Shell Verification

Date: 2026-05-05

| Check | Status | Evidence |
| --- | --- | --- |
| `npm install` in `/desktop` | PASS | Installed 498 packages and generated `desktop/package-lock.json`. npm reported Forge/Electron dependency audit findings. |
| Electron pinned to current 41.x | PASS | `desktop/package.json` pins `electron` to `41.5.0`; npm registry reported this as the latest 41.x release line available during implementation. |
| Strict desktop TypeScript | PASS | `npm.cmd run typecheck` in `/desktop` passed. |
| Root web build still passes | PASS | `npm.cmd run build` in repo root passed after the optional desktop bridge change. |
| Narrow save regression test | PASS | `npm.cmd test -- --run src/ui/localStorageSave.test.ts` passed 3 tests. |
| Forge packages existing web build | PASS | `npm.cmd run build` in `/desktop` passed; Forge packaged for `win32 x64` and copied `../dist` as an extra resource. |
| `npm run start` launches app | PASS | Smoke run launched Electron through Forge. |
| Strip appears at bottom of primary display | PASS | Runtime log: `Synced strip (create); primary=347998586; bounds=0,930,1920,150`. |
| Transparent, frameless, always-on-top strip config | PASS | `BrowserWindow` is configured with `frame: false`, `transparent: true`, `alwaysOnTop: true`, `skipTaskbar: true`, and `setAlwaysOnTop(true, "screen-saver")`. Runtime launch did not crash. |
| Save file written to `app.getPath("userData")/save.json` | PASS | Renderer-to-preload-to-main smoke wrote `C:\Users\15516\AppData\Roaming\neon-village-idle-desktop\save.json` with root `version: 1`. |
| Desktop save reloads on restart | NOT-TESTED | Save file exists and the synchronous read path is wired, but I stopped at the Steam init blocker before running a clean second-launch reload check. |
| Steamworks initializes against App ID 480 | FAIL | `steamworks.js init failed for App ID 480: Cannot create IPC pipe to Steam client process. Steam is probably not running.` No Steam process was running. |
| Achievement IPC unlock for Spacewar achievement `ACH_WIN_ONE_GAME` | FAIL | Renderer smoke reached the IPC call, but Steam init failed before unlock. |
| Rich presence IPC set | FAIL | Renderer smoke reached the IPC call, but Steam init failed before rich presence set. |
| Overlay activation IPC | FAIL | Renderer smoke reached the IPC call, but Steam init failed before overlay activation. |
| Display added / removed keeps a single primary-display strip with no crash | NOT-TESTED | Requires physical or OS-level monitor swap. Code listens to `display-added`, `display-removed`, and `display-metrics-changed`, then resyncs the single window. |
| Display metrics / DPI scale change repositions strip | NOT-TESTED | Requires DPI or display metrics change. Code tracks primary display id and scale factor on metrics sync. |
| Sleep / wake keeps strip positioned on primary display | NOT-TESTED | Requires OS suspend/resume cycle. Code listens to `powerMonitor` `suspend` and `resume`, then resyncs on resume. |
| Fullscreen game visibility behavior documented | NOT-TESTED | Requires launching a fullscreen game over the strip. |

Additional runtime note: Electron logged Direct3D/EGL `EGL_BAD_ALLOC` swap-chain errors during transparent-window startup, but the app still created the strip and continued to the renderer IPC smoke.
