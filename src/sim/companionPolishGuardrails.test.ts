import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("companion polish guardrails", () => {
  it("keeps companion sim helpers free of UI/runtime imports", () => {
    for (const file of [
      "src/sim/companionHabitat.ts",
      "src/sim/companionPresentation.ts"
    ]) {
      const source = read(file);
      expect(source).not.toMatch(/from ["']react["']/);
      expect(source).not.toMatch(/from ["']phaser["']/i);
      expect(source).not.toContain("document.");
      expect(source).not.toContain("window.");
    }
  });

  it("keeps Companion Habitat visual-only and reduced-motion backed", () => {
    const panel = read("src/ui/CompanionHabitatPanel.tsx");
    const css = read("src/ui/CompanionHabitatPanel.css");

    expect(panel).not.toContain("<img");
    expect(panel).not.toContain("TEXT PLACEHOLDER");
    expect(panel.toLowerCase()).not.toContain("missing art");
    expect(panel).toContain('data-habitat-state');
    expect(panel).toContain('data-region="perch"');
    expect(panel).toContain('data-region="codex-cell"');
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain(".habitat-panel.reduced-motion");
  });

  it("keeps companion placeholders static in VillageScene", () => {
    const source = read("src/village/VillageScene.ts");
    const start = source.indexOf("private refreshCompanionPlaceholders()");
    const end = source.indexOf("private renderFallbackPlate");
    const placeholderBlock = source.slice(start, end);

    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    expect(placeholderBlock).toContain("companion-placeholder:");
    expect(placeholderBlock).not.toMatch(/tween/i);
    expect(placeholderBlock).not.toMatch(/animation/i);
  });

  it("does not introduce a companion top-level panel", () => {
    const controller = read("src/ui/gameController.ts");
    const activePanelType = controller.slice(
      controller.indexOf("export type ActivePanel"),
      controller.indexOf("export interface GameControllerCallbacks")
    );

    expect(activePanelType).not.toContain("companion");
    expect(activePanelType).not.toContain("habitat");
  });
});

function read(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}
