import { useEffect, useRef, useState } from "react";
import type {
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent
} from "react";

import { FEATURE_FLAGS } from "../config/featureFlags";
import { ROUTES } from "../content/expeditionRoutes";
import type { GameState } from "../sim/types";
import type {
  SisterSceneId,
  WorldEvidenceId,
  WorldPostcardId
} from "../sim/types";
import { AtlasEvidenceLedger } from "./AtlasEvidenceLedger";
import {
  ATLAS_FIRST_ROUTE_PLACEHOLDER_HTML,
  ATLAS_MAP_FURNITURE_HTML,
  ATLAS_MAP_SVG_HTML,
  ATLAS_POSTCARD_FALLBACK_HTML,
  ATLAS_RAINLINE_BOUNDARY_HTML,
  ATLAS_TIER0_BEFORE_SLOT_HTML,
  ATLAS_TIER2_HTML,
  ATLAS_TIER3_HTML
} from "./atlasMapArtifact";
import "./AtlasPanel.css";
import {
  ATLAS_VISUAL_ASSET_MANIFEST,
  type AtlasVisualAssetManifestEntry,
  getAtlasVisualAssetUrl
} from "../village/visualAssetManifest";

export { ATLAS_VISUAL_ASSET_MANIFEST } from "../village/visualAssetManifest";

export const MIRI_ATLAS_GREENLINE_TEASER =
  "Beyond the rainline, the rain stops.";

const RAINLINE_COMMONS_HUB_MARK_URL = new URL(
  "../../visuals/generated/runtime/rainline_commons_hub_mark_512.webp",
  import.meta.url
).href;

export const ATLAS_PANEL_ASSET_URLS = {
  rainlineCommonsHubMark: RAINLINE_COMMONS_HUB_MARK_URL
} as const;

interface TooltipState {
  readonly title: string;
  readonly status: string;
  readonly statusLabel: string;
  readonly flavor: string;
  readonly x: number;
  readonly y: number;
}

