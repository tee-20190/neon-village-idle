import { useMemo } from "react";
import type { CSSProperties } from "react";
import type { GameState } from "../sim/types";
import { ROUTES } from "../sim/content";
import { manualWorkPreview } from "../sim/engine";
import { fmt, fmtDuration, fmtRate } from "../format";

interface Props {
  state: GameState;
  onManualWork?: () => void;
}

// Side-on cutaway of The Works. Rotation speeds and glow intensity scale with
// the player's current state.
export function Stage({ state, onManualWork }: Props) {
  const totalRate = state.rates.scrap + state.rates.power * 1.5;
  const gearSpeed = clamp(totalRate, 0.5, 80);
  // Faster spin -> shorter duration. 30s baseline at 0.5/s, 3s at 80/s.
  const gearDuration = mapRange(gearSpeed, 0.5, 80, 30, 3);
  const refineryOn =
    state.refinery.scrap_to_power.enabled || state.refinery.power_to_light.enabled;
  const lightPct = Math.min(100, (state.r.light / lightCapRough(state)) * 100);
  const chargePct = Math.min(100, (state.r.charge / 300) * 100);
  const heightPct = Math.min(100, (state.r.height / 160) * 100);
  const activeRoute = state.activeRoute ? ROUTES[state.activeRoute.routeId] : null;
  const routePct = state.activeRoute
    ? Math.max(
        0,
        Math.min(
          100,
          100 - (state.activeRoute.msRemaining / state.activeRoute.durationMs) * 100
        )
      )
    : 0;
  const fixerDots = useMemo(() => buildFixerDots(state), [state.fixers]);
  const manualPreview = manualWorkPreview(state);

  return (
    <div
      className={`wta-stage ${state.settings.reducedMotion ? "reduced-motion" : ""}`}
      aria-label="The Works diorama"
      data-state={activeRoute ? "route-active" : "idle"}
    >
      <svg viewBox="0 0 480 640" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="skyFade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#06080f" />
            <stop offset="100%" stopColor="#1a2236" />
          </linearGradient>
          <linearGradient id="worksFloor" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#1a2233" />
            <stop offset="100%" stopColor="#0c1018" />
          </linearGradient>
          <radialGradient id="refineryGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffca7a" stopOpacity={refineryOn ? 0.45 : 0.10} />
            <stop offset="100%" stopColor="#ffca7a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lightPillar" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="#79d9ff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#cfeeff" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="chargeCol" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="#f8d97a" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#fff2c0" stopOpacity="0.9" />
          </linearGradient>
          <filter id="softblur"><feGaussianBlur stdDeviation="1.6" /></filter>
          <radialGradient id="vignette" cx="50%" cy="55%" r="75%">
            <stop offset="60%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.55)" />
          </radialGradient>
        </defs>

        {/* Sky / Beyond */}
        <rect x="0" y="0" width="480" height="640" fill="url(#skyFade)" />
        {/* faint stars */}
        <g opacity="0.4">
          {Array.from({ length: 30 }).map((_, i) => (
            <circle
              key={i}
              cx={(i * 53) % 480}
              cy={(i * 37) % 110 + 5}
              r={i % 7 === 0 ? 1.2 : 0.6}
              fill="#a0b4d4"
            />
          ))}
        </g>

        {/* Layer labels (very faint) */}
        <TierLabel y={70}  text="The Veil" opacity={0.18} />
        <TierLabel y={170} text="The Crown" opacity={0.22} />
        <TierLabel y={250} text="Rainline / Horizon" opacity={0.32} />
        <TierLabel y={350} text="The Risers" opacity={0.45} />
        <TierLabel y={440} text="The Gears" opacity={0.62} />
        <TierLabel y={540} text="The Works" opacity={0.9} highlight />

        {/* Distant towers silhouette (Reaches/Crown) */}
        <g opacity="0.85">
          <path d="M 0 220 L 40 200 L 60 220 L 90 180 L 120 220 L 150 195 L 175 220 L 210 175 L 250 220 L 280 200 L 310 220 L 340 185 L 370 220 L 410 200 L 440 220 L 480 200 L 480 320 L 0 320 Z" fill="#0d121c" />
        </g>

        {/* Rain band (horizon) */}
        <g opacity="0.35">
          {Array.from({ length: 14 }).map((_, i) => (
            <line
              key={i}
              x1={i * 35 + (state.t / 60) % 35}
              x2={i * 35 + (state.t / 60) % 35 - 6}
              y1={310}
              y2={345}
              stroke="#79d9ff"
              strokeWidth={0.6}
              opacity={0.5}
            />
          ))}
        </g>

        {activeRoute && (
          <g opacity="0.9">
            <line
              x1="438"
              x2="438"
              y1="552"
              y2={552 - routePct * 3.6}
              stroke="#f8d97a"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle
              cx="438"
              cy={552 - routePct * 3.6}
              r="7"
              fill="#f8d97a"
              opacity="0.78"
            />
          </g>
        )}

        {/* Risers gear silhouettes */}
        <g opacity="0.7" transform="translate(0, 380)">
          <Gear cx={80} cy={0} r={42} teeth={12} duration={gearDuration * 1.8} fill="#0a0f1a" stroke="#1a2536" />
          <Gear cx={210} cy={20} r={56} teeth={14} duration={gearDuration * 2.2} fill="#0c1220" stroke="#1f2c3e" />
          <Gear cx={360} cy={-10} r={48} teeth={12} duration={gearDuration * 1.6} fill="#0a0f1a" stroke="#1a2536" reverse />
        </g>

        {/* The Gears - large foreground gears */}
        <g opacity="0.95" transform="translate(0, 470)">
          <Gear cx={130} cy={0} r={70} teeth={16} duration={gearDuration} fill="#10182a" stroke="#2a3e5a" />
          <Gear cx={300} cy={-30} r={90} teeth={18} duration={gearDuration * 1.1} fill="#13192b" stroke="#33476a" reverse />
          <Gear cx={430} cy={20} r={56} teeth={14} duration={gearDuration * 0.85} fill="#0e1426" stroke="#23344e" />
        </g>

        {/* The Works - workshop floor */}
        <g>
          <rect x="0" y="540" width="480" height="100" fill="url(#worksFloor)" />
          {/* Conveyor belt */}
          <rect x="20" y="582" width="440" height="14" fill="#171f2c" stroke="#283446" strokeWidth="0.8" />
          {/* Belt rivets, animated by translating with t */}
          <g>
            {Array.from({ length: 22 }).map((_, i) => {
              const offset = ((state.t / 30) + i * 22) % 440;
              return (
                <rect
                  key={i}
                  x={20 + offset}
                  y={586}
                  width={3}
                  height={6}
                  fill="#3b4a64"
                />
              );
            })}
          </g>

          {/* Light pillar (left) */}
          <g>
            <rect x="32" y="554" width="14" height="80" rx="3" fill="#0e1626" stroke="#1f3147" />
            <rect
              x="34"
              y={554 + (80 - 80 * (lightPct / 100))}
              width="10"
              height={80 * (lightPct / 100)}
              fill="url(#lightPillar)"
              filter="url(#softblur)"
            />
          </g>

          {/* Refinery (right) */}
          <g transform="translate(380, 540)">
            <rect x="0" y="0" width="80" height="60" rx="4" fill="#1a1f2c" stroke="#3a4a5e" />
            <rect x="6" y="8" width="20" height="44" fill={refineryOn ? "#ff9b62" : "#1a2230"} opacity={refineryOn ? 0.85 : 0.4} filter="url(#softblur)" />
            <rect x="30" y="14" width="20" height="38" fill={refineryOn ? "#ffca7a" : "#1a2230"} opacity={refineryOn ? 0.85 : 0.4} filter="url(#softblur)" />
            <rect x="54" y="22" width="20" height="30" fill={refineryOn ? "#ff8c5a" : "#1a2230"} opacity={refineryOn ? 0.85 : 0.4} filter="url(#softblur)" />
            <circle cx="40" cy="-10" r="36" fill="url(#refineryGlow)" />
            {refineryOn && (
              <g opacity="0.8">
                {Array.from({ length: 5 }).map((_, i) => {
                  const y = (((state.t / 24) + i * 12) % 60);
                  return (
                    <circle
                      key={i}
                      cx={40 + Math.sin((state.t + i * 100) / 200) * 14}
                      cy={-y + 4}
                      r={1.5 + (i % 3) * 0.6}
                      fill="#ffca7a"
                      opacity={0.75}
                    />
                  );
                })}
              </g>
            )}
          </g>

          {/* Charge column (center) */}
          <g>
            <rect x="220" y="540" width="40" height="60" fill="#0a1018" stroke="#2a3a52" />
            <rect
              x="222"
              y={600 - 60 * (chargePct / 100)}
              width="36"
              height={60 * (chargePct / 100)}
              fill="url(#chargeCol)"
              opacity="0.85"
            />
            {state.charging && state.rates.charge > 0 && (
              <g>
                {Array.from({ length: 4 }).map((_, i) => {
                  const y = ((state.t / 12) + i * 18) % 60;
                  return (
                    <circle
                      key={i}
                      cx={240 + (i % 2 === 0 ? -6 : 6)}
                      cy={600 - y}
                      r="1.4"
                      fill="#fff2c0"
                      opacity={1 - y / 60}
                    />
                  );
                })}
              </g>
            )}
          </g>

          {/* Height proof column */}
          <g>
            <rect x="62" y="554" width="14" height="80" rx="3" fill="#0e1626" stroke="#1f3147" />
            <rect
              x="64"
              y={554 + (80 - 80 * (heightPct / 100))}
              width="10"
              height={80 * (heightPct / 100)}
              fill="#b9a8ff"
              opacity="0.75"
            />
          </g>

          {/* Fixer dots */}
          <g>
            {fixerDots.map((d) => (
              <g key={d.id} transform={`translate(${d.x}, 580)`}>
                <circle cx="0" cy="0" r="3.6" fill={d.color} stroke="#070b14" strokeWidth="0.6" />
                {d.progress >= 0 && (
                  <rect x="-6" y="-10" width="12" height="2" fill="#202c40" rx="1" />
                )}
                {d.progress >= 0 && (
                  <rect x="-6" y="-10" width={12 * d.progress} height="2" fill="#84f7d5" rx="1" />
                )}
              </g>
            ))}
          </g>

          {/* Ground line */}
          <line x1="0" y1="636" x2="480" y2="636" stroke="#1a2433" />
        </g>

        {/* Foreground vignette */}
        <rect x="0" y="0" width="480" height="640" fill="url(#vignette)" pointerEvents="none" />
      </svg>

      <div className="wta-stage-overlay">
        <span>
          {activeRoute
            ? `${activeRoute.label} - ${fmtDuration(state.activeRoute?.msRemaining ?? 0)}`
            : "The Works - Tier 1"}
        </span>
        <span>
          {fmtRate(state.rates.scrap)} scrap / {fmtRate(state.rates.power)} power /{" "}
          {fmtRate(state.rates.charge)} charge / {fmt(state.r.height, 0)}m /{" "}
          {fmt(state.r.insight, 0)} insight
        </span>
      </div>
      {onManualWork ? (
        <button
          type="button"
          className="wta-clicker-hotspot"
          aria-label="Crank The Works"
          onClick={onManualWork}
        >
          <i aria-hidden="true" />
          <span>Crank</span>
          <small>+{fmt(manualPreview.scrap, 1)} scrap</small>
        </button>
      ) : null}
    </div>
  );
}

