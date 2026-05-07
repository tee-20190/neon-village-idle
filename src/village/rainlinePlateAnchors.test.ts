import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { PAINTED_HIT_ZONES } from "./VillageScene";
import { RAINLINE_PLATE_ANCHOR_TO_BUILDING } from "./RainlinePlate";

vi.mock("phaser", () => ({
  default: {
    Scene: class Scene {
      constructor(public key?: string) {}
    },
    Input: { Keyboard: { JustDown: () => false } },
    Math: {
      Between: () => 0,
      Distance: { Between: () => 0 }
    }
  }
}));

type PlateAnchorRect = {
  readonly xPct: number;
  readonly yPct: number;
  readonly wPct: number;
  readonly hPct: number;
};

describe("rainline plate anchor parity", () => {
  it("keeps artifact data-anchor rectangles aligned with painted hit zones", () => {
    const html = readFileSync(
      resolve(
        process.cwd(),
        "visuals/generated/claude-ai/rainline_plate_v1_raw.html"
      ),
      "utf8"
    );
    const anchors = extractAnchorRects(html);

    expect(Object.keys(anchors).sort()).toEqual(
      Object.keys(RAINLINE_PLATE_ANCHOR_TO_BUILDING).sort()
    );

    for (const [anchorName, buildingId] of Object.entries(
      RAINLINE_PLATE_ANCHOR_TO_BUILDING
    )) {
      const actual = anchors[anchorName];
      const expected = PAINTED_HIT_ZONES[buildingId];

      expect(actual.xPct).toBeCloseTo(expected.xPct, 3);
      expect(actual.yPct).toBeCloseTo(expected.yPct, 3);
      expect(actual.wPct).toBeCloseTo(expected.wPct, 3);
      expect(actual.hPct).toBeCloseTo(expected.hPct, 3);
    }
  });
});

function extractAnchorRects(html: string): Record<string, PlateAnchorRect> {
  const anchors: Record<string, PlateAnchorRect> = {};
  const anchorPattern =
    /<div\s+data-anchor="([^"]+)"[^>]*style="([^"]+)"[^>]*><\/div>/g;

  for (const match of html.matchAll(anchorPattern)) {
    const [, anchorName, style] = match;
    const values = parseStylePercentages(style);
    anchors[anchorName] = {
      xPct: values.left,
      yPct: values.top,
      wPct: values.width,
      hPct: values.height
    };
  }

  return anchors;
}

function parseStylePercentages(style: string): Record<string, number> {
  const values: Record<string, number> = {};
  for (const declaration of style.split(";")) {
    const [property, rawValue] = declaration.split(":").map((part) => part.trim());
    if (!property || !rawValue || !rawValue.endsWith("%")) continue;
    values[property] = Number(rawValue.replace("%", "")) / 100;
  }
  return values;
}
