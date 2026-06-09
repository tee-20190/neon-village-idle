> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice 0.18 - Companion Sim Foundation

**Status:** SHIPPED 2026-05-08. Created 2026-05-08.
**Position in critical path:** First Companion Collection slice after Drops are review-ready.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/PHASE_1_PLAN.md`, `docs/INDEX.md`, `docs/workstreams/FINITE_CAP_CEILING_0.9.md`, `docs/slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md`.
**Execution model:** Codex `/goal` bundled run. Non-visual simulation/save work only; visual lane replaces future habitat, sprite, codex, and reveal surfaces later.

---

## Objective

Implement the simulation foundation for the **Companion Collection** system per the hybrid roadmap. The engine unlocks companions after `Remembered Rows`, discovers starter companions through deterministic route-return RNG, tracks bond progress with an anti-AFK real-time window cap, supports exactly three displayed companion slots, exposes capped companion passive and codex-completion modifiers, persists the `companions` namespace under `SAVE_VERSION` 21, and extends simulator assertions so Drops + Companions remain inside the +49% aggregate modifier ceiling.

This slice does **not** ship: full 12-companion roster and differentiated tables (0.19), Habitat/Codex UI (0.20), companion reveal cards (0.20), companion polish copy (0.21), companion sprites, habitat art, audio masters, Atlas Evidence, or Sister scenes. The objective is a fully tested, simulator-validated companion engine with a small starter definition set sufficient to exercise every code path.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.18 (Companion Sim Foundation) per docs/slices/SLICE_0_18_COMPANION_SIM_FOUNDATION.md. The spec defines seven sub-tasks (S1-S7), explicit acceptance criteria per sub-task, an iteration floor, out-of-scope guardrails, and forbidden stop conditions. At each iteration: produce a ranked candidate list of remaining work with justification for the chosen target over alternatives. Distinct leverage areas across iterations. After each iteration: targeted test (red->green if new) + full suite + build + boot check. Stop only when every acceptance criterion in S1-S7 is green and the self-evaluation report is produced. Do not stop on missing companion sprites or habitat art; this slice ships text/data contracts only. Do not stop on "full companion roster missing"; 0.19 owns the 12-companion roster.
```

---

## Iteration floor

The floor is the **complete acceptance criteria set across S1-S7**. /goal must continue until every checkbox below passes. Floor = ceiling.

---

## In-scope leverage areas

1. Save schema v20->v21 design, migration, and malformed displayed-slot tests (S1)
2. Companion type system, starter definitions, and discovery table contracts (S2)
3. Route-return discovery RNG and unlock gate (S3)
4. Bond progress with real-time window cap and anti-AFK tests (S4)
5. Displayed companion slots and active passive cap math (S5)
6. Codex completion tiers and permanent bonus cap math (S6)
7. Balance simulator assertions, docs, and self-evaluation (S7)
8. Cross-cutting: TypeScript exports, save round-trip tests, unit tests
9. Cross-cutting: bug fixes in pre-existing code only when they block S1-S7

---

## Out-of-scope

- **Full 12-companion roster + differentiated discovery tables** - slice 0.19 territory.
- **Habitat/Codex UI, companion reveal cards, visible habitat slots** - slice 0.20 territory.
- **Companion polish copy, reduced-motion reveal variants** - slice 0.21 territory.
- **Companion sprites, habitat art, icon files, postcard art, sister scenelets** - visual lane territory.
- **Audio masters or Lyria stings** - 0.8b/music lane territory. This slice may expose silent event hooks only if needed.
- **Backend, accounts, cloud saves, market systems, combat, equipment, multiplayer** - out of scope.
- **BigNumber or uncapped progression** - forbidden by the hybrid roadmap.
- **Refactors of Drops, Prestige, Expedition, or Phaser systems** except additive hooks needed to unlock/discover/bond companions.

---

## Asset-path contract

No visual assets are required. Companion definitions may carry placeholder text initials, palette keys, or future asset IDs, but no image files are loaded or requested. Any future UI surface must be able to render as labeled rectangles or text initials without code changes.

---

## Sub-tasks

### S1. Save schema v20->v21 - `companions` namespace

**Spec.** Add a `companions` property to `GameState`. Bump `SAVE_VERSION` from 20 to 21 and include 21 in `SUPPORTED_SAVE_VERSIONS`. Add a `COMPANIONS_SAVE_VERSION = 21` migration that backfills the default namespace for v20 saves.

