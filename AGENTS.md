# AGENTS.md

## Project identity

This is a browser-based NGU-tier endless-ascension idle/simulation game wrapped in a vertical-mystery shell.

The public game title is **What Turns Above**. Neon Village is an internal project codename.

## Primary roadmap

The most important project document is:

`docs/research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md`

Treat it as the canonical WTA roadmap, identity contract, design guide, and
implementation checklist. Future planning, slice ranking, and roadmap status
should update that file first unless the user explicitly names a different
source of truth.

The game combines:
- a menu-heavy React optimizer surface
- an ambient Gearwell / The Works backdrop
- deterministic idle/sim progression
- dense ledger and dashboard panels
- expedition-based progression
- prestige framed as a major expedition
- non-combat equipment, automation, and challenge depth through narrow slice specs

The Works / Gearwell visual layer is for atmosphere, progression readability, mystery, and attachment.
The React ledger panels are for optimization and power-user control.

## Current official build

As of 2026-05-24, the official playable state of the game is the combined
**What Turns Above** prototype on `main`, accepted through
`8542fee Fix route loop refinery active pacing`.

- The default runtime loads `src/reimagined/App.tsx` from `src/main.tsx`.
- The previous app shell remains available only as a legacy reference through
  `?legacy=1`.
- Treat `docs/research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md`
  as the current roadmap and design guide. Treat
  `docs/COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md` as the playable baseline
  record for what the game is now.
- Older B5, command-console, walking-hub, and live-link docs remain useful
  history/reference, but they are not the active baseline unless the user
  explicitly reopens them.
- The immediate gate is high-volume Antigravity / Gemini 3.5 Flash surrogate
  first-cycle playtesting against the combined prototype, using
  `docs/research/ANTIGRAVITY_FIRST_CYCLE_SURROGATE_PROTOCOL_2026_05_22.md`,
  followed by Codex-verified focused feel, balance, readability, and UX fixes.
  Treat this as repeated blind-player friction evidence, not proof of human fun.
  Real human playtest evidence remains stronger when available.

## Branching

Default to `main` for ordinary Codex implementation and for GPT 5.5 Pro Extended review loops, because GPT's repo connector reads `main`.

Short-lived branches or PRs are allowed when they materially improve review, isolation, or tooling: for example Claude Code `/ultrareview`, PR-based review, risky multi-file experiments, or work that should not hit `main` until verified. Keep those branches narrow, merge back to `main` quickly, and make sure any GPT-facing prompt either waits until `main` is updated or explicitly includes the branch diff/context.

## AI team operating model

For cross-model work, read `docs/AI_TEAM_OPERATING_MODEL.md`. Codex, GPT 5.5 Pro Extended, Claude Opus 4.7 / Claude Code, Claude.ai Design, and Gemini / Google AI Studio start as peer collaborators. No model wins by role. Claims win by evidence freshness, repo visibility, reproducibility, tests, browser proof, and alignment with the active playtest gate. Codex usually performs local edits and verification because it has the current filesystem, shell, test, build, and browser access, not because its judgment is inherently higher authority. The user manually bridges external systems when useful.

## Codex execution contract

Read `docs/CODEX_EXECUTION_CONTRACT.md` for every serious implementation, audit, review, or unattended `/goal` run. It is the project-level proof contract: repo truth first, dirty-tree consolidation first, ranked local gaps, explicit iteration floors for unattended runs, mandatory browser/visual/live-link proof when relevant, and source-of-truth doc updates when behavior or gates change.

The short version: Codex is not just a code writer here. Codex is responsible for proving the work against the current repo, tests, browser/runtime evidence, deployment evidence when relevant, and the active playtest gate.

## Architecture rules

Keep these layers separate:

1. Simulation core
- Pure TypeScript.
- No React imports.
- No Phaser imports.
- No DOM access.
- Responsible for resources, ticks, upgrades, expeditions, prestige, save/load, and offline progress.

2. Ambient backdrop renderer
- Phaser.
- Responsible for decorative/ambient backdrop presentation, state-reactive atmosphere, and reduced-motion-safe visual feedback behind the React menu surfaces.
- Should not own player movement, primary navigation, interactables, prompts, or core progression math.

3. UI layer
- React.
- Responsible for HUD, panels, quickbar, map, notifications, and dashboards.
- Should call simulation actions instead of duplicating game logic.

## Engineering conventions

- Prefer small, readable files.
- Keep formulas in sim/formulas.ts or content config.
- Keep content data separate from engine logic.
- Use TypeScript types for game state and content definitions.
- Make randomness deterministic or injectable where tests need stability.
- Do not introduce large new dependencies without explaining why.
- Avoid hidden state in React or Phaser that should belong to GameState.

## Testing

Use Vitest for simulation tests.

Prioritize tests for:
- tick/progression
- resource production
- conversions
- upgrades
- expeditions
- save/load
- offline progress
- prestige

Avoid brittle visual tests for Phaser unless explicitly requested.

## Browser verification

For UI work, prefer the Codex in-app browser when practical.

- Use the Browser Use skill before browser work.
- If no browser tool is directly visible, discover `node_repl js` with tool search.
- Bootstrap Browser Use through `browser-client.mjs` with the `iab` backend.
- Reuse the same in-app `tab` binding after bootstrap instead of opening unrelated browser surfaces.
- This Vite app normally serves at `http://127.0.0.1:5173/` with `npm.cmd run dev`.
- When the app is already running, navigate the in-app browser to `http://127.0.0.1:5173/` and verify with a DOM snapshot, screenshot, or console logs as appropriate.
- Fall back to terminal Playwright only after the in-app browser path or Node REPL tool is unavailable.

For public/live-link gates, localhost proof is not enough. Use the Vercel deployment surface when available, inspect build/deployment status, and smoke the deployed public URL.

For visual or layout work, run `npm.cmd run visual:qa` and inspect the generated report/screenshots. Treat `visual:qa` as a measurable floor before human taste or playtest judgment.

## Visual asset authorship

When the user asks you to author prompts for visual asset generation (buildings, routes, icons, portraits, maps, signage, video loops, ceremony heroes, etc.), read **`visuals/CODEX_PROMPT_AUTHOR_BRIEF.md`** before authoring. That brief is the operating manual: locked palette, light recipe, tone anchors, text policy, 15-point self-grading checklist, tier-1 watchlist, per-asset-class playbook, tool selection matrix (GPT-Image-2 / Nano Banana 2 / Veo 3.1 — Imagen is deprecated), prompt anatomy, common failure modes.

You do not generate images. You author prompts. The user runs them through the tools by hand. Claude evaluates output against the 15-point checklist.

Every prompt you author ends with a handoff block (`TOOL: …`, `SELF-GRADE: …`, `PREDICTED FAILURE MODE: …`, `NEGATIVE INSURANCE: …`) — this is non-negotiable.

## Scope control

Explicitly reopened by the user on 2026-05-17 for the Path B NGU-depth pivot:
non-combat optimizer equipment/loadouts, BigNumber-scale investigation, automation
scripting, deep challenge layers, and additional optimizer resources. Implement
these only through narrow slice specs under `docs/CREATIVE_DIRECTION_2026_05_17.md`.

Do not implement unless explicitly requested:
- combat
- combat equipment / weapon gear
- large world map
- many NPCs
- relationship systems
- market simulation
- backend
- accounts
- cloud saves
- Steam integration
- multiplayer

## Done means

For each task, report:
- files changed
- commands run
- tests passed/failed
- behavior implemented
- known risks or limitations
- recommended next step
