import { describe, expect, it } from "vitest";
import {
  getForgeExtraResources,
  STEAM_APPID_RESOURCE_FLAG
} from "./forgeResources";

describe("desktop Forge extra resources", () => {
  it("does not package the Spacewar steam_appid.txt by default", () => {
    expect(getForgeExtraResources({})).toEqual(["../dist"]);
  });

  it("can opt into packaging steam_appid.txt for local package smoke only", () => {
    expect(getForgeExtraResources({ [STEAM_APPID_RESOURCE_FLAG]: "1" }))
      .toEqual(["../dist", "steam_appid.txt"]);
  });
});