export function AtlasPanel({
  game,
  onPickFirstRoute,
  onAcknowledgeEvidence,
  onAcknowledgePostcard,
  onFeaturePostcard,
  onAcknowledgeSisterScene,
  reducedMotion = false,
  resolveAssetUrl = getAtlasVisualAssetUrl
}: {
  game: GameState;
  onPickFirstRoute: () => void;
  onAcknowledgeEvidence?: (evidenceId: WorldEvidenceId) => void;
  onAcknowledgePostcard?: (postcardId: WorldPostcardId) => void;
  onFeaturePostcard?: (postcardId: WorldPostcardId | null) => void;
  onAcknowledgeSisterScene?: (sceneId: SisterSceneId) => void;
  reducedMotion?: boolean;
  resolveAssetUrl?: (entry: AtlasVisualAssetManifestEntry) => string;
}) {
  const [greenlinePostcardFailed, setGreenlinePostcardFailed] = useState(false);
  const [hubMarkFailed, setHubMarkFailed] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const rootRef = useRef<HTMLElement | null>(null);
  const firstRoute = game.world.firstRouteId
    ? ROUTES[game.world.firstRouteId]
    : null;
  const greenlinePostcard = ATLAS_VISUAL_ASSET_MANIFEST.greenlinePostcard;
  const handlePickFirstRoute = (
    event:
      | ReactMouseEvent<HTMLButtonElement>
      | ReactPointerEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();
    onPickFirstRoute();
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const buttons = Array.from(
      root.querySelectorAll<HTMLButtonElement>(".hotspot")
    );

    const cleanupCallbacks = buttons.flatMap((button) => {
      const show = (event: MouseEvent | FocusEvent) => {
        setTooltip(createTooltipState(root, button, event));
      };
      const move = (event: MouseEvent) => {
        setTooltip(createTooltipState(root, button, event));
      };
      const hide = () => setTooltip(null);
      const click = () => handleHotspotAction(button.dataset.action);

      button.addEventListener("mouseenter", show);
      button.addEventListener("mousemove", move);
      button.addEventListener("mouseleave", hide);
      button.addEventListener("focus", show);
      button.addEventListener("blur", hide);
      button.addEventListener("click", click);

      return [
        () => button.removeEventListener("mouseenter", show),
        () => button.removeEventListener("mousemove", move),
        () => button.removeEventListener("mouseleave", hide),
        () => button.removeEventListener("focus", show),
        () => button.removeEventListener("blur", hide),
        () => button.removeEventListener("click", click)
      ];
    });

    return () => {
      cleanupCallbacks.forEach((cleanup) => cleanup());
    };
  }, []);

  if (!FEATURE_FLAGS.enableAtlasMapV1) {
    return (
      <LegacyAtlasPanel
        game={game}
        onPickFirstRoute={onPickFirstRoute}
        resolveAssetUrl={resolveAssetUrl}
      />
    );
  }

  return (
    <>
      {!firstRoute && (
        <section
          className="atlas-first-route-panel-callout"
          aria-label="First route picker"
        >
          <span>First route not pinned</span>
          <strong>Choose the cleared route the atlas remembers first.</strong>
          <button
            className="primary-action"
            type="button"
            onPointerDown={handlePickFirstRoute}
            onClick={handlePickFirstRoute}
          >
            Pick your first route
          </button>
        </section>
      )}
      <main
        ref={rootRef}
        className="atlas-map"
        data-region="root"
        aria-label="World atlas of Neon Village"
      >
      <section data-region="paper-backing" aria-hidden="true" />
      <div dangerouslySetInnerHTML={{ __html: ATLAS_MAP_SVG_HTML }} />
      <section
        data-region="rainline-boundary"
        dangerouslySetInnerHTML={{ __html: ATLAS_RAINLINE_BOUNDARY_HTML }}
      />
      <section data-region="tier-0">
        <div
          dangerouslySetInnerHTML={{ __html: ATLAS_TIER0_BEFORE_SLOT_HTML }}
        />
        <div className="first-route-slot">
          {firstRoute ? (
            <span className="atlas-route-glyph">{firstRoute.glyph}</span>
          ) : (
            <span
              dangerouslySetInnerHTML={{
                __html: ATLAS_FIRST_ROUTE_PLACEHOLDER_HTML
              }}
            />
          )}
        </div>
        <div className="first-route-hint">
          {firstRoute ? (
            <>
              <span>First route</span>
              <strong>{firstRoute.name}</strong>
            </>
          ) : (
            <>
              <span>First route not pinned</span>
              <button
                className="first-route-button"
                type="button"
                onPointerDown={handlePickFirstRoute}
                onClick={handlePickFirstRoute}
              >
                Pick your first route
              </button>
            </>
          )}
        </div>
      </section>
      {!hubMarkFailed && (
        <img
          className="rainline-commons-hub-mark"
          data-region="rainline-commons-hub-mark"
          data-asset-id="hub_mark_rainline_commons"
          src={ATLAS_PANEL_ASSET_URLS.rainlineCommonsHubMark}
          alt=""
          aria-hidden="true"
          onError={() => setHubMarkFailed(true)}
        />
      )}
      <section data-region="tier-1">
        <div className="postcard">
          <span className="postcard-pin tl" />
          <span className="postcard-pin br" />
          <img
            src={resolveAssetUrl(greenlinePostcard)}
            alt="Tier 1 - The Greenline postcard"
            onError={() => setGreenlinePostcardFailed(true)}
          />
          {greenlinePostcardFailed && (
            <div
              className="postcard-fallback"
              role="img"
              aria-label="Tier 1 - The Greenline postcard fallback"
              dangerouslySetInnerHTML={{
                __html: ATLAS_POSTCARD_FALLBACK_HTML
              }}
            />
          )}
        </div>
        <div className="tier-1-label">
          <span className="place-label">The Greenline</span>
          <svg className="wax-seal" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M 12 2 l 2.5 2.5 l 3 -1 l 0.5 3.2 l 3 1.8 l -1.5 2.8 l 0.8 3.2 l -3 0.8 l -1.5 2.9 l -3 -1 l -2.8 1.6 l -1.8 -2.6 l -3.2 -0.4 l 0.4 -3.1 l -2.4 -2.2 l 2.2 -2.4 l -0.6 -3.2 l 3.2 -0.2 l 1.6 -2.8 z"
              fill="#ffca7a"
              stroke="#080a12"
              strokeWidth="0.6"
              strokeLinejoin="round"
            />
            <text
              x="12"
              y="15.5"
              textAnchor="middle"
              fontFamily="Fraunces, serif"
              fontWeight="600"
              fontSize="9"
              fill="#080a12"
            >
              G
            </text>
          </svg>
        </div>
        <div className="tier-1-sub">sealed beyond the rainline</div>
      </section>
      <section
        data-region="tier-2"
        dangerouslySetInnerHTML={{ __html: ATLAS_TIER2_HTML }}
      />
      <section
        data-region="tier-3"
        dangerouslySetInnerHTML={{ __html: ATLAS_TIER3_HTML }}
      />
      <section
        data-region="map-furniture"
        dangerouslySetInnerHTML={{ __html: ATLAS_MAP_FURNITURE_HTML }}
      />
      <section
        data-region="hotspots"
        role="navigation"
        aria-label="Atlas locations"
      >
        <button
          type="button"
          className="hotspot hotspot-tier-0"
          data-tier="0"
          data-status="complete"
          data-action="open-tier-0"
          data-title="Rainline Commons"
          data-status-label="Completed"
          data-flavor="Your hub. Where the rain falls and the routes begin."
          aria-label="Rainline Commons - Completed"
        />
        <button
          type="button"
          className="hotspot hotspot-tier-1"
          data-tier="1"
          data-status="locked"
          data-action="open-tier-1"
          data-title="The Greenline"
          data-status-label="Locked"
          data-flavor="A postcard from above the rainline. The upper route stays sealed until the commons can reach dry ground."
          aria-label="The Greenline - Locked beyond the rainline."
        />
        <button
          type="button"
          className="hotspot hotspot-tier-2"
          data-tier="2"
          data-status="unknown"
          data-action="open-tier-2"
          data-title="Unknown"
          data-status-label="Unknown"
          data-flavor="the world keeps going"
          aria-label="Unknown location - fog-shrouded"
        />
      </section>
      <div
        data-region="tooltip"
        data-visible={tooltip ? "true" : "false"}
        data-status={tooltip?.status}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        hidden={!tooltip}
        style={tooltip ? { left: tooltip.x, top: tooltip.y } : undefined}
      >
        <div className="tt-title">
          <span className="tt-name">{tooltip?.title ?? ""}</span>
          <span className="tt-status">{tooltip?.statusLabel ?? ""}</span>
        </div>
        <div className="tt-flavor">{tooltip?.flavor ?? ""}</div>
      </div>
      </main>
      <AtlasEvidenceLedger
        game={game}
        reducedMotion={reducedMotion}
        onAcknowledgeEvidence={onAcknowledgeEvidence}
        onAcknowledgePostcard={onAcknowledgePostcard}
        onFeaturePostcard={onFeaturePostcard}
        onAcknowledgeSisterScene={onAcknowledgeSisterScene}
      />
    </>
  );
}

