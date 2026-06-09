> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.19 - Companion Roster + Tables

**Status:** SHIPPED 2026-05-08.
**Position in critical path:** Companion content expansion after the v21 Companion Sim Foundation.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/INDEX.md`, `docs/slices/SLICE_0_18_COMPANION_SIM_FOUNDATION.md`, `docs/workstreams/FINITE_CAP_CEILING_0.9.md`.
**Execution model:** Codex `/goal` bundled run. Non-visual content/table work only; 0.20 owns Habitat/Codex UI and visual placeholders.

---

## Objective

Expand the Companion Collection foundation to the first-ship content contract: **12 distinct companions**, habitat assignments for Glowhouse/Plaza future surfaces, and differentiated discovery tables that react to route, affinity, Memory Primer, and Rainline Condition context. Keep `SAVE_VERSION` at 21. Keep all companion cap math green: per-companion passive `<= +3%`, displayed total `<= +9%`, codex completion `<= +8%`, and aggregate modifier ceiling `<= +49%`.

This slice does **not** ship: Habitat/Codex UI (0.20), reveal cards (0.20), polish copy/reduced motion (0.21), companion sprites, habitat art, audio assets, Atlas Evidence, or Sister scenes.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.19 (Companion Roster + Tables) per docs/slices/SLICE_0_19_COMPANION_ROSTER_TABLES.md. The spec defines five sub-tasks (S1-S5), explicit acceptance criteria per sub-task, an iteration floor, out-of-scope guardrails, forbidden stop conditions, verification rigor, and a self-evaluation block. Author no visual assets. Keep SAVE_VERSION at 21. Stop only when all acceptance criteria are green, targeted tests/full suite/build/balance/browser pass, and docs/INDEX.md resumes from Slice 0.20.
```

---

## Iteration floor

The floor is the **complete acceptance criteria set across S1-S5**. Floor = ceiling.

---

## In-scope leverage areas

1. Expand companion definitions from four starter records to 12 first-ship records (S1)
2. Add habitat assignments and non-visual placeholder metadata for future UI (S2)
3. Differentiate route/affinity discovery tables and cover 0.11b/0.11c primer/condition weight gap-fill (S3)
4. Re-run cap math and balance simulator assertions against the 12-record roster (S4)
5. Documentation, self-evaluation, and commit hygiene (S5)

---

## Out-of-scope

- **Habitat/Codex UI, visible perch rendering, reveal cards** - slice 0.20 territory.
- **Companion polish copy and reduced-motion reveal variants** - slice 0.21 territory.
- **Companion sprites, icons, habitat illustrations, image prompts, audio stings** - visual/audio lanes.
- **Save schema bump** - forbidden; 0.19 adds content only and must stay on v21.
- **New first-class systems or backend features** - out of scope.
- **Refactors** - additive only unless an acceptance criterion is blocked.

---

## Asset-path contract

Do not generate, request, or load visual assets. Companion definitions may include `initials`, `paletteKey`, or `futureSpriteId` string fields, but runtime must remain text/data only.

---

## Sub-tasks

### S1. Twelve-companion roster

**Spec.** Expand `src/content/companionDefinitions.ts` from the 0.18 starter set to exactly 12 first-ship companion definitions. Preserve existing IDs where practical so v21 saves remain stable. Every companion must have a unique ID, unique name, affinity, passive channel, passive value, discovery weight, initials, and flavor.

**Acceptance criteria:**
- [x] `getAllCompanionDefinitions()` returns exactly 12 records.
- [x] Existing 0.18 companion IDs remain valid.
- [x] Companion IDs and names are unique.
- [x] Every passive value is `<= 3`.
- [x] Every modifier channel has at least one companion.
- [x] Unit tests cover count, uniqueness, existing-ID compatibility, passive cap, and channel coverage.

### S2. Habitat assignments and placeholder metadata

**Spec.** Add non-visual habitat metadata to each companion definition. 0.20 will use this to place text-only habitats inside Glowhouse and Plaza. For 0.19, metadata only: no UI, no sprites, no images.

Suggested type:

```typescript
type CompanionHabitatId = "glowhouse" | "plaza";

interface CompanionDefinition {
  habitat: CompanionHabitatId;
  paletteKey: string;
  futureSpriteId: string;
}
```

**Acceptance criteria:**
- [x] `CompanionHabitatId` is typed.
- [x] Every companion has `habitat`, `paletteKey`, and `futureSpriteId`.
- [x] Both `glowhouse` and `plaza` have at least three companions.
- [x] Metadata is plain strings only and loads no assets.
- [x] Tests cover habitat distribution and placeholder metadata.

