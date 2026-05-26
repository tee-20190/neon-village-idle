import { describe, expect, it } from "vitest";

import { ascend, buildProject, completeRoute, initialState, startRoute } from "./engine";
import { deriveWorksAudioHooks, latestWorksAudioCueKey } from "./audioHooks";

describe("Works audio hooks", () => {
  it("derives hook-only route, project, and expedition cue keys from proof state", () => {
    let state = {
      ...initialState(),
      r: {
        ...initialState().r,
        scrap: 1_000,
        power: 500,
        light: 200,
        charge: 500,
        height: 200,
        insight: 50
      }
    };
    state = completeRoute(startRoute(state, "sump_dive"));
    expect(latestWorksAudioCueKey(state)).toBe("route_return:sump_dive:1");

    state = buildProject(state, "pumphouse_clock");
    expect(latestWorksAudioCueKey(state)).toBe("project_complete:pumphouse_clock");

    state = ascend(state);
    expect(latestWorksAudioCueKey(state)).toBe("major_expedition:1");

    const hooks = deriveWorksAudioHooks(state);
    expect(hooks.find((hook) => hook.id === "route_return")?.assetStatus).toContain(
      "Hook only"
    );
    expect(hooks.find((hook) => hook.id === "major_expedition")?.restraint).toContain(
      "Sound toggle"
    );
  });
});
