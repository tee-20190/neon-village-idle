> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.14 — Drops Sim Foundation

**Status:** /goal-ready master spec. Created 2026-05-07.
**Position in critical path:** First hybrid slice (per `docs/HYBRID_ROADMAP_2026_05_07.md`). Runs in parallel with hub M3–M5 polish.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md` (strategic lock), `docs/STEAM_VISION.md` (lane), `docs/PHASE_1_PLAN.md` (sequencer), `docs/workstreams/FINITE_CAP_CEILING_0.9.md` (cap enforcement contract).
**Execution model:** Codex `/goal` bundled run. Mirrors the 0.13 Ascension Spine spec structure. Per `reference_codex_goal_feature.md`, /goal handles multi-component work autonomously when the spec verifies its own work.

---

## Objective

Implement the simulation foundation for the **Expedition Drops** system per the hybrid roadmap. The engine generates probabilistic equipment drops on expedition route returns, enforces per-item / channel / set / aggregate caps, manages a pity counter to prevent rare-drop drought, gates unlock behind first Flooded Server Farm clear, persists inventory + equipped + pity + discovered + set state under `SAVE_VERSION` 20 (skipping 19), and exposes a derived `getActiveDropModifiers` utility for downstream sim consumers.

This slice does **not** ship: Dispatch Locker UI (slice 0.16), full 24-item drop roster + 6 sets (slice 0.15), reveal cards (0.16), drop animations, audio stingers (0.8b), companion-system code (0.18). The objective is a fully-tested, simulator-validated drop engine with **6 starter drop definitions** sufficient to exercise every code path.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.14 (Drops Sim Foundation) per docs/slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md. The spec defines seven sub-tasks (S1–S7), explicit acceptance criteria per sub-task, an iteration floor, out-of-scope guardrails, and forbidden stop conditions. At each iteration: produce a ranked candidate list of remaining work with justification for the chosen target over alternatives. Distinct leverage areas across iterations (do not extend prior work — pick the next sub-task or the next failing acceptance criterion). After each iteration: targeted test (red→green if new) + full suite + build + boot check. Stop only when every acceptance criterion in S1–S7 is green and the self-evaluation report is produced. Do not stop on "drop UI is missing" — drop UI is 0.16, out of scope. Do not stop on "drop roster is only 6 items" — 6 starters are sufficient for engine validation, full roster ships in 0.15. Do not stop on "balance numbers feel light" — the cap ladder is locked in HYBRID_ROADMAP_2026_05_07.md, not negotiable in this slice.
```

---

## Iteration floor

The floor is the **complete acceptance criteria set across S1–S7**. /goal must continue iterating until every checkbox below passes. Floor = ceiling.

---

## In-scope leverage areas (pick one per iteration)

1. Save schema v18→v20 design + migration + grandfather-forward tests (S1)
2. Drop type system + ModifierChannel union + SetId taxonomy (S2)
3. Drop generation engine + rarity rolls + pity counter + deterministic seed (S3)
4. Route-return hook + per-route drop tables + unlock-gate logic (S4)
5. `getActiveDropModifiers` derived utility + cap-clamping math (S5)
6. Six starter drop definitions (S6)
7. Simulator tests + balance assertions + golden saves (S7)
8. Cross-cutting: TypeScript types, save round-trip tests, unit tests
9. Cross-cutting: bug fixes in pre-existing code only when they block S1–S7

---

## Out-of-scope (forbidden work targets)

