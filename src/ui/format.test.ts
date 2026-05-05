import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { RESOURCE_HARD_CAPS } from "../sim/finiteCap";
import {
  formatExpeditionProgress,
  formatRate,
  formatResourceAmount
} from "./format";

const SOURCE_ROOT = join(process.cwd(), "src");

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    const stat = statSync(path);

    if (stat.isDirectory()) {
      return sourceFiles(path);
    }

    return /\.(ts|tsx)$/.test(entry) ? [path] : [];
  });
}

describe("resource formatting", () => {
  it("renders resource amounts below 1,000 as bare integers", () => {
    expect(formatResourceAmount("biomass", 999)).toBe("999");
  });

  it("renders thousands with k suffix", () => {
    expect(formatResourceAmount("biomass", 1_500)).toBe("1.5k");
  });

  it("renders millions with m suffix", () => {
    expect(formatResourceAmount("biomass", 1_500_000)).toBe("1.5m");
  });

  it("renders billions with b suffix when needed", () => {
    expect(formatResourceAmount("biomass", 1_500_000_000)).toBe("1.5b");
  });

  it("renders at-cap values with an at cap suffix", () => {
    expect(
      formatResourceAmount("biomass", RESOURCE_HARD_CAPS.biomass)
    ).toMatch(/ at cap$/);
  });

  it("renders NaN and infinity as zero", () => {
    expect(formatResourceAmount("biomass", Number.NaN)).toBe("0");
    expect(formatResourceAmount("biomass", Number.POSITIVE_INFINITY)).toBe("0");
    expect(formatResourceAmount("biomass", Number.NEGATIVE_INFINITY)).toBe("0");
  });

  it("formats rates per second", () => {
    expect(formatRate(120, 60)).toBe("2/s");
  });

  it("formats invalid rates as zero per second", () => {
    expect(formatRate(Number.NaN, 60)).toBe("0/s");
    expect(formatRate(120, 0)).toBe("0/s");
    expect(formatRate(120, Number.NaN)).toBe("0/s");
  });

  it("never emits scientific notation", () => {
    const values = [
      1_000,
      1_500_000,
      1_500_000_000,
      RESOURCE_HARD_CAPS.biomass,
      RESOURCE_HARD_CAPS.scrap,
      RESOURCE_HARD_CAPS.routeData
    ];
    const formatted = values.map((value) =>
      formatResourceAmount("biomass", value)
    );

    expect(formatted.join(" ")).not.toMatch(/e\+|e-/i);
  });

  it("never emits letter-pair or meme suffixes", () => {
    const values = [
      1_000,
      1_500_000,
      1_500_000_000,
      RESOURCE_HARD_CAPS.biomass
    ];
    const formatted = values.map((value) =>
      formatResourceAmount("biomass", value)
    );

    expect(formatted.join(" ")).not.toMatch(/\d+(aa|bb|cc|dd|qq)$/i);
    expect(formatted.join(" ")).not.toMatch(/meme|illion/i);
  });
});

describe("expedition progress formatting", () => {
  it("starts at zero progress with full remaining time", () => {
    expect(
      formatExpeditionProgress({ remainingMs: 110_000, durationMs: 110_000 })
    ).toMatchObject({
      progressFraction: 0,
      remainingLabel: "1:50"
    });
  });

  it("ends at full progress with no remaining time", () => {
    expect(
      formatExpeditionProgress({ remainingMs: 0, durationMs: 110_000 })
    ).toMatchObject({
      progressFraction: 1,
      remainingLabel: "0:00"
    });
  });

  it("reports elapsed fraction while keeping the label remaining-only", () => {
    const progress = formatExpeditionProgress({
      remainingMs: 55_000,
      durationMs: 110_000
    });

    expect(progress.progressFraction).toBeCloseTo(0.5);
    expect(progress.remainingLabel).toBe("0:55");
    expect(progress.remainingLabel).not.toContain("/");
  });
});

describe("resource formatter call-site audit", () => {
  it("does not format resource amounts through generic number helpers", () => {
    const violations = sourceFiles(SOURCE_ROOT).flatMap((file) => {
      const source = readFileSync(file, "utf8");
      const matches = [
        ...source.matchAll(
          /\bformatNumber\([^)\n]*(resources\.|ResourceId|resource)[^)\n]*\)/g
        ),
        ...source.matchAll(/\bformat\([^)\n]*resources\.[^)\n]*\)/g),
        ...source.matchAll(
          /\bformatShort\([^)\n]*(resources\.|resource|gained|amount)[^)\n]*\)/g
        )
      ];

      return matches.map((match) => `${file}: ${match[0]}`);
    });

    expect(violations).toEqual([]);
  });
});

describe("finite-cap dependency audit", () => {
  it("does not import arbitrary precision number libraries", () => {
    const preciseNames = [
      ["Big", "Number"].join(""),
      ["Dec", "imal"].join(""),
      ["Lo", "ng"].join(""),
      ["Big", "Int"].join("")
    ];
    const violations = sourceFiles(SOURCE_ROOT).flatMap((file) => {
      const source = readFileSync(file, "utf8");
      const matches = [
        ...source.matchAll(
          /from\s+["'](?:break_eternity\.js|decimal\.js|mathjs|math\.js|long)["']/g
        ),
        ...source.matchAll(
          new RegExp(`\\b(?:${preciseNames.join("|")})\\b`, "g")
        )
      ];

      return matches.map((match) => `${file}: ${match[0]}`);
    });

    expect(violations).toEqual([]);
  });
});
