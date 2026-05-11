import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  TIER_POSTCARD_ASSET_URLS,
  TierPostcard,
  getTierPostcardAssetUrl
} from "./TierPostcard";

afterEach(() => {
  cleanup();
});

describe("TierPostcard", () => {
  it("maps Tier 1 to the shipped Greenline postcard raster", () => {
    expect(TIER_POSTCARD_ASSET_URLS[1]).toContain(
      "tier_1_greenline_postcard_384.webp"
    );

    render(<TierPostcard tier={1} label="Tier 1 - The Greenline postcard" />);

    const postcard = screen.getByRole("img", {
      name: "Tier 1 - The Greenline postcard"
    });
    expect(postcard.getAttribute("data-region")).toBe("tier-postcard");
    expect(postcard.getAttribute("data-tier")).toBe("1");
    expect(postcard.getAttribute("data-postcard-art-state")).toBe("asset");
    expect(postcard.querySelector("img")?.getAttribute("src")).toContain(
      "tier_1_greenline_postcard_384.webp"
    );
    expect(getTierPostcardAssetUrl(1)).toContain(
      "tier_1_greenline_postcard_384.webp"
    );
  });

  it("renders blank-state scaffolds for missing future tier art", () => {
    render(<TierPostcard tier={2} />);

    const postcard = screen.getByRole("img", {
      name: "Tier 2 postcard art pending"
    });
    expect(postcard.getAttribute("data-tier")).toBe("2");
    expect(postcard.getAttribute("data-postcard-art-state")).toBe("blank");
    expect(postcard.querySelector("img")).toBeNull();
    expect(postcard.querySelector("svg")).toBeTruthy();
    expect(getTierPostcardAssetUrl(2)).toBeNull();
  });
});
