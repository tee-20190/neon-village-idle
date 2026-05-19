import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import {
  advanceGame,
  createInitialGameState,
  equipGearwellItem,
  pressureAssistBiomassToParts,
  startExpedition,
  upgradePumphouseValve
} from "../src/sim/core";
import type { GameState, ResourceBag, RouteId } from "../src/sim/types";
import { createInterlockProofSnapshot } from "../src/ui/interlockProofSnapshot";

const OUTPUT_DIR = resolve(process.cwd(), "test-results/interlock-proof");
const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const SIXTY_MINUTES_MS = 60 * 60 * 1000;

export async function writeInterlockLedgerSnapshots(
  outputDir = OUTPUT_DIR
): Promise<string[]> {
  await mkdir(outputDir, { recursive: true });
  const captures: Array<{
    readonly filename: string;
    readonly state: GameState;
    readonly selectedRoute: RouteId;
    readonly label: string;
  }> = [
    {
      filename: "ledger-15m.json",
      state: buildFifteenMinuteState(),
      selectedRoute: "market_alley_ruins",
      label: "simulated-15m"
    },
    {
      filename: "ledger-60m.json",
      state: buildSixtyMinuteState(),
      selectedRoute: "market_alley_ruins",
      label: "simulated-60m"
    }
  ];

  const written: string[] = [];
  for (const capture of captures) {
    const outputPath = resolve(outputDir, capture.filename);
    const snapshot = createInterlockProofSnapshot(
      capture.state,
      capture.selectedRoute,
      capture.label
    );
    await writeFile(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`);
    written.push(outputPath);
  }
  return written;
}

function buildFifteenMinuteState(): GameState {
  let state = withResources(createInitialGameState(0), {
    biomass: 2_000,
    parts: 8,
    supplies: 6
  });
  state = runRouteReturn(state, "market_alley_ruins");
  state = pressureAssistBiomassToParts(state, 1);
  return advanceToElapsed(state, FIFTEEN_MINUTES_MS);
}

function buildSixtyMinuteState(): GameState {
  let state = withResources(createInitialGameState(0), {
    biomass: 5_000,
    parts: 20,
    supplies: 12
  });
  state = runRouteReturn(state, "market_alley_ruins");
  state = runRouteReturn(state, "market_alley_ruins");
  state = runRouteReturn(state, "market_alley_ruins");
  state = upgradePumphouseValve(state);
  state = runRouteReturn(state, "market_alley_ruins");
  state = pressureAssistBiomassToParts(state, 1);
  state = equipGearwellItem(state, 2);
  return advanceToElapsed(state, SIXTY_MINUTES_MS);
}

function withResources(
  state: GameState,
  resources: Partial<ResourceBag>
): GameState {
  return {
    ...state,
    resources: {
      ...state.resources,
      ...resources
    }
  };
}

function runRouteReturn(state: GameState, routeId: RouteId): GameState {
  const running = startExpedition(state, routeId);
  if (!running.expedition.active) {
    throw new Error(`Could not start deterministic route ${routeId}.`);
  }
  return advanceGame(running, running.expedition.durationMs);
}

function advanceToElapsed(state: GameState, targetElapsedMs: number): GameState {
  if (state.totalElapsedMs >= targetElapsedMs) return state;
  return advanceGame(state, targetElapsedMs - state.totalElapsedMs);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeInterlockLedgerSnapshots()
    .then((paths) => {
      console.log(
        JSON.stringify(
          {
            outputDir: OUTPUT_DIR,
            snapshots: paths
          },
          null,
          2
        )
      );
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.stack ?? error.message : error);
      process.exitCode = 1;
    });
}
