import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Check the maintained reader path; historical archives retain old references.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const documents = [
  "README.md",
  "docs/DEVELOPMENT.md",
  "docs/VERIFICATION.md",
  "scripts/README.md"
];
const failures = [];
let checked = 0;
for (const file of documents) {
  const text = readFileSync(resolve(root, file), "utf8");
  for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
    const target = match[1];
    if (/^(?:https?:|mailto:|#)/.test(target)) continue;
    const path = decodeURIComponent(target.split("#")[0]);
    checked += 1;
    if (!existsSync(resolve(root, dirname(file), path))) {
      failures.push(`${file}: missing ${target}`);
    }
  }
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Documentation links: ${checked} local targets exist across ${documents.length} entry documents.`);
}
