import path from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { isAllowedRendererNavigation } from "./navigationGuard";

describe("desktop renderer navigation guard", () => {
  const webIndexPath = path.resolve("dist", "index.html");
  const webIndexUrl = pathToFileURL(webIndexPath).toString();

  it("allows the packaged renderer index file", () => {
    expect(isAllowedRendererNavigation(webIndexUrl, webIndexPath)).toBe(true);
  });

  it("allows hash-only navigation inside the renderer index file", () => {
    expect(isAllowedRendererNavigation(`${webIndexUrl}#atlas`, webIndexPath)).toBe(
      true
    );
  });

  it("blocks external protocols and other local files", () => {
    expect(
      isAllowedRendererNavigation("https://example.com", webIndexPath)
    ).toBe(false);
    expect(
      isAllowedRendererNavigation(
        pathToFileURL(path.resolve("dist", "other.html")).toString(),
        webIndexPath
      )
    ).toBe(false);
  });
});
