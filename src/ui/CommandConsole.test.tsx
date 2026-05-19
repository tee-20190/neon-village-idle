import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CommandConsole } from "./CommandConsole";
import {
  advanceGame,
  equipGearwellItem,
  getRunObjective,
  startExpedition
} from "../sim/core";
import {
  createEmptyRouteCompletions,
  createInitialGameState
} from "../sim/state";
import { LIGHT_SOFT_STORAGE_LIMIT } from "../sim/lightSoftCap";
import type { DropInstance, GameState } from "../sim/types";

describe("CommandConsole", () => {
  it("keeps the village dominant while showing project handoff and the step rail", () => {
    const game = makeFirstOptimizationState();
    const objective = getRunObjective(game);

    const { container } = render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="project_board"
        selectedRoute="flooded_server_farm"
        availableRoutes={["market_alley_ruins", "flooded_server_farm"]}
        routeReturnSummary={{
          key: "market-return",
          routeName: "Market Alley Ruins",
          rewardLine: "+8 scrap",
          notes: [
            "First clear of Market Alley Ruins: +20 scrap, +1 route data.",
            "Recovered intel: first Board-ready route data."
          ],
          firstClear: true,
          nextActionLabel: "Build project",
          nextTitle: "Build Patch Glowhouse Skylights",
          nextPanel: "project_board"
        }}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Command console prototype")).toBeTruthy();
    expect(screen.getByLabelText("Village command stage")).toBeTruthy();
    expect(screen.getByText("Mock village payoff")).toBeTruthy();
    expect(
      Array.from(container.querySelectorAll(".command-resource-chip")).map((chip) =>
        chip.getAttribute("data-resource")
      )
    ).toEqual(["biomass", "parts", "supplies", "scrap", "routeData"]);
    expect(container.querySelectorAll(".command-resource-icon").length).toBe(5);
    expect(screen.queryByLabelText("Routes")).toBeNull();
    expect(screen.getByLabelText("Context panel").textContent).toContain(
      "Return handoff"
    );
    expect(screen.getByLabelText("Context shortcuts").textContent).toContain(
      "Routes"
    );

    const projects = screen.getByLabelText("Project Board");
    expect(projects.textContent).toContain("Patch Glowhouse Skylights");
    expect(projects.textContent).toContain("Cost");
    expect(projects.textContent).toContain("Effect");
    expect(projects.textContent).toContain("Biomass production is 10% higher.");

    const locker = screen.getByLabelText("Equip first");
    expect(locker.textContent).toContain("Lantern Bead");
    expect(locker.textContent).toContain("No route time item equipped");
    expect(locker.textContent).toContain("Equip shortens route timers.");
    expect(within(locker).getByRole("button", { name: "Equip Charm" })).toBeTruthy();

    const stepRail = screen.getByLabelText("First session step rail");
    expect(stepRail.textContent).toContain("Grow");
    expect(stepRail.textContent).toContain("Convert");
    expect(stepRail.textContent).toContain("Pack");
    expect(stepRail.textContent).toContain("Dispatch");
    expect(stepRail.textContent).toContain("Equip");
  });

  it("explains the first project payoff without making the village a control surface", () => {
    const game = makeFirstOptimizationState({ includeDrop: false });
    const objective = getRunObjective(game);

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="project_board"
        selectedRoute="flooded_server_farm"
        availableRoutes={["market_alley_ruins", "flooded_server_farm"]}
        routeReturnSummary={{
          key: "market-return",
          routeName: "Market Alley Ruins",
          rewardLine: "+8 scrap",
          notes: [
            "First clear of Market Alley Ruins: +20 scrap, +1 route data.",
            "Recovered intel: first Board-ready route data."
          ],
          firstClear: true,
          nextActionLabel: "Build project",
          nextTitle: "Build Patch Glowhouse Skylights",
          nextPanel: "project_board"
        }}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const skylights = screen.getByLabelText("Patch Glowhouse Skylights project");
    expect(skylights.textContent).toContain("Affordable");
    expect(skylights.textContent).toContain("Cost");
    expect(skylights.textContent).toContain("28 scrap, 75 biomass");
    expect(skylights.textContent).toContain("Effect");
    expect(skylights.textContent).toContain("Biomass production is 10% higher.");
    expect(skylights.textContent).toContain("Adds patched skylights to the Glowhouse.");
    expect(screen.getByRole("button", { name: "Build Skylights" })).toBeTruthy();
  });

  it("keeps first buildable project cost and effect visible before Build", () => {
    const game = makeFirstOptimizationState({ includeDrop: false });
    const objective = getRunObjective(game);

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="project_board"
        selectedRoute="flooded_server_farm"
        availableRoutes={["market_alley_ruins", "flooded_server_farm"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const skylights = screen.getByLabelText("Patch Glowhouse Skylights project");
    const ledger = within(skylights).getByLabelText(
      "Patch Glowhouse Skylights cost and effect"
    );

    expect(ledger.textContent).toContain("Cost");
    expect(ledger.textContent).toContain("28 scrap, 75 biomass");
    expect(ledger.textContent).toContain("Effect");
    expect(ledger.textContent).toContain("Biomass production is 10% higher.");
    expect(ledger.textContent).toContain("Adds patched skylights to the Glowhouse.");
    const skylightsText = skylights.textContent ?? "";
    expect(skylightsText.indexOf("Cost")).toBeLessThan(
      skylightsText.indexOf("Build Skylights")
    );
    expect(skylightsText.indexOf("Effect")).toBeLessThan(
      skylightsText.indexOf("Build Skylights")
    );

    const beacon = screen.getByLabelText("Rig Lantern Gate Beacon project");
    expect(beacon.textContent).toContain("Complete Patch Glowhouse Skylights.");
    expect(beacon.textContent).toContain("Locked");
  });

  it("shows equipped route-find consequence after the first equip", () => {
    const game = makeFirstOptimizationState({ equippedDrop: true });
    const objective = getRunObjective(game);

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="expedition_gate"
        selectedRoute="flooded_server_farm"
        availableRoutes={["market_alley_ruins", "flooded_server_farm"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const payoff = screen.getByLabelText("Commons consequence");
    expect(payoff.textContent).toContain("Crew kit changed");
    expect(payoff.textContent).toContain("Lantern Bead equipped");
    expect(payoff.textContent).toContain("route time");
    expect(screen.getByLabelText("Routes").textContent).toContain(
      "Flooded Server Farm"
    );
  });

  it("exposes the Glowhouse upgrade from the Grow module", () => {
    const game = makeFirstOptimizationState();
    const objective = getRunObjective(game);
    const onBuyUpgrade = vi.fn();

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="greenhouse"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins", "flooded_server_farm"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={onBuyUpgrade}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const upgrade = screen.getByLabelText("Glowhouse upgrade");
    expect(upgrade.textContent).toContain("Warmer Grow Lights");
    expect(upgrade.textContent).toContain("Cost");
    fireEvent.click(screen.getByRole("button", { name: "Upgrade lights" }));
    expect(onBuyUpgrade).toHaveBeenCalledWith("better_grow_lights");
  });

  it("keeps the step rail as the only primary Grow action", () => {
    const game = createInitialGameState(0);
    const objective = getRunObjective(game);

    const { container } = render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="greenhouse"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins", "flooded_server_farm"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    expect(
      container.querySelectorAll(".command-step-buttons button[data-role='primary']")
    ).toHaveLength(1);
    expect(
      container.querySelectorAll(".command-core-grid button[data-role='primary']")
    ).toHaveLength(0);
    expect(
      container
        .querySelector(".command-core-grid button[data-next-action='true']")
        ?.textContent
    ).toContain("Grow");
    expect(
      container.querySelector(".command-core-card .command-primary-button")
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Open Grow" })).toBeNull();
  });

  it("keeps starter route objective copy aligned with manual route choice", () => {
    const game = makeStarterRoutePrepState();
    const objective = getRunObjective(game);

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="workshop"
        selectedRoute="rooftop_scrapline"
        availableRoutes={["market_alley_ruins", "rooftop_scrapline"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Current objective").textContent).toContain(
      "Rooftop Scrapline"
    );
    expect(screen.getByLabelText("Current objective").textContent).toContain(
      "Pack supplies for Rooftop Scrapline"
    );
    expect(screen.getByLabelText("Current objective").textContent).not.toContain(
      "Market Alley"
    );
    expect(screen.getByLabelText("Rail objective").textContent).toContain(
      "Pack supplies for Rooftop Scrapline"
    );
  });

  it("renders the Gearwell greybox with gauges, ledger mapping, and one rig slot", () => {
    const game = makeStarterRoutePrepState();
    const objective = getRunObjective(game);
    const onEquipGearwellItem = vi.fn();

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="workshop"
        selectedRoute="rooftop_scrapline"
        availableRoutes={["market_alley_ruins", "rooftop_scrapline"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onEquipGearwellItem={onEquipGearwellItem}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const greybox = screen.getByLabelText("Gearwell NGU Greybox");
    expect(greybox.textContent).toContain("Light");
    expect(greybox.textContent).toContain("Salvage");
    expect(greybox.textContent).toContain("routeData");
    expect(greybox.textContent).toContain("Intel");
    expect(greybox.textContent).toContain("provisional");
    expect(greybox.textContent).toContain("Steam");
    expect(greybox.textContent).toContain("rename");
    expect(screen.getByLabelText("Gearwell glance gauges").children).toHaveLength(9);
    expect(greybox.textContent).toContain("new/not implemented");
    expect(screen.getByLabelText("Workshop rig slot").textContent).toContain("Empty");

    fireEvent.click(screen.getByRole("button", { name: /Lantern Load Governor/ }));

    expect(onEquipGearwellItem).toHaveBeenCalledWith(2);
  });

  it("renders the Charge ledger row and dispatches the bank-vs-spend choice", () => {
    const base = makeStarterRoutePrepState();
    const game: GameState = {
      ...base,
      resources: {
        ...base.resources,
        biomass: 200_000_000,
        steam: 10
      },
      works: {
        ...base.works,
        surfaces: {
          ...base.works.surfaces,
          pumphouse: { unlocked: true }
        },
        pumphouse: {
          ...base.works.pumphouse,
          unlocked: true,
          pressureValveLevel: 1,
          lifetimeSteamSpent: 5,
          lastPressureSource: "B4b test branch"
        }
      }
    };
    const onSetChargeSpendMode = vi.fn();

    render(
      <CommandConsole
        game={game}
        objective={getRunObjective(game)}
        activePanel="workshop"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onSetChargeSpendMode={onSetChargeSpendMode}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const chargeLedger = screen.getByLabelText("Charge interlock ledger");

    expect(chargeLedger.textContent).toContain("Current Charge");
    expect(chargeLedger.textContent).toContain("Projected Charge mint");
    expect(chargeLedger.textContent).toContain("Bank preview");
    expect(chargeLedger.textContent).toContain("Spend preview");
    expect(
      screen.getByRole("button", { name: /Bank Charge/ })
    ).toHaveProperty("disabled", true);

    fireEvent.click(
      screen.getByRole("button", { name: /Spend Charge on route memory/ })
    );

    expect(onSetChargeSpendMode).toHaveBeenCalledWith("route_memory_catalyst");
  });

  it("shows locked Pressure-Assisted Press ledger rows with Steam fields and lock reason", () => {
    const game = makeStarterRoutePrepState();

    render(
      <CommandConsole
        game={game}
        objective={getRunObjective(game)}
        activePanel="workshop"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onPressureAssistPress={vi.fn()}
        onUpgradePumphouseValve={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const pumphouse = screen.getByLabelText("The Pumphouse");
    expect(pumphouse.textContent).toContain("Pressure-Assisted Press");
    expect(pumphouse.textContent).toContain("Steam source");
    expect(pumphouse.textContent).toContain("Current Steam");
    expect(pumphouse.textContent).toContain("Pressure spend");
    expect(pumphouse.textContent).toContain("Baseline Light cost");
    expect(pumphouse.textContent).toContain("Effective Light cost");
    expect(pumphouse.textContent).toContain("Why locked");
    expect(pumphouse.textContent).toContain(
      "Run Market Alley Ruins or Rooftop Scrapline to wake The Pumphouse."
    );
    expect(
      screen.getByRole("button", { name: /Pressure-Assisted Press/ })
    ).toHaveProperty("disabled", true);
  });

  it("renders the Pumphouse interlock and dispatches the pressure actions", () => {
    const base = makeStarterRoutePrepState();
    const game: GameState = {
      ...base,
      resources: {
        ...base.resources,
        biomass: 120,
        steam: 5
      },
      works: {
        ...base.works,
        surfaces: {
          ...base.works.surfaces,
          pumphouse: { unlocked: true }
        },
        pumphouse: {
          ...base.works.pumphouse,
          unlocked: true,
          lastPressureSource: "Route return: market_alley_ruins"
        }
      }
    };
    const onPressureAssistPress = vi.fn();
    const onUpgradePumphouseValve = vi.fn();

    render(
      <CommandConsole
        game={game}
        objective={getRunObjective(game)}
        activePanel="workshop"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onPressureAssistPress={onPressureAssistPress}
        onUpgradePumphouseValve={onUpgradePumphouseValve}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const pumphouse = screen.getByLabelText("The Pumphouse");
    expect(pumphouse.textContent).toContain("Steam source");
    expect(pumphouse.textContent).toContain("Current Steam");
    expect(pumphouse.textContent).toContain("Pressure spend");
    expect(pumphouse.textContent).toContain("Baseline Light cost");
    expect(pumphouse.textContent).toContain("Effective Light cost");
    expect(pumphouse.textContent).toContain("Steam is ready");

    fireEvent.click(screen.getByRole("button", { name: /Pressure-Assisted Press/ }));
    fireEvent.click(screen.getByRole("button", { name: /Save toward valve/ }));

    expect(onPressureAssistPress).toHaveBeenCalledTimes(1);
    expect(onUpgradePumphouseValve).toHaveBeenCalledTimes(1);
  });

  it("shows the press option and valve option together with projected post-valve Steam yield", () => {
    const base = makeStarterRoutePrepState();
    const game: GameState = {
      ...base,
      resources: {
        ...base.resources,
        biomass: 120,
        steam: 5
      },
      works: {
        ...base.works,
        surfaces: {
          ...base.works.surfaces,
          pumphouse: { unlocked: true }
        },
        pumphouse: {
          ...base.works.pumphouse,
          unlocked: true,
          lastPressureSource: "Route return: market_alley_ruins"
        }
      }
    };

    render(
      <CommandConsole
        game={game}
        objective={getRunObjective(game)}
        activePanel="workshop"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onPressureAssistPress={vi.fn()}
        onUpgradePumphouseValve={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const pumphouse = screen.getByLabelText("The Pumphouse");
    expect(within(pumphouse).getByRole("button", {
      name: /Pressure-Assisted Press/
    })).toBeTruthy();
    expect(within(pumphouse).getByRole("button", {
      name: /Save toward valve/
    })).toBeTruthy();
    expect(pumphouse.textContent).toContain("Current Steam");
    expect(pumphouse.textContent).toContain("Cost 5 Steam");
    expect(pumphouse.textContent).toContain("+1 Steam/route");
    expect(pumphouse.textContent).toContain("future route returns gain +1 Steam");
  });

  it("shows the B3 Light soft-cap bridge raw/effective math", () => {
    const game = makeB3SoftCapCommandGame(52_400_000);

    render(
      <CommandConsole
        game={game}
        objective={getRunObjective(game)}
        activePanel="workshop"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onPressureAssistPress={vi.fn()}
        onUpgradePumphouseValve={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const bridge = screen.getByLabelText("Light soft-cap bridge");
    expect(bridge.textContent).toContain("Raw Light amount");
    expect(bridge.textContent).toContain("52.4m");
    expect(bridge.textContent).toContain("Effective Light amount");
    expect(bridge.textContent).toContain("50.9m");
    expect(bridge.textContent).toContain("Soft cap at 50m Light");
    expect(bridge.textContent).toContain("-3% soft-cap");
    expect(bridge.textContent).toContain("Raw Light/sec");
    expect(bridge.textContent).toContain("5.45/sec");
    expect(bridge.textContent).toContain("Effective Light/sec");
    expect(bridge.textContent).toContain("5.29/sec");
    expect(bridge.textContent).not.toContain("Raw Light at storage wall");
    expect(bridge.textContent).toContain("Time-to-next-prestige");
    expect(bridge.textContent).not.toContain("deferred");
    expect(bridge.textContent).toContain("Projected route memory");
    expect(bridge.textContent).toContain("Projection inputs");

    const gauges = screen.getByLabelText("Gearwell glance gauges");
    expect(gauges.textContent).toContain("52.4m raw");
    expect(gauges.textContent).toContain("50.9m effective; -3% soft-cap");
  });

  it("shows the B3 storage-wall indicator only at the raw Light storage wall", () => {
    const belowWall = makeB3SoftCapCommandGame(LIGHT_SOFT_STORAGE_LIMIT - 1);
    const atWall = makeB3SoftCapCommandGame(LIGHT_SOFT_STORAGE_LIMIT);

    const { unmount } = render(
      <CommandConsole
        game={belowWall}
        objective={getRunObjective(belowWall)}
        activePanel="workshop"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onPressureAssistPress={vi.fn()}
        onUpgradePumphouseValve={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Light soft-cap bridge").textContent).not.toContain(
      "Raw Light at storage wall"
    );

    unmount();

    render(
      <CommandConsole
        game={atWall}
        objective={getRunObjective(atWall)}
        activePanel="workshop"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onPressureAssistPress={vi.fn()}
        onUpgradePumphouseValve={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const bridge = screen.getByLabelText("Light soft-cap bridge");
    expect(bridge.textContent).toContain("Storage wall");
    expect(bridge.textContent).toContain(
      "Raw Light at storage wall - only prestige unlocks further growth."
    );
  });

  it("explains why the recommended route feeds the current project", () => {
    const game = makeRouteProjectCausalityState();
    const objective = getRunObjective(game);

    expect(objective).toMatchObject({
      id: "craft_parts",
      targetRouteId: "flooded_server_farm",
      targetProjectId: "patch-glowhouse-skylights"
    });

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="expedition_gate"
        selectedRoute="flooded_server_farm"
        availableRoutes={[
          "market_alley_ruins",
          "rooftop_scrapline",
          "flooded_server_farm"
        ]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const routes = screen.getByLabelText("Routes");
    expect(routes.textContent).toContain("Why run this:");
    expect(routes.textContent).toContain("Flooded Server Farm feeds Skylights");
    expect(routes.textContent).toContain("Biomass production is 10% higher.");
  });

  it("keeps Lantern Check hidden during the first active shakedown route", () => {
    const base = {
      ...createInitialGameState(0),
      resources: {
        ...createInitialGameState(0).resources,
        supplies: 1
      }
    };
    const game = startExpedition(base, "market_alley_ruins");
    const objective = getRunObjective(game);

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="expedition_gate"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    expect(screen.getByLabelText("Route in progress").textContent).toContain(
      "Crew lantern"
    );
    expect(screen.queryByLabelText("Lantern Check")).toBeNull();
  });

  it("mounts Signal Crew inside the active route block after the first route return", () => {
    const base = makeFirstOptimizationState({ includeDrop: false });
    const running = startExpedition(
      {
        ...base,
        resources: {
          ...base.resources,
          supplies: 1
        }
      },
      "market_alley_ruins"
    );
    const game = advanceGame(running, 8_000);
    const objective = getRunObjective(game);
    const onSignalCrew = vi.fn();

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="expedition_gate"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins", "flooded_server_farm"]}
        routeReturnSummary={null}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onSignalCrew={onSignalCrew}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const signal = screen.getByLabelText("Lantern Check");
    expect(signal.textContent).toContain("Shortens this route only");
    expect(signal.textContent).toContain("0/4 checks - 0:00 saved");
    expect(screen.getByLabelText("First session step rail").textContent).not.toContain(
      "Signal"
    );

    fireEvent.click(screen.getByRole("button", {
      name: "Signal crew - shave 0:05"
    }));

    expect(onSignalCrew).toHaveBeenCalledTimes(1);
  });

  it("shows the dev playtest probe when explicitly provided", () => {
    const game = makeFirstOptimizationState();
    const objective = getRunObjective(game);
    const onMarkWaiting = vi.fn();
    const onExportTelemetry = vi.fn();

    render(
      <CommandConsole
        game={game}
        objective={objective}
        activePanel="expedition_gate"
        selectedRoute="market_alley_ruins"
        availableRoutes={["market_alley_ruins", "flooded_server_farm"]}
        routeReturnSummary={null}
        playtestProbe={{
          summary: {
            eventCount: 4,
            elapsedMs: 180_000,
            elapsedLabel: "3:00",
            remainingMs: 420_000,
            remainingLabel: "7:00",
            biomassToPartsClicks: 7,
            biomassToPartsClicksPerMinute: 2.3,
            partsToSuppliesClicks: 2,
            routeStarts: 1,
            routeFinishes: 0,
            routeSignalAttempts: 0,
            routeSignalsApplied: 0,
            routeSignalBonusMs: 0,
            firstStarterRouteId: "market_alley_ruins",
            firstStarterRouteStartedAt: 120_000,
            firstStarterRouteFinishedAt: null,
            starterRoutesStarted: 1,
            starterRoutesFinished: 0,
            firstWaitingAtMs: null,
            firstWaitingAtLabel: null,
            floodedAffect: null,
            floodedAffectLabel: null
          },
          onMarkWaiting,
          onMarkFloodedReward: vi.fn(),
          onMarkFloodedPunishment: vi.fn(),
          onExportTelemetry,
          onResetRun: vi.fn()
        }}
        village={<div>Mock village payoff</div>}
        onOpenPanel={vi.fn()}
        onCoreAction={vi.fn()}
        onActivateObjective={vi.fn()}
        onSelectRoute={vi.fn()}
        onStartRoute={vi.fn()}
        onBuyUpgrade={vi.fn()}
        onCompleteProject={vi.fn()}
        onSelectDrop={vi.fn()}
        onEquipDrop={vi.fn()}
        onAcknowledgeDropReveal={vi.fn()}
        onAcknowledgeAllDropReveals={vi.fn()}
      />
    );

    const probe = screen.getByLabelText("First ten playtest probe");
    expect(probe.textContent).toContain("7 / 2.3/min");
    fireEvent.click(screen.getByRole("button", { name: "Wait" }));
    expect(probe.textContent).toContain("7:00");
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    expect(onMarkWaiting).toHaveBeenCalledTimes(1);
    expect(onExportTelemetry).toHaveBeenCalledTimes(1);
  });
});

function makeFirstOptimizationState({
  includeDrop = true,
  equippedDrop = false
}: {
  includeDrop?: boolean;
  equippedDrop?: boolean;
} = {}): GameState {
  const base = createInitialGameState(0);
  const drop: DropInstance = {
    instanceId: 1,
    defId: "drop.lantern_bead",
    rolledRarity: "legendary",
    rolledModifierValue: 8,
    refinementLevel: 0,
    acquiredAt: base.totalElapsedMs,
    acquiredRoute: "market_alley_ruins"
  };

  const state: GameState = {
    ...base,
    resources: {
      ...base.resources,
      biomass: 700,
      parts: 12,
      scrap: 58,
      routeData: 3
    },
    discoveries: ["market_alley_ruins", "flooded_server_farm"],
    prestige: {
      ...base.prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 1
      },
      lifetimeRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 1
      }
    },
    drops: {
      ...base.drops,
      unlocked: includeDrop,
      inventory: includeDrop ? [drop] : [],
      equipped: {
        ...base.drops.equipped,
        charm: includeDrop && equippedDrop ? drop.instanceId : null
      },
      discoveredDefs: includeDrop ? [drop.defId] : [],
      nextInstanceId: includeDrop ? 2 : 1,
      locker: {
        ...base.drops.locker,
        selectedInstanceId: includeDrop ? drop.instanceId : null,
        acknowledgedInstanceIds: equippedDrop ? [drop.instanceId] : []
      }
    }
  };

  return state;
}

function makeStarterRoutePrepState(): GameState {
  const base = createInitialGameState(0);
  return {
    ...base,
    resources: {
      ...base.resources,
      parts: 6
    },
    onboarding: {
      ...base.onboarding,
      firstActionAt: {
        ...base.onboarding.firstActionAt,
        greenhouse: 0,
        workshop: 0
      }
    }
  };
}

function makeB3SoftCapCommandGame(rawLightAmount: number): GameState {
  const base = makeStarterRoutePrepState();
  return equipGearwellItem(
    {
      ...base,
      resources: {
        ...base.resources,
        biomass: rawLightAmount,
        steam: 5
      },
      works: {
        ...base.works,
        surfaces: {
          ...base.works.surfaces,
          pumphouse: { unlocked: true }
        },
        pumphouse: {
          ...base.works.pumphouse,
          unlocked: true,
          lastPressureSource: "Route return: market_alley_ruins"
        }
      }
    },
    2
  );
}

function makeRouteProjectCausalityState(): GameState {
  const base = createInitialGameState(0);
  return {
    ...base,
    resources: {
      ...base.resources,
      biomass: 600,
      parts: 0,
      supplies: 0,
      scrap: 12,
      routeData: 1
    },
    discoveries: ["market_alley_ruins", "flooded_server_farm"],
    onboarding: {
      ...base.onboarding,
      firstActionAt: {
        greenhouse: 0,
        workshop: 0,
        expedition_gate: 0,
        project_board: 0
      }
    },
    prestige: {
      ...base.prestige,
      currentRunRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 1
      },
      lifetimeRouteCompletions: {
        ...createEmptyRouteCompletions(),
        market_alley_ruins: 1
      }
    }
  };
}
