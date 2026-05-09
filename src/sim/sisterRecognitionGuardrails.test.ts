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

  it("keeps Sister scenelets text-only placeholders", () => {
    const ledger = read("src/ui/AtlasEvidenceLedger.tsx");
    const content = read("src/content/sisterRecognition.ts").toLowerCase();

    expect(ledger).not.toContain("<img");
    expect(ledger).toContain("data-sister-scene-id");
    expect(ledger).toContain("data-replacement-kind");
    expect(ledger).toContain("data-audio-cue-key");
    expect(content).not.toContain("open greenline");
    expect(content).not.toContain("travel now");
    expect(content).not.toContain("playable");
  });
});

function read(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}
