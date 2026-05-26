import "./style.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useGame } from "./useGame";
import {
  clearRouteReturn,
  dismissTitle,
  getNextActionTarget,
  manualWork,
  setPanel,
  shouldSurfaceRouteReturnNotice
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
import { OfflineModal } from "./components/OfflineModal";
import { SettingsMenu } from "./components/SettingsMenu";
import type { PanelId } from "./sim/types";
import { latestWorksAudioCueKey } from "./sim/audioHooks";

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
  const objective = useMemo(() => getNextActionTarget(state), [state]);
  const routeReturnHasPayoff = useMemo(
    () => shouldSurfaceRouteReturnNotice(state),
    [state]
  );
  const highlightTargetId = objectivePulse?.targetId ?? null;
  const routeReturnKey = state.lastRouteReturn
    ? `${state.lastRouteReturn.routeId}:${state.lastRouteReturn.completedCount}`
    : null;
  const audioCueKey =
    state.settings.sound && !state.settings.quietMode
      ? latestWorksAudioCueKey(state)
      : null;

  useEffect(() => {
    document.title = "What Turns Above";
  }, []);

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
    const timeout = window.setTimeout(() => {
      setDismissedRouteReturnKey(routeReturnKey);
      setRouteReturnNoticeOpen(false);
    }, 10_000);
    return () => window.clearTimeout(timeout);
  }, [dismissedRouteReturnKey, routeReturnHasPayoff, routeReturnKey, state.settings.quietMode]);

  useEffect(() => {
    if (!routeReturnNoticeOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismissRouteReturnNotice();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissRouteReturnNotice, routeReturnNoticeOpen]);

  const enter = () => dispatch((s) => dismissTitle(s));
  const onSelectPanel = (panel: PanelId) => {
    if (panel === "routes") dismissRouteReturnNotice();
    dispatch((s) => setPanel(s, panel));
  };
  const openObjectiveTarget = () => {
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
      data-capture-mode={state.settings.captureMode ? "true" : undefined}
      data-audio-cue-key={audioCueKey ?? undefined}
    >
      <ResourceBar
        state={state}
        onHardReset={hardReset}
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
      />
      <div className="wta-panels">
        {state.hasSeenTitle && (
          <NextActionBar objective={objective} onAction={openObjectiveTarget} />
        )}
        <Tabs state={state} onSelect={onSelectPanel} objective={objective} />
        {renderPanel(state.activePanel, state, dispatch, objective.targetId, highlightTargetId)}
      </div>
      <Ticker state={state} />
      {!state.hasSeenTitle && <TitleOverlay onEnter={enter} />}
      {offlineReport && (
        <OfflineModal report={offlineReport} onDismiss={dismissOfflineReport} />
      )}
      <SettingsMenu
        state={state}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        dispatch={dispatch}
        onHardReset={hardReset}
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
