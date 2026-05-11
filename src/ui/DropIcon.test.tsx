import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  DROP_ICON_ASSET_URLS,
  DropIcon,
  getDropIconAssetUrl
} from "./DropIcon";

afterEach(() => {
  cleanup();
});

describe("DropIcon", () => {
  it("maps shipped Canal Silt and Lantern Watch rasters by canonical drop id", () => {
    expect(Object.keys(DROP_ICON_ASSET_URLS).sort()).toEqual([
      "drop.amber_loupe",
      "drop.canal_spool",
      "drop.drain_hook",
      "drop.lantern_bead",
      "drop.match_tin",
      "drop.pebble_knot",
      "drop.silt_glass",
      "drop.wick_trimmer"
    ]);

    render(
      <DropIcon
        dropId="drop.lantern_bead"
        label="Lantern Bead"
        slot="charm"
        size="hero"
      />
    );

    const icon = screen.getByRole("img", { name: "Lantern Bead" });
    expect(icon.getAttribute("data-region")).toBe("drop-icon");
    expect(icon.getAttribute("data-drop-id")).toBe("drop.lantern_bead");
    expect(icon.getAttribute("data-drop-slot")).toBe("charm");
    expect(icon.getAttribute("data-drop-icon-size")).toBe("hero");
    expect(icon.getAttribute("data-drop-icon-state")).toBe("asset");
    expect(icon.querySelector("img")?.getAttribute("src")).toContain(
      "lantern_bead_256.webp"
    );
    expect(getDropIconAssetUrl("drop.lantern_bead")).toContain(
      "lantern_bead_192.webp"
    );
    expect(getDropIconAssetUrl("drop.lantern_bead", "hero")).toContain(
      "lantern_bead_256.webp"
    );
  });

  it("renders stable blank-state slots for missing icon files", () => {
    render(
      <DropIcon
        dropId="drop.mossglass"
        label="Mossglass"
        slot="lens"
        size="grid"
      />
    );

    const icon = screen.getByRole("img", { name: "Mossglass" });
    expect(icon.getAttribute("data-drop-id")).toBe("drop.mossglass");
    expect(icon.getAttribute("data-drop-icon-state")).toBe("blank");
    expect(icon.querySelector("img")).toBeNull();
    expect(icon.querySelector("svg")).toBeTruthy();
    expect(getDropIconAssetUrl("drop.mossglass")).toBeNull();
  });

  it("keeps the required visual size contracts in CSS", () => {
    const dropIconCss = read("src/ui/DropIcon.css");
    const revealCss = read("src/ui/RevealCards.css");
    const chromeCss = read("src/ui/chrome/chrome.css");

    expect(dropIconCss).toContain("--drop-icon-size: 96px");
    expect(revealCss).toContain("--drop-icon-size: 160px");
    expect(chromeCss).toMatch(/chrome-top-bar-resources img[\s\S]*width: 18px/);
    expect(chromeCss).toMatch(/chrome-quickbar-icon[\s\S]*width: 28px/);
    expect(chromeCss).toMatch(/chrome-quickbar-icon[\s\S]*height: 28px/);
  });
});

function read(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}
