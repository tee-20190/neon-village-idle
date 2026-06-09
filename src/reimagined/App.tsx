import "./style.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "./useGame";
import {
  clearRouteReturn,
  canStartRoute,
  dismissTitle,
  getNextActionTarget,
  manualWork,
  setPanel,
  shouldSurfaceRouteReturnNotice,
  startRoute,
  toggleCaptureMode
} from "./sim/engine";
import { Stage } from "./components/Stage";
import { ResourceBar } from "./components/ResourceBar";
import { Tabs } from "./components/Tabs";
import { WorksPanel } from "./components/WorksPanel";
import { RoutePanel } from "./components/RoutePanel";
import { RefineryPanel } from "./components/RefineryPanel";
import { LightPanel } from "./components/LightPanel";
import { ChargePanel } from "./components/ChargePanel";
import { LoadoutPanel } from "./components/LoadoutPanel";
import { AscendPanel } from "./components/AscendPanel";
import { Ticker } from "./components/Ticker";
import { TitleOverlay } from "./components/TitleOverlay";
import { WorkshopPanel } from "./components/WorkshopPanel";
import { StatsPanel } from "./components/StatsPanel";
import { WorkbenchPanel } from "./components/WorkbenchPanel";
import { NextActionBar } from "./components/NextActionBar";
import { StageProgress } from "./components/StageProgress";
import { OfflineModal } from "./components/OfflineModal";
import { SettingsMenu } from "./components/SettingsMenu";
import { MilestoneToast } from "./components/MilestoneToast";
import type { PanelId } from "./sim/types";
import type { LogEntry } from "./sim/types";
import { deriveWorksAudioCueKey } from "./sim/audioHooks";
import {
  countUnreadLogEntries,
  deriveDocumentTitle
} from "./sim/sessionSignals";
import { playProceduralWorksAudioCue } from "./audioPlayback";
import { deriveMachineMemoryProofs } from "./display";

type StageViewMode = "play" | "capture" | "presentation";

const PANEL_ACTION_LABELS: Record<PanelId, string> = {
  works: "The Works",
  routes: "Routes",
  workbench: "Workbench",
  refinery: "Refinery",
  workshop: "Workshop",
  light: "Light",
  charge: "Charge",
  loadout: "Loadout",
  ascend: "Ascend",
  stats: "Stats"
};

