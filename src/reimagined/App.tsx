import "./style.css";
import { useEffect, useState } from "react";
import { useGame } from "./useGame";
import { dismissTitle, manualWork, setPanel } from "./sim/engine";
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
import { NextActionBar } from "./components/NextActionBar";
import { OfflineModal } from "./components/OfflineModal";
import { SettingsMenu } from "./components/SettingsMenu";
import type { PanelId } from "./sim/types";

export default function ReimaginedApp() {
  const {
    state,
    dispatch,
    hardReset,
    offlineReport,
    dismissOfflineReport
  } = useGame();
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    document.title = "What Turns Above";
  }, []);

  const enter = () => dispatch((s) => dismissTitle(s));
  const onSelectPanel = (panel: PanelId) => dispatch((s) => setPanel(s, panel));

  return (
    <div className="wta-root">
      <ResourceBar
        state={state}
        onHardReset={hardReset}
        onToggleSettings={() => setSettingsOpen((v) => !v)}
      />
      <Stage state={state} onManualWork={() => dispatch((s) => manualWork(s))} />
      <div className="wta-panels">
        <NextActionBar state={state} />
        <Tabs state={state} onSelect={onSelectPanel} />
        {renderPanel(state.activePanel, state, dispatch)}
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
  dispatch: ReturnType<typeof useGame>["dispatch"]
) {
  switch (panel) {
    case "works":
      return <WorksPanel state={state} dispatch={dispatch} />;
    case "routes":
      return <RoutePanel state={state} dispatch={dispatch} />;
    case "refinery":
      return <RefineryPanel state={state} dispatch={dispatch} />;
    case "light":
      return <LightPanel state={state} />;
    case "loadout":
      return <LoadoutPanel state={state} dispatch={dispatch} />;
    case "workshop":
      return <WorkshopPanel state={state} dispatch={dispatch} />;
    case "charge":
      return <ChargePanel state={state} />;
    case "ascend":
      return <AscendPanel state={state} dispatch={dispatch} />;
    case "stats":
      return <StatsPanel state={state} />;
    default:
      return <WorksPanel state={state} dispatch={dispatch} />;
  }
}
