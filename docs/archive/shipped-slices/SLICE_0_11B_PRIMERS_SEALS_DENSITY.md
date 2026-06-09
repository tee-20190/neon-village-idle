> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.11b - Primers + Seals Density

**Status:** SHIPPED 2026-05-08. Created 2026-05-08.
**Position in critical path:** Second revised content-density wave from the 2026-05-07 hybrid roadmap, after Slice 0.11a and before Slice 0.11c.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md` (strategic lock), `docs/PHASE_1_PLAN.md` (sequencer), `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md` (hub spatial/readability contract), `docs/INDEX.md` (live status).
**Execution model:** Codex `/goal` bundled run. Mirrors the 0.13/0.14 structure with objective, sub-tasks, explicit acceptance criteria, iteration floor, in/out scope, forbidden stops, verification rigor, and self-evaluation.

---

## Objective

Ship the non-visual 0.11b density wave: add five Memory Primers, three Watershed Seals, five Signal Archive records, two Rainline Conditions, and exactly fifty tagged Miri/state-reactive lines. Every new primer and seal must have deterministic sim behavior, text-only permanent village-memory markers, save/load normalization coverage without a save-version bump, companion-discovery placeholder weights where applicable, and balance-sim visual-state hash delta evidence.

Narrative direction stays narrow: Rainline Commons is learning how to keep memory dry across generations. The new content should feel like practical rituals, margin notes, seed caches, dock return habits, and gate carvings, not a new prestige layer or another first-class system.

---

## /goal directive

```
/goal Implement Slice 0.11b (Primers + Seals Density) per docs/slices/SLICE_0_11B_PRIMERS_SEALS_DENSITY.md. Add the five Memory Primers, three Watershed Seals, five Signal Archive records, two Rainline Conditions, exactly fifty tagged Miri/state-reactive lines, companion-discovery placeholder weights, text-only visual-state reactions, balance-sim content delta reporting, focused tests, full suite, build, balance sim, and browser boot check. Stop only when all S1-S8 acceptance criteria pass and the self-evaluation block is produced. Do not stop on missing visual assets; use text-only labels, manifest fallbacks, and existing placeholder systems. Do not bump SAVE_VERSION, add a new ResourceId, add a new prestige layer, or add a new top-level panel.
```

---

## Iteration floor

The floor is the complete acceptance criteria set across S1-S8. `/goal` must continue until every checkbox below is green. Do not expand into 0.11c, Drops roster/UI work, Companion sim/UI work, Atlas Evidence work, or Sister scenelet work.

---

## In-scope leverage areas

1. Five Memory Primer definitions, effects, order, objective flow, save normalization, and tests (S1).
2. Three Watershed Seal definitions, paired-primer scaling, objective priority, save normalization, and tests (S2).
3. Five Signal Archive records and two Rainline Conditions tied to primer/seal density (S3).
4. Companion-discovery placeholder weight table for new primers/conditions where applicable (S4).
5. Exactly fifty tagged Miri/state-reactive lines covering primer, seal, archive, condition, and paired-state beats (S5).
6. Text-only village visual-state markers, manifest fallback coverage, transition keys, and hash deltas for all new primers/seals/archive/conditions (S6).
7. Balance simulator coverage and cap discipline (S7).
8. Verification, docs/index update, and self-evaluation (S8).

---

## Out of scope

- 0.11c remainder content.
- Save schema changes. This slice must not bump `SAVE_VERSION`.
- New resources, new prestige layers, new top-level panels, or new route/project content.
- Generated art, pixel sprites, primer glyph images, seal carving art, hub zone plates, avatar/NPC sprites, or audio masters.
- Companion discovery RNG, companion roster, habitat UI, companion save namespace, or companion reveal cards. This slice only ships data placeholders that 0.18/0.19 can consume.
- Dispatch Locker UI, Atlas Evidence Ledger UI, Sister scenelets, drop reveal cards, companion reveal cards, postcard illustrations.
- BigNumber or uncapped power expansion.
- Refactors except narrow changes required to add content cleanly or stabilize tests invalidated by intended counts.

---

## Forbidden stops

- "Slice 0.11b spec did not exist." This file is the spec.
- "Visual assets are missing." Use text-only markers, labels, and manifest fallback IDs.
- "Companion system does not exist yet." Ship placeholder discovery-weight data only.
- "A save migration would be cleaner." Do not bump save schema for additive primer/seal/archive/condition content.
- "Existing tests expected three primers or three seals." Update those tests to assert the new intended counts while preserving regression coverage for the original three.
- "Refactor would be cleaner." Additive changes only unless a small stabilization is required for acceptance.

---

## Content contract

### New Memory Primers

| RouteMemoryUpgradeId | Name | Cost | Sim intent | Companion placeholder |
|---|---|---:|---|---|
| `skylight_seed_cache` | Skylight Seed Cache | 2 route memory | Future runs keep a small 2% biomass/greenhouse memory advantage. | Glowhouse discovery affinity. |
| `dockhand_return_drill` | Dockhand Return Drill | 2 route memory | Future route crews keep a modest 2% return-cadence speed advantage. | Dock/plaza discovery affinity. |
| `solder_label_habit` | Solder Label Habit | 2 route memory | Future runs start with a small parts floor for early packing. | Solder Nook discovery affinity. |
| `archive_margin_codes` | Archive Margin Codes | 2 route memory | Major Expedition route-memory rewards gain a small flat planning bonus. | Archive discovery affinity. |
| `rainline_postcard_routine` | Rainline Postcard Routine | 2 route memory | Route-data returns gain a small 2% planning bonus. | Rainline Dock discovery affinity. |

The existing three primers remain first in `MEMORY_PRIMER_ORDER`; these five append in the order above. Existing automation unlocks stay tied to the original three primers.

### New Watershed Seals

| WatershedSealId | Name | Paired primer | Intent |
|---|---|---|---|
| `seed_cache_vellum` | Seed Cache Vellum | `skylight_seed_cache` | Permanent mark strengthens the seed-cache primer. |
| `dock_return_knot` | Dock Return Knot | `dockhand_return_drill` | Permanent mark strengthens return-cadence memory. |
| `archive_margin_stamp` | Archive Margin Stamp | `archive_margin_codes` | Permanent mark strengthens archive-margin planning. |

The existing three seals remain first in `WATERSHED_SEAL_ORDER`; these three append in the order above.

### New Signal Archive records

Add five records:

- `primer_glyph_rubbing`
- `seal_carving_index`
- `glowhouse_seed_rainbook`
- `dockhand_return_notches`
- `archive_margin_stampbook`

Records should use existing Signal Archive mechanics. If a record needs a primer or seal prerequisite, extend the archive `requires` shape additively; do not add saved state.

### New Rainline Conditions

Add two conditions:

- `primer_fog` - +4% route duration and route data while active.
- `seal_weight` - +6% supply costs while active.

Conditions must use the current condition system, include bounded effects, unlock from the new records, and be visible to objectives/UI without a new panel.

---

## Sub-tasks

### S1. Memory Primers

**Acceptance criteria:**

- [x] `RouteMemoryUpgradeId` includes the five new primer IDs.
- [x] `MEMORY_PRIMER_ORDER` appends the five new primers after the original three.
- [x] `MEMORY_PRIMER_UPGRADES` includes complete definitions for all five: name, description, effect, and existing-resource cost.
- [x] New primer effects are deterministic, bounded, and test-covered.
- [x] Existing primer automation unlocks remain tied only to `remembered_rows`, `salvage_habits`, and `lantern_recall`.
- [x] Memory-primer purchase flow, objective targeting, and save normalization include all eight primers without a save migration.
- [x] Tests prove original-primer behavior still works and new-primer behavior applies.

### S2. Watershed Seals

**Acceptance criteria:**

- [x] `WatershedSealId` includes the three new seal IDs.
- [x] `WATERSHED_SEAL_ORDER` appends the three new seals after the original three.
- [x] `WATERSHED_SEALS` includes complete definitions for all three and pairs each with the intended primer.
- [x] `getPrimerWatershedScale` strengthens paired new primers through lifetime marks and the paired seal.
- [x] `getNextWatershedUpgradeId` can recommend new seals after the original priority set.
- [x] Watershed reset preserves seal levels and clears primer purchases exactly as before.
- [x] Tests prove original three seals still work and new seal scaling applies.

### S3. Archive records and Rainline Conditions

**Acceptance criteria:**

- [x] `SignalArchiveRecordId`/order/data includes five new records.
- [x] `RainlineConditionId`/order/data includes two new conditions.
- [x] New record prerequisites are deterministic and can include primer/seal requirements through an additive `requires` extension.
- [x] New conditions have bounded effects connected to existing route cost, route duration, route reward, or Major Expedition reward paths.
- [x] Tests cover record order, condition order, lock reasons, purchase/start behavior, serialization normalization, and UI-readable copy.
- [x] No new panel or save namespace is introduced.

### S4. Companion-discovery placeholder weights

**Acceptance criteria:**

- [x] A typed data table records companion-discovery placeholder weights for all five new primers and both new conditions.
- [x] Placeholder weights are data-only; they do not create companion state, save fields, RNG, UI, or reveal cards.
- [x] Weights are bounded and grouped by future habitat/affinity label so 0.18/0.19 can consume them without renaming IDs.
- [x] Tests prove every 0.11b primer and condition that claims a placeholder has exactly one placeholder weight entry.

### S5. Miri/state-reactive lines

**Acceptance criteria:**

- [x] Exactly fifty new 0.11b lines are added.
- [x] Lines are grouped or tagged so tests can count 0.11b additions without brittle copy matching every sentence.
- [x] Lines cover primers, seals, archive records, conditions, and paired primer/seal state-reactive beats.
- [x] At least one test proves a paired seal purchase changes the eligible line pool.
- [x] Existing Miri selection tests continue to pass.

### S6. Village reaction and visual-state hash deltas

**Acceptance criteria:**

- [x] Every new primer and seal contributes to derived village visual state.
- [x] Every new archive record and condition has manifest fallback coverage.
- [x] The implementation is text-only: labels, simple marker IDs, generic glyph overlays, or existing fallback entries only.
- [x] No generated image, sprite, audio, or CSS-art dependency is introduced.
- [x] Tests prove manifest/transition coverage for all new primer/seal/archive/condition markers.
- [x] Balance sim or a companion report records visual-state hash deltas for all five primers and three seals.

### S7. Balance simulator and cap discipline

**Acceptance criteria:**

- [x] Existing first Major Expedition and first Watershed windows remain within tested bounds.
- [x] `finiteCapReport.anyResourceHitCap` remains false in the representative sim.
- [x] Drops aggregate modifier ceiling remains at or below +49%.
- [x] Drop table and drop cap assertions do not regress.
- [x] New primer/seal effects do not create runaway first-return or post-Watershed recovery.
- [x] `npm.cmd run balance:sim` passes and prints/records 0.11b visual-state hash delta evidence.

### S8. Verification and self-evaluation

**Acceptance criteria:**

- [x] Targeted tests for 0.11b pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] `npm.cmd run balance:sim` passes.
- [x] Dev server boots and browser check shows no console errors.
- [x] `docs/INDEX.md` is updated with shipped 0.11b status and `RESUME FROM` points to Slice 0.11c.
- [x] Self-evaluation block below is filled before declaring done.

---

## Verification rigor

Required commands for the implementation commit:

1. Targeted test command covering primer, seal, archive/condition, companion-placeholder, Miri, visual-state, and balance-report changes.
2. `npm.cmd run test`
3. `npm.cmd run build`
4. `npm.cmd run balance:sim`
5. Dev-server boot check at `http://127.0.0.1:5173/` with no console errors.

