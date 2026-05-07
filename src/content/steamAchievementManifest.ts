import { ACHIEVEMENTS, ACHIEVEMENT_ORDER } from "./achievements";
import type { AchievementId } from "../sim/types";

export interface SteamAchievementManifestEntry {
  localId: AchievementId;
  apiName: string;
  displayName: string;
  description: string;
  hidden: false;
}

const STEAM_API_NAME_PATTERN = /^[A-Z][A-Z0-9_]{1,127}$/;
const LOCAL_SMOKE_ONLY_ACHIEVEMENTS = new Set(["ACH_WIN_ONE_GAME"]);

export function buildSteamAchievementManifest(): SteamAchievementManifestEntry[] {
  return ACHIEVEMENT_ORDER.map((achievementId) => {
    const achievement = ACHIEVEMENTS[achievementId];
    return {
      localId: achievement.id,
      apiName: achievement.steamKey,
      displayName: achievement.name,
      description: achievement.description,
      hidden: false
    };
  });
}

export function validateSteamAchievementManifest(
  entries: readonly SteamAchievementManifestEntry[] = buildSteamAchievementManifest()
): string[] {
  const errors: string[] = [];
  const apiNames = new Set<string>();
  const localIds = new Set<AchievementId>();

  for (const entry of entries) {
    if (localIds.has(entry.localId)) {
      errors.push(`Duplicate local achievement id: ${entry.localId}`);
    }
    localIds.add(entry.localId);

    if (apiNames.has(entry.apiName)) {
      errors.push(`Duplicate Steam achievement API name: ${entry.apiName}`);
    }
    apiNames.add(entry.apiName);

    if (!STEAM_API_NAME_PATTERN.test(entry.apiName)) {
      errors.push(
        `Steam achievement API name must be uppercase snake case: ${entry.localId} -> ${entry.apiName}`
      );
    }
    if (LOCAL_SMOKE_ONLY_ACHIEVEMENTS.has(entry.apiName)) {
      errors.push(
        `Local smoke-only achievement key cannot ship in manifest: ${entry.apiName}`
      );
    }
    if (entry.displayName.trim().length === 0) {
      errors.push(`Achievement display name is empty: ${entry.localId}`);
    }
    if (entry.displayName.length > 128) {
      errors.push(`Achievement display name is too long: ${entry.localId}`);
    }
    if (entry.description.trim().length === 0) {
      errors.push(`Achievement description is empty: ${entry.localId}`);
    }
    if (entry.description.length > 256) {
      errors.push(`Achievement description is too long: ${entry.localId}`);
    }
  }

  const orderedLocalIds = entries.map((entry) => entry.localId);
  if (
    orderedLocalIds.length !== ACHIEVEMENT_ORDER.length ||
    orderedLocalIds.some((id, index) => id !== ACHIEVEMENT_ORDER[index])
  ) {
    errors.push("Steam achievement manifest order must match ACHIEVEMENT_ORDER.");
  }

  return errors;
}

export function formatSteamAchievementManifestJson(
  entries: readonly SteamAchievementManifestEntry[] = buildSteamAchievementManifest()
): string {
  return `${JSON.stringify(entries, null, 2)}\n`;
}

export function formatSteamAchievementManifestCsv(
  entries: readonly SteamAchievementManifestEntry[] = buildSteamAchievementManifest()
): string {
  const header = [
    "apiName",
    "displayName",
    "description",
    "hidden",
    "localId"
  ];
  const rows = entries.map((entry) => [
    entry.apiName,
    entry.displayName,
    entry.description,
    String(entry.hidden),
    entry.localId
  ]);

  return `${[header, ...rows]
    .map((row) => row.map(formatCsvCell).join(","))
    .join("\n")}\n`;
}

export function formatSteamAchievementManifestMarkdown(
  entries: readonly SteamAchievementManifestEntry[] = buildSteamAchievementManifest()
): string {
  const rows = entries.map((entry) =>
    [
      entry.apiName,
      entry.displayName,
      entry.description,
      entry.hidden ? "yes" : "no",
      entry.localId
    ].map(escapeMarkdownTableCell)
  );

  return [
    "| API Name | Display Name | Description | Hidden | Local ID |",
    "|---|---|---|---|---|",
    ...rows.map((row) => `| ${row.join(" | ")} |`)
  ].join("\n") + "\n";
}

function formatCsvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function escapeMarkdownTableCell(value: string): string {
  return value.replace(/\|/g, "\\|");
}
