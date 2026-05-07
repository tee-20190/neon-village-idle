import { ACHIEVEMENTS } from "../sim/balance";
import type { AchievementId } from "../sim/types";

export interface DesktopSaveWriteResult {
  readonly ok: boolean;
  readonly path?: string;
  readonly error?: string;
}

export interface DesktopAchievementResult {
  readonly ok: boolean;
  readonly achievementId: string;
  readonly activated?: boolean;
  readonly alreadyActivated?: boolean;
  readonly error?: string;
}

export interface NeonVillageDesktopApi {
  readonly save: {
    readPayload: () => string | null;
    writePayload: (payload: string) => Promise<DesktopSaveWriteResult>;
  };
  readonly steam?: {
    unlockAchievement: (
      achievementId: string
    ) => Promise<DesktopAchievementResult>;
  };
}

declare global {
  interface Window {
    readonly neonVillageDesktop?: NeonVillageDesktopApi;
  }
}

const attemptedDesktopAchievementKeys = new Set<string>();

export function readDesktopSavePayload(): string | null {
  return window.neonVillageDesktop?.save.readPayload() ?? null;
}

export function mirrorDesktopSavePayload(payload: string): void {
  const desktopSave = window.neonVillageDesktop?.save;
  if (!desktopSave) return;

  void desktopSave.writePayload(payload).then((result) => {
    if (!result.ok) {
      console.warn("[desktop-save] Failed to write desktop save.", result.error);
    }
  });
}

export function syncDesktopAchievementUnlocks(
  achievementIds: readonly AchievementId[]
): void {
  const steam = window.neonVillageDesktop?.steam;
  if (!steam) return;

  for (const achievementId of achievementIds) {
    const steamKey = ACHIEVEMENTS[achievementId].steamKey;
    if (attemptedDesktopAchievementKeys.has(steamKey)) continue;
    attemptedDesktopAchievementKeys.add(steamKey);

    void steam
      .unlockAchievement(steamKey)
      .then((result) => {
        if (!result.ok) {
          console.warn(
            "[steam-achievement] Failed to unlock desktop achievement.",
            result.error
          );
        }
      })
      .catch((error: unknown) => {
        console.warn(
          "[steam-achievement] Failed to unlock desktop achievement.",
          error instanceof Error ? error.message : String(error)
        );
      });
  }
}