New types:

```typescript
type CompanionDefId = string;
type CompanionAffinity = "glowhouse" | "dock" | "solder_nook" | "archive" | "gate";
type CompanionCodexTierId = "tier_25" | "tier_50" | "tier_75" | "tier_100";

interface CompanionInstance {
  instanceId: number;
  defId: CompanionDefId;
  bondXp: number;
  bondLevel: number;
  discoveredAt: number;
  discoveredFromRoute: RouteId | null;
  lastBondedAt: number | null;
}

interface CompanionsState {
  unlocked: boolean;
  inventory: CompanionInstance[];
  discoveredDefs: CompanionDefId[];
  displayed: [number | null, number | null, number | null];
  nextInstanceId: number;
  discovery: {
    routeReturnsSinceDiscovery: number;
    unlockGuaranteeFired: boolean;
  };
  bond: {
    windowStartedAtMs: number;
    progressThisWindow: number;
  };
  codex: {
    claimedTierIds: CompanionCodexTierId[];
  };
}
```

Default state: locked, empty inventory/discovered list, three null displayed slots, `nextInstanceId: 1`, discovery counter zero, unlock guarantee false, bond window at zero, no claimed codex tiers.

Input normalization on load: displayed `instanceId` not present in inventory -> `null`; duplicate displayed IDs collapse to the first slot; unknown companion definitions drop with one console warning; bond values are clamped to finite non-negative values; `routeReturnsSinceDiscovery` is clamped to a small finite range; claimed codex tier IDs are filtered to known tiers.

**Acceptance criteria:**
- [x] `SAVE_VERSION === 21` everywhere it appears.
- [x] `SUPPORTED_SAVE_VERSIONS` includes 20 and 21.
- [x] `GameState` includes a typed `companions` namespace with no `any` leaks.
- [x] `createInitialGameState` includes default companion state.
- [x] `cloneState` deep-clones companion state.
- [x] A synthesized v20 save loads into v21 with `companions` populated to defaults. Test asserts deep equality.
- [x] A v21 save round-trips serialize->deserialize unchanged.
- [x] A v21 save with malformed displayed instance IDs normalizes to valid IDs or `null`. Test asserts.
- [x] A v21 save with an unknown companion definition drops it with one console warning. Test asserts.
- [x] No save-related tests regress. Full suite passes.

### S2. Companion definitions and starter discovery tables

**Spec.** Add `src/content/companionDefinitions.ts` with a small starter definition set, discovery table helpers, and codex tier metadata. The starter set should contain enough definitions to exercise affinity, passive-channel, display-slot, and codex-tier math without claiming the full 0.19 roster. 0.19 expands this to 12 companions.

Definition shape:

```typescript
interface CompanionDefinition {
  id: CompanionDefId;
  name: string;
  affinity: CompanionAffinity;
  passiveChannel: ModifierChannel;
  passiveValue: number; // capped at +3%
  discoveryWeight: number;
  initials: string;
  flavor: string;
}
```

Exports: `COMPANION_CODEX_TIERS`, `getCompanionDefinition(id)`, `getAllCompanionDefinitions()`, `getCompanionDiscoveryTable(state)`, `getCompanionCodexTierStatus(state)`.

**Acceptance criteria:**
- [x] `src/content/companionDefinitions.ts` exists and exports typed helper functions.
- [x] Starter definitions are unique by ID and name.
- [x] Every starter passive value is `<= 3`.
- [x] Every starter definition has an affinity, passive channel, positive discovery weight, initials, and flavor.
- [x] Discovery table helpers can incorporate existing `COMPANION_DISCOVERY_WEIGHT_PLACEHOLDERS` without requiring 0.19 roster data.
- [x] Unit tests cover lookup-by-id, unknown ID fallback, passive cap, and codex tier metadata.

### S3. Unlock gate and route-return discovery RNG

**Spec.** Add `src/sim/companions.ts` with pure deterministic helpers. Companion Collection unlocks when `Remembered Rows` is purchased. After unlock, route returns can discover companion instances. The first post-unlock eligible route return must guarantee one starter companion so the system cannot drought-fail its first impression; later returns use deterministic weighted RNG.

Key functions:

