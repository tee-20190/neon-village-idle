import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { createInitialGameState } from "../sim/core";
import { getCompanionHabitatView } from "../sim/companionHabitat";
import { getDispatchLockerView } from "../sim/dropLocker";
import type { CompanionInstance, DropInstance, GameState } from "../sim/types";
import { V15PerfProbe, shouldRenderV15PerfProbe } from "./V15PerfProbe";
import { CompanionRevealCard, DropRevealCard } from "./RevealCards";

afterEach(() => {
  cleanup();
  window.history.replaceState({}, "", "/");
});

describe("V15 visual cohabitation and perf contracts", () => {
  it("keeps the Atlas flagship surfaces constrained by the live panel host", () => {
    const appCss = readSource("src/App.css");
    const atlasCss = readSource("src/ui/AtlasPanel.css");

    expect(appCss).toContain(".panel.panel-atlas");
    expect(appCss).toContain("width: min(760px, calc(100% - 44px), 58vw)");
    expect(appCss).toMatch(
      /\.panel\.panel-atlas\s*\{[\s\S]*?overflow-x: hidden;[\s\S]*?\}/
    );
    expect(appCss).toMatch(
      /\.panel\.panel-atlas \.atlas-map,[\s\S]*?\.panel\.panel-atlas \.ledger-page\s*\{[\s\S]*?max-width: 100%;[\s\S]*?\}/
    );
    expect(atlasCss).toContain("width: min(100%, 1280px)");
    expect(atlasCss).not.toContain("width: min(100vw, 1280px)");
  });

  it("keeps toast, reveal, and Memory Primer surfaces layout-contained", () => {
    const appCss = readSource("src/App.css");
    const chromeCss = readSource("src/ui/chrome/chrome.css");
    const revealCss = readSource("src/ui/RevealCards.css");

    expect(chromeCss).toMatch(
      /\.chrome-toast-stack\s*\{[\s\S]*?contain: layout;[\s\S]*?\}/
    );
    expect(chromeCss).toMatch(
      /\[data-region="notification-toast"\]\s*\{[\s\S]*?contain: layout;[\s\S]*?\}/
    );
    expect(revealCss).toMatch(
      /\.reveal-card-stack\s*\{[\s\S]*?contain: layout;[\s\S]*?\}/
    );
    expect(revealCss).toMatch(
      /\.nv-reveal-card\s*\{[\s\S]*?contain: layout;[\s\S]*?\}/
    );
    expect(appCss).toMatch(
      /\.memory-primer\s*\{[\s\S]*?contain: layout;[\s\S]*?\}/
    );
  });

  it("keeps reveal card mounts under the V15 50ms budget in jsdom", () => {
    const dropItem = getDispatchLockerView(
      withDrops([makeDrop(1, "drop.canal_spool", "uncommon", 4)])
    ).inventory[0];
    const companionItem = getCompanionHabitatView(
      withCompanions([makeCompanion(1, "companion.mudprint_fern")])
    ).inventory[0];

    renderRevealCards(dropItem, companionItem).unmount();

    const samples = Array.from({ length: 3 }, () => {
      const startedAt = performance.now();
      renderRevealCards(dropItem, companionItem).unmount();
      return performance.now() - startedAt;
    });

    expect(Math.min(...samples)).toBeLessThanOrEqual(50);
  });

  it("exposes a dev-only V15 browser probe behind qaPerf=v15", () => {
    expect(shouldRenderV15PerfProbe()).toBe(false);
    window.history.replaceState({}, "", "/?qaPerf=v15");

    const { container } = render(<V15PerfProbe />);
    const probe = container.querySelector('[data-region="v15-perf-probe"]');

    expect(shouldRenderV15PerfProbe()).toBe(true);
    expect(probe?.getAttribute("data-status")).toBe("measuring");
    expect(probe?.getAttribute("data-zone-plate-ready-ms")).toBe("0.00");
    expect(probe?.getAttribute("data-layout-shift-total")).toBe("0.0000");
  });
});

function readSource(path: string): string {
  return readFileSync(resolve(process.cwd(), path), "utf-8");
}

function renderRevealCards(
  dropItem: ReturnType<typeof getDispatchLockerView>["inventory"][number],
  companionItem: ReturnType<typeof getCompanionHabitatView>["inventory"][number]
) {
  return render(
    <>
      <DropRevealCard item={dropItem} onAcknowledge={() => {}} />
      <CompanionRevealCard item={companionItem} onAcknowledge={() => {}} />
    </>
  );
}

function withDrops(drops: DropInstance[]): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    drops: {
      ...state.drops,
      inventory: drops,
      discoveredDefs: Array.from(new Set(drops.map((drop) => drop.defId))),
      unlocked: true,
      nextInstanceId: drops.length + 1
    }
  };
}

function makeDrop(
  instanceId: number,
  defId: string,
  rarity: DropInstance["rolledRarity"],
  value: number
): DropInstance {
  return {
    instanceId,
    defId,
    rolledRarity: rarity,
    rolledModifierValue: value,
    refinementLevel: 0,
    acquiredAt: instanceId * 100,
    acquiredRoute: "market_alley_ruins"
  };
}

function withCompanions(companions: CompanionInstance[]): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    companions: {
      ...state.companions,
      unlocked: true,
      inventory: companions,
      discoveredDefs: Array.from(new Set(companions.map((item) => item.defId))),
      nextInstanceId: companions.length + 1
    }
  };
}

function makeCompanion(
  instanceId: number,
  defId: string
): CompanionInstance {
  return {
    instanceId,
    defId,
    bondXp: 0,
    bondLevel: 0,
    discoveredAt: instanceId * 100,
    discoveredFromRoute: "market_alley_ruins",
    lastBondedAt: null
  };
}
