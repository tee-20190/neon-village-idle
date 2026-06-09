import { useMemo } from "react";
import type { CSSProperties } from "react";
import type { GameState, RigId } from "../sim/types";
import { manualWorkPreview } from "../sim/engine";
import { fmt, fmtDuration, fmtRate } from "../format";
import {
  deriveStageVisualModel,
  type StageVisualPhase,
  type StageVisualModel
} from "../stageVisualModel";
import { ROUTE_FAMILY_ORDER, deriveRouteReturnAutopsyRows, routeFamilyToken } from "../display";

interface Props {
  state: GameState;
  onManualWork?: () => void;
  showRouteReturnEvent?: boolean;
  objectiveTargetId?: string;
  highlightTargetId?: string | null;
  presentationMode?: boolean;
  machineMemoryVisible?: boolean;
  machineMemoryProofs?: string[];
  onDismissMachineMemory?: () => void;
  onExitPresentation?: () => void;
}

const ROUTE_X = 344;
const ROUTE_TOP = 104;
const ROUTE_BASE = 558;
const ROUTE_TRAVEL = ROUTE_BASE - ROUTE_TOP;
const GEARWELL_ROUTE_RETURN_BACKPLATE_URL = new URL(
  "../../../visuals/generated/runtime/gearwell_route_return_backplate_1280.webp",
  import.meta.url
).href;

export function Stage({
  state,
  onManualWork,
  showRouteReturnEvent = true,
  objectiveTargetId,
  highlightTargetId,
  presentationMode = false,
  machineMemoryVisible = false,
  machineMemoryProofs = [],
  onDismissMachineMemory,
  onExitPresentation
}: Props) {
  const model = useMemo(() => deriveStageVisualModel(state), [state]);
  const effectiveCaptureMode = state.settings.captureMode || presentationMode;
  const showReturnEvent =
    model.phase === "routeReturned" && showRouteReturnEvent;
  const visualPhase = showReturnEvent
    ? model.phase
    : getNonBlockingVisualPhase(model);
  const machineSpeed = clamp(
    0.5 + model.workIntensity * 58 + model.refineryIntensity * 28,
    0.5,
    80
  );
  const presentationQuiet =
    state.settings.reducedMotion || state.settings.quietMode || effectiveCaptureMode;
  const visualMachineSpeed = presentationQuiet ? Math.min(machineSpeed, 8) : machineSpeed;
  const gearTempo =
    model.workIntensity <= 0.1 && model.refineryIntensity <= 0 ? 0.5 : visualMachineSpeed;
  const gearDuration = mapRange(gearTempo, 0.5, 80, 116.5, 20);
  const fixerDots = useMemo(() => buildFixerDots(state), [state.fixers, state.t]);
  const manualPreview = manualWorkPreview(state);
  const activeRouteText = model.activeRouteLabel
    ? `${model.activeRouteLabel} - ${fmtDuration(state.activeRoute?.msRemaining ?? 0)}`
    : null;
  const overlayTitle =
    activeRouteText ??
    (showReturnEvent && model.lastReturnLabel
      ? `${model.lastReturnLabel} returned`
      : visualPhase === "ascendReady"
        ? "Major Expedition charged"
        : visualPhase === "cycleMemory"
          ? `Turn ${toRoman(Math.max(1, model.turnsAbove))} remembered`
          : "The Works - Tier 1");

  return (
    <div
      className={`wta-stage ${state.settings.reducedMotion ? "reduced-motion" : ""} ${state.settings.quietMode ? "is-quiet" : ""} ${effectiveCaptureMode ? "is-capture" : ""} ${presentationMode ? "is-presentation" : ""}`}
      aria-label="The Works diorama"
      data-state={model.activeRouteLabel ? "route-active" : visualPhase}
      data-phase={visualPhase}
      data-route-progress={model.routeProgress.toFixed(2)}
      data-museum-milestones={model.museumMilestones}
      data-gearwell-checklist-complete={model.gearwellChecklistComplete ? "true" : "false"}
      data-gearwell-marks={model.gearwellMarks.length}
      data-quiet-mode={state.settings.quietMode ? "true" : undefined}
      data-capture-mode={effectiveCaptureMode ? "true" : undefined}
      data-presentation-mode={presentationMode ? "true" : undefined}
    >
      <svg viewBox="0 0 480 640" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="skyFade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#050711" />
            <stop offset="42%" stopColor="#0b1120" />
            <stop offset="100%" stopColor="#182032" />
          </linearGradient>
          <linearGradient id="worksFloor" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#202a3a" />
            <stop offset="100%" stopColor="#0a0f17" />
          </linearGradient>
          <linearGradient id="lightPillar" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="#65f0d2" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#79d9ff" stopOpacity="0.64" />
            <stop offset="100%" stopColor="#d9f6ff" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="chargeCol" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="#c77c38" stopOpacity="0.36" />
            <stop offset="62%" stopColor="#f8d97a" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#fff2c0" stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id="heightCol" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor="#5d4aaa" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#d7ccff" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="tierRailPressure" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#79d9ff" stopOpacity="0.12" />
            <stop offset="58%" stopColor="#84f7d5" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#84f7d5" stopOpacity="0.92" />
          </linearGradient>
          <radialGradient id="refineryGlow" cx="50%" cy="50%" r="50%">
            <stop
              offset="0%"
              stopColor="#ffca7a"
              stopOpacity={0.12 + model.refineryIntensity * 0.5}
            />
            <stop offset="100%" stopColor="#ffca7a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ascentHalo" cx="50%" cy="78%" r="58%">
            <stop offset="0%" stopColor="#f8d97a" stopOpacity="0.26" />
            <stop offset="38%" stopColor="#84f7d5" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <filter id="softblur"><feGaussianBlur stdDeviation="1.6" /></filter>
          <filter id="hardglow">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="vignette" cx="50%" cy="55%" r="75%">
            <stop offset="60%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.58)" />
          </radialGradient>
          <clipPath id="routeReturnBackplateClip">
            <rect x="34" y="80" width="368" height="236" rx="10" />
          </clipPath>
        </defs>

        <rect x="0" y="0" width="480" height="640" fill="url(#skyFade)" />
        <UpperMystery state={state} />
        {showReturnEvent && <RouteReturnBackplate />}
        <TierLabels />

        {visualPhase === "ascendReady" && (
          <rect
            className="wta-stage-ascent-halo"
            x="0"
            y="0"
            width="480"
            height="640"
            fill="url(#ascentHalo)"
          />
        )}

        <RouteSpine
          model={model}
          phase={visualPhase}
          showReturnEvent={showReturnEvent}
        />
        <GearwellStateChecklistMarks model={model} />
        <GearwellAnomalyCue model={model} />

        <g opacity="0.72" transform="translate(0, 366)">
          <Gear cx={74} cy={10} r={38} teeth={12} duration={gearDuration * 1.8} fill="#0a0f1a" stroke="#1c2a3e" />
          <Gear cx={205} cy={38} r={56} teeth={14} duration={gearDuration * 2.2} fill="#0c1220" stroke="#26364f" />
          <Gear cx={382} cy={0} r={48} teeth={12} duration={gearDuration * 1.6} fill="#0a0f1a" stroke="#1f3147" reverse />
        </g>

        <g opacity="0.96" transform="translate(0, 468)">
          <Gear cx={130} cy={4} r={70} teeth={16} duration={gearDuration} fill="#11182a" stroke="#40516d" />
          <Gear cx={304} cy={-30} r={90} teeth={18} duration={gearDuration * 1.5} fill="#141a2b" stroke="#52627f" reverse />
          <Gear cx={432} cy={18} r={56} teeth={14} duration={gearDuration * 0.85} fill="#0f1525" stroke="#32425d" />
        </g>

        <WorksFloor model={model} state={state} fixerDots={fixerDots} />

        {showReturnEvent && (
          <>
            <RouteReturnHandoff model={model} />
            <RouteReturnStamp model={model} state={state} />
          </>
        )}

        {(visualPhase === "cycleMemory" || model.turnsAbove > 0 || model.cogSeals > 0) && (
          <CycleMemoryMarks model={model} />
        )}

        <rect x="0" y="0" width="480" height="640" fill="url(#vignette)" pointerEvents="none" />
      </svg>

      <div className="wta-stage-overlay">
        <span>{overlayTitle}</span>
        <span>{stageRateSummary(state)}</span>
      </div>
      {machineMemoryVisible && machineMemoryProofs.length > 0 ? (
        <div className="wta-machine-memory-strip" data-region="machine-remembers">
          <div>
            <strong>Machine Remembers</strong>
            <span>{machineMemoryProofs.slice(0, 3).join(" / ")}</span>
          </div>
          <button type="button" onClick={onDismissMachineMemory}>
            Dismiss
          </button>
        </div>
      ) : null}
      {presentationMode ? (
        <div className="wta-presentation-wordmark" data-region="presentation-wordmark">
          <div>
            <span>What Turns Above</span>
            <strong>ROUTE · PROOF · MEMORY</strong>
          </div>
          <div className="wta-presentation-hud">
            <span>Gearwell Window</span>
            <span>{model.routeMemoryMarks} memory marks</span>
            <span>{fmt(state.r.charge, 0)} Charge</span>
          </div>
          <button type="button" onClick={onExitPresentation}>
            Exit Presentation
          </button>
        </div>
      ) : null}
      {onManualWork ? (
        <button
          type="button"
          className={`wta-clicker-hotspot ${model.crankIntensity > 0 ? "is-awake" : ""} ${objectiveTargetId === "manual-crank" ? "is-objective-target" : ""} ${highlightTargetId === "manual-crank" ? "is-objective-flash" : ""}`}
          data-objective-target="manual-crank"
          aria-label="Crank The Works"
          onClick={onManualWork}
        >
          <i aria-hidden="true" />
          <span>CRANK</span>
          <small>+{fmt(manualPreview.scrap, 1)} Scrap</small>
        </button>
      ) : null}
    </div>
  );
}

