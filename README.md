# What Turns Above

Browser-based NGU-tier endless-ascension idle/simulation game wrapped in a
vertical Gearwell mystery shell. Neon Village is the internal project codename.

As of 2026-05-22, the official current game state is the combined playable
prototype on branch `codex/combined-fullgame-synthesis-2026-05-21`, commits
through `b909f55 Stabilize next action guidance`.

The default build now opens the reimagined What Turns Above app:

- React menu-heavy optimizer surface.
- The Works / Gearwell SVG stage with manual crank hotspot.
- Immediate Scrap clicker loop with early Power sparks.
- Fixer jobs, upgrades, drops, equipment, and loadout frames.
- Routes, Height, Insight, Workshop projects, and global rig frames.
- Refinery, Light, Charge, Cogs, Major Expedition prestige, and perks.
- Offline progress, legacy save migration, reduced motion settings, and Stats.

The older app shell remains available for reference at `?legacy=1`; it is no
longer the official default experience.

Current-state details live in
`docs/COMBINED_PROTOTYPE_SYNTHESIS_2026_05_21.md`.

## Run

```bash
npm.cmd install
npm.cmd run dev
```

Open `http://127.0.0.1:5173/`.

## Verify

```bash
npm.cmd run test -- src/reimagined --run
npm.cmd run test
npm.cmd run build
npm.cmd run visual:qa:reimagined
```

## Structure

- `src/reimagined/`: official current What Turns Above prototype.
- `src/reimagined/sim/`: pure TypeScript simulation core for the combined
  prototype.
- `src/main.tsx`: mounts the reimagined app by default; `?legacy=1` mounts the
  older app.
- `src/App.tsx`, `src/sim/`, `src/ui/`, `src/village/`: legacy/reference app
  surfaces retained for production visual QA and historical continuity.
- `scripts/visual-qa-reimagined.ts`: visual QA matrix for the official combined
  prototype.
- `scripts/visual-qa.ts`: legacy production visual QA matrix through `?legacy=1`.

The next useful milestone is a human first-cycle playtest against the combined
prototype, followed by targeted feel, balance, readability, and UX fixes.
