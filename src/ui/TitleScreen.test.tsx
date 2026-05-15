import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import TitleScreen, { TITLE_SCREEN_ASSET_URLS } from "./TitleScreen";
import { STORAGE_KEY } from "./localStorageSave";

function renderTitleScreen(options: { reducedMotion?: boolean } = {}) {
  return render(
    <TitleScreen
      reducedMotion={options.reducedMotion ?? false}
      onNewVillage={vi.fn()}
      onContinue={vi.fn()}
      onSettings={vi.fn()}
      onCredits={vi.fn()}
      onQuit={vi.fn()}
    />
  );
}

afterEach(() => {
  cleanup();
  window.localStorage.removeItem(STORAGE_KEY);
  Object.defineProperty(window, "neonVillageDesktop", {
    configurable: true,
    value: undefined
  });
});

describe("TitleScreen", () => {
  it("renders the wired plate, logo, rain ambience, and locked tagline copy", () => {
    renderTitleScreen();

    const root = document.querySelector<HTMLElement>(".title-screen");
    const commonsPlate = document.querySelector<HTMLElement>(
      '[data-region="title-commons-plate"]'
    );
    const plate = document.querySelector<HTMLImageElement>(
      '[data-region="background-plate"] img'
    );
    const rainAmbience = document.querySelector<HTMLVideoElement>(
      '[data-region="rain-video"] video'
    );
    const logo = screen.getByAltText<HTMLImageElement>("Neon Village");

    expect(root?.getAttribute("data-screen-id")).toBe("TITLE_RAINLINE_COMMONS");
    expect(root?.getAttribute("data-save-state")).toBe("fresh");
    expect(commonsPlate?.getAttribute("data-screen-id")).toBe(
      "TITLE_RAINLINE_COMMONS"
    );
    expect(commonsPlate?.getAttribute("data-save-state")).toBe("fresh");
    expect(plate?.getAttribute("src")).toContain("cap_header.png");
    expect(plate?.getAttribute("src")).toBe(TITLE_SCREEN_ASSET_URLS.plate);
    expect(rainAmbience?.getAttribute("src")).toContain(
      "vid_rain_ambience.webm"
    );
    expect(rainAmbience?.getAttribute("src")).toBe(
      TITLE_SCREEN_ASSET_URLS.rainAmbience
    );
    expect(logo.getAttribute("src")).toContain("cap_logo.png");
    expect(logo.getAttribute("src")).toBe(TITLE_SCREEN_ASSET_URLS.logo);
    expect(
      screen.getByText("Beyond the rainline, the world keeps going.")
    ).toBeTruthy();
    expect(screen.getByText("An Expedition Idle")).toBeTruthy();
  });

  it("disables Continue when localStorage has no save", () => {
    const onContinue = vi.fn();
    render(
      <TitleScreen
        reducedMotion={false}
        onNewVillage={vi.fn()}
        onContinue={onContinue}
        onSettings={vi.fn()}
        onCredits={vi.fn()}
      />
    );

    const continueButton = screen.getByRole("button", { name: "Continue" });
    expect(continueButton.getAttribute("aria-disabled")).toBe("true");

    fireEvent.click(continueButton);

    expect(onContinue).not.toHaveBeenCalled();
  });

  it("enables Continue when localStorage has a save", () => {
    const onContinue = vi.fn();
    window.localStorage.setItem(STORAGE_KEY, "{}");

    render(
      <TitleScreen
        reducedMotion={false}
        onNewVillage={vi.fn()}
        onContinue={onContinue}
        onSettings={vi.fn()}
        onCredits={vi.fn()}
      />
    );

    const continueButton = screen.getByRole("button", { name: "Continue" });
    const root = document.querySelector<HTMLElement>(".title-screen");
    const commonsPlate = document.querySelector<HTMLElement>(
      '[data-region="title-commons-plate"]'
    );
    const saveLantern = document.querySelector<HTMLElement>(".title-save-lantern");

    expect(continueButton.hasAttribute("aria-disabled")).toBe(false);
    expect(root?.getAttribute("data-save-state")).toBe("returning");
    expect(commonsPlate?.getAttribute("data-save-state")).toBe("returning");
    expect(saveLantern?.getAttribute("data-lit")).toBe("true");

    fireEvent.click(continueButton);

    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it("omits Quit without the desktop bridge", () => {
    renderTitleScreen();

    expect(screen.queryByRole("button", { name: "Quit" })).toBeNull();
  });

  it("sets the reduced-motion data attribute", () => {
    const { container } = renderTitleScreen({ reducedMotion: true });

    expect(container.firstElementChild?.getAttribute("data-reduced-motion")).toBe(
      "true"
    );
  });

  it("does not render the rain ambience video when reduced motion is enabled", () => {
    renderTitleScreen({ reducedMotion: true });

    expect(document.querySelector('[data-region="rain-video"] video')).toBeNull();
    expect(document.querySelector('[data-region="ambient-svg"]')).toBeTruthy();
    expect(
      document
        .querySelector('[data-region="title-commons-plate"]')
        ?.getAttribute("data-motion")
    ).toBe("still");
  });

  it("populates rain strokes and removes them on unmount", () => {
    const { unmount } = renderTitleScreen();

    expect(document.querySelectorAll("#rain-svg .rain-stroke").length).toBe(70);

    unmount();

    expect(document.querySelector("#rain-svg")).toBeNull();
  });
});
