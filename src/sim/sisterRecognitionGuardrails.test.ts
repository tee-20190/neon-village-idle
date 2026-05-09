import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("sister recognition guardrails", () => {
  it("keeps sister recognition helpers free of UI/runtime imports", () => {
    for (const file of [
      "src/sim/sisterRecognition.ts",
      "src/content/sisterRecognition.ts"
    ]) {
      const source = read(file);
      expect(source).not.toMatch(/from ["']react["']/);
      expect(source).not.toMatch(/from ["']phaser["']/i);
      expect(source).not.toContain("document.");
      expect(source).not.toContain("window.");
    }
  });

  it("keeps Sister scenelet sources visual-only and sealed", () => {
    const ledger = read("src/ui/AtlasEvidenceLedger.tsx");
    const scenelet = read("src/ui/scenelets/SisterChainScenelet.tsx");
    const sceneletCss = read("src/ui/scenelets/SisterChainScenelet.css");
    const content = read("src/content/sisterRecognition.ts").toLowerCase();

    expect(ledger).not.toContain("<img");
    expect(ledger).toContain("data-sister-scene-id");
    expect(ledger).toContain("data-replacement-kind");
    expect(ledger).toContain("data-audio-cue-key");
    expect(scenelet).not.toMatch(/from ["'].*sim/i);
    expect(scenelet).not.toMatch(/from ["'].*phaser/i);
    expect(scenelet).not.toContain("AudioEngine");
    expect(scenelet).not.toContain("<img");
    expect(scenelet).not.toContain("new URL(");
    expect(scenelet).toContain('data-region="sister-silhouette"');
    expect(scenelet).toContain('data-region="postcard-cue"');
    expect(sceneletCss).toContain('[data-scenelet-state="reduced-motion"]');
    expect(content).not.toContain("open greenline");
    expect(content).not.toContain("travel now");
    expect(content).not.toContain("playable");
  });
});

function read(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}
