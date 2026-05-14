import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  COMMONS_PLAZA_V2_RASTER_PLANES,
  CommonsPlazaV2Stack
} from "./CommonsPlazaV2Stack";

afterEach(() => {
  cleanup();
});

describe("CommonsPlazaV2Stack", () => {
  it("mounts the five raster slots, v1 fallback, and v2 overlay in stable order", () => {
    const { container } = render(
      <CommonsPlazaV2Stack state="idle" reducedMotion={false} />
    );
    const stack = container.querySelector<HTMLElement>(
      '[data-region="commons-plaza-v2-stack"]'
    );
    const planes = Array.from(
      container.querySelectorAll<HTMLElement>('[data-region="raster-plane"]')
    );
    const fallback = container.querySelector<HTMLElement>(
      '[data-region="raster-fallback"]'
    );
    const overlay = container.querySelector<HTMLElement>(
      '[data-region="overlay-root"]'
    );

    expect(stack?.getAttribute("data-raster-fallback-active")).toBe("true");
    expect(planes.map((plane) => plane.getAttribute("data-plane-id"))).toEqual(
      COMMONS_PLAZA_V2_RASTER_PLANES.map((plane) => plane.id)
    );
    expect(planes.map((plane) => plane.style.zIndex)).toEqual([
      "0",
      "1",
      "2",
      "3",
      "6"
    ]);
    expect(fallback?.style.zIndex).toBe("2");
    expect(fallback?.hidden).toBe(false);
    expect(fallback?.getAttribute("data-fallback-source")).toBe(
      "rainline-plate-v1"
    );
    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(overlay?.style.zIndex).toBe("5");
    expect(overlay?.getAttribute("data-state")).toBe("idle");
  });

  it("keeps the Rainline Plate fallback visible until every raster plane loads", () => {
    const { container } = render(
      <CommonsPlazaV2Stack
        state="active"
        reducedMotion={false}
        rasterPlanesAvailable
      />
    );
    const stack = container.querySelector<HTMLElement>(
      '[data-region="commons-plaza-v2-stack"]'
    );
    const fallback = container.querySelector<HTMLElement>(
      '[data-region="raster-fallback"]'
    );
    const images = Array.from(container.querySelectorAll("img"));

    expect(images).toHaveLength(COMMONS_PLAZA_V2_RASTER_PLANES.length);
    expect(fallback?.hidden).toBe(false);

    for (const image of images.slice(0, -1)) {
      fireEvent.load(image);
    }
    expect(stack?.getAttribute("data-raster-fallback-active")).toBe("true");
    expect(fallback?.hidden).toBe(false);

    fireEvent.load(images.at(-1)!);
    expect(stack?.getAttribute("data-raster-fallback-active")).toBe("false");
    expect(fallback?.hidden).toBe(true);

    fireEvent.error(images[0]);
    expect(stack?.getAttribute("data-raster-fallback-active")).toBe("true");
    expect(fallback?.hidden).toBe(false);
  });

  it("passes reduced-motion state through the stack to the overlay", () => {
    const { container } = render(
      <CommonsPlazaV2Stack state="condition-applied" reducedMotion />
    );
    const stack = container.querySelector<HTMLElement>(
      '[data-region="commons-plaza-v2-stack"]'
    );
    const overlay = container.querySelector<HTMLElement>(
      '[data-region="overlay-root"]'
    );
    const svg = overlay?.querySelector("svg");

    expect(stack?.getAttribute("data-state")).toBe("reduced-motion");
    expect(overlay?.getAttribute("data-state")).toBe("reduced-motion");
    expect(svg?.getAttribute("data-state")).toBe("reduced-motion");
  });
});
