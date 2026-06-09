> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.11c - Conditions + Remainder Density

**Status:** SHIPPED 2026-05-08.
**Position in critical path:** Final revised content-density wave from the 2026-05-07 hybrid roadmap, after Slice 0.11b and before the hybrid Drops roster/UI arc.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md` (strategic lock), `docs/PHASE_1_PLAN.md` (sequencer), `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md` (hub spatial/readability contract), `docs/INDEX.md` (live status).
**Execution model:** Codex `/goal` bundled run. Mirrors the 0.13/0.14 structure with objective, sub-tasks, explicit acceptance criteria, iteration floor, in/out scope, forbidden stops, verification rigor, and self-evaluation.

---

## Objective

Ship the non-visual 0.11c density remainder: add five expedition routes, five village projects, three Memory Primers, three Watershed Seals, five Signal Archive records, four Rainline Conditions, and exactly fifty tagged Miri/state-reactive lines. Close the hybrid integration gaps from 0.11a-0.11c: every new route must have a drop-table hook, and every new primer/condition that can matter to future companion discovery must have a data-only companion placeholder weight.

Narrative direction stays narrow: Rainline Commons is not conquering new territory. It is learning to read overflow, crosswind, ticket stubs, rain logs, and causeway rolls well enough to keep coming home.

---

## /goal directive

```
/goal Implement Slice 0.11c (Conditions + Remainder Density) per docs/slices/SLICE_0_11C_CONDITIONS_REMAINDER_DENSITY.md. Add five routes, five projects, three Memory Primers, three Watershed Seals, five Signal Archive records, four Rainline Conditions, exactly fifty tagged Miri/state-reactive lines, drop-table coverage gap-fill for every 0.11a-0.11c route, companion-discovery placeholder weight gap-fill for every applicable 0.11b-0.11c primer/condition, text-only visual-state reactions, balance-sim content delta reporting, focused tests, full suite, build, balance sim, and browser boot check. Stop only when all S1-S8 acceptance criteria pass and the self-evaluation block is produced. Do not stop on missing visual assets; use text-only labels, manifest fallbacks, and existing placeholder systems. Do not bump SAVE_VERSION, add a new ResourceId, add a new prestige layer, or add a new top-level panel.
```

---

## Iteration floor

The floor is the complete acceptance criteria set across S1-S8. `/goal` must continue until every checkbox below is green. Do not expand into 0.15 Drops roster, 0.16 Dispatch Locker, Companion work, Atlas Evidence work, or Sister scenelet work.

---

## In-scope leverage areas

1. Five late Rainline routes and five matching Board projects (S1).
2. Three Memory Primers and three paired Watershed Seals (S2).
3. Five Signal Archive records and four Rainline Conditions (S3).
4. Drop-table hook gap-fill and companion placeholder weight gap-fill (S4).
5. Exactly fifty tagged Miri/state-reactive lines (S5).
6. Text-only village visual-state markers, manifest fallback coverage, transition keys, and hash deltas for all new routes/projects/primers/seals/archive/conditions (S6).
7. Balance simulator coverage and cap discipline (S7).
8. Verification, docs/index update, and self-evaluation (S8).

---

## Out of scope

- Drops roster expansion beyond route-table hooks. Slice 0.15 owns the 24-item roster and 6 sets.
- Dispatch Locker UI, drop reveal cards, Companion simulation/UI, Atlas Evidence UI, Sister scenelets, generated art, sprites, audio masters, backend, accounts, or cloud saves.
- Save schema changes. This slice must not bump `SAVE_VERSION`.
- New resources, new prestige layers, new top-level panels, BigNumber, or uncapped power expansion.
- Refactors except narrow changes required to add content cleanly or stabilize tests invalidated by intended counts.

---

## Forbidden stops

- "Slice 0.11c spec did not exist." This file is the spec.
- "Visual assets are missing." Use text-only markers, labels, manifest fallbacks, and existing placeholder systems.
- "Drop UI is missing." This slice only ensures route table hooks; 0.16 owns the UI.
- "Companion system does not exist yet." Ship placeholder discovery-weight data only.
- "A save migration would be cleaner." Do not bump save schema for additive content.
- "Existing tests expected old content counts." Update tests to assert intended cumulative 0.11c counts while preserving regression coverage for earlier waves.
- "Refactor would be cleaner." Additive only unless a small stabilization directly unblocks acceptance.

---

## Content contract

### New expedition routes

Append these after `civic_pumpworks_gallery`:

| RouteId | Name | Intent |
|---|---|---|
| `sump_orchard_walkway` | Sump Orchard Walkway | Late route through planter pumps and overflow paths. |
| `kettle_bridge_service` | Kettle Bridge Service | Crosswind bridge route with supply staging notes. |
| `lamplit_ticket_hall` | Lamplit Ticket Hall | Ticket-stub route for archive and condition evidence. |
| `dripline_observatory_steps` | Dripline Observatory Steps | Rain-log route with higher route-data pressure. |
| `north_pump_causeway` | North Pump Causeway | Final 0.11c causeway route that closes the lower-bound route count. |

Each route must define drop-table coverage and text-only visual-state coverage.

### New village projects

Append these after `restore-pumpworks-gallery-valves`:

| VillageProjectId | Name | Paired route |
|---|---|---|
| `stake-sump-orchard-walkway` | Stake Sump Orchard Walkway | `sump_orchard_walkway` |
| `brace-kettle-bridge-service` | Brace Kettle Bridge Service | `kettle_bridge_service` |
| `sort-ticket-hall-stubs` | Sort Ticket Hall Stubs | `lamplit_ticket_hall` |
| `calibrate-observatory-rainmarks` | Calibrate Observatory Rainmarks | `dripline_observatory_steps` |
| `seal-north-pump-causeway` | Seal North Pump Causeway | `north_pump_causeway` |

Projects must remain Board content, not new panels.

### New Memory Primers and Watershed Seals

| RouteMemoryUpgradeId | Name | Paired seal | Intent |
|---|---|---|---|
| `rain_tick_index` | Rain-Tick Index | `rain_tick_bell` | Small route-duration tolerance for later Rainline routes. |
| `crew_lantern_checklist` | Crew Lantern Checklist | `lantern_checklist_wick` | Small supply-prep floor for repeat route starts. |
| `mudprint_sorting_ritual` | Mudprint Sorting Ritual | `mudprint_stamp` | Small route-data/route-memory planning help. |

The existing eight primers remain first. Existing automation unlocks stay tied only to the original three primers.

### New Signal Archive records

Add five records:

- `sump_orchard_waterlist`
- `kettle_bridge_brace_notes`
- `ticket_hall_stub_index`
- `observatory_rainlog`
- `north_pump_causeway_roll`

Records should use existing Signal Archive mechanics. If a record needs route/project/primer/seal prerequisites, extend existing additive `requires` fields only when needed; do not add saved state.

### New Rainline Conditions

Add four bounded conditions:

- `orchard_overflow`
- `bridge_crosswind`
- `ticket_static`
- `observatory_downpour`

Conditions must connect to existing route cost, route duration, route reward, or Major Expedition reward paths and remain bounded enough to preserve the first Major Expedition and first Watershed windows.

---

## Sub-tasks

### S1. Routes and projects

**Acceptance criteria:**

- [x] `RouteId` and `ROUTE_ORDER` include the five new route IDs in stable order.
- [x] `ROUTES` includes complete definitions with unlocks, costs, rewards, first-clear intel, and chance rewards.
- [x] `VillageProjectId` and `PROJECT_ORDER` include the five new project IDs in stable order.
- [x] `PROJECTS` includes complete definitions, paired route unlock conditions, costs, effects, and completion feed lines.
- [x] Save/load route-completion and project normalizers include the new IDs without a save migration.
- [x] Tests prove order, unlock chain, route/project pairings, and save/load normalization.

### S2. Primers and seals

**Acceptance criteria:**

- [x] `RouteMemoryUpgradeId` includes the three new primer IDs and `MEMORY_PRIMER_ORDER` appends them after 0.11b.
- [x] `MEMORY_PRIMER_UPGRADES` includes complete definitions and bounded deterministic effects.
- [x] `WatershedSealId` includes the three new seal IDs and `WATERSHED_SEAL_ORDER` appends them after 0.11b.
- [x] `WATERSHED_SEALS` pairs each new seal with the intended primer.
- [x] Purchase flow, objective priority, save normalization, and reset behavior include all eleven primers and nine seals.
- [x] Tests prove old and new primer/seal behavior still works.

### S3. Archive records and Rainline Conditions

**Acceptance criteria:**

- [x] `SignalArchiveRecordId`/order/data includes five new records.
- [x] `RainlineConditionId`/order/data includes four new conditions.
- [x] New record prerequisites are deterministic and UI-readable.
- [x] New conditions have bounded effects connected to existing sim paths.
- [x] Tests cover order, lock reasons, purchase/start behavior, serialization normalization, and copy.
- [x] No new panel or save namespace is introduced.

### S4. Hybrid gap-fill data

**Acceptance criteria:**

- [x] Every route in 0.11a-0.11c has a drop table hook.
- [x] Drop-table tests fail if any route in `ROUTE_ORDER` lacks a table.
- [x] Every 0.11b-0.11c primer and every 0.11b-0.11c condition with future companion relevance has exactly one placeholder weight entry.
- [x] Companion placeholder weights are data-only; they do not create companion state, save fields, RNG, UI, or reveal cards.

### S5. Miri/state-reactive lines

**Acceptance criteria:**

- [x] Exactly fifty new 0.11c lines are added.
- [x] Lines are grouped or tagged so tests can count 0.11c additions without brittle copy matching every sentence.
- [x] Lines cover routes, projects, primers, seals, archive records, conditions, and paired-state beats.
- [x] At least one test proves a new route/project or primer/seal state changes the eligible line pool.
- [x] Existing Miri selection tests continue to pass.

### S6. Village reaction and visual-state hash deltas

**Acceptance criteria:**

- [x] Every new route, project, primer, seal, archive record, and condition contributes to derived village visual state.
- [x] Every new marker has manifest fallback coverage.
- [x] Implementation is text-only: labels, marker IDs, generic overlays, or existing fallback entries only.
- [x] No generated image, sprite, audio, or CSS-art dependency is introduced.
- [x] Tests prove manifest/transition coverage for all new markers.
- [x] Balance sim records visual-state hash deltas for all 0.11c route/project/primer/seal additions.

### S7. Balance simulator and cap discipline

**Acceptance criteria:**

- [x] Existing first Major Expedition and first Watershed windows remain within tested bounds.
- [x] `finiteCapReport.anyResourceHitCap` remains false in the representative test sim.
- [x] Drops aggregate modifier ceiling remains at or below +49%.
- [x] Drop table and drop cap assertions do not regress.
- [x] New primer/seal/condition effects do not create runaway first-return or post-Watershed recovery.
- [x] `npm.cmd run balance:sim` passes and prints/records 0.11c visual-state hash delta evidence.

### S8. Verification and self-evaluation

**Acceptance criteria:**

- [x] Targeted tests for 0.11c pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] `npm.cmd run balance:sim` passes.
- [x] Dev server boots and browser check shows no console errors.
- [x] `docs/INDEX.md` is updated with shipped 0.11c status and `RESUME FROM` points to Slice 0.15.
- [x] Self-evaluation block below is filled before declaring done.

---

## Verification rigor

Required commands for the implementation commit:

1. Targeted test command covering route/project, primer/seal, archive/condition, drop-hook, companion-placeholder, Miri, visual-state, and balance-report changes.
2. `npm.cmd run test`
3. `npm.cmd run build`
4. `npm.cmd run balance:sim`
5. Dev-server boot check at `http://127.0.0.1:5173/` with no console errors.