- **Dispatch Locker UI, reveal cards, equip swap UI, drop refinement UI** — slice 0.16 territory.
- **Full 24-item drop roster + 6 sets** — slice 0.15 territory. This slice ships exactly 6 starter definitions sufficient to exercise every engine code path.
- **Companion system** — slice 0.18 territory.
- **Atlas Evidence Ledger origin tagging from drops** — slice 0.22 territory. For 0.14, drops carry their `acquisitionRoute` field but no Atlas wiring.
- **Combat, active gear farming, uncapped stat inflation** — forever out of scope.
- **Drop reveal animations, audio stingers, particle effects** — slice 0.16 polish + slice 0.8b SFX.
- **Set bonus visualization, equip-state UI affordances** — slice 0.16 territory.
- **BigNumber, mobile-specific drop behavior, offline-mode drop catch-up beyond what existing offline state machinery already covers**.
- **Refactors of pre-existing systems** (resources, expedition, prestige, archive, conditions) except where strictly required to add the namespaced `state.drops` object cleanly.
- **Renaming or restructuring `RouteId`, `state.expedition`, or other shared types** — additive only.

---

## Asset-path contract

No new visual assets are required for slice 0.14. Drop icons are data fields on `DropDefinition` records but no icon files need to exist on disk. Slice 0.16 (Dispatch Locker UI) ships the icon-loading + fallback-rendering contract; for 0.14, icons are string paths only and never rendered.

---

## Sub-tasks

### S1. Save schema v18→v20 — `drops` namespace

**Spec.** Add a `drops` property to `GameState`. Bump `SAVE_VERSION` from 18 to 20 (skipping 19 — that slot is reserved for any emergency migration that must ship between 0.13 and 0.14). Update `SUPPORTED_SAVE_VERSIONS` to include 19 and 20. Document the v19 reservation in code comments.

New types:
```typescript
type DropRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
type DropSlot = 'lens' | 'kit' | 'charm';
type ModifierChannel =
  | 'route_yield'
  | 'route_duration'
  | 'condition_tolerance'
  | 'rare_evidence_chance'
  | 'major_expedition_prep'
  | 'supply_refund_chance';
type DropDefId = string;
type SetId = string;

interface DropInstance {
  instanceId: number;          // monotonic from state.drops.nextInstanceId
  defId: DropDefId;
  rolledRarity: DropRarity;    // locked at acquisition
  rolledModifierValue: number; // within def's rarity-bounded range; bounded by per-item +8% cap
  refinementLevel: number;     // 0..N; +1 per duplicate consumed
  acquiredAt: number;          // game-time tick
  acquiredRoute: RouteId | null;
}

interface DropsState {
  inventory: DropInstance[];
  equipped: { lens: number | null; kit: number | null; charm: number | null };  // instanceId references
  pity: {
    routeReturnsSinceRare: number;
    nextGuaranteedRareAt: number;     // typically 20
    unlockGuaranteeFired: boolean;    // true once first post-unlock route return has guaranteed Common/Uncommon
  };
  discoveredDefs: DropDefId[];        // for future codex/locker view
  unlocked: boolean;                  // false until first Flooded Server Farm clear
  nextInstanceId: number;             // monotonic
}
```

`createInitialGameState` includes default `drops: { inventory: [], equipped: { lens: null, kit: null, charm: null }, pity: { routeReturnsSinceRare: 0, nextGuaranteedRareAt: 20, unlockGuaranteeFired: false }, discoveredDefs: [], unlocked: false, nextInstanceId: 1 }`.

Migration v18→v20 backfills the default `drops` object. Migration v19→v20 is also defined as a no-op for forward compatibility.

Input normalization on load: equipped `instanceId` not present in inventory → set to `null`. Inventory entries with unknown `defId` → drop silently with a console warning. `routeReturnsSinceRare` clamped to `[0, nextGuaranteedRareAt + 5]`. `unlocked` coerced to boolean.

**Acceptance criteria:**
- [ ] `SAVE_VERSION === 20` everywhere it appears.
- [ ] `SUPPORTED_SAVE_VERSIONS` includes 19 and 20; v19 slot documented as reserved in code.
- [ ] All new types compile with no `any` leaks.
- [ ] A v18 save (synthesized fixture) loads cleanly into v20 with `state.drops` populated to defaults. Test asserts deep equality.
- [ ] A v20 save round-trips serialize→deserialize unchanged.
- [ ] A v20 save with `equipped.lens === 9999` (non-existent instanceId) normalizes to `null` on load. Test asserts.
- [ ] A v20 save with an inventory entry whose `defId` is not in the starter roster is dropped silently with a single console warning. Test asserts.
- [ ] No save-related tests regress. Full suite passes.
- [ ] TypeScript build passes with no new errors or `@ts-ignore` directives.

