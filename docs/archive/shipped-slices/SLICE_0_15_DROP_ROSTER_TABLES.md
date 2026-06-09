> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.15 - Drop Roster + Tables

**Status:** /goal-ready master spec. Created 2026-05-08.
**Position in critical path:** Hybrid slice after 0.14 Drops Sim Foundation.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `docs/archive/prompts/drop_icons_v1_GEMINI_DESIGN_PROMPT.md`.
**Execution model:** Codex `/goal` bundled run. Authoritative content source is `drop_icons_v1_GEMINI_DESIGN_PROMPT.md` section 5.

---

## Objective

Replace the 0.14 starter drop content with the full non-visual Expedition Drops roster: exactly 24 canonical drop IDs, six four-piece sets, route-specific drop tables for every current route, and cap/balance assertions proving the roster remains inside the locked hybrid modifier ceiling. This slice is data, simulation, save normalization, and tests only.

No save version bump is allowed. `SAVE_VERSION` remains 20. Existing 0.14 starter saves must continue loading by normalizing legacy starter IDs into the new canonical roster where a clear equivalent exists, and by preserving the existing malformed equipped-instance-id normalization.

This slice does **not** ship Dispatch Locker UI, reveal cards, icon rendering, animations, audio stingers, companion code, Atlas evidence wiring, or any pixel art. Icon paths are data strings only; missing files are not a blocker.

---

## /goal directive

```
/goal Implement Slice 0.15 (Drop Roster + Tables) per docs/slices/SLICE_0_15_DROP_ROSTER_TABLES.md. Use docs/archive/prompts/drop_icons_v1_GEMINI_DESIGN_PROMPT.md section 5 as the canonical roster source. Ship exactly 24 dotted Drop IDs, six sets, differentiated route tables, save-load legacy starter normalization without a save bump, cap assertions, targeted tests, full suite, build, balance sim, browser boot, and the self-evaluation block. Do not stop on missing visual assets, missing Drop UI, or the old starter IDs differing from the new canonical dotted IDs.
```

---

## Iteration floor

The floor is every acceptance criterion in S1-S7 green. Floor = ceiling.

---

## In-scope leverage areas

1. Full 24-drop roster using exact IDs from the Gemini prompt section 5.
2. Six set definitions with four pieces each.
3. Differentiated route drop tables for all `ROUTE_ORDER` routes.
4. Cap assertions for item, channel, set, total set, pity, and aggregate ceiling.
5. Save/load normalization for legacy 0.14 starter IDs and malformed equipped state.
6. Balance-simulator assertions covering route tables and roster caps.
7. Documentation/index updates and self-evaluation.

---

## Out-of-scope

- Dispatch Locker UI, reveal cards, equip controls, icon components, CSS reveal animation, or panel state.
- Any visual asset generation, requests, placeholder art files, or checks that require PNGs to exist.
- Companion system code or companion discovery tables beyond leaving existing placeholders intact.
- Atlas Evidence Ledger or postcard origin wiring.
- Save schema v21 or v22 migrations.
- Refactors outside drop data, drop sim, save normalization, and focused tests.
- Tuning unrelated route rewards, project costs, or prestige math.

---

## Canonical roster

Runtime `DropDefId` values must match the prompt IDs exactly:

- Canal Silt: `drop.silt_glass`, `drop.canal_spool`, `drop.drain_hook`, `drop.pebble_knot`
- Lantern Watch: `drop.amber_loupe`, `drop.wick_trimmer`, `drop.match_tin`, `drop.lantern_bead`
- Greenline Cuttings: `drop.mossglass`, `drop.fern_tube`, `drop.graft_tube`, `drop.seed_pod`
- Beacon Relay: `drop.pylon_mirror`, `drop.antenna_glass`, `drop.relay_coil`, `drop.signal_pip`
- Switchyard Hand: `drop.wrench_lens`, `drop.pipe_strap`, `drop.oil_cloth`, `drop.bolt_lanyard`
- Hatch Dust: `drop.etched_glass`, `drop.hatch_wrench`, `drop.patina_coin`, `drop.dust_vial`

Slot totals must be eight Lens, eight Kit, and eight Charm records. Rarity tiers must include Common, Uncommon, Rare, Epic, and Legendary.

---

## Sub-tasks

### S1. Full roster definitions

**Spec.** Update `src/content/dropDefinitions.ts` so `getAllDropDefinitions()` returns exactly the 24 canonical records above in stable set order. Each definition includes diegetic name, slot, base rarity, modifier channel, rarity-bounded modifier range, set membership, route hint, icon path, and flavor.

