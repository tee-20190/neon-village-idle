import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import App, {
  GreenhousePanel,
  ResourceStrip,
  getLatestRouteReturnSummary
} from "./App";
import { getRates, getRunObjective } from "./sim/core";
import { finishExpedition } from "./sim/expeditions";
import { createInitialGameState } from "./sim/state";
import { serializeGame } from "./sim/save";
import type {
  CompanionInstance,
  DropInstance,
  GameState,
  RunObjective
} from "./sim/types";
import { STORAGE_BACKUP_KEY, STORAGE_KEY } from "./ui/localStorageSave";
import { USER_SETTINGS_KEY } from "./ui/settings";

const audioEngineMocks = vi.hoisted(() => ({
  initAudioEngine: vi.fn(),
  setAudioEnabled: vi.fn(),
  setMasterVolume: vi.fn(),
  setMusicVolume: vi.fn(),
  setSfxVolume: vi.fn(),
  playAmbientLoop: vi.fn(),
  stopAmbientLoop: vi.fn(),
  playMusicLoop: vi.fn(),
  stopMusic: vi.fn(),
  playSting: vi.fn(),
  getAudioState: vi.fn(() => ({ audioEnabled: true })),
  destroyAudioEngine: vi.fn()
}));

vi.mock("./audio/AudioEngine", () => ({
  initAudioEngine: audioEngineMocks.initAudioEngine,
  setAudioEnabled: audioEngineMocks.setAudioEnabled,
  setMasterVolume: audioEngineMocks.setMasterVolume,
  setMusicVolume: audioEngineMocks.setMusicVolume,
  setSfxVolume: audioEngineMocks.setSfxVolume,
  playAmbientLoop: audioEngineMocks.playAmbientLoop,
  stopAmbientLoop: audioEngineMocks.stopAmbientLoop,
  playMusicLoop: audioEngineMocks.playMusicLoop,
  stopMusic: audioEngineMocks.stopMusic,
  playSting: audioEngineMocks.playSting,
  getAudioState: audioEngineMocks.getAudioState,
  destroyAudioEngine: audioEngineMocks.destroyAudioEngine
}));

