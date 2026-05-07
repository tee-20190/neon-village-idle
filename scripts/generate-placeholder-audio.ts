import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const PLACEHOLDER_OGG_HEADER = Buffer.from([
  0x4f, 0x67, 0x67, 0x53, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x00
]);

export function ensurePlaceholderOgg(rootRelativePath: string): void {
  const outputPath = resolve(process.cwd(), rootRelativePath);
  if (existsSync(outputPath) && statSync(outputPath).size > 0) return;

  mkdirSync(dirname(outputPath), { recursive: true });
  const ffmpeg = spawnSync(
    "ffmpeg",
    [
      "-f",
      "lavfi",
      "-i",
      "anullsrc=r=44100:cl=stereo",
      "-t",
      "1",
      "-c:a",
      "libvorbis",
      "-q:a",
      "0",
      outputPath
    ],
    { stdio: "ignore" }
  );
  if (ffmpeg.status === 0) return;

  writeFileSync(outputPath, PLACEHOLDER_OGG_HEADER);
}