interface FixerDot {
  id: string;
  x: number;
  progress: number;
  color: string;
}

function buildFixerDots(state: GameState): FixerDot[] {
  const pal = ["#84f7d5", "#ffca7a", "#79d9ff", "#b9a8ff", "#ff8c8c", "#a8ffb0"];
  const margin = 60;
  const span = 480 - margin * 2;
  return state.fixers.map((f, i) => {
    const slotX = margin + (span / Math.max(1, state.fixers.length)) * (i + 0.5);
    const progress = f.jobMsRemaining > 0 ? Math.max(0, Math.min(1, f.jobProgress)) : -1;
    // Walking offset: when active, oscillate
    const idle = f.jobMsRemaining <= 0;
    const wobble = idle ? 0 : Math.sin(state.t / 220 + i) * 18;
    return {
      id: f.id,
      x: slotX + wobble,
      progress,
      color: pal[i % pal.length]
    };
  });
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function mapRange(n: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const t = (n - inMin) / Math.max(0.0001, inMax - inMin);
  return outMin + (outMax - outMin) * Math.max(0, Math.min(1, t));
}

function lightCapRough(state: GameState): number {
  // Mirror of effectiveLightCaps[0] threshold w/ lift, used for visual fullness.
  const lift =
    (state.upgrades["light_softcap"] ?? 0) +
    (state.ascension.perks.lightSoftCap ?? 0);
  return 250 * Math.pow(1.5, lift);
}

// Tier label rendered as soft text glow.
function TierLabel({ y, text, opacity, highlight = false }: { y: number; text: string; opacity: number; highlight?: boolean }) {
  return (
    <g opacity={opacity}>
      <text
        x="20"
        y={y}
        fontFamily="Inter, sans-serif"
        fontSize={highlight ? 11 : 10}
        letterSpacing="3"
        fill={highlight ? "#84f7d5" : "#7d9aae"}
      >
        {text.toUpperCase()}
      </text>
    </g>
  );
}

// Gear SVG with rotating animation.
function Gear({
  cx,
  cy,
  r,
  teeth,
  duration,
  fill,
  stroke,
  reverse = false
}: {
  cx: number;
  cy: number;
  r: number;
  teeth: number;
  duration: number;
  fill: string;
  stroke: string;
  reverse?: boolean;
}) {
  const innerR = r * 0.42;
  const path = useMemo(() => buildGearPath(r, teeth), [r, teeth]);
  const anim: CSSProperties = {
    transformOrigin: `${cx}px ${cy}px`,
    animation: `wta-spin${reverse ? "-rev" : ""} ${duration}s linear infinite`
  };
  return (
    <g style={anim}>
      <path d={path} transform={`translate(${cx}, ${cy})`} fill={fill} stroke={stroke} strokeWidth={1} />
      <circle cx={cx} cy={cy} r={innerR} fill="#070b14" stroke={stroke} />
      <circle cx={cx} cy={cy} r={innerR * 0.4} fill={stroke} />
    </g>
  );
}

function buildGearPath(r: number, teeth: number): string {
  const toothDepth = r * 0.18;
  const inner = r - toothDepth;
  const halfArc = Math.PI / teeth;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const base = (i / teeth) * Math.PI * 2;
    const aOut1 = base - halfArc * 0.5;
    const aOut2 = base + halfArc * 0.5;
    const aIn1 = base + halfArc;
    pts.push(
      pt(r, aOut1),
      pt(r, aOut2),
      pt(inner, aOut2 + halfArc * 0.15),
      pt(inner, aIn1 - halfArc * 0.15)
    );
  }
  return "M " + pts.join(" L ") + " Z";
}

function pt(rad: number, angle: number): string {
  return `${(Math.cos(angle) * rad).toFixed(2)} ${(Math.sin(angle) * rad).toFixed(2)}`;
}
