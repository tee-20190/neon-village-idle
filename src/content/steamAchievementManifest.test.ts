import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, ACHIEVEMENT_ORDER } from "./achievements";
import {
  buildSteamAchievementManifest,
  formatSteamAchievementManifestCsv,
  formatSteamAchievementManifestMarkdown,
  validateSteamAchievementManifest
} from "./steamAchievementManifest";

describe("Steam achievement manifest", () => {
  it("exports the canonical achievement order and Steam API names", () => {
    const manifest = buildSteamAchievementManifest();

    expect(manifest.map((entry) => entry.localId)).toEqual([
      ...ACHIEVEMENT_ORDER
    ]);
    expect(manifest.map((entry) => entry.apiName)).toEqual(
      ACHIEVEMENT_ORDER.map((achievementId) => ACHIEVEMENTS[achievementId].steamKey)
    );
  });

  it("keeps achievement API names and copy valid for portal entry", () => {
    expect(validateSteamAchievementManifest()).toEqual([]);
  });

  it("fails validation on duplicate or local-smoke-only Steam keys", () => {
    const manifest = buildSteamAchievementManifest();
    const invalid = [
      manifest[0],
      {
        ...manifest[1],
        apiName: manifest[0].apiName
      },
      {
        ...manifest[2],
        apiName: "ACH_WIN_ONE_GAME"
      }
    ];

    expect(validateSteamAchievementManifest(invalid)).toEqual(
      expect.arrayContaining([
        `Duplicate Steam achievement API name: ${manifest[0].apiName}`,
        "Local smoke-only achievement key cannot ship in manifest: ACH_WIN_ONE_GAME",
        "Steam achievement manifest order must match ACHIEVEMENT_ORDER."
      ])
    );
  });

  it("formats CSV and Markdown exports from the same manifest", () => {
    const manifest = buildSteamAchievementManifest().slice(0, 1);

    expect(formatSteamAchievementManifestCsv(manifest)).toContain(
      '"FIRST_CREW_HOME","Crew Home Dry","Bring the first expedition crew back to Rainline Commons.","false","first_crew_home"'
    );
    expect(formatSteamAchievementManifestMarkdown(manifest)).toContain(
      "| FIRST_CREW_HOME | Crew Home Dry | Bring the first expedition crew back to Rainline Commons. | no | first_crew_home |"
    );
  });
});