export default function ReimaginedApp() {
  const {
    state,
    dispatch,
    hardReset,
    offlineReport,
    dismissOfflineReport
  } = useGame();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [objectivePulse, setObjectivePulse] = useState<{
    targetId: string;
    nonce: number;
  } | null>(null);
  const [dismissedRouteReturnKey, setDismissedRouteReturnKey] = useState<string | null>(null);
  const [routeReturnNoticeOpen, setRouteReturnNoticeOpen] = useState(false);
  const [milestoneToastEntry, setMilestoneToastEntry] = useState<LogEntry | null>(null);
  const [lastSeenLogId, setLastSeenLogId] = useState<string | null>(
    () => state.log.at(-1)?.id ?? null
  );
  const [audioCueKey, setAudioCueKey] = useState<string | null>(null);
  const [presentationMode, setPresentationMode] = useState(() =>
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("stageView") === "presentation"
      : false
  );
  const [machineMemoryVisible, setMachineMemoryVisible] = useState(() =>
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("qaState") === "post-ascension"
      : false
  );
  const previousCycleRef = useRef(state.cycle);
  const previousAscensionRef = useRef(state.ascension.count);
  const previousAudioStateRef = useRef(state);
  const previousToastLogIdRef = useRef(state.log.at(-1)?.id ?? null);
  const objective = useMemo(() => getNextActionTarget(state), [state]);
  const stageView: StageViewMode = presentationMode
    ? "presentation"
    : state.settings.captureMode
      ? "capture"
      : "play";
  const effectiveCaptureMode = state.settings.captureMode || presentationMode;
  const machineMemoryProofs = useMemo(() => deriveMachineMemoryProofs(state), [state]);
  const routeReturnHasPayoff = useMemo(
    () => shouldSurfaceRouteReturnNotice(state),
    [state]
  );
  const highlightTargetId = objectivePulse?.targetId ?? null;
  const routeReturnKey = state.lastRouteReturn
    ? `${state.lastRouteReturn.routeId}:${state.lastRouteReturn.completedCount}`
    : null;
  const unreadEventCount = useMemo(
    () => countUnreadLogEntries(state.log, lastSeenLogId),
    [lastSeenLogId, state.log]
  );
  const titleDismissed = state.hasSeenTitle;
  const executableRouteId =
    state.activePanel === "routes" &&
    objective.panel === "routes" &&
    objective.priority === "route" &&
    objective.targetId.startsWith("route-")
      ? objective.targetId.slice("route-".length)
      : null;
  const canExecuteObjective =
    (state.activePanel === "works" &&
      objective.panel === "works" &&
      objective.targetId === "manual-crank") ||
    (Boolean(executableRouteId) &&
      executableRouteId !== null &&
      canStartRoute(state, executableRouteId));

  useEffect(() => {
    document.title = deriveDocumentTitle(state, unreadEventCount);
  }, [state, unreadEventCount]);

  useEffect(() => {
    const cueKey = deriveWorksAudioCueKey(previousAudioStateRef.current, state);
    previousAudioStateRef.current = state;
    if (!cueKey || !state.settings.sound || state.settings.quietMode) {
      if (!state.settings.sound || state.settings.quietMode) setAudioCueKey(null);
      return;
    }
    setAudioCueKey(cueKey);
    playProceduralWorksAudioCue(cueKey);
  }, [state]);

  useEffect(() => {
    const cycleIncreased = state.cycle > previousCycleRef.current;
    const ascensionIncreased = state.ascension.count > previousAscensionRef.current;
    previousCycleRef.current = state.cycle;
    previousAscensionRef.current = state.ascension.count;
    if (cycleIncreased || ascensionIncreased) {
      setMachineMemoryVisible(true);
    }
  }, [state.ascension.count, state.cycle]);

  useEffect(() => {
    if (!machineMemoryVisible) return;
    const timeout = window.setTimeout(() => setMachineMemoryVisible(false), 8_000);
    return () => window.clearTimeout(timeout);
  }, [machineMemoryVisible, state.ascension.count, state.cycle]);

  useEffect(() => {
    if (!presentationMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPresentationMode(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [presentationMode]);

  const dismissRouteReturnNotice = useCallback(() => {
    if (routeReturnKey) setDismissedRouteReturnKey(routeReturnKey);
    setRouteReturnNoticeOpen(false);
  }, [routeReturnKey]);

  useEffect(() => {
    if (!routeReturnKey || !routeReturnHasPayoff || state.settings.quietMode) {
      setRouteReturnNoticeOpen(false);
      return;
    }
    if (dismissedRouteReturnKey === routeReturnKey) return;

    setRouteReturnNoticeOpen(true);
  }, [dismissedRouteReturnKey, routeReturnHasPayoff, routeReturnKey, state.settings.quietMode]);

  useEffect(() => {
    if (!routeReturnNoticeOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismissRouteReturnNotice();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissRouteReturnNotice, routeReturnNoticeOpen]);

  useEffect(() => {
    const latest = state.log.at(-1);
    if (!titleDismissed) {
      previousToastLogIdRef.current = latest?.id ?? null;
      return;
    }
    if ((latest?.id ?? null) === previousToastLogIdRef.current) return;
    previousToastLogIdRef.current = latest?.id ?? null;
    if (latest?.kind === "milestone") {
      setMilestoneToastEntry(latest);
    }
  }, [state.log, titleDismissed]);

  const enter = () => dispatch((s) => dismissTitle(s));
  const onSelectPanel = (panel: PanelId) => {
    if (panel === "routes") dismissRouteReturnNotice();
    dispatch((s) => setPanel(s, panel));
  };
  const openObjectiveTarget = () => {
    if (
      state.activePanel === "works" &&
      objective.panel === "works" &&
      objective.targetId === "manual-crank"
    ) {
      dispatch((s) => manualWork(s));
      return;
    }
    if (executableRouteId && canStartRoute(state, executableRouteId)) {
      dismissRouteReturnNotice();
      dispatch((s) => startRoute(s, executableRouteId));
      return;
    }
    if (objective.panel === "routes") dismissRouteReturnNotice();
    setObjectivePulse((current) => ({
      targetId: objective.targetId,
      nonce: (current?.nonce ?? 0) + 1
    }));
    dispatch((s) => setPanel(s, objective.panel));
  };
  const openRoutesFromNotice = () => {
    dismissRouteReturnNotice();
    dispatch((s) => setPanel(s, "routes"));
  };
  const clearRouteReturnFromNotice = () => {
    dismissRouteReturnNotice();
    dispatch((s) => clearRouteReturn(s));
  };
  const markTickerRead = useCallback(() => {
    setLastSeenLogId(state.log.at(-1)?.id ?? null);
  }, [state.log]);
  const dismissMilestoneToast = useCallback(() => {
    setMilestoneToastEntry(null);
  }, []);
  const setStageView = useCallback(
    (mode: StageViewMode) => {
      if (mode === "presentation") {
        setPresentationMode(true);
        return;
      }
      setPresentationMode(false);
      if (mode === "capture" && !state.settings.captureMode) {
        dispatch((s) => toggleCaptureMode(s));
      }
      if (mode === "play" && state.settings.captureMode) {
        dispatch((s) => toggleCaptureMode(s));
      }
    },
    [dispatch, state.settings.captureMode]
  );

  useEffect(() => {
    if (!objectivePulse) return;
    let cancelled = false;
    const timers: number[] = [];
    const scrollTargetIntoView = () => {
      if (cancelled) return false;
      const target = Array.from(
        document.querySelectorAll<HTMLElement>("[data-objective-target]")
      ).find((element) => element.dataset.objectiveTarget === objectivePulse.targetId);
      if (!target) return false;
      const actionTarget =
        target.querySelector<HTMLElement>(".is-primary-action") ?? target;
      actionTarget.scrollIntoView({
        block: "center",
        inline: "nearest",
        behavior: "smooth"
      });
      target.focus?.({ preventScroll: true });
      return true;
    };
    const frame = window.requestAnimationFrame(() => {
      if (scrollTargetIntoView()) return;
      for (const delay of [80, 180, 320]) {
        timers.push(window.setTimeout(scrollTargetIntoView, delay));
      }
    });
    const timeout = window.setTimeout(() => setObjectivePulse(null), 1600);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [objectivePulse, state.activePanel]);

  return (
    <div
      className="wta-root"
      data-density={state.settings.densityMode}
      data-quiet-mode={state.settings.quietMode ? "true" : undefined}
      data-capture-mode={effectiveCaptureMode ? "true" : undefined}
      data-presentation-mode={presentationMode ? "true" : undefined}
      data-audio-cue-key={audioCueKey ?? undefined}
    >
      {titleDismissed ? (
        <>
          <ResourceBar
            state={state}
            onToggleSettings={() => setSettingsOpen((v) => !v)}
            routeReturnNoticeOpen={routeReturnNoticeOpen}
            routeReturnSummary={state.lastRouteReturn}
            onDismissRouteReturn={dismissRouteReturnNotice}
            onClearRouteReturn={clearRouteReturnFromNotice}
            onOpenRoutes={openRoutesFromNotice}
          />
          <Stage
            state={state}
            onManualWork={() => dispatch((s) => manualWork(s))}
            showRouteReturnEvent={routeReturnNoticeOpen}
            objectiveTargetId={objective.targetId}
            highlightTargetId={highlightTargetId}
            presentationMode={presentationMode}
            machineMemoryVisible={machineMemoryVisible}
            machineMemoryProofs={machineMemoryProofs}
            onDismissMachineMemory={() => setMachineMemoryVisible(false)}
            onExitPresentation={() => setPresentationMode(false)}
          />
          <MilestoneToast
            entry={milestoneToastEntry}
            onDismiss={dismissMilestoneToast}
          />
          <div className="wta-panels">
            <NextActionBar
              objective={objective}
              onAction={openObjectiveTarget}
              actionLabel={canExecuteObjective ? objective.cta : PANEL_ACTION_LABELS[objective.panel]}
            />
            <StageProgress state={state} />
            <Tabs state={state} onSelect={onSelectPanel} objective={objective} />
            {renderPanel(state.activePanel, state, dispatch, objective.targetId, highlightTargetId)}
          </div>
          <Ticker
            state={state}
            unreadCount={unreadEventCount}
            onMarkRead={markTickerRead}
          />
        </>
      ) : (
        <TitleOverlay onEnter={enter} />
      )}
      {offlineReport && (
        <OfflineModal report={offlineReport} onDismiss={dismissOfflineReport} />
      )}
      <SettingsMenu
        state={state}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        dispatch={dispatch}
        onHardReset={hardReset}
        stageView={stageView}
        onStageViewChange={setStageView}
      />
    </div>
  );
}

function renderPanel(
  panel: ReturnType<typeof useGame>["state"]["activePanel"],
  state: ReturnType<typeof useGame>["state"],
  dispatch: ReturnType<typeof useGame>["dispatch"],
  objectiveTargetId: string,
  highlightTargetId: string | null
) {
  switch (panel) {
    case "works":
      return (
        <WorksPanel
          state={state}
          dispatch={dispatch}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
        />
      );
    case "routes":
      return (
        <RoutePanel
          state={state}
          dispatch={dispatch}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
        />
      );
    case "workbench":
      return (
        <WorkbenchPanel
          state={state}
          dispatch={dispatch}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
        />
      );
    case "refinery":
      return (
        <RefineryPanel
          state={state}
          dispatch={dispatch}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
        />
      );
    case "light":
      return <LightPanel state={state} />;
    case "loadout":
      return (
        <LoadoutPanel
          state={state}
          dispatch={dispatch}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
        />
      );
    case "workshop":
      return (
        <WorkshopPanel
          state={state}
          dispatch={dispatch}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
        />
      );
    case "charge":
      return <ChargePanel state={state} />;
    case "ascend":
      return (
        <AscendPanel
          state={state}
          dispatch={dispatch}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
        />
      );
    case "stats":
      return <StatsPanel state={state} />;
    default:
      return (
        <WorksPanel
          state={state}
          dispatch={dispatch}
          objectiveTargetId={objectiveTargetId}
          highlightTargetId={highlightTargetId}
        />
      );
  }
}
