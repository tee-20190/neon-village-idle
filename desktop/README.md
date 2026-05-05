# Neon Village Desktop Shell

This directory is an Electron Forge + Vite + TypeScript shell around the existing web build. It does not replace the React/Phaser/Vite app in the repo root; `npm run start` first builds the root project, then the Electron main process loads `../dist/index.html`.

## Architecture

- `src/main.ts`: Electron main process, transparent bottom strip window, display/power event handling, IPC registration, and Steam update-policy note.
- `src/preload.ts`: typed context bridge. The renderer receives only `window.neonVillageDesktop.save` and `window.neonVillageDesktop.steam`.
- `src/steam.ts`: main-process-only `steamworks.js` 0.4.0 binding, initialized against App ID 480.
- `src/saveStore.ts`: versioned desktop save file at `app.getPath("userData")/save.json`, using temp-file then rename atomic writes.
- `../dist`: the packaged renderer payload. Forge copies it into packaged resources as `dist`.

## Run

```powershell
cd C:\Users\15516\Desktop\neon-village-idle\desktop
npm install
npm run start
```

Steam must be installed and running for the Spacewar App ID 480 Steam IPC checks to pass. The shell includes `steam_appid.txt` with `480` for local development.

## Smoke Hook

For an IPC smoke run from the renderer context:

```powershell
$env:NV_DESKTOP_SMOKE = "1"
npm run start
Remove-Item Env:\NV_DESKTOP_SMOKE
```

That hook loads the existing web build, calls the typed preload APIs from the renderer, writes the desktop save file, sets rich presence, unlocks `ACH_WIN_ONE_GAME`, activates the Friends overlay, logs the results, then exits.

To verify desktop save reload without relying on renderer localStorage from a prior run:

```powershell
$env:NV_DESKTOP_SMOKE = "1"
$env:NV_DESKTOP_CLEAR_RENDERER_STORAGE = "1"
npm run start
Remove-Item Env:\NV_DESKTOP_SMOKE
Remove-Item Env:\NV_DESKTOP_CLEAR_RENDERER_STORAGE
```
