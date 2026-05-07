> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.9 — Finite-cap commitment and formatting polish

> Codex-bound prompt. GPT 5.5 Pro Extended drafted; Claude cleaned (tightened Sections 2/8/9, corrected the App.tsx import framing in 3.12, hoisted cap-validation as the first task in 3.2, and verified all referenced symbols against the live codebase).
>
> Note: Execute Slice 0.9 before Slice 0.8 despite `docs/PHASE_1_PLAN.md` ordering. Slice 0.8 depends on parallel audio assets that have not been generated yet; Slice 0.9 is pure sim/formatting/tests with zero asset dependency.

## 1. Objective

Slice 0.9 commits Phase 1 to a finite-cap Steam Early Access identity: resource values stay bounded, readable, serializable, and strategically legible without adding arbitrary-precision math. The BigNumber fork described in `docs/FORK_RESOLUTION_BIGNUMBER.md` is rejected for Phase 1; BigNumber remains a future fork to revisit only if post-EA player behavior proves that endless escalation is core to the product. This slice is a strategic clarity slice and a code slice: add explicit resource caps, centralize resource formatting, prove the simulator stays inside cap headroom, and polish player-facing copy around village capacity, expedition readiness, and memory preservation. This slice has no visual-asset dependency, no audio dependency, no new mechanic dependency, and does not touch Slice 0.10 or Slice 0.11 scope.

## 2. Slice success criteria

1. `src/sim/finiteCap.ts` exists and exports `RESOURCE_HARD_CAPS`, `clampResourceAmount`, `clampResourceBag`, `isResourceAtCap`, plus the simulator tracker per Section 3.2 and Section 6.1.
2. `RESOURCE_HARD_CAPS` defines a finite positive integer ceiling for every current `ResourceId`: `biomass`, `parts`, `supplies`, `scrap`, `routeData`, `blueprints`, `routeMemory`.
3. Final cap values are simulator-validated per Section 3.2 — every cap is at least 4× the simulator-measured representative peak; no cap is set merely to produce a prettier suffix or to mask a balance failure.
4. Resource clamping happens at the production/reconciliation layer (`roundState` in `src/sim/core.ts`) and applies uniformly to every resource-mutating path: ticks, route returns, conversions, project completions, upgrades, prestige, save load, offline progress.
5. `src/ui/format.ts` owns canonical resource formatting via `formatResourceAmount(resource, amount)` and `formatRate(amount, perSeconds)`. `formatNumber` survives only for non-resource generic values (counts, percentages, run numbers, indices, debug counters).
6. Every resource-amount call site in `src/App.tsx`, `src/ui/ProjectBoardPanel.tsx`, `src/sim/core.ts`, `src/sim/balanceSimulation.ts`, and any other module migrates to `formatResourceAmount`. Generic counts stay on `formatNumber`.
7. Suffix policy enforced: `k` from 1_000, `m` from 1_000_000, `b` from 1_000_000_000. No `t`, no scientific notation, no letter-pair suffixes, no meme suffixes.
8. At-cap resource readouts show a small inline hint (no new panel, no new badge system beyond Slice 0.7 patterns).
9. `formatDurationCompact` in `src/sim/timeFormat.ts` is reused. No duplicate duration formatter is introduced.
10. Save serialization round-trips high-but-valid resource values exactly; saves predating caps load without throwing and clamp on load with at most one dev-only diagnostic line.
11. The deterministic balance simulator emits a `FiniteCapSimReport` (peak/cap/peakFractionOfCap/framesAtCap per resource, plus `anyResourceHitCap` and `worstHeadroomFraction`) and prints one compact summary line. Existing Slice 0.7 visual hash reporting and existing milestone assertions remain intact.
12. The 24h+ representative simulator run never trips `anyResourceHitCap`. First Major Expedition timing (existing 75–105 min window in `src/sim/balanceSimulation.test.ts:69–74`) is unchanged. First Watershed timing is unchanged. No economy retune.
13. New tests live in `src/sim/finiteCap.test.ts`, `src/ui/format.test.ts`, and as additions to `src/sim/balanceSimulation.test.ts` and the existing save test surface (`src/sim/saveLoad.test.ts` or `src/sim/core.test.ts`) — do not duplicate save setup.
14. `docs/FINITE_CAP_CEILING_0.9.md` exists and documents per-resource caps, expected EA peaks, headroom multipliers, invalid-value behavior, approach-to-cap behavior, simulator proof line, and the post-EA BigNumber escape hatch.
15. Player-facing copy audit replaces infinite/endless framing with capacity/readiness/preservation framing. Tutorial flow, route names, project names, and Miri tone are not rewritten.
16. No new resource, prestige layer, mechanic, panel, modal, automation surface, or arbitrary-precision dependency is added.
17. No file added in this slice exceeds 300 lines; touched files approaching 300 are split immediately.
18. Existing test suite still passes.

## 3. Sim layer changes

### 3.1 Files to touch

Primary files:

- `src/sim/finiteCap.ts`
- `src/sim/types.ts`
- `src/sim/balance.ts`
- `src/sim/balanceSimulation.ts`
- `src/sim/state.ts`
- `src/sim/save.ts`
- `src/sim/saveVersion.ts`
- `src/sim/production.ts`
- `src/sim/core.ts`
- `src/ui/format.ts`

Test files:

- `src/sim/finiteCap.test.ts`
- `src/sim/balanceSimulation.test.ts`
- `src/ui/format.test.ts`

Documentation:

- `docs/FINITE_CAP_CEILING_0.9.md`

Do not add any package dependency. Do not add BigNumber, `break_eternity.js`, `decimal.js`, `math.js`, `Long`, or `BigInt`.

### 3.2 New finite-cap module contract

**First task before any other slice work:** run the existing balance simulator (`runBalanceSimulation` in `src/sim/balanceSimulation.ts`) to capture per-resource peak values during a representative 24h+ run, then choose final caps that satisfy the headroom constraints below. The numeric values shown in the code block below are placeholder first-pass values from the upstream draft; do not ship them without simulator validation. If the simulator measurements force a cap value to change, update the value in the code, in `docs/FINITE_CAP_CEILING_0.9.md`, and re-run.

Create `src/sim/finiteCap.ts` exporting exactly these contracts:

