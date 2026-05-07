import {
  buildSteamAchievementManifest,
  formatSteamAchievementManifestCsv,
  formatSteamAchievementManifestJson,
  formatSteamAchievementManifestMarkdown,
  validateSteamAchievementManifest
} from "../src/content/steamAchievementManifest";

type ExportFormat = "json" | "csv" | "markdown";

const format = getExportFormat(process.argv);
const manifest = buildSteamAchievementManifest();
const errors = validateSteamAchievementManifest(manifest);

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`[steam-achievements] ${error}`);
  }
  process.exit(1);
}

switch (format) {
  case "csv":
    process.stdout.write(formatSteamAchievementManifestCsv(manifest));
    break;
  case "markdown":
    process.stdout.write(formatSteamAchievementManifestMarkdown(manifest));
    break;
  case "json":
    process.stdout.write(formatSteamAchievementManifestJson(manifest));
    break;
}

function getExportFormat(argv: readonly string[]): ExportFormat {
  const formatArg = argv.find((arg) => arg.startsWith("--format="));
  const rawFormat = formatArg?.slice("--format=".length) ?? "json";
  if (
    rawFormat === "json" ||
    rawFormat === "csv" ||
    rawFormat === "markdown"
  ) {
    return rawFormat;
  }

  console.error(
    `[steam-achievements] Unsupported --format=${rawFormat}. Use json, csv, or markdown.`
  );
  process.exit(1);
}
