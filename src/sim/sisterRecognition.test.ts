import { describe, expect, it } from "vitest";

import { createEmptyRouteCompletions, createInitialGameState } from "./core";
import {
  acknowledgeSisterScene,
  getSisterRecognitionView
} from "./sisterRecognition";
import type { GameState } from "./types";

describe("sister recognition chain", () => {
  it("stays locked before the first Watershed Seal purchase", () => {
    const state = withFirstWatershed(createInitialGameState(0));
    const view = getSisterRecognitionView(state);

    expect(view.unlocked).toBe(false);
    expect(view.pendingScene).toBeNull();
    expect(view.sceneRows.map((row) => row.status)).toEqual([
      "locked",
      "locked",
      "locked"
    ]);
    expect(view.dockSummary).toContain("spend a Watershed Seal");
  });

  it("derives pending scenes from seal purchase and evidence state", () => {
    const state = withRouteEvidence(withFirstSeal(withFirstWatershed(createInitialGameState(0))));
    const view = getSisterRecognitionView(state);

    expect(view.unlocked).toBe(true);
    expect(view.pendingScene?.id).toBe("sister.dock_first_watershed");
    expect(view.sceneRows.map((row) => [row.id, row.status])).toEqual([
      ["sister.dock_first_watershed", "pending"],
      ["sister.first_evidence_line", "pending"],
      ["sister.greenline_warning", "pending"]
    ]);
    expect(view.sceneRows[2].line).toContain("not a door");
  });

  it("acknowledges only eligible pending scenes without duplicates", () => {
    const locked = acknowledgeSisterScene(
      withFirstWatershed(createInitialGameState(0)),
      "sister.dock_first_watershed"
    );
    expect(locked.sisterScenesSeen).toEqual([]);

    const eligible = withRouteEvidence(withFirstSeal(withFirstWatershed(createInitialGameState(0))));
    const first = acknowledgeSisterScene(eligible, "sister.dock_first_watershed");
    const duplicate = acknowledgeSisterScene(first, "sister.dock_first_watershed");

    expect(first.sisterScenesSeen).toEqual(["sister.dock_first_watershed"]);
    expect(duplicate.sisterScenesSeen).toEqual(["sister.dock_first_watershed"]);
    expect(getSisterRecognitionView(duplicate).sceneRows[0].status).toBe("seen");
  });
});

function withFirstWatershed(state: GameState): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      watershed: {
        ...state.prestige.watershed,
        generation: 1,
        lifetimeMarks: 1
      }
    }
  };
}

function withFirstSeal(state: GameState): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      watershed: {
        ...state.prestige.watershed,
        sealLevels: {
          ...state.prestige.watershed.sealLevels,
          rows_under_glass: 1
        }
      }
    }
  };
}

function withRouteEvidence(state: GameState): GameState {
  const completions = createEmptyRouteCompletions();
  completions.market_alley_ruins = 1;
  return {
    ...state,
    prestige: {
      ...state.prestige,
      lifetimeRouteCompletions: completions
    }
  };
}
