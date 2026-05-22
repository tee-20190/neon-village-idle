# Combined Prototype Synthesis - 2026-05-21

Worktree: `C:\Users\15516\Desktop\neon-village-idle-combined-fullgame-2026-05-21`

Branch: `codex/combined-fullgame-synthesis-2026-05-21`

Status: **OFFICIAL CURRENT GAME STATE** as of 2026-05-22.

Current accepted commits:

- `adfb343` - integrated the combined What Turns Above prototype.
- `1f8b22d` - improved readability after human squint-test feedback.
- `b909f55` - stabilized next-action guidance after first-loop playtest feedback.

Future work should start from this baseline unless the user explicitly reopens
an older app shell, B5 planning branch, command-console lane, or legacy
walkable-hub surface.

## Product Call

The combined prototype now uses the Codex CLI 5178 prototype as the integration base because it had the stronger fresh-start clicker loop and passed the full suite before the final merge pass.

Claude Opus 4.7 systems were pulled into that base where they strengthened durability and breadth: offline progress, schema/key migration, settings/reduced-motion controls, Stats, Workshop rigs, and the broader proof harness split.

The result is not a straight port of either prototype. It keeps Codex's immediate crank-and-scrap first-session feel while adding Claude's persistence, offline, and menu breadth so the first cycle is both more playable and more durable.

## Official Baseline Lock

This combined prototype is no longer only a comparison artifact. It is the
current game baseline:

- `src/main.tsx` loads `src/reimagined/App.tsx` by default.
- The original app remains reachable through `?legacy=1` for reference and
  production visual QA continuity.
- `visual:qa:reimagined` is the visual QA floor for the current game.
- `visual:qa` remains the legacy production matrix and should not be retargeted
  away from `?legacy=1` without a deliberate migration.
- The next gate is human first-cycle playtest, not broad new systems or art.

## Kept From Codex CLI Prototype

- Route/expedition progression as a distinct timed layer.
- Height and Insight as route resources that matter to prestige readiness.
- Project infrastructure with cycle-level unlocks.
- Preferred-route scripting and Auto-Routes.
- Loadout frame save/apply controls.
- Stage feedback for active route progress and route-derived climb metrics.

## Kept From Claude Opus 4.7 Prototype

- Default reimagined app shell with legacy access through `?legacy=1`.
- Fixer dispatch, job timing, upgrades, drops, equipment, and inventory.
- Refinery, Light, Charge, Cogs, perks, pressure mode, and automation toggles.
- Title overlay and one-screen Works/Gearwell visual direction.
- Pure TypeScript simulation core with focused Vitest coverage.

## Newly Changed During Synthesis

- Hand Crank clicker layer restored after synthesis feedback: stage hotspot plus Works-panel button grant immediate Scrap, later small Power sparks, click streak tracking, and a Crank Grip upgrade.
- Major Expedition now requires Charge plus route proof through Height and Insight.
- Route rewards scale through route upgrades and ascension count.
- Route first-clear drops seed useful gear.
- Pumphouse Clock, Coil Ledger, and Gearwell Window bridge projects into automation and Cog payout.
- `visual:qa` now targets the combined default prototype states.
- Header/tabs layout was tightened after visual QA caught clipped buttons at narrow desktop and mobile sizes.
- Save key changed to `wta_combined_prototype_v2`; legacy keys migrate from the Codex v1 prototype and Claude merged prototype.
- Offline progress simulates up to 8 hours at 80% efficiency and reports gains on return.
- Settings menu adds reduced-motion and sound toggles.
- Stats tab tracks cycle, lifetime, clicker, route, prestige, and time-played counters.
- Workshop tab now owns projects and global Lamp/Press/Compass rig frames.
- `visual:qa` is restored for the legacy production matrix through `?legacy=1`; `visual:qa:reimagined` owns the combined prototype matrix.
- Readability pass raised the small-text floor, strengthened contrast, and made
  stage labels readable.
- Next-action guidance no longer bounces back to routine idle-fixer dispatch
  before the player can read the broader objective.

## Known Risks

- Balance is playable-prototype tuned, not long-run economy tuned.
- Route automation is intentionally simple: it starts the preferred affordable route when the Coil Ledger is built and Auto-Routes is on.
- The reimagined prototype has no Phaser ownership yet; the stage is SVG/React. Legacy remains available through `?legacy=1`.
- Balance is still prototype-tuned; the clicker directly accelerates resource gain and needs playtest tuning.

## Verification

- `npm.cmd run test -- src/reimagined --run`: 25 passed after next-action guidance tests.
- `npm.cmd run test`: 99 files passed, 733 tests passed after the readability lock.
- `npm.cmd run build`: passed.
- `npm.cmd run visual:qa`: 95 captures, 0 errors, 0 warnings, 0 console errors, 0 page errors.
- `npm.cmd run visual:qa:reimagined`: 40 captures, 0 errors, 0 warnings, 0 console errors, 0 page errors.
- `npm.cmd run visual:qa:reimagined -- --url=http://127.0.0.1:5190/`: 40 captures, 0 errors, 0 warnings, 0 console errors, 0 page errors after next-action guidance stabilization.
- Browser smoke against `http://127.0.0.1:5190/`: page identity, nonblank app shell, crank interaction, settings reduced-motion toggle, Workshop/Rigs tab, and console health passed.
