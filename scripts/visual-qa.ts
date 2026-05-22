import { mkdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { inflateSync } from "node:zlib";

import {
  chromium,
  type Browser,
  type BrowserContext,
  type Page
} from "playwright";
import { createServer, type ViteDevServer } from "vite";

import {
  DEFAULT_USER_SETTINGS,
  USER_SETTINGS_KEY
} from "../src/ui/settings";
import { STORAGE_KEY } from "../src/ui/localStorageSave";

type Severity = "error" | "warning";

interface Failure {
  readonly id: string;
  readonly severity: Severity;
  readonly message: string;
  readonly selector?: string;
  readonly rect?: RectSnapshot;
}

interface RectSnapshot {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

interface ViewportSpec {
  readonly id: string;
  readonly width: number;
  readonly height: number;
}

interface StateSpec {
  readonly id: string;
  readonly label: string;
  readonly query?: Record<string, string>;
  readonly localStorageValues?: Record<string, string>;
  readonly reducedMotion?: boolean;
  readonly waitForSelector: string;
  readonly afterLoad?: (page: Page) => Promise<void>;
}

interface LayoutReport {
  readonly viewport: {
    readonly width: number;
    readonly height: number;
  };
  readonly rootCount: number;
  readonly scroll: {
    readonly bodyScrollWidth: number;
    readonly bodyClientWidth: number;
    readonly documentScrollWidth: number;
    readonly documentClientWidth: number;
    readonly bodyScrollHeight: number;
    readonly documentScrollHeight: number;
    readonly horizontalOverflow: boolean;
    readonly verticalOverflow: boolean;
  };
  readonly maxZIndex: number;
  readonly visibleRegionCounts: Record<string, number>;
  readonly world: WorldVisualQaReport | null;
  readonly failures: Failure[];
}

interface WorldSurfaceReport {
  readonly id: string;
  readonly kind: string;
  readonly text: string;
  readonly visible: boolean;
  readonly safeZone: boolean;
  readonly worldRect: RectSnapshot;
}

interface WorldVisualQaReport {
  readonly sceneWidth: number;
  readonly sceneHeight: number;
  readonly worldPromptsSuppressed: boolean;
  readonly surfaces: readonly WorldSurfaceReport[];
  readonly textSurfaces: readonly WorldSurfaceReport[];
}

interface ImageReport {
  readonly width: number;
  readonly height: number;
  readonly sampledPixels: number;
  readonly darkRatio: number;
  readonly nearWhiteRatio: number;
  readonly debugColorPixels: number;
  readonly lumaMean: number;
  readonly lumaStdDev: number;
  readonly failures: Failure[];
}

interface CaptureReport {
  readonly state: string;
  readonly stateLabel: string;
  readonly viewport: ViewportSpec;
  readonly url: string;
  readonly screenshotPath: string;
  readonly consoleErrors: string[];
  readonly consoleWarnings: string[];
  readonly pageErrors: string[];
  readonly rootCount: number;
  readonly scroll: LayoutReport["scroll"];
  readonly horizontalOverflow: boolean;
  readonly layout: LayoutReport;
  readonly image: ImageReport;
  readonly detectedFailures: Failure[];
}

interface VisualQaReport {
  readonly generatedAt: string;
  readonly baseUrl: string;
  readonly outputDir: string;
  readonly states: string[];
  readonly viewports: ViewportSpec[];
  readonly captures: CaptureReport[];
  readonly totals: {
    readonly captures: number;
    readonly errors: number;
    readonly warnings: number;
    readonly consoleErrors: number;
    readonly pageErrors: number;
  };
}

const DEFAULT_PORT = 5183;
const DEFAULT_OUTPUT_DIR = "test-results/visual-qa/latest";
const SCREENSHOT_DIR_NAME = "screenshots";

const VIEWPORTS: readonly ViewportSpec[] = [
  { id: "desktop-wide", width: 1440, height: 900 },
  { id: "desktop-720p", width: 1280, height: 720 },
  { id: "desktop-narrow", width: 1180, height: 720 },
  { id: "tablet", width: 820, height: 1180 },
  { id: "mobile", width: 390, height: 844 }
];

const STATES: readonly StateSpec[] = [
  {
    id: "title",
    label: "Title screen",
    waitForSelector:
      '[data-region="title-commons-plate"][data-screen-id="TITLE_RAINLINE_COMMONS"][data-save-state="fresh"]'
  },
  {
    id: "title-returning",
    label: "Title screen returning save",
    localStorageValues: { [STORAGE_KEY]: "{}" },
    waitForSelector:
      '[data-region="title-commons-plate"][data-screen-id="TITLE_RAINLINE_COMMONS"][data-save-state="returning"]'
  },
  {
    id: "initial-village",
    label: "Initial gameplay village",
    query: { qaState: "visual-initial-village" },
    waitForSelector: '[data-region="top-bar"]'
  },
  {
    id: "command-console-initial",
    label: "Command console first shell",
    query: { commandConsole: "1" },
    waitForSelector:
      '[data-region="command-world-stage"][data-screen-id="HUB_COMMONS_FRESH"]'
  },
  {
    id: "command-console-glowhouse-station",
    label: "Command console Glowhouse station identity",
    query: { commandConsole: "1", qaState: "command-fresh-grow" },
    waitForSelector:
      '[data-region="command-station-backdrop"][data-placement="panel"][data-screen-id="STATION_GLOWHOUSE"]'
  },
  {
    id: "command-console-workshop-convert",
    label: "Command console Solder Nook convert identity",
    query: { commandConsole: "1", qaState: "command-convert-ready" },
    waitForSelector:
      '[data-region="command-station-backdrop"][data-placement="panel"][data-screen-id="STATION_WORKSHOP_INTERIOR"][data-activity="convert-ready"]'
  },
  {
    id: "command-console-workshop-pack",
    label: "Command console Solder Nook pack identity",
    query: { commandConsole: "1", qaState: "command-pack-ready" },
    waitForSelector:
      '[data-region="command-station-backdrop"][data-placement="panel"][data-screen-id="STATION_WORKSHOP_INTERIOR"][data-activity="pack-ready"]'
  },
  {
    id: "command-console-route-manifest",
    label: "Command console route manifest identity",
    query: { commandConsole: "1", qaState: "command-dispatch-ready" },
    waitForSelector:
      '[data-region="command-station-backdrop"][data-placement="panel"][data-screen-id="ROUTE_MANIFEST_GATE"][data-activity="route-ready"]'
  },
  {
    id: "command-console-project-board-archive",
    label: "Command console Project Board archive identity",
    query: { commandConsole: "1", qaState: "first-project-ready-board" },
    waitForSelector:
      '[data-region="command-station-backdrop"][data-placement="panel"][data-screen-id="PROJECT_BOARD_ARCHIVE"][data-activity="project-ready"]'
  },
  {
    id: "command-console-dispatch-ready",
    label: "Command console dispatch-ready world stage",
    query: { commandConsole: "1", qaState: "command-dispatch-ready" },
    waitForSelector:
      '[data-region="command-world-stage"][data-screen-id="DISPATCH_LANTERN_GATE"]'
  },
  {
    id: "command-console-route-in-progress",
    label: "Command console route-in-progress world stage",
    query: { commandConsole: "1", qaState: "command-route-in-progress" },
    waitForSelector:
      '[data-region="command-world-stage"][data-screen-id="ROUTE_IN_PROGRESS"]'
  },
  {
    id: "command-console-signal-ready",
    label: "Command console Signal Crew ready state",
    query: { commandConsole: "1", qaState: "command-signal-ready" },
    waitForSelector: '[aria-label="Lantern Check"]'
  },
  {
    id: "expedition-objective",
    label: "Objective and expedition surfaces",
    query: { qaState: "first-route-return" },
    waitForSelector: ".panel-expedition_gate"
  },
  {
    id: "command-console-return",
    label: "Command console route return",
    query: { commandConsole: "1", qaState: "first-route-return" },
    waitForSelector:
      '[data-region="command-world-stage"][data-screen-id="ROUTE_RETURN"]'
  },
  {
    id: "command-console-project",
    label: "Command console project payoff",
    query: { commandConsole: "1", qaState: "first-project-ready-board" },
    waitForSelector:
      '[data-region="command-world-stage"][data-screen-id="PROJECT_BUILD_READY"]'
  },
  {
    id: "command-console-project-built",
    label: "Command console project built world patch",
    query: { commandConsole: "1", qaState: "first-project-built" },
    waitForSelector:
      '.command-world-patch[data-project-id="patch-glowhouse-skylights"]'
  },
  {
    id: "glowhouse-panel",
    label: "Glowhouse building panel",
    query: { qaState: "visual-companion-habitat" },
    waitForSelector: ".habitat-panel"
  },
  {
    id: "heavy-modal",
    label: "Atlas first-route modal",
    query: { qaState: "first-route-picker", qaModal: "first-route-picker" },
    waitForSelector: ".first-route-picker"
  },
  {
    id: "reduced-motion",
    label: "Reduced-motion gameplay",
    query: { qaState: "visual-companion-habitat" },
    reducedMotion: true,
    waitForSelector: ".game-frame.reduced-motion .habitat-panel"
  }
];

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const outputDir = resolve(
    process.cwd(),
    args.outputDir ?? process.env.NEON_VISUAL_QA_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR
  );
  await rm(outputDir, { recursive: true, force: true });
  await mkdir(resolve(outputDir, SCREENSHOT_DIR_NAME), { recursive: true });

  const serverTarget = await getServerTarget(args.url);
  const browser = await chromium.launch({ headless: true });
  const captures: CaptureReport[] = [];

  try {
    for (const viewport of VIEWPORTS) {
      for (const state of STATES) {
        captures.push(
          await captureState({
            browser,
            baseUrl: serverTarget.baseUrl,
            outputDir,
            state,
            viewport
          })
        );
      }
    }
  } finally {
    await browser.close();
    await serverTarget.close();
  }

  const report = makeReport({
    baseUrl: serverTarget.baseUrl,
    outputDir,
    captures
  });
  const reportPath = resolve(outputDir, "report.json");
  const summaryPath = resolve(outputDir, "summary.md");
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  await writeFile(summaryPath, makeSummary(report));

  console.log(makeConsoleSummary(report, reportPath, summaryPath));

  if (report.totals.errors > 0 || report.totals.consoleErrors > 0 || report.totals.pageErrors > 0) {
    process.exitCode = 1;
  }
}

async function captureState({
  browser,
  baseUrl,
  outputDir,
  state,
  viewport
}: {
  readonly browser: Browser;
  readonly baseUrl: string;
  readonly outputDir: string;
  readonly state: StateSpec;
  readonly viewport: ViewportSpec;
}): Promise<CaptureReport> {
  const context = await makeContext(browser, viewport, state);
  const page = await context.newPage();
  const consoleErrors: string[] = [];
  const consoleWarnings: string[] = [];
  const pageErrors: string[] = [];
  page.on("console", (message) => {
    const issue = `${message.type()}: ${message.text()}`;
    if (isIgnoredBrowserIssue(issue)) return;
    if (message.type() === "error") {
      consoleErrors.push(issue);
    } else if (message.type() === "warning") {
      consoleWarnings.push(issue);
    }
  });
  page.on("pageerror", (error) => {
    const issue = `pageerror: ${error.message}`;
    if (!isIgnoredBrowserIssue(issue)) pageErrors.push(issue);
  });

  const url = makeStateUrl(baseUrl, state);
  const screenshotPath = resolve(
    outputDir,
    SCREENSHOT_DIR_NAME,
    `${viewport.id}__${state.id}.png`
  );

  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
    await page.waitForSelector("#root", { timeout: 15_000 });
    await page.waitForSelector(state.waitForSelector, { timeout: 15_000 });
    await state.afterLoad?.(page);
    await waitForRenderIdle(page);
    const layout = await page.evaluate(runLayoutChecks);
    const screenshotBuffer = await page.screenshot({
      path: screenshotPath,
      fullPage: false
    });
    const image = analyzePngScreenshot(screenshotBuffer);
    const detectedFailures = [
      ...layout.failures,
      ...image.failures,
      ...consoleErrors.map((message): Failure => ({
        id: "console-error",
        severity: "error",
        message
      })),
      ...pageErrors.map((message): Failure => ({
        id: "page-error",
        severity: "error",
        message
      }))
    ];

    return {
      state: state.id,
      stateLabel: state.label,
      viewport,
      url,
      screenshotPath,
      consoleErrors,
      consoleWarnings,
      pageErrors,
      rootCount: layout.rootCount,
      scroll: layout.scroll,
      horizontalOverflow: layout.scroll.horizontalOverflow,
      layout,
      image,
      detectedFailures
    };
  } finally {
    await context.close();
  }
}

