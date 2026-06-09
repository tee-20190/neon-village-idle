> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.11a - Routes + Projects Density

**Status:** /goal-ready master spec. Created 2026-05-08.
**Position in critical path:** First revised content-density wave from the 2026-05-07 hybrid roadmap, after Hub M5 and before 0.11b.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md` (strategic lock), `docs/PHASE_1_PLAN.md` (sequencer), `docs/INDEX.md` (live status), `docs/archive/shipped-slices/SLICE_0_11_1_ROUTE_EXPANSION.md` and `docs/archive/shipped-slices/SLICE_0_11_2_PROJECT_EXPANSION.md` (already-shipped baseline).
**Execution model:** Codex `/goal` bundled run. Mirrors the 0.13/0.14 spec structure with explicit sub-tasks, acceptance criteria, iteration floor, verification rigor, forbidden stops, and self-evaluation.

---

## Baseline reconciliation

Slice 0.11.1 and 0.11.2 are already shipped on `main`:

- `signal_lantern_causeway` adds Signal Lantern Causeway as the sixth route.
- `tune-causeway-wind-chimes` adds Tune Causeway Wind Chimes as the fifth project.

Those shipped entries are baseline content and are not reimplemented by this slice. Slice 0.11a satisfies the newer 2026-05-07 roadmap contract by adding **five additional routes** and **five additional projects** on top of the current baseline, plus the specified archive, condition, Miri, drop-hook, and visual-state coverage.

---

## Objective

Ship the non-visual 0.11a density wave: add five deterministic expedition routes, five village projects, six Signal Archive records, two Rainline Conditions, and fifty Miri/state-reactive lines. Every new content addition must have a sim-visible contract, a text-only village reaction or placeholder visual-state marker, drop-table hooks per route, and tests. No new save version, resource, prestige layer, generated art, or panel shell is required.

Narrative direction stays narrow: the village is learning how to survive the rainline. The new content should feel like practical preparation, repaired infrastructure, and remembered route discipline rather than conquest or large-world expansion.

---

## /goal directive

```
/goal Implement Slice 0.11a (Routes + Projects Density) per docs/slices/SLICE_0_11A_ROUTES_PROJECTS_DENSITY.md. Treat shipped slices 0.11.1 and 0.11.2 as baseline, then add the five new routes, five new projects, six archive records, two conditions, fifty Miri/state-reactive lines, route drop hooks, village reactions, visual-state hash delta reporting, focused tests, full suite, build, balance sim, and browser boot check. Stop only when all S1-S7 acceptance criteria pass and the self-evaluation block is produced. Do not stop on missing visual assets; use text-only labels, manifest fallbacks, and existing placeholder systems. Do not add a save migration, new ResourceId, new prestige layer, or new top-level panel unless an acceptance criterion cannot otherwise pass.
```

---

## Iteration floor

The floor is the complete acceptance criteria set across S1-S7. `/goal` must continue until every checkbox below is green. Do not expand into 0.11b, 0.11c, Drops roster work, Companion work, Atlas Evidence Ledger work, or Sister scenelet work.

---

## In-scope leverage areas

1. Five route definitions, unlocks, rewards, route order, tests, and drop-table hooks (S1).
2. Five project definitions, unlocks, costs, text-only visual-state reactions, tests (S2).
3. Six archive records and two Rainline Conditions (S3).
4. Fifty Miri/state-reactive lines connected to new route/project/archive/condition beats (S4).
5. Visual-state key, manifest fallback, and hash-delta reporting for each new addition (S5).
6. Balance simulator coverage, finite-cap discipline, and hybrid cap assertions (S6).
7. Browser boot and self-evaluation report (S7).
8. Cross-cutting TypeScript, tests, and pre-existing brittle tests touched by changed content counts.

---

## Out of scope

- 0.11b Memory Primer or Watershed Seal density.
- 0.11c remainder content.
- Save schema changes. This slice must not bump `SAVE_VERSION`.
- New resource IDs, new prestige layers, new objective layers, or new top-level panels.
- Generated art, pixel sprites, route illustrations, hub zone plates, avatar/NPC sprites, or audio masters.
- Dispatch Locker UI, Companion Habitat UI, Atlas Evidence Ledger UI, postcard illustrations, drop reveal cards, companion reveal cards, or Sister scenelets.
- Drop roster expansion beyond route table hooks; full 24-drop roster is Slice 0.15.
- Companion discovery weights; those begin with 0.11b/0.18+ where applicable.
- Refactors except narrow changes needed to add content cleanly or stabilize tests.

---

## Forbidden stops

- "Slice 0.11a spec did not exist." This file is the spec.
- "0.11.1 or 0.11.2 already added a route/project." They are baseline; 0.11a still adds five more of each.
- "Visual assets are missing." Use text-only placeholders and existing manifest fallbacks.
- "Drop UI is missing." 0.11a only needs route drop-table hooks and tests.
- "A new save migration would be cleaner." Do not bump save schema for additive route/project/archive/condition content.
- "The route count changed existing tests." Update the tests to assert the new intended content count and preserve old regression coverage.
- "Refactor would be cleaner." Additive changes only unless a small stabilization is required for acceptance.

---

## Content contract

### New expedition routes

| RouteId | Name | Unlock anchor | Intent |
|---|---|---|---|
| `mirror_lane_underpass` | Mirror Lane Underpass | Clear Signal Lantern Causeway once | Starts the post-causeway maintenance chain. |
| `stormglass_transit_yard` | Stormglass Transit Yard | Discover Mirror Lane Underpass | Adds transit timing and rain shelter discipline. |
| `aqueduct_signal_spine` | Aqueduct Signal Spine | Discover Stormglass Transit Yard | Adds signal-routing infrastructure. |
| `blackout_market_roofs` | Blackout Market Roofs | Discover Aqueduct Signal Spine | Adds sheltered supply scouting. |
| `civic_pumpworks_gallery` | Civic Pumpworks Gallery | Discover Blackout Market Roofs | Adds pump-pressure preparation before later density waves. |

Each route must define:

- a stable `RouteId` union member;
- route definition in `src/content/expeditionRoutes.ts`;
- deterministic unlock behavior using existing route completion/discovery state;
- bounded costs and rewards that do not move first Major Expedition or first Watershed outside current windows;
- first-clear reward/feed copy;
- route board/map text;
- route drop-table entry with rarity-tier weights, even if the table uses the current starter drop roster;
- route-order normalization through existing save/load helpers;
- tests proving unlock, completion initialization, drop-table coverage, and old 0.11.1 route coverage still pass.

### New village projects

| VillageProjectId | Name | Unlock anchor | Placeholder reaction |
|---|---|---|---|
| `brace-mirror-lane-underpass` | Brace Mirror Lane Underpass | Clear Mirror Lane Underpass once | Underpass brace label. |
| `tune-transit-yard-beacons` | Tune Transit Yard Beacons | Clear Stormglass Transit Yard once | Transit beacon label. |
| `fit-aqueduct-signal-gutters` | Fit Aqueduct Signal Gutters | Clear Aqueduct Signal Spine once | Aqueduct gutter label. |
| `pin-blackout-market-awnings` | Pin Blackout Market Awnings | Clear Blackout Market Roofs once | Market awning label. |
| `restore-pumpworks-gallery-valves` | Restore Pumpworks Gallery Valves | Clear Civic Pumpworks Gallery once | Pumpworks valve label. |

Each project must define:

- a stable `VillageProjectId` union member;
- project definition in `src/content/villageProjects.ts`;
- existing-resource costs only;
- deterministic unlock behavior from route clears;
- completion feed copy;
- text-only visual-state reaction in existing village selector/manifest systems;
- tests proving initialization, unlock, purchase, ordering, and old 0.11.2 coverage still pass.

### New Signal Archive records

Add six records:

- `causeway_branch_index`
- `mirror_lane_bracing_notes`
- `stormglass_departure_slots`
- `aqueduct_signal_rubrics`
- `blackout_market_ledgers`
- `pumpworks_pressure_map`

Records should use existing Signal Archive mechanics, unlock from relevant route/project/condition state where possible, and avoid creating a new progression surface.

### New Rainline Conditions

Add two conditions:

- `mirror_lane_echoes`
- `pumpworks_backwash`

Conditions must use the current condition system, include bounded effects, and receive tests for discovery, serialization compatibility, archive integration, and UI-readable copy.

### Miri/state-reactive lines

Add exactly fifty new lines tied to the 0.11a beats:

- route-discovery and route-clear reactions;
- project-build reactions;
- archive/condition reactions;
- at least some state-reactive lines that change once a paired project is complete.

The lines should be data, not hardcoded React strings. They should preserve the current voice: practical, weather-aware, and attached to the village.

---

## Sub-tasks

### S1. Expedition routes

**Acceptance criteria:**

- [ ] `RouteId` includes the five new route IDs.
- [ ] `ROUTE_ORDER` places the five new routes after `signal_lantern_causeway` in dependency order.
- [ ] `ROUTES` includes complete definitions for all five routes: name, description, duration, cost, rewards, first-clear reward/copy, unlock copy.
- [ ] Route unlocks are deterministic and depend on existing route completion/discovery state only.
- [ ] Existing route completion records initialize and normalize keys for all eleven routes without a save migration.
- [ ] Tests prove the old Signal Lantern Causeway expectations and the new 0.11a route expectations.
- [ ] Each new route has a drop table entry with weights by rarity tier.

### S2. Village projects

**Acceptance criteria:**

- [ ] `VillageProjectId` includes the five new project IDs.
- [ ] `PROJECT_ORDER` places the five projects after `tune-causeway-wind-chimes` in route-chain order.
- [ ] `PROJECTS` includes complete definitions for all five projects: name, description, unlock requirement, cost, build copy, completion feed copy.
- [ ] Project unlocks depend on the paired route clear and do not require new save fields.
- [ ] Existing project initialization and save normalization includes all ten projects.
- [ ] Tests prove the old Tune Causeway Wind Chimes expectations and the new 0.11a project expectations.
- [ ] Each project has a text-only visual-state reaction/fallback marker.

### S3. Archive records and conditions

**Acceptance criteria:**

- [ ] Signal Archive record union/order/data includes six new records.
- [ ] Rainline Condition union/order/data includes two new conditions.
- [ ] New records and conditions have deterministic unlock/discovery criteria.
- [ ] New conditions use bounded effects compatible with existing finite-cap math.
- [ ] Tests cover record order, condition order, unlock/readiness behavior, and UI-readable copy.
- [ ] No new panel or save namespace is introduced.

### S4. Miri/state-reactive lines

**Acceptance criteria:**

- [ ] Exactly fifty new 0.11a lines are added.
- [ ] Lines are grouped or tagged so tests can count 0.11a additions without brittle copy matching every sentence.
- [ ] Lines cover routes, projects, archive records, conditions, and paired state-reactive beats.
- [ ] Existing Miri selection tests continue to pass.
- [ ] At least one test proves a paired project completion changes the eligible line pool.

### S5. Village reaction and visual-state hash deltas

**Acceptance criteria:**

- [ ] Every new route and project contributes to derived village visual state or manifest fallback coverage.
- [ ] The implementation is text-only: labels, simple marker IDs, or existing fallback entries only.
- [ ] No new generated image or audio dependency is introduced.
- [ ] Tests prove manifest coverage for all new route/project markers.
- [ ] Balance sim or a companion report records visual-state hash deltas for each new route/project addition.

### S6. Balance simulator and cap discipline

**Acceptance criteria:**

- [ ] Existing first Major Expedition and first Watershed windows remain within their current tested bounds.
- [ ] `finiteCapReport.anyResourceHitCap` remains false in the representative sim.
- [ ] `aggregateModifierCeiling` stays at or below +49%.
- [ ] Drops route-table coverage includes all eleven routes.
- [ ] No per-channel, per-set, companion, or codex-completion cap assertion regresses.
- [ ] `npm.cmd run balance:sim` passes and prints/records 0.11a visual-state hash delta evidence.

### S7. Verification and self-evaluation

**Acceptance criteria:**

- [ ] Targeted tests for 0.11a pass.
- [ ] Full `npm.cmd run test` passes.
- [ ] `npm.cmd run build` passes.
- [ ] `npm.cmd run balance:sim` passes.
- [ ] Dev server boots and browser check shows no console errors.
- [ ] `docs/INDEX.md` is updated with shipped 0.11a status and `RESUME FROM` points to Slice 0.11b.
- [ ] Self-evaluation block below is filled before declaring done.

---

## Verification rigor

Required commands for the implementation commit:

1. Targeted test command covering route, project, archive/condition, Miri, visual-state, drop-table, and balance-report changes.
2. `npm.cmd run test`
3. `npm.cmd run build`
4. `npm.cmd run balance:sim`
5. Dev-server boot check at `http://127.0.0.1:5173/` with no console errors.

