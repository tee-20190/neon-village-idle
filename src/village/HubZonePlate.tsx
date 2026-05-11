import { useMemo, useRef, type CSSProperties } from "react";

import { FEATURE_FLAGS } from "../config/featureFlags";
import { CommonsPlazaV2Stack } from "./CommonsPlazaV2Stack";
import {
  getHubZoneForBuilding,
  getVisibleVillageAssetIdsForHubZone,
  HUB_ZONE_IDS,
  HUB_ZONE_REGISTRY,
  type HubZoneId
} from "./hubZones";
import {
  HUB_ZONE_PLATE_OVERLAY_REGIONS,
  HUB_ZONE_PLATE_SVGS,
  HUB_ZONE_PLATE_ZONE_IDS,
  type HubZonePlateOverlayRegion,
  type HubZonePlateState,
  type HubZonePlateZoneId
} from "./hubZonePlateArtifact";
import { RAINLINE_PLATE_BODY_HTML } from "./rainlinePlateArtifact";
import type { VillageAssetId, VillageVisualState } from "./visualTypes";
import "./HubZonePlate.css";
import "./RainlinePlate.css";

const SCENE_WIDTH = 960;
const SCENE_HEIGHT = 540;
const ANCHOR_WIDTH = 4.5;
const ANCHOR_HEIGHT = 7.5;
const COMMONS_TIME_OF_DAY = 0.85;

const IDLE_BASELINE_ASSET_IDS = new Set<VillageAssetId>([
  "building_variant_glowhouse_t1",
  "building_variant_solder_nook_t1",
  "building_variant_lantern_gate_t1",
  "building_variant_project_board_t1"
]);

interface HubZoneMountRegion {
  readonly overlayId: string;
  readonly zoneId: HubZoneId;
  readonly source: "artifact" | "registry";
  readonly bounds: HubZonePlateOverlayRegion["bounds"];
}

export interface HubZonePlateProps {
  readonly zoneId: HubZoneId;
  readonly state: HubZonePlateState;
  readonly reducedMotion: boolean;
}

export default function HubZonePlate({
  zoneId,
  state,
  reducedMotion
}: HubZonePlateProps) {
  const overlayRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const mountRegions = useMemo(() => getHubZonePlateMountRegions(zoneId), [zoneId]);

  const setOverlayRef = (overlayId: string) => (node: HTMLDivElement | null) => {
    overlayRefs.current[overlayId] = node;
  };

  if (zoneId === "commons-plaza" && FEATURE_FLAGS.enableCommonsPlazaV2) {
    return (
      <div
        className="hub-zone-plate-shell hub-zone-plate-shell-commons-v2"
        data-region="zone-backdrop"
        data-zone-id={zoneId}
        data-state={state}
        data-reduced-motion={reducedMotion ? "true" : undefined}
        aria-hidden="true"
      >
        <CommonsPlazaV2Stack state={state} reducedMotion={reducedMotion} />
        <HubZonePlateOverlayLayer
          regions={mountRegions}
          setOverlayRef={setOverlayRef}
        />
      </div>
    );
  }

  if (!isV2HubZonePlateZoneId(zoneId)) {
    return (
      <div
        className="hub-zone-plate-shell rainline-plate-shell hub-zone-plate-shell-commons"
        data-region="zone-backdrop"
        data-zone-id={zoneId}
        data-state={state}
        data-reduced-motion={reducedMotion ? "true" : undefined}
        aria-hidden="true"
      >
        <div className="plate-wrap hub-zone-plate-commons-wrap">
          <main
            className="plate"
            aria-label="Rainline Commons skyline"
            data-region="root"
            data-zone-id={zoneId}
            data-state={state}
            data-reduced-motion={reducedMotion ? "true" : undefined}
            style={
              {
                "--time-of-day": String(COMMONS_TIME_OF_DAY)
              } as CSSProperties
            }
            dangerouslySetInnerHTML={{ __html: RAINLINE_PLATE_BODY_HTML }}
          />
        </div>
        <HubZonePlateOverlayLayer
          regions={mountRegions}
          setOverlayRef={setOverlayRef}
        />
      </div>
    );
  }

  const plate = HUB_ZONE_PLATE_SVGS[zoneId];

  return (
    <div
      className="hub-zone-plate-shell"
      data-region="zone-backdrop"
      data-zone-id={zoneId}
      data-state={state}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      aria-hidden="true"
    >
      <div
        className="hub-zone-plate-svg hub-zone-plate-svg-base"
        dangerouslySetInnerHTML={{ __html: plate.base }}
      />
      <div
        className="hub-zone-plate-svg hub-zone-plate-svg-state"
        data-region="state-svg"
        data-zone-id={zoneId}
        data-state={state}
        dangerouslySetInnerHTML={{ __html: plate.states[state] }}
      />
      <div className="hub-zone-plate-state-tint" data-region="state-tint" />
      <HubZonePlateOverlayLayer
        regions={mountRegions}
        setOverlayRef={setOverlayRef}
      />
    </div>
  );
}

export function isHubZonePlateZoneId(
  zoneId: HubZoneId
): zoneId is HubZoneId {
  return HUB_ZONE_IDS.includes(zoneId);
}