**Acceptance criteria:**
- [x] Exactly 24 drop definitions ship, using the exact dotted IDs listed in this spec.
- [x] Slot totals are eight Lens, eight Kit, eight Charm.
- [x] All five rarity tiers appear at least once.
- [x] Every definition has a non-empty name, flavor, route hint, icon path, set membership, modifier channel, and bounded range.
- [x] `iconPath` is data-only and no test requires the image file to exist.
- [x] Existing lookup helpers still return `undefined` for unknown IDs.

### S2. Six four-piece set tables

**Spec.** Replace the single starter set with six four-piece `SetDefinition` records: Canal Silt, Lantern Watch, Greenline Cuttings, Beacon Relay, Switchyard Hand, and Hatch Dust. Every set references exactly four canonical drop IDs from the matching set.

**Acceptance criteria:**
- [x] Exactly six sets ship.
- [x] Every set has exactly four pieces and all piece IDs exist.
- [x] Every drop belongs to exactly one set.
- [x] Per-set bonus remains structurally capped at +6%.
- [x] Total active set bonus remains capped at +12%.
- [x] Set copy stays diegetic and avoids casino-coded language.

### S3. Route-specific drop tables

**Spec.** Replace the uniform starter `DROP_TABLES` with route-specific weights for every current `ROUTE_ORDER` route. Tables should favor nearby thematic sets while keeping cross-route coverage possible. Every route table must have positive base chance, positive weights, and valid rarity weights.

**Acceptance criteria:**
- [x] `DROP_TABLES` has an entry for every `ROUTE_ORDER` route.
- [x] Every table references only canonical 24-drop IDs.
- [x] At least six distinct table signatures exist across the route list.
- [x] Each route table has at least six weighted entries and at least two represented sets.
- [x] First-run routes favor Canal Silt/Lantern Watch; late routes favor Switchyard Hand/Hatch Dust without hard-locking any slot.
- [x] Existing route-return generation tests still use real tables rather than mocks.

### S4. Cap and pity invariants

**Spec.** Extend drop tests so the full roster proves the locked hybrid caps end-to-end: per-item <= +8%, per-channel direct sum <= +20%, per-set <= +6%, total set <= +12%, aggregate modifier ceiling <= +49%, and pity never drifts above `nextGuaranteedRareAt + 1` in generation harnesses.

**Acceptance criteria:**
- [x] Full roster ranges never exceed +8%.
- [x] A constructed three-slot equip clamps same-channel direct modifiers to +20%.
- [x] A constructed multi-set equip clamps total set bonuses to +12%.
- [x] Route-return harness records max pity <= `nextGuaranteedRareAt + 1`.
- [x] Balance sim reports aggregate ceiling pass with theoretical +49%.
- [x] No new flaky cap assertions.

### S5. Save compatibility without schema bump

**Spec.** Keep `SAVE_VERSION === 20`. Add legacy starter ID normalization for clear 0.14 equivalents:

- `silt_glass_lens` -> `drop.silt_glass`
- `canal_spool_kit` -> `drop.canal_spool`
- `drain_hook_kit` -> `drop.drain_hook`
- `pebble_knot_charm` -> `drop.pebble_knot`
- `lantern_receipt_charm` -> `drop.lantern_bead`
- `canal_memory_lens` -> `drop.silt_glass`

**Acceptance criteria:**
- [x] `SAVE_VERSION` remains 20.
- [x] A v20 save with legacy starter IDs loads into canonical IDs.
- [x] Equipped instance IDs still normalize to `null` when absent from inventory.
- [x] Unknown inventory definitions are still dropped with one warning.
- [x] Golden drops save round-trips with canonical IDs.
- [x] No save migration test is skipped.

### S6. Simulator and route-table proof

**Spec.** Extend the existing simulator tests or focused drop balance tests so a 20h/100h harness uses the full roster, validates route table coverage, and confirms no cap drift under real route-return flow.

**Acceptance criteria:**
- [x] 20h sim still generates bounded drops and aggregate <= +49%.
- [x] 100h route-return harness remains corruption-free.
- [x] At least one generated drop from every slot appears in deterministic route-table sampling.
- [x] Route tables preserve unique instance IDs and resolvable equipped IDs.
- [x] `npm.cmd run balance:sim` reports aggregate +49% ceiling pass.

