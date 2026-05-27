import { describe, expect, it } from "vitest";

import {
  ascend,
  buildProject,
  completeRoute,
  initialState,
  manualWork,
  startRoute
} from "./engine";
import {
  deriveWorksAudioCueKey,
  deriveWorksAudioHooks,
  latestWorksAudioCueKey,
  parseWorksAudioCueKey
} from "./audioHooks";

describe("Works audio hooks", () => {
  it("derives procedural crank, route, project, and expedition cue keys from state changes", () => {
    let state = {
      ...initialState(),
      hasSeenTitle: true,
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
    const beforeCrank = state;
    state = manualWork(state);
    expect(deriveWorksAudioCueKey(beforeCrank, state)).toBe("manual_crank:1");
    expect(parseWorksAudioCueKey("manual_crank:1")?.id).toBe("manual_crank");
    expect(latestWorksAudioCueKey(state)).toBe("manual_crank:1");

    const beforeRoute = state;
    state = completeRoute(startRoute(state, "sump_dive"));
    expect(deriveWorksAudioCueKey(beforeRoute, state)).toBe("route_return:sump_dive:1");
    expect(latestWorksAudioCueKey(state)).toBe("route_return:sump_dive:1");

    const beforeProject = state;
    state = buildProject(state, "pumphouse_clock");
    expect(deriveWorksAudioCueKey(beforeProject, state)).toBe(
      "project_complete:pumphouse_clock"
    );
    expect(latestWorksAudioCueKey(state)).toBe("project_complete:pumphouse_clock");

    const beforeAscend = state;
    state = ascend(state);
    expect(deriveWorksAudioCueKey(beforeAscend, state)).toBe("major_expedition:1");
    expect(latestWorksAudioCueKey(state)).toBe("major_expedition:1");

    const hooks = deriveWorksAudioHooks(state);
    expect(hooks.find((hook) => hook.id === "route_return")?.assetStatus).toContain(
      "Procedural Web Audio bridge"
    );
    expect(hooks.find((hook) => hook.id === "manual_crank")?.restraint).toContain(
      "Quiet Mode"
    );
    expect(hooks.find((hook) => hook.id === "major_expedition")?.restraint).toContain(
      "Sound toggle"
    );
  });
});