export function getHubZonePlateState(
  zoneId: HubZoneId,
  visualState: VillageVisualState,
  reducedMotion: boolean
): HubZonePlateState {
  if (reducedMotion) return "reduced-motion";

  const visibleAssetIds = getVisibleVillageAssetIdsForHubZone(visualState, zoneId);
  if (visibleAssetIds.some(isConditionAsset)) return "condition-applied";
  if (visibleAssetIds.some(isEventAsset)) return "event-trigger";
  if (hasReactionSignalForPlateState(zoneId, visualState, "condition-applied")) {
    return "condition-applied";
  }
  if (hasReactionSignalForPlateState(zoneId, visualState, "event-trigger")) {
    return "event-trigger";
  }
  if (
    isObjectiveInZone(zoneId, visualState) ||
    visibleAssetIds.some(isProgressAsset) ||
    hasReactionSignalForPlateState(zoneId, visualState, "active")
  ) {
    return "active";
  }
  return "idle";
}

export function getHubZonePlateMountRegions(
  zoneId: HubZoneId
): readonly HubZoneMountRegion[] {
  if (!isV2HubZonePlateZoneId(zoneId)) {
    return getRegistryMountRegions(zoneId);
  }

  return [
    ...HUB_ZONE_PLATE_OVERLAY_REGIONS[zoneId].map((region) => ({
      ...region,
      source: "artifact" as const
    })),
    ...getRegistryMountRegions(zoneId)
  ];
}

function isObjectiveInZone(
  zoneId: HubZoneId,
  visualState: VillageVisualState
): boolean {
  const targetBuildingId = visualState.objective.targetBuildingId;
  return Boolean(
    targetBuildingId && getHubZoneForBuilding(targetBuildingId) === zoneId
  );
}

function isConditionAsset(assetId: VillageAssetId): boolean {
  return (
    assetId.startsWith("lighting_change_condition_active_") ||
    assetId.startsWith("gate_carving_condition_complete_")
  );
}

function isEventAsset(assetId: VillageAssetId): boolean {
  return (
    assetId.startsWith("particle_") ||
    assetId.startsWith("ambient_loop_") ||
    assetId === "lighting_change_major_expedition_dawn_rim" ||
    assetId === "lighting_change_watershed_reset_blue_sheen"
  );
}

function isProgressAsset(assetId: VillageAssetId): boolean {
  return !IDLE_BASELINE_ASSET_IDS.has(assetId);
}

function hasReactionSignalForPlateState(
  zoneId: HubZoneId,
  visualState: VillageVisualState,
  plateState: "active" | "event-trigger" | "condition-applied"
): boolean {
  return (visualState.reactionSignals ?? []).some(
    (signal) =>
      signal.active &&
      signal.zoneId === zoneId &&
      signal.plateState === plateState
  );
}

function getRegistryMountRegions(
  zoneId: HubZoneId
): readonly HubZoneMountRegion[] {
  const zone = HUB_ZONE_REGISTRY[zoneId];
  return [
    pointRegion("registry-player-spawn", zoneId, zone.defaultSpawnPoint, 5, 9),
    ...zone.panelTriggers.map((trigger) =>
      pointRegion(`registry-panel-${trigger.opensPanelFor}`, zoneId, trigger.anchor, 8, 8)
    ),
    ...zone.transitions.map((trigger) =>
      pointRegion(`registry-transition-${trigger.toZone}`, zoneId, trigger.entryPoint, 7, 9)
    ),
    ...zone.npcAnchors.map((anchor) =>
      pointRegion(`registry-npc-${anchor.npcId}`, zoneId, anchor.anchor, 5, 9)
    )
  ];
}

function pointRegion(
  overlayId: string,
  zoneId: HubZoneId,
  point: { readonly x: number; readonly y: number },
  widthPct = ANCHOR_WIDTH,
  heightPct = ANCHOR_HEIGHT
): HubZoneMountRegion {
  const left = clampPercent((point.x / SCENE_WIDTH) * 100 - widthPct / 2);
  const top = clampPercent((point.y / SCENE_HEIGHT) * 100 - heightPct);
  return {
    overlayId,
    zoneId,
    source: "registry",
    bounds: {
      left: `${left.toFixed(2)}%`,
      top: `${top.toFixed(2)}%`,
      width: `${widthPct.toFixed(2)}%`,
      height: `${heightPct.toFixed(2)}%`
    }
  };
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function isV2HubZonePlateZoneId(zoneId: HubZoneId): zoneId is HubZonePlateZoneId {
  return (HUB_ZONE_PLATE_ZONE_IDS as readonly HubZoneId[]).includes(zoneId);
}

function HubZonePlateOverlayLayer({
  regions,
  setOverlayRef
}: {
  readonly regions: readonly HubZoneMountRegion[];
  readonly setOverlayRef: (overlayId: string) => (node: HTMLDivElement | null) => void;
}) {
  return (
    <div className="hub-zone-plate-overlays" data-region="overlay-layer">
      {regions.map((region) => (
        <div
          key={`${region.source}:${region.overlayId}`}
          ref={setOverlayRef(region.overlayId)}
          data-region="overlay-region"
          data-overlay-id={region.overlayId}
          data-zone-id={region.zoneId}
          data-overlay-source={region.source}
          style={{
            left: region.bounds.left,
            top: region.bounds.top,
            width: region.bounds.width,
            height: region.bounds.height
          }}
        />
      ))}
    </div>
  );
}
