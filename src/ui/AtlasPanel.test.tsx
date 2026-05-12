import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ROUTES } from "../content/expeditionRoutes";
import { createInitialGameState } from "../sim/state";
import type { GameState } from "../sim/types";
import {
  ATLAS_PANEL_ASSET_URLS,
  ATLAS_VISUAL_ASSET_MANIFEST,
  AtlasPanel
} from "./AtlasPanel";

function withFirstRoute(game: GameState): GameState {
  return {
    ...game,
    world: {
      ...game.world,
      firstRouteId: "market_alley_ruins"
    }
  };
}

describe("AtlasPanel", () => {
  it("renders the diegetic atlas and selected first-route glyph", () => {
    render(
      <AtlasPanel
        game={withFirstRoute(createInitialGameState(0))}
        onPickFirstRoute={vi.fn()}
      />
    );

    expect(screen.getByLabelText("World atlas of Neon Village")).toBeTruthy();
    expect(screen.getByText("Rainline Commons")).toBeTruthy();
    expect(screen.getAllByText("The Greenline").length).toBeGreaterThan(0);
    expect(screen.getByText(ROUTES.market_alley_ruins.name)).toBeTruthy();
    expect(screen.getByText(ROUTES.market_alley_ruins.glyph)).toBeTruthy();
    const hubMark = document.querySelector<HTMLImageElement>(
      '[data-region="rainline-commons-hub-mark"]'
    );
    expect(hubMark).toBeTruthy();
    expect(hubMark?.getAttribute("data-asset-id")).toBe(
      "hub_mark_rainline_commons"
    );
    expect(hubMark?.getAttribute("src")).toBe(
      ATLAS_PANEL_ASSET_URLS.rainlineCommonsHubMark
    );
    expect(hubMark?.getAttribute("src")).toContain(
      "rainline_commons_hub_mark_512.webp"
    );
    expect(document.querySelector('[data-region="tier-3"]')).toBeTruthy();
    expect(document.querySelector(".hotspot-tier-3")).toBeNull();
  });

  it("offers first-route picker re-entry when no first route is set", () => {
    const onPickFirstRoute = vi.fn();

    render(
      <AtlasPanel
        game={createInitialGameState(0)}
        onPickFirstRoute={onPickFirstRoute}
      />
    );

    expect(screen.getAllByText("First route not pinned").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("First route picker")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/future expansion/i);

    fireEvent.click(
      screen.getAllByRole("button", { name: "Pick your first route" })[0]
    );

    expect(onPickFirstRoute).toHaveBeenCalledTimes(1);
  });

  it("loads the Tier 1 postcard through the atlas visual manifest without a cache-buster", () => {
    render(
      <AtlasPanel
        game={withFirstRoute(createInitialGameState(0))}
        onPickFirstRoute={vi.fn()}
      />
    );

    const postcard = screen.getByAltText("Tier 1 - The Greenline postcard");
    expect(postcard.getAttribute("src")).toContain(
      "tier_1_greenline_postcard_384.webp"
    );
    expect(ATLAS_VISUAL_ASSET_MANIFEST.greenlinePostcard.path).toContain(
      "tier_1_greenline_postcard_384.webp"
    );
    expect(postcard.getAttribute("src")).not.toContain("?v=2");
    expect(document.querySelector(".postcard-fallback")).toBeNull();
  });

  it("renders the visual Atlas Evidence Ledger from game state", () => {
    const onAcknowledgeEvidence = vi.fn();
    const onAcknowledgePostcard = vi.fn();
    const onFeaturePostcard = vi.fn();
    const game: GameState = {
      ...withFirstRoute(createInitialGameState(0)),
      discoveries: ["market_alley_ruins", "flooded_server_farm"],
      prestige: {
        ...createInitialGameState(0).prestige,
        lifetimeRouteCompletions: {
          ...createInitialGameState(0).prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        },
        watershed: {
          ...createInitialGameState(0).prestige.watershed,
          generation: 1,
          lifetimeMarks: 1
        }
      }
    };

    render(
      <AtlasPanel
        game={game}
        onPickFirstRoute={vi.fn()}
        onAcknowledgeEvidence={onAcknowledgeEvidence}
        onAcknowledgePostcard={onAcknowledgePostcard}
        onFeaturePostcard={onFeaturePostcard}
        reducedMotion
      />
    );

    const ledger = screen.getByLabelText("Atlas Evidence Ledger");
    expect(ledger).toBeTruthy();
    expect(ledger.classList.contains("ledger-page")).toBe(true);
    expect(ledger.getAttribute("data-region")).toBe("root");
    expect(ledger.getAttribute("data-ledger-state")).toBe("reduced-motion");
    expect(document.querySelector('[data-region="paper-backing"]')).toBeTruthy();
    expect(
      document.querySelector('[data-region="page-frame-decoration"]')
    ).toBeTruthy();
    expect(screen.getByLabelText("Destination postcard ledger")).toBeTruthy();
    expect(document.querySelectorAll('[data-region="postcard-slot"]').length)
      .toBeGreaterThanOrEqual(6);
    expect(document.querySelectorAll('[data-region="ledger-row"]').length).toBe(8);
    expect(document.querySelector('[data-region="checklist"]')).toBeTruthy();
    expect(document.querySelector('[data-check-id="greenline"]')).toBeTruthy();
    const evidenceRow = document.querySelector<HTMLElement>(
      '[data-evidence-id="evidence.market_alley_terraces"][data-evidence-status="new"]'
    );
    expect(evidenceRow).toBeTruthy();
    expect(
      document.querySelector(
        '[data-postcard-id="destination_postcard_market_alley_terraces"][data-postcard-status="remembered"]'
      )
    ).toBeTruthy();
    expect(
      document.querySelector(
        '[data-postcard-id="destination_postcard_server_farm_dome"][data-postcard-status="discovered"]'
      )
    ).toBeTruthy();
    expect(
      document.querySelector(
        '[data-postcard-id="destination_postcard_canal_relay_rooftops"][data-postcard-status="undiscovered"]'
      )
    ).toBeTruthy();
    expect(
      document.querySelector(
        '[data-postcard-id="atlas_tier_1_greenline_postcard"][data-postcard-status="locked-preview"]'
      )
    ).toBeTruthy();
    expect(
      document.querySelector(
        '[data-postcard-id="atlas_tier_1_greenline_postcard"][data-state="locked-future"]'
      )
    ).toBeTruthy();
    expect(
      document.querySelector(
        '[data-postcard-id="atlas_tier_1_greenline_postcard"] [data-region="tier-postcard"][data-tier="1"][data-postcard-art-state="asset"] img'
      )
    ).toBeTruthy();
    expect(document.body.textContent).toContain("not open in EA");
    expect(
      document
        .querySelector(".ledger-page")
        ?.getAttribute("data-reduced-motion")
    ).toBe("true");

    fireEvent.click(evidenceRow!.querySelector("button")!);
    expect(onAcknowledgeEvidence).toHaveBeenCalledWith(
      "evidence.market_alley_terraces"
    );
    const postcardRow = document.querySelector<HTMLElement>(
      '[data-postcard-id="destination_postcard_market_alley_terraces"]'
    );
    const postcardButtons = postcardRow!.querySelectorAll("button");
    fireEvent.click(postcardButtons[0]);
    fireEvent.click(postcardButtons[1]);
    expect(onAcknowledgePostcard).toHaveBeenCalledWith(
      "destination_postcard_market_alley_terraces"
    );
    expect(onFeaturePostcard).toHaveBeenCalledWith(
      "destination_postcard_market_alley_terraces"
    );
  });

  it("renders and files the visual Sister Recognition callout", () => {
    const onAcknowledgeSisterScene = vi.fn();
    const state = createInitialGameState(0);
    const game: GameState = {
      ...withFirstRoute(state),
      prestige: {
        ...state.prestige,
        lifetimeRouteCompletions: {
          ...state.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        },
        watershed: {
          ...state.prestige.watershed,
          generation: 1,
          lifetimeMarks: 1,
          sealLevels: {
            ...state.prestige.watershed.sealLevels,
            rows_under_glass: 1
          }
        }
      }
    };

    render(
      <AtlasPanel
        game={game}
        onPickFirstRoute={vi.fn()}
        onAcknowledgeSisterScene={onAcknowledgeSisterScene}
        reducedMotion
      />
    );

    expect(screen.getByLabelText("Sister Recognition Chain")).toBeTruthy();
    expect(document.querySelector('[data-region="sister-callout"]')).toBeTruthy();
    const scenelet = document.querySelector<HTMLElement>(
      '[data-sister-scene-id="sister.dock_first_watershed"][data-sister-scene-status="pending"]'
    );
    expect(scenelet).toBeTruthy();
    expect(scenelet?.getAttribute("data-replacement-kind")).toBe(
      "sister_scenelet_placeholder"
    );
    expect(scenelet?.getAttribute("data-audio-cue-key")).toBe(
      "sfx_sister_recognition"
    );

    fireEvent.click(screen.getByRole("button", { name: "File recognition" }));

    expect(onAcknowledgeSisterScene).toHaveBeenCalledWith(
      "sister.dock_first_watershed"
    );
  });

  it("renders the postcard fallback only after the postcard fails", () => {
    render(
      <AtlasPanel
        game={withFirstRoute(createInitialGameState(0))}
        onPickFirstRoute={vi.fn()}
      />
    );

    expect(document.querySelector(".postcard-fallback")).toBeNull();

    fireEvent.error(screen.getByAltText("Tier 1 - The Greenline postcard"));

    expect(document.querySelector(".postcard-fallback")).toBeTruthy();
    expect(screen.getByLabelText("Tier 1 - The Greenline postcard fallback"))
      .toBeTruthy();
  });

  it("keeps the Atlas map intact when the Rainline hub mark fails", () => {
    render(
      <AtlasPanel
        game={withFirstRoute(createInitialGameState(0))}
        onPickFirstRoute={vi.fn()}
      />
    );

    const hubMark = document.querySelector<HTMLImageElement>(
      '[data-region="rainline-commons-hub-mark"]'
    );
    expect(hubMark).toBeTruthy();

    fireEvent.error(hubMark!);

    expect(
      document.querySelector('[data-region="rainline-commons-hub-mark"]')
    ).toBeNull();
    expect(screen.getByText("Rainline Commons")).toBeTruthy();
    expect(screen.getByLabelText("World atlas of Neon Village")).toBeTruthy();
  });

  it("shows and hides the tooltip for keyboard focus", () => {
    render(
      <AtlasPanel
        game={withFirstRoute(createInitialGameState(0))}
        onPickFirstRoute={vi.fn()}
      />
    );

    const tier0 = document.querySelector<HTMLButtonElement>(".hotspot-tier-0");
    const tier1 = document.querySelector<HTMLButtonElement>(".hotspot-tier-1");
    expect(tier0).toBeTruthy();
    expect(tier1).toBeTruthy();

    act(() => tier0!.focus());
    fireEvent.focus(tier0!);

    expect(screen.getByText("Completed")).toBeTruthy();
    expect(screen.getByText("Your hub. Where the rain falls and the routes begin."))
      .toBeTruthy();

    fireEvent.blur(tier0!);
    expect(screen.queryByText("Completed")).toBeNull();

    fireEvent.keyDown(tier0!, { key: "Tab" });
    act(() => tier1!.focus());
    fireEvent.focus(tier1!);

    expect(document.activeElement).toBe(tier1);
    expect(document.querySelector('[data-region="tooltip"]')?.textContent)
      .toContain("Locked");
  });

  it("keeps Tier 1 and Tier 2 hot-spot clicks as no-ops", () => {
    render(
      <AtlasPanel
        game={withFirstRoute(createInitialGameState(0))}
        onPickFirstRoute={vi.fn()}
      />
    );

    expect(() => {
      fireEvent.click(document.querySelector<HTMLButtonElement>(".hotspot-tier-1")!);
      fireEvent.click(document.querySelector<HTMLButtonElement>(".hotspot-tier-2")!);
    }).not.toThrow();

    expect(screen.getByLabelText("World atlas of Neon Village")).toBeTruthy();
  });
});
