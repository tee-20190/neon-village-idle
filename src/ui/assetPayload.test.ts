import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const DROP_NAMES = [
  "silt_glass",
  "canal_spool",
  "drain_hook",
  "pebble_knot",
  "amber_loupe",
  "wick_trimmer",
  "match_tin",
  "lantern_bead"
] as const;

describe("optimized UI asset payload", () => {
  it("keeps the wired drop WebP derivatives under the V17 runtime budget", () => {
    const paths = DROP_NAMES.flatMap((name) => [
      `visuals/generated/drops/optimized/${name}_192.webp`,
      `visuals/generated/drops/optimized/${name}_256.webp`
    ]);
    const totalBytes = paths.reduce((sum, path) => sum + stat(path).size, 0);

    expect(totalBytes).toBeLessThanOrEqual(200 * 1024);
    for (const path of paths) {
      expect(read(path).subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(read(path).subarray(8, 12).toString("ascii")).toBe("WEBP");
    }
  });

  it("keeps the optimized Greenline postcard under the V17 runtime budget", () => {
    const path =
      "visuals/generated/atlas/optimized/tier_1_greenline_postcard_384.webp";

    expect(stat(path).size).toBeLessThanOrEqual(80 * 1024);
    expect(read(path).subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(read(path).subarray(8, 12).toString("ascii")).toBe("WEBP");
  });

  it("keeps the Rainline Commons hub mark on its V23 runtime derivative", () => {
    const path = "visuals/generated/runtime/rainline_commons_hub_mark_512.webp";

    expect(stat(path).size).toBeLessThanOrEqual(60 * 1024);
    expect(read(path).subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(read(path).subarray(8, 12).toString("ascii")).toBe("WEBP");
  });
});

function stat(path: string) {
  return statSync(resolve(process.cwd(), path));
}

function read(path: string): Buffer {
  return readFileSync(resolve(process.cwd(), path));
}
