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
