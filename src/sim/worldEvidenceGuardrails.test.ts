import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("world evidence guardrails", () => {
  it("keeps world evidence helpers free of UI/runtime imports", () => {
    for (const file of [
      "src/sim/worldEvidence.ts",
      "src/content/worldEvidence.ts"
    ]) {
      const source = read(file);
      expect(source).not.toMatch(/from ["']react["']/);
      expect(source).not.toMatch(/from ["']phaser["']/i);
      expect(source).not.toContain("document.");
      expect(source).not.toContain("window.");
    }
  });

  it("keeps Atlas evidence route postcards asset-light and replacement-hooked", () => {
    const ledger = read("src/ui/AtlasEvidenceLedger.tsx");
    const content = read("src/content/worldEvidence.ts").toLowerCase();

    expect(ledger).not.toContain("<img");
    expect(ledger).toContain('data-region="postcard-slot"');
    expect(ledger).toContain('data-region="evidence-ledger"');
    expect(ledger).toContain("data-replacement-kind");
    expect(ledger).toContain("data-audio-cue-key");
    expect(content).not.toContain("enter now");
    expect(content).not.toContain("travel now");
    expect(content).not.toContain("new world unlocked");
    expect(content).not.toContain("open greenline");
  });

  it("keeps Dock evidence placeholders procedural", () => {
    const source = read("src/village/VillageScene.ts");
    const start = source.indexOf("private createDockPostcardRack()");
    const end = source.indexOf("private updateRainlineAtlasVisibility()");
    const dockBlock = source.slice(start, end);

    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    expect(dockBlock).toContain("dock-postcard-rack");
    expect(dockBlock).not.toContain(".image(");
    expect(dockBlock).not.toContain(".sprite(");
  });
});

function read(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}
