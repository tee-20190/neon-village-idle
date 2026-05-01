import { useCallback, useEffect, useMemo, useState } from "react";
import { BUILDINGS, ROUTES } from "../sim/balance";
import {
  advanceGame,
  buyUpgrade,
  completeMajorExpedition,
  convertBiomassToParts,
  convertPartsToSupplies,
  createInitialGameState,
  getAvailableRoutes,
  getRates,
  markBuildingVisited,
  talkToMiri,
  startExpedition
} from "../sim/core";
import type { BuildingId, GameState, PanelId, RouteId, UpgradeId } from "../sim/types";
import { getVillageVisualState } from "../village/visualState";
import {
  loadGameFromLocalStorage,
  saveGameToLocalStorage
} from "./localStorageSave";

export type ActivePanel = PanelId | "map" | "prestige" | "miri" | null;

export function useGameController() {
  const [game, setGame] = useState<GameState>(() => loadGameFromLocalStorage());
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [selectedRoute, setSelectedRoute] =
    useState<RouteId>("market_alley_ruins");

  useEffect(() => {
    const timer = window.setInterval(() => {
      setGame((current) => advanceGame(current, 1000));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    saveGameToLocalStorage(game);
  }, [game]);

  const mutate = useCallback((action: (state: GameState) => GameState) => {
    setGame((current) => action(current));
  }, []);

  const openPanel = useCallback((panel: ActivePanel) => {
    setActivePanel(panel);
  }, []);

  const visitBuilding = useCallback((buildingId: BuildingId) => {
    setGame((current) => {
      const next = markBuildingVisited(current, buildingId);
      if (next === current) return current;
      return {
        ...next,
        notifications: [
          `${BUILDINGS[buildingId].displayName} added to quick access.`,
          ...next.notifications
        ].slice(0, 8)
      };
    });
    setActivePanel(BUILDINGS[buildingId].panelId);
  }, []);

  const load = useCallback(() => {
    setGame(loadGameFromLocalStorage());
    setActivePanel(null);
  }, []);

  const save = useCallback(() => {
    saveGameToLocalStorage(game);
  }, [game]);

  const newGame = useCallback(() => {
    setGame(createInitialGameState());
    setActivePanel(null);
    setSelectedRoute("market_alley_ruins");
  }, []);

  const activeExpedition = game.expedition.active ? game.expedition : null;
  const expeditionRoute = activeExpedition
    ? ROUTES[activeExpedition.routeId ?? "market_alley_ruins"]
    : null;
  const rates = useMemo(() => getRates(game), [game]);
  const availableRoutes = useMemo(() => getAvailableRoutes(game), [game]);
  const villageVisualState = useMemo(() => getVillageVisualState(game), [game]);

  return {
    game,
    activePanel,
    selectedRoute,
    rates,
    availableRoutes,
    villageVisualState,
    activeExpedition,
    expeditionRoute,
    openPanel,
    selectRoute: setSelectedRoute,
    visitBuilding,
    buyUpgrade: (upgradeId: UpgradeId) =>
      mutate((state) => buyUpgrade(state, upgradeId)),
    convertBiomassToParts: (batches: number) =>
      mutate((state) => convertBiomassToParts(state, batches)),
    convertPartsToSupplies: (batches: number) =>
      mutate((state) => convertPartsToSupplies(state, batches)),
    talkToMiri: () => {
      mutate(talkToMiri);
      setActivePanel("miri");
    },
    startSelectedExpedition: () =>
      mutate((state) => startExpedition(state, selectedRoute)),
    launchMajorExpedition: () => mutate(completeMajorExpedition),
    save,
    load,
    newGame
  };
}