function RouteReturnBackplate() {
  return (
    <g
      className="wta-route-return-backplate"
      data-region="route-return-backplate"
      aria-hidden="true"
      clipPath="url(#routeReturnBackplateClip)"
    >
      <image
        href={GEARWELL_ROUTE_RETURN_BACKPLATE_URL}
        x="34"
        y="80"
        width="368"
        height="236"
        preserveAspectRatio="xMidYMid slice"
      />
      <rect x="34" y="80" width="368" height="236" fill="rgba(4, 8, 14, 0.38)" />
      <path
        d="M 54 300 C 138 276 235 286 384 102"
        fill="none"
        stroke="#84f7d5"
        strokeWidth="1"
        opacity="0.24"
      />
    </g>
  );
}

function UpperMystery({ state }: { state: GameState }) {
  return (
    <>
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
      <g opacity="0.88">
        <path d="M 0 220 L 40 200 L 60 220 L 90 180 L 120 220 L 150 195 L 175 220 L 210 175 L 250 220 L 280 200 L 310 220 L 340 185 L 370 220 L 410 200 L 440 220 L 480 200 L 480 320 L 0 320 Z" fill="#0d121c" />
      </g>
      <g opacity="0.34">
        {Array.from({ length: 14 }).map((_, i) => {
          const x = i * 35 + (state.t / 60) % 35;
          return (
            <line
              key={i}
              x1={x}
              x2={x - 6}
              y1={310}
              y2={345}
              stroke="#79d9ff"
              strokeWidth={0.6}
              opacity={0.5}
            />
          );
        })}
      </g>
    </>
  );
}

function TierLabels() {
  const tiers = [
    { y: 70, text: "The Veil", tier: 6, opacity: 0.22, locked: true },
    { y: 170, text: "The Crown", tier: 5, opacity: 0.25, locked: true },
    { y: 250, text: "Rainline / Horizon", tier: 4, opacity: 0.44, locked: true },
    { y: 350, text: "The Risers", tier: 3, opacity: 0.58, locked: true },
    { y: 440, text: "The Gears", tier: 2, opacity: 0.72, locked: true },
    { y: 540, text: "The Works", tier: 1, opacity: 1, highlight: true, current: true }
  ];

  return (
    <g className="wta-tier-rail" data-region="tier-rail-pressure">
      <line x1="10" y1="58" x2="10" y2="556" stroke="url(#tierRailPressure)" strokeWidth="2.4" />
      {tiers.map((tier) => (
        <TierLabel key={tier.tier} {...tier} />
      ))}
    </g>
  );
}