vi.mock("./village/PhaserVillage", () => ({
  default: ({
    onOpenAtlas,
    reducedMotion,
    ambientCuesSuppressed
  }: {
    onOpenAtlas: () => void;
    reducedMotion?: boolean;
    ambientCuesSuppressed?: boolean;
  }) => (
    <button
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-ambient-cues-suppressed={ambientCuesSuppressed ? "true" : "false"}
      onClick={onOpenAtlas}
    >
      Mock Rainline Atlas
    </button>
  )
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  window.history.replaceState(null, "", "/");
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(STORAGE_BACKUP_KEY);
  window.localStorage.removeItem(USER_SETTINGS_KEY);
});

async function startNewVillage() {
  fireEvent.click(await screen.findByRole("button", { name: "New Village" }));
  return screen.findByRole("button", { name: "Mock Rainline Atlas" });
}

async function continueVillage() {
  fireEvent.click(await screen.findByRole("button", { name: "Continue" }));
  return screen.findByRole("button", { name: "Mock Rainline Atlas" });
}

describe("App atlas wiring", () => {
  it("keeps Light rate labels compact below the soft-cap threshold", () => {
    const game = createInitialGameState(0);

    const { container } = render(
      <ResourceStrip game={game} rates={getRates(game)} />
    );

    expect(container.textContent).toContain("Growth");
    expect(container.textContent).toContain("5/s");
    expect(container.textContent).not.toContain("Effective Light/sec");
    expect(container.textContent).not.toContain("raw 5/s");
  });

  it("splits effective and raw Light rates in the top resource strip above the soft-cap threshold", () => {
    const game = makeSoftCappedRateState();

    const { container } = render(
      <ResourceStrip game={game} rates={getRates(game)} />
    );

    expect(container.textContent).toContain("Effective Light/sec");
    expect(container.textContent).toContain("raw 105/s");
  });

  it("splits effective and raw Light rates in the Greenhouse panel above the soft-cap threshold", () => {
    const game = makeSoftCappedRateState();

    const { container } = render(
      <GreenhousePanel
        game={game}
        objective={getRunObjective(game)}
        onPressGrow={vi.fn()}
        onBuy={vi.fn()}
      />
    );

    expect(container.textContent).toContain("Effective Light/sec");
    expect(container.textContent).toContain("raw 105/s");
  });

  it("keeps the Greenhouse panel single-rate below the soft-cap threshold", () => {
    const game = createInitialGameState(0);

    const { container } = render(
      <GreenhousePanel
        game={game}
        objective={getRunObjective(game)}
        onPressGrow={vi.fn()}
        onBuy={vi.fn()}
      />
    );

    expect(container.textContent).toContain("Production");
    expect(container.textContent).not.toContain("Effective Light/sec");
    expect(container.textContent).not.toContain("raw 5/s");
  });

  it("wires command-console Signal Crew clicks into the controller", async () => {
    window.history.pushState(
      null,
      "",
      "/?commandConsole=1&qaState=command-signal-ready"
    );

    render(<App />);

    fireEvent.click(
      await screen.findByRole("button", { name: "Signal crew - shave 0:05" })
    );

    await waitFor(() =>
      expect(screen.getByLabelText("Lantern Check").textContent).toContain(
        "1/4 checks"
      )
    );
    expect(screen.getByLabelText("Lantern Check").textContent).toContain(
      "0:05 saved"
    );
  });

  it("boots on the title screen before mounting the village shell", async () => {
    render(<App />);

    expect(await screen.findByRole("button", { name: "New Village" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Mock Rainline Atlas" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "New Village" }));

    expect(
      await screen.findByRole("button", { name: "Mock Rainline Atlas" })
    ).toBeTruthy();
  });

  it("opens the atlas from the village callback and closes through the standard panel control", async () => {
    const savedAt = Date.now();
    const state = createInitialGameState(0);
    const saved = {
      ...state,
      world: {
        ...state.world,
        firstRouteId: "market_alley_ruins" as const
      },
      prestige: {
        ...state.prestige,
        lifetimeRouteCompletions: {
          ...state.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        },
        watershed: {
          ...state.prestige.watershed,
          generation: 1,
          lifetimeMarks: 1
        }
      }
    };
    window.localStorage.setItem(STORAGE_KEY, serializeGame(saved, savedAt));

    render(<App />);

    fireEvent.click(await continueVillage());

    const atlas = screen.getByLabelText("World atlas of Neon Village");
    expect(atlas).toBeTruthy();
    expect(within(atlas).getByText("Rainline Commons")).toBeTruthy();
    expect(within(atlas).getByText("The Greenline")).toBeTruthy();
    expect(within(atlas).getByText("Market Alley Ruins")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Close panel" }));

    expect(screen.queryByLabelText("World atlas of Neon Village")).toBeNull();
  });

  it("opens the first-route picker from the canonical objective action", async () => {
    const savedAt = Date.now();
    const state = createInitialGameState(0);
    const saved = {
      ...state,
      world: {
        ...state.world,
        firstRouteId: null
      },
      prestige: {
        ...state.prestige,
        lifetimeRouteCompletions: {
          ...state.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        },
        watershed: {
          ...state.prestige.watershed,
          generation: 1,
          lifetimeMarks: 1
        }
      }
    };
    window.localStorage.setItem(STORAGE_KEY, serializeGame(saved, savedAt));

    render(<App />);

    await continueVillage();
    fireEvent.click(screen.getByRole("button", { name: "Pick first route" }));

    expect(screen.getByRole("dialog", { name: "Pick your first route" }))
      .toBeTruthy();
    expect(screen.getByRole("button", { name: /Market Alley Ruins/ }))
      .toBeTruthy();
  });

  it("mounts a drop reveal card when the locker reveal event fires", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      serializeGame(
        makeShellReadyState({
          drops: {
            inventory: [makeDrop(1, "drop.silt_glass", "common", 2)]
          }
        }),
        Date.now()
      )
    );

    render(<App />);

    await continueVillage();
    fireEvent.click(screen.getByRole("button", { name: /Gate/ }));

    const stack = await screen.findByLabelText("Reveal cards");
    expect(within(stack).getByText("Silt Glass")).toBeTruthy();
    expect(
      within(stack).getByText(
        "Clouded canal glass makes faded salvage marks easier to trust."
      )
    ).toBeTruthy();
    expect(
      within(stack)
        .getByLabelText("common drop reveal: Silt Glass")
        .getAttribute("data-card-type")
    ).toBe("drop");
    expect(screen.getByText("the locker brought something back.")).toBeTruthy();
    expect(
      screen
        .getByText("the locker brought something back.")
        .closest('[data-region="notification-toast"]')
        ?.getAttribute("data-audio-cue-key")
    ).toBe("sfx_drop_reveal");
  });

  it("mounts a companion reveal card when the habitat reveal event fires", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      serializeGame(
        makeShellReadyState({
          companions: {
            inventory: [makeCompanion(1, "companion.rowan_sprout")]
          }
        }),
        Date.now()
      )
    );

    render(<App />);

    await continueVillage();
    const quickbar = screen.getByRole("navigation", { name: "Quick access" });
    fireEvent.click(
      within(quickbar).getByRole("button", { name: "Glowhouse" })
    );

    const stack = await screen.findByLabelText("Reveal cards");
    expect(within(stack).getByText("Rowan Sprout")).toBeTruthy();
    expect(
      within(stack).getByText(
        "A leaf-bright visitor that keeps returning to warm rows."
      )
    ).toBeTruthy();
    expect(
      within(stack)
        .getByLabelText("common companion reveal: Rowan Sprout")
        .getAttribute("data-card-type")
    ).toBe("companion");
    expect(screen.getByText("the habitat has a new resident.")).toBeTruthy();
    expect(
      screen
        .getByText("the habitat has a new resident.")
        .closest('[data-region="notification-toast"]')
        ?.getAttribute("data-audio-cue-key")
    ).toBe("sfx_companion_reveal");
  });

  it("mounts a Sister scenelet and toast when recognition is filed", async () => {
    const base = makeShellReadyState();
    const saved: GameState = {
      ...base,
      world: {
        ...base.world,
        firstRouteId: "market_alley_ruins"
      },
      discoveries: ["market_alley_ruins"],
      prestige: {
        ...base.prestige,
        lifetimeRouteCompletions: {
          ...base.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        },
        watershed: {
          ...base.prestige.watershed,
          generation: 1,
          lifetimeMarks: 1,
          sealLevels: {
            ...base.prestige.watershed.sealLevels,
            rows_under_glass: 1
          }
        }
      }
    };
    window.localStorage.setItem(STORAGE_KEY, serializeGame(saved, Date.now()));

    render(<App />);

    fireEvent.click(await continueVillage());
    const sisterCallout = await screen.findByLabelText(
      "Sister Recognition Chain"
    );
    fireEvent.click(
      within(sisterCallout).getByRole("button", { name: "File recognition" })
    );

    const scenelet = await screen.findByLabelText(
      "Sister-Chain Anchor Scenelet - Watershed Recognition Moment"
    );
    expect(scenelet.getAttribute("data-scene-id")).toBe(
      "sister.dock_first_watershed"
    );
    expect(scenelet.getAttribute("data-trigger-type")).toBe(
      "first_watershed_seal"
    );
    expect(scenelet.getAttribute("data-scenelet-state")).toBe("canonical");
    expect(scenelet.querySelector('[data-region="sister-silhouette"]'))
      .toBeTruthy();
    expect(scenelet.querySelector('[data-region="sister-lantern"]')).toBeTruthy();

    const toast = screen
      .getByText("the dock raised a lantern.")
      .closest('[data-region="notification-toast"]');
    expect(toast?.getAttribute("data-toast-type")).toBe("sister");
    expect(toast?.getAttribute("data-audio-cue-key")).toBe(
      "sfx_sister_recognition"
    );
    await waitFor(() => {
      expect(
        document.querySelector(
          '[data-sister-scene-id="sister.dock_first_watershed"][data-sister-scene-status="seen"]'
        )
      ).toBeTruthy();
    });
  });

  it("mounts evidence toasts when Atlas evidence and postcards are filed", async () => {
    const base = makeShellReadyState();
    const saved: GameState = {
      ...base,
      world: {
        ...base.world,
        firstRouteId: "market_alley_ruins"
      },
      discoveries: ["market_alley_ruins"],
      worldEvidence: {
        ...base.worldEvidence,
        discoveredEvidenceIds: ["evidence.market_alley_terraces"],
        discoveredPostcardIds: ["destination_postcard_market_alley_terraces"],
        lastRevealPostcardId: "destination_postcard_market_alley_terraces"
      },
      prestige: {
        ...base.prestige,
        lifetimeRouteCompletions: {
          ...base.prestige.lifetimeRouteCompletions,
          market_alley_ruins: 1
        }
      }
    };
    window.localStorage.setItem(STORAGE_KEY, serializeGame(saved, Date.now()));

    render(<App />);

    fireEvent.click(await continueVillage());
    await screen.findByLabelText("Atlas Evidence Ledger");
    const evidenceRow = document.querySelector<HTMLElement>(
      '[data-evidence-id="evidence.market_alley_terraces"][data-evidence-status="new"]'
    );
    expect(evidenceRow).toBeTruthy();
    fireEvent.click(evidenceRow!.querySelector("button")!);

    const evidenceToast = screen
      .getByText("the atlas filed a new proof.")
      .closest('[data-region="notification-toast"]');
    expect(evidenceToast?.getAttribute("data-toast-type")).toBe("evidence");
    expect(evidenceToast?.hasAttribute("data-audio-cue-key")).toBe(false);

    const postcardRow = document.querySelector<HTMLElement>(
      '[data-postcard-id="destination_postcard_market_alley_terraces"]'
    );
    expect(postcardRow).toBeTruthy();
    fireEvent.click(postcardRow!.querySelector("button")!);

    const postcardToast = screen
      .getByText("the atlas pinned a route postcard.")
      .closest('[data-region="notification-toast"]');
    expect(postcardToast?.getAttribute("data-toast-type")).toBe("evidence");
    expect(postcardToast?.hasAttribute("data-audio-cue-key")).toBe(false);
  });

  it("persists reduced-motion settings and passes them to the village renderer", async () => {
    render(<App />);

    fireEvent.click(await screen.findByRole("button", { name: "Settings" }));
    fireEvent.click(screen.getByLabelText(/Reduced Motion/));
    fireEvent.click(screen.getByRole("button", { name: "New Village" }));

    expect(
      (await screen.findByRole("button", {
        name: "Mock Rainline Atlas"
      })).getAttribute("data-reduced-motion")
    ).toBe("true");
    expect(JSON.parse(window.localStorage.getItem(USER_SETTINGS_KEY) ?? "{}"))
      .toMatchObject({ reducedMotion: true });
  });

  it("renders audio controls in settings and wires them to the audio engine", async () => {
    render(<App />);

    fireEvent.click(await screen.findByRole("button", { name: "Settings" }));

    const audioToggle = screen.getByLabelText("Audio");
    fireEvent.click(audioToggle);

    expect(audioEngineMocks.setAudioEnabled).toHaveBeenCalledWith(false);

    const masterSlider = screen.getByLabelText("Master");
    fireEvent.change(masterSlider, { target: { value: "42" } });

    expect(audioEngineMocks.setMasterVolume).toHaveBeenCalledWith(42);
    expect(JSON.parse(window.localStorage.getItem(USER_SETTINGS_KEY) ?? "{}"))
      .toMatchObject({ audioEnabled: false, masterVolume: 42 });
  });

  it("loads persisted audio settings into the engine and settings UI", async () => {
    window.localStorage.setItem(
      USER_SETTINGS_KEY,
      JSON.stringify({
        reducedMotion: false,
        ceremonyVideo: true,
        audioEnabled: false,
        masterVolume: 42,
        musicVolume: 33,
        sfxVolume: 91
      })
    );

    render(<App />);

    expect(audioEngineMocks.setAudioEnabled).toHaveBeenCalledWith(false);
    expect(audioEngineMocks.setMasterVolume).toHaveBeenCalledWith(42);

    fireEvent.click(await screen.findByRole("button", { name: "Settings" }));

    expect(screen.getByLabelText("Audio").getAttribute("checked")).toBeNull();
    expect(screen.getByLabelText("Master").getAttribute("value")).toBe("42");
  });

  it("shows local achievement progress from the settings menu", async () => {
    const savedAt = Date.now();
    const state = {
      ...createInitialGameState(0),
      expeditionCount: 1
    };
    window.localStorage.setItem(STORAGE_KEY, serializeGame(state, savedAt));

    render(<App />);

    await continueVillage();
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));

    const achievements = screen.getByLabelText("Achievements");
    expect(achievements.textContent).toContain("1/12");
    expect(achievements.textContent).toContain("Crew Home Dry");
    expect(achievements.textContent).toContain("Earned");
  });

  it("suppresses village ambient cue bursts while confirmation modals are open", async () => {
    render(<App />);

    const village = await startNewVillage();
    expect(village.getAttribute("data-ambient-cues-suppressed")).toBe("false");

    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name: /New Game/ }));

    expect(
      screen
        .getByRole("button", { name: "Mock Rainline Atlas" })
        .getAttribute("data-ambient-cues-suppressed")
    ).toBe("true");
  });

  it("fires the center-stage core action hotspot", async () => {
    const saved = {
      ...makeShellReadyState(),
      resources: {
        ...makeShellReadyState().resources,
        biomass: 1_000,
        parts: 0,
        supplies: 0
      }
    };
    window.localStorage.setItem(STORAGE_KEY, serializeGame(saved, Date.now()));

    render(<App />);

    await continueVillage();
    const convertHotspot = document.querySelector<HTMLButtonElement>(
      '.core-action-hotspot[data-action="convert"]'
    );
    expect(convertHotspot).toBeTruthy();

    fireEvent.click(convertHotspot!);

    await waitFor(() => {
      expect(
        document.querySelector('.core-action-hotspot[data-action="pack"]')
      ).toBeTruthy();
    });
  });
});