If a command fails, fix the failure inside this slice when it touches changed code or when it is a brittle count assertion invalidated by the new content. If a failure is already broken on main and unrelated, document it with evidence.

---

## Self-evaluation block

Fill this before declaring Slice 0.11a done:

```
Slice 0.11a self-evaluation
- Routes added: `mirror_lane_underpass`, `stormglass_transit_yard`, `aqueduct_signal_spine`, `blackout_market_roofs`, `civic_pumpworks_gallery`.
- Projects added: `brace-mirror-lane-underpass`, `tune-transit-yard-beacons`, `fit-aqueduct-signal-gutters`, `pin-blackout-market-awnings`, `restore-pumpworks-gallery-valves`.
- Archive records added: `causeway_branch_index`, `mirror_lane_bracing_notes`, `stormglass_departure_slots`, `aqueduct_signal_rubrics`, `blackout_market_ledgers`, `pumpworks_pressure_map`.
- Rainline Conditions added: `mirror_lane_echoes`, `pumpworks_backwash`.
- Miri/state-reactive lines added: 50 tagged 0.11a lines, split into 25 primary and 25 panel/context lines.
- Save version unchanged: `SAVE_VERSION` remains 20; route/project/archive/condition normalization covers additive keys without a migration.
- Drop-table coverage: all 11 routes have table entries and rarity weights; 0.11a routes reuse the starter roster until Slice 0.15 expands the 24-drop roster.
- Visual-state hash delta evidence: `npm.cmd run balance:sim` reports `contentDeltas=10/10` for the five routes and five projects.
- Aggregate modifier ceiling observed: `+0% / +49% PASS` in `npm.cmd run balance:sim`.
- Targeted tests: `npm.cmd run test -- src/sim/core.test.ts src/sim/contentDensity0_11a.test.ts`; `npm.cmd run test -- src/sim/balanceSimulation.test.ts src/sim/contentDensity0_11a.test.ts src/sim/drops.balance.test.ts`.
- Full test suite: `npm.cmd run test` passed, 56 files / 414 tests.
- Build: `npm.cmd run build` passed.
- Balance sim: `npm.cmd run balance:sim` passed.
- Browser boot: dev server at `http://127.0.0.1:5173/`, New Village entered, `Rainline Commons` visible, console error count 0.
- Known risks: no new visual art by contract; route cards use existing map fallback art and text-only manifest markers; the representative scripted sim records explicit visual-state content deltas rather than naturally traversing the full post-causeway route chain.
- Next slice: Slice 0.11b - Primers + Seals Density.
```
