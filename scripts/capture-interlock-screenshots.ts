import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { chromium, type Browser, type Page } from "playwright";
import { createServer, type ViteDevServer } from "vite";

import { writeInterlockLedgerSnapshots } from "./export-interlock-ledger-snapshots";

interface ViewportSpec {
  readonly id: "desktop-720p" | "mobile-portrait";
  readonly width: number;
  readonly height: number;
}

interface InterlockStateSpec {
  readonly id: string;
  readonly filename: string;
  readonly aliases?: readonly string[];
  readonly qaState: string;
  readonly requiredText: readonly string[];
  readonly expectedDesktopBiomassRate?: string;
}

const DEFAULT_PORT = 5184;
const OUTPUT_DIRS = [
  resolve(process.cwd(), "test-results/visual-qa/latest/screenshots"),
  resolve(
    process.cwd(),
    "visuals/generated/screenshots/interlock_proof_2026_05_18"
  )
] as const;

const VIEWPORTS: readonly ViewportSpec[] = [
  { id: "desktop-720p", width: 1280, height: 720 },
  { id: "mobile-portrait", width: 390, height: 844 }
];

const STATES: readonly InterlockStateSpec[] = [
  {
    id: "interlock-01-workshop-no-steam",
    filename: "interlock-01-workshop-no-steam.png",
    qaState: "interlock-workshop-no-steam",
    requiredText: [
      "Pressure-Assisted Press",
      "Why locked",
      "Run Market Alley Ruins or Rooftop Scrapline to wake The Pumphouse."
    ]
  },
  {
    id: "interlock-02-workshop-steam-available",
    filename: "interlock-02-workshop-steam-available.png",
    qaState: "interlock-workshop-steam-available",
    requiredText: [
      "Steam source",
      "Current Steam",
      "Pressure spend",
      "Baseline Light cost",
      "Effective Light cost",
      "Steam is ready"
    ]
  },
  {
    id: "interlock-03-pumphouse-tradeoff",
    filename: "interlock-03-pumphouse-tradeoff.png",
    qaState: "interlock-pumphouse-tradeoff",
    requiredText: [
      "Pressure-Assisted Press",
      "Save toward valve level 1",
      "Current Steam",
      "+1 Steam/route"
    ]
  },
  {
    id: "interlock-04-equip-none",
    filename: "interlock-04-equip-none.png",
    qaState: "interlock-equip-none",
    requiredText: ["Workshop rig", "Empty", "Current Light/sec", "5/sec"],
    expectedDesktopBiomassRate: "5/sec"
  },
  {
    id: "interlock-05a-equip-mid",
    filename: "interlock-05a-equip-mid.png",
    qaState: "interlock-equip-mid",
    requiredText: [
      "Workshop rig",
      "Counterweight Cradle",
      "Current multiplier x3.50",
      "Current Light/sec",
      "17.5/sec"
    ],
    expectedDesktopBiomassRate: "17.5/sec"
  },
  {
    id: "interlock-05b-equip-max",
    filename: "interlock-05b-equip-max.png",
    aliases: ["interlock-05-equip-after.png"],
    qaState: "interlock-equip-max",
    requiredText: [
      "Workshop rig",
      "Slag-Lit Conduit Bus",
      "Current multiplier x25.00",
      "Current Light/sec",
      "125/sec"
    ],
    expectedDesktopBiomassRate: "125/sec"
  },
  {
    id: "interlock-06-gauges",
    filename: "interlock-06-gauges.png",
    qaState: "interlock-gauges",
    requiredText: ["Light", "Salvage", "Steam", "The Pumphouse"]
  },
  {
    id: "interlock-07-soft-cap-bridge",
    filename: "interlock-07-soft-cap-bridge.png",
    qaState: "interlock-soft-cap-bridge",
    requiredText: [
      "Light soft-cap bridge",
      "Raw Light amount",
      "52.4m",
      "Effective Light amount",
      "50.9m",
      "Soft cap at 50m Light",
      "-3% soft-cap",
      "Time-to-next-prestige",
      "deferred",
      "5.29/sec"
    ],
    expectedDesktopBiomassRate: "5.29/sec"
  }
];

