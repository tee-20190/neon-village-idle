import type { CSSProperties } from "react";

import "./SisterChainScenelet.css";

export type SisterSceneletTriggerType =
  | "first_watershed_seal"
  | "route_evidence"
  | "greenline_locked_preview";

export type SisterSceneletState =
  | "canonical"
  | "postcard-in-hand"
  | "empty-dock"
  | "reduced-motion";

interface SceneletCssProperties extends CSSProperties {
  "--streak-alpha"?: string;
  "--streak-duration"?: string;
  "--streak-delay"?: string;
}

const RAIN_STREAKS = [
  ["6%", "4%", "0.22", "1.62s", "0.10s"],
  ["14%", "9%", "0.28", "1.78s", "0.62s"],
  ["22%", "2%", "0.20", "1.50s", "1.10s"],
  ["30%", "12%", "0.30", "1.92s", "0.30s"],
  ["38%", "6%", "0.24", "1.70s", "1.40s"],
  ["46%", "14%", "0.18", "1.58s", "0.80s"],
  ["54%", "4%", "0.32", "1.86s", "0.20s"],
  ["62%", "10%", "0.22", "1.74s", "1.60s"],
  ["70%", "7%", "0.26", "1.66s", "0.50s"],
  ["78%", "16%", "0.20", "1.54s", "1.20s"],
  ["86%", "5%", "0.30", "1.82s", "0.70s"],
  ["92%", "11%", "0.24", "1.70s", "1.90s"],
  ["10%", "24%", "0.22", "1.64s", "0.40s"],
  ["34%", "28%", "0.26", "1.80s", "1.00s"],
  ["58%", "32%", "0.20", "1.56s", "1.70s"],
  ["82%", "26%", "0.28", "1.76s", "0.90s"]
] as const;

const WATER_RIPPLES = [
  ["8%", "22%", "14%"],
  ["24%", "38%", "22%"],
  ["46%", "30%", "12%"],
  ["4%", "52%", "18%"],
  ["38%", "64%", "16%"],
  ["60%", "48%", "8%"]
] as const;

const DOCK_POSTS = [
  ["95%", "56%", "1.4%", "44%", ""],
  ["86%", "56%", "1.1%", "44%", ""],
  ["71%", "38%", "0.9%", "62%", ""],
  ["67%", "56%", "0.7%", "38%", "dock-post-far"],
  ["64%", "56%", "0.5%", "30%", "dock-post-far"]
] as const;

export function SisterChainScenelet({
  sceneId,
  triggerType = "first_watershed_seal",
  title = "Dock lantern raised",
  line = "Sister raises a lantern toward the rainline.",
  audioCueKey = "sfx_sister_recognition",
  reducedMotion = false,
  forceState,
  onDismiss
}: {
  sceneId?: string;
  triggerType?: SisterSceneletTriggerType;
  title?: string;
  line?: string;
  audioCueKey?: string;
  reducedMotion?: boolean;
  forceState?: SisterSceneletState;
  onDismiss?: () => void;
}) {
  const variant = forceState ?? getSceneletVariant(triggerType);
  const sceneletState = reducedMotion ? "reduced-motion" : variant;
  const sceneLabel =
    variant === "empty-dock"
      ? "Sister-Chain Anchor Scenelet - Empty Dock"
      : "Sister-Chain Anchor Scenelet - Watershed Recognition Moment";

  return (
    <figure
      className="scenelet-page"
      data-region="root"
      data-scene-id={sceneId ?? "empty-dock"}
      data-trigger-type={triggerType}
      data-scenelet-state={sceneletState}
      data-scenelet-variant={variant}
      data-audio-cue-key={audioCueKey}
      aria-label={sceneLabel}
    >
      <SceneletStage variant={variant} />
      <figcaption className="scenelet-caption">
        <span>{title}</span>
        <strong>{line}</strong>
      </figcaption>
      {onDismiss && (
        <button
          type="button"
          className="scenelet-dismiss"
          aria-label="Dismiss scenelet"
          onClick={onDismiss}
        >
          x
        </button>
      )}
    </figure>
  );
}

