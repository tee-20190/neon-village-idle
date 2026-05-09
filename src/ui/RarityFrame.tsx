import type { ReactNode } from "react";
import type { DropRarity } from "../sim/types";
import "./RarityFrame.css";

export type RarityFrameTier = DropRarity;
export type RarityFrameCardType = "drop" | "companion" | "frame";

export const RARITY_FRAME_TIERS = [
  "common",
  "uncommon",
  "rare",
  "epic",
  "legendary"
] as const satisfies readonly RarityFrameTier[];

interface RarityFrameProps {
  readonly tier: RarityFrameTier;
  readonly children?: ReactNode;
  readonly className?: string;
  readonly cardType?: RarityFrameCardType;
  readonly dataRegion?: "rarity-frame" | "reveal-card" | "frame-legend-cell";
  readonly ariaLabel?: string;
  readonly tabIndex?: number;
  readonly reducedMotion?: boolean;
}

export function RarityFrame({
  tier,
  children,
  className = "",
  cardType,
  dataRegion = "rarity-frame",
  ariaLabel,
  tabIndex,
  reducedMotion = false
}: RarityFrameProps) {
  const marks = getRarityFrameMarks(tier);
  return (
    <article
      className={[
        "rarity-frame",
        `rarity-frame--${tier}`,
        reducedMotion ? "reduced-motion" : "",
        className
      ]
        .filter(Boolean)
        .join(" ")}
      data-region={dataRegion}
      data-card-rarity={tier}
      data-card-type={cardType}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
    >
      {marks.violetRing && <div className="frame-violet-ring" aria-hidden="true" />}
      {marks.innerHair && <div className="frame-inner-hair" aria-hidden="true" />}
      {marks.strongInner && (
        <div className="frame-line-strong-inner" aria-hidden="true" />
      )}
      {marks.pinpoint && <div className="frame-pinpoint" aria-hidden="true" />}
      {marks.waxSeal && <WaxSeal />}
      {children}
    </article>
  );
}

export function getRarityFrameMarks(tier: RarityFrameTier) {
  const tierIndex = RARITY_FRAME_TIERS.indexOf(tier);
  return {
    innerHair: tierIndex >= RARITY_FRAME_TIERS.indexOf("uncommon"),
    pinpoint: tierIndex >= RARITY_FRAME_TIERS.indexOf("rare"),
    violetRing: tierIndex >= RARITY_FRAME_TIERS.indexOf("epic"),
    strongInner: tierIndex >= RARITY_FRAME_TIERS.indexOf("legendary"),
    waxSeal: tierIndex >= RARITY_FRAME_TIERS.indexOf("legendary")
  };
}

function WaxSeal() {
  return (
    <svg
      className="wax-seal"
      viewBox="0 0 18 18"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="body" cx="9" cy="9" r="8" />
      <path
        className="star"
        d="M9 4.4 L10.1 7.5 L13.3 7.5 L10.7 9.4 L11.8 12.6 L9 10.6 L6.2 12.6 L7.3 9.4 L4.7 7.5 L7.9 7.5 Z"
      />
    </svg>
  );
}
