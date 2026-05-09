import { describe, expect, it } from "vitest";

import { createInitialGameState } from "../sim/state";
import { getVillageVisualState } from "./visualState";
import {
  getNpcAmbientLine,
  getNpcRecognitionEvents
} from "./npcRecognition";
import type { VillageTransitionKey } from "./visualTypes";

describe("npc recognition derivation", () => {
  it("maps transition keys into prioritized unsaved recognition events", () => {
    const visual = getVillageVisualState({
      ...createInitialGameState(0),
      prestige: {
        ...createInitialGameState(0).prestige,
        watershed: {
          ...createInitialGameState(0).prestige.watershed,
          generation: 1,
          lifetimeMarks: 1,
          sealLevels: {
            ...createInitialGameState(0).prestige.watershed.sealLevels,
            rows_under_glass: 1
          }
        },
        signalArchive: {
          ...createInitialGameState(0).prestige.signalArchive,
          completedConditionIds: ["switchyard_blackout"]
        }
      }
    });
    const transitionKeys: VillageTransitionKey[] = [
      "project:skylights",
      "route:route02",
      "archive:archive01",
      "condition:condition01",
      "prestige:firstWatershedComplete",
      "ambientCue:miriObjectiveChanged"
    ];

    const events = getNpcRecognitionEvents(transitionKeys, visual);

    expect(events).toHaveLength(5);
    expect(events[0]).toMatchObject({
      eventId: "sister:first-watershed-dock",
      npcId: "sister",
      zoneId: "rainline-dock"
    });
    expect(events.map((event) => event.transitionKey)).toEqual(
      expect.arrayContaining([
        "route:route02",
        "archive:archive01",
        "condition:condition01",
        "project:skylights"
      ])
    );
  });

  it("derives ambient lines for Miri and Sister from visual state", () => {
    const visual = getVillageVisualState({
      ...createInitialGameState(0),
      discoveries: [
        "market_alley_ruins",
        "flooded_server_farm",
        "canal_relay_rooftops"
      ],
      prestige: {
        ...createInitialGameState(0).prestige,
        watershed: {
          ...createInitialGameState(0).prestige.watershed,
          generation: 1,
          lifetimeMarks: 1,
          sealLevels: {
            ...createInitialGameState(0).prestige.watershed.sealLevels,
            rows_under_glass: 1
          }
        }
      }
    });

    expect(getNpcAmbientLine("sister", visual, "rainline-dock")).toContain(
      "You spent a mark"
    );
    expect(getNpcAmbientLine("miri", visual, "rainline-dock")).toContain(
      "postcard line"
    );
  });
});