function makeShellReadyState({
  drops,
  companions
}: {
  readonly drops?: { readonly inventory: DropInstance[] };
  readonly companions?: { readonly inventory: CompanionInstance[] };
} = {}): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    buildings: Object.fromEntries(
      Object.entries(state.buildings).map(([buildingId, building]) => [
        buildingId,
        {
          ...building,
          visited: true,
          quickbarAvailable: true
        }
      ])
    ) as GameState["buildings"],
    onboarding: {
      ...state.onboarding,
      firstActionAt: {
        greenhouse: 1,
        workshop: 1,
        expedition_gate: 1,
        project_board: 1
      },
      viewedPanelIds: [
        "greenhouse",
        "workshop",
        "expedition_gate",
        "project_board"
      ]
    },
    drops: drops
      ? {
          ...state.drops,
          unlocked: true,
          inventory: drops.inventory,
          discoveredDefs: Array.from(
            new Set(drops.inventory.map((drop) => drop.defId))
          ),
          nextInstanceId: drops.inventory.length + 1
        }
      : state.drops,
    companions: companions
      ? {
          ...state.companions,
          unlocked: true,
          inventory: companions.inventory,
          discoveredDefs: Array.from(
            new Set(companions.inventory.map((item) => item.defId))
          ),
          nextInstanceId: companions.inventory.length + 1
        }
      : state.companions
  };
}

