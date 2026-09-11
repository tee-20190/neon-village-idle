# What Turns Above

A browser-based, non-combat incremental game about restoring a vast mechanism.
Players gather resources, equip production rigs, send expeditions, and reinvest
prestige rewards in the next cycle. **Neon Village** is the repository's internal
codename.

**Status: playable development prototype.** The current React build implements
production, routes, equipment, conversion, and prestige, but its first cycle is
intentionally compressed. Full-game pacing, long-term retention, and human fun
remain unverified. This is an engineering project in active iteration, not a
finished commercial game or a demonstrated endless-content experience.

![Loadout panel showing an equipment recommendation and saved frames](docs/images/loadout-prototype.png)

Current client at 1440×900, captured 2026-09-11 using the seeded `loadout` QA
state. The recommendation shows a Scrap modifier change from ×1.22 to ×1.59;
this is a reproducible test state, not a completed human playthrough.

## Run locally

Use Node.js 22.12 or newer and npm (`.nvmrc` selects Node 22, as CI does).
From the repository root:

```sh
npm ci
npm run dev -- --strictPort
```

Open <http://127.0.0.1:5173/>. On Windows PowerShell, use `npm.cmd` if execution
policy prevents `npm` from running. Stop the server with Ctrl+C. If port 5173 is
occupied, add `--port 5174` and use the corresponding URL.

No API keys, accounts, backend, or environment file are required for the current
browser game. Progress is stored in this browser's local storage; it does not
follow you between devices or origins. Use a separate browser profile for a
fresh-start evaluation without disturbing your existing save.

Start with manual resource production, buy an upgrade, then inspect the route
requirements and equipment choices as they unlock. The intended loop is:
**wall → diagnosis → build change → visible proof → remembered advantage**.
A Major Expedition resets part of the run and awards persistent advantages.

For a local production build:

```sh
npm run build
npm run preview
```

Use the URL printed by the preview server. No public demo is currently verified
in this README.

## Engineering tour

The current client uses **React 19, TypeScript, Vite, SVG and CSS**, with Vitest,
Testing Library and Playwright for verification. Phaser belongs to the older
runtime, which remains accessible through `?legacy=1`.

| Area | Read this | What it demonstrates |
| --- | --- | --- |
| Runtime selection | [src/main.tsx](src/main.tsx) | Lazy loading of current and legacy clients |
| Simulation and content | [engine.ts](src/reimagined/sim/engine.ts), [content.ts](src/reimagined/sim/content.ts), [types.ts](src/reimagined/sim/types.ts) | Typed game state, progression actions and data-driven content |
| React integration | [useGame.ts](src/reimagined/useGame.ts) | Connecting simulation ticks and player actions to presentation |
| Persistence | [save.ts](src/reimagined/sim/save.ts) | Versioned migrations, normalization and local browser storage |
| Offline progress | [offline.ts](src/reimagined/sim/offline.ts) | Bounded catch-up simulation and resource/bottleneck reporting |
| Balance evidence | [first-cycle-proof.ts](scripts/first-cycle-proof.ts) | Scripted milestone and second-cycle verification |
| UI regression checks | [visual-qa-reimagined.ts](scripts/visual-qa-reimagined.ts) | Playwright state and viewport matrix |

Progression rules live in the simulation layer rather than React components.
Browser storage is an adapter currently colocated in `sim/save.ts`, so the entire
folder is not browser-independent. Simulation ticks accept an RNG for repeatable
proofs; default gameplay and some identifiers still use randomness. This is not
a claim that every runtime path is deterministic.

Offline catch-up is capped at 24 hours and runs at 80% efficiency in bounded
steps. That makes long absences computationally manageable, with an explicit
tradeoff against exact continuous-time replay. Saves are local-only and storage
errors are currently swallowed, so persistence is not a durability guarantee.

The code retains older implementations and experiments for continuity. The
large engine and save modules are maintainability limitations; modularization
should accompany future substantive work. `desktop/` is a separate historical
Electron scaffold, not required for this browser prototype or covered by the
root verification commands.

## Verify

```sh
npm run test
npm run build
npm run first-cycle:proof
npm run balance:reimagined
npm run docs:check
```

For a focused current-client test run: `npm run test -- src/reimagined`.
The root test suite also covers legacy code. CI runs documentation checks, tests,
build and first-cycle proof; see [.github/workflows](.github/workflows).

Optional browser matrix (install Chromium first):

```sh
npx playwright install chromium
npm run visual:qa:reimagined
```

The matrix starts its own server and writes reports/screenshots under
`test-results/visual-qa/reimagined-latest/`. First-cycle reports go under
`test-results/first-cycle-proof/latest/`. These are generated local evidence,
not human playtests. Passing proof scripts establishes contract behavior, not
player enjoyment. A fresh-save interaction pass is still needed for UI changes.

## Design and development

- [Development history and decisions](docs/DEVELOPMENT.md): retrospective with
  commit references, research context, alternatives and tradeoffs.
- [Verification record](docs/VERIFICATION.md): commands, observed results,
  screenshot conditions and remaining limitations.
- [Documentation index](docs/INDEX.md): active development roadmap and technical
  records. Archive documents describe earlier implementations.
- [Asset utilities](scripts/README.md): optional media preparation requirements.
- [Visual asset registry](visuals/ASSET_REGISTRY.md): source and derivative records.

No repository license has been selected. Dependency licenses and asset
redistribution permissions must be considered separately before public release.
