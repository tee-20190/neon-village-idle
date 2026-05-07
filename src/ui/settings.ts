export const USER_SETTINGS_KEY = "neon-village-idle-settings";

export interface UserSettings {
  readonly reducedMotion: boolean;
  readonly ceremonyVideo: boolean;
  readonly audioEnabled: boolean;
  readonly masterVolume: number;
  readonly musicVolume: number;
  readonly sfxVolume: number;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  reducedMotion: false,
  ceremonyVideo: true,
  audioEnabled: true,
  masterVolume: 80,
  musicVolume: 75,
  sfxVolume: 85
};

export function loadUserSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT_USER_SETTINGS;
  const raw = window.localStorage.getItem(USER_SETTINGS_KEY);
  if (!raw) return DEFAULT_USER_SETTINGS;

  try {
    return normalizeUserSettings(JSON.parse(raw));
  } catch {
    return DEFAULT_USER_SETTINGS;
  }
}

export function saveUserSettings(settings: UserSettings): void {
  window.localStorage.setItem(
    USER_SETTINGS_KEY,
    JSON.stringify(normalizeUserSettings(settings))
  );
}

export function normalizeUserSettings(value: unknown): UserSettings {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return DEFAULT_USER_SETTINGS;
  }
  const raw = value as Partial<Record<keyof UserSettings, unknown>>;
  return {
    reducedMotion:
      typeof raw.reducedMotion === "boolean"
        ? raw.reducedMotion
        : DEFAULT_USER_SETTINGS.reducedMotion,
    ceremonyVideo:
      typeof raw.ceremonyVideo === "boolean"
        ? raw.ceremonyVideo
        : DEFAULT_USER_SETTINGS.ceremonyVideo,
    audioEnabled:
      typeof raw.audioEnabled === "boolean"
        ? raw.audioEnabled
        : DEFAULT_USER_SETTINGS.audioEnabled,
    masterVolume: normalizeVolume(raw.masterVolume, DEFAULT_USER_SETTINGS.masterVolume),
    musicVolume: normalizeVolume(raw.musicVolume, DEFAULT_USER_SETTINGS.musicVolume),
    sfxVolume: normalizeVolume(raw.sfxVolume, DEFAULT_USER_SETTINGS.sfxVolume)
  };
}

function normalizeVolume(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(100, Math.max(0, Math.round(value)));
}