If a command fails, fix the failure inside this slice when it touches changed code or when it is a brittle count assertion invalidated by the new content. If a failure is already broken on main and unrelated, document it with evidence.

---

## Self-evaluation block

Fill this before declaring Slice 0.11b done:

```
Slice 0.11b self-evaluation
- Memory Primers added: 5 - `skylight_seed_cache`, `dockhand_return_drill`, `solder_label_habit`, `archive_margin_codes`, `rainline_postcard_routine`.
- Watershed Seals added: 3 - `seed_cache_vellum`, `dock_return_knot`, `archive_margin_stamp`.
- Archive records added: 5 - `primer_glyph_rubbing`, `seal_carving_index`, `glowhouse_seed_rainbook`, `dockhand_return_notches`, `archive_margin_stampbook`.
- Rainline Conditions added: 2 - `primer_fog`, `seal_weight`.
- Companion placeholder weights: 7 typed data-only entries covering all 0.11b primers and conditions.
- Miri/state-reactive lines added: 50 tagged `slice-0-11b-*` lines, split 25 primary / 25 panel.
- Save version unchanged: yes, `SAVE_VERSION` remains 20.
- Visual-state hash delta evidence: balance sim reports `contentDeltas=18/18`; 0.11b tests cover primer/seal/archive/condition markers and transitions.
- Aggregate modifier ceiling observed: +0% observed / +49% cap, PASS.
- Targeted tests: `npm.cmd run test -- src/sim/contentDensity0_11b.test.ts src/sim/memoryPrimer.test.ts src/sim/watershed.test.ts src/sim/signalArchive.test.ts src/village/visualState.test.ts src/village/hubZoneAssetCoverage.test.ts src/sim/balanceSimulation.test.ts` PASS, 7 files / 51 tests.
- Full test suite: `npm.cmd run test` PASS, 57 files / 420 tests.
- Build: `npm.cmd run build` PASS.
- Balance sim: `npm.cmd run balance:sim` PASS.
- Browser boot: in-app browser opened `http://127.0.0.1:5173/`, title screen present, console errors 0.
- Known risks: visual surfaces are intentionally text-only placeholder contracts; 0.11c remains the next content-density wave.
- Next slice: Slice 0.11c - Conditions + Remainder Density.
```
