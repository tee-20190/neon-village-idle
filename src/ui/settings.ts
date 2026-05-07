export const USER_SETTINGS_KEY = "neon-village-idle-settings";

export interface UserSettings {
  readonly reducedMotion: boolean;
  readonly ceremonyVideo: boolean;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  reducedMotion: false,
  ceremonyVideo: true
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
        : DEFAULT_USER_SETTINGS.ceremonyVideo
  };
}