function LegacyAtlasPanel({
  game,
  onPickFirstRoute,
  resolveAssetUrl
}: {
  game: GameState;
  onPickFirstRoute: () => void;
  resolveAssetUrl: (entry: AtlasVisualAssetManifestEntry) => string;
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
          <div className="atlas-first-route-missing">
            <span>First route not pinned</span>
            <button className="secondary-action" onClick={onPickFirstRoute}>
              Pick your first route
            </button>
          </div>
        )}
      </section>

      <section className="atlas-tier" aria-label="Tier 1 The Greenline">
        <div className="atlas-tier-header">
          <h3>Tier 1 - The Greenline</h3>
          <span className="atlas-status locked">
            Locked - sealed beyond the rainline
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

function createTooltipState(
  root: HTMLElement,
  button: HTMLButtonElement,
  event: MouseEvent | FocusEvent
): TooltipState {
  const rootRect = root.getBoundingClientRect();
  const buttonRect = button.getBoundingClientRect();
  const pointerEvent = event instanceof MouseEvent ? event : null;
  const tooltipWidth = 240;
  const tooltipHeight = 96;
  const rawX = pointerEvent
    ? pointerEvent.clientX - rootRect.left + 18
    : buttonRect.left - rootRect.left + buttonRect.width / 2 - tooltipWidth / 2;
  const rawY = pointerEvent
    ? pointerEvent.clientY - rootRect.top - 42
    : buttonRect.top - rootRect.top - tooltipHeight - 10;
  const x = clamp(rawX, 12, Math.max(12, rootRect.width - tooltipWidth - 12));
  const y = clamp(rawY, 12, Math.max(12, rootRect.height - tooltipHeight - 12));

  return {
    title: button.dataset.title ?? "",
    status: button.dataset.status ?? "",
    statusLabel: button.dataset.statusLabel ?? "",
    flavor: button.dataset.flavor ?? "",
    x,
    y
  };
}

function handleHotspotAction(action: string | undefined): void {
  if (
    action === "open-tier-0" ||
    action === "open-tier-1" ||
    action === "open-tier-2"
  ) {
    return;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