### S2. Drop type system + SetId taxonomy

**Spec.** Define `DropDefinition` interface and place under `src/content/dropDefinitions.ts`. Define `SetDefinition` similarly. Define rarity → modifier-value-range mapping (Common: [+1%, +3%], Uncommon: [+2%, +5%], Rare: [+4%, +6%], Epic: [+5%, +7%], Legendary: [+6%, +8%]) — the hard cap is +8%; rarity tier shifts the floor.

```typescript
interface DropDefinition {
  id: DropDefId;
  name: string;                              // diegetic name e.g. "Signal Lens (canal-grade)"
  slot: DropSlot;
  baseRarity: DropRarity;                    // floor rarity; can roll up via pity
  modifierChannel: ModifierChannel;
  modifierValueRange: [number, number];      // bounded by rarity table
  setMembership: SetId | null;
  acquisitionRouteHint: RouteId | null;      // null means any route
  iconPath: string;                          // data only in 0.14; not loaded
  flavor: string;                            // single sentence
}

interface SetDefinition {
  id: SetId;
  name: string;
  pieceDefIds: DropDefId[];                  // 4 pieces typical
  bonusChannel: ModifierChannel;
  bonusValuePerPiece: number;                // capped at +6% per completed set
  flavor: string;
}
```

Module exports: `getDropDefinition(id)`, `getSetDefinition(id)`, `getRarityValueRange(rarity)`, `getAllDropDefinitions()`, `getAllSetDefinitions()`.

**Acceptance criteria:**
- [ ] `src/content/dropDefinitions.ts` exists, exports the named functions, no `any` leaks.
- [ ] Rarity-to-range table is a single source of truth (constant table, not duplicated logic).
- [ ] All exports have TypeScript types and JSDoc-style comments.
- [ ] Unit tests cover lookup-by-id, fallback for unknown id (returns `undefined`), and rarity-range correctness.

### S3. Drop generation engine + pity counter

**Spec.** New module `src/sim/drops.ts`. Pure functions, no side effects on `GameState` outside the returned diff. Deterministic given a seed.

Key functions:
```typescript
function generateDropOnRouteReturn(
  state: GameState,
  routeId: RouteId,
  seed: number
): { newDrop: DropInstance | null; updatedPity: DropsState['pity']; updatedNextInstanceId: number };

function rollRarity(
  baseRarity: DropRarity,
  pity: DropsState['pity'],
  seed: number
): DropRarity;

function rollModifierValue(
  rarity: DropRarity,
  range: [number, number],
  seed: number
): number;
```

Generation logic:
1. If `state.drops.unlocked === false`, return `{ newDrop: null, updatedPity: state.drops.pity, updatedNextInstanceId: state.drops.nextInstanceId }`. No-op until unlock.
2. If `state.drops.unlocked === true && state.drops.pity.unlockGuaranteeFired === false`, force one Common-or-Uncommon drop on this return. Set `unlockGuaranteeFired: true`. This honors the unlock-guarantee contract from the roadmap.
3. Otherwise, route the seed through a base drop-chance roll (per-route base chance defined in S4). On hit:
   - Pick a `DropDefinition` from the route's drop table (S4) weighted by tier weights.
   - Roll rarity via `rollRarity` — pity counter promotes baseRarity by one tier when `routeReturnsSinceRare >= nextGuaranteedRareAt` and the rolled rarity would otherwise be below Rare.
   - Roll modifier value via `rollModifierValue`.
   - Allocate `instanceId = state.drops.nextInstanceId`; bump.
   - Update pity: if rolled rarity ≥ Rare, reset `routeReturnsSinceRare = 0`; else increment.
4. On miss: increment `routeReturnsSinceRare`. Return `null` drop.

