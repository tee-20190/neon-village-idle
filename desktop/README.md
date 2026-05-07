# Neon Village Desktop Shell

This directory is an Electron Forge + Vite + TypeScript shell around the existing web build. It does not replace the React/Phaser/Vite app in the repo root; `npm run start` first builds the root project, then the Electron main process loads `../dist/index.html`.

The default launch mode is the Steam game shell: a normal resizable/maximized desktop game window with taskbar presence and standard window chrome. The old transparent companion strip remains available only through `NV_DESKTOP_MODE=companion` for post-core companion work and local smoke checks.

## Architecture

- `src/main.ts`: Electron main process, Steam game window creation, opt-in companion strip handling, display/power event handling, IPC registration, and Steam update-policy note.
- `src/windowMode.ts`: Steam game-window default and explicit companion-strip opt-in geometry.
- `src/preload.ts`: typed context bridge. The renderer receives only `window.neonVillageDesktop.save` and `window.neonVillageDesktop.steam`.
- `src/steam.ts`: main-process-only `steamworks.js` 0.4.0 binding.
- `src/steamConfig.ts`: Steam App ID resolver. Production should provide `NV_STEAM_APP_ID` or rely on Steam's `SteamAppId` / `SteamGameId` launch env. Missing env falls back to Spacewar App ID 480 for local development only; invalid env fails closed.
- `src/navigationGuard.ts`: renderer navigation allowlist. The desktop shell allows only the bundled `dist/index.html` top-level URL and blocks renderer window-open attempts.
- `src/saveStore.ts`: versioned desktop save file at `app.getPath("userData")/save.json`, using temp-file then rename atomic writes plus `save.backup.json` recovery.
- `../dist`: the packaged renderer payload. Forge copies it into packaged resources as `dist`.
- `steam_appid.txt`: local development helper only. Forge does not package it by default. Set `NV_PACKAGE_STEAM_APPID_TXT=1` only for a local package smoke that intentionally uses Spacewar.

## Run

```powershell
cd C:\Users\15516\Desktop\neon-village-idle\desktop
npm install
npm run start
```

Steam must be installed and running for Steam IPC checks to pass. The shell includes `steam_appid.txt` with `480` for local development. Forge excludes that file unless `NV_PACKAGE_STEAM_APPID_TXT=1` is set. For production smoke, run with `NV_STEAM_APP_ID=<real app id>` or launch through Steam so the Steam-provided app id env is present.

To launch the legacy companion strip explicitly:

```powershell
$env:NV_DESKTOP_MODE = "companion"
npm run start
Remove-Item Env:\NV_DESKTOP_MODE
```

## Smoke Hook

For an IPC smoke run from the renderer context in the default Steam game window:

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
