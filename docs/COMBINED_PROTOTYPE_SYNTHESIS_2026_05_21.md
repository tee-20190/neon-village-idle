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
- The next gate is human first-cycle playtest against the first-cycle-overhaul
  working tree, not broad new systems or art.

## Kept From Codex CLI Prototype

- Route/expedition progression as a distinct timed layer.
- Height and Insight as route resources that matter to prestige readiness.
- Project infrastructure with cycle-level unlocks.
- Preferred-route scripting and Route Loop automation.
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
- First-cycle overhaul pass on 2026-05-22 removed prototype/meta title copy,
  added reset confirmation, reduced early tab overload, softened crank spam,
  exposed route return summaries, showed equipment/rig/project before-after
  effects, made Light/Charge/Major Expedition copy match engine behavior, and
  added a real Turns Above cycle-2 speed hook.
- `scripts/first-cycle-proof.ts` now measures first-cycle milestones across
  idle-leaning, moderate-active, and spam-active profiles.
- Gearwell Visual Identity Proof on 2026-05-22 turned the reimagined Stage into
  a derived state-reactive visual memory surface: route spine ready/active/return
  states, physical Light/Charge/Height/Insight reservoirs, rig sockets, project
  plates, route-return stage stamp, ascend-ready charge posture, and cycle-2
  Cog/Turn memory marks.
- Route-return visual pass on 2026-05-22 made the return state read as a
  physical Stage event without mounting Gemini raster art: the route spine
  flashes, a manifest/stamp card appears, reward bundles cross a handoff rail,
  and the newest route-memory mark is stamped into the spine. Reduced-motion
  mode keeps those event parts visible as a still state.
- First-look correction on 2026-05-23 moved upgrades into the first Works
  viewport, delayed Refinery/allocation until route proof, and lowered the
  starting Scrap-to-Power allocation so upgrades remain the early priority.
- Route Loop repair on 2026-05-23 made default automation climb to the strongest
  affordable route instead of trapping on Sump Salvage Dive, and made Max Rate
  refinery preserve route launch reserves before consuming Power into Light.

## Known Risks

- Balance is playable-prototype tuned, not long-run economy tuned.
- Route Loop automation is intentionally simple: it starts the preferred affordable route when the Coil Ledger is built and Route Loop is on.
- The reimagined prototype has no Phaser ownership yet; the stage is SVG/React. Legacy remains available through `?legacy=1`.
- First-cycle proof is now repeatable, but it is still a simulator and browser
  smoke pass. Human playtest must decide whether the new 8-37 minute first
  Major Expedition spread feels fair or lopsided.
- Mobile captures pass the visual harness, but the Major Expedition contract is
  partly below the first mobile viewport and should be watched in playtest.
- The Gearwell stage is still SVG/CSS proof art. It proves the visual-state
  grammar before final generated route postcards, rig icons, or ceremony frames.
- The route-return manifest is compact on mobile by design to keep the Crank
  control clear; human playtest should decide whether that payoff needs a
  larger panel-side celebration later.
- The first Major Expedition ceremony is currently a lightweight charged-state
  and post-ascension memory transition, not a fuller timed ceremony layer.

## Verification

- `npm.cmd run test -- src/reimagined --run`: 43 passed after Gearwell visual model tests.
- `npm.cmd run test`: 101 files passed, 753 tests passed after the Gearwell visual proof.
- `npm.cmd run build`: passed.
- `npm.cmd run first-cycle:proof`: idle-leaning, moderate-active, and
  spam-active profiles reached first hire, refinery, first route
  afford/dispatch/return, first project, Light, Charge, Major Expedition,
  and cycle-2 first route return with no missing milestones. After the Route
  Loop repair, Major Expedition readiness is `9:04` idle-leaning, `5:44`
  moderate-active, and `5:29` spam-active, removing the previous active-player
  slowdown.
- `npm.cmd run balance:sim`: passed; existing long-run finite-cap, Watershed,
  B4a, and B4b proof windows remain inside target.
- `npm.cmd run visual:qa`: 95 captures, 0 errors, 0 warnings, 0 console errors, 0 page errors.
- `npm.cmd run visual:qa:reimagined`: 50 captures, 0 errors, 0 warnings, 0 console errors, 0 page errors after adding route-returned and post-ascension states.
- `npm.cmd run visual:qa:reimagined -- --url=http://127.0.0.1:5190/`: 40 captures, 0 errors, 0 warnings, 0 console errors, 0 page errors after next-action guidance stabilization.
- Browser smoke against `http://127.0.0.1:5173/`: title, crank, route active,
  route returned with Stage stamp, Workshop project/rig preview, Loadout compare
  preview, Major Expedition contract, cycle-2 memory mark, and console health
  passed.
- Route-return visual pass proof: targeted `stageVisualModel` test passed,
  `npm.cmd run test -- src/reimagined --run` passed, `npm.cmd run build` passed,
  `npm.cmd run visual:qa:reimagined` passed with 50 captures and 0 errors /
  warnings / console errors / page errors, browser smoke at
  `http://127.0.0.1:5173/` passed for fresh, route-active, route-returned,
  ascension-ready, post-ascension, and reduced-motion route-return still state,
  and `git diff --check` passed.