async function main() {
  for (const outputDir of OUTPUT_DIRS) {
    await mkdir(outputDir, { recursive: true });
  }
  const ledgerSnapshots = await writeInterlockLedgerSnapshots();
  const serverTarget = await getServerTarget(parseUrlArg(process.argv.slice(2)));
  const browser = await chromium.launch({ headless: true });
  const captures: string[] = [];
  const browserIssues: string[] = [];

  try {
    for (const viewport of VIEWPORTS) {
      for (const state of STATES) {
        const result = await captureInterlockState({
          browser,
          baseUrl: serverTarget.baseUrl,
          state,
          viewport
        });
        captures.push(...result.captures);
        browserIssues.push(...result.browserIssues);
      }
    }
  } finally {
    await browser.close();
    await serverTarget.close();
  }

  if (browserIssues.length > 0) {
    throw new Error(
      `Interlock screenshot capture saw browser issues:\n${browserIssues.join("\n")}`
    );
  }

  console.log(
    JSON.stringify(
      {
        baseUrl: serverTarget.baseUrl,
        screenshotCount: captures.length,
        screenshots: captures,
        ledgerSnapshots,
        browserIssueCount: browserIssues.length
      },
      null,
      2
    )
  );
}

async function captureInterlockState({
  browser,
  baseUrl,
  state,
  viewport
}: {
  readonly browser: Browser;
  readonly baseUrl: string;
  readonly state: InterlockStateSpec;
  readonly viewport: ViewportSpec;
}): Promise<{ readonly captures: string[]; readonly browserIssues: string[] }> {
  const page = await browser.newPage({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1
  });
  const browserIssues: string[] = [];
  page.on("console", (message) => {
    const issue = `${message.type()}: ${message.text()}`;
    if (isIgnoredBrowserIssue(issue)) return;
    if (message.type() === "error") browserIssues.push(issue);
  });
  page.on("pageerror", (error) => {
    const issue = `pageerror: ${error.message}`;
    if (!isIgnoredBrowserIssue(issue)) browserIssues.push(issue);
  });

  try {
    await page.goto(makeStateUrl(baseUrl, state.qaState), {
      waitUntil: "domcontentloaded",
      timeout: 30_000
    });
    await page.waitForSelector("#root", { timeout: 15_000 });
    await page.waitForSelector('[aria-label="Gearwell NGU Greybox"]', {
      timeout: 15_000
    });
    await waitForRenderIdle(page);
    await assertInterlockState(page, state, viewport);

    const outputPaths = OUTPUT_DIRS.flatMap((outputDir) =>
      makeScreenshotFilenames(viewport, state).map((filename) =>
        resolve(outputDir, filename)
      )
    );
    const screenshot = await page.screenshot({
      path: outputPaths[0],
      fullPage: false
    });
    for (const outputPath of outputPaths.slice(1)) {
      await writeFile(outputPath, screenshot);
    }
    return { captures: outputPaths, browserIssues };
  } finally {
    page.removeAllListeners();
    await page.close();
  }
}

async function assertInterlockState(
  page: Page,
  state: InterlockStateSpec,
  viewport: ViewportSpec
): Promise<void> {
  const greybox = page.locator('[aria-label="Gearwell NGU Greybox"]');
  const text = normalizeVisibleText(await greybox.innerText({ timeout: 5_000 }));
  const requiredText =
    viewport.id === "mobile-portrait"
      ? getMobileRequiredText(state)
      : state.requiredText;
  for (const required of requiredText) {
    if (!text.includes(normalizeVisibleText(required))) {
      throw new Error(
        `${state.id} (${viewport.id}) is missing required text: ${required}\nVisible text: ${text.slice(0, 900)}`
      );
    }
  }

  if (
    viewport.id === "desktop-720p" &&
    state.expectedDesktopBiomassRate &&
    !text.includes(normalizeVisibleText(state.expectedDesktopBiomassRate))
  ) {
    throw new Error(
      `${state.id} (${viewport.id}) did not expose expected Light/sec magnitude ${state.expectedDesktopBiomassRate}. Visible text: ${text.slice(0, 900)}`
    );
  }
  if (viewport.id === "desktop-720p" && state.expectedDesktopBiomassRate) {
    const rateReadout = await page.evaluate(() => {
      const element = document.querySelector(".command-gearwell-magnitude-strip");
      const rect = element?.getBoundingClientRect();
      return {
        text: element?.textContent ?? "",
        top: rect?.top ?? null,
        bottom: rect?.bottom ?? null,
        viewportHeight: window.innerHeight
      };
    });
    if (
      !rateReadout.text.includes(state.expectedDesktopBiomassRate) ||
      rateReadout.top === null ||
      rateReadout.bottom === null ||
      rateReadout.top < 0 ||
      rateReadout.bottom > rateReadout.viewportHeight
    ) {
      throw new Error(
        `${state.id} Light/sec readout is not legibly staged in the desktop viewport: ${JSON.stringify(rateReadout)}`
      );
    }
  }
  if (state.id === "interlock-07-soft-cap-bridge" && viewport.id === "desktop-720p") {
    const bridgePanel = await page.evaluate(() => {
      const element = document.querySelector(".command-light-softcap-panel");
      const rect = element?.getBoundingClientRect();
      return {
        text: element?.textContent ?? "",
        top: rect?.top ?? null,
        bottom: rect?.bottom ?? null,
        height: rect?.height ?? null,
        viewportHeight: window.innerHeight
      };
    });
    if (
      !bridgePanel.text.includes("Light soft-cap bridge") ||
      bridgePanel.top === null ||
      bridgePanel.bottom === null ||
      bridgePanel.height === null ||
      bridgePanel.height < 80 ||
      bridgePanel.top < 0 ||
      bridgePanel.bottom > bridgePanel.viewportHeight
    ) {
      throw new Error(
        `${state.id} soft-cap bridge panel is not visibly staged in the desktop viewport: ${JSON.stringify(bridgePanel)}`
      );
    }
  }

  const audit = await page.evaluate(() => {
    const gauges = Array.from(
      document.querySelectorAll(".command-gearwell-gauges > div")
    );
    const firstLedgerFold = document.querySelector(".command-light-softcap-panel");
    const rect = firstLedgerFold?.getBoundingClientRect();
    return {
      gaugeCount: gauges.length,
      firstLedgerFoldBottom: rect?.bottom ?? null,
      viewportHeight: window.innerHeight
    };
  });

  if (audit.gaugeCount !== 8) {
    throw new Error(`${state.id} expected 8 glance gauges, saw ${audit.gaugeCount}.`);
  }
  if (
    state.id === "interlock-06-gauges" &&
    viewport.id === "desktop-720p" &&
    (audit.firstLedgerFoldBottom === null ||
      audit.firstLedgerFoldBottom > audit.viewportHeight)
  ) {
    throw new Error(
      `${state.id} first ledger fold is not readable at desktop-720p without scroll.`
    );
  }
}

