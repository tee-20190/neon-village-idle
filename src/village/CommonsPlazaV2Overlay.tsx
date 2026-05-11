import { useMemo } from "react";

import {
  COMMONS_PLAZA_V2_OVERLAY_IDS,
  COMMONS_PLAZA_V2_SVG_HTML
} from "./commonsPlazaV2OverlayArtifact";
import type { HubZonePlateState } from "./hubZonePlateArtifact";

const SVG_IDLE_STATE_ATTRIBUTE = 'data-state="idle"\n      role="img"';

export interface CommonsPlazaV2OverlayProps {
  readonly state: HubZonePlateState;
  readonly reducedMotion: boolean;
}

export function CommonsPlazaV2Overlay({
  state,
  reducedMotion
}: CommonsPlazaV2OverlayProps) {
  const effectiveState = reducedMotion ? "reduced-motion" : state;
  const svgHtml = useMemo(
    () => getCommonsPlazaV2SvgHtml(effectiveState),
    [effectiveState]
  );

  return (
    <div
      className="commons-plaza-v2-overlay"
      data-region="overlay-root"
      data-zone-id="commons-plaza"
      data-state={effectiveState}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      data-overlay-count={COMMONS_PLAZA_V2_OVERLAY_IDS.length}
      style={{ zIndex: 5 }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
}

export function getCommonsPlazaV2SvgHtml(
  state: HubZonePlateState
): string {
  return COMMONS_PLAZA_V2_SVG_HTML.replace(
    SVG_IDLE_STATE_ATTRIBUTE,
    `data-state="${state}"\n      role="img"`
  );
}
