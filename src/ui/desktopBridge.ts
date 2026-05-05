export interface DesktopSaveWriteResult {
  readonly ok: boolean;
  readonly path?: string;
  readonly error?: string;
}

export interface NeonVillageDesktopApi {
  readonly save: {
    readPayload: () => string | null;
    writePayload: (payload: string) => Promise<DesktopSaveWriteResult>;
  };
}

declare global {
  interface Window {
    readonly neonVillageDesktop?: NeonVillageDesktopApi;
  }
}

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
