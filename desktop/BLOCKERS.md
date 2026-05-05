# Desktop Shell Blockers

Date: 2026-05-05

## Stop Condition: Steamworks init failed on Windows

`npm.cmd run start` with `NV_DESKTOP_SMOKE=1` launched the Electron shell and reached the renderer-to-preload-to-main IPC calls, but `steamworks.js` could not initialize against App ID 480.

Exact failure:

```text
[steam] steamworks.js init failed for App ID 480: Cannot create IPC pipe to Steam client process.  Steam is probably not running.
```

Renderer IPC smoke results:

```text
[
  {
    "ok": true,
    "path": "C:\\Users\\15516\\AppData\\Roaming\\neon-village-idle-desktop\\save.json"
  },
  {
    "ok": false,
    "key": "status",
    "value": "Testing Rainline Commons",
    "error": "Cannot create IPC pipe to Steam client process.  Steam is probably not running."
  },
  {
    "ok": false,
    "achievementId": "ACH_WIN_ONE_GAME",
    "error": "Cannot create IPC pipe to Steam client process.  Steam is probably not running."
  },
  {
    "ok": false,
    "dialog": "Friends",
    "error": "Cannot create IPC pipe to Steam client process.  Steam is probably not running."
  }
]
```

Local debugging evidence:

- `C:\Program Files (x86)\Steam\steam.exe` exists.
- `Get-Process | Where-Object { $_.ProcessName -match 'steam' }` returned no running Steam processes.
- The shell includes `desktop/steam_appid.txt` containing `480`.
- `steamworks.js` is installed at version `0.4.0` and is only imported from the Electron main process.

Next step:

Start Steam, ensure the user is logged in, then rerun:

```powershell
cd C:\Users\15516\Desktop\neon-village-idle\desktop
$env:NV_DESKTOP_SMOKE = "1"
npm run start
Remove-Item Env:\NV_DESKTOP_SMOKE
```
