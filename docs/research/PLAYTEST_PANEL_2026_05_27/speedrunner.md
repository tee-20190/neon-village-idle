# Playtest Verdict — Speedrunner
# What Turns Above (2026-05-27)

**I am a speedrunner. I play idle games 20+ hours a week. I quit games that have no restart mechanic, no timing surface, and no challenge constraints — games where every session is the same grind with no "fastest run" concept to chase. I came up on Antimatter Dimensions, Synergism challenge runs, and NGU early-rebirth optimization. I want leaderboards, or at minimum community-shared times. I want a non-obvious optimal route. I want a game that knows how fast I went.**

---

## 1. Verdict

**Bounce — same call as 2026-05-26.**

The structural bones remain sound — 60–120 min full-game first-cycle target, pure deterministic math, a cycle counter that persists across ascensions. Phase 1+2 remediation touched player-panel legibility and audio hooks, not the timing surface. `firstAscensionAtMs` is still not persisted in the save schema. There are still no challenge modes, no personal-best field, and no player-visible run timer. The game cannot support a speedrun.com page today, and nothing in the Phase 1+2 diff changes that.

---

## 2. Honeymoon (first 5 min)

The opening `?qaState=works` state (qaInstrumentation.ts:11) drops you into a directed objective graph. For a speedrunner this is immediately readable — there's a "next action" pointer and a documented pacing target baked into the telemetry system. The QA states (`route-active`, `route-returned`, `closed-beta-ready`, `quiet-hours`, `capture-mode`, `presentation-stage`) give a dev-side "load any game state" scaffold that mirrors the skip-to-state tools speedrunners use on LiveSplit IGT runs. Seven probe states now vs six in the prior panel — `presentation-stage` is new (`qaInstrumentation.ts:54-59`).

The timing surface still isn't player-facing. I see the internal hooks. I don't see a clock.

---

## 3. Day 1 — best-run notion, PB tracking

**Still hooks me on paper.** `firstCycleTelemetry.ts:3-11` defines:
- Full-game first expedition: 60–120 min (`FULL_GAME_FIRST_EXPEDITION_TARGET_MS`)
- Prototype-compressed window: 4–10 min (`PROTOTYPE_FIRST_EXPEDITION_TARGET_MS`)

That 60–120 min window is the right size for a speedrun category. Not too long to be unsustainable, not so short it's a reaction test. The `FirstCycleTelemetrySummary` struct (`firstCycleTelemetry.ts:52-62`) still carries `firstAscensionAtMs` and `resetReadinessAtMs` — the raw materials of a run timer.

**Still bores me in practice.** Save state (`save.ts:274-281`) persists `lifetime.timePlayedMs`, `lifetime.ascends`, and `lifetime.routes`, but no per-cycle timing delta. No `bestCycleMs`. No run history. The cycle counter increments (`save.ts:178`) but the time between cycle N and cycle N+1 is computed nowhere and stored nowhere. I have played a run with no record of how long it took.

The RNG situation is unchanged: `engine.ts:238-248` uses Mulberry32 seeded by `Date.now()`. The route drop rolls (`engine.ts:2083`) use `Math.random()` directly for equipment IDs — not seeded. This means two players starting at different wall-clock times get different drop seeds. Determinism holds for the core economy; it breaks for equipment rolls. That's a meaningful barrier for "prove your route" speedrun culture.

---

## 4. Day 7 / long-arc — would a community form

No. Communities form around shared evidence — "I got sub-90 on cycle 1." That claim requires the game to record the time. WTA records nothing run-shaped in its save schema.

What the Phase 1+2 work added: audio hooks (`audioHooks.ts`), player panel remediation, offline Phase 2 (`offlinePhase2.test.ts`), session signals (`sessionSignals.ts`). None of these are timing-surface or challenge-mode work. The `sessionSignals.ts` file tracks UI-facing ticker events, not run timers.

The `ascension.turns` field is persisted and displayed in the closed-beta readiness panel (`closedBetaReadiness.ts:29`). That is the closest thing to a cross-run metric that exists. It is not a time. It tells you how many Turns Above you have accumulated — a resource, not a clock.

No leaderboard category can exist without at minimum: (1) a stored `firstAscensionAtMs` per cycle, (2) a visible display, and (3) consistent seeding for drops. None of the three exist. speedrun.com would reject a WTA submission today — no timing evidence, no category, no community.

---

## 5. Cross-archetype conflicts

**vs. Optimizer:** The optimizer wants automation to minimize clicks. The speedrunner wants a "no automation" constraint mode. These directly conflict. Automation rows in `automationComposer.ts:16-105` have no lockout mechanism — there is no challenge flag that prevents `autoRoutes` or `autoRefinery` from being enabled. The optimizer's ideal state (full automation, AFK) is the speedrunner's banned state. Without a challenge-mode gate, both archetypes play the same game.

**vs. Collector:** The collector wants drops. Equipment ID generation uses `Math.random()` (`engine.ts:2083`), which is not seeded. This breaks reproducibility for any run involving drops. A "seed-share" run — common in Slay the Spire and Hades speedrunning — is impossible until that ID is seeded.

---

## 6. Recommended next move

Single highest-leverage change: persist `firstAscensionAtMs` from `FirstCycleTelemetrySummary` into `GameState` as `bestCycleMs: number | null`. Wire it through `save.ts` (requires a schema version bump — the hard rule in `CLAUDE.md` mandates a slice spec for this). Display it in `StatsPanel.tsx`. That one field turns WTA into a game that knows how fast you went. Everything else — challenge modes, community sharing, leaderboard categories — builds on that foundation.

Second: replace `Math.random()` in `engine.ts:2083` with the injected `rng` parameter to make equipment IDs reproducible. This costs a one-line change and makes the full run deterministic.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26 speedrunner.md, line 9):
> **Bounce — today. Return candidate in 12 months if timing surface and challenge modes ship.**

**Held. No movement.**

The Phase 1+2 commit (`84eac37`, "Implement Phase 1+2 player panel remediation") did not touch `firstCycleTelemetry.ts`, `save.ts` schema, or `automationComposer.ts` challenge flags. The one new file relevant to timing — `sessionSignals.ts` — tracks UI ticker events, not run timers. The new `qaInstrumentation.ts:54-59` `presentation-stage` probe state adds a seventh QA entry point but no player-facing timing surface.

The file that would have moved me: a new `bestCycleMs` field in `save.ts` or a `challengeMode` flag in `engine.ts` initialState. Neither appeared. Same data, same verdict.

---

*Verdict authored against build `84eac37`, 2026-05-27. Files read cold: `aboveEngineSpike.ts`, `firstCycleTelemetry.ts`, `balanceProof.ts`, `save.ts`, `aboveNumbers.ts`, `qaInstrumentation.ts`, `automationComposer.ts`, `engine.ts` (RNG section), `sessionSignals.ts`, `closedBetaReadiness.ts`. Prior panel opened only for §7.*