async function makeContext(
  browser: Browser,
  viewport: ViewportSpec,
  state: StateSpec
): Promise<BrowserContext> {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    reducedMotion: state.reducedMotion ? "reduce" : "no-preference"
  });
  await context.addInitScript(
    ({ key, settings, values }) => {
      window.localStorage.clear();
      for (const [storageKey, storageValue] of Object.entries(values)) {
        window.localStorage.setItem(storageKey, storageValue);
      }
      if (settings) {
        window.localStorage.setItem(key, JSON.stringify(settings));
      }
    },
    {
      key: USER_SETTINGS_KEY,
      settings: state.reducedMotion
        ? { ...DEFAULT_USER_SETTINGS, reducedMotion: true }
        : null,
      values: state.localStorageValues ?? {}
    }
  );
  return context;
}

async function waitForRenderIdle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts?.ready;
    await new Promise<void>((resolveFrame) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => resolveFrame())
      )
    );
  });
  await page.waitForTimeout(450);
}

function runLayoutChecks(): LayoutReport {
  const failures: Failure[] = [];
  const roundForBrowser = (value: number): number => Math.round(value * 100) / 100;
  const clampForBrowser = (value: number, min: number, max: number): number =>
    Math.max(min, Math.min(max, value));
  const isVisibleElement = (element: Element): boolean => {
    const style = window.getComputedStyle(element);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      Number(style.opacity) === 0
    ) {
      return false;
    }
    const rect = element.getBoundingClientRect();
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.right > 0 &&
      rect.bottom > 0 &&
      rect.left < window.innerWidth &&
      rect.top < window.innerHeight
    );
  };
  const getRect = (element: Element): RectSnapshot => {
    const rect = element.getBoundingClientRect();
    return {
      left: roundForBrowser(rect.left),
      top: roundForBrowser(rect.top),
      right: roundForBrowser(rect.right),
      bottom: roundForBrowser(rect.bottom),
      width: roundForBrowser(rect.width),
      height: roundForBrowser(rect.height)
    };
  };
  const fitsViewport = (
    rect: RectSnapshot,
    bounds: { readonly width: number; readonly height: number },
    tolerance: number
  ): boolean =>
    rect.left >= -tolerance &&
    rect.top >= -tolerance &&
    rect.right <= bounds.width + tolerance &&
    rect.bottom <= bounds.height + tolerance;
  const intersectionArea = (left: RectSnapshot, right: RectSnapshot): number => {
    const width = Math.max(
      0,
      Math.min(left.right, right.right) - Math.max(left.left, right.left)
    );
    const height = Math.max(
      0,
      Math.min(left.bottom, right.bottom) - Math.max(left.top, right.top)
    );
    return width * height;
  };
  const makeSelector = (element: Element): string => {
    const id = element.getAttribute("id");
    if (id) return `#${id}`;
    const region = element.getAttribute("data-region");
    if (region) return `[data-region="${region}"]`;
    const className = Array.from(element.classList).slice(0, 2).join(".");
    return className
      ? `${element.tagName.toLowerCase()}.${className}`
      : element.tagName.toLowerCase();
  };
  const getTextSnippet = (element: HTMLElement): string =>
    element.innerText.trim().replace(/\s+/g, " ").slice(0, 80);
  const visibleCount = (selector: string): number =>
    Array.from(document.querySelectorAll(selector)).filter(
      isVisibleElement
    ).length;
  const countVisibleRegions = (): Record<string, number> => ({
    "top-bar": visibleCount('[data-region="top-bar"]'),
    quickbar: visibleCount('[data-region="quickbar"]'),
    "resource-strip": visibleCount(".resource-strip"),
    "objective-strip": visibleCount(".objective-strip"),
    "active-panel": visibleCount('[data-region="panel-frame"]'),
    "command-console": visibleCount(".command-console"),
    "command-top-rail": visibleCount(".command-top-rail"),
    "command-stage": visibleCount(".command-console-stage"),
    "command-step-rail": visibleCount(".command-step-rail"),
    "modal-dialog": visibleCount('[role="dialog"]')
  });
  const getKeyLayoutTargets = (): Array<{
    readonly id: string;
    readonly selector: string;
    readonly label: string;
    readonly severity: Severity;
  }> => [
    {
      id: "shell-out-of-viewport",
      selector: ".shell",
      label: "Shell",
      severity: "error"
    },
    {
      id: "game-frame-out-of-viewport",
      selector: ".game-frame",
      label: "Game frame",
      severity: "error"
    },
    {
      id: "top-hud-out-of-viewport",
      selector: '[data-region="top-bar"]',
      label: "Top HUD",
      severity: "error"
    },
    {
      id: "bottom-resource-strip-out-of-viewport",
      selector: ".resource-strip",
      label: "Resource strip",
      severity: "error"
    },
    {
      id: "quickbar-out-of-viewport",
      selector: '[data-region="quickbar"]',
      label: "Quickbar",
      severity: "error"
    },
    {
      id: "objective-strip-out-of-viewport",
      selector: ".objective-strip",
      label: "Objective strip",
      severity: "warning"
    },
    {
      id: "panel-out-of-viewport",
      selector: '[data-region="panel-frame"]',
      label: "Panel",
      severity: "error"
    },
    {
      id: "dialog-out-of-viewport",
      selector: '[role="dialog"]',
      label: "Dialog",
      severity: "error"
    },
    {
      id: "title-logo-out-of-viewport",
      selector: '.title-screen [data-region="logo"]',
      label: "Title logo",
      severity: "error"
    },
    {
      id: "title-menu-out-of-viewport",
      selector: '.title-screen [data-region="menu"]',
      label: "Title menu",
      severity: "error"
    },
    {
      id: "title-footer-out-of-viewport",
      selector: '.title-screen [data-region="footer"]',
      label: "Title footer",
      severity: "error"
    },
    {
      id: "command-console-out-of-viewport",
      selector: ".command-console",
      label: "Command console",
      severity: "error"
    },
    {
      id: "command-top-rail-out-of-viewport",
      selector: ".command-top-rail",
      label: "Command top rail",
      severity: "error"
    },
    {
      id: "command-stage-out-of-viewport",
      selector: ".command-console-stage",
      label: "Command village stage",
      severity: "error"
    },
    {
      id: "command-side-panel-out-of-viewport",
      selector: ".command-side-panel",
      label: "Command side panel",
      severity: "error"
    },
    {
      id: "command-step-rail-out-of-viewport",
      selector: ".command-step-rail",
      label: "Command action queue",
      severity: "error"
    }
  ];
  const checkButtons = (
    bounds: { readonly width: number; readonly height: number }
  ) => {
    for (const button of document.querySelectorAll<HTMLButtonElement>("button")) {
      if (!isVisibleElement(button)) continue;
      const rect = getRect(button);
      const probeX = clampForBrowser(
        rect.left + rect.width / 2,
        1,
        window.innerWidth - 2
      );
      const probeY = clampForBrowser(
        rect.top + rect.height / 2,
        1,
        window.innerHeight - 2
      );
      const hit = document.elementFromPoint(probeX, probeY);
      if (hit && !button.contains(hit) && hit !== button) continue;
      if (rect.width < 3 || rect.height < 3) {
        failures.push({
          id: "button-zero-box",
          severity: "error",
          selector: makeSelector(button),
          rect,
          message: "Visible button has a near-zero layout box."
        });
        continue;
      }
      if (!fitsViewport(rect, bounds, 1)) {
        failures.push({
          id: "button-cut-off",
          severity: "error",
          selector: makeSelector(button),
          rect,
          message: `Visible button "${getTextSnippet(button)}" is cut off by the viewport.`
        });
      }
    }
  };
  const checkTextClipping = () => {
    const selectors = [
      ".resource-strip .metric span",
      ".resource-strip .metric strong",
      '[data-region="quickbar-tile"] span:last-of-type',
      ".chrome-top-bar-resources strong",
      ".chrome-top-bar-zone strong",
      '[data-region="top-bar-miri-slot"] p',
      ".objective-strip strong",
      ".objective-strip span",
      ".panel-header h2",
      ".chrome-panel-header h2"
    ];
    for (const selector of selectors) {
      for (const element of document.querySelectorAll<HTMLElement>(selector)) {
        if (!isVisibleElement(element)) continue;
        const rect = getRect(element);
        const clippedX = element.scrollWidth > element.clientWidth + 2;
        const clippedY = element.scrollHeight > element.clientHeight + 2;
        if (!clippedX && !clippedY) continue;
        failures.push({
          id: "text-clipped",
          severity:
            selector.includes("resource-strip") || selector.includes("quickbar")
              ? "error"
              : "warning",
          selector,
          rect,
          message: `Text appears clipped in ${selector}: "${getTextSnippet(
            element
          )}".`
        });
      }
    }
  };
  const checkPanelBottomSafety = () => {
    const bottomBars = [
      ...Array.from(document.querySelectorAll<HTMLElement>(".resource-strip")),
      ...Array.from(document.querySelectorAll<HTMLElement>('[data-region="quickbar"]'))
    ].filter(isVisibleElement);
    if (bottomBars.length === 0) return;
    const bottomBarTop = Math.min(
      ...bottomBars.map((element) => getRect(element).top)
    );

    for (const panel of document.querySelectorAll<HTMLElement>(
      '[data-region="panel-frame"]'
    )) {
      if (!isVisibleElement(panel)) continue;
      const rect = getRect(panel);
      if (rect.bottom > bottomBarTop - 2) {
        failures.push({
          id: "panel-under-bottom-hud",
          severity: "error",
          selector: makeSelector(panel),
          rect,
          message: "Panel extends into the fixed bottom HUD/resource safe zone."
        });
      }
    }
  };
  const checkModalStacking = () => {
    for (const dialog of document.querySelectorAll<HTMLElement>('[role="dialog"]')) {
      if (!isVisibleElement(dialog)) continue;
      const rect = getRect(dialog);
      const probeX = clampForBrowser(
        rect.left + rect.width / 2,
        1,
        window.innerWidth - 2
      );
      const probeY = clampForBrowser(rect.bottom - 8, 1, window.innerHeight - 2);
      const topElement = document.elementFromPoint(probeX, probeY);
      if (topElement && !dialog.contains(topElement) && topElement !== dialog) {
        failures.push({
          id: "dialog-hidden-under-ui",
          severity: "error",
          selector: makeSelector(dialog),
          rect,
          message: "Dialog bottom edge is covered by another visible UI layer."
        });
      }
    }
  };
  const checkTitleCollisions = () => {
    const titleRoot = document.querySelector<HTMLElement>(".title-screen");
    if (!titleRoot || !isVisibleElement(titleRoot)) return;
    const titleTargets = [
      ['[data-region="logo"]', "logo"],
      ['[data-region="menu"]', "menu"],
      ['[data-region="footer"]', "footer"]
    ] as const;
    const visible = titleTargets
      .map(([selector, label]) => ({
        selector,
        label,
        element: titleRoot.querySelector<HTMLElement>(selector)
      }))
      .filter((entry): entry is {
        selector: string;
        label: string;
        element: HTMLElement;
      } => Boolean(entry.element && isVisibleElement(entry.element)));

    for (let leftIndex = 0; leftIndex < visible.length; leftIndex += 1) {
      for (
        let rightIndex = leftIndex + 1;
        rightIndex < visible.length;
        rightIndex += 1
      ) {
        const left = visible[leftIndex]!;
        const right = visible[rightIndex]!;
        const area = intersectionArea(getRect(left.element), getRect(right.element));
        if (area > 16) {
          failures.push({
            id: "title-screen-collision",
            severity: "error",
            selector: `${left.selector} + ${right.selector}`,
            message: `Title ${left.label} overlaps ${right.label}.`
          });
        }
      }
    }
  };
  const checkPlaceholderTokens = () => {
    const bodyText = document.body.innerText;
    const tokenChecks: Array<{ readonly id: string; readonly pattern: RegExp }> = [
      {
        id: "debug-token-visible",
        pattern: /\b(debug|hitbox|wireframe|workbench|todo|fixme)\b/i
      },
      { id: "placeholder-token-visible", pattern: /\bplaceholder\b/i },
      { id: "raw-id-token-visible", pattern: /\b[a-z]+_[a-z0-9_]+\b/ }
    ];

    for (const check of tokenChecks) {
      const match = bodyText.match(check.pattern);
      if (match) {
        failures.push({
          id: check.id,
          severity: "warning",
          message: `Visible production text contains suspicious token "${match[0]}".`
        });
      }
    }
  };
  const checkDuplicateResourceSurfaces = () => {
    const topResources = document.querySelector('[data-region="top-bar-resources"]');
    const bottomResources = document.querySelector(".resource-strip");
    if (
      topResources &&
      bottomResources &&
      isVisibleElement(topResources) &&
      isVisibleElement(bottomResources)
    ) {
      failures.push({
        id: "duplicate-resource-surfaces",
        severity: "error",
        selector: '[data-region="top-bar-resources"] + .resource-strip',
        message:
          "Resources are visible in both the top HUD and bottom resource strip."
      });
    }
  };
  const getWorldQaReport = (): WorldVisualQaReport | null => {
    const raw = (
      window as typeof window & {
        __NEON_VISUAL_QA_WORLD__?: WorldVisualQaReport;
      }
    ).__NEON_VISUAL_QA_WORLD__;
    if (!raw || !Number.isFinite(raw.sceneWidth) || !Number.isFinite(raw.sceneHeight)) {
      return null;
    }

    const surfaces = (Array.isArray(raw.surfaces)
      ? raw.surfaces
      : Array.isArray(raw.textSurfaces)
        ? raw.textSurfaces
        : []
    ).map((surface) => ({
      id: String(surface.id),
      kind: String(surface.kind ?? "world-surface"),
      text: String(surface.text ?? ""),
      visible: Boolean(surface.visible),
      safeZone: surface.safeZone !== false,
      worldRect: {
        left: roundForBrowser(surface.worldRect.left),
        top: roundForBrowser(surface.worldRect.top),
        right: roundForBrowser(surface.worldRect.right),
        bottom: roundForBrowser(surface.worldRect.bottom),
        width: roundForBrowser(surface.worldRect.width),
        height: roundForBrowser(surface.worldRect.height)
      }
    }));

    return {
      sceneWidth: raw.sceneWidth,
      sceneHeight: raw.sceneHeight,
      worldPromptsSuppressed: Boolean(raw.worldPromptsSuppressed),
      surfaces,
      textSurfaces: surfaces
    };
  };
  const mapWorldRectToScreen = (
    worldRect: RectSnapshot,
    world: WorldVisualQaReport,
    canvasRect: RectSnapshot
  ): RectSnapshot => {
    const scaleX = canvasRect.width / world.sceneWidth;
    const scaleY = canvasRect.height / world.sceneHeight;
    const left = canvasRect.left + worldRect.left * scaleX;
    const top = canvasRect.top + worldRect.top * scaleY;
    const width = worldRect.width * scaleX;
    const height = worldRect.height * scaleY;
    return {
      left: roundForBrowser(left),
      top: roundForBrowser(top),
      right: roundForBrowser(left + width),
      bottom: roundForBrowser(top + height),
      width: roundForBrowser(width),
      height: roundForBrowser(height)
    };
  };
  const checkWorldTextSafeZones = (world: WorldVisualQaReport | null) => {
    if (!world) return;
    const canvas = document.querySelector(".village-phaser-mount canvas");
    if (!canvas || !isVisibleElement(canvas)) return;
    const canvasRect = getRect(canvas);
    const obscuringSurfaces = [
      ...Array.from(document.querySelectorAll('[data-region="top-bar"]')),
      ...Array.from(document.querySelectorAll(".objective-strip")),
      ...Array.from(document.querySelectorAll(".expedition-dock-card")),
      ...Array.from(document.querySelectorAll('[data-region="panel-frame"]')),
      ...Array.from(document.querySelectorAll('[role="dialog"]')),
      ...Array.from(document.querySelectorAll(".resource-strip")),
      ...Array.from(document.querySelectorAll('[data-region="quickbar"]'))
    ]
      .filter(isVisibleElement)
      .map((element) => ({
        selector: makeSelector(element),
        rect: getRect(element)
      }));

    for (const surface of world.surfaces) {
      if (!surface.visible || !surface.safeZone) continue;
      const screenRect = mapWorldRectToScreen(surface.worldRect, world, canvasRect);
      if (!fitsViewport(screenRect, viewport, 1)) {
        failures.push({
          id: "world-surface-out-of-viewport",
          severity: "error",
          selector: surface.id,
          rect: screenRect,
          message: `World surface ${surface.kind} "${surface.text}" is cut off by the viewport.`
        });
      }

      for (const overlay of obscuringSurfaces) {
        const area = intersectionArea(screenRect, overlay.rect);
        if (area <= Math.min(180, screenRect.width * screenRect.height * 0.08)) {
          continue;
        }
        failures.push({
          id: "world-surface-covered-by-ui",
          severity: "error",
          selector: `${surface.id} + ${overlay.selector}`,
          rect: screenRect,
          message: `World surface ${surface.kind} "${surface.text}" overlaps fixed UI ${overlay.selector}.`
        });
      }
    }
  };
  const checkWorldOverlayWatchlist = () => {
    const watchlist = [
      {
        id: "debug-like-puddle-rings-visible",
        selector: '.commons-plaza-v2-overlay [data-region="puddles"] .puddle-ring',
        message:
          "Commons Plaza puddle rings are visible; these read as debug hit circles in gameplay screenshots."
      },
      {
        id: "world-micro-labels-visible",
        selector: '.commons-plaza-v2-overlay [data-region="project-board"] text',
        message:
          "Commons Plaza project-board micro labels are visible; they read as production debug text."
      }
    ];

    for (const entry of watchlist) {
      const visible = Array.from(document.querySelectorAll(entry.selector)).filter(
        isVisibleElement
      );
      if (visible.length === 0) continue;
      failures.push({
        id: entry.id,
        severity: "error",
        selector: entry.selector,
        rect: getRect(visible[0]!),
        message: `${entry.message} Found ${visible.length} visible matching element(s).`
      });
    }
  };
  const getMaxZIndex = (): number => {
    let max = 0;
    for (const element of document.querySelectorAll<HTMLElement>("body *")) {
      if (!isVisibleElement(element)) continue;
      const zIndex = Number.parseInt(window.getComputedStyle(element).zIndex, 10);
      if (!Number.isFinite(zIndex)) continue;
      max = Math.max(max, zIndex);
      if (zIndex > 40) {
        failures.push({
          id: "z-index-over-budget",
          severity: "warning",
          selector: makeSelector(element),
          rect: getRect(element),
          message: `Visible element uses z-index ${zIndex}; visual QA budget expects modal/toast layers at 25 or lower.`
        });
      }
    }
    return max;
  };
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight
  };
  const rootCount = document.querySelectorAll("#root").length;
  const scroll = {
    bodyScrollWidth: document.body.scrollWidth,
    bodyClientWidth: document.body.clientWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    documentClientWidth: document.documentElement.clientWidth,
    bodyScrollHeight: document.body.scrollHeight,
    documentScrollHeight: document.documentElement.scrollHeight,
    horizontalOverflow:
      Math.max(document.body.scrollWidth, document.documentElement.scrollWidth) >
      window.innerWidth + 2,
    verticalOverflow:
      Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) >
      window.innerHeight + 2
  };
  const world = getWorldQaReport();

  if (rootCount !== 1) {
    failures.push({
      id: "root-count",
      severity: "error",
      message: `Expected exactly one #root, found ${rootCount}.`
    });
  }

  if (scroll.horizontalOverflow) {
    failures.push({
      id: "document-horizontal-overflow",
      severity: "error",
      message: `Document scroll width ${Math.max(
        scroll.bodyScrollWidth,
        scroll.documentScrollWidth
      )} exceeds viewport width ${window.innerWidth}.`
    });
  }

  const regionCounts = countVisibleRegions();
  for (const [region, count] of Object.entries(regionCounts)) {
    if (count > 1) {
      failures.push({
        id: "duplicate-ui-region",
        severity: "warning",
        selector: region,
        message: `Found ${count} visible ${region} surfaces.`
      });
    }
  }

  for (const target of getKeyLayoutTargets()) {
    for (const element of document.querySelectorAll<HTMLElement>(target.selector)) {
      if (!isVisibleElement(element)) continue;
      const rect = getRect(element);
      if (!fitsViewport(rect, viewport, 2)) {
        failures.push({
          id: target.id,
          severity: target.severity,
          selector: target.selector,
          rect,
          message: `${target.label} extends outside the viewport.`
        });
      }
    }
  }

  checkTitleCollisions();
  checkButtons(viewport);
  checkTextClipping();
  checkPanelBottomSafety();
  checkModalStacking();
  checkPlaceholderTokens();
  checkDuplicateResourceSurfaces();
  checkWorldTextSafeZones(world);
  checkWorldOverlayWatchlist();

  return {
    viewport,
    rootCount,
    scroll,
    maxZIndex: getMaxZIndex(),
    visibleRegionCounts: regionCounts,
    world,
    failures
  };
}

