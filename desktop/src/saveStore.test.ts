import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getPathMock } = vi.hoisted(() => ({
  getPathMock: vi.fn()
}));

vi.mock("electron", () => ({
  app: {
    getPath: getPathMock
  }
}));

import {
  getDesktopSaveBackupPath,
  getDesktopSavePath,
  readDesktopSavePayloadSync,
  writeDesktopSavePayload
} from "./saveStore";

describe("desktop save store", () => {
  let tempDirectory: string;

  beforeEach(() => {
    tempDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "neon-village-save-"));
    getPathMock.mockReset();
    getPathMock.mockReturnValue(tempDirectory);
  });

  afterEach(() => {
    fs.rmSync(tempDirectory, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it("keeps the previous valid desktop save as a backup", async () => {
    await writeDesktopSavePayload("first-save");
    await writeDesktopSavePayload("second-save");

    expect(readDesktopSavePayloadSync()).toBe("second-save");
    expect(readDesktopSavePayloadFile(getDesktopSaveBackupPath())).toBe("first-save");
  });

  it("recovers and restores the primary save from the backup", async () => {
    await writeDesktopSavePayload("first-save");
    await writeDesktopSavePayload("second-save");

    fs.writeFileSync(getDesktopSavePath(), "{not-json", "utf8");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    expect(readDesktopSavePayloadSync()).toBe("first-save");
    expect(readDesktopSavePayloadFile(getDesktopSavePath())).toBe("first-save");
    expect(warn.mock.calls.some(([message]) => String(message).includes("Recovered"))).toBe(
      true
    );
  });

  it("does not overwrite a valid backup with a corrupt primary save", async () => {
    await writeDesktopSavePayload("first-save");
    await writeDesktopSavePayload("second-save");

    fs.writeFileSync(getDesktopSavePath(), "{not-json", "utf8");
    await writeDesktopSavePayload("third-save");

    expect(readDesktopSavePayloadFile(getDesktopSavePath())).toBe("third-save");
    expect(readDesktopSavePayloadFile(getDesktopSaveBackupPath())).toBe("first-save");
  });
});

function readDesktopSavePayloadFile(savePath: string): string {
  const parsed = JSON.parse(fs.readFileSync(savePath, "utf8")) as { payload: string };
  return parsed.payload;
}