```ts
import type { ResourceBag, ResourceId } from "./types";

export const RESOURCE_HARD_CAPS: Readonly<Record<ResourceId, number>> = {
  biomass: 1_000_000,
  parts: 250_000,
  supplies: 100_000,
  scrap: 250_000,
  routeData: 50_000,
  blueprints: 5_000,
  routeMemory: 500
};

export function clampResourceAmount(
  resource: ResourceId,
  value: number
): number;

export function clampResourceBag(bag: ResourceBag): ResourceBag;

export function isResourceAtCap(
  resource: ResourceId,
  value: number,
  threshold?: number
): boolean;
```

Final caps must satisfy:

1. Every cap is a finite positive integer JavaScript `number`.
2. Every cap is at least 4× the simulator-measured representative end-of-EA peak.
3. Representative 24h+ runs land around 30–60% of cap for high-throughput resources where feasible.
4. Permanent or rare resources may land below 30% only if the deviation is documented in `docs/FINITE_CAP_CEILING_0.9.md`.
5. No cap chosen merely for suffix aesthetics or to mask a balance failure.
6. No cap should require a `b` suffix unless simulator data justifies it.
7. No cap may require `t`, scientific notation, or approach `Number.MAX_SAFE_INTEGER`.

### 3.3 Clamp semantics

`clampResourceAmount` must obey this exact behavior:

```ts
clampResourceAmount("biomass", Number.NaN) === 0;
clampResourceAmount("biomass", Number.POSITIVE_INFINITY) === 0;
clampResourceAmount("biomass", Number.NEGATIVE_INFINITY) === 0;
clampResourceAmount("biomass", -1) === 0;
clampResourceAmount("biomass", 0) === 0;
clampResourceAmount("biomass", 10) === 10;
clampResourceAmount("biomass", RESOURCE_HARD_CAPS.biomass - 1) === RESOURCE_HARD_CAPS.biomass - 1;
clampResourceAmount("biomass", RESOURCE_HARD_CAPS.biomass) === RESOURCE_HARD_CAPS.biomass;
clampResourceAmount("biomass", RESOURCE_HARD_CAPS.biomass + 1) === RESOURCE_HARD_CAPS.biomass;
```

Implementation rules:

1. Treat `NaN`, `+Infinity`, `-Infinity`, and negative values as invalid; clamp invalid values to `0`.
2. Clamp values above cap to the exact cap.
3. Preserve valid values below cap.
4. Do not round inside `clampResourceAmount`.
5. Do not mutate `ResourceBag` in `clampResourceBag`; return a new bag with all seven resources present.

`clampResourceBag` must preserve the current resource shape:

```ts
export function clampResourceBag(bag: ResourceBag): ResourceBag {
  return {
    biomass: clampResourceAmount("biomass", bag.biomass),
    parts: clampResourceAmount("parts", bag.parts),
    supplies: clampResourceAmount("supplies", bag.supplies),
    scrap: clampResourceAmount("scrap", bag.scrap),
    routeData: clampResourceAmount("routeData", bag.routeData),
    blueprints: clampResourceAmount("blueprints", bag.blueprints),
    routeMemory: clampResourceAmount("routeMemory", bag.routeMemory)
  };
}
```

Do not implement this with `Object.fromEntries` unless the result is strongly typed without unsafe omissions.

### 3.4 At-cap semantics

`isResourceAtCap` is for UI hint usage and simulator reporting.

```ts
export function isResourceAtCap(
  resource: ResourceId,
  value: number,
  threshold = 1
): boolean
```

Rules:

1. `threshold` is a fraction of the cap; default `1`; clamped internally to `[0, 1]`.
2. Non-finite or negative `value` returns `false`.
3. `isResourceAtCap(resource, cap)` returns `true`.
4. `isResourceAtCap(resource, cap - 0.001)` returns `false` with default threshold.
5. `isResourceAtCap(resource, cap * 0.95, 0.95)` returns `true`.
6. `threshold` is for hints only; never use it to alter production behavior.

### 3.5 Production integration

The cap is a production-layer clamp. `roundState` in `src/sim/core.ts` is the existing central reconciliation helper (15+ call sites across `automation.ts`, `core.ts`, `expeditions.ts`, `majorExpedition.ts`, `production.ts`, `projects.ts`, `signalArchive.ts`). Clamp inside `roundState` exactly once; do not scatter resource-specific `Math.min` calls across the call sites.

Required behavior:

```ts
function roundState(state: GameState): GameState {
  const next = cloneState(state);
  for (const key of Object.keys(next.resources) as ResourceId[]) {
    next.resources[key] = Math.round(next.resources[key] * 1000) / 1000;
  }
  return {
    ...next,
    resources: clampResourceBag(next.resources)
  };
}
```

Preserve the existing rounding behavior. Only add the clamp on the returned bag.

If `src/sim/production.ts` has its own internal helper that bypasses `roundState`, route it through `roundState` or invoke `clampResourceBag` at the equivalent return point.

### 3.6 Resource-producing action integration

Every resource-mutating state transition already returns through `roundState` per Section 3.5; no per-function clamp is required if the transition routes through `roundState`. Functions confirmed to route through `roundState` in the current code: `advanceGame`, `applyOfflineProgress`, `finishExpedition`, `convertBiomassToParts`, `convertPartsToSupplies`, `completeVillageProject`, `buyUpgrade`, `completeMajorExpedition`, `purchaseMemoryPrimerUpgrade`. Verify each at execution time and route any newly-discovered bypass through `roundState`. Do not add bespoke clamps in individual functions.

Save load and initial-state creation are special cases handled in Sections 3.7 and 3.8.

### 3.7 Save/load integration

`src/sim/save.ts` must clamp resources during load normalization (the existing migration framework already runs there per `runMigrations` and the version table at `src/sim/save.ts:73–109`).

Rules:

1. A save with no cap metadata must still load.
2. A save with resource values above cap must load and clamp values to cap.
3. Negative values must clamp to `0`. Malformed numeric fields (`null`, strings, missing) normalize to `0` or to the existing initial value, consistent with current save behavior.
4. Save load must not throw or display a player-facing panic message solely because a resource exceeded the cap.
5. Dev-only logging is allowed for clamped legacy values: at most one compact line per load, not one line per resource.

`SAVE_VERSION` is owned by `src/sim/saveVersion.ts:1` (currently 16) and re-exported from `src/sim/balance.ts:55`. Bump only if the existing migration framework requires it for cap normalization; do not create a second `SAVE_VERSION` source.

### 3.8 Initial state integration

`createInitialGameState` must still produce resources below cap. Add this assertion only if not already covered:

```ts
const state = createInitialGameState();
expect(state.resources.biomass).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.biomass);
expect(state.resources.parts).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.parts);
expect(state.resources.supplies).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.supplies);
expect(state.resources.scrap).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.scrap);
expect(state.resources.routeData).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.routeData);
expect(state.resources.blueprints).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.blueprints);
expect(state.resources.routeMemory).toBeLessThanOrEqual(RESOURCE_HARD_CAPS.routeMemory);
```

### 3.9 Formatter API contract

Extend `src/ui/format.ts`. The module must export:

```ts
import type { ResourceId } from "../sim/types";

export function formatNumber(value: number): string;

export function formatResourceAmount(
  resource: ResourceId,
  amount: number
): string;

export function formatRate(amount: number, perSeconds: number): string;

export function formatCostList(
  costs: Array<{ resource: ResourceId; amount: number }>
): string;

export function formatCostObject(
  costs: Partial<Record<ResourceId, number>>
): string;

export function formatResourceObject(
  resources: Partial<Record<ResourceId, number>>,
  multiplier?: number
): string;
```

`formatCostList`, `formatCostObject`, `formatResourceObject` already exist in `src/ui/format.ts` — extend them to use `formatResourceAmount` per resource rather than `formatNumber`.

### 3.10 Formatter behavior

`formatResourceAmount` is the only canonical resource amount formatter.

```ts
formatResourceAmount("biomass", 0) === "0";
formatResourceAmount("biomass", Number.NaN) === "0";
formatResourceAmount("biomass", Number.POSITIVE_INFINITY) === "0";
formatResourceAmount("biomass", Number.NEGATIVE_INFINITY) === "0";
formatResourceAmount("biomass", 999) === "999";
formatResourceAmount("biomass", 1_000) === "1k";
formatResourceAmount("biomass", 1_500) === "1.5k";
formatResourceAmount("biomass", 1_000_000) === "1m";
formatResourceAmount("biomass", 1_500_000) === "1.5m";
formatResourceAmount("biomass", 1_000_000_000) === "1b";
formatResourceAmount("biomass", RESOURCE_HARD_CAPS.biomass).endsWith(" at cap") === true;
```

No scientific notation, no letter-pair suffixes, no `t` suffix at any value. If a cap ever exceeds `999_999_999_999`, formatting must remain readable but no Slice 0.9 cap should require that.

### 3.11 Rate formatting

`formatRate` normalizes rates to per-second copy.

```ts
formatRate(120, 60) === "2/s";
formatRate(60, 60) === "1/s";
formatRate(30, 60) === "0.5/s";
formatRate(Number.NaN, 60) === "0/s";
formatRate(120, 0) === "0/s";
formatRate(120, Number.NaN) === "0/s";
```

Rules: `amount / perSeconds` is the base rate; invalid inputs return `0/s`; rate values use the same suffix policy as resource values but without the at-cap suffix.

### 3.12 Existing call-site cleanup

`src/App.tsx` imports its formatters from `src/ui/format.ts` with the alias `formatNumber as format` (App.tsx:49). The 25 `format(...)` call sites in App.tsx are therefore `formatNumber` calls, not local helpers. Migration work:

1. For every `format(resources.X)` call in App.tsx, migrate to `formatResourceAmount("X", resources.X)`.
2. For every `format(...)` call rendering a resource amount derived from sim state (e.g., `format(rates.biomassPerPart)`, `format(routeMemoryReward)`), migrate to `formatResourceAmount(resource, amount)`.
3. For `format(...)` calls rendering generic counts (`format(game.prestige.runs + 1)`, `format(completedThisRun)`, route counts, indices), keep as `format` / `formatNumber`.
4. `formatRequirementProgress` should not call `formatResourceAmount` blindly. For requirement progress that is known to be resource-backed, call `formatResourceAmount`; for route counts and booleans, keep generic. If a clean type is missing, add a narrow optional `resourceId?: ResourceId` field — do not rewrite the objective planner.
5. `formatTimer` may stay as a separate helper distinct from `formatDurationCompact` if it is used for `mm:ss` countdown display.
6. Prefer importing `formatDurationCompact` from `src/sim/timeFormat.ts` when compact elapsed duration is needed.
7. Remove duplicated compact resource format helpers from `src/ui/ProjectBoardPanel.tsx` if any exist; import canonical helpers from `src/ui/format.ts`.

### 3.13 Resource label source

`RESOURCE_DEFS` exists in `src/content/resources.ts` and is re-exported from `src/sim/balance.ts:39`. Use `RESOURCE_DEFS` for resource labels if it already contains suitable labels.

If `RESOURCE_DEFS` lacks labels, keep the existing local label map in `src/ui/format.ts`:

```ts
const RESOURCE_LABELS: Readonly<Record<ResourceId, string>> = {
  biomass: "biomass",
  parts: "parts",
  supplies: "supplies",
  scrap: "scrap",
  routeData: "route data",
  blueprints: "blueprints",
  routeMemory: "route memory"
};
```

Do not maintain duplicate resource label maps across multiple files.

### 3.14 Import and style rules

All new or changed files must follow this import order:

1. External packages.
2. Internal app modules.
3. Relative modules.
4. Type-only imports where appropriate.

Use explicit return types on exported functions. Use `const` over `let` unless reassignment is required.

## 4. UI / copy changes

### 4.1 Resource readout migration

Every player-facing resource amount must use `formatResourceAmount`. Specific call sites verified in `src/App.tsx`:

1. `WorkshopPanel`
   - `Metric label="Biomass" value={format(game.resources.biomass)}` → `formatResourceAmount("biomass", game.resources.biomass)`
2. `WorkshopPanel`
   - `Metric label="Parts" value={format(game.resources.parts)}` → `formatResourceAmount("parts", game.resources.parts)`
3. `WorkshopPanel`
   - `Metric label="Supplies" value={format(game.resources.supplies)}` → `formatResourceAmount("supplies", game.resources.supplies)`
4. `WorkshopPanel`
   - `Press {format(rates.biomassPerPart)} biomass to 1 part` — biomass amount → `formatResourceAmount("biomass", ...)`
5. `WorkshopPanel`
   - `Pack {format(rates.partsPerSupply)} parts to 1 supply` — parts amount → `formatResourceAmount("parts", ...)`
6. `ExpeditionPanel`
   - `formatCostObject(routeDefinition.cost)` — helper migration via Section 3.9.
7. `ExpeditionPanel`
   - `formatResourceObject(getRouteGuaranteedRewardPreview(game, routeId))` — helper migration via Section 3.9.
8. `ExpeditionPanel`
   - `formatChanceRewards(getRouteChanceRewardPreview(game, routeId))` — reward amounts → `formatResourceAmount(reward.resource, reward.amount * multiplier)`.