```typescript
function unlockCompanionsIfEligible(state: GameState): GameState;
function generateCompanionOnRouteReturn(state: GameState, routeId: RouteId, seed: number): CompanionDiscoveryResult;
function applyCompanionRouteReturn(state: GameState, routeId: RouteId, seed: number): GameState;
```

Discovery records are instance-based so 0.20 reveal UI can animate a specific newly discovered companion. Duplicate definitions are allowed only when the helper explicitly decides to convert duplicates into bond progress; the 0.18 default should prefer undiscovered starter definitions until the starter table is exhausted.

**Acceptance criteria:**
- [x] Companions stay locked until `remembered_rows` is purchased.
- [x] Purchasing `remembered_rows` unlocks the namespace through an additive sim hook.
- [x] Locked state never discovers companions and does not mutate discovery counters.
- [x] First eligible post-unlock route return creates one starter companion and sets `unlockGuaranteeFired`.
- [x] Later route returns use deterministic seed-derived weighted RNG.
- [x] Identical state + route + seed produce identical discovery output.
- [x] Discovery updates `inventory`, `discoveredDefs`, `nextInstanceId`, and displayed slots if a free slot exists.
- [x] Route-return hook does not mention missing art/audio assets.
- [x] Focused tests cover locked, unlock, guarantee, deterministic hit/miss, and starter-table exhaustion.

### S4. Bond progress with anti-AFK cap

**Spec.** Bond progress is capped per real-time window. Raw idle elapsed time must never generate unlimited bond progress. Route returns and displayed companion time may grant bond, but total bond granted during a window is clamped by one shared cap. The cap must be testable without browser/UI state.

Implementation anchors:
- Window length: finite constant exported for tests.
- Per-window cap: finite constant exported for tests.
- Displayed companions receive bond first; if no companions are displayed, no idle bond is granted.
- A large offline/AFK catch-up grants at most one window cap unless routed through explicit route-return events.
- Bond level is derived from bond XP with small finite thresholds.

**Acceptance criteria:**
- [x] `advanceGame` or an equivalent sim path grants capped idle/display bond only after companions unlock.
- [x] Route returns grant bounded bond to displayed companions.
- [x] A 24h idle/AFK advance cannot exceed the per-window cap. Test asserts.
- [x] Repeated route returns cannot push `progressThisWindow` above the cap. Test asserts.
- [x] Bond XP and bond level are finite, non-negative, and monotonic.
- [x] Bond progress does not require React, Phaser, DOM, or localStorage.
- [x] Balance sim exposes a bond-cap report proving the exploit is closed.

### S5. Displayed slots and active companion passives

**Spec.** Add pure helpers for displaying/removing companions and deriving active companion modifiers. Displayed slots are three instance references. Companion passives are only active while displayed. Each companion passive is clamped to +3%; active display total is clamped to +9%.

Key functions:

```typescript
function displayCompanion(state: GameState, instanceId: number, slotIndex: 0 | 1 | 2): GameState;
function removeDisplayedCompanion(state: GameState, slotIndex: 0 | 1 | 2): GameState;
function getActiveCompanionModifiers(state: GameState): CompanionModifierReport;
```

**Acceptance criteria:**
- [x] Exactly three displayed slots exist.
- [x] Display helper rejects unknown instance IDs by leaving state unchanged.
- [x] Display helper avoids duplicate displayed instance IDs.
- [x] Remove helper clears one slot without touching inventory.
- [x] `getActiveCompanionModifiers` clamps each passive to `<= 3`.
- [x] `getActiveCompanionModifiers` clamps displayed total to `<= 9`.
- [x] Tests cover display, remove, duplicate prevention, unknown ID handling, and cap math.

### S6. Codex completion tiers and permanent bonus cap

**Spec.** Codex completion is derived from unique discovered companion definitions against the current companion definition table. Tiers are 25% / 50% / 75% / 100%; total codex-completion permanent bonus is capped at +8%. 0.18 ships the math and save contract, not the UI.

**Acceptance criteria:**
- [x] `getCompanionCodexProgress` returns discovered count, total count, ratio, unlocked tiers, and total bonus.
- [x] Tier thresholds are exactly 25%, 50%, 75%, and 100%.
- [x] Total codex-completion bonus is `<= 8`.
- [x] Claimed tier IDs normalize through save/load.
- [x] Codex bonus is included in companion modifier reporting.
- [x] Tests cover zero progress, partial progress, full progress, duplicate discovered IDs, and cap math.

### S7. Simulator, documentation, and self-evaluation

