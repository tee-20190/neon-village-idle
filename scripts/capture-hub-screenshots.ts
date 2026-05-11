import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

import { chromium, type Browser } from "playwright";
import { createServer, type ViteDevServer } from "vite";

import { HUB_ZONE_IDS } from "../src/village/hubZones";
import { HUB_ZONE_PLATE_STATES } from "../src/village/hubZonePlateArtifact";

const OUTPUT_DIR = resolve(process.cwd(), "visuals/generated/screenshots");
const DEFAULT_PORT = 5182;
const VIEWPORT = { width: 1280, height: 720 } as const;

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const server = await startViteServer();
  const baseUrl = getBaseUrl(server);
  const browser = await chromium.launch({ headless: true });
  const consoleIssues: string[] = [];
  const captures: string[] = [];

  try {
    for (const zoneId of HUB_ZONE_IDS) {
      for (const plateState of HUB_ZONE_PLATE_STATES) {
        const outputPath = resolve(
          OUTPUT_DIR,
          `${zoneId}_${plateState}.png`
        );
        const issues = await captureHubState(
          browser,
          baseUrl,
          zoneId,
          plateState,
          outputPath
        );
        consoleIssues.push(...issues);
        captures.push(outputPath);
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }

  if (consoleIssues.length > 0) {
    throw new Error(
      `Hub screenshot capture saw browser issues:\n${consoleIssues.join("\n")}`
    );
  }

  console.log(
    JSON.stringify(
      {
        baseUrl,
        outputDir: OUTPUT_DIR,
        screenshotCount: captures.length,
        screenshots: captures,
        browserIssueCount: consoleIssues.length,
        browserIssues: consoleIssues
      },
      null,
      2
    )
  );
}

async function startViteServer(): Promise<ViteDevServer> {
  const requestedPort = Number(
    process.env.NEON_HUB_SCREENSHOT_PORT ?? DEFAULT_PORT
  );
  const server = await createServer({
    logLevel: "error",
    server: {
      host: "127.0.0.1",
      port: requestedPort,
      strictPort: false
    }
  });
  await server.listen();
  return server;
}

function getBaseUrl(server: ViteDevServer): string {
  const localUrl = server.resolvedUrls?.local.find((url) =>
    url.startsWith("http://127.0.0.1:")
  );
  if (!localUrl) {
    throw new Error("Vite did not expose a 127.0.0.1 local URL.");
  }
  return localUrl.endsWith("/") ? localUrl : `${localUrl}/`;
}

async function captureHubState(
  browser: Browser,
  baseUrl: string,
  zoneId: (typeof HUB_ZONE_IDS)[number],
  plateState: (typeof HUB_ZONE_PLATE_STATES)[number],
  outputPath: string
): Promise<string[]> {
  const page = await browser.newPage({
    viewport: VIEWPORT,
    deviceScaleFactor: 1
  });
  const issues: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      const issue = `${message.type()}: ${message.text()}`;
      if (!isIgnoredBrowserIssue(issue)) {
        issues.push(issue);
      }
    }
  });
  page.on("pageerror", (error) => {
    const issue = `pageerror: ${error.message}`;
    if (!isIgnoredBrowserIssue(issue)) {
      issues.push(issue);
    }
  });

  try {
    const params = new URLSearchParams({
      qaHubZone: zoneId,
      qaHubState: plateState,
      qaScreenshot: "hub"
    });
    const url = `${baseUrl}?${params.toString()}`;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForSelector("#root", { timeout: 15_000 });
    await page.waitForSelector("canvas", { timeout: 15_000 });
    await page.waitForSelector(
      `[data-region="zone-backdrop"][data-zone-id="${zoneId}"][data-state="${plateState}"]`,
      { timeout: 15_000 }
    );

    if (plateState === "reduced-motion") {
      await page.waitForSelector(
        `[data-region="zone-backdrop"][data-zone-id="${zoneId}"][data-reduced-motion="true"]`,
        { timeout: 15_000 }
      );
    }

    await page.screenshot({ path: outputPath, fullPage: false });
  } finally {
    page.removeAllListeners();
    await page.close();
  }
  return issues;
}

function isIgnoredBrowserIssue(issue: string): boolean {
  return (
    issue.includes("GPU stall due to ReadPixels") ||
    issue.includes("Cannot read properties of undefined (reading 'children')")
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