function RouteSpine({
  model,
  phase,
  showReturnEvent
}: {
  model: StageVisualModel;
  phase: StageVisualPhase;
  showReturnEvent: boolean;
}) {
  const markerY = ROUTE_BASE - model.routeProgress * ROUTE_TRAVEL;
  const lit =
    phase === "routeActive" ||
    phase === "routeReturned" ||
    phase === "ascendReady" ||
    phase === "ascending";

  return (
    <g data-region="route-spine">
      <path
        d={`M ${ROUTE_X} ${ROUTE_BASE} C ${ROUTE_X - 20} 474 ${ROUTE_X + 18} 388 ${ROUTE_X} 312 S ${ROUTE_X - 10} 176 ${ROUTE_X} ${ROUTE_TOP}`}
        fill="none"
        stroke="#263447"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        className={lit ? "wta-route-spine-lit" : ""}
        d={`M ${ROUTE_X} ${ROUTE_BASE} C ${ROUTE_X - 20} 474 ${ROUTE_X + 18} 388 ${ROUTE_X} 312 S ${ROUTE_X - 10} 176 ${ROUTE_X} ${ROUTE_TOP}`}
        fill="none"
        stroke={phase === "ascendReady" ? "#fff2c0" : "#f8d97a"}
        strokeWidth={lit ? 3.5 : 1.5}
        strokeLinecap="round"
        strokeDasharray={lit ? "none" : "7 12"}
        opacity={lit ? 0.9 : model.routeReady ? 0.46 : 0.24}
      />
      {model.routeStations.map((station) => (
        <RouteStationNode key={station.id} station={station} />
      ))}
      <RouteMemoryMarks model={model} showReturnEvent={showReturnEvent} />
      {model.routeReady && !model.activeRouteLabel && (
        <g className="wta-route-ready-marker">
          <circle cx={ROUTE_X} cy={ROUTE_BASE} r="9" fill="#f8d97a" opacity="0.28" />
          <path d={`M ${ROUTE_X - 12} ${ROUTE_BASE + 12} L ${ROUTE_X} ${ROUTE_BASE - 6} L ${ROUTE_X + 12} ${ROUTE_BASE + 12}`} fill="none" stroke="#f8d97a" strokeWidth="1.5" />
        </g>
      )}
      {model.activeRouteLabel && (
        <g
          className={`wta-route-marker ${model.routeNearComplete ? "is-near-complete" : ""}`}
          transform={`translate(${ROUTE_X}, ${markerY})`}
        >
          <circle r="12" fill="#f8d97a" opacity="0.22" filter="url(#softblur)" />
          <circle r="6.5" fill="#f8d97a" stroke="#fff2c0" strokeWidth="1.2" />
          <path d="M -3 0 L 3 0 M 0 -3 L 0 3" stroke="#1a1305" strokeWidth="1.3" />
        </g>
      )}
      {showReturnEvent && (
        <g className="wta-route-return-flash" data-region="route-return-flash">
          <path
            d={`M ${ROUTE_X} ${ROUTE_TOP + 36} C ${ROUTE_X - 14} 238 ${ROUTE_X + 18} 388 ${ROUTE_X} ${ROUTE_BASE}`}
            fill="none"
            stroke="#fff2c0"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d={`M ${ROUTE_X - 18} ${ROUTE_TOP + 78} C ${ROUTE_X - 34} 250 ${ROUTE_X - 5} 412 ${ROUTE_X - 28} ${ROUTE_BASE - 4}`}
            fill="none"
            stroke="#84f7d5"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.62"
          />
          <circle cx={ROUTE_X} cy={ROUTE_BASE - 14} r="18" fill="#fff2c0" opacity="0.16" filter="url(#softblur)" />
        </g>
      )}
      <InsightGlyphs model={model} />
    </g>
  );
}

function RouteStationNode({
  station
}: {
  station: StageVisualModel["routeStations"][number];
}) {
  const token = routeFamilyToken(station.family);
  const isLocked = station.status === "locked";
  const isLit = station.status === "proven" || station.status === "active" || station.status === "ready";
  return (
    <g
      className={`wta-route-station is-${station.status}`}
      data-family={station.family}
      data-status={station.status}
      transform={`translate(${ROUTE_X + station.xOffset}, ${station.y})`}
    >
      <title>
        {token.label}: {station.label} - {station.returns} proven
      </title>
      <line
        x1={-station.xOffset}
        y1="0"
        x2={-station.xOffset * 0.25}
        y2="0"
        stroke={token.color}
        strokeWidth="1"
        opacity={isLit ? 0.68 : 0.24}
        strokeDasharray={isLocked ? "3 4" : undefined}
      />
      <circle
        r={station.status === "active" ? 9 : 7}
        fill={isLit ? "rgba(8, 14, 22, 0.92)" : "rgba(8, 14, 22, 0.58)"}
        stroke={token.color}
        strokeWidth={station.status === "active" ? 2.2 : 1.4}
        strokeDasharray={isLocked ? "3 3" : undefined}
        opacity={isLocked ? 0.62 : 0.96}
      />
      {station.returns > 0 ? (
        <path
          d="M -3 0 L 0 -3 L 3 0 L 0 3 Z"
          fill={token.color}
          opacity="0.9"
        />
      ) : (
        <circle r="2" fill={isLocked ? "#263447" : token.color} opacity="0.78" />
      )}
      <text
        x={station.xOffset < 0 ? -13 : 13}
        y="3"
        textAnchor={station.xOffset < 0 ? "end" : "start"}
        fill={isLit ? token.color : "#617084"}
        fontSize="8"
        letterSpacing="0.4"
      >
        {token.shortLabel}
      </text>
    </g>
  );
}

function InsightGlyphs({ model }: { model: StageVisualModel }) {
  return (
    <g data-region="insight-marks">
      {Array.from({ length: 8 }).map((_, i) => {
        const y = ROUTE_BASE - 38 - i * 45;
        const filled = i < model.insightMarks;
        return (
          <path
            key={i}
            d={`M ${ROUTE_X - 35} ${y} l 5 -5 l 5 5 l -5 5 Z`}
            fill={filled ? "#d7ccff" : "#121a28"}
            stroke={filled ? "#b9a8ff" : "#344155"}
            strokeWidth="1"
            opacity={filled ? 0.95 : 0.62}
          />
        );
      })}
    </g>
  );
}