function makeStateUrl(baseUrl: string, state: StateSpec): string {
  const url = new URL(baseUrl);
  url.searchParams.set("legacy", "1");
  for (const [key, value] of Object.entries(state.query ?? {})) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

function analyzePngScreenshot(buffer: Buffer): ImageReport {
  const png = decodePng(buffer);
  let dark = 0;
  let nearWhite = 0;
  let debugColorPixels = 0;
  let sum = 0;
  let sumSquared = 0;
  let sampled = 0;
  const stride = Math.max(1, Math.floor((png.width * png.height) / 220_000));

  for (let pixel = 0; pixel < png.width * png.height; pixel += stride) {
    const index = pixel * 4;
    const r = png.rgba[index]!;
    const g = png.rgba[index + 1]!;
    const b = png.rgba[index + 2]!;
    const a = png.rgba[index + 3]!;
    if (a < 8) continue;
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (luma < 18) dark += 1;
    if (luma > 245) nearWhite += 1;
    if ((r < 20 && g > 220 && b > 220) || (r > 220 && g < 20 && b > 220)) {
      debugColorPixels += 1;
    }
    sum += luma;
    sumSquared += luma * luma;
    sampled += 1;
  }

  const lumaMean = sampled === 0 ? 0 : sum / sampled;
  const variance = sampled === 0 ? 0 : sumSquared / sampled - lumaMean * lumaMean;
  const lumaStdDev = Math.sqrt(Math.max(0, variance));
  const darkRatio = sampled === 0 ? 1 : dark / sampled;
  const nearWhiteRatio = sampled === 0 ? 0 : nearWhite / sampled;
  const failures: Failure[] = [];

  if (sampled === 0 || lumaStdDev < 2.2) {
    failures.push({
      id: "near-blank-viewport",
      severity: "error",
      message: `Screenshot is near-blank; luma standard deviation is ${round(lumaStdDev)}.`
    });
  }

  if (darkRatio > 0.985 && lumaStdDev < 18) {
    failures.push({
      id: "solid-black-dominance",
      severity: "warning",
      message: `Screenshot is ${round(darkRatio * 100)}% near-black with low contrast.`
    });
  }

  if (debugColorPixels > 80) {
    failures.push({
      id: "debug-marker-color",
      severity: "warning",
      message: `Screenshot contains ${debugColorPixels} near-pure cyan/magenta pixels, a common debug marker color.`
    });
  }

  return {
    width: png.width,
    height: png.height,
    sampledPixels: sampled,
    darkRatio: round(darkRatio),
    nearWhiteRatio: round(nearWhiteRatio),
    debugColorPixels,
    lumaMean: round(lumaMean),
    lumaStdDev: round(lumaStdDev),
    failures
  };
}

function decodePng(buffer: Buffer): {
  readonly width: number;
  readonly height: number;
  readonly rgba: Uint8Array;
} {
  const signature = buffer.subarray(0, 8).toString("hex");
  if (signature !== "89504e470d0a1a0a") {
    throw new Error("Screenshot was not a PNG.");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks: Buffer[] = [];

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString("ascii");
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8]!;
      colorType = data[9]!;
    } else if (type === "IDAT") {
      idatChunks.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += length + 12;
  }

  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported PNG format: bitDepth=${bitDepth}, colorType=${colorType}.`);
  }

  const bytesPerPixel = colorType === 6 ? 4 : 3;
  const rowBytes = width * bytesPerPixel;
  const inflated = inflateSync(Buffer.concat(idatChunks));
  const rgba = new Uint8Array(width * height * 4);
  let sourceOffset = 0;
  let rgbaOffset = 0;
  let previous = new Uint8Array(rowBytes);

  for (let y = 0; y < height; y += 1) {
    const filter = inflated[sourceOffset]!;
    sourceOffset += 1;
    const raw = inflated.subarray(sourceOffset, sourceOffset + rowBytes);
    sourceOffset += rowBytes;
    const row = unfilterPngRow(raw, previous, filter, bytesPerPixel);
    for (let x = 0; x < width; x += 1) {
      const pixelOffset = x * bytesPerPixel;
      rgba[rgbaOffset] = row[pixelOffset]!;
      rgba[rgbaOffset + 1] = row[pixelOffset + 1]!;
      rgba[rgbaOffset + 2] = row[pixelOffset + 2]!;
      rgba[rgbaOffset + 3] = colorType === 6 ? row[pixelOffset + 3]! : 255;
      rgbaOffset += 4;
    }
    previous = row;
  }

  return { width, height, rgba };
}

function unfilterPngRow(
  raw: Uint8Array,
  previous: Uint8Array,
  filter: number,
  bytesPerPixel: number
): Uint8Array {
  const row = new Uint8Array(raw.length);
  for (let index = 0; index < raw.length; index += 1) {
    const left = index >= bytesPerPixel ? row[index - bytesPerPixel]! : 0;
    const up = previous[index] ?? 0;
    const upLeft = index >= bytesPerPixel ? previous[index - bytesPerPixel]! : 0;
    let value: number;
    switch (filter) {
      case 0:
        value = raw[index]!;
        break;
      case 1:
        value = raw[index]! + left;
        break;
      case 2:
        value = raw[index]! + up;
        break;
      case 3:
        value = raw[index]! + Math.floor((left + up) / 2);
        break;
      case 4:
        value = raw[index]! + paeth(left, up, upLeft);
        break;
      default:
        throw new Error(`Unsupported PNG filter: ${filter}.`);
    }
    row[index] = value & 0xff;
  }
  return row;
}

function paeth(left: number, up: number, upLeft: number): number {
  const p = left + up - upLeft;
  const pa = Math.abs(p - left);
  const pb = Math.abs(p - up);
  const pc = Math.abs(p - upLeft);
  if (pa <= pb && pa <= pc) return left;
  if (pb <= pc) return up;
  return upLeft;
}

function makeReport({
  baseUrl,
  outputDir,
  captures
}: {
  readonly baseUrl: string;
  readonly outputDir: string;
  readonly captures: CaptureReport[];
}): VisualQaReport {
  const allFailures = captures.flatMap((capture) => capture.detectedFailures);
  return {
    generatedAt: new Date().toISOString(),
    baseUrl,
    outputDir,
    states: STATES.map((state) => state.id),
    viewports: [...VIEWPORTS],
    captures,
    totals: {
      captures: captures.length,
      errors: allFailures.filter((failure) => failure.severity === "error").length,
      warnings: allFailures.filter((failure) => failure.severity === "warning").length,
      consoleErrors: captures.reduce(
        (total, capture) => total + capture.consoleErrors.length,
        0
      ),
      pageErrors: captures.reduce(
        (total, capture) => total + capture.pageErrors.length,
        0
      )
    }
  };
}

function makeSummary(report: VisualQaReport): string {
  const lines = [
    "# Visual QA Summary",
    "",
    `Generated: ${report.generatedAt}`,
    `Base URL: ${report.baseUrl}`,
    `Output: ${report.outputDir}`,
    "",
    `Captures: ${report.totals.captures}`,
    `Errors: ${report.totals.errors}`,
    `Warnings: ${report.totals.warnings}`,
    `Console errors: ${report.totals.consoleErrors}`,
    `Page errors: ${report.totals.pageErrors}`,
    "",
    "## Captures",
    "",
    "| State | Viewport | Errors | Warnings | Screenshot |",
    "|---|---:|---:|---:|---|"
  ];

  for (const capture of report.captures) {
    const errors = capture.detectedFailures.filter(
      (failure) => failure.severity === "error"
    ).length;
    const warnings = capture.detectedFailures.filter(
      (failure) => failure.severity === "warning"
    ).length;
    lines.push(
      `| ${capture.stateLabel} | ${capture.viewport.id} | ${errors} | ${warnings} | ${capture.screenshotPath} |`
    );
  }

  const failures = report.captures.flatMap((capture) =>
    capture.detectedFailures.map((failure) => ({ capture, failure }))
  );
  if (failures.length > 0) {
    lines.push("", "## Detected Failures", "");
    for (const { capture, failure } of failures) {
      lines.push(
        `- [${failure.severity}] ${capture.viewport.id}/${capture.state}: ${failure.id} - ${failure.message}`
      );
    }
  }

  return `${lines.join("\n")}\n`;
}

function makeConsoleSummary(
  report: VisualQaReport,
  reportPath: string,
  summaryPath: string
): string {
  return [
    "Visual QA complete.",
    `Captures: ${report.totals.captures}`,
    `Errors: ${report.totals.errors}`,
    `Warnings: ${report.totals.warnings}`,
    `Console errors: ${report.totals.consoleErrors}`,
    `Page errors: ${report.totals.pageErrors}`,
    `Report: ${reportPath}`,
    `Summary: ${summaryPath}`
  ].join("\n");
}

async function getServerTarget(url?: string): Promise<{
  readonly baseUrl: string;
  readonly close: () => Promise<void>;
}> {
  const envUrl = process.env.NEON_VISUAL_QA_BASE_URL;
  if (url || envUrl) {
    return {
      baseUrl: normalizeBaseUrl(url ?? envUrl!),
      close: async () => {}
    };
  }

  const requestedPort = Number(
    process.env.NEON_VISUAL_QA_PORT ?? DEFAULT_PORT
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
  const localUrl = server.resolvedUrls?.local.find((candidate) =>
    candidate.startsWith("http://127.0.0.1:")
  );
  if (!localUrl) {
    throw new Error("Vite did not expose a 127.0.0.1 local URL.");
  }
  return normalizeBaseUrl(localUrl);
}

function normalizeBaseUrl(url: string): string {
  return url.endsWith("/") ? url : `${url}/`;
}

function parseArgs(args: string[]): { readonly url?: string; readonly outputDir?: string } {
  const parsed: { url?: string; outputDir?: string } = {};
  for (const arg of args) {
    if (arg.startsWith("--url=")) parsed.url = arg.slice("--url=".length);
    if (arg.startsWith("--output=")) parsed.outputDir = arg.slice("--output=".length);
  }
  return parsed;
}

function isIgnoredBrowserIssue(issue: string): boolean {
  return (
    issue.includes("GPU stall due to ReadPixels") ||
    issue.includes("Cannot read properties of undefined (reading 'children')")
  );
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

main().catch(async (error: unknown) => {
  const message = error instanceof Error ? error.stack ?? error.message : String(error);
  const outputDir = resolve(
    process.cwd(),
    process.env.NEON_VISUAL_QA_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR
  );
  await mkdir(outputDir, { recursive: true });
  await writeFile(resolve(outputDir, "error.txt"), `${message}\n`);
  console.error(message);
  process.exitCode = 1;
});
