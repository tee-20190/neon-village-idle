# Playtest Verdict — Speedrunner

**I am a speedrunner. I play idle games 20+ hours a week. I quit games that have no restart mechanic, no timing surface, and no challenge constraints — games where every session is the same grind with no "fastest run" concept to chase.**

---

## 1. Verdict

**Bounce — today. Return candidate in 12 months if timing surface and challenge modes ship.**

The run loop has real bones: a well-defined first-cycle pacing window (60–120 min target), deterministic math, and a BigNumber layer that won't explode during a race. But there is no timing surface, no personal-best storage, no challenge constraints, and automation unlocks are gated behind proof projects — meaning the machine starts playing for you before any "no automation" run constraint is possible to enforce. A speedrun.com page cannot exist for a game that doesn't record times.

---

## 2. Honeymoon (first 5 min)

The game opens into a Works loop with an explicit "next action" pointer. For a speedrunner this is immediately interesting — there's a directed graph of objectives and a "reset readiness" event that is timestamped in the telemetry system (`firstCycleTelemetry.ts`, `FirstCycleTelemetrySummary.resetReadinessAtMs`). That timestamp is the seed of a run timer. It exists in code. It is never surfaced to the player.

I notice the QA instrumentation (`qaInstrumentation.ts`) exposes six named states via URL query params: `works`, `route-active`, `route-returned`, `closed-beta-ready`, `quiet-hours`, `capture-mode`. This is a dev-side speedrun scaffold — I can drop into any save state and measure from there. The gap: none of this is player-facing.

---

## 3. Day 1 (first session, ~60 min)

**Hooks me:** The pacing proof is internally coherent. `firstCycleTelemetry.ts` defines a full-game first-expedition target of 60–120 minutes (`FULL_GAME_FIRST_EXPEDITION_TARGET_MS = { min: 60 * 60_000, max: 120 * 60_000 }`). A prototype-compressed window of 4–10 minutes (`PROTOTYPE_FIRST_EXPEDITION_TARGET_MS`) exists for fast iteration. This means the dev has already thought about run length as a design variable. A 60-120 min "first cycle" is exactly the right size for speedrunning — not too long to be grueling, not so short that there's no route to optimize.

The balance proof (`balanceProof.ts`) snapshots six QA states and runs deterministic checks against all of them: `fresh`, `works`, `route returned`, `ascension ready`, `post ascension`, `closed beta ready`. Every snapshot passes a "no negative resources" check and a route duration floor of `>= 4_000ms`. This is strong determinism evidence — the engine produces the same outputs from the same inputs.

The ascension math (`aboveNumbers.ts`) uses a custom `AboveNumber` type with mantissa/exponent pairs. The normalization is pure — no `Math.random()`, no `Date.now()` in the core operations. BigNumber arithmetic at scale (`1e420`) stays reproducible across runs.

**Bores me:** There is no clock on screen. There is no "run started at..." timestamp visible anywhere in the UI layer I can infer from the file list (`Stage.tsx`, `Ticker.tsx`, `NextActionBar.tsx`). The telemetry events that exist — `ascension-complete`, `reset-readiness` — are internal proof infrastructure, not a player HUD element. I am racing blind.

The route loop automation (`automationComposer.ts`) gates `Route Loop` behind `coil_ledger` (a project), `Refinery Max Rate` behind `pumphouse_clock`, and `Auto-Patrol` behind first ascension. These are earned unlocks, which is good design for speedrunning — there's a moment when automation fires and a human can still race it. But the game never frames this as a constraint boundary. There's no "no automation" challenge mode that strips `autoRoutes` and forces manual dispatch. The automation is just... there, as a convenience layer.

---

## 4. Day 7

I come back if there is something to race against. Currently there isn't.

What could make me return: if `firstAscensionAtMs` were surfaced as a personal best, if there were a second cycle counter (`cycle` field exists in save state — `save.ts` line 178: `cycle: typeof data.cycle === "number" ? data.cycle : 1`), and if cycle N time were compared to cycle N-1, I would have a loop to optimize. The infrastructure is almost there. `ascension.turns` is persisted (`save.ts` line 156-159). The cycle counter increments. But no timing delta is computed or displayed.