9. `ExpeditionPanel`
   - `formatRewardDefinitions(routeDefinition.firstClearRewards)` — helper migration via Section 3.9.
10. `ExpeditionPanel`
    - `Major expedition plan: ${format(routeMemoryPreview)} route memory ready` → `formatResourceAmount("routeMemory", routeMemoryPreview)`.
11. `ExpeditionPanel` route completion counts remain generic.
12. `ExpeditionStateCard` `format(completedThisRun)` remains generic count formatting.
13. `MapPanel` `affordableProjectCount` remains a count.
14. `PrestigePanel`
    - `format(routeMemoryReward) route memory` → `formatResourceAmount("routeMemory", routeMemoryReward)`.
15. `PrestigePanel`
    - `Spend ${format(upgrade.cost.amount)} route memory` → `formatResourceAmount("routeMemory", upgrade.cost.amount)`.
16. `PrestigePanel` `Run ${format(game.prestige.runs + 1)}` remains generic.
17. `PrestigePanel` checklist resource requirements use `formatResourceAmount` only when the item is resource-backed.
18. `UpgradeCard` `formatCostList(cost)` — helper migration via Section 3.9.
19. `ObjectiveStrip` resource progress → `formatResourceAmount`. Route completion progress remains generic. Expedition timer progress remains on duration formatting.
20. `StatusDock` countdowns stay on timer formatting.

In `src/ui/ProjectBoardPanel.tsx`:

1. Remove duplicated compact resource format helpers.
2. Import canonical helpers from `src/ui/format.ts`.
3. Project costs use `formatCostList` or `formatCostObject`.
4. Project rewards/effects with resource values use `formatResourceAmount`.
5. Generic project counts remain generic numbers.

In sim/reporting code:

1. `src/sim/core.ts` `summarizeResourceGains` uses `formatResourceAmount(entry.resource, entry.gained)`.
2. `src/sim/core.ts` route return notifications preserve current tone but use canonical formatting.
3. `src/sim/core.ts` conversion notifications format spent resources through `formatResourceAmount`.
4. `src/sim/balanceSimulation.ts` resource snapshot table values use `formatResourceAmount`.
5. `src/sim/balanceSimulation.ts` upgrade cost strings use `formatResourceAmount`.
6. `src/sim/balanceSimulation.ts` route completion counts and milestone counts remain generic.
7. `scripts/balance-sim.ts` requires no direct change if it calls `formatBalanceSimulationReport`.

### 4.2 At-cap visual hint

Add a small readout-level hint for resource readouts. Allowed implementations:

Option A — extend `Metric` props:

```ts
function Metric({
  label,
  value,
  atCap = false,
  hint = null
}: {
  label: string;
  value: string;
  atCap?: boolean;
  hint?: string | null;
}) {
  return (
    <div className={atCap ? "metric at-cap" : "metric"}>
      <span>{label}</span>
      <strong>{value}</strong>
      {hint ? <small className="metric-hint">{hint}</small> : null}
    </div>
  );
}
```

Option B — small `ResourceMetric` wrapper:

```ts
function ResourceMetric({
  label,
  resource,
  amount
}: {
  label: string;
  resource: ResourceId;
  amount: number;
}) {
  const atCap = isResourceAtCap(resource, amount);
  return (
    <Metric
      label={label}
      value={formatResourceAmount(resource, amount)}
      atCap={atCap}
      hint={atCap ? "Village capacity reached" : null}
    />
  );
}
```

CSS additions in `src/App.css` must be small:

```css
.metric.at-cap strong {
  color: var(--amber);
}

.metric-hint {
  display: block;
  margin-top: 2px;
  color: var(--amber);
  font-size: 11px;
  font-weight: 800;
}
```

Rules: no new top-level panel, no new global badge component, no village visual reactivity changes, no animation, no warning modals, no tutorial steps, no cap progress bars, no storage-management mechanic. Copy must frame cap as village capacity, not failure.

Allowed hint copy: `Village capacity reached`, `At village capacity`, `Capacity reached`. Forbidden: `Overflow`, `Hard cap`, `Currency full`, `Number limit`, `Maxed forever`.

### 4.3 Copy audit

Light pass across `src/App.tsx`, `src/ui/ProjectBoardPanel.tsx`, `src/content/*`, `src/sim/core.ts` notifications, and any `docs` page where player-facing copy examples are duplicated.

Search terms: `infinite`, `endless`, `forever`, `exponential`, `currency`, `grind`, `farm`, `loot`. Treat `prestige` as developer-facing only — keep it in API names, test labels, and internal docs; replace player-facing instances with `Major Expedition`, `departure`, `return`, or `route memory` framing.

Required replacements:

1. Replace infinite-escalation framing with village capacity framing.
2. Replace numerical inflation framing with expedition readiness framing.
3. Replace currency-hoarding framing with route supplies, recovered materials, and memory preservation.
4. Keep tutorial sequence intact.
5. Keep current route names, project names, and Miri tone intact unless a line directly conflicts with finite caps.
6. Keep humor small and infrastructure-anchored.

Examples:

- `endless resources` → `enough stores for the next departure`
- `infinite growth` → `stronger village capacity`
- `currency inflation` → `route supplies and preserved memory`
- player-facing `prestige loop` → `Major Expedition return loop`

### 4.4 No tutorial rewrite

Allowed tutorial changes: fix a single resource formatting call, fix a cap-legibility issue, replace one forbidden escalation word if present.

Disallowed: new objective, new tutorial step, new panel, new map affordance, new explanation of caps, new automation hint.

## 5. Documentation deliverables

Create `docs/FINITE_CAP_CEILING_0.9.md`. Stay under 300 lines. Required structure:

```md
# Finite-cap ceiling — Slice 0.9

## Decision

## Cap table

| Resource | Cap | Unit label | Expected EA peak | Headroom multiplier | Notes |
| --- | ---: | --- | ---: | ---: | --- |
| biomass | ... | biomass | ... | ... | ... |
| parts | ... | parts | ... | ... | ... |
| supplies | ... | supplies | ... | ... | ... |
| scrap | ... | scrap | ... | ... | ... |
| routeData | ... | route data | ... | ... | ... |
| blueprints | ... | blueprints | ... | ... | ... |
| routeMemory | ... | route memory | ... | ... | ... |

## Why these caps

## Invalid values

## Approach-to-cap behavior

## Simulator proof

## Post-EA escape hatch
```