**Spec.** Extend the existing balance simulator to report companion cap health alongside the current aggregate modifier ceiling. The aggregate ceiling remains +49% from the hybrid roadmap. Update `docs/INDEX.md` after implementation with 0.18 shipped status and a `RESUME FROM` note naming 0.19. Produce the self-evaluation block before declaring done.

**Acceptance criteria:**
- [x] Balance sim reports companion displayed total, codex bonus, and bond cap status.
- [x] Balance sim asserts per-companion passive `<= 3`.
- [x] Balance sim asserts displayed companion total `<= 9`.
- [x] Balance sim asserts codex completion bonus `<= 8`.
- [x] Balance sim asserts aggregate modifier ceiling `<= +49%`.
- [x] `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] `npm.cmd run balance:sim` passes.
- [x] Browser boot check passes with no console errors.
- [x] `docs/INDEX.md` marks 0.18 shipped and names 0.19 as the resume point.
- [x] Self-evaluation covers iterations, leverage areas, forks, pattern fit, bundling, pre-existing breakage, acceptance count, and cap math.
- [x] Slice commit subject includes `SLICE_0_18`.

---

## Forbidden stops

- "Slice 0.18 spec does not exist." No. This file is the spec.
- "Full companion roster is missing." No. 0.19 owns the 12-companion roster.
- "Visual assets are missing." No. This slice ships text/data contracts only.
- "Habitat UI is missing." No. 0.20 owns the Habitat/Codex UI.
- "Audio assets are not ready." No. Ship silent hooks only if needed.
- "Bond math could be deeper." No. Implement the finite cap contract now; deeper tuning can follow only if tests show a breach.
- "Refactor would be cleaner." No. Additive only unless an acceptance criterion is blocked.

---

## Verification rigor

For this slice, verification means:

1. Targeted tests for companion definitions, sim helpers, save migration, and balance reports.
2. Full suite: `npm.cmd run test`.
3. Production build: `npm.cmd run build`.
4. Balance sim: `npm.cmd run balance:sim`.
5. Browser boot: dev server starts or is already running, app loads at `http://127.0.0.1:5173/`, and console error count is zero.

Never skip the v20->v21 save migration tests.

---

## Completion self-evaluation template

Before declaring done, produce:

1. **Iterations used.** Count and summarize distinct passes.
2. **Distinct leverage areas.** Name which S1-S7 areas were touched per pass.
3. **Forks encountered.** Any implementation decisions or rejected alternatives.
4. **Honesty check on pattern fit.** Where existing patterns fit or did not fit.
5. **Bundling call.** Why this slice's shipped unit is coherent.
6. **Pre-existing breakage.** List tests already broken on `main`, if any.
7. **Final acceptance count.** Green/amber/red count across criteria.
8. **Cap math sanity.** Report displayed companion total, codex bonus, aggregate modifier, and bond cap status.

## Completion self-evaluation (2026-05-08)

1. **Iterations used.** Four passes: spec authoring, save/type/content foundation, sim hooks plus balance reporting, and verification/docs hardening.
2. **Distinct leverage areas.** Pass 1 covered the S1-S7 contract. Pass 2 implemented S1-S2. Pass 3 implemented S3-S6 and route-return/idle hooks. Pass 4 completed S7 with full suite, build, balance sim, browser boot, index update, and this self-evaluation.
3. **Forks encountered.** Shipped four starter companions instead of the full 12 so codex tiers can be exercised without stealing 0.19 roster work. Moved the companion-unlock notification behind the existing Memory Primer tutorial lines to preserve the prior tutorial contract.
4. **Honesty check on pattern fit.** The Drops save/normalization pattern fit cleanly. The companion bond cap needed a new shared window because raw idle time would otherwise create an AFK exploit.
5. **Bundling call.** Save migration, discovery, bond, display slots, codex bonuses, and simulator assertions had to ship together because each one depends on the same persistent `companions` namespace.
6. **Pre-existing breakage.** No tests were broken on `main` during this slice. `src/App.css` was already dirty and was left untouched.
7. **Final acceptance count.** 56 green, 0 amber, 0 red.
8. **Cap math sanity.** `npm.cmd run balance:sim` observed companion displayed `+4.5% / +9%`, codex `+8% / +8%`, bond window `120 / 120 PASS`, and aggregate modifier `+12.5% / +49% PASS`.
