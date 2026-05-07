import { existsSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { AUDIO_ASSET_MANIFEST } from "./audioAssetManifest";

describe("audio asset manifest", () => {
  it("defines all 14 canonical phase-one OGG assets as non-empty files", () => {
    expect(Object.keys(AUDIO_ASSET_MANIFEST)).toHaveLength(14);

    for (const definition of Object.values(AUDIO_ASSET_MANIFEST)) {
      const path = join(process.cwd(), "public", definition.path.slice(1));
      expect(existsSync(path), definition.id).toBe(true);
      expect(statSync(path).size, definition.id).toBeGreaterThan(0);
    }
  });
});
