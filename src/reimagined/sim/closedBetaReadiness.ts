import { CURRENT_SCHEMA } from "./engine";
import type { GameState } from "./types";

export interface ClosedBetaReadinessRow {
  id: string;
  label: string;
  status: "ready" | "blocked" | "external";
  detail: string;
  proof: string;
}

export function deriveClosedBetaReadinessRows(state: GameState): ClosedBetaReadinessRow[] {
  const hasFirstMajorProof = state.ascension.count > 0 || state.activePanel === "ascend";
  return [
    {
      id: "local_save_migration",
      label: "Local save and migration",
      status: "ready",
      detail: `Schema v${CURRENT_SCHEMA} migrates missing display settings and keeps saves local.`,
      proof: `WTA local save slot; current state v${state.v}.`
    },
    {
      id: "first_major_expedition",
      label: "First Major Expedition",
      status: hasFirstMajorProof ? "ready" : "blocked",
      detail: hasFirstMajorProof
        ? "Preview and completion proof can name kept, lost, converted, and remembered state."
        : "Needs an Expedition-ready or post-Expedition state to show the ceremony proof.",
      proof: `Ascensions ${state.ascension.count}; Turns Above ${state.ascension.turns}.`
    },
    {
      id: "local_qa",
      label: "Local QA instrumentation",
      status: "ready",
      detail: "Visual QA states cover desktop, narrow desktop, tablet, and 390x844 mobile.",
      proof: "scripts/visual-qa-reimagined.ts includes closed-beta, quiet, and capture states."
    },
    {
      id: "public_live_link",
      label: "Public live-link smoke",
      status: "external",
      detail: "Closed-beta claim still needs a deployed URL smoke test; localhost proof is not enough.",
      proof: "No deployment URL is created by this repo-local run."
    },
    {
      id: "final_assets",
      label: "Final asset pass",
      status: "external",
      detail: "Audio, video, and generated image assets remain hook-ready but manually authored.",
      proof: "Repo exposes cue keys and visual states without pretending final assets exist."
    },
    {
      id: "human_playtest",
      label: "Human playtest",
      status: "external",
      detail: "Surrogate and automated proof cannot prove fun, comprehension, or pacing by themselves.",
      proof: "Closed beta needs real blind-player notes after this local proof pass."
    }
  ];
}
