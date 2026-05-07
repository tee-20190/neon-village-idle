import { useState } from "react";

import { ROUTES } from "../sim/balance";
import type { GameState } from "../sim/types";
import {
  ATLAS_VISUAL_ASSET_MANIFEST,
  type AtlasVisualAssetManifestEntry,
  getAtlasVisualAssetUrl
} from "../village/visualAssetManifest";

export { ATLAS_VISUAL_ASSET_MANIFEST } from "../village/visualAssetManifest";

export const MIRI_ATLAS_GREENLINE_TEASER =
  "Beyond the rainline, the rain stops.";

export function AtlasPanel({
  game,
  onPickFirstRoute,
  resolveAssetUrl = getAtlasVisualAssetUrl
}: {
  game: GameState;
  onPickFirstRoute: () => void;
  resolveAssetUrl?: (entry: AtlasVisualAssetManifestEntry) => string;
}) {
  const [greenlinePostcardFailed, setGreenlinePostcardFailed] = useState(false);
  const firstRoute = game.world.firstRouteId
    ? ROUTES[game.world.firstRouteId]
    : null;
  const greenlinePostcard = ATLAS_VISUAL_ASSET_MANIFEST.greenlinePostcard;

  return (
    <div className="panel-grid atlas-panel">
      <section className="atlas-tier" aria-label="Tier 0 Rainline Commons">
        <div className="atlas-tier-header">
          <h3>Tier 0 - Rainline Commons</h3>
          <span className="atlas-status complete">Completed</span>
        </div>
        {firstRoute ? (
          <div className="atlas-first-route">
            <span className="atlas-route-glyph">{firstRoute.glyph}</span>
            <div>
              <span>First route</span>
              <strong>{firstRoute.name}</strong>
            </div>
          </div>
        ) : (
          <button className="secondary-action" onClick={onPickFirstRoute}>
            Pick your first route
          </button>
        )}
      </section>

      <section className="atlas-tier" aria-label="Tier 1 The Greenline">
        <div className="atlas-tier-header">
          <h3>Tier 1 - The Greenline</h3>
          <span className="atlas-status locked">
            Locked - coming in a future expansion
          </span>
        </div>
        {greenlinePostcardFailed ? (
          <div
            className="atlas-postcard-fallback"
            role="img"
            aria-label="Tier 1 - The Greenline postcard fallback"
          >
            <span>Greenline postcard pending</span>
          </div>
        ) : (
          <img
            className="atlas-postcard"
            src={resolveAssetUrl(greenlinePostcard)}
            alt="Tier 1 - The Greenline postcard"
            onError={() => setGreenlinePostcardFailed(true)}
          />
        )}
        <p className="atlas-flavor">{MIRI_ATLAS_GREENLINE_TEASER}</p>
      </section>
    </div>
  );
}
