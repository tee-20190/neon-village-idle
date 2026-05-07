import { app } from "electron";
import fs from "node:fs";
import path from "node:path";

const DESKTOP_SAVE_SCHEMA_VERSION = 1;
const SAVE_FILE_NAME = "save.json";
const SAVE_BACKUP_FILE_NAME = "save.backup.json";

interface DesktopSaveV1 {
  readonly version: typeof DESKTOP_SAVE_SCHEMA_VERSION;
  readonly migratedAt: string;
  readonly source: "browser-localStorage";
  readonly payload: string;
}

export function getDesktopSavePath(): string {
  return path.join(app.getPath("userData"), SAVE_FILE_NAME);
}

export function getDesktopSaveBackupPath(): string {
  return path.join(app.getPath("userData"), SAVE_BACKUP_FILE_NAME);
}

export function readDesktopSavePayloadSync(): string | null {
  const savePath = getDesktopSavePath();
  const primary = readDesktopSaveFilePayload(savePath);
  if (primary.ok) return primary.payload;

  logSaveReadFailure(savePath, primary, "checking backup");

  const backupPath = getDesktopSaveBackupPath();
  const backup = readDesktopSaveFilePayload(backupPath);
  if (backup.ok) {
    restoreDesktopSaveFromBackupSync(backupPath, savePath);
    console.warn(`[desktop-save] Recovered from backup save at ${backupPath}.`);
    return backup.payload;
  }

  logSaveReadFailure(backupPath, backup, "using web fallback");
  return null;
}

export async function writeDesktopSavePayload(payload: string): Promise<string> {
  const savePath = getDesktopSavePath();
  const backupPath = getDesktopSaveBackupPath();
  const directory = path.dirname(savePath);
  await fs.promises.mkdir(directory, { recursive: true });
  await writeDesktopSaveBackupIfValid(savePath, backupPath);

  const saveFile: DesktopSaveV1 = {
    version: DESKTOP_SAVE_SCHEMA_VERSION,
    migratedAt: new Date().toISOString(),
    source: "browser-localStorage",
    payload
  };
  const tempPath = path.join(
    directory,
    `${SAVE_FILE_NAME}.${process.pid}.${Date.now()}.tmp`
  );

  await fs.promises.writeFile(tempPath, JSON.stringify(saveFile, null, 2), {
    encoding: "utf8",
    flag: "wx"
  });
  await fs.promises.rename(tempPath, savePath);
  return savePath;
}

type DesktopSaveReadResult =
  | { readonly ok: true; readonly payload: string }
  | {
      readonly ok: false;
      readonly reason: "missing" | "invalid-schema" | "parse-error";
      readonly error?: unknown;
    };

function readDesktopSaveFilePayload(savePath: string): DesktopSaveReadResult {
  if (!fs.existsSync(savePath)) {
    return { ok: false, reason: "missing" };
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(savePath, "utf8")) as unknown;
    if (!isDesktopSaveV1(parsed)) {
      return { ok: false, reason: "invalid-schema" };
    }
    return { ok: true, payload: parsed.payload };
  } catch (error) {
    return { ok: false, reason: "parse-error", error };
  }
}

function logSaveReadFailure(
  savePath: string,
  result: Exclude<DesktopSaveReadResult, { readonly ok: true }>,
  fallback: string
): void {
  if (result.reason === "missing") {
    console.info(`[desktop-save] No save file at ${savePath}; ${fallback}.`);
    return;
  }

  if (result.reason === "invalid-schema") {
    console.warn(`[desktop-save] Unrecognized save schema at ${savePath}; ${fallback}.`);
    return;
  }

  console.warn(`[desktop-save] Could not parse ${savePath}; ${fallback}.`, result.error);
}

function restoreDesktopSaveFromBackupSync(
  backupPath: string,
  savePath: string
): void {
  try {
    fs.mkdirSync(path.dirname(savePath), { recursive: true });
    fs.copyFileSync(backupPath, savePath);
  } catch (error) {
    console.warn(
      `[desktop-save] Backup save was readable but could not restore ${savePath}.`,
      error
    );
  }
}

async function writeDesktopSaveBackupIfValid(
  savePath: string,
  backupPath: string
): Promise<void> {
  if (!readDesktopSaveFilePayload(savePath).ok) return;

  const tempPath = `${backupPath}.${process.pid}.${Date.now()}.tmp`;
  await fs.promises.copyFile(savePath, tempPath);
  await fs.promises.rename(tempPath, backupPath);
}

function isDesktopSaveV1(value: unknown): value is DesktopSaveV1 {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    (value as { version?: unknown }).version === DESKTOP_SAVE_SCHEMA_VERSION &&
    (value as { source?: unknown }).source === "browser-localStorage" &&
    typeof (value as { payload?: unknown }).payload === "string"
  );
}