function RouteMemoryMarks({
  model,
  showReturnEvent
}: {
  model: StageVisualModel;
  showReturnEvent: boolean;
}) {
  const marks = Math.min(model.routeMemoryMarks, 8);
  if (marks <= 0) return null;
  return (
    <g data-region="route-memory-marks">
      {Array.from({ length: marks }).map((_, i) => {
        const y = ROUTE_BASE - 34 - i * 42;
        const isNew = showReturnEvent && model.returnMemoryMarkIndex === i;
        return (
          <g
            key={i}
            className={`wta-route-memory-mark ${isNew ? "is-new" : ""}`}
            transform={`translate(${ROUTE_X + 23}, ${y})`}
          >
            <rect x="-7" y="-10" width="14" height="20" rx="2" fill="#111827" stroke={isNew ? "#fff2c0" : "#b9a8ff"} strokeWidth={isNew ? 1.4 : 0.9} />
            <path d="M -3 -5 H 3 M -3 0 H 3 M -3 5 H 3" stroke={isNew ? "#fff2c0" : "#b9a8ff"} strokeWidth="0.9" opacity="0.86" />
            <circle cx="0" cy="0" r={isNew ? 9 : 6} fill="none" stroke={isNew ? "#ffca7a" : "#b9a8ff"} strokeWidth="0.8" opacity={isNew ? 0.58 : 0.22} />
          </g>
        );
      })}
    </g>
  );
}

function GearwellStateChecklistMarks({ model }: { model: StageVisualModel }) {
  const routeMarks = model.gearwellMarks.filter((mark) => mark.kind === "route");
  const projectMarks = model.gearwellMarks.filter((mark) => mark.kind === "project");
  const resetMarks = model.gearwellMarks.filter((mark) => mark.kind === "reset");

  return (
    <g
      data-region="gearwell-state-checklist"
      data-route-marks={routeMarks.length}
      data-project-marks={projectMarks.length}
      data-reset-marks={resetMarks.length}
      aria-hidden="true"
      pointerEvents="none"
    >
      <g transform="translate(38, 170)">
        {routeMarks.map((mark, index) => (
          <g
            key={mark.id}
            data-mark-id={mark.id}
            data-hook={mark.hook}
            data-status={mark.status}
            transform={`translate(0, ${index * 18})`}
          >
            <title>{`${mark.label}: ${mark.source}`}</title>
            <circle
              cx="0"
              cy="0"
              r={mark.status === "active" ? 5.5 : 4}
              fill={stageMarkFill(mark.status)}
              stroke={stageMarkStroke(mark.status)}
              strokeWidth="1"
              opacity={stageMarkOpacity(mark.status)}
            />
            <path d="M 7 0 H 24" stroke={stageMarkStroke(mark.status)} strokeWidth="1" opacity={stageMarkOpacity(mark.status) * 0.74} />
          </g>
        ))}
      </g>
      <g transform="translate(42, 514)">
        {projectMarks.map((mark, index) => (
          <rect
            key={mark.id}
            data-mark-id={mark.id}
            data-hook={mark.hook}
            data-status={mark.status}
            x={index * 13}
            y="0"
            width="8"
            height="8"
            rx="2"
            fill={stageMarkFill(mark.status)}
            stroke={stageMarkStroke(mark.status)}
            opacity={stageMarkOpacity(mark.status)}
          >
            <title>{`${mark.label}: ${mark.source}`}</title>
          </rect>
        ))}
      </g>
      {resetMarks.map((mark, index) => (
        <g
          key={mark.id}
          data-mark-id={mark.id}
          data-hook={mark.hook}
          data-status={mark.status}
          transform={`translate(418, ${132 + index * 24})`}
        >
          <title>{`${mark.label}: ${mark.source}`}</title>
          <path
            d="M 0 -9 L 8 0 L 0 9 L -8 0 Z"
            fill={stageMarkFill(mark.status)}
            stroke={stageMarkStroke(mark.status)}
            strokeWidth="1.2"
            opacity={stageMarkOpacity(mark.status)}
          />
        </g>
      ))}
    </g>
  );
}

function stageMarkFill(status: string): string {
  if (status === "active") return "#fff2c0";
  if (status === "lit") return "#84f7d5";
  if (status === "ready") return "#f8d97a";
  return "#121a28";
}

function stageMarkStroke(status: string): string {
  if (status === "active") return "#fff2c0";
  if (status === "lit") return "#84f7d5";
  if (status === "ready") return "#ffca7a";
  return "#334155";
}

function stageMarkOpacity(status: string): number {
  if (status === "dark") return 0.48;
  if (status === "ready") return 0.78;
  return 0.94;
}

function GearwellAnomalyCue({ model }: { model: StageVisualModel }) {
  if (!model.anomalyActive) return null;
  return (
    <g
      className="wta-stage-anomaly"
      data-region="gearwell-anomaly"
      aria-hidden="true"
      pointerEvents="none"
      transform={`translate(${ROUTE_X - 54}, ${ROUTE_BASE - 188})`}
    >
      <title>{`Anomaly filed from ${model.anomalyRouteLabel ?? "route proof"}`}</title>
      <path
        d="M -22 18 C -8 -16 20 -18 32 7 S 14 38 -12 34"
        fill="none"
        stroke="#84f7d5"
        strokeWidth="1.4"
        strokeDasharray="4 5"
        opacity="0.72"
      />
      <circle cx="4" cy="12" r="22" fill="#84f7d5" opacity="0.08" filter="url(#softblur)" />
      <path d="M -8 2 L 6 13 L 20 -4" fill="none" stroke="#fff2c0" strokeWidth="1.6" />
      <path d="M -16 26 H 24" stroke="#79d9ff" strokeWidth="1" opacity="0.54" />
    </g>
  );
}