I drop it because the optimal route is opaque — not in the interesting "trick to discover" way, but in the "nothing tells me how I did" way. Antimatter Dimensions shows you your total antimatter at prestige. Cookie Clicker shows your CPS. NGU shows reset time. WTA shows nothing.

---

## 5. Top 3 Concerns

**Concern 1: No timing surface for the player.**

`firstCycleTelemetry.ts` tracks `firstAscensionAtMs` and `resetReadinessAtMs` internally. The `FirstCycleTelemetrySummary` struct (lines 52-62) has everything needed for a run timer: first ascension timestamp, pacing mode, route launch counts. None of it reaches the UI. `save.ts` does not store `firstAscensionAtMs` or any run-time delta in the persisted schema. There is no personal-best field in `GameState`. A speedrun requires the game to tell you your time. This is the single hardest blocker.

**Concern 2: No challenge mode or run-constraint system.**

`automationComposer.ts` defines four automation rows (route loop, refinery max, auto-patrol, workbench rules). There is no mechanism to lock any of these off as a challenge constraint. A "no automation run" or "no refinery run" would require a challenge-mode flag that prevents certain `automation.*` fields from being toggled — or a separate save state that initializes with them disabled and records the run independently. Neither exists. Every run is the same constraint set.

**Concern 3: Determinism is real but not advertised.**

`aboveNumbers.ts` is pure — no side effects, no RNG. `balanceProof.ts` confirms consistent outputs across six QA states. The `checksum32` function in `save.ts` (line 256-263) creates a reproducible 8-hex checksum for save exports. This is the foundation of a reproducible speedrun. But the game does not surface the seed, does not expose a "run fingerprint," and does not give a player any way to prove their route to the community. Speedrun.com requires video proof plus a way for runners to compare routes. The checksum exists but is internal to the export bundle, not visible in-game.

---

## 6. What Would Convert Me

**Minimum viable: surface `firstAscensionAtMs` as a visible run timer.**

Add a "current cycle time" display to `StatsPanel.tsx` or the `Ticker.tsx` HUD. Persist the best cycle time per ascension count in `GameState` (e.g., `bestCycleMs: Record<number, number>`). Compare on each new ascension. Show it. Cost: one new field in the save schema (requires a version bump per the hard rule in `CLAUDE.md`), one display component, and wiring `firstCycleTelemetry` events through to the UI. This alone would make WTA speedrunnable — runners would share screenshots of their best times immediately.

**Medium lift: one challenge mode.**

Add a `challengeMode: "standard" | "no-automation" | null` field to `GameState`. When `no-automation` is set, lock all four `automationComposer` rows to `locked` regardless of project completion. Record the best `firstAscensionAtMs` separately under that challenge key. This creates a second leaderboard category — "standard" vs "no-auto" — which is exactly how Synergism and NGU structure their challenge content.

**Would make me buy:** A per-cycle run history (last 5 ascensions, time + route order chosen) in `StatsPanel.tsx`. Community-shared save exports using the existing `buildSaveExportBundle` checksum as a route fingerprint. The checksum infrastructure is already in `save.ts` — it just needs a player-visible label and a community convention around it.

---

## Evidence Summary

| Question | Answer | Source |
|---|---|---|
| Run length | 60-120 min (full-game target) | `firstCycleTelemetry.ts` L4-6 |
| Prototype run | 4-10 min | `firstCycleTelemetry.ts` L8-10 |
| Determinism | Yes — pure math, no RNG in core | `aboveNumbers.ts` L154-163 |
| Times recorded | No — `firstAscensionAtMs` not persisted | `save.ts` (absent from schema) |
| Challenge modes | None | `automationComposer.ts` (no constraint flags) |
| Optimal route obvious? | Unclear — "next action" pointer exists, but no feedback on quality | `balanceProof.ts` `getNextActionTarget` |
| speedrun.com page in 6 months | No | No timing surface, no PB storage |
| Automation kills human run? | Coexists today — but no "no-auto" mode to enforce human-only | `automationComposer.ts` L27-43 |

---

*Verdict authored against source state as of 2026-05-26. Files read: `aboveEngineSpike.ts`, `firstCycleTelemetry.ts`, `balanceProof.ts`, `balanceProof.test.ts`, `save.ts`, `aboveNumbers.ts`, `qaInstrumentation.ts`, `automationComposer.ts`.*