### 5.1 Decision paragraph

State that Phase 1 uses finite numeric caps, rejects BigNumber, supports the cozy idle lane, prioritizes comprehension over numerical escalation, and treats caps as both implementation and design identity constraints.

### 5.2 Cap table

One row per current resource. `Cap` matches `RESOURCE_HARD_CAPS`. `Expected EA peak` comes from the simulator and/or explicit EA scope estimate. `Headroom multiplier` is `Cap / Expected EA peak`. If the expected peak is `0`, write `n/a` and explain. Use player-readable labels; no scientific notation, no `t`, no letter-pair suffixes.

### 5.3 Why these caps

One paragraph covering readability, save safety, simulator headroom, EA content scope, and the future escape hatch. Do not claim final balance certainty.

### 5.4 Invalid values

Document negative values, `NaN`, infinity, missing fields, and values above cap. State: invalid values normalize to `0`; above-cap values clamp to cap; load does not panic; dev-only diagnostic is allowed; player-facing save load remains calm.

### 5.5 Approach-to-cap behavior

One paragraph: UI shows a small at-cap hint; production does not overflow; values clamp at cap; no soft slowdown unless already in the sim; no cap-driven throttle in this slice; no new storage mechanic; no new warning panel.

### 5.6 Simulator proof

One compact summary line:

```md
Finite caps: worst headroom <VALUE>; highest peak <RESOURCE> at <FRACTION> of cap; cap hits <none|list>.
```

Do not paste the full simulator report.

### 5.7 Post-EA escape hatch

One paragraph: if player behavior shows demand for endless escalation, BigNumber can be revisited; that is a post-EA fork, not a Phase 1 dependency; Slice 0.9 intentionally avoids arbitrary precision.

## 6. Balance sim hook

### 6.1 Required exported contracts

Preferred file: `src/sim/finiteCap.ts`. If the file approaches 300 lines, split simulator-only tracking into `src/sim/finiteCapSim.ts`.

```ts
import type { GameState, ResourceId } from "./types";

export interface FiniteCapSimReport {
  readonly perResource: Readonly<Record<ResourceId, {
    readonly peak: number;
    readonly cap: number;
    readonly peakFractionOfCap: number;
    readonly framesAtCap: number;
  }>>;
  readonly anyResourceHitCap: boolean;
  readonly worstHeadroomFraction: number;
}

export function createFiniteCapSimTracker(): {
  readonly report: () => FiniteCapSimReport;
  readonly observe: (state: GameState, elapsedSeconds: number) => void;
};
```

`elapsedSeconds` is included for future reporting and debugging; Slice 0.9 does not need to expose a timeline.

### 6.2 Tracker behavior

`createFiniteCapSimTracker` must:

1. Initialize peak values from `0`.
2. Observe all resources in the provided `GameState`.
3. Track max observed value per resource.
4. Track `framesAtCap` per resource (frame is at-cap if `isResourceAtCap(resource, value)` is true).
5. Report `peakFractionOfCap` as `peak / cap`.
6. Report `anyResourceHitCap` as `true` if any `framesAtCap > 0`.
7. Report `worstHeadroomFraction` as the smallest remaining headroom fraction across resources.
8. Clamp invalid observed values for reporting only; never mutate observed state.

```ts
const peakFractionOfCap = peak / cap;
const headroomFraction = Math.max(0, 1 - peakFractionOfCap);
const worstHeadroomFraction = Math.min(...headroomFractions);
```

If no resources are observed, all peaks are `0` and `worstHeadroomFraction` is `1`.

### 6.3 BalanceSimulationResult extension

Add `finiteCapReport: FiniteCapSimReport` to `BalanceSimulationResult` in `src/sim/balanceSimulation.ts` without removing any existing fields.

### 6.4 Simulator observe points

Observe at minimum: initial state, after each `advanceGame`, after each `runStrategy` action, after each route completion, conversion, upgrade purchase, project completion, Major Expedition launch, every existing snapshot target, and final state.

Do not displace existing milestone tracking, objective timeline tracking, route completion tracking, bottleneck reporting, or Slice 0.7 visual hash reporting.

### 6.5 Hard fail conditions

The simulator test suite must fail if `finiteCapReport.anyResourceHitCap === true` during the normal 24h representative run, any `peak > cap`, any `peakFractionOfCap > 1`, or any `framesAtCap > 0` during the normal 24h pre-Watershed run.

If the simulator does not expose Watershed status, enforce the simple 24h pre-Watershed condition:

```ts
expect(result.finiteCapReport.anyResourceHitCap).toBe(false);
```

### 6.6 Compact report line

Add one compact finite-cap line to `formatBalanceSimulationReport`. Section label: `Finite-cap headroom:`.

Example content:

```txt
Finite caps: worst headroom 42%; highest peak biomass at 58% of cap; cap hits none.
```

Use `formatResourceAmount` for any printed resource values. No scientific notation. Keep terminal width readable. Do not remove existing report sections.

## 7. Tests

### 7.1 Test file requirements

Add or extend:

- `src/sim/finiteCap.test.ts`
- `src/sim/balanceSimulation.test.ts`
- `src/ui/format.test.ts`

Save round-trip tests go in the existing save test surface (`src/sim/saveLoad.test.ts` or `src/sim/core.test.ts`) — do not duplicate save setup. All tests use Vitest:

```ts
import { describe, expect, it } from "vitest";
```

### 7.2 `src/sim/finiteCap.test.ts`

