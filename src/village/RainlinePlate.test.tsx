import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";

import RainlinePlate, { type RainlinePlateHandle } from "./RainlinePlate";

vi.mock("phaser", () => ({
  default: {
    Scene: class Scene {
      constructor(public key?: string) {}
    },
    Input: { Keyboard: { JustDown: () => false } },
    Math: {
      Between: () => 0,
      Distance: { Between: () => 0 }
    }
  }
}));

afterEach(() => {
  cleanup();
});

describe("RainlinePlate", () => {
  it("renders the plate with the static evening time-of-day value", () => {
    const { container } = render(<RainlinePlate reducedMotion={false} />);
    const plate = container.querySelector<HTMLElement>(".plate");

    expect(plate).toBeTruthy();
    expect(plate?.style.getPropertyValue("--time-of-day")).toBe("0.85");
    expect(container.querySelector('[data-anchor="lantern-gate"]')).toBeTruthy();
  });

  it("exposes a setter for the future time-of-day runtime hook", () => {
    const ref = createRef<RainlinePlateHandle>();
    const { container } = render(
      <RainlinePlate ref={ref} reducedMotion={false} />
    );
    const plate = container.querySelector<HTMLElement>(".plate");

    act(() => {
      ref.current?.setTimeOfDay(0.4);
    });

    expect(plate?.style.getPropertyValue("--time-of-day")).toBe("0.4");
  });

  it("mirrors the in-app reduced-motion toggle onto the plate root", () => {
    const { container, rerender } = render(
      <RainlinePlate reducedMotion={false} />
    );
    const plate = container.querySelector<HTMLElement>(".plate");

    expect(plate?.hasAttribute("data-reduced-motion")).toBe(false);

    rerender(<RainlinePlate reducedMotion />);

    expect(plate?.getAttribute("data-reduced-motion")).toBe("true");
  });
});