function getMobileRequiredText(state: InterlockStateSpec): readonly string[] {
  if (state.id === "interlock-01-workshop-no-steam") {
    return ["Pressure-Assisted Press", "Why locked"];
  }
  if (state.id === "interlock-02-workshop-steam-available") {
    return ["Steam source", "Current Steam", "Pressure spend", "Steam is ready"];
  }
  if (state.id === "interlock-07-soft-cap-bridge") {
    return ["5.29/sec", "raw 5.45/sec", "The Pumphouse"];
  }
  return ["The Pumphouse", "Current Steam", "Pressure-Assisted Press"];
}

function normalizeVisibleText(text: string): string {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

async function waitForRenderIdle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts?.ready;
    await new Promise<void>((resolveFrame) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolveFrame()))
    );
  });
  await page.waitForTimeout(450);
}

function makeStateUrl(baseUrl: string, qaState: string): string {
  const url = new URL(baseUrl);
  url.searchParams.set("commandConsole", "1");
  url.searchParams.set("debug", "1");
  url.searchParams.set("qaState", qaState);
  return url.toString();
}

function makeScreenshotFilenames(
  viewport: ViewportSpec,
  state: InterlockStateSpec
): string[] {
  const filenames = [state.filename, ...(state.aliases ?? [])];
  if (viewport.id === "desktop-720p") return filenames;
  return filenames.map((filename) => `${viewport.id}__${filename}`);
}

async function getServerTarget(url?: string): Promise<{
  readonly baseUrl: string;
  readonly close: () => Promise<void>;
}> {
  const envUrl = process.env.NEON_INTERLOCK_SCREENSHOT_BASE_URL;
  if (url || envUrl) {
    return {
      baseUrl: normalizeBaseUrl(url ?? envUrl!),
      close: async () => {}
    };
  }

  const requestedPort = Number(
    process.env.NEON_INTERLOCK_SCREENSHOT_PORT ?? DEFAULT_PORT
  );
  const server = await startViteServer(requestedPort);
  return {
    baseUrl: getBaseUrl(server),
    close: async () => {
      await server.close();
    }
  };
}

async function startViteServer(port: number): Promise<ViteDevServer> {
  const server = await createServer({
    logLevel: "error",
    server: {
      host: "127.0.0.1",
      port,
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
  return normalizeBaseUrl(localUrl);
}

function normalizeBaseUrl(url: string): string {
  return url.endsWith("/") ? url : `${url}/`;
}

function parseUrlArg(args: string[]): string | undefined {
  return args.find((arg) => arg.startsWith("--url="))?.slice("--url=".length);
}

function isIgnoredBrowserIssue(issue: string): boolean {
  return (
    issue.includes("GPU stall due to ReadPixels") ||
    issue.includes("Cannot read properties of undefined (reading 'children')")
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : error);
  process.exitCode = 1;
});
