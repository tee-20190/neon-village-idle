import { describe, expect, it } from "vitest";
import {
  COMPANION_SURFACE_COPY,
  getCompanionCodexCopy,
  getCompanionPresentationCopy
} from "./companionPresentation";
import { getCompanionDefinition } from "../content/companionDefinitions";
import type { CompanionInstance } from "./types";

const FORBIDDEN_COPY_TERMS = [
  "casino",
  "jackpot",
  "loot",
  "slot machine",
  "gamble",
  "gacha",
  "pet",
  "drop rate"
];

describe("companion presentation copy", () => {
  it("derives cozy reveal and detail copy for a Glowhouse companion", () => {
    const copy = getCompanionPresentationCopy(
      makeCompanion(1, "companion.rowan_sprout", "market_alley_ruins", 2),
      0
    );

    expect(copy).toMatchObject({
      revealTitle: "Rowan Sprout found the warm path back",
      revealBody:
        "Market Alley Ruins left a remembered visitor for the Glowhouse habitat.",
      revealDetail: "+0.3% route yield / bond level 2",
      rosterDetail: "Glowhouse habitat / bond level 2",
      displayedDetail: "+0.3% route yield / bond level 2"
    });
    expect(copy?.selectedDetail).toContain("displayed in slot 1");
    expectCopyAllowsNoForbiddenTerms(copy);
  });

  it("derives Plaza companion copy with origin, habitat, modifier, and bond", () => {
    const copy = getCompanionPresentationCopy(
      makeCompanion(2, "companion.dock_mote", "flooded_server_farm", 1),
      null
    );

    expect(copy?.revealBody).toContain("Flooded Server Farm");
    expect(copy?.revealBody).toContain("Commons Plaza habitat");
    expect(copy?.revealDetail).toBe("-0.015% route time / bond level 1");
    expect(copy?.selectedDetail).toContain("not displayed");
    expectCopyAllowsNoForbiddenTerms(copy);
  });

  it("returns codex copy for discovered and undiscovered rows", () => {
    const definition = getCompanionDefinition("companion.cinder_wisp");
    expect(definition).toBeTruthy();
    const discovered = getCompanionCodexCopy(
      definition!,
      makeCompanion(3, "companion.cinder_wisp", "neon_drain_switchyard", 0)
    );
    const undiscovered = getCompanionCodexCopy(definition!, null);

    expect(discovered).toEqual({
      title: "Cinder Wisp",
      detail: "Commons Plaza habitat / bond level 0"
    });
    expect(undiscovered).toEqual({
      title: "Undiscovered",
      detail: "Commons Plaza habitat trace waiting."
    });
    expectCopyAllowsNoForbiddenTerms({
      ...discovered,
      ...undiscovered,
      ...COMPANION_SURFACE_COPY
    });
  });
});

function makeCompanion(
  instanceId: number,
  defId: string,
  discoveredFromRoute: CompanionInstance["discoveredFromRoute"],
  bondLevel: number
): CompanionInstance {
  return {
    instanceId,
    defId,
    bondXp: 0,
    bondLevel,
    discoveredAt: instanceId * 100,
    discoveredFromRoute,
    lastBondedAt: null
  };
}

function expectCopyAllowsNoForbiddenTerms(copy: unknown): void {
  const text = JSON.stringify(copy).toLowerCase();
  for (const term of FORBIDDEN_COPY_TERMS) {
    expect(text).not.toContain(term);
  }
}