Determinism: every roll uses a derived seed (e.g. `hash(seed, routeId, fieldName)`) so the same inputs always produce the same outputs. Test fixtures use known seeds for assertion.

**Acceptance criteria:**
- [ ] `src/sim/drops.ts` exists with the three named pure functions.
- [ ] Functions never mutate input state; return diffs only.
- [ ] Deterministic: identical inputs (state snapshot + routeId + seed) produce identical outputs across runs. Test asserts via golden output.
- [ ] Unlock gate honored: `unlocked === false` → null drop, no pity mutation.
- [ ] Unlock guarantee fires exactly once: first post-unlock call returns a Common/Uncommon drop and sets `unlockGuaranteeFired = true`.
- [ ] Pity guarantee fires: simulating 20 misses then a hit returns a Rare+ drop and resets `routeReturnsSinceRare`.
- [ ] Per-item +8% modifier cap is structurally impossible to exceed because `modifierValueRange` upper bound is 8 and the roll is clamped to the range. Test asserts no roll exceeds 8.
- [ ] Unit tests cover each branch including no-unlock, unlock-guarantee, base-chance miss, base-chance hit non-pity, pity hit, post-pity reset.

### S4. Route-return hook + drop tables + unlock gating

**Spec.** Modify `completeExpedition` (or whichever existing function finalizes a route return — search `completeExpedition`, `finishRoute`, `expeditionReturn`, `applyExpeditionReturn`). Insert a single call to `generateDropOnRouteReturn` after existing reward distribution, before save persistence. Apply the returned diff to `state.drops`. If `newDrop !== null`, push to `inventory`, add `defId` to `discoveredDefs` if not present.

Define per-route drop tables in `src/content/dropDefinitions.ts` as a `Map<RouteId, DropTable>`. For 0.14, every route gets the same minimal table referencing the 6 starter defs. Slice 0.15 differentiates route tables.

```typescript
interface DropTable {
  baseChance: number;             // 0..1; e.g. 0.15 = 15% base drop chance per return
  weights: { defId: DropDefId; weight: number }[];
}
```

