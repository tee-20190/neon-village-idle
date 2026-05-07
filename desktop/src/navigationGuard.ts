import path from "node:path";
import { fileURLToPath } from "node:url";

export function isAllowedRendererNavigation(
  targetUrl: string,
  webIndexPath: string
): boolean {
  let target: URL;
  try {
    target = new URL(targetUrl);
  } catch {
    return false;
  }

  if (target.protocol !== "file:") return false;

  try {
    return normalizePath(fileURLToPath(target)) === normalizePath(webIndexPath);
  } catch {
    return false;
  }
}

function normalizePath(filePath: string): string {
  return path.resolve(filePath).toLowerCase();
}