```ts
import { describe, expect, it } from "vitest";

import {
  advanceGame,
  createInitialGameState
} from "./core";
import {
  RESOURCE_HARD_CAPS,
  clampResourceAmount,
  clampResourceBag,
  isResourceAtCap
} from "./finiteCap";
import type { ResourceBag } from "./types";

describe("finite resource caps", () => {
  it("clamps a resource value above cap to exactly cap", () => {
    expect(
      clampResourceAmount("biomass", RESOURCE_HARD_CAPS.biomass + 1)
    ).toBe(RESOURCE_HARD_CAPS.biomass);
  });

  it("leaves a resource value below cap unchanged", () => {
    const belowCap = RESOURCE_HARD_CAPS.biomass - 50;

    expect(clampResourceAmount("biomass", belowCap)).toBe(belowCap);
  });

  it("normalizes invalid resource values to zero", () => {
    expect(clampResourceAmount("biomass", Number.NaN)).toBe(0);
    expect(clampResourceAmount("biomass", Number.POSITIVE_INFINITY)).toBe(0);
    expect(clampResourceAmount("biomass", Number.NEGATIVE_INFINITY)).toBe(0);
    expect(clampResourceAmount("biomass", -1)).toBe(0);
  });

  it("clamps every resource in a bag without mutating the input", () => {
    const input: ResourceBag = {
      biomass: RESOURCE_HARD_CAPS.biomass + 10,
      parts: RESOURCE_HARD_CAPS.parts - 10,
      supplies: RESOURCE_HARD_CAPS.supplies + 10,
      scrap: 10,
      routeData: RESOURCE_HARD_CAPS.routeData + 10,
      blueprints: Number.POSITIVE_INFINITY,
      routeMemory: -5
    };

    const clamped = clampResourceBag(input);

    expect(clamped.biomass).toBe(RESOURCE_HARD_CAPS.biomass);
    expect(clamped.parts).toBe(RESOURCE_HARD_CAPS.parts - 10);
    expect(clamped.supplies).toBe(RESOURCE_HARD_CAPS.supplies);
    expect(clamped.scrap).toBe(10);
    expect(clamped.routeData).toBe(RESOURCE_HARD_CAPS.routeData);
    expect(clamped.blueprints).toBe(0);
    expect(clamped.routeMemory).toBe(0);
    expect(input.biomass).toBe(RESOURCE_HARD_CAPS.biomass + 10);
  });

  it("detects exact cap and threshold cap states", () => {
    expect(
      isResourceAtCap("biomass", RESOURCE_HARD_CAPS.biomass)
    ).toBe(true);
    expect(
      isResourceAtCap("biomass", RESOURCE_HARD_CAPS.biomass - 0.001)
    ).toBe(false);
    expect(
      isResourceAtCap("biomass", RESOURCE_HARD_CAPS.biomass * 0.95, 0.95)
    ).toBe(true);
  });

  it("keeps initial resources inside caps", () => {
    const state = createInitialGameState();

    expect(state.resources.biomass).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.biomass
    );
    expect(state.resources.parts).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.parts
    );
    expect(state.resources.supplies).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.supplies
    );
    expect(state.resources.scrap).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.scrap
    );
    expect(state.resources.routeData).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.routeData
    );
    expect(state.resources.blueprints).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.blueprints
    );
    expect(state.resources.routeMemory).toBeLessThanOrEqual(
      RESOURCE_HARD_CAPS.routeMemory
    );
  });

  it("clamps production-layer output above cap to exactly cap", () => {
    const initial = createInitialGameState(0);
    const start = {
      ...initial,
      resources: {
        ...initial.resources,
        biomass: RESOURCE_HARD_CAPS.biomass + 50
      }
    };

    const after = advanceGame(start, 1_000);

    expect(after.resources.biomass).toBe(RESOURCE_HARD_CAPS.biomass);
  });

  it("does not alter production-layer output below cap except for existing production", () => {
    const initial = createInitialGameState(0);
    const belowCap = RESOURCE_HARD_CAPS.biomass - 100;
    const start = {
      ...initial,
      resources: {
        ...initial.resources,
        biomass: belowCap
      }
    };

    const after = advanceGame(start, 0);

    expect(after.resources.biomass).toBe(belowCap);
  });
});
```

If `advanceGame(state, 0)` no-ops and returns the same reference, keep the value assertion only.

### 7.3 Save round-trip tests

Add to `src/sim/saveLoad.test.ts` (existing) — do not duplicate save setup. Use `serializeGame`/`deserializeGame` from `src/sim/save.ts:107–116`:

```ts
import { describe, expect, it } from "vitest";

import { createInitialGameState } from "./core";
import { RESOURCE_HARD_CAPS } from "./finiteCap";
import { deserializeGame, serializeGame } from "./save";

describe("finite cap save serialization", () => {
  it("round-trips high-but-valid resource values through save/load", () => {
    const initial = createInitialGameState(1_000);
    const highButValid = RESOURCE_HARD_CAPS.scrap - 1;
    const state = {
      ...initial,
      resources: {
        ...initial.resources,
        scrap: highButValid
      }
    };

    const raw = serializeGame(state, 2_000);
    const loaded = deserializeGame(raw, 2_000);

    expect(loaded.resources.scrap).toBe(highButValid);
  });

  it("loads pre-cap saves and clamps values above the new caps without throwing", () => {
    const initial = createInitialGameState(1_000);
    const legacyState = {
      ...initial,
      version: 10,
      resources: {
        ...initial.resources,
        biomass: RESOURCE_HARD_CAPS.biomass + 123,
        scrap: RESOURCE_HARD_CAPS.scrap + 456,
        routeMemory: RESOURCE_HARD_CAPS.routeMemory + 1
      }
    };
    const raw = JSON.stringify({
      version: 10,
      savedAt: 1_000,
      state: legacyState
    });

    expect(() => deserializeGame(raw, 1_000)).not.toThrow();

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.resources.biomass).toBe(RESOURCE_HARD_CAPS.biomass);
    expect(loaded.resources.scrap).toBe(RESOURCE_HARD_CAPS.scrap);
    expect(loaded.resources.routeMemory).toBe(RESOURCE_HARD_CAPS.routeMemory);
  });

  it("loads malformed resource values without a data-loss panic", () => {
    const initial = createInitialGameState(1_000);
    const raw = JSON.stringify({
      version: 10,
      savedAt: 1_000,
      state: {
        ...initial,
        resources: {
          ...initial.resources,
          biomass: "not-a-number",
          parts: -10,
          supplies: null
        }
      }
    });

    expect(() => deserializeGame(raw, 1_000)).not.toThrow();

    const loaded = deserializeGame(raw, 1_000);

    expect(loaded.resources.biomass).toBe(0);
    expect(loaded.resources.parts).toBe(0);
    expect(loaded.resources.supplies).toBe(0);
  });
});
```

If the existing deserializer falls back to initial values for malformed fields instead of `0`, adjust only the malformed-field expectations to match the established normalization rule. Do not change the high-but-valid and above-cap assertions.

### 7.4 `src/ui/format.test.ts`