Unlock gate: when the route just completed is `flooded-server-farm` (or whichever existing route corresponds to the dev's "Flooded Server Farm" terminology — verify against `src/content/expeditionRoutes.ts`) AND `state.drops.unlocked === false`, set `unlocked = true` *before* invoking `generateDropOnRouteReturn`. The unlock-guarantee branch in S3 then fires on this same return.

Edge case: if the player's first-ever route clear is Flooded Server Farm AND drop generation would normally fire, the unlock-guarantee path takes precedence over the base-chance roll for this specific return.

**Acceptance criteria:**
- [ ] `completeExpedition` (or equivalent) invokes `generateDropOnRouteReturn` after existing rewards, before save persistence.
- [ ] Unlock gate triggers correctly on first Flooded Server Farm clear: `state.drops.unlocked` flips false→true, unlock-guarantee branch fires.
- [ ] After unlock, every subsequent route return invokes drop generation; pre-unlock returns are no-ops.
- [ ] Drop tables exist for all 6 existing routes with starter weights.
- [ ] Test: synthesize a state with no Flooded Server Farm clear; complete a different route 100× → `state.drops.unlocked` stays false, `inventory` stays empty.
- [ ] Test: synthesize a state at the unlock threshold; complete Flooded Server Farm once → `unlocked` becomes true, exactly one drop appears in inventory, rarity is Common or Uncommon.
- [ ] Test: post-unlock, 20 missed returns followed by 1 return → pity rolls a Rare+ drop.
- [ ] No regression in existing expedition reward distribution. Full suite passes.

### S5. `getActiveDropModifiers` derived utility + cap enforcement

**Spec.** New pure derived function in `src/sim/drops.ts`:

```typescript
function getActiveDropModifiers(state: GameState): {
  byChannel: Record<ModifierChannel, number>;          // capped sum per channel
  setBonusByChannel: Record<ModifierChannel, number>;  // capped set bonuses
  totalSetBonus: number;                               // capped at 12
  aggregateMaxApplied: number;                         // diagnostic only
};
```

Logic:
1. For each equipped slot, look up the equipped `DropInstance`. Read its modifier channel + rolled modifier value.
2. Sum per-channel modifier values across equipped slots. **Clamp each channel sum to +20%.**
3. For each set, count equipped pieces from `pieceDefIds`. If count ≥ 2, set bonus is active for that set at `bonusValuePerPiece × min(count, 4)` percent. **Clamp per-set bonus to +6%.**
4. Sum all set bonuses by channel. **Clamp total set bonus across all channels to +12%.**
5. Return both per-channel direct modifiers and per-channel set bonuses, plus a diagnostic `aggregateMaxApplied` showing the total active modifier sum (informational).

Downstream consumers (in this slice, none yet; in 0.15+ the routes/projects/expeditions sim will consume these via `state.drops` derivation) read this single function rather than poking inventory directly.

**Acceptance criteria:**
- [ ] Function is pure: no state mutation, identical inputs always produce identical outputs.
- [ ] Per-item modifier values never exceed +8% (already enforced upstream in S3, asserted again here for defense in depth).
- [ ] Per-channel sum never exceeds +20% even with 3 equipped items all on same channel at +8% each (would naturally sum to +24%, must clamp to +20%).
- [ ] Per-set bonus never exceeds +6% even with 4-piece set + above-baseline `bonusValuePerPiece`.
- [ ] Total set bonus across all sets never exceeds +12% even with multiple sets active.
- [ ] Test: golden state with full 3-slot equip + 1 completed set → asserted `byChannel` and `setBonusByChannel` match expected.
- [ ] Balance simulator assertion: across a 20-hour simulated playthrough, `aggregateMaxApplied` never exceeds the theoretical aggregate ceiling (+49% per `HYBRID_ROADMAP_2026_05_07.md` numbers).

### S6. Six starter drop definitions

**Spec.** Six starter `DropDefinition` records live in `src/content/dropDefinitions.ts` along with **one** `SetDefinition` covering 2 of the 6 starters (so set logic is exercised but content load is minimal). Names must be diegetic and cozy; flavor sentences must avoid casino-language per the cozy presentation contract.

Coverage:
- 2 Lens-slot drops (1 Common-base, 1 Rare-base); the Rare-base Lens belongs to "Canal Memory" set.
- 2 Kit-slot drops (1 Uncommon-base, 1 Epic-base); the Epic-base Kit belongs to "Canal Memory" set.
- 2 Charm-slot drops (1 Common-base, 1 Legendary-base); neither belongs to a set.

This exercises: every slot, all 5 rarity tiers via 5 distinct base rarities, set membership for at least 2 pieces, every modifier channel reachable across the 6 (some channels can be unreachable in this minimal set; that's fine — full coverage is 0.15).

**Acceptance criteria:**
- [ ] 6 starter `DropDefinition` records exported.
- [ ] 1 starter `SetDefinition` (Canal Memory, 2 pieces) exported. `pieceDefIds` references the correct 2 starters.
- [ ] All 5 rarity tiers represented across the 6 base rarities.
- [ ] All 3 slots represented (2 each).
- [ ] Modifier values stay inside their rarity-range table.
- [ ] Names + flavor sentences read as diegetic cozy salvage, not loot-grind clutter. Subjective acceptance: a reader unfamiliar with the project should not say "this sounds like a slot machine."

### S7. Simulator tests + balance assertions + golden saves

**Spec.** Add to the existing balance-simulator harness (or create a focused `drops.balance.test.ts` if the existing harness is hard to extend). Required assertions:

- A 20-hour simulated playthrough generates between N and M drops total. (Bounds derived from base chance × routes-per-hour; calibrate during implementation, document the bounds in the test.)
- No simulated playthrough produces an `aggregateMaxApplied` exceeding +49%.
- A 100-hour simulated playthrough produces no save-state corruption (inventory length monotonic, instanceIds unique, equipped instanceIds always resolve).
- The unlock-guarantee fires exactly once across any simulated playthrough that reaches the unlock condition.
- The pity counter never drifts above `nextGuaranteedRareAt + 1`.

Add at least one golden-save fixture: a v20 save with 12 inventory entries, all 3 slots equipped, 1 set fully active, partial pity counter. Round-trip test.

**Acceptance criteria:**
- [ ] Drop balance test added to the simulator suite. Asserts the 5 properties above.
- [ ] 1 golden v20 save fixture round-trips losslessly.
- [ ] Existing balance simulator continues to pass.
- [ ] No new flaky tests (run the test 10× locally — all pass).
- [ ] Build passes; full test suite green.

---

## Verification rigor (every iteration)

1. **Targeted test:** the test corresponding to whichever acceptance criterion you just made green. If the criterion required a new test, write it red, then make it green.
2. **Full test suite:** `pnpm test` passes with zero failures, zero new skips.
3. **Build:** `pnpm build` succeeds with zero new TypeScript errors and zero new lint errors.
4. **Boot check:** dev server starts, app renders, no console errors on load. If a test save with drops state can be loaded, verify the app still boots cleanly with the new state shape.

---

## Forbidden stop conditions

- "Drop UI is missing — engine cannot be validated." **NO.** Engine is testable purely via unit + simulator. UI is 0.16.
- "6 starter drops are not enough content." **NO.** 6 is the deliberate minimum to exercise every code path. 24-item roster is 0.15.
- "Cap percentages might want tuning." **NO.** Caps are locked in `HYBRID_ROADMAP_2026_05_07.md`. Tuning happens after balance sim runs reveal evidence; that's a separate decision, not this slice's blocker.
- "Existing tests have unrelated failures, so partial pass is acceptable." **NO.** Fix them or document why they were already broken on `main` before this slice started.
- "The Flooded Server Farm route ID does not exist with that exact string in the codebase." **NO.** Read `src/content/expeditionRoutes.ts` and use whatever the canonical ID is for that route. Do not invent a new ID; match existing route taxonomy.
- "Save migration v18→v20 is complex." **NO.** It is additive; the only risk is malformed legacy state, which the input normalization handles.
- "Drop generation should also fire on idle ticks, not just route returns." **NO.** Roadmap is explicit: passive expedition-completion driven, not active idle-tick driven. Idle-tick drops are out of scope.

---

## Self-evaluation report (produced at completion)

Before declaring done, produce a markdown self-evaluation block answering:

1. **Iterations used.** How many distinct iterations did /goal run.
2. **Distinct leverage areas covered per iteration.** List which sub-task each iteration targeted.
3. **Forks encountered.** Decision points where multiple paths were viable. Which one picked, why over alternatives.
4. **Honesty check on pattern-matching.** Did existing slice patterns fit the drop-engine code well? Any deviation forced by codebase reality.
5. **Was bundling the right call?** If splitting S1–S7 into separate slices would have helped, name where.
6. **Pre-existing breakage encountered.** Tests that were already broken on `main`. Document with name + one-line cause.
7. **Final acceptance criteria checkbox count.** Of the criteria across S1–S7, how many green vs amber vs red.
8. **Cap math sanity.** Confirm aggregate ceiling never exceeded +49% across the simulator runs. State the actual maximum observed.

---

## Notes for /goal operator (the dev)

- This spec assumes /goal will run for several hours autonomously. Do not intervene unless /goal hits a forbidden stop or genuinely cannot proceed.
- If /goal stops citing a forbidden stop, dismiss and re-issue: "Forbidden stop. Continue per spec."
- If the Flooded Server Farm route ID has a different canonical name in `src/content/expeditionRoutes.ts`, /goal substitutes it everywhere this spec mentions "Flooded Server Farm" — that is correct behavior, not a deviation.
- Slice 0.15 (Drop Roster + Tables) immediately follows. Author its spec when 0.14 ships.
