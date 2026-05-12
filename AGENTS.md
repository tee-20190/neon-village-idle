# AGENTS.md

## Project identity

This is a browser-based cozy cyberpunk idle/simulation game.

The game combines:
- a small walkable pixel village
- deterministic idle/sim progression
- React dashboard panels
- expedition-based progression
- prestige framed as a major expedition

The village is for vibe, discovery, NPCs, and attachment.
The UI panels are for optimization and power-user control.

## Branching

Work directly on `main`. No feature branches, no `codex/*` branches. Commit to `main` and push. The solo dev + GPT review loop reads from `main`; side branches hide work.

## AI team operating model

For cross-model work, read `docs/AI_TEAM_OPERATING_MODEL.md`. Codex is the team lead, repo-truth gate, task dispatcher, implementation owner, and final verifier. The user manually bridges external systems when Codex asks. GPT 5.5 Pro Extended, Claude Opus 4.7 / Claude Code, Claude.ai Design, and Gemini / Google AI Studio are specialized collaborators whose outputs are inputs, not authority.

## Architecture rules

Keep these layers separate:

1. Simulation core
- Pure TypeScript.
- No React imports.
- No Phaser imports.
- No DOM access.
- Responsible for resources, ticks, upgrades, expeditions, prestige, save/load, and offline progress.

2. Village renderer
- Phaser.
- Responsible for player movement, village scene, interactables, prompts, and ambient visuals.
- Should not own core progression math.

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

## Visual asset authorship

When the user asks you to author prompts for visual asset generation (buildings, routes, icons, portraits, maps, signage, video loops, ceremony heroes, etc.), read **`visuals/CODEX_PROMPT_AUTHOR_BRIEF.md`** before authoring. That brief is the operating manual: locked palette, light recipe, tone anchors, text policy, 15-point self-grading checklist, tier-1 watchlist, per-asset-class playbook, tool selection matrix (GPT-Image-2 / Nano Banana 2 / Veo 3.1 — Imagen is deprecated), prompt anatomy, common failure modes.

You do not generate images. You author prompts. The user runs them through the tools by hand. Claude evaluates output against the 15-point checklist.

Every prompt you author ends with a handoff block (`TOOL: …`, `SELF-GRADE: …`, `PREDICTED FAILURE MODE: …`, `NEGATIVE INSURANCE: …`) — this is non-negotiable.

## Scope control

Do not implement unless explicitly requested:
- combat
- equipment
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
