# Development history and technical decisions

Retrospective written 2026-09-11 from repository records. Dates below are commit
dates, not estimates of working time. This account covers the browser baseline
on `main`; separate local recovery and 3D experiments are not part of this build.
Commit counts, elapsed dates and scripted simulations do not establish effort,
adoption or player enjoyment.

## Purpose and audience

What Turns Above explores a non-combat incremental optimizer for players who
like diagnosing production limits, assembling equipment builds, and improving
later runs through prestige. Its ambient Gearwell stage is intended to make
progress legible while menus expose the numbers needed to make decisions.

The current question is whether a repeatable cycle of bottleneck, diagnosis,
build change and retained advantage is compelling. It is a playable prototype;
its compressed first cycle is useful for iteration but does not demonstrate
full-game pacing or long-term content depth.

## Recorded milestones

| Commit date | Evidence | Change |
| --- | --- | --- |
| 2026-04-30 | [f89c3b8](https://github.com/tee-20190/neon-village-idle/commit/f89c3b8) | Initial browser idle prototype |
| 2026-05-03 | [2840a94](https://github.com/tee-20190/neon-village-idle/commit/2840a94) | Stabilized the early vertical-slice loop |
| 2026-05-08 | [f085618](https://github.com/tee-20190/neon-village-idle/commit/f085618) | An earlier implementation explored a walkable hub |
| 2026-05-17 | [3dd523f](https://github.com/tee-20190/neon-village-idle/commit/3dd523f) | Direction changed toward Gearwell, menu-based optimization and non-combat build depth |
| 2026-05-18–19 | [86e0ac6](https://github.com/tee-20190/neon-village-idle/commit/86e0ac6), [728ceb1](https://github.com/tee-20190/neon-village-idle/commit/728ceb1) | Earlier-runtime soft-cap and Charge interlock proofs |
| 2026-05-21 | [adfb343](https://github.com/tee-20190/neon-village-idle/commit/adfb343) | Integrated the combined React prototype, now the default runtime |
| 2026-05-22–23 | [1cbed78](https://github.com/tee-20190/neon-village-idle/commit/1cbed78), [8542fee](https://github.com/tee-20190/neon-village-idle/commit/8542fee) | Added Workbench calibration and adjusted route/refinery pacing |
| 2026-05-24–26 | [9ad76cf](https://github.com/tee-20190/neon-village-idle/commit/9ad76cf), [14d7dbc](https://github.com/tee-20190/neon-village-idle/commit/14d7dbc), [ee8321d](https://github.com/tee-20190/neon-village-idle/commit/ee8321d) | Diagnostics, route topology and a bounded Watershed reward proof |
| 2026-05-27 | [7fe7d63](https://github.com/tee-20190/neon-village-idle/commit/7fe7d63), [fc7a279](https://github.com/tee-20190/neon-village-idle/commit/fc7a279) | Repaired the title gate, crank duplication and early tab disclosure |
| 2026-06-09 | [f9aca64](https://github.com/tee-20190/neon-village-idle/commit/f9aca64), [88e1c4e](https://github.com/tee-20190/neon-village-idle/commit/88e1c4e) | Landed intro feedback work and archived superseded planning records |

Some document titles carry earlier dates than the commits that landed them.
For example, the V27 work names a May slice but was committed June 9. The table
uses the Git record rather than reconstructing an unsupported daily chronology.

## Architecture and tradeoffs

### State and presentation

`src/main.tsx` chooses the current React app or the lazy-loaded legacy app.
[useGame.ts](../src/reimagined/useGame.ts) coordinates ticks, actions, autosave and
resume. [engine.ts](../src/reimagined/sim/engine.ts) holds progression actions;
[content.ts](../src/reimagined/sim/content.ts) and
[types.ts](../src/reimagined/sim/types.ts) separate definitions from state shape.
React panels read those results and dispatch actions. SVG/CSS renders the
current stage; Phaser remains a legacy dependency.

This separation makes rules inspectable without running a browser. It is not a
perfectly isolated core: [save.ts](../src/reimagined/sim/save.ts) includes the
localStorage adapter, and several engine/save modules are still large. Splitting
those seams is future maintenance work, not a completed architectural claim.

### Offline progress and persistence

[Offline simulation](../src/reimagined/sim/offline.ts) reuses ticks in five-second
steps, caps elapsed absence at 24 hours, and applies 80% efficiency. The cap bounds
work on return; step size and efficiency make this an approximation, not exact
replay. Resource gains and bottlenecks are summarized for the player.

Versioned save migration normalizes old payloads. No backend or account is
required, but browser storage can be cleared or denied. Save failures are
currently swallowed; export exists, while a polished import/recovery UI is not
implemented. Tests do not establish durable storage across devices.

### Numeric scale and repeatable proofs

The [May 17 number-scale comparison](research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md)
considered raising finite caps, a soft-cap bridge, and a complete BigNumber
migration. It recommended the bridge to test progression before changing every
formula, formatter and save. That document describes the earlier runtime; its
resource list is not a specification for the current client.

The current engine accepts an RNG for simulations, while default gameplay and
some identifiers use random values. The separate
[Above Engine spike](../src/reimagined/sim/aboveEngineSpike.ts) explores larger
number representations; its existence does not mean the whole game migrated.

### Evidence versus progression claims

The [May 22 first-cycle review](research/FIRST_CYCLE_OVERHAUL_2026_05_22.md)
identified weak first actions, unclear rewards, early tab overload and a weak
second-cycle distinction. The harness now reports milestone timing and retained
advantages across scripted profiles. It catches mechanical regressions; it does
not substitute for a human deciding to continue playing.

## Research provenance and limits

Development records include the number-scale comparison above, the
[NGU/FAPI mechanics synthesis](research/NGU_FAPI_MECHANICS_DECONSTRUCTION_2026_05_19.md),
and the [current roadmap](research/WHAT_TURNS_ABOVE_IDLE_AUTOPSY_IMPLEMENTATION_PLAN_LIVE_2026_05_24.md).
Their recurring technical conclusions are reversible specialization, visible
forecast math and prestige that preserves solved work. Equipment/loadout and
route-summary implementations provide inspectable examples of those principles.

The mechanics synthesis is an internal secondary research record, not an
independently verified bibliography. Its raw external export is not available
in this repository, and its numerical grades are not empirical user research.
No new market, user or competitor study was conducted for this retrospective.
Historical panel/surrogate reports are design inputs, not human retention data.

## September 2026 repository maintenance

The portfolio pass updates the build/test toolchain to patched Vite 7, Vitest 4
and vite-node 5 releases, moves build tools into development dependencies, and
states the Node requirement. It retains existing assertions while adapting
constructor mocks and assigning explicit budgets to long simulation tests.

The migration was checked against the official
[Vite 6](https://v6.vite.dev/guide/migration.html),
[Vite 7](https://v7.vite.dev/guide/migration.html) and
[Vitest 4 migration](https://github.com/vitest-dev/vitest/blob/v4.1.11/docs/guide/migration.md) documentation, package
metadata and local verification. The root lockfile is the exact version record.
The optional media utilities now accept portable paths and validate inputs.
The browser checks also led to bounded resource-gain pulses and mobile milestone
gutters. No gameplay economy or prestige formula was changed by this pass.

## Remaining work

1. Verify full-game pacing and the second-cycle payoff with human playtests.
2. Improve persistence error reporting and recovery before promising durable saves.
3. Reduce large engine/save modules as new changes touch them.
4. Verify a deployed demo and asset redistribution permissions before public use.

The [verification record](VERIFICATION.md) distinguishes automated results from
unverified deployment, browser coverage and product-quality claims.