```ts
import { describe, expect, it } from "vitest";

import { RESOURCE_HARD_CAPS } from "../sim/finiteCap";
import {
  formatRate,
  formatResourceAmount
} from "./format";

describe("resource formatting", () => {
  it("renders resource amounts below 1,000 as bare integers", () => {
    expect(formatResourceAmount("biomass", 999)).toBe("999");
  });

  it("renders thousands with k suffix", () => {
    expect(formatResourceAmount("biomass", 1_500)).toBe("1.5k");
  });

  it("renders millions with m suffix", () => {
    expect(formatResourceAmount("biomass", 1_500_000)).toBe("1.5m");
  });

  it("renders billions with b suffix when needed", () => {
    expect(formatResourceAmount("biomass", 1_500_000_000)).toBe("1.5b");
  });

  it("renders at-cap values with an at cap suffix", () => {
    expect(
      formatResourceAmount("biomass", RESOURCE_HARD_CAPS.biomass)
    ).toMatch(/ at cap$/);
  });

  it("renders NaN and infinity as zero", () => {
    expect(formatResourceAmount("biomass", Number.NaN)).toBe("0");
    expect(formatResourceAmount("biomass", Number.POSITIVE_INFINITY)).toBe("0");
    expect(formatResourceAmount("biomass", Number.NEGATIVE_INFINITY)).toBe("0");
  });

  it("formats rates per second", () => {
    expect(formatRate(120, 60)).toBe("2/s");
  });

  it("formats invalid rates as zero per second", () => {
    expect(formatRate(Number.NaN, 60)).toBe("0/s");
    expect(formatRate(120, 0)).toBe("0/s");
    expect(formatRate(120, Number.NaN)).toBe("0/s");
  });

  it("never emits scientific notation", () => {
    const values = [
      1_000,
      1_500_000,
      1_500_000_000,
      RESOURCE_HARD_CAPS.biomass,
      RESOURCE_HARD_CAPS.scrap,
      RESOURCE_HARD_CAPS.routeData
    ];

    const formatted = values.map((value) =>
      formatResourceAmount("biomass", value)
    );

    expect(formatted.join(" ")).not.toMatch(/e\+|e-/i);
  });

  it("never emits letter-pair or meme suffixes", () => {
    const values = [
      1_000,
      1_500_000,
      1_500_000_000,
      RESOURCE_HARD_CAPS.biomass
    ];

    const formatted = values.map((value) =>
      formatResourceAmount("biomass", value)
    );

    expect(formatted.join(" ")).not.toMatch(/\d+(aa|bb|cc|dd|qq)$/i);
    expect(formatted.join(" ")).not.toMatch(/meme|illion/i);
  });
});
```

### 7.5 Formatter call-site audit test

Add to `src/ui/format.test.ts`:

```ts
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SOURCE_ROOT = join(process.cwd(), "src");

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    const stat = statSync(path);

    if (stat.isDirectory()) {
      return sourceFiles(path);
    }

    return /\.(ts|tsx)$/.test(entry) ? [path] : [];
  });
}

describe("resource formatter call-site audit", () => {
  it("does not format resource amounts through generic number helpers", () => {
    const violations = sourceFiles(SOURCE_ROOT).flatMap((file) => {
      const source = readFileSync(file, "utf8");
      const matches = [
        ...source.matchAll(
          /\bformatNumber\([^)\n]*(resources\.|ResourceId|resource)[^)\n]*\)/g
        ),
        ...source.matchAll(
          /\bformat\([^)\n]*resources\.[^)\n]*\)/g
        ),
        ...source.matchAll(
          /\bformatShort\([^)\n]*(resources\.|resource|gained|amount)[^)\n]*\)/g
        )
      ];

      return matches.map((match) => `${file}: ${match[0]}`);
    });

    expect(violations).toEqual([]);
  });
});
```

Codex may tighten the regex to reduce false positives, but the final test must still catch generic formatter use on resource amounts. Do not remove the test because it is inconvenient.

### 7.6 `src/sim/balanceSimulation.test.ts`

The existing first Major Expedition timing test at `src/sim/balanceSimulation.test.ts:56–74` already asserts the 60–120 minute outer window (lines 63–68) and the 75–105 minute inner window (lines 69–74). **Extend that existing test** with finite-cap assertions; do NOT add a duplicate timing test:

```ts
// Inside the existing "reaches first Major Expedition eligibility..." test,
// after the existing milestone assertions:

expect(result.finiteCapReport.anyResourceHitCap).toBe(false);
expect(result.finiteCapReport.worstHeadroomFraction).toBeGreaterThan(0);

for (const entry of Object.values(result.finiteCapReport.perResource)) {
  expect(entry.peak).toBeLessThanOrEqual(entry.cap);
  expect(entry.peakFractionOfCap).toBeLessThanOrEqual(1);
  expect(entry.framesAtCap).toBe(0);
}

expect(formatBalanceSimulationReport(result)).toContain(
  "Finite-cap headroom"
);
```

Do not loosen the 75–105 minute window. Do not change route costs, upgrade costs, production rates, or route rewards to satisfy these tests.

### 7.7 Watershed timing guardrail

If an existing Watershed simulator test exists, add finite-cap assertions there without changing Watershed timing expectations:

```ts
expect(result.finiteCapReport.anyResourceHitCap).toBe(false);
expect(result.finiteCapReport.worstHeadroomFraction).toBeGreaterThan(0);
```

If no Watershed simulator test exists, do not create a new Watershed simulation harness in Slice 0.9. State in `docs/FINITE_CAP_CEILING_0.9.md` that the 24h representative cap proof was added and Watershed timing guardrails were not altered.

### 7.8 Arbitrary-precision import audit

Add to `src/ui/format.test.ts` while keeping the file under 300 lines:

```ts
describe("finite-cap dependency audit", () => {
  it("does not import arbitrary precision number libraries", () => {
    const violations = sourceFiles(SOURCE_ROOT).flatMap((file) => {
      const source = readFileSync(file, "utf8");
      const matches = [
        ...source.matchAll(
          /from\s+["'](?:break_eternity\.js|decimal\.js|mathjs|math\.js|long)["']/g
        ),
        ...source.matchAll(
          /\b(?:BigNumber|Decimal|Long|BigInt)\b/g
        )
      ];

      return matches.map((match) => `${file}: ${match[0]}`);
    });

    expect(violations).toEqual([]);
  });
});
```

If `BigInt` appears in unrelated tooling code outside `src`, scope this test to `src`. Do not add allowlists unless unavoidable.

### 7.9 Test command expectations

Run `npm test` and `npm run balance-sim` (or repo-equivalent script names). Update no docs except `docs/FINITE_CAP_CEILING_0.9.md`.

## 8. Explicit non-goals

