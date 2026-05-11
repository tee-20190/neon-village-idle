import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  COMMONS_PLAZA_V2_OVERLAY_IDS,
  COMMONS_PLAZA_V2_SVG_HTML
} from "./commonsPlazaV2OverlayArtifact";
import {
  CommonsPlazaV2Overlay,
  getCommonsPlazaV2SvgHtml
} from "./CommonsPlazaV2Overlay";
import { HUB_ZONE_PLATE_STATES } from "./hubZonePlateArtifact";

afterEach(() => {
  cleanup();
});

describe("CommonsPlazaV2Overlay", () => {
  it("renders the lifted overlay with all artifact overlay ids intact", () => {
    const { container } = render(
      <CommonsPlazaV2Overlay state="active" reducedMotion={false} />
    );
    const root = container.querySelector<HTMLElement>(
      '[data-region="overlay-root"]'
    );
    const svg = root?.querySelector("svg");

    expect(COMMONS_PLAZA_V2_OVERLAY_IDS).toHaveLength(30);
    expect(root?.getAttribute("data-zone-id")).toBe("commons-plaza");
    expect(root?.getAttribute("data-state")).toBe("active");
    expect(root?.getAttribute("data-overlay-count")).toBe("30");
    expect(svg?.getAttribute("viewBox")).toBe("0 0 960 540");
    expect(svg?.getAttribute("data-state")).toBe("active");

    for (const overlayId of COMMONS_PLAZA_V2_OVERLAY_IDS) {
      expect(
        container.querySelector(`[data-overlay-id="${overlayId}"]`)
      ).toBeTruthy();
    }

    expect(container.querySelector(".switcher")).toBeNull();
    expect(container.textContent).not.toContain("state switcher");
  });

  it("toggles every plate state onto the inner SVG", () => {
    for (const state of HUB_ZONE_PLATE_STATES) {
      const html = getCommonsPlazaV2SvgHtml(state);

      expect(html).toContain(`data-state="${state}"`);
      if (state !== "idle") {
        expect(html).not.toContain('data-state="idle"\n      role="img"');
      }
    }
  });

  it("forces the reduced-motion state when reduced motion is enabled", () => {
    const { container } = render(
      <CommonsPlazaV2Overlay state="event-trigger" reducedMotion />
    );
    const root = container.querySelector<HTMLElement>(
      '[data-region="overlay-root"]'
    );
    const svg = root?.querySelector("svg");
    const style = svg?.querySelector("style")?.textContent ?? "";

    expect(root?.getAttribute("data-state")).toBe("reduced-motion");
    expect(root?.getAttribute("data-reduced-motion")).toBe("true");
    expect(svg?.getAttribute("data-state")).toBe("reduced-motion");
    expect(style).toContain('[data-state="reduced-motion"] *');
    expect(style).toContain("animation: none !important");
  });

  it("keeps the artifact free of the Claude preview harness", () => {
    expect(COMMONS_PLAZA_V2_SVG_HTML).not.toContain("plate-stub");
    expect(COMMONS_PLAZA_V2_SVG_HTML).not.toContain("switcher");
    expect(COMMONS_PLAZA_V2_SVG_HTML).not.toContain("<script>");
    expect(COMMONS_PLAZA_V2_SVG_HTML).toContain(
      'data-overlay-id="commons.walk-plane.dispatch-crate"'
    );
  });
});