### S7. Documentation and self-evaluation

**Spec.** Update `docs/INDEX.md` after implementation with 0.15 shipped status and a `RESUME FROM` note naming Slice 0.16. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [x] `docs/INDEX.md` includes the 0.15 spec row and current status.
- [x] After implementation, `docs/INDEX.md` names Slice 0.16 as the resume point.
- [x] Self-evaluation covers iterations used, forks, pattern fit, bundling, pre-existing breakage, acceptance count, and cap math.
- [x] Slice commit subject includes `SLICE_0_15`.

---

## Verification rigor

Every implementation iteration must run:

1. Targeted Vitest file(s) for the criterion just changed.
2. Full suite: `npm.cmd test`.
3. Build: `npm.cmd run build`.
4. Balance report: `npm.cmd run balance:sim`.
5. Boot check: dev server starts, app renders, and browser console has no load errors.

---

## Forbidden stops

- "Slice 0.15 spec does not exist." **NO.** This file is the spec.
- "The visual prompt IDs contain dots and the code used old starter IDs." **NO.** Use dotted IDs and normalize legacy starter IDs on load.
- "Visual assets are missing." **NO.** Icon paths are data only in this slice.
- "Drop UI is missing." **NO.** Dispatch Locker is Slice 0.16.
- "The route roster is larger than the 0.14 starter table." **NO.** Differentiate every current route table.
- "Save migration is not needed." **NO.** No schema bump is needed, but save compatibility tests are required.
- "Existing tests are flaky." **NO.** Stabilize relevant tests touched by this slice.

---

## Self-evaluation report

Before declaring done, produce:

1. **Iterations used.** Count distinct work passes.
2. **Distinct leverage areas.** Map each iteration to S1-S7.
3. **Forks encountered.** Note viable alternatives and why the chosen path won.
4. **Honesty check on pattern fit.** State where 0.14 patterns fit or needed adjustment.
5. **Bundling call.** Say whether roster, tables, and cap tests belonged together.
6. **Pre-existing breakage.** List tests already broken on `main`, if any.
7. **Final acceptance count.** Green/amber/red count across criteria.
8. **Cap math sanity.** Report max observed aggregate modifier and confirm +49% ceiling pass.

---

## Completion self-evaluation

Slice 0.15 self-evaluation
- Iterations used: 4 distinct passes - spec/index, roster/tables, save/test hardening, verification/docs.
- Distinct leverage areas: S1/S2 full roster and sets; S3 route-specific tables; S4/S6 cap, pity, route-table, and simulator proof; S5 v20 legacy starter normalization; S7 docs and self-eval.
- Forks encountered: kept exact dotted prompt IDs rather than preserving old starter IDs as runtime IDs, because the roadmap named the prompt roster as source of truth; added save-load normalization so existing v20 starter saves do not lose clear equivalents.
- Pattern fit: the 0.14 seams fit cleanly. `dropDefinitions.ts` stayed the data source, `drops.ts` stayed pure generation/cap math, and save normalization remained in `save.ts`.
- Bundling call: roster, route tables, and cap tests belonged together because route weights and set memberships directly affect generation and cap invariants.
- Pre-existing breakage: none observed. `src/App.css` was already modified before this slice and was not touched or staged.
- Final acceptance count: 39 green, 0 amber, 0 red.
- Cap math sanity: `npm.cmd run balance:sim` reported aggregate modifier ceiling observed `+0% / +49% PASS`.
- Targeted tests: `npm.cmd run test -- src/content/dropDefinitions.test.ts src/sim/drops.test.ts src/sim/drops.multiset.test.ts src/sim/drops.balance.test.ts src/sim/saveLoad.test.ts src/sim/contentDensity0_11a.test.ts src/sim/contentDensity0_11c.test.ts` passed, 7 files / 69 tests.
- Full suite: `npm.cmd run test` passed, 58 files / 431 tests.
- Build: `npm.cmd run build` passed.
- Balance sim: `npm.cmd run balance:sim` passed.
- Browser boot: in-app browser loaded `http://127.0.0.1:5173/`, title `Neon Village Idle`, app root present, start/continue affordance present, console errors 0.
- Save version landed: `SAVE_VERSION` remains 20; no schema bump.
- Placeholder/UI status: no visual UI was added in this slice. Drop icons remain data-only `iconPath` strings for Slice 0.16 to render through text-only placeholders.
- Next slice: Slice 0.16 - Dispatch Locker + Reveals.

