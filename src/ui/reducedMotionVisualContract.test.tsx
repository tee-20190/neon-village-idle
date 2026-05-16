import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LoadingTransition } from "./chrome/Chrome";

const MATRIX_ROWS = [
  {
    id: "toast-slide",
    file: "src/ui/chrome/chrome.css",
    snippets: [
      "animation-name: chrome-toast-fade",
      "[data-region=\"notification-toast\"][data-reduced-motion=\"true\"]",
      "@keyframes chrome-toast-fade"
    ]
  },
  {
    id: "panel-open",
    file: "src/App.css",
    snippets: [
      "@media (prefers-reduced-motion: no-preference)",
      ".game-frame:not(.reduced-motion) .panel",
      "@keyframes panel-enter"
    ]
  },
  {
    id: "tile-hover",
    file: "src/ui/chrome/chrome.css",
    snippets: [
      ".reduced-motion .chrome-quickbar [data-region=\"quickbar-tile\"]:hover",
      "transform: none"
    ]
  },
  {
    id: "button-hover",
    file: "src/ui/chrome/chrome.css",
    snippets: [
      ".reduced-motion .chrome-button:not(:disabled):hover",
      "transform: none"
    ]
  },
  {
    id: "tooltip-fade",
    file: "src/styles/chromeTokens.css",
    snippets: [
      "--t-tooltip-show-delay: 0ms",
      "--t-tooltip-dismiss: 0ms"
    ]
  },
  {
    id: "toast-emanation",
    file: "src/ui/chrome/chrome.css",
    snippets: [
      "[data-toast-type=\"companion\"] .chrome-toast-edge",
      "[data-toast-type=\"sister\"] .chrome-toast-edge"
    ]
  },
  {
    id: "brass-pulse",
    file: "src/ui/chrome/chrome.css",
    snippets: [
      "chrome-panel-frame[data-state=\"active\"] .chrome-panel-corner",
      "animation: none",
      "opacity: 0.86"
    ]
  },
  {
    id: "loading-spinner",
    file: "src/ui/chrome/chrome.css",
    snippets: [
      ".chrome-loading-transition[data-reduced-motion=\"true\"] svg",
      "animation: none",
      "opacity: 0.62"
    ]
  },
  {
    id: "command-station-backdrop",
    file: "src/ui/CommandStationBackdrop.css",
    snippets: [
      ".command-station-backdrop[data-reduced-motion=\"true\"] *",
      "animation: none",
      "@media (prefers-reduced-motion: reduce)"
    ]
  }
] as const;

const VISUAL_CSS_FILES = [
  "src/App.css",
  "src/ui/TitleScreen.css",
  "src/ui/CommandConsole.css",
  "src/ui/CommandStationBackdrop.css",
  "src/village/RainlinePlate.css",
  "src/village/HubZonePlate.css",
  "src/ui/DispatchLockerPanel.css",
  "src/ui/CompanionHabitatPanel.css",
  "src/ui/AtlasEvidenceLedger.css",
  "src/ui/RevealCards.css",
  "src/ui/RarityFrame.css",
  "src/ui/scenelets/SisterChainScenelet.css",
  "src/ui/chrome/chrome.css"
] as const;

const TRANSFORM_KEYFRAME_COVERAGE = new Set([
  "src/App.css::panel-enter",
  "src/App.css::core-loop-scan",
  "src/App.css::core-feedback-rise",
  "src/App.css::core-hotspot-pulse",
  "src/App.css::portrait-drift",
  "src/App.css::signal-sweep",
  "src/ui/TitleScreen.css::rain-fall",
  "src/ui/TitleScreen.css::sway",
  "src/ui/TitleScreen.css::drone-drift",
  "src/ui/TitleScreen.css::shimmer",
  "src/ui/TitleScreen.css::logo-fade-in",
  "src/ui/TitleScreen.css::tagline-in",
  "src/ui/TitleScreen.css::menu-in",
  "src/ui/TitleScreen.css::title-commons-wire-sway",
  "src/ui/CommandConsole.css::command-delta-pop",
  "src/village/RainlinePlate.css::garlandSway",
  "src/village/RainlinePlate.css::rainFall",
  "src/village/HubZonePlate.css::hub-zone-rain-drift",
  "src/ui/DispatchLockerPanel.css::drop-reveal-fade",
  "src/ui/CompanionHabitatPanel.css::drop-fall",
  "src/ui/RevealCards.css::reveal-card-enter",
  "src/ui/RarityFrame.css::rarity-amber-pulse",
  "src/ui/scenelets/SisterChainScenelet.css::sister-scenelet-rain-fall",
  "src/ui/scenelets/SisterChainScenelet.css::sister-scenelet-bulb-pulse-dock",
  "src/ui/scenelets/SisterChainScenelet.css::sister-scenelet-bulb-pulse-sister",
  "src/ui/chrome/chrome.css::chrome-toast-enter",
  "src/ui/chrome/chrome.css::chrome-spinner"
]);

afterEach(() => {
  cleanup();
});

describe("visual reduced-motion contract", () => {
  it("keeps the flagship chrome fallback matrix represented in live CSS", () => {
    for (const row of MATRIX_ROWS) {
      const css = read(row.file);
      for (const snippet of row.snippets) {
        expect(css, `${row.id} missing ${snippet}`).toContain(snippet);
      }
    }
  });

  it("tracks every transform-bearing visual keyframe with reduced-motion coverage", () => {
    const uncovered: string[] = [];

    for (const file of VISUAL_CSS_FILES) {
      const css = read(file);
      const hasReducedMotionPath =
        css.includes("@media (prefers-reduced-motion: reduce)") ||
        css.includes(".reduced-motion") ||
        css.includes("data-reduced-motion");

      for (const keyframe of extractKeyframes(css)) {
        if (!hasTransformMotion(keyframe.body)) continue;
        const key = `${file}::${keyframe.name}`;
        if (!TRANSFORM_KEYFRAME_COVERAGE.has(key) || !hasReducedMotionPath) {
          uncovered.push(key);
        }
      }
    }

    expect(uncovered).toEqual([]);
  });

  it("renders LoadingTransition as static loading text when reduced motion is explicit", () => {
    render(<LoadingTransition reducedMotion line="lighting the lanterns..." />);

    const loading = screen.getByRole("status");
    expect(loading.getAttribute("data-reduced-motion")).toBe("true");
    expect(screen.getByText("loading...")).toBeTruthy();
  });
});

function read(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}

function extractKeyframes(css: string): Array<{ name: string; body: string }> {
  const results: Array<{ name: string; body: string }> = [];
  const matcher = /@keyframes\s+([\w-]+)\s*{/g;
  let match: RegExpExecArray | null;

  while ((match = matcher.exec(css))) {
    let index = matcher.lastIndex;
    let depth = 1;
    while (index < css.length && depth > 0) {
      const char = css[index];
      if (char === "{") depth += 1;
      if (char === "}") depth -= 1;
      index += 1;
    }
    results.push({
      name: match[1],
      body: css.slice(matcher.lastIndex, index - 1)
    });
    matcher.lastIndex = index;
  }

  return results;
}

function hasTransformMotion(body: string): boolean {
  return /\btransform\s*:|translate|scale|rotate/i.test(body);
}
