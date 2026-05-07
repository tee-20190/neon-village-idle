import { SPACEWAR_APP_ID } from "./bridgeTypes";

export const STEAM_APP_ID_ENV_KEYS = [
  "NV_STEAM_APP_ID",
  "SteamAppId",
  "SteamGameId",
  "STEAM_APP_ID"
] as const;

export type SteamAppIdEnvKey = (typeof STEAM_APP_ID_ENV_KEYS)[number];

export interface SteamAppIdResolution {
  readonly appId: number | null;
  readonly source: SteamAppIdEnvKey | "spacewar-fallback" | "invalid-env";
  readonly error?: string;
  readonly warning?: string;
}

export function resolveSteamAppId(
  env: Partial<Record<SteamAppIdEnvKey, string | undefined>> = process.env
): SteamAppIdResolution {
  const found = STEAM_APP_ID_ENV_KEYS.map((key) => ({
    key,
    rawValue: env[key]?.trim()
  })).find(({ rawValue }) => rawValue);

  if (!found?.rawValue) {
    return {
      appId: SPACEWAR_APP_ID,
      source: "spacewar-fallback",
      warning:
        "No Steam app id env was found; using Spacewar App ID 480 for local development."
    };
  }

  const appId = Number(found.rawValue);
  if (!Number.isInteger(appId) || appId <= 0) {
    return {
      appId: null,
      source: "invalid-env",
      error: `${found.key} must be a positive integer Steam App ID.`
    };
  }

  return {
    appId,
    source: found.key
  };
}

export function applySteamAppIdEnv(appId: number): void {
  process.env.SteamAppId = String(appId);
  process.env.SteamGameId = String(appId);
}