- BigNumber, `break_eternity.js`, `decimal.js`, `math.js`, `Long`, `BigInt`, or any arbitrary-precision scaffold.
- New `ResourceId`, new resource, new prestige layer, new meta-prestige layer, new mechanic.
- New route, building, project, Memory Primer, or Watershed Seal.
- Economy retune: route costs, reward amounts, production rates, upgrade prices.
- Cap-driven throttle, soft slowdown near cap, production decay near cap.
- Storage expansion mechanic, storage building, cap progress bar.
- Visual reactivity changes, Phaser village changes, walking-layer expansion.
- Audio implementation, placeholder silence wiring, any Slice 0.8 work.
- Slice 0.10 or Slice 0.11 work.
- Tutorial rewrite, new top-level panel, new modal, new automation surface.
- Scientific notation rendering, letter-pair suffixes, meme/joke suffixes.
- Files over 300 lines.
- Dependency installs.
- Asset generation.
- Save wipe, player-facing panic on cap clamp.
- Broad copy rewrite, objective planner refactor, app architecture refactor beyond formatter centralization.
- Removing existing simulator reports or Slice 0.7 visual hash reporting.
- Letting Phaser or React mutate sim state.

## 9. Fallback conditions

1. If a cap is too low and the simulator trips it, raise the cap rather than retune the economy. Document the final cap and reason in `docs/FINITE_CAP_CEILING_0.9.md`.
2. If a cap is too high to satisfy the 30–60% target for a rare resource, keep it safe and document the deviation.
3. If a high-but-valid save fails to round-trip exactly, fix serialization/normalization rather than lowering caps.
4. Pre-cap saves with values above cap clamp on load: no panic, at most one dev-only diagnostic line.
5. `formatResourceAmount` is canonical for resource values regardless of consumer (React, sim notifications, simulator output).
6. If a generic count formatter is used for route completions, leave it generic. Split shared helpers if a single helper handles both.
7. If existing tests fail because of cap clamping, investigate the root cause. Do not raise caps merely to silence a test. Do not retune costs/rewards to silence a cap test.
8. If the simulator reaches cap because a runaway producer exists: identify and document. Valid EA behavior → raise cap; bug → fix without changing intended balance.
9. If `src/sim/finiteCap.ts` approaches 300 lines, split simulator tracking into `src/sim/finiteCapSim.ts`. If `src/ui/format.ts` approaches 300 lines, split resource label helpers into a small adjacent module.
10. If save version ownership is duplicated, centralize on `src/sim/saveVersion.ts` rather than adding another constant.
11. If `formatDurationCompact` does not support a needed case, extend it in `src/sim/timeFormat.ts`. Do not create another duration helper.
12. If cap copy feels alarmist, rewrite toward capacity/readiness framing.
13. If a UI hint creates layout overflow, shorten the hint.
14. If a `b` suffix appears noisy in normal EA play, evaluate whether the underlying values need it before changing formatting policy.
15. If Codex cannot identify the exact `src/sim/production.ts` post-tick function, clamp inside `roundState` per Section 3.5 and verify all production paths route through it.

## 10. Mandatory quick win punch list

**QW-01** — Add at-cap visual hint to resource readouts. Resource readouts only. No new panel. No new modal. No global badge system. Preferred copy: `Village capacity reached`. Preferred implementation: optional `Metric` props or small `ResourceMetric` per Section 4.2.

**QW-02** — Audit and migrate every generic resource formatter call site. Search `formatNumber`, local `format(`, `formatShort`, `trimCompact`, and any duplicated formatter helpers. Migrate resource values to `formatResourceAmount`. Leave counts and percentages on `formatNumber`.

**QW-03** — Document per-resource caps in `docs/FINITE_CAP_CEILING_0.9.md` per Section 5: cap table, expected EA peaks, headroom multipliers, simulator proof line, post-EA BigNumber escape hatch.

**QW-04** — Add a dev-only finite-cap headroom readout. If a debug overlay already exists, add one compact line there. If no debug overlay exists, add the compact line only to balance sim output. No new panel. No player-facing cap diagnostics.

**QW-05** — Copy pass on panels mentioning infinite or endless escalation. Replace with capacity/readiness/preservation framing. Do not rewrite the tutorial. Do not rename mechanics. Keep tone consistent with `docs/DESIGN_CONTENT_STYLE.md`.

## FOR CODEX EXECUTION

1. Read `docs/PHASE_1_PLAN.md`, `docs/FORK_RESOLUTION_BIGNUMBER.md`, and `docs/SLICE_0_7_PROMPT.md` before editing.
2. **Run the existing balance simulator first** to capture per-resource peak values; choose final cap values that satisfy Section 3.2's headroom constraint (≥4× measured peak, 30–60% peak fraction for high-throughput resources). Update placeholder caps in `RESOURCE_HARD_CAPS` and the ceiling doc.
3. Implement `src/sim/finiteCap.ts` with `RESOURCE_HARD_CAPS`, `clampResourceAmount`, `clampResourceBag`, `isResourceAtCap`, and the finite-cap simulator tracker.
4. Add `clampResourceBag` inside `roundState` in `src/sim/core.ts`. Verify all production paths route through `roundState` (per Section 3.6); route any bypass through it.
5. Clamp loaded saves during normalization in `src/sim/save.ts`; preserve high-but-valid values exactly, clamp above-cap values safely, avoid player-facing panic.
6. Extend `src/ui/format.ts` with `formatResourceAmount` and `formatRate`; update `formatCostList`, `formatCostObject`, `formatResourceObject` to delegate to `formatResourceAmount` per resource.
7. Migrate resource amount formatting in `src/App.tsx`, `src/ui/ProjectBoardPanel.tsx`, `src/sim/core.ts`, `src/sim/balanceSimulation.ts`, and any other resource-rendering call site per Section 4.1.
8. Reuse `formatDurationCompact` from `src/sim/timeFormat.ts`; do not duplicate duration formatting.
9. Add the at-cap resource readout hint with minimal CSS and no new panel.
10. Extend `src/sim/balanceSimulation.ts` so `BalanceSimulationResult` includes `finiteCapReport` and `formatBalanceSimulationReport` prints the compact finite-cap headroom line.
11. Create `docs/FINITE_CAP_CEILING_0.9.md` per Section 5.
12. Add cap, formatter, save round-trip, simulator, dependency-audit, and formatter-call-site tests per Section 7. Extend the existing first Major Expedition timing test rather than duplicating it (Section 7.6).
13. Preserve existing first Major Expedition timing (75–105 min window) and first Watershed timing expectations.
14. Keep all new files under 300 lines; split touched files approaching the limit.
15. Run the full test suite and balance simulator. Do not add BigNumber, new mechanics, content, panels, resources, audio, automation, or balance tuning.
