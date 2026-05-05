import { app } from "electron";
import fs from "node:fs";
import path from "node:path";

const DESKTOP_SAVE_SCHEMA_VERSION = 1;
const SAVE_FILE_NAME = "save.json";

interface DesktopSaveV1 {
  readonly version: typeof DESKTOP_SAVE_SCHEMA_VERSION;
  readonly migratedAt: string;
  readonly source: "browser-localStorage";
  readonly payload: string;
}

export function getDesktopSavePath(): string {
  return path.join(app.getPath("userData"), SAVE_FILE_NAME);
}

export function readDesktopSavePayloadSync(): string | null {
  const savePath = getDesktopSavePath();
  if (!fs.existsSync(savePath)) {
    console.info(`[desktop-save] No save file at ${savePath}; using web fallback.`);
    return null;
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(savePath, "utf8")) as unknown;
    if (!isDesktopSaveV1(parsed)) {
      console.warn(
        `[desktop-save] Unrecognized save schema at ${savePath}; using fresh/web fallback.`
      );
      return null;
    }
    return parsed.payload;
  } catch (error) {
    console.warn(
      `[desktop-save] Could not parse ${savePath}; using fresh/web fallback.`,
      error
    );
    return null;
  }
}

export async function writeDesktopSavePayload(payload: string): Promise<string> {
  const savePath = getDesktopSavePath();
  const directory = path.dirname(savePath);
  await fs.promises.mkdir(directory, { recursive: true });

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