function makeSoftCappedRateState(): GameState {
  const state = createInitialGameState(0);
  return {
    ...state,
    resources: {
      ...state.resources,
      biomass: 200_000_000
    },
    upgrades: {
      ...state.upgrades,
      better_grow_lights: 100
    }
  };
}

function makeDrop(
  instanceId: number,
  defId: string,
  rarity: DropInstance["rolledRarity"],
  value: number
): DropInstance {
  return {
    instanceId,
    defId,
    rolledRarity: rarity,
    rolledModifierValue: value,
    refinementLevel: 0,
    acquiredAt: instanceId * 100,
    acquiredRoute: "market_alley_ruins"
  };
}

function makeCompanion(
  instanceId: number,
  defId: string
): CompanionInstance {
  return {
    instanceId,
    defId,
    bondXp: 0,
    bondLevel: 0,
    discoveredAt: instanceId * 100,
    discoveredFromRoute: "market_alley_ruins",
    lastBondedAt: null
  };
}

describe("route return summary parsing", () => {
  const nextObjective: RunObjective = {
    id: "complete_project",
    title: "Build Patch Glowhouse Skylights",
    description: "Spend the Flooded Server Farm haul on the first village project.",
    status: "active",
    priority: 1,
    actionLabel: "Open Project Board",
    targetPanel: "project_board"
  };

  it("parses the crew-return notification contract into a focused summary", () => {
    const summary = getLatestRouteReturnSummary(
      [
        "Achievement unlocked: Crew Home Dry",
        "Crew returned from Flooded Server Farm: +46 scrap, +4 route data, +1 blueprint. Miri stamps the map before anyone can call it luck.",
        "First clear of Flooded Server Farm: +10 scrap, +2 route data, +1 blueprint.",
        "Recovered intel: Server tank labels connect the farm to Canal Relay Rooftops.",
        "Project Board can now build Patch Glowhouse Skylights."
      ],
      nextObjective
    );

    expect(summary).toMatchObject({
      routeName: "Flooded Server Farm",
      rewardLine:
        "+46 scrap, +4 route data, +1 blueprint. Miri stamps the map before anyone can call it luck.",
      firstClear: true,
      nextTitle: "Build Patch Glowhouse Skylights",
      nextActionLabel: "Open Project Board",
      nextPanel: "project_board"
    });
    expect(summary?.notes).toEqual([
      "First clear of Flooded Server Farm: +10 scrap, +2 route data, +1 blueprint.",
      "Recovered intel: Server tank labels connect the farm to Canal Relay Rooftops.",
      "Project Board can now build Patch Glowhouse Skylights."
    ]);
  });

  it("adds route-project causality when the next objective targets a route for a project", () => {
    const summary = getLatestRouteReturnSummary(
      [
        "Crew returned from Market Alley Ruins: +28 scrap, +1 route data.",
        "First clear of Market Alley Ruins: +20 scrap, +1 route data.",
        "Recovered intel: Dry stair marks point toward Flooded Server Farm."
      ],
      {
        ...nextObjective,
        id: "craft_parts",
        title: "Press parts for Skylights",
        actionLabel: "Press parts",
        targetPanel: "workshop",
        targetRouteId: "flooded_server_farm",
        targetProjectId: "patch-glowhouse-skylights"
      }
    );

    expect(summary?.notes[0]).toBe(
      "Route link: Market Alley Ruins points to Flooded Server Farm for Skylights."
    );
    expect(summary?.key).toContain(
      "Route link: Market Alley Ruins points to Flooded Server Farm for Skylights."
    );
  });

  it("uses the selected route for route-project causality during command-console handoff renders", () => {
    const summary = getLatestRouteReturnSummary(
      [
        "Crew returned from Market Alley Ruins: +28 scrap, +1 route data.",
        "First clear of Market Alley Ruins: +20 scrap, +1 route data."
      ],
      {
        ...nextObjective,
        id: "craft_parts",
        title: "Press parts for Skylights",
        actionLabel: "Press parts",
        targetPanel: "workshop",
        targetRouteId: undefined,
        targetProjectId: "patch-glowhouse-skylights"
      },
      "flooded_server_farm"
    );

    expect(summary?.notes[0]).toBe(
      "Route link: Market Alley Ruins points to Flooded Server Farm for Skylights."
    );
  });

  it("keeps departure notifications out of return summaries", () => {
    const summary = getLatestRouteReturnSummary(
      [
        "Crew returned from Old Arcology Door: +90 scrap, +4 route data, +1 blueprint.",
        "Recovered intel: Arcology patrol rhythm proves the door can anchor a Major Expedition.",
        "Old Arcology Door crew rolled out through the blue gate."
      ],
      nextObjective
    );

    expect(summary?.notes).toEqual([
      "Recovered intel: Arcology patrol rhythm proves the door can anchor a Major Expedition."
    ]);
    expect(summary?.key).not.toContain("rolled out");
  });

  it("includes deterministic route finds in the return summary", () => {
    const completed = finishExpedition(
      createInitialGameState(),
      "flooded_server_farm",
      44
    );
    const summary = getLatestRouteReturnSummary(
      completed.notifications,
      nextObjective
    );

    expect(summary?.notes).toEqual(
      expect.arrayContaining([
        expect.stringMatching(
          /^Route find: .+ - (Common|Uncommon) (Lens|Kit|Charm), \+/
        )
      ])
    );
    expect(summary?.key).toContain("Route find:");
    expect(
      summary?.notes.some((note) =>
        note.startsWith("First clear of Flooded Server Farm:")
      )
    ).toBe(true);
    expect(
      summary?.notes.some((note) =>
        note.startsWith("Recovered intel: Server tank labels connect the farm")
      )
    ).toBe(true);
  });

  it("returns null when no crew-return notification is present", () => {
    expect(
      getLatestRouteReturnSummary(
        ["First clear of Flooded Server Farm: +10 scrap."],
        nextObjective
      )
    ).toBeNull();
  });
});