function WorksFloor({
  model,
  state,
  fixerDots
}: {
  model: StageVisualModel;
  state: GameState;
  fixerDots: FixerDot[];
}) {
  const provenFamilies = ROUTE_FAMILY_ORDER.filter((family) =>
    model.routeStations.some((station) => station.family === family && station.returns > 0)
  );
  return (
    <g data-region="works-floor">
      <rect x="0" y="540" width="480" height="100" fill="url(#worksFloor)" />
      <rect
        className={model.crankIntensity > 0 ? "wta-floor-pulse" : ""}
        x="0"
        y="540"
        width="480"
        height="100"
        fill="#84f7d5"
        opacity={model.crankIntensity * 0.08}
      />
      <rect x="20" y="582" width="440" height="14" fill="#171f2c" stroke="#38475c" strokeWidth="0.8" />
      <g opacity={0.48 + model.workIntensity * 0.48}>
        {Array.from({ length: 22 }).map((_, i) => {
          const offset = ((state.t / Math.max(12, 42 - model.workIntensity * 26)) + i * 22) % 440;
          return (
            <rect
              key={i}
              x={20 + offset}
              y={586}
              width={4}
              height={6}
              fill={i % 5 === 0 ? "#f8d97a" : "#3b4a64"}
            />
          );
        })}
      </g>
      {model.crankIntensity > 0 && (
        <g className="wta-crank-wake">
          <path d="M 122 586 C 170 560 260 560 322 586" fill="none" stroke="#84f7d5" strokeWidth="2" opacity="0.5" />
          <path d="M 116 596 C 184 616 270 616 332 596" fill="none" stroke="#f8d97a" strokeWidth="1.5" opacity="0.35" />
        </g>
      )}

      <Reservoir
        x={34}
        y={440}
        width={18}
        height={146}
        fill={model.lightFill}
        gradientId="lightPillar"
        label="LIGHT"
        glowColor="#79d9ff"
      />
      <Reservoir
        x={70}
        y={446}
        width={16}
        height={132}
        fill={model.heightFill}
        gradientId="heightCol"
        label="HEIGHT"
        glowColor="#b9a8ff"
      />
      <ChargeBattery model={model} state={state} />
      <Refinery model={model} state={state} />
      <RigSockets model={model} />
      <ProjectPlates model={model} />
      {provenFamilies.length > 0 ? (
        <g data-region="family-residue-glyphs">
          {provenFamilies.map((family, index) => {
            const token = routeFamilyToken(family);
            const x = 148 + index * 46;
            return (
              <g key={family} transform={`translate(${x}, 614)`}>
                <path
                  d="M -10 0 L 0 -7 L 10 0 L 0 7 Z"
                  fill="rgba(8, 12, 20, 0.92)"
                  stroke={token.color}
                  strokeWidth="1"
                  opacity="0.86"
                />
                <path d="M -5 0 L 5 0" stroke={token.color} strokeWidth="1" opacity="0.72" />
              </g>
            );
          })}
        </g>
      ) : null}

      <g data-region="fixer-dots">
        {fixerDots.map((d, index) => (
          <g
            key={d.id}
            className={d.progress >= 0 ? "wta-fixer is-working" : "wta-fixer"}
            transform={`translate(${d.x}, 574)`}
            style={{ animationDelay: `${index * 140}ms` } as CSSProperties}
          >
            <path d="M -8 12 L 8 12 L 5 2 L -5 2 Z" fill="#151d2b" stroke={d.color} strokeWidth="0.8" />
            <circle cx="0" cy="-2" r="4" fill={d.color} stroke="#070b14" strokeWidth="0.7" />
            <path d="M -9 4 L -18 9 M 9 4 L 17 8" stroke="#4f6078" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M -5 15 L -8 22 M 5 15 L 8 22" stroke="#4f6078" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 4 -4 L 17 -12" stroke={d.color} strokeWidth="1.2" opacity={d.progress >= 0 ? 0.86 : 0.28} />
            {d.progress >= 0 && (
              <>
                <rect x="-12" y="-14" width="24" height="3" fill="#202c40" rx="1.5" />
                <rect x="-12" y="-14" width={24 * d.progress} height="3" fill="#84f7d5" rx="1.5" />
              </>
            )}
          </g>
        ))}
      </g>

      <line x1="0" y1="636" x2="480" y2="636" stroke="#1a2433" />
    </g>
  );
}

function RouteReturnHandoff({ model }: { model: StageVisualModel }) {
  const handoffItems = model.returnHandoffItems.slice(0, 5);
  return (
    <g className="wta-return-handoff" data-region="route-return-handoff">
      <path
        className="wta-return-handoff-rail"
        d={`M ${ROUTE_X - 4} 430 C 330 404 318 352 302 336 S 274 318 254 308`}
        fill="none"
        stroke="#4c5f76"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        className="wta-return-handoff-light"
        d={`M ${ROUTE_X - 4} 430 C 330 404 318 352 302 336 S 274 318 254 308`}
        fill="none"
        stroke="#ffca7a"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <g className="wta-return-bundle" transform="translate(320, 330)">
        <path d="M -18 8 L 12 8 L 18 -8 L -10 -13 Z" fill="#1a2433" stroke="#ffca7a" strokeWidth="1.1" />
        <path d="M -10 -13 L 12 -7 L 18 -8 M 12 -7 L 12 8" fill="none" stroke="#6f7f96" strokeWidth="0.8" />
        <circle cx="-4" cy="-2" r="3" fill="#84f7d5" opacity="0.88" />
        <circle cx="7" cy="0" r="2.4" fill="#f8d97a" opacity="0.82" />
      </g>
      <g transform="translate(312, 306)">
        {handoffItems.map((item, index) => (
          <ReturnHandoffToken key={item.id} item={item} index={index} />
        ))}
      </g>
    </g>
  );
}

function ReturnHandoffToken({
  item,
  index
}: {
  item: StageVisualModel["returnHandoffItems"][number];
  index: number;
}) {
  const x = index * 18;
  const color = handoffColor(item.kind);
  return (
    <g
      className={`wta-handoff-token is-${item.kind}`}
      transform={`translate(${x}, ${index % 2 === 0 ? 0 : 10})`}
    >
      <title>{`${item.label}${item.amountLabel ? ` ${item.amountLabel}` : ""}`}</title>
      <circle cx="0" cy="0" r="8" fill="#111827" stroke={color} strokeWidth="1.2" />
      {item.kind === "equipment" || item.kind === "rig" ? (
        <path d="M -4 -3 H 4 V 3 H -4 Z M 0 -6 V 6" fill="none" stroke={color} strokeWidth="1" />
      ) : item.kind === "height" ? (
        <path d="M 0 -5 L 4 4 H -4 Z" fill={color} opacity="0.88" />
      ) : item.kind === "insight" ? (
        <path d="M 0 -5 L 5 0 L 0 5 L -5 0 Z" fill={color} opacity="0.88" />
      ) : (
        <circle cx="0" cy="0" r="3.6" fill={color} opacity="0.88" />
      )}
    </g>
  );
}

function handoffColor(kind: StageVisualModel["returnHandoffItems"][number]["kind"]): string {
  switch (kind) {
    case "height":
      return "#b9a8ff";
    case "insight":
      return "#d7ccff";
    case "light":
      return "#79d9ff";
    case "charge":
      return "#fff2c0";
    case "cogs":
      return "#ffca7a";
    case "equipment":
      return "#84f7d5";
    case "rig":
      return "#f8d97a";
    case "power":
      return "#ffca7a";
    case "scrap":
    default:
      return "#a8ffb0";
  }
}

