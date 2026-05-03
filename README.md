# Neon Village Idle

A thin vertical slice prototype for a cozy cyberpunk idle/simulation game. The
working identity is documented in `DESIGN.md`.

The current build proves the first loop:

- Walkable Phaser village with clickable buildings.
- React UI panels for the idle systems.
- Quickbar/map access after buildings are visited.
- Deterministic TypeScript simulation core separate from rendering.
- Biomass production, workshop conversion into parts/supplies, upgrades, timed expeditions, scrap/route-data/blueprint rewards, local saves, offline progress, and one prestige-style major expedition.

## Run

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

## Verify

```bash
npm test
npm run build
```

## Structure

- `src/sim/`: simulation core. Pure game state, balance, deterministic ticks,
  production, conversions, expeditions, prestige, and save serialization. This
  layer has no React, Phaser, DOM, or `localStorage` access.
- `src/village/`: village renderer. Phaser canvas scene for the walkable hub,
  building interactables, NPC, ambient rain, prompts, and visual state mapping.
- `src/ui/`: UI/controller layer. React-facing game controller and browser
  persistence adapter.
- `src/App.tsx`: React panels, quickbar, map, notifications, save/load buttons,
  and prestige screen wired through the controller.

The next useful milestone is documented in `NEXT_PLAN.md`: make the existing
first run, first major expedition, and first return impossible to misunderstand,
then deepen only the village/project/expedition systems that already work.
