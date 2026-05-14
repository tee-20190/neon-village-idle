import { useMemo, useState, type CSSProperties } from "react";

import { RAINLINE_PLATE_BODY_HTML } from "./rainlinePlateArtifact";
import { CommonsPlazaV2Overlay } from "./CommonsPlazaV2Overlay";
import type { HubZonePlateState } from "./hubZonePlateArtifact";

const COMMONS_TIME_OF_DAY = 0.85;

export const COMMONS_PLAZA_V2_RASTER_PLANES = [
  {
    id: "plane1_sky_fog",
    label: "Sky and fog",
    src: "/visuals/generated/hub/commons_plaza/plane1_sky_fog.png",
    zIndex: 0
  },
  {
    id: "plane2_far_silhouettes",
    label: "Far silhouettes",
    src: "/visuals/generated/hub/commons_plaza/plane2_far_silhouettes.png",
    zIndex: 1
  },
  {
    id: "plane3_mid_buildings",
    label: "Mid buildings",
    src: "/visuals/generated/hub/commons_plaza/plane3_mid_buildings.png",
    zIndex: 2
  },
  {
    id: "plane4_walk_plane",
    label: "Walk plane",
    src: "/visuals/generated/hub/commons_plaza/plane4_walk_plane.png",
    zIndex: 3
  },
  {
    id: "plane5_foreground_occluders",
    label: "Foreground occluders",
    src: "/visuals/generated/hub/commons_plaza/plane5_foreground_occluders.png",
    zIndex: 6
  }
] as const;

// The external raster plane set has not landed yet; keep the v1 fallback active
// without making production browsers request known-missing PNGs.
export const COMMONS_PLAZA_V2_RASTER_PLANES_AVAILABLE = false;

type CommonsPlazaPlaneId = (typeof COMMONS_PLAZA_V2_RASTER_PLANES)[number]["id"];
type PlaneLoadState = Record<CommonsPlazaPlaneId, boolean>;

export interface CommonsPlazaV2StackProps {
  readonly state: HubZonePlateState;
  readonly reducedMotion: boolean;
  readonly rasterPlanesAvailable?: boolean;
}

export function CommonsPlazaV2Stack({
  state,
  reducedMotion,
  rasterPlanesAvailable = COMMONS_PLAZA_V2_RASTER_PLANES_AVAILABLE
}: CommonsPlazaV2StackProps) {
  const [loadedPlanes, setLoadedPlanes] = useState<PlaneLoadState>(() =>
    Object.fromEntries(
      COMMONS_PLAZA_V2_RASTER_PLANES.map((plane) => [plane.id, false])
    ) as PlaneLoadState
  );
  const hasMissingRasterPlanes = useMemo(
    () =>
      !rasterPlanesAvailable ||
      COMMONS_PLAZA_V2_RASTER_PLANES.some((plane) => !loadedPlanes[plane.id]),
    [loadedPlanes, rasterPlanesAvailable]
  );

  const setPlaneLoaded = (planeId: CommonsPlazaPlaneId, loaded: boolean) => {
    setLoadedPlanes((current) =>
      current[planeId] === loaded
        ? current
        : {
            ...current,
            [planeId]: loaded
          }
    );
  };

  return (
    <div
      className="commons-plaza-v2-stack"
      data-region="commons-plaza-v2-stack"
      data-zone-id="commons-plaza"
      data-state={reducedMotion ? "reduced-motion" : state}
      data-raster-fallback-active={hasMissingRasterPlanes ? "true" : "false"}
    >
      {COMMONS_PLAZA_V2_RASTER_PLANES.map((plane) => (
        <div
          key={plane.id}
          className="commons-plaza-v2-layer commons-plaza-v2-plane"
          data-region="raster-plane"
          data-plane-id={plane.id}
          data-plane-loaded={loadedPlanes[plane.id] ? "true" : "false"}
          style={{ zIndex: plane.zIndex } as CSSProperties}
        >
          {rasterPlanesAvailable && (
            <img
              src={plane.src}
              alt=""
              draggable={false}
              onLoad={() => setPlaneLoaded(plane.id, true)}
              onError={() => setPlaneLoaded(plane.id, false)}
            />
          )}
          <div
            className="commons-plaza-v2-plane-placeholder"
            data-region="raster-plane-placeholder"
            aria-hidden="true"
          />
        </div>
      ))}
      <div
        className="commons-plaza-v2-layer commons-plaza-v2-fallback rainline-plate-shell"
        data-region="raster-fallback"
        data-fallback-source="rainline-plate-v1"
        style={{ zIndex: 2 } as CSSProperties}
        hidden={!hasMissingRasterPlanes}
      >
        <div className="plate-wrap hub-zone-plate-commons-wrap">
          <main
            className="plate"
            aria-label="Rainline Commons fallback"
            data-region="root"
            data-zone-id="commons-plaza"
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
      </div>
      <CommonsPlazaV2Overlay state={state} reducedMotion={reducedMotion} />
    </div>
  );
}