function SceneletStage({ variant }: { variant: SisterSceneletState }) {
  return (
    <>
      <section data-region="sky" aria-hidden="true">
        <svg
          data-region="rainline-arc"
          viewBox="0 0 1920 1080"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 0 568 Q 960 540 1920 568"
            fill="none"
            stroke="rgba(154, 162, 255, 0.13)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M 0 562 Q 960 532 1920 562"
            fill="none"
            stroke="rgba(132, 247, 213, 0.52)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M 0 590 Q 960 568 1920 590"
            fill="none"
            stroke="rgba(132, 247, 213, 0.14)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
        <span data-region="distant-pylon" aria-hidden="true" />
        <div data-region="rain-streaks" aria-hidden="true">
          {RAIN_STREAKS.map(([left, top, alpha, duration, delay], index) => (
            <span
              key={`${left}-${top}-${index}`}
              data-region="rain-streak"
              style={getRainStreakStyle(left, top, alpha, duration, delay)}
            />
          ))}
        </div>
      </section>

      <section data-region="water" aria-hidden="true">
        {WATER_RIPPLES.map(([left, top, width], index) => (
          <span
            key={`${left}-${top}-${index}`}
            data-region="water-ripple"
            style={{ left, top, width }}
          />
        ))}
        <span
          data-region="lantern-reflection"
          data-source="dock-lantern"
          className="dock-lantern-reflection"
        />
      </section>

      <section data-region="plank-floor" aria-hidden="true">
        <span data-region="plank-line" style={{ left: 0, right: 0, top: "22%" }} />
        <span data-region="plank-line" style={{ left: "4%", right: 0, top: "46%" }} />
        <span data-region="plank-line" style={{ left: "8%", right: 0, top: "70%" }} />
        <span data-region="plank-line" style={{ left: "12%", right: 0, top: "92%" }} />
        <span
          data-region="lantern-reflection"
          data-source="sister-lantern"
          className="sister-lantern-reflection"
        />
      </section>

      <section data-region="dock" aria-hidden="true">
        <div data-region="dock-posts">
          {DOCK_POSTS.map(([left, top, width, height, className], index) => (
            <span
              key={`${left}-${index}`}
              data-region="dock-post"
              className={["dock-post", className].filter(Boolean).join(" ")}
              style={{ left, top, width, height }}
            />
          ))}
        </div>
        <div data-region="dock-railing" />
        <div className="dock-rail-lower" aria-hidden="true" />
        <DockLantern />
        <SisterSilhouette />
        <SisterRimLight />
        <SisterLantern />
        {variant === "postcard-in-hand" && (
          <span data-region="postcard-cue" data-cue-scope="main" />
        )}
      </section>

      <EmptyDockInset />
      <PostcardInHandInset />
    </>
  );
}

function DockLantern() {
  return (
    <div data-region="dock-lantern" aria-hidden="true">
      <span className="dock-lantern-arm" />
      <span className="dock-lantern-frame" />
      <span data-region="dock-lantern-halo" />
      <span data-region="dock-lantern-bulb" />
    </div>
  );
}

function SisterLantern() {
  return (
    <div data-region="sister-lantern" aria-hidden="true">
      <span className="sister-lantern-frame" />
      <span data-region="sister-lantern-halo" />
      <span data-region="sister-lantern-bulb" />
    </div>
  );
}