### S3. Discovery tables and hybrid weight gap-fill

**Spec.** Upgrade discovery table helpers so route context matters. `getCompanionDiscoveryTable` should accept an optional `RouteId` and apply route/affinity weighting while preserving the existing Memory Primer / Rainline Condition placeholder multipliers. Companions should remain discoverable from every route, but route-aligned companions should have higher weight.

The existing `COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS` must cover every 0.11b/0.11c Memory Primer and Rainline Condition ID listed in content exports.

**Acceptance criteria:**
- [x] `getCompanionDiscoveryTable(state, routeId?)` accepts route context.
- [x] Route-aligned companions receive higher weight than their baseline table weight.
- [x] All 0.11b/0.11c Memory Primer IDs have companion discovery placeholders.
- [x] All 0.11b/0.11c Rainline Condition IDs have companion discovery placeholders.
- [x] Route-return discovery uses the route-context table.
- [x] Deterministic discovery tests still pass after table expansion.
- [x] Unit tests cover route weighting and gap-fill coverage.

### S4. Cap and balance assertions

**Spec.** Keep the 0.18 cap helpers green with the 12-companion roster. The balance simulator must still report companion displayed total, codex bonus, bond cap status, and aggregate ceiling. No save migration is allowed.

**Acceptance criteria:**
- [x] `SAVE_VERSION` remains 21.
- [x] Displayed companion total remains `<= 9`.
- [x] Per-companion passive remains `<= 3`.
- [x] Codex completion bonus remains `<= 8`.
- [x] Aggregate modifier ceiling remains `<= +49%`.
- [x] `npm.cmd run balance:sim` reports companion caps as PASS.
- [x] Tests cover a three-displayed-companion max-cap fixture.

### S5. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.19 shipped status and a `RESUME FROM` note naming Slice 0.20. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [x] `docs/INDEX.md` marks 0.19 shipped.
- [x] `docs/INDEX.md` names Slice 0.20 as the resume point.
- [x] `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Browser boot check passes with no console errors.
- [x] Self-evaluation covers iterations, leverage areas, forks, pattern fit, bundling, pre-existing breakage, acceptance count, and cap math.
- [x] Slice commit subject includes `SLICE_0_19`.

---

## Forbidden stops

- "Full companion art is missing." No. 0.19 ships data only.
- "Habitat UI is missing." No. 0.20 owns UI.
- "Save migration is needed." No. Keep v21.
- "Existing four starter companions are enough." No. 0.19's objective is exactly 12 first-ship companions.
- "Route tables can stay generic." No. Route context must affect weights.
- "Refactor would be cleaner." No. Additive only unless tests prove otherwise.

---

## Verification rigor

1. Targeted tests for companion definitions, discovery tables, companion sim helpers, save version stability, and balance cap fixtures.
2. Full suite: `npm.cmd run test`.
3. Production build: `npm.cmd run build`.
4. Balance sim: `npm.cmd run balance:sim`.
5. Browser boot: in-app browser at `http://127.0.0.1:5173/`, console error count zero.

---

## Completion self-evaluation template

Before declaring done, produce:

1. **Iterations used.**
2. **Distinct leverage areas.**
3. **Forks encountered.**
4. **Honesty check on pattern fit.**
5. **Bundling call.**
6. **Pre-existing breakage.**
7. **Final acceptance count.**
8. **Cap math sanity.**

---

## Completion self-evaluation

1. **Iterations used.** One implementation iteration after the spec commit.
2. **Distinct leverage areas.** Companion roster content, habitat placeholder metadata, route-context discovery weighting, 0.11b/0.11c placeholder coverage tests, companion cap fixtures, balance-sim verification.
3. **Forks encountered.** No design fork. 0.20 remains responsible for visible Habitat/Codex UI and reveal cards.
4. **Honesty check on pattern fit.** The slice is additive and keeps the 0.18 companion engine authoritative. Route weighting is data-driven through existing `RouteId` definitions and does not introduce UI or save schema changes.
5. **Bundling call.** Correct bundle size for 0.19: content/table expansion plus cap tests. Habitat UI stayed out of scope.
6. **Pre-existing breakage.** No tests were broken on `main` at the start of this slice. `src/App.css` had a pre-existing uncommitted responsive objective-strip change and was not touched for this slice.
7. **Final acceptance count.** 34/34 acceptance checks complete.
8. **Cap math sanity.** `npm.cmd run balance:sim` reports companion displayed `+7% / +9%`, codex `+8% / +8%`, bond window `120 / 120 PASS`, and aggregate modifier ceiling `+15% / +49% PASS`.
