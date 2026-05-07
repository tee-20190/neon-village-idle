import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties
} from "react";

import type { BuildingId } from "../sim/types";
import { PAINTED_HIT_ZONES } from "./VillageScene";
import "./RainlinePlate.css";
import { RAINLINE_PLATE_BODY_HTML } from "./rainlinePlateArtifact";

const DEFAULT_TIME_OF_DAY = 0.85;
const ANCHOR_TOLERANCE = 0.01;

export interface RainlinePlateHandle {
  setTimeOfDay: (value: number) => void;
}

export const RAINLINE_PLATE_ANCHOR_TO_BUILDING = {
  "solder-nook": "workshop",
  "lantern-gate": "expedition_gate",
  "project-board": "project_board",
  glowhouse: "greenhouse"
} as const satisfies Record<string, BuildingId>;

interface RainlinePlateProps {
  readonly reducedMotion: boolean;
  readonly onAnchorMisalignment?: (misaligned: boolean) => void;
}

const RainlinePlate = forwardRef<RainlinePlateHandle, RainlinePlateProps>(
  function RainlinePlate(
    { reducedMotion, onAnchorMisalignment = () => {} },
    ref
  ) {
    const plateRef = useRef<HTMLElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        setTimeOfDay(value: number) {
          plateRef.current?.style.setProperty("--time-of-day", String(value));
        }
      }),
      []
    );

    useEffect(() => {
      const verify = () => {
        const plate = plateRef.current;
        if (!plate) return;

        const result = verifyRainlinePlateAnchors(plate);
        if (result.skipped) return;

        onAnchorMisalignment(!result.ok);
        if (!result.ok) {
          console.warn(
            "[RainlinePlate] anchor misalignment detected:",
            result.messages.join("; ")
          );
        }
      };
      const frame =
        window.requestAnimationFrame?.(verify) ?? window.setTimeout(verify, 0);

      return () => {
        if (typeof frame === "number") {
          window.cancelAnimationFrame?.(frame);
          window.clearTimeout(frame);
        }
      };
    }, [onAnchorMisalignment]);

    return (
      <div className="rainline-plate-shell" aria-hidden="true">
        <div className="plate-wrap">
          <main
            ref={plateRef}
            className="plate"
            aria-label="Rainline Commons skyline"
            data-region="root"
            data-reduced-motion={reducedMotion ? "true" : undefined}
            style={
              {
                "--time-of-day": String(DEFAULT_TIME_OF_DAY)
              } as CSSProperties
            }
            dangerouslySetInnerHTML={{ __html: RAINLINE_PLATE_BODY_HTML }}
          />
        </div>
      </div>
    );
  }
);

export default RainlinePlate;

export function verifyRainlinePlateAnchors(
  plate: HTMLElement,
  tolerance = ANCHOR_TOLERANCE
): { ok: boolean; skipped: boolean; messages: string[] } {
  const plateRect = plate.getBoundingClientRect();
  if (plateRect.width === 0 || plateRect.height === 0) {
    return { ok: true, skipped: true, messages: [] };
  }

  const messages: string[] = [];

  for (const [anchorName, buildingId] of Object.entries(
    RAINLINE_PLATE_ANCHOR_TO_BUILDING
  )) {
    const anchor = plate.querySelector<HTMLElement>(
      `[data-anchor="${anchorName}"]`
    );
    if (!anchor) {
      messages.push(`${anchorName}: missing anchor`);
      continue;
    }

    const actual = rectToPlatePercent(anchor.getBoundingClientRect(), plateRect);
    const expected = PAINTED_HIT_ZONES[buildingId];
    const deltas = {
      left: Math.abs(actual.xPct - expected.xPct),
      top: Math.abs(actual.yPct - expected.yPct),
      width: Math.abs(actual.wPct - expected.wPct),
      height: Math.abs(actual.hPct - expected.hPct)
    };

    if (
      deltas.left > tolerance ||
      deltas.top > tolerance ||
      deltas.width > tolerance ||
      deltas.height > tolerance
    ) {
      messages.push(
        `${anchorName}: expected ${formatRect(expected)}, got ${formatRect(
          actual
        )}`
      );
    }
  }

  return { ok: messages.length === 0, skipped: false, messages };
}

function rectToPlatePercent(
  rect: DOMRect,
  plateRect: DOMRect
): { xPct: number; yPct: number; wPct: number; hPct: number } {
  return {
    xPct: (rect.left - plateRect.left) / plateRect.width,
    yPct: (rect.top - plateRect.top) / plateRect.height,
    wPct: rect.width / plateRect.width,
    hPct: rect.height / plateRect.height
  };
}

function formatRect(rect: {
  readonly xPct: number;
  readonly yPct: number;
  readonly wPct: number;
  readonly hPct: number;
}): string {
  return `${rect.xPct.toFixed(3)},${rect.yPct.toFixed(3)},${rect.wPct.toFixed(
    3
  )},${rect.hPct.toFixed(3)}`;
}