function SisterSilhouette() {
  return (
    <svg
      data-region="sister-silhouette"
      viewBox="0 0 200 580"
      preserveAspectRatio="xMidYMid meet"
      aria-label="Sister silhouette at the dock, lantern raised toward the rainline"
    >
      <path
        d="M 70,200 C 60,220 52,260 48,310 L 40,420 C 36,470 38,510 44,560 L 92,572 C 98,540 100,500 100,460 L 100,420 L 110,420 L 116,470 C 118,510 116,540 112,572 L 138,572 L 142,560 C 148,520 148,470 144,420 L 138,330 C 134,280 128,240 118,212 Z"
        fill="var(--ink)"
      />
      <path d="M 124,572 L 152,576 L 152,580 L 124,580 Z" fill="#04050a" />
      <path
        d="M 70,200 C 70,180 75,165 84,156 L 84,140 C 84,120 92,108 106,108 C 122,108 132,118 132,140 L 132,154 C 142,162 150,180 150,200 L 150,212 L 118,210 L 70,200 Z"
        fill="var(--ink)"
      />
      <ellipse cx="108" cy="92" rx="26" ry="30" fill="var(--ink)" />
      <path
        d="M 80,86 C 78,68 88,52 108,50 C 130,50 140,68 138,88 C 138,86 130,76 108,76 C 88,76 80,86 80,86 Z"
        fill="var(--ink)"
      />
      <path
        d="M 78,212 C 70,210 62,202 56,186 C 50,166 48,140 50,120 C 52,98 60,82 70,72 C 78,66 88,64 96,68 L 100,76 C 96,80 90,86 84,98 C 78,114 76,140 80,164 C 84,182 92,196 100,206 Z"
        fill="var(--ink)"
      />
      <line
        x1="106"
        y1="220"
        x2="100"
        y2="560"
        stroke="var(--ink-soft)"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SisterRimLight() {
  return (
    <svg
      data-region="sister-rim-light"
      viewBox="0 0 200 580"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <path
        d="M 96,68 C 88,64 78,66 70,72 C 60,82 52,98 50,120 C 48,140 50,166 56,186"
        fill="none"
        stroke="rgba(132, 247, 213, 0.52)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M 80,86 C 78,68 88,52 108,50"
        fill="none"
        stroke="rgba(132, 247, 213, 0.52)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M 84,140 C 84,120 92,108 106,108"
        fill="none"
        stroke="rgba(132, 247, 213, 0.40)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EmptyDockInset() {
  return (
    <aside
      data-region="empty-dock-inset"
      aria-label="Pre-recognition empty-dock alternate state"
      tabIndex={0}
    >
      <InsetStage withSister={false} />
      <span className="inset-label">empty dock - pre-recognition</span>
    </aside>
  );
}

function PostcardInHandInset() {
  return (
    <aside
      data-region="postcard-in-hand-inset"
      aria-label="Alt-trigger postcard-in-hand alternate state"
      tabIndex={0}
    >
      <InsetStage withSister />
      <span className="inset-label">postcard in hand - alt trigger</span>
    </aside>
  );
}

function InsetStage({ withSister }: { withSister: boolean }) {
  return (
    <div className="inset-stage">
      <span className="inset-pylon" />
      <div className="inset-rainline" />
      <div className="inset-water" />
      <div className="inset-plank" />
      {DOCK_POSTS.map(([left, top, width, height], index) => (
        <span
          key={`${left}-inset-${index}`}
          className="inset-dock-post"
          style={{ left, top, width, height }}
        />
      ))}
      <div className="inset-railing" />
      <div className="inset-rail-lower" />
      <div className="inset-lantern">
        <span className="inset-lantern-frame" />
        <span className="inset-lantern-halo" />
        <span className="inset-lantern-bulb" />
      </div>
      <span className="inset-reflection" />
      {withSister && (
        <>
          <svg
            className="inset-sister"
            viewBox="0 0 200 580"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <path d="M 70,200 C 60,220 52,260 48,310 L 40,420 C 36,470 38,510 44,560 L 92,572 C 98,540 100,500 100,460 L 100,420 L 110,420 L 116,470 C 118,510 116,540 112,572 L 138,572 L 142,560 C 148,520 148,470 144,420 L 138,330 C 134,280 128,240 118,212 Z" fill="var(--ink)" />
            <path d="M 124,572 L 152,576 L 152,580 L 124,580 Z" fill="#04050a" />
            <path d="M 70,200 C 70,180 75,165 84,156 L 84,140 C 84,120 92,108 106,108 C 122,108 132,118 132,140 L 132,154 C 142,162 150,180 150,200 L 150,212 L 118,210 L 70,200 Z" fill="var(--ink)" />
            <ellipse cx="108" cy="92" rx="26" ry="30" fill="var(--ink)" />
            <path d="M 80,86 C 78,68 88,52 108,50 C 130,50 140,68 138,88 C 138,86 130,76 108,76 C 88,76 80,86 80,86 Z" fill="var(--ink)" />
            <path d="M 78,212 C 70,210 62,202 56,186 C 50,166 48,140 50,120 C 52,98 60,82 70,72 C 78,66 88,64 96,68 L 100,76 C 96,80 90,86 84,98 C 78,114 76,140 80,164 C 84,182 92,196 100,206 Z" fill="var(--ink)" />
            <path
              d="M 96,68 C 88,64 78,66 70,72 C 60,82 52,98 50,120 C 48,140 50,166 56,186"
              fill="none"
              stroke="rgba(132, 247, 213, 0.52)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M 80,86 C 78,68 88,52 108,50"
              fill="none"
              stroke="rgba(132, 247, 213, 0.52)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <div className="inset-sister-lantern">
            <span className="inset-lantern-frame" />
            <span className="inset-sister-lantern-halo" />
            <span className="inset-sister-lantern-bulb" />
          </div>
          <span data-region="postcard-cue" />
        </>
      )}
    </div>
  );
}

function getSceneletVariant(
  triggerType: SisterSceneletTriggerType
): Exclude<SisterSceneletState, "reduced-motion" | "empty-dock"> {
  return triggerType === "first_watershed_seal"
    ? "canonical"
    : "postcard-in-hand";
}

function getRainStreakStyle(
  left: string,
  top: string,
  alpha: string,
  duration: string,
  delay: string
): SceneletCssProperties {
  return {
    left,
    top,
    "--streak-alpha": alpha,
    "--streak-duration": duration,
    "--streak-delay": delay
  };
}