function Reservoir({
  x,
  y,
  width,
  height,
  fill,
  gradientId,
  label,
  glowColor
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: number;
  gradientId: string;
  label: string;
  glowColor: string;
}) {
  const fillHeight = height * fill;
  return (
    <g data-region={`${label.toLowerCase()}-reservoir`}>
      <rect x={x - 3} y={y - 8} width={width + 6} height={height + 16} rx="5" fill="#0d1421" stroke="#2f415a" />
      <rect
        x={x}
        y={y + height - fillHeight}
        width={width}
        height={fillHeight}
        fill={`url(#${gradientId})`}
        filter="url(#softblur)"
      />
      <rect x={x} y={y} width={width} height={height} rx="3" fill="none" stroke="#42546d" opacity="0.78" />
      <text x={x + width + 6} y={y + height - 6} fontFamily="Inter, sans-serif" fontSize="8" fill={glowColor} opacity="0.82">
        {label}
      </text>
      {Array.from({ length: 4 }).map((_, i) => (
        <line
          key={i}
          x1={x}
          x2={x + width}
          y1={y + 28 + i * 26}
          y2={y + 28 + i * 26}
          stroke="#263447"
          strokeWidth="0.8"
        />
      ))}
    </g>
  );
}

function ChargeBattery({ model, state }: { model: StageVisualModel; state: GameState }) {
  const fillHeight = 122 * model.chargeFill;
  const charged = model.phase === "ascendReady";
  return (
    <g data-region="charge-battery">
      <rect x="215" y="442" width="52" height="150" rx="5" fill="#0a1018" stroke={charged ? "#fff2c0" : "#354862"} strokeWidth={charged ? 1.6 : 1} />
      <rect
        x="221"
        y={562 - fillHeight}
        width="40"
        height={fillHeight}
        fill="url(#chargeCol)"
        opacity="0.92"
        filter={charged ? "url(#hardglow)" : "url(#softblur)"}
      />
      <text x="224" y="580" fontFamily="Inter, sans-serif" fontSize="8" fill="#f8d97a" opacity="0.86">CHARGE</text>
      {Array.from({ length: 4 }).map((_, i) => (
        <ellipse
          key={i}
          className={state.charging && state.rates.charge > 0 ? "wta-charge-ring" : ""}
          cx="241"
          cy={458 + i * 28}
          rx={22 - i * 1.2}
          ry="5"
          fill="none"
          stroke={model.rigSockets.press === "coilBasket" ? "#fff2c0" : "#f8d97a"}
          strokeWidth={model.rigSockets.press === "coilBasket" ? 1.4 : 0.8}
          opacity={0.28 + model.chargeFill * 0.55}
        />
      ))}
      {(state.charging && state.rates.charge > 0) || charged ? (
        <g className="wta-charge-particles">
          {Array.from({ length: 5 }).map((_, i) => {
            const y = 560 - (((state.t / 12) + i * 21) % 120);
            return (
              <circle
                key={i}
                cx={241 + (i % 2 === 0 ? -10 : 10)}
                cy={y}
                r="1.5"
                fill="#fff2c0"
                opacity={charged ? 0.92 : 1 - (560 - y) / 130}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
}

function Refinery({ model, state }: { model: StageVisualModel; state: GameState }) {
  const on = model.refineryIntensity > 0.05;
  return (
    <g data-region="refinery" transform="translate(384, 526)">
      <circle cx="40" cy="0" r="48" fill="url(#refineryGlow)" />
      <rect x="0" y="16" width="78" height="70" rx="4" fill="#1a1f2c" stroke="#4c5f76" />
      <path d="M 4 20 H 74 L 66 10 H 12 Z" fill="#242f40" stroke="#4c5f76" strokeWidth="0.8" />
      {[6, 30, 54].map((x, i) => (
        <rect
          key={x}
          x={x}
          y={28 + i * 7}
          width="18"
          height={44 - i * 7}
          fill={on ? (i === 1 ? "#ffca7a" : "#ff9b62") : "#192231"}
          opacity={on ? 0.78 + model.refineryIntensity * 0.18 : 0.42}
          filter="url(#softblur)"
        />
      ))}
      <path d="M -46 54 H 0 M 78 54 H 96" stroke={on ? "#ffca7a" : "#334155"} strokeWidth="3" strokeLinecap="round" />
      {on && (
        <g className="wta-refinery-motes" opacity="0.82">
          {Array.from({ length: 6 }).map((_, i) => {
            const y = (((state.t / 24) + i * 13) % 72);
            return (
              <circle
                key={i}
                cx={40 + Math.sin((state.t + i * 100) / 200) * 15}
                cy={12 - y}
                r={1.3 + (i % 3) * 0.55}
                fill="#ffca7a"
                opacity={0.72}
              />
            );
          })}
        </g>
      )}
    </g>
  );
}

function RigSockets({ model }: { model: StageVisualModel }) {
  return (
    <g data-region="rig-sockets">
      <LampRig id={model.rigSockets.lamp} />
      <PressRig id={model.rigSockets.press} />
      <CompassRig id={model.rigSockets.compass} />
    </g>
  );
}

function LampRig({ id }: { id: RigId | null }) {
  const bright = id === "arcLamp";
  return (
    <g data-rig-slot="lamp" data-rig-id={id ?? "empty"} transform="translate(116, 548)">
      <rect x="-24" y="26" width="48" height="16" rx="3" fill="#111827" stroke="#3b4a64" />
      <path d="M -14 24 L -8 0 H 8 L 14 24 Z" fill="#101825" stroke="#56677f" />
      <circle cx="0" cy="15" r={bright ? 14 : 9} fill="#79d9ff" opacity={id ? (bright ? 0.35 : 0.22) : 0.05} filter="url(#softblur)" />
      <path d="M -8 4 H 8 M -10 10 H 10 M -8 16 H 8" stroke={id ? "#84f7d5" : "#334155"} strokeWidth="1" />
      {id && (
        <path
          d={bright ? "M -30 40 C -8 28 8 28 30 40" : "M -18 36 C -6 30 6 30 18 36"}
          fill="none"
          stroke={bright ? "#d9f6ff" : "#84f7d5"}
          strokeWidth={bright ? 2 : 1.2}
          opacity={bright ? 0.72 : 0.46}
        />
      )}
    </g>
  );
}

function PressRig({ id }: { id: RigId | null }) {
  const coil = id === "coilBasket";
  return (
    <g data-rig-slot="press" data-rig-id={id ?? "empty"} transform="translate(250, 552)">
      <rect x="-36" y="24" width="72" height="14" rx="3" fill="#111827" stroke="#3b4a64" />
      <path d="M -24 24 V 0 H 24 V 24" fill="none" stroke={id ? "#ffca7a" : "#334155"} strokeWidth="2" />
      <rect x="-14" y="8" width="28" height="12" fill={id ? "#263447" : "#151d2b"} stroke={id ? "#ffca7a" : "#334155"} />
      {coil ? (
        <g>
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx="0" cy={8 + i * 5} rx="18" ry="4" fill="none" stroke="#fff2c0" strokeWidth="1.2" opacity="0.78" />
          ))}
        </g>
      ) : (
        <path d="M -24 2 L 0 14 L 24 2" fill="none" stroke={id ? "#ffca7a" : "#334155"} strokeWidth="1.5" />
      )}
    </g>
  );
}

function CompassRig({ id }: { id: RigId | null }) {
  const stair = id === "stairCompass" || id === "veilGyroscope";
  return (
    <g data-rig-slot="compass" data-rig-id={id ?? "empty"} transform="translate(338, 574)">
      <circle cx="0" cy="0" r="22" fill="#101825" stroke={id ? "#b9a8ff" : "#334155"} strokeWidth="1.6" />
      <circle cx="0" cy="0" r="14" fill="none" stroke={id ? "#f8d97a" : "#293548"} strokeWidth="1" opacity="0.9" />
      <path d={stair ? "M 0 -17 L 7 6 L 0 2 L -7 6 Z" : "M 0 -14 L 5 5 L 0 2 L -5 5 Z"} fill={id ? "#f8d97a" : "#334155"} />
      {Array.from({ length: stair ? 8 : 4 }).map((_, i) => {
        const angle = (i / (stair ? 8 : 4)) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={Math.cos(angle) * 18}
            y1={Math.sin(angle) * 18}
            x2={Math.cos(angle) * 23}
            y2={Math.sin(angle) * 23}
            stroke={id ? "#d7ccff" : "#334155"}
            strokeWidth="0.8"
          />
        );
      })}
    </g>
  );
}

function ProjectPlates({ model }: { model: StageVisualModel }) {
  const has = (id: string) => model.projectMarks.includes(id);
  return (
    <g data-region="project-plates">
      {has("pumphouse_clock") && (
        <g transform="translate(406, 516)" className="wta-project-plate">
          <circle cx="0" cy="0" r="15" fill="#151d2b" stroke="#f8d97a" />
          <path d="M 0 -9 V 0 L 7 5" stroke="#f8d97a" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="2" fill="#f8d97a" />
          <ProjectPlateLabel text="CLOCK" y={27} />
        </g>
      )}
      {has("coil_ledger") && (
        <g transform={`translate(${ROUTE_X - 62}, 496)`} className="wta-project-plate">
          <rect x="-16" y="-14" width="32" height="28" rx="2" fill="#151d2b" stroke="#84f7d5" />
          <path d="M -9 -6 H 8 M -9 1 H 10 M -9 8 H 3" stroke="#84f7d5" strokeWidth="1" />
          <ProjectPlateLabel text="LEDGER" y={26} />
        </g>
      )}
      {has("gearwell_window") && (
        <g transform={`translate(${ROUTE_X + 36}, 298)`} className="wta-project-plate">
          <rect x="-17" y="-20" width="34" height="40" rx="11" fill="#0a1018" stroke="#79d9ff" />
          <path d="M -9 -9 H 9 V 9 H -9 Z M 0 -9 V 9 M -9 0 H 9" stroke="#79d9ff" strokeWidth="1" opacity="0.8" />
          <ProjectPlateLabel text="WINDOW" y={32} />
        </g>
      )}
      {has("pressure_throttle") && (
        <g transform="translate(458, 568)" className="wta-project-plate">
          <circle cx="-11" cy="-18" r="13" fill="#151d2b" stroke="#ff8c8c" />
          <path d="M -11 -18 L -4 -27" stroke="#ff8c8c" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M -2 10 L -20 -22" stroke="#ff8c8c" strokeWidth="3" strokeLinecap="round" />
          <ProjectPlateLabel text="THROTTLE" x={-24} y={24} />
        </g>
      )}
      {has("route_memory") && (
        <g transform={`translate(${ROUTE_X + 38}, 534)`} className="wta-project-plate">
          <rect x="-18" y="-10" width="36" height="20" rx="2" fill="#151d2b" stroke="#b9a8ff" />
          <path d="M -12 4 C -4 -7 5 -7 12 4" fill="none" stroke="#b9a8ff" strokeWidth="1.1" />
          <ProjectPlateLabel text="MEMORY" y={23} />
        </g>
      )}
    </g>
  );
}

function ProjectPlateLabel({
  text,
  x = 0,
  y
}: {
  text: string;
  x?: number;
  y: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontFamily="Inter, sans-serif"
      fontSize="6.5"
      fill="#d7e7df"
      letterSpacing="0.9"
      opacity="0.82"
    >
      {text}
    </text>
  );
}

function RouteReturnStamp({
  model,
  state
}: {
  model: StageVisualModel;
  state: GameState;
}) {
  const rows = deriveRouteReturnAutopsyRows(state);
  const returnStatus = model.returnFirstClear
    ? "FIRST CLEAR"
    : `CLEAR ${Math.max(1, model.returnCompletedCount)}`;
  return (
    <g className="wta-return-stamp" data-region="route-return-stamp" transform="translate(202, 280)">
      <path d="M -92 -46 H 82 L 96 -32 V 48 H -92 Z" fill="rgba(13, 20, 33, 0.94)" stroke="#f8d97a" strokeWidth="1.2" />
      <path d="M 82 -46 V -32 H 96" fill="none" stroke="#ffca7a" strokeWidth="1" />
      <path d="M -78 -22 H 78 M -78 9 H 78 M -78 30 H 36" stroke="#3b4a64" strokeWidth="0.8" />
      <text x="-76" y="-28" fontFamily="Inter, sans-serif" fontSize="9" fill="#f8d97a" letterSpacing="1.2">
        ROUTE RETURN
      </text>
      <text x="14" y="-28" fontFamily="Inter, sans-serif" fontSize="8" fill="#84f7d5" letterSpacing="1">
        {returnStatus}
      </text>
      {(rows ?? []).map((row, index) => (
        <g key={row.title} transform={`translate(-76, ${-4 + index * 21})`}>
          <text fontFamily="Inter, sans-serif" fontSize="6.8" fill="#ffca7a" letterSpacing="0.8">
            {row.title}
          </text>
          <text y="10" fontFamily="Inter, sans-serif" fontSize="8" fill={index === 0 ? "#f2f7fb" : "#b7cad8"}>
            {trimText(row.lines[0] ?? "Filed in the Works Ledger", 36)}
          </text>
        </g>
      ))}
      <circle cx="66" cy="25" r="18" fill="none" stroke="#ffca7a" strokeWidth="2" opacity="0.75" />
      <circle cx="66" cy="25" r="12" fill="none" stroke="#ffca7a" strokeWidth="0.8" opacity="0.52" />
      <path d="M 56 25 H 76 M 66 15 V 35" stroke="#ffca7a" strokeWidth="1.4" opacity="0.75" />
    </g>
  );
}

function CycleMemoryMarks({ model }: { model: StageVisualModel }) {
  const sealCount = Math.max(1, model.cogSeals);
  if (sealCount <= 0) return null;
  return (
    <g className="wta-cycle-memory" data-region="cycle-memory">
      {Array.from({ length: Math.min(sealCount, 5) }).map((_, i) => (
        <g key={i} transform={`translate(${34 + i * 28}, 612)`}>
          <circle r="10" fill="#171f2c" stroke="#f8d97a" strokeWidth="1.2" />
          <path d="M -5 0 H 5 M 0 -5 V 5" stroke="#f8d97a" strokeWidth="1.2" />
          <circle r="3" fill="#0a0f17" stroke="#f8d97a" strokeWidth="0.8" />
        </g>
      ))}
      <rect x="22" y="592" width="122" height="12" rx="2" fill="rgba(7, 11, 18, 0.72)" stroke="#4d5d75" />
      <text x="30" y="601" fontFamily="Inter, sans-serif" fontSize="8.5" fill="#f8d97a" letterSpacing="1.1">
        TURN {toRoman(Math.max(1, model.turnsAbove))}
      </text>
    </g>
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
  const margin = 106;
  const span = 208;
  return state.fixers.map((f, i) => {
    const slotX = margin + (span / Math.max(1, state.fixers.length)) * (i + 0.5);
    const progress = f.jobMsRemaining > 0 ? Math.max(0, Math.min(1, f.jobProgress)) : -1;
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

function getNonBlockingVisualPhase(model: StageVisualModel): StageVisualPhase {
  if (model.phase !== "routeReturned") return model.phase;
  if (model.routeReady) return "routeReady";
  if (model.refineryIntensity > 0.12) return "refining";
  if (model.workIntensity > 0.18) return "working";
  return "fresh";
}

function stageRateSummary(state: GameState): string {
  const parts = [
    ["Scrap", state.rates.scrap],
    ["Power", state.rates.power],
    ["Light", state.rates.light],
    ["Charge", state.rates.charge]
  ]
    .filter(([, rate]) => Math.abs(rate as number) >= 0.005)
    .map(([label, rate]) => {
      const numericRate = rate as number;
      const sign = numericRate > 0 ? "+" : "-";
      return `${sign}${fmtRate(Math.abs(numericRate))} ${label}`;
    });

  return parts.length > 0 ? `Rates: ${parts.join(" / ")}` : "Rates wake after the first crank.";
}

function TierLabel({
  y,
  text,
  tier,
  opacity,
  highlight = false,
  locked = false,
  current = false
}: {
  y: number;
  text: string;
  tier: number;
  opacity: number;
  highlight?: boolean;
  locked?: boolean;
  current?: boolean;
}) {
  const labelSize = tier >= 5 ? 8.5 : tier === 4 ? 9.8 : highlight ? 13 : 11.2;

  return (
    <g className={`wta-tier-label ${current ? "is-current" : ""} ${locked ? "is-locked" : ""}`} opacity={opacity}>
      <circle
        className={current ? "wta-tier-current-anchor" : "wta-tier-lock-anchor"}
        cx="10"
        cy={y - 3}
        r={current ? 4.5 : 2.4}
        fill={current ? "#84f7d5" : "#35445a"}
        stroke={current ? "#d7fff4" : "#6f7f96"}
        strokeWidth={current ? 1.2 : 0.6}
      />
      <text
        x="20"
        y={y}
        fontFamily="Inter, sans-serif"
        fontSize={labelSize}
        letterSpacing="2.4"
        fill={highlight ? "#84f7d5" : "#b7cad8"}
      >
        {text.toUpperCase()}
      </text>
      {locked ? (
        <text
          x="20"
          y={y + 15}
          fontFamily="Inter, sans-serif"
          fontSize="7.5"
          letterSpacing="1.6"
          fill="#6f7f96"
        >
          LOCKED - TIER {tier}
        </text>
      ) : null}
      {current ? (
        <g data-region="current-tier-callout" transform={`translate(16 ${y + 12})`}>
          <path d="M 0 0 H 136 L 148 10 H 220" fill="none" stroke="#84f7d5" strokeWidth="1" opacity="0.72" />
          <rect x="0" y="4" width="186" height="22" rx="4" fill="rgba(8, 14, 22, 0.86)" stroke="#84f7d5" strokeWidth="1" />
          <text
            x="8"
            y="19"
            fontFamily="Inter, sans-serif"
            fontSize="8.5"
            letterSpacing="0.9"
            fill="#d7e7df"
          >
            YOU ARE HERE: THE WORKS - TIER 1
          </text>
        </g>
      ) : null}
    </g>
  );
}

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
    transformOrigin: `${cx}px ${cy}px`
  };
  const gearStyle = {
    ...anim,
    "--wta-gear-duration": `${duration}s`
  } as CSSProperties;
  return (
    <g className={`wta-stage-gear ${reverse ? "is-reverse" : ""}`} style={gearStyle}>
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

function trimText(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, Math.max(0, max - 1))}...` : value;
}

function toRoman(value: number): string {
  const numerals: readonly [number, string][] = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"]
  ];
  let remaining = clamp(Math.floor(value), 1, 20);
  let result = "";
  for (const [amount, symbol] of numerals) {
    while (remaining >= amount) {
      result += symbol;
      remaining -= amount;
    }
  }
  return result;
}

function mapRange(n: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const t = (n - inMin) / Math.max(0.0001, inMax - inMin);
  return outMin + (outMax - outMin) * Math.max(0, Math.min(1, t));
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}
