import { chromium } from "playwright";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";

const artifactDir =
  "C:/Users/15516/Desktop/neon-village-idle/playtest-artifacts/2026-05-13-route-choice";
const targetUrl = "http://127.0.0.1:5173/?commandConsole=1&playtestProbe=1";

await mkdir(artifactDir, { recursive: true });

const allRuns = [
  {
    label: "market-first",
    routeButton: "R01 Market Alley Ruins Short repeat",
    routeName: "Market Alley Ruins",
    convertClicks: 3,
    packClicks: 1
  },
  {
    label: "rooftop-first",
    routeButton: "R1B Rooftop Scrapline Bigger haul",
    routeName: "Rooftop Scrapline",
    convertClicks: 6,
    packClicks: 2
  }
];
const runs = process.argv.includes("--rooftop-only")
  ? allRuns.filter((run) => run.label === "rooftop-first")
  : allRuns;

const browser = await chromium.launch({ headless: true });
const summaries = [];

function out(message) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

async function saveText(name, text) {
  const filePath = path.join(artifactDir, name);
  await writeFile(filePath, text, "utf8");
  return filePath;
}

async function screenshot(page, name) {
  const filePath = path.join(artifactDir, `${name}.png`);
  await page.screenshot({ path: filePath, fullPage: false });
  return filePath;
}

async function routeRegionText(page) {
  return page.getByRole("region", { name: "Routes" }).innerText();
}

async function probeText(page) {
  return page
    .getByRole("complementary", { name: "First ten playtest probe" })
    .innerText();
}

async function clickButton(pageOrLocator, name, options = {}) {
  await pageOrLocator.getByRole("button", { name, exact: true }).click({
    timeout: options.timeout ?? 30_000
  });
}

async function runPlaytest(run) {
  out(`${run.label}: starting`);
  const context = await browser.newContext({
    acceptDownloads: true,
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => {
    consoleErrors.push(error.message);
  });

  await page.goto(targetUrl, { waitUntil: "domcontentloaded" });
  await page.getByRole("region", { name: "Command console prototype" }).waitFor({
    timeout: 30_000
  });
  await clickButton(page, "Reset run");
  await page.waitForTimeout(500);

  const routes = page.getByRole("region", { name: "Routes" });
  await clickButton(routes, run.routeButton);
  await page.waitForTimeout(250);
  const choiceScreenshot = await screenshot(page, `${run.label}-choice-selected`);
  const choiceRouteText = await routeRegionText(page);
  await saveText(`${run.label}-choice-route.txt`, choiceRouteText);
  out(`${run.label}: selected ${run.routeName}`);

  await clickButton(page, "Grow Biomass source");
  out(`${run.label}: clicked Grow`);

  for (let i = 1; i <= run.convertClicks; i += 1) {
    await clickButton(page, "Convert Biomass -> parts", { timeout: 90_000 });
    out(`${run.label}: clicked Convert ${i}/${run.convertClicks}`);
  }

  for (let i = 1; i <= run.packClicks; i += 1) {
    await clickButton(page, "Pack Parts -> supplies", { timeout: 30_000 });
    out(`${run.label}: clicked Pack ${i}/${run.packClicks}`);
  }

  const readyScreenshot = await screenshot(page, `${run.label}-ready-to-dispatch`);
  const readyRouteText = await routeRegionText(page);
  await saveText(`${run.label}-ready-route.txt`, readyRouteText);
  const selectionRevertedBeforeDispatch =
    !readyRouteText.includes(`Dispatch ${run.routeName}`);
  let reselectedScreenshot = null;
  let reselectedRouteText = null;
  if (selectionRevertedBeforeDispatch) {
    out(`${run.label}: selection reverted before dispatch; reselecting ${run.routeName}`);
    await clickButton(routes, run.routeButton);
    await page.waitForTimeout(250);
    reselectedScreenshot = await screenshot(page, `${run.label}-reselected-ready`);
    reselectedRouteText = await routeRegionText(page);
    await saveText(`${run.label}-reselected-ready-route.txt`, reselectedRouteText);
  }

  await clickButton(routes, `Dispatch ${run.routeName}`, { timeout: 30_000 });
  const activeScreenshot = await screenshot(page, `${run.label}-route-active`);
  out(`${run.label}: dispatched ${run.routeName}`);

  await page.waitForFunction(
    (routeName) => {
      const latestReturn = document.querySelector(
        'section[aria-label="Latest return and next target"] strong'
      );
      return latestReturn?.textContent?.startsWith(`${routeName}:`) ?? false;
    },
    run.routeName,
    { timeout: 140_000 }
  );
  const returnScreenshot = await screenshot(page, `${run.label}-return`);
  const returnText = await page
    .getByRole("region", { name: "Latest return and next target" })
    .innerText();
  const probeBeforeExport = await probeText(page);
  await saveText(`${run.label}-return.txt`, returnText);
  await saveText(`${run.label}-probe-before-export.txt`, probeBeforeExport);
  out(`${run.label}: route returned`);

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    clickButton(
      page.getByRole("complementary", { name: "First ten playtest probe" }),
      "Export"
    )
  ]);
  const telemetryPath = path.join(artifactDir, `${run.label}-telemetry-export.json`);
  await download.saveAs(telemetryPath);
  const telemetry = JSON.parse(await readFile(telemetryPath, "utf8"));
  const eventTypes = telemetry.events.map((event) => event.type);
  const summary = {
    label: run.label,
    routeName: run.routeName,
    screenshots: {
      choice: choiceScreenshot,
      ready: readyScreenshot,
      active: activeScreenshot,
      return: returnScreenshot,
      reselectedReady: reselectedScreenshot
    },
    routeChoiceText: choiceRouteText,
    readyRouteText,
    selectionRevertedBeforeDispatch,
    reselectedRouteText,
    returnText,
    probeBeforeExport,
    telemetryPath,
    telemetryFields: {
      topLevel: Object.keys(telemetry),
      context: Object.keys(telemetry.context ?? {}),
      firstTenSummary: Object.keys(telemetry.firstTenSummary ?? {}),
      eventTypes
    },
    telemetrySummary: {
      eventCount: telemetry.eventCount,
      firstTenSummary: telemetry.firstTenSummary,
      context: telemetry.context
    },
    consoleErrors
  };
  await saveText(`${run.label}-summary.json`, JSON.stringify(summary, null, 2));
  await saveText(
    `${run.label}-console-errors.json`,
    JSON.stringify(consoleErrors, null, 2)
  );
  await context.close();
  out(`${run.label}: done`);
  return summary;
}

try {
  for (const run of runs) {
    summaries.push(await runPlaytest(run));
  }
} finally {
  await browser.close();
}

await saveText("route-choice-playtest-summary.json", JSON.stringify(summaries, null, 2));
out("all runs complete");
console.log(JSON.stringify(summaries, null, 2));
process.exit(0);