If a command fails, fix the failure inside this slice when it touches changed code or when it is a brittle count assertion invalidated by the new content. If a failure is already broken on main and unrelated, document it with evidence.

---

## Self-evaluation block

Fill this before declaring Slice 0.11c done:

Slice 0.11c self-evaluation
- Routes added: `sump_orchard_walkway`, `kettle_bridge_service`, `lamplit_ticket_hall`, `dripline_observatory_steps`, `north_pump_causeway`.
- Projects added: `stake-sump-orchard-walkway`, `brace-kettle-bridge-service`, `sort-ticket-hall-stubs`, `calibrate-observatory-rainmarks`, `seal-north-pump-causeway`.
- Memory Primers added: `rain_tick_index`, `crew_lantern_checklist`, `mudprint_sorting_ritual`.
- Watershed Seals added: `rain_tick_bell`, `lantern_checklist_wick`, `mudprint_stamp`.
- Archive records added: `sump_orchard_waterlist`, `kettle_bridge_brace_notes`, `ticket_hall_stub_index`, `observatory_rainlog`, `north_pump_causeway_roll`.
- Rainline Conditions added: `orchard_overflow`, `bridge_crosswind`, `ticket_static`, `observatory_downpour`.
- Drop-table gap-fill: `DROP_TABLES` is generated from `ROUTE_ORDER`; focused tests assert every 0.11c route has a valid hook and prior 0.11a/0.11b density tests remain green.
- Companion placeholder weight gap-fill: `SLICE_0_11C_COMPANION_DISCOVERY_WEIGHTS` adds one data-only entry per new primer and condition; combined placeholder count covers 0.11b + 0.11c.
- Miri/state-reactive lines added: 50 total, split as 25 primary and 25 panel lines, all tagged `slice-0-11c-`.
- Save version unchanged: `SAVE_VERSION` remains 20; additive IDs normalize through existing save/load paths.
- Visual-state hash delta evidence: `npm.cmd run balance:sim` reports `contentDeltas=34/34`; focused 0.11c tests cover all 16 new route/project/primer/seal deltas plus direct archive/condition transition keys.
- Aggregate modifier ceiling observed: `+0% / +49% PASS`.
- Targeted tests: `npm.cmd run test -- src/sim/contentDensity0_11c.test.ts src/sim/contentDensity0_11a.test.ts src/sim/contentDensity0_11b.test.ts src/sim/balanceSimulation.test.ts src/village/visualState.test.ts src/village/hubZoneAssetCoverage.test.ts src/sim/saveLoad.test.ts src/sim/core.test.ts` passed, 8 files / 118 tests.
- Full test suite: `npm.cmd run test` passed, 58 files / 429 tests.
- Build: `npm.cmd run build` passed.
- Balance sim: `npm.cmd run balance:sim` passed.
- Browser boot: in-app browser booted `http://127.0.0.1:5173/`, title screen and app root present, console errors 0.
- Known risks: new route card art uses the existing Rainline map placeholder until the visual lane replaces it; standalone balance-sim finite-cap copy still reports routeData touching the current cap at 24h, which belongs to the pending 0.9 finite-cap commitment rather than this additive density slice.
- Next slice: Slice 0.15 - Drop Roster + Tables.
