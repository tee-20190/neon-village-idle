> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.10 — Earned automation UI: Remembered Routines surface

Codex-bound prompt. GPT 5.5 Pro Extended drafted; Claude cleaned; Codex executes.

Note: Slice 0.10 executes before deferred Slice 0.8 audio; the locked Phase 1 order still reads 0.7 → 0.8 → 0.9 → 0.10 → 0.11, but 0.8 is asset-blocked and is not part of this slice.

## Cleanup notes (Claude pass, 2026-05-05)

The GPT draft contained several code-vs-spec mismatches that this cleanup corrects. Codex must follow this cleaned version, not the original GPT draft. The corrections are:

1. **No `autoRepeatRoute: boolean` field exists in `AutomationState`.** The current schema is exactly four fields: `autoPressParts: boolean`, `autoPackSupplies: boolean`, `supplyTarget: number`, `autoRepeatRouteId: RouteId | null`. The "auto-repeat route" routine is "active" iff `autoRepeatRouteId !== null` AND `lantern_recall` is purchased. Treat the route selection itself as the toggle. Do not add a separate boolean.
2. **No `selectedRouteId` field exists.** Use `autoRepeatRouteId` everywhere.
3. **Memory Primers are wiped at Watershed reset, not preserved.** `completeWatershed` calls `createInitialMemoryPrimerState()` (`src/sim/majorExpedition.ts:199`). After Watershed, all routines re-lock. Watershed Marks, Watershed seal levels, Signal Archive, and blueprints persist; Memory Primers do not.
4. **`completeMajorExpedition` does NOT reset automation, primers, or wipe routines.** It clears resources/upgrades/projects but preserves automation flags and primers via `cloneState`. The Watershed function is `completeWatershed`, exported from `src/sim/majorExpedition.ts:176`. Tests that need "post-Watershed reset" semantics must call `completeWatershed`, not `completeMajorExpedition`.
5. **`AutomationState` is mutable, not readonly.** Match the existing style — add `routinesOnboardingDismissed: boolean` as a non-readonly field.
6. **`getAutomationStatus` does not currently expose an `autoRepeatRouteUnlocked` flag.** Slice 0.10 must add it (a legibility extension; not a balance change), so the descriptor builder and the locked-routine simulator soft check both have a stable accessor.
7. **`setAutomationConfig` does not currently gate `autoRepeatRouteId` on the `lantern_recall` primer.** Slice 0.10 must add the gate so all three routines obey the same lock contract. This is an internal consistency fix; the simulator economy is unchanged because `applyAutomation` already only fires auto-repeat alongside another active routine.
8. **Existing sim quirk to preserve unchanged:** `applyAutomation` only fires `autoRepeatRouteIfReady` when `autoPressPartsActive || autoPackSuppliesActive` (`src/sim/automation.ts:95`). This slice does NOT decouple that. Document the quirk in the next-tick preview copy for the auto-repeat-route row when `lantern_recall` is earned but neither other routine is active.
9. **Memory Primer names** are exactly `"Remembered Rows"`, `"Lantern Recall"`, `"Salvage Habits"` (verified in `src/content/prestige.ts:95-112`). Locked copy is rewritten to avoid the "Remembering Remembered Rows" stutter — see Section 4.7.
10. **`PRESTIGE_REQUIREMENTS` is exported from `src/sim/balance.ts`** (re-exporting from `src/content/prestige.ts`). Watershed-readiness tests must build state through that constant, but the helper that flips state to Watershed-ready is the existing simulator path, not a one-liner override. Tests in 7.4 must use `completeWatershed` rather than `completeMajorExpedition`.

Recon #2 distilled for this slice only: keep active verbs above passive hum, make onboarding explicit enough that no toggle feels opaque, and frame automation as the village remembering rhythms the player already proved. Do not relitigate the market scan. Let those findings constrain copy, state visibility, and tests.

## 1. Objective

Slice 0.10 is a UI-legibility slice for existing earned automation, not a new mechanic slice. It consolidates the current automation controls into a diegetic Remembered Routines surface that reads as earned mastery: the Solder Nook learns repeatable rhythms after the relevant Memory Primers are remembered. No new routine type, no new `ResourceId`, no new prestige layer, no new economy, and no new automation behavior are added beyond two minimal lock-consistency fixes (a `lantern_recall` gate inside `setAutomationConfig` for `autoRepeatRouteId`, and a new `autoRepeatRouteUnlocked` field on `AutomationStatus`). The simulator economy is unchanged; first Major Expedition timing (75–105 min) and first Watershed timing windows are unchanged. The slice exposes existing `src/sim/automation.ts` behavior through clear state, earned-because copy, next-tick previews, and one contextual onboarding hint. Anchor: cozy-idle Recon #2 confirmed active verbs plus clear onboarding outperform opaque toggles. Routines are comfort-tier support, not a replacement for active play.

## 2. Slice success criteria

1. `src/ui/RememberedRoutinesPanel.tsx` renders inside an existing parent panel (the current `WorkshopPanel` automation block in `src/App.tsx`) and unifies all current routines:
   - `auto_press_parts`
   - `auto_pack_supplies`
   - `auto_repeat_route`

2. No new top-level panel. No new modal. No new global overlay. No new nav item. The remembered-routines surface lives inside the existing `<section className="automation-panel">` element in `WorkshopPanel`.

3. Each routine row shows:
   - State badge: `"locked"`, `"earned"`, or `"active"`. (`"paused"` is kept in the union for future polish but not produced by this slice — see Section 3.8.)
   - Earned-because copy or locked-preview copy.
   - One-line next-tick preview.
   - The routine's control (toggle, supplyTarget input, or routeSelect).
   - Disabled control when locked, with `aria-disabled="true"` on the row container.

4. The current auto-repeat-route control in `ExpeditionPanel` reuses the same `RoutineRow` subcomponent (preferred) or, if a full migration is risky, the same copy strings, status-badge classes, and disabled-locked semantics. The player must perceive this as one feature in two contextual places.

5. First-unlock onboarding hint:
   - Appears when `game.automation.routinesOnboardingDismissed === false`.
   - Appears only after at least one routine has reached `"earned"` or `"active"`.
   - Dismisses on explicit button click.
   - Auto-dismisses on the first routine interaction (toggle, supply target change, or route select).
   - Persists across save/load.

6. `setAutomationConfig` rejects attempts to enable any locked routine. Slice 0.10 verifies the existing rejections for `autoPressParts` and `autoPackSupplies`, and adds the equivalent gate for `autoRepeatRouteId` (no-op when `lantern_recall` is missing).

7. `completeWatershed` resets active routine toggles to a clean state because the underlying primers are wiped. Required post-Watershed shape:
   - `next.automation.autoPressParts === false`
   - `next.automation.autoPackSupplies === false`
   - `next.automation.autoRepeatRouteId === null`
   - `next.automation.supplyTarget` preserved (cosmetic preference, not a behavior change)
   - `next.automation.routinesOnboardingDismissed` preserved
   - `next.prestige.memoryPrimer.purchasedUpgradeIds === []` (existing behavior; not changed by this slice)
   - `next.prestige.watershed.marks` and seal levels preserved (existing behavior)
   - All routines therefore re-lock until primers are purchased again

8. Save/load round-trips automation state plus `routinesOnboardingDismissed`. Legacy saves missing the field default to `false`.

9. Existing test suite passes. First Major Expedition window (75–105 min, `src/sim/balanceSimulation.test.ts:69-74`) unchanged. First Watershed window unchanged.

10. No file added in this slice exceeds 300 lines. Touched files approaching 300 are split immediately unless they were already over 300 from a prior slice (in which case flag, do not split as a side quest).

11. No new package dependency. Use existing Vitest + React Testing Library patterns from `src/ui/PrestigePanel.test.ts` and `src/ui/format.test.ts`.

12. Slice 0.9 dependency audit continues to pass. No file declares or imports `BigNumber`, `break_eternity`, `decimal.js`, `math.js`, `Long`, or `BigInt`.

13. Player-facing copy uses "routines" and "remembered" framing. Code identifiers remain `automation`, `setAutomationConfig`, `getAutomationStatus`. Test labels may keep "automation" where they describe sim contracts.

14. Implementation remains deterministic. `getRoutineRowDescriptors` reads only `GameState`. No `Date.now`, no `Math.random`, no module-level mutable state. The `routinesOnboardingDismissed` flag does not affect simulator outcomes.

## 3. Sim layer changes

### 3.1 Scope boundary

Reuse the existing automation contract. Do not rename existing exports.

Existing exports from `src/sim/automation.ts` (preserve names exactly):

```ts
export interface AutomationStatus { /* extended this slice */ }
export function getAutomationStatus(state: GameState): AutomationStatus;
export function setAutomationConfig(state: GameState, patch: Partial<AutomationState>): GameState;
export function applyAutomation(state: GameState, objective: RunObjective): GameState;
export function getAutomationSummary(state: GameState): string;
export function getAutomationMaxSupplyTarget(state: GameState): number;
export function normalizeAutomationSupplyTarget(value: number, state?: GameState): number;
```

### 3.2 Extend `AutomationStatus`

Add one field. Keep all existing fields:

```ts
export interface AutomationStatus {
  autoPressPartsUnlocked: boolean;
  autoPackSuppliesUnlocked: boolean;
  autoRepeatRouteUnlocked: boolean; // NEW — derived from hasMemoryPrimerUpgrade(state, "lantern_recall")
  autoPressPartsActive: boolean;
  autoPackSuppliesActive: boolean;
  autoPressUnlock: RouteMemoryUpgradeDefinition;
  autoPackUnlock: RouteMemoryUpgradeDefinition;
  autoRepeatUnlock: RouteMemoryUpgradeDefinition; // NEW — MEMORY_PRIMER_UPGRADES.lantern_recall
}
```

`getAutomationStatus` populates the two new fields from the existing `hasMemoryPrimerUpgrade` selector.

### 3.3 Extend `setAutomationConfig` lock contract

Add one branch. Match the existing `autoPressParts` / `autoPackSupplies` pattern:

```ts
autoRepeatRouteId:
  patch.autoRepeatRouteId === undefined
    ? next.automation.autoRepeatRouteId
    : status.autoRepeatRouteUnlocked
      ? normalizeAutoRepeatRouteId(patch.autoRepeatRouteId)
      : null
```

Behavior:
- Without `lantern_recall`, any patch attempting to set a route ID normalizes to `null`.
- With `lantern_recall`, the existing route-membership normalization runs.
- The `routinesOnboardingDismissed` patch path is never blocked by routine locks.

### 3.4 New derived routine descriptor contract

Preferred home: `src/sim/automation.ts`. Fallback: `src/sim/automationView.ts` if `automation.ts` exceeds 300 lines after the additions.

Required exports:

```ts
export type RoutineId =
  | "auto_press_parts"
  | "auto_pack_supplies"
  | "auto_repeat_route";

export type RoutineRowStatus = "locked" | "earned" | "paused" | "active";

export type RoutineControlKind = "toggle" | "supplyTarget" | "routeSelect";

export const ROUTINE_IDS = [
  "auto_press_parts",
  "auto_pack_supplies",
  "auto_repeat_route"
] as const satisfies readonly RoutineId[];

export interface RoutineRowDescriptor {
  readonly id: RoutineId;
  readonly label: string;
  readonly earnedReason: string;
  readonly status: RoutineRowStatus;
  readonly nextTickPreview: string;
  readonly controlKind: RoutineControlKind;
  readonly value: boolean | number | RouteId | null;
}

export function getRoutineRowDescriptors(state: GameState): RoutineRowDescriptor[];
```

`getRoutineRowDescriptors` returns exactly three rows in `ROUTINE_IDS` order, regardless of unlock state.

### 3.5 Pure-derivation rule

`getRoutineRowDescriptors` is derived state. Allowed reads: `state`, `state.resources`, `state.automation`, `state.prestige.memoryPrimer`, `state.expedition`, `getAutomationStatus`, `getAutomationMaxSupplyTarget`, `getMaxBiomassToPartsBatches`, `getMaxPartsToSuppliesBatches`, `canStartExpedition`, `hasMemoryPrimerUpgrade`, route definitions from `src/sim/balance.ts`, and the pure formatters from `src/ui/format.ts` if those formatters do not import React or DOM. Forbidden: `Date.now`, `performance.now`, `Math.random`, `window`, `document`, `localStorage`, module-level mutable state, React state, Phaser state. Mutation forbidden anywhere.

### 3.6 Routine unlock mapping

```ts
const ROUTINE_UNLOCKS: Readonly<Record<RoutineId, RouteMemoryUpgradeId>> = {
  auto_press_parts: "remembered_rows",
  auto_pack_supplies: "salvage_habits",
  auto_repeat_route: "lantern_recall"
};
```

Verify against `src/content/prestige.ts:93-114` at execution time. Memory Primer names are confirmed: `"Remembered Rows"`, `"Salvage Habits"`, `"Lantern Recall"`.

### 3.7 Descriptor value semantics

| RoutineId | controlKind | value source |
|---|---|---|
| `auto_press_parts` | `"toggle"` | `state.automation.autoPressParts` (boolean) |
| `auto_pack_supplies` | `"supplyTarget"` | `state.automation.supplyTarget` (number) |
| `auto_repeat_route` | `"routeSelect"` | `state.automation.autoRepeatRouteId` (RouteId or null) |

`value` is always defined (never `undefined`). For routes, `null` means "no route selected."

### 3.8 Descriptor status semantics

For each routine, in this exact priority order:

1. If the gating Memory Primer is missing → `status: "locked"`, `earnedReason: ROUTINE_LOCKED_COPY[id]`.
2. If gated and "active" → `status: "active"`, `earnedReason: ROUTINE_EARNED_COPY[id]`.
3. If gated and not active → `status: "earned"`, `earnedReason: ROUTINE_EARNED_COPY[id]`.

"Active" definition per routine:

| RoutineId | Active when |
|---|---|
| `auto_press_parts` | `state.automation.autoPressParts === true` |
| `auto_pack_supplies` | `state.automation.autoPackSupplies === true` |
| `auto_repeat_route` | `state.automation.autoRepeatRouteId !== null` |

`"paused"` is reserved in the union but not produced by this slice. No new field is added solely to derive paused.

### 3.9 Next-tick preview contract

Preview must be non-empty. Use `formatResourceAmount` for resource counts. Templates:

| RoutineId | Locked | Earned (inactive) | Active |
|---|---|---|---|
| `auto_press_parts` | `"Waiting for Remembered Rows."` | `"Routine is ready. Toggle on to let the Solder Nook keep up."` | `"Will press {n} parts toward the next supply pack."` or `"Waiting for {n} biomass."` |
| `auto_pack_supplies` | `"Waiting for Salvage Habits."` | `"Holding {current} supplies of {target} target."` | `"Will pack {n} supply toward target {target}."` or `"Target reached: holding {target} supplies."` |
| `auto_repeat_route` | `"Waiting for Lantern Recall."` | `"No remembered route selected."` or `"Pick a route to rerun from memory."` | `"Will rerun {routeName} when the gate is clear."` or `"Waiting on {routeName} dispatch readiness."` |

**Auto-repeat sim quirk** (per cleanup note 8): when `auto_repeat_route` is "active" but neither `auto_press_parts` nor `auto_pack_supplies` is active, the routine will not actually fire because `applyAutomation` only invokes `autoRepeatRouteIfReady` alongside another active routine. Reflect this honestly in the preview when applicable, e.g., `"Will rerun {routeName} once Auto-press parts or Auto-pack supplies is also active."` Do not change `applyAutomation` to fix this.

### 3.10 Onboarding-dismissal flag

Extend `AutomationState` in `src/sim/types.ts`:

```ts
export interface AutomationState {
  autoPressParts: boolean;
  autoPackSupplies: boolean;
  supplyTarget: number;
  autoRepeatRouteId: RouteId | null;
  routinesOnboardingDismissed: boolean; // NEW
}
```

Match the existing mutable style. Do not introduce `readonly` to existing fields.

Update `createInitialAutomationState` in `src/sim/state.ts:79-86`:

```ts
export function createInitialAutomationState(): AutomationState {
  return {
    autoPressParts: false,
    autoPackSupplies: false,
    supplyTarget: 3,
    autoRepeatRouteId: null,
    routinesOnboardingDismissed: false
  };
}
```

Flag flips to `true` on:
- Explicit dismiss-button click.
- Any toggle (`autoPressParts`, `autoPackSupplies`).
- Supply target change through the routine row.
- Route select change through the routine row.

Flag must NOT flip on: routine becoming earned, save load, sim tick, offline progress, Watershed reset, locked-row render.

### 3.11 Save normalization

Update `normalizeAutomation` in `src/sim/save.ts:296-311`:

```ts
function normalizeAutomation(
  rawAutomation: Partial<AutomationState> | undefined
): AutomationState {
  const fresh = createInitialAutomationState();
  const supplyTarget = rawAutomation?.supplyTarget;

  return {
    autoPressParts: Boolean(rawAutomation?.autoPressParts),
    autoPackSupplies: Boolean(rawAutomation?.autoPackSupplies),
    supplyTarget:
      typeof supplyTarget === "number" && Number.isFinite(supplyTarget)
        ? Math.max(0, Math.min(30, Math.floor(supplyTarget)))
        : fresh.supplyTarget,
    autoRepeatRouteId: normalizeRouteId(rawAutomation?.autoRepeatRouteId) ?? null,
    routinesOnboardingDismissed: Boolean(rawAutomation?.routinesOnboardingDismissed)
  };
}
```

Legacy saves missing the field default to `false` (because `Boolean(undefined) === false`).

### 3.12 Save version rule

Do not bump `SAVE_VERSION` (lives in `src/sim/saveVersion.ts:1`, re-exported via `src/sim/balance.ts:55`). The existing migration framework already runs `normalizeAutomation` on every load, so the new field defaults silently. Bump only if Codex discovers a normalization gap during execution; if the bump is required, add exactly one migration step that defaults the flag to `false` and route through the existing version table.

### 3.13 Watershed reset extension

Update `completeWatershed` in `src/sim/majorExpedition.ts:176-218` so the new automation block resets active toggles. Add immediately before `return roundState(next);`:

```ts
next.automation = {
  ...next.automation,
  autoPressParts: false,
  autoPackSupplies: false,
  autoRepeatRouteId: null
};
```

Preserve `next.automation.supplyTarget` and `next.automation.routinesOnboardingDismissed` as-is. Do not touch `clearRunScopedStateForMajorExpedition` (Major Expedition keeps primers and therefore keeps routines earned and active — that is existing, intended behavior).

### 3.14 Resource clamp invariant

Slice 0.9 already clamps resources via `roundState` / `clampResourceBag`. Routines must continue to route through existing sim actions and `roundState`. Do not add parallel resource mutation in UI. Do not add direct resource writes in React. Do not bypass `applyAutomation`.

### 3.15 File-size constraint

Inspect line counts before editing:

```bash
wc -l src/sim/automation.ts src/sim/types.ts src/sim/save.ts src/sim/state.ts src/sim/majorExpedition.ts src/App.tsx src/App.css
```

Rules:
- If `src/sim/automation.ts` would exceed 300 lines after adding descriptor code, create `src/sim/automationView.ts`.
- If `src/sim/types.ts` is near 300, put `RoutineId` / `RoutineRowDescriptor` in `automation.ts` or `automationView.ts`.
- `src/App.tsx` is already over 300; the migration MUST reduce its line count, not increase it. Move panel JSX out into `RememberedRoutinesPanel.tsx`.
- Do not split unrelated sim files as a side quest.
- Do not create barrel files.

## 4. UI / copy changes

### 4.1 Component ownership

Create `src/ui/RememberedRoutinesPanel.tsx`. Keep under 300 lines.

```tsx
export interface RememberedRoutinesPanelProps {
  readonly game: GameState;
  readonly onSetAutomation: (patch: Partial<AutomationState>) => void;
}

export interface RoutineRowProps {
  readonly descriptor: RoutineRowDescriptor;
  readonly disabled?: boolean;
  readonly maxSupplyTarget?: number;
  readonly availableRoutes?: readonly RouteId[];
  readonly onToggle?: (enabled: boolean) => void;
  readonly onSupplyTargetChange?: (target: number) => void;
  readonly onRouteSelect?: (routeId: RouteId | null) => void;
}

export function RememberedRoutinesPanel(props: RememberedRoutinesPanelProps): ReactElement;
export function RoutineRow(props: RoutineRowProps): ReactElement;
```

Use the local return-type convention (`ReactElement` is the project default — verify in adjacent UI files).

Import order (external, internal sim, internal UI, relative):

```tsx
import type { ChangeEvent, ReactElement } from "react";

import {
  getRoutineRowDescriptors,
  ROUTINE_IDS,
  type RoutineId,
  type RoutineRowDescriptor
} from "../sim/automation";
import { getAutomationMaxSupplyTarget } from "../sim/automation";
import type { AutomationState, GameState, RouteId } from "../sim/types";

import { formatResourceAmount } from "./format";
```

Forbidden imports: Phaser, controller hooks, `localStorage`.

### 4.2 WorkshopPanel migration

In `src/App.tsx`, find the current `WorkshopPanel` automation block (roughly lines 906–973 on `codex/stabilization-0-3a-1`). Replace the inline JSX with a single invocation:

```tsx
{showAutomation && (
  <RememberedRoutinesPanel
    game={game}
    onSetAutomation={onSetAutomation}
  />
)}
```

The `showAutomation = game.prestige.runs > 0` predicate stays in `WorkshopPanel`. Do not remove or relocate it. Do not rename `setAutomationConfig`. Do not move Workshop conversion controls. Do not change conversion rates.

### 4.3 ExpeditionPanel migration

In `src/App.tsx`, find the existing auto-repeat-route control inside `ExpeditionPanel`. Migrate it.

Preferred: render via shared `RoutineRow`:

```tsx
const autoRepeatDescriptor = getRoutineRowDescriptors(game).find(
  (row) => row.id === "auto_repeat_route"
);

{autoRepeatDescriptor && (
  <RoutineRow
    descriptor={autoRepeatDescriptor}
    disabled={autoRepeatDescriptor.status === "locked"}
    availableRoutes={availableRoutes}
    onRouteSelect={(routeId) =>
      onSetAutomation?.({ autoRepeatRouteId: routeId })
    }
  />
)}
```

Fallback (if shared-row reuse creates migration risk): keep the existing route control structure but apply the shared copy strings, `.routine-row` classes, status-badge treatment, and disabled-locked semantics. Add a one-line comment explaining the deferred reuse.

Do not remove the contextual route control from ExpeditionPanel. Players still set the route there.

### 4.4 Panel copy

Title: `Remembered Routines`

Intro: `The village keeps the rhythms you have already proved. Routines are comfort helpers, not a replacement for planning the next route.`

Forbidden in player-facing panel copy: `Automation`, `Automations`, `Auto system`, `Idle bot`, `AFK mode`, `Play itself`, `Hands-free mode`. Code identifiers stay `automation`.

### 4.5 Onboarding hint component

Internal to `RememberedRoutinesPanel.tsx`:

```tsx
interface RoutinesOnboardingHintProps {
  readonly firstEarnedRoutineLabel: string | null;
  readonly onDismiss: () => void;
}

function RoutinesOnboardingHint(props: RoutinesOnboardingHintProps): ReactElement;
```

Visibility predicate:

```ts
const descriptors = getRoutineRowDescriptors(game);
const hasEarnedRoutine = descriptors.some(
  (row) => row.status === "earned" || row.status === "active"
);
const showHint =
  game.automation.routinesOnboardingDismissed === false && hasEarnedRoutine;
```

Default copy when `auto_press_parts` is the first earned routine:

```
The village can remember this rhythm now. Toggle Auto-press parts to let the Solder Nook keep up while you plan the next route.
```

Fallback copy when a different routine is the first earned:

```
The village can remember this rhythm now. Toggle a routine to let the Solder Nook keep up while you plan the next route.
```

Manual dismiss button:
- Visible label: `Got it`
- Accessible label: `Dismiss remembered routines hint`
- Patch on click: `{ routinesOnboardingDismissed: true }`

Auto-dismiss: when the user toggles any routine while the hint is visible, the panel must also send `{ routinesOnboardingDismissed: true }` (either as a separate call or merged into the same patch).

Do not add a new tutorial step. Do not show the hint before any routine is earned. Do not show the hint again after dismissal.

### 4.6 Routine row controls

Required row attributes:

```tsx
<article
  className={`routine-row ${descriptor.status}`}
  data-testid="routine-row"
  data-routine-id={descriptor.id}
  aria-disabled={disabled ? "true" : "false"}
>
```

Status badge labels:

```ts
const ROUTINE_STATUS_LABELS: Record<RoutineRowStatus, string> = {
  locked: "Locked",
  earned: "Earned",
  paused: "Paused",
  active: "Active"
};
```

Routine labels:

```ts
const ROUTINE_LABELS: Record<RoutineId, string> = {
  auto_press_parts: "Auto-press parts",
  auto_pack_supplies: "Auto-pack supplies",
  auto_repeat_route: "Auto-repeat route"
};
```

Per-routine controls:

| RoutineId | Control | Patch sent |
|---|---|---|
| `auto_press_parts` | Checkbox or switch with accessible name `Auto-press parts`. Disabled when locked. | `{ autoPressParts: boolean }` |
| `auto_pack_supplies` | Number input bounded by `getAutomationMaxSupplyTarget(game)`. Disabled when locked. Render value even when locked. | `{ supplyTarget: number }` |
| `auto_repeat_route` | Select with route options + a `(none)` option that maps to `null`. Disabled when locked. | `{ autoRepeatRouteId: RouteId | null }` |

Use the same accessible-role conventions used elsewhere in the codebase. If existing automation toggles are `<input type="checkbox">`, keep that. Do not introduce new accessibility roles.

### 4.7 Earned and locked copy contract

Locked copy is rewritten to avoid the "Remembering Remembered Rows" stutter.

```ts
const ROUTINE_LOCKED_COPY: Record<RoutineId, string> = {
  auto_press_parts:
    "Learning Remembered Rows would teach the Solder Nook to press parts on its own.",
  auto_pack_supplies:
    "Salvage Habits would let the Solder Nook keep supplies packed without prompting.",
  auto_repeat_route:
    "Lantern Recall would let a courier rerun the last route from memory."
};

const ROUTINE_EARNED_COPY: Record<RoutineId, string> = {
  auto_press_parts: "Earned by remembering Remembered Rows.",
  auto_pack_supplies: "Earned by remembering Salvage Habits.",
  auto_repeat_route: "Earned by remembering Lantern Recall."
};
```

Do not use `"Memory Primer unlocked"`, `"Automation unlocked"`, or `"Rows Under Glass"` (the latter is the seal name, not the primer name). If the Memory Primer name in `src/content/prestige.ts` ever differs from the one used here at execution time, ship the code name and add one note to `docs/REMEMBERED_ROUTINES_0.10.md`.

### 4.8 CSS additions

Update `src/App.css`. Keep additions minimal. Allowed new selectors:

```css
.routine-row { }
.routine-row.locked { }
.routine-row.earned { }
.routine-row.active { }
.routine-row.paused { }
.routine-row__status { }
.routine-row__copy { }
.routine-row__preview { }
.routine-row__control { }
.routine-row__hint { }
```

Reuse existing `.automation-panel`, `.automation-toggle`, `.automation-toggle.locked`, `.automation-target`, `.automation-locks` patterns. No animation. No new badge component. No mobile-specific stylesheet.

### 4.9 Copy audit (light pass)

Replace player-facing text only:
- Panel title `"Automation"` → `"Remembered Routines"`.
- Player-facing explanatory copy `"automation"` → `"routines"`.
- `"Memory Primer unlocked"` → `"Earned by remembering {Primer Name}."`

Keep unchanged: `automation` code identifiers, `AutomationState`, `setAutomationConfig`, `getAutomationStatus`, `applyAutomation`, file names, test descriptions of sim contracts.

Forbidden framing: `"infinite"`, `"uncapped"`, `"break the cap"`, `"soft throttle"`, `"AFK forever"`, `"play itself"`, `"hands-free mode"`. Slice 0.9's no-infinite-escalation framing must continue to hold.

## 5. Documentation deliverables

Create `docs/REMEMBERED_ROUTINES_0.10.md`. Stay under 250 lines.

```markdown
# Remembered Routines — Slice 0.10

## Design intent

[One paragraph: earned mastery, comfort unlock, diegetic framing, routines as support over active play.]

## Routine table

| id | label | unlock source | unlock effect | control kind | earned-because copy |
|---|---|---|---|---|---|
| auto_press_parts | Auto-press parts | Memory Primer: Remembered Rows | Solder Nook can press parts without prompting. | toggle | Earned by remembering Remembered Rows. |
| auto_pack_supplies | Auto-pack supplies | Memory Primer: Salvage Habits | Solder Nook can keep supplies packed up to target. Signal Archive: gate_timing_notes lifts max target from 20 to 30. | supplyTarget | Earned by remembering Salvage Habits. |
| auto_repeat_route | Auto-repeat route | Memory Primer: Lantern Recall | Courier reruns the selected route from memory when dispatch is ready. Sim quirk: only fires when another active routine is also running this slice. | routeSelect | Earned by remembering Lantern Recall. |

## Onboarding hint

[One paragraph: appears once per save, after first earned routine, dismisses on interaction or button, persists in `automation.routinesOnboardingDismissed`.]

## Watershed behavior

[One paragraph: Memory Primers reset at Watershed; routines re-lock; active toggles wipe; supply target and onboarding-dismissal flag persist; Watershed Marks/seals/Signal Archive/blueprints persist as in existing behavior.]

## Non-changes

[One paragraph: no new routines, no new economy, no new prestige layer, no new resources, no balance retune. Only two minimal lock-consistency fixes: `lantern_recall` gate inside `setAutomationConfig` and `autoRepeatRouteUnlocked` field on `AutomationStatus`.]

## Auto-repeat sim quirk

[One paragraph: `applyAutomation` only fires `autoRepeatRouteIfReady` alongside another active routine. The UI surfaces this honestly via the next-tick preview. A future slice may decouple, but this slice does not.]

## Future fork

[One paragraph: post-EA routine expansion is a future fork, not a Phase 1 dependency. Future automation must remain comfort-tier over active verbs, per Recon #2.]
```

If `MEMORY_PRIMER_UPGRADES.remembered_rows.name` ever differs from `"Remembered Rows"`, append exactly one note. Do not add market-scan tables. Do not quote the Recon #2 report.

## 6. Balance sim hook

### 6.1 Scope

No new `BalanceSimulationResult` field. No new compact report line. The simulator's role here is regression containment.

### 6.2 Locked-routine soft check

Add a frame-level invariant inside the existing simulator harness in `src/sim/balanceSimulation.ts` (or its test file `src/sim/balanceSimulation.test.ts` if Codex prefers test-only enforcement).

```ts
interface LockedRoutineViolation {
  readonly elapsedMs: number;
  readonly routineId: RoutineId;
}

function collectLockedRoutineViolations(state: GameState): LockedRoutineViolation[] {
  const status = getAutomationStatus(state);
  const violations: LockedRoutineViolation[] = [];

  if (!status.autoPressPartsUnlocked && state.automation.autoPressParts) {
    violations.push({
      elapsedMs: state.totalElapsedMs,
      routineId: "auto_press_parts"
    });
  }
  if (!status.autoPackSuppliesUnlocked && state.automation.autoPackSupplies) {
    violations.push({
      elapsedMs: state.totalElapsedMs,
      routineId: "auto_pack_supplies"
    });
  }
  if (!status.autoRepeatRouteUnlocked && state.automation.autoRepeatRouteId !== null) {
    violations.push({
      elapsedMs: state.totalElapsedMs,
      routineId: "auto_repeat_route"
    });
  }

  return violations;
}
```

Run at every observed simulator frame, after `applyAutomation`, after any simulated config toggle, after `completeMajorExpedition`, after `completeWatershed`, and at final state.

Failure: any non-empty violation list fails the test. Fix `setAutomationConfig`, `applyAutomation`, or `completeWatershed` if a real bug surfaces. Do not loosen the check.

### 6.3 Onboarding flag determinism check

Run the existing representative simulator path twice:

```ts
const baseline = createInitialGameState(0);
const withHint = { ...baseline, automation: { ...baseline.automation, routinesOnboardingDismissed: false } };
const dismissed = { ...baseline, automation: { ...baseline.automation, routinesOnboardingDismissed: true } };
```

Required expectation:

```ts
expect(resultWithHint.milestones).toEqual(resultDismissed.milestones);
expect(resultWithHint.finalState.resources).toEqual(resultDismissed.finalState.resources);
expect(resultWithHint.finalState.prestige).toEqual(resultDismissed.finalState.prestige);
```

If the simulator entrypoint does not currently accept a starting state override, add a thin test-local wrapper. Do not add a new public simulator field.

### 6.4 Existing timing windows

Preserve verbatim:

```ts
expect(result.timeToFirstPrestigeEligibilityMs ?? 0).toBeGreaterThanOrEqual(75 * 60 * 1000);
expect(result.timeToFirstPrestigeEligibilityMs ?? Infinity).toBeLessThanOrEqual(105 * 60 * 1000);
```

Do not retune rates, route costs, caps, or Memory Primer costs.

## 7. Tests

Add or extend:
- `src/sim/automation.test.ts`
- `src/ui/RememberedRoutinesPanel.test.tsx`
- `src/sim/saveLoad.test.ts`
- `src/sim/balanceSimulation.test.ts`

Use Vitest. Use existing React Testing Library patterns from `src/ui/PrestigePanel.test.tsx`. Do not install new packages.

### 7.1 Shared sim test helpers (test-local; do not export)

```ts
function withMemoryPrimer(state: GameState, upgradeId: RouteMemoryUpgradeId): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: Array.from(
          new Set([...state.prestige.memoryPrimer.purchasedUpgradeIds, upgradeId])
        )
      }
    }
  };
}

function withAutomation(state: GameState, automation: Partial<AutomationState>): GameState {
  return { ...state, automation: { ...state.automation, ...automation } };
}

function getRoutine(state: GameState, id: RoutineId): RoutineRowDescriptor {
  const row = getRoutineRowDescriptors(state).find((r) => r.id === id);
  expect(row).toBeDefined();
  return row as RoutineRowDescriptor;
}
```

### 7.2 `src/sim/automation.test.ts` descriptor coverage

```ts
it("returns one descriptor per RoutineId in stable order regardless of unlock state", () => {
  const rows = getRoutineRowDescriptors(createInitialGameState(0));
  expect(rows.map((row) => row.id)).toEqual([
    "auto_press_parts",
    "auto_pack_supplies",
    "auto_repeat_route"
  ]);
  expect(rows).toHaveLength(3);
});

it("returns locked descriptors with locked copy and defined values", () => {
  const rows = getRoutineRowDescriptors(createInitialGameState(0));

  expect(rows[0]).toMatchObject({
    id: "auto_press_parts",
    label: "Auto-press parts",
    earnedReason:
      "Learning Remembered Rows would teach the Solder Nook to press parts on its own.",
    status: "locked",
    controlKind: "toggle",
    value: false
  });
  expect(rows[1]).toMatchObject({
    id: "auto_pack_supplies",
    label: "Auto-pack supplies",
    status: "locked",
    controlKind: "supplyTarget"
  });
  expect(rows[2]).toMatchObject({
    id: "auto_repeat_route",
    label: "Auto-repeat route",
    status: "locked",
    controlKind: "routeSelect",
    value: null
  });

  for (const row of rows) {
    expect(row.value).not.toBeUndefined();
    expect(row.nextTickPreview.length).toBeGreaterThan(0);
  }
});

it("marks a routine earned when its primer is purchased and active when toggled on", () => {
  const earned = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
  expect(getRoutine(earned, "auto_press_parts").status).toBe("earned");

  const active = setAutomationConfig(earned, { autoPressParts: true });
  expect(active.automation.autoPressParts).toBe(true);
  expect(getRoutine(active, "auto_press_parts").status).toBe("active");
});

it("marks auto_repeat_route active when a route is selected and lantern_recall is purchased", () => {
  const earned = withMemoryPrimer(createInitialGameState(0), "lantern_recall");
  const active = setAutomationConfig(earned, { autoRepeatRouteId: "market_alley_ruins" });

  expect(active.automation.autoRepeatRouteId).toBe("market_alley_ruins");
  expect(getRoutine(active, "auto_repeat_route").status).toBe("active");
});

it("does not produce a paused status in this slice", () => {
  const earned = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
  const rows = getRoutineRowDescriptors(earned);
  expect(rows.some((row) => row.status === "paused")).toBe(false);
});
```

### 7.3 `src/sim/automation.test.ts` lock contract regression

```ts
it("does not enable auto-press parts without remembered_rows", () => {
  const next = setAutomationConfig(createInitialGameState(0), { autoPressParts: true });
  expect(next.automation.autoPressParts).toBe(false);
});

it("does not enable auto-pack supplies without salvage_habits", () => {
  const next = setAutomationConfig(createInitialGameState(0), { autoPackSupplies: true });
  expect(next.automation.autoPackSupplies).toBe(false);
});

it("does not set autoRepeatRouteId without lantern_recall", () => {
  const next = setAutomationConfig(createInitialGameState(0), {
    autoRepeatRouteId: "market_alley_ruins"
  });
  expect(next.automation.autoRepeatRouteId).toBeNull();
});

it("sets autoRepeatRouteId when lantern_recall is purchased", () => {
  const earned = withMemoryPrimer(createInitialGameState(0), "lantern_recall");
  const next = setAutomationConfig(earned, { autoRepeatRouteId: "market_alley_ruins" });
  expect(next.automation.autoRepeatRouteId).toBe("market_alley_ruins");
});

it("allows the onboarding-dismissal flag to flip without any primer", () => {
  const next = setAutomationConfig(createInitialGameState(0), {
    routinesOnboardingDismissed: true
  });
  expect(next.automation.routinesOnboardingDismissed).toBe(true);
  expect(next.automation.autoPressParts).toBe(false);
});

it("exposes autoRepeatRouteUnlocked on AutomationStatus", () => {
  const locked = getAutomationStatus(createInitialGameState(0));
  expect(locked.autoRepeatRouteUnlocked).toBe(false);

  const earned = withMemoryPrimer(createInitialGameState(0), "lantern_recall");
  expect(getAutomationStatus(earned).autoRepeatRouteUnlocked).toBe(true);
});
```

### 7.4 `src/sim/saveLoad.test.ts` save/load + Watershed tests

```ts
import { completeWatershed, getWatershedReadiness } from "./majorExpedition";

it("round-trips routinesOnboardingDismissed through save/load", () => {
  const state = withAutomation(createInitialGameState(1_000), {
    routinesOnboardingDismissed: true
  });
  const loaded = deserializeGame(serializeGame(state, 1_000), 1_000);
  expect(loaded.automation.routinesOnboardingDismissed).toBe(true);
});

it("defaults routinesOnboardingDismissed to false for legacy saves missing the field", () => {
  const initial = createInitialGameState(1_000);
  const raw = JSON.stringify({
    version: SAVE_VERSION,
    lastSavedAt: 1_000,
    state: {
      ...initial,
      automation: {
        autoPressParts: false,
        autoPackSupplies: false,
        supplyTarget: 3,
        autoRepeatRouteId: null
        // routinesOnboardingDismissed deliberately omitted
      }
    }
  });
  const loaded = deserializeGame(raw, 1_000);
  expect(loaded.automation.routinesOnboardingDismissed).toBe(false);
});

it("Watershed reset wipes Memory Primers and active routine toggles, preserves dismissal flag and supply target", () => {
  // Build a Watershed-ready state. The exact route through PRESTIGE_REQUIREMENTS may
  // need to use existing helpers (e.g., a Watershed-readiness builder) — Codex must
  // resolve this from the current simulator surface. The end-state requirement is
  // getWatershedReadiness(ready).isReady === true.

  const ready = buildWatershedReadyStateForTest(); // helper Codex implements locally
  const automated = withAutomation(
    withMemoryPrimer(
      withMemoryPrimer(
        withMemoryPrimer(ready, "remembered_rows"),
        "salvage_habits"
      ),
      "lantern_recall"
    ),
    {
      autoPressParts: true,
      autoPackSupplies: true,
      autoRepeatRouteId: "market_alley_ruins",
      supplyTarget: 7,
      routinesOnboardingDismissed: true
    }
  );

  expect(getWatershedReadiness(automated).isReady).toBe(true);
  const reset = completeWatershed(automated);

  // Primers wiped (existing behavior).
  expect(reset.prestige.memoryPrimer.purchasedUpgradeIds).toEqual([]);

  // Active toggles wiped (Slice 0.10 addition).
  expect(reset.automation.autoPressParts).toBe(false);
  expect(reset.automation.autoPackSupplies).toBe(false);
  expect(reset.automation.autoRepeatRouteId).toBeNull();

  // Cosmetic + onboarding flag preserved.
  expect(reset.automation.supplyTarget).toBe(7);
  expect(reset.automation.routinesOnboardingDismissed).toBe(true);

  // Watershed-side persistence (existing behavior).
  expect(reset.prestige.watershed.generation).toBe(automated.prestige.watershed.generation + 1);
  expect(reset.prestige.watershed.marks).toBeGreaterThanOrEqual(
    automated.prestige.watershed.marks
  );

  // All routines re-lock because primers wiped.
  for (const row of getRoutineRowDescriptors(reset)) {
    expect(row.status).toBe("locked");
  }
});

it("Major Expedition (non-Watershed) preserves earned routines and active toggles", () => {
  // Build a Major-Expedition-ready, non-Watershed-ready state through existing helpers.
  const ready = buildMajorExpeditionReadyStateForTest();
  const automated = withAutomation(
    withMemoryPrimer(ready, "remembered_rows"),
    { autoPressParts: true }
  );
  const reset = completeMajorExpedition(automated);

  expect(reset.prestige.memoryPrimer.purchasedUpgradeIds).toContain("remembered_rows");
  expect(reset.automation.autoPressParts).toBe(true);
});
```

The `buildWatershedReadyStateForTest` and `buildMajorExpeditionReadyStateForTest` helpers should reuse whatever helper the existing balance simulation tests already use to construct a Watershed-ready state. Do not invent a new readiness shortcut.

### 7.5 `src/ui/RememberedRoutinesPanel.test.tsx`

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { createInitialGameState } from "../sim/state";
import type { AutomationState, GameState, RouteMemoryUpgradeId } from "../sim/types";

import { RememberedRoutinesPanel } from "./RememberedRoutinesPanel";

function withMemoryPrimer(state: GameState, upgradeId: RouteMemoryUpgradeId): GameState {
  return {
    ...state,
    prestige: {
      ...state.prestige,
      memoryPrimer: {
        purchasedUpgradeIds: Array.from(
          new Set([...state.prestige.memoryPrimer.purchasedUpgradeIds, upgradeId])
        )
      }
    }
  };
}

function withAutomation(state: GameState, automation: Partial<AutomationState>): GameState {
  return { ...state, automation: { ...state.automation, ...automation } };
}

describe("RememberedRoutinesPanel", () => {
  it("renders three disabled rows with locked copy when no primers are purchased", () => {
    const onSetAutomation = vi.fn();
    render(
      <RememberedRoutinesPanel
        game={createInitialGameState(0)}
        onSetAutomation={onSetAutomation}
      />
    );

    const rows = screen.getAllByTestId("routine-row");
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(row.getAttribute("aria-disabled")).toBe("true");
    }
    expect(
      screen.getByText(
        "Learning Remembered Rows would teach the Solder Nook to press parts on its own."
      )
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Salvage Habits would let the Solder Nook keep supplies packed without prompting."
      )
    ).toBeTruthy();
    expect(
      screen.getByText("Lantern Recall would let a courier rerun the last route from memory.")
    ).toBeTruthy();
  });

  it("does not call onSetAutomation when a locked toggle is clicked", async () => {
    const user = userEvent.setup();
    const onSetAutomation = vi.fn();
    render(
      <RememberedRoutinesPanel
        game={createInitialGameState(0)}
        onSetAutomation={onSetAutomation}
      />
    );
    await user.click(screen.getByLabelText(/auto-press parts/i));
    expect(onSetAutomation).not.toHaveBeenCalled();
  });

  it("calls onSetAutomation with autoPressParts:true when the earned toggle is clicked", async () => {
    const user = userEvent.setup();
    const onSetAutomation = vi.fn();
    const game = withAutomation(
      withMemoryPrimer(createInitialGameState(0), "remembered_rows"),
      { routinesOnboardingDismissed: true }
    );
    render(<RememberedRoutinesPanel game={game} onSetAutomation={onSetAutomation} />);
    await user.click(screen.getByLabelText(/auto-press parts/i));
    expect(onSetAutomation).toHaveBeenCalledWith(
      expect.objectContaining({ autoPressParts: true })
    );
  });

  it("shows the onboarding hint when a routine is earned and the hint is not dismissed", () => {
    const game = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
    render(<RememberedRoutinesPanel game={game} onSetAutomation={vi.fn()} />);
    expect(screen.getByText(/The village can remember this rhythm now\./i)).toBeTruthy();
  });

  it("dismisses the onboarding hint when the dismiss button is clicked", async () => {
    const user = userEvent.setup();
    const onSetAutomation = vi.fn();
    const game = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
    render(<RememberedRoutinesPanel game={game} onSetAutomation={onSetAutomation} />);
    await user.click(
      screen.getByRole("button", { name: /dismiss remembered routines hint/i })
    );
    expect(onSetAutomation).toHaveBeenCalledWith({ routinesOnboardingDismissed: true });
  });

  it("keeps the onboarding hint hidden after dismissal", () => {
    const game = withAutomation(
      withMemoryPrimer(createInitialGameState(0), "remembered_rows"),
      { routinesOnboardingDismissed: true }
    );
    render(<RememberedRoutinesPanel game={game} onSetAutomation={vi.fn()} />);
    expect(screen.queryByText(/The village can remember this rhythm now\./i)).toBeNull();
  });

  it("auto-dismisses the hint when a routine is toggled on while the hint is visible", async () => {
    const user = userEvent.setup();
    const onSetAutomation = vi.fn();
    const game = withMemoryPrimer(createInitialGameState(0), "remembered_rows");
    render(<RememberedRoutinesPanel game={game} onSetAutomation={onSetAutomation} />);
    await user.click(screen.getByLabelText(/auto-press parts/i));

    const calls = onSetAutomation.mock.calls.flat();
    const merged = Object.assign({}, ...calls);
    expect(merged).toMatchObject({
      autoPressParts: true,
      routinesOnboardingDismissed: true
    });
  });
});
```

If the existing controls use `<input type="checkbox">` (verify in `WorkshopPanel`), `getByLabelText` works. If they switch to `role="switch"` later, update only the role query, not the assertion structure.

### 7.6 `src/sim/balanceSimulation.test.ts` extensions

Locked-routine soft check during the existing 24h representative run:

```ts
it("never leaves locked routines active during the representative simulation", () => {
  const result = runBalanceSimulation({
    targets: [],
    prestigeSearchLimitMs: 2 * 60 * 60 * 1000
  });
  // Soft check assertion populated by the harness — see Section 6.2.
  expect(result.lockedRoutineViolations ?? []).toEqual([]);
});
```

If exposing `lockedRoutineViolations` on the result would require a new public field, instead enforce the soft check inside the simulator loop and throw a descriptive error. Test assertion in that case:

```ts
expect(() => runBalanceSimulation({ targets: [], prestigeSearchLimitMs: 2 * 60 * 60 * 1000 })).not.toThrow();
```

Onboarding-flag determinism:

```ts
it("simulator outcomes are independent of the routinesOnboardingDismissed flag", () => {
  const dismissedResult = runBalanceSimulation({
    targets: [],
    prestigeSearchLimitMs: 2 * 60 * 60 * 1000,
    initialAutomationOverride: { routinesOnboardingDismissed: true }
  });
  const visibleResult = runBalanceSimulation({
    targets: [],
    prestigeSearchLimitMs: 2 * 60 * 60 * 1000,
    initialAutomationOverride: { routinesOnboardingDismissed: false }
  });
  expect(dismissedResult.milestones).toEqual(visibleResult.milestones);
  expect(dismissedResult.finalState.resources).toEqual(visibleResult.finalState.resources);
});
```

If `runBalanceSimulation` does not currently accept an automation override, add a minimal optional `initialAutomationOverride?: Partial<AutomationState>` parameter that merges into `createInitialGameState(...).automation` before the run. Do not add other override parameters.

Preserve the existing first Major Expedition window assertions in `src/sim/balanceSimulation.test.ts:69-74` exactly as they are.

## 8. Explicit non-goals

1. New routine types.
2. New automation behavior beyond `applyAutomation`'s existing semantics.
3. Decoupling `autoRepeatRouteIfReady` from the requirement that another routine is also active. (Document the quirk; do not fix it here.)
4. New `ResourceId`. New prestige layer. New mechanic.
5. New top-level panel. New modal. New tutorial step.
6. Cap-driven throttle. Soft slowdown. Storage expansion mechanic.
7. Visual reactivity changes. Routine state in `getVillageVisualState` is deferred to Slice 0.11.
8. Audio. Walking-layer expansion. Any Slice 0.8 work.
9. Slice 0.11 work — no new routes/projects/primers/archive records/conditions/upgrade tiers.
10. Economy retune.
11. Dependency installs.
12. Save wipe. Player-facing panic on missing onboarding flag.
13. Renaming `automation` in code identifiers, types, function names, or test labels.
14. Animation that competes with village reactivity.
15. Mobile-specific work.
16. Files over 300 lines.
17. Imports of `BigNumber`, `break_eternity`, `decimal.js`, `math.js`, `Long`, `BigInt`.
18. Hidden time skips. Free resources. Direct resource mutation from React.
19. Route unlock changes. Signal Archive economy changes.
20. New badge component beyond `.routine-row` styling.

## 9. Fallback conditions

1. If `getRoutineRowDescriptors` would push `src/sim/automation.ts` past 300 lines, split into `src/sim/automationView.ts`. Re-export descriptor types/constants/helpers. Do not move `applyAutomation` or `setAutomationConfig`.
2. If migrating `WorkshopPanel` risks breaking existing automation tests: extract `RememberedRoutinesPanel` first, wire it inside the existing `<section className="automation-panel">` element with the same `aria-label`, then migrate `ExpeditionPanel`.
3. If the `ExpeditionPanel` shared-row migration is risky: keep the current control structure but apply shared copy strings, `.routine-row` classes, status-badge treatment, and disabled-locked semantics. Add a one-line comment.
4. If a Memory Primer `name` in `src/content/prestige.ts` differs from the copy table at execution time: ship the code name and add one note to `docs/REMEMBERED_ROUTINES_0.10.md`. Do not rename primers.
5. If `"paused"` is not derivable from existing sim state without a new field: omit it (already prescribed). Keep the union for future polish.
6. If `normalizeAutomation` cannot default `routinesOnboardingDismissed` silently: bump `SAVE_VERSION` and add one migration step. Do not alter other save fields.
7. If the simulator locked-routine soft check trips: fix the real bug. Do not loosen the check.
8. If onboarding-hint copy creates layout overflow on the smallest existing breakpoint: shorten the hint. Do not move the panel.
9. If a touched file is already over 300 lines from a prior slice: leave it alone beyond the migration this slice requires; flag in the doc.
10. If `formatResourceAmount` is unsafe to import from sim: extract a pure helper, re-export from `src/ui/format.ts`, do not duplicate Slice 0.9 formatter logic.
11. If React Testing Library lacks `jest-dom` matchers: use raw DOM assertions (`getAttribute("aria-disabled")`). Do not install new packages.
12. If existing automation toggles use a non-`switch` accessible role: use `getByLabelText` rather than `getByRole("switch", ...)`.
13. If `runBalanceSimulation` cannot accept an automation override without churn: add the minimum optional parameter described in Section 7.6. Do not refactor the simulator entrypoint.
14. If `buildWatershedReadyStateForTest` cannot reuse an existing readiness helper, build state by setting `prestige.currentRunRouteCompletions.old_arcology_door = PRESTIGE_REQUIREMENTS.oldArcologyDoorCompletions` plus the required `routeData` from `PRESTIGE_REQUIREMENTS`, then advancing through enough Major Expeditions to satisfy `WATERSHED_CONFIG.requiredMajorExpeditions`. Do not invent a new readiness shortcut on the production code.
15. If `getAutomationStatus` extension churns existing tests: rename only test labels, not identifiers. Existing usage of the two unlocked flags must continue to pass.

## 10. Mandatory quick win punch list

QW-01 — Extract `RememberedRoutinesPanel` from the inline `WorkshopPanel` automation JSX. No behavior change, no copy change in this pass — just the component boundary and the controller wiring.

QW-02 — Replace player-facing automation copy with the Remembered Routines copy and earned-because strings from Section 4.7. Code identifiers stay `automation`.

QW-03 — Create `docs/REMEMBERED_ROUTINES_0.10.md` per Section 5. Stay under 250 lines.

QW-04 — Wire `automation.routinesOnboardingDismissed` end-to-end: type field, initial state, save normalization, hint visibility predicate, dismiss handler, legacy-default test.

QW-05 — Add the simulator locked-routine soft check (Section 6.2) and the same-seed onboarding-flag determinism test (Section 6.3). No new metrics; no new compact report line.

## FOR CODEX EXECUTION

1. Read these files before editing: `docs/PHASE_1_PLAN.md`, `docs/SLICE_0_9_PROMPT.md`, `docs/MARKET_SCAN_2026_05.md`, `src/sim/automation.ts`, `src/sim/automation.test.ts`, `src/sim/types.ts`, `src/sim/state.ts`, `src/sim/balance.ts`, `src/sim/majorExpedition.ts`, `src/sim/signalArchive.ts`, `src/sim/save.ts`, `src/sim/saveVersion.ts`, `src/App.tsx`, `src/App.css`, `src/ui/PrestigePanel.tsx`, `src/ui/format.ts`, `src/content/prestige.ts`.

2. Extend `AutomationStatus` with `autoRepeatRouteUnlocked: boolean` and `autoRepeatUnlock: RouteMemoryUpgradeDefinition`. Update `getAutomationStatus` to populate them from `hasMemoryPrimerUpgrade(state, "lantern_recall")`.

3. Add the `lantern_recall` gate to `setAutomationConfig` for `autoRepeatRouteId` per Section 3.3.

4. Add `RoutineId`, `ROUTINE_IDS`, `RoutineRowStatus`, `RoutineControlKind`, `RoutineRowDescriptor`, and `getRoutineRowDescriptors(state: GameState): RoutineRowDescriptor[]` per Sections 3.4–3.9.

5. Add `automation.routinesOnboardingDismissed: boolean` to `AutomationState` (`src/sim/types.ts:215-220`), default to `false` in `createInitialAutomationState` (`src/sim/state.ts:79-86`), and extend `normalizeAutomation` (`src/sim/save.ts:296-311`).

6. Extend `completeWatershed` (`src/sim/majorExpedition.ts:176-218`) to reset active routine toggles per Section 3.13. Do not touch `clearRunScopedStateForMajorExpedition`.

7. Verify `setAutomationConfig` lock contract for all three routines plus the dismissal-only patch path.

8. Create `src/ui/RememberedRoutinesPanel.tsx` exporting `RememberedRoutinesPanel` and `RoutineRow`. Render the row list from `getRoutineRowDescriptors`. Render badges, copy, preview, controls, locked semantics, and the contextual onboarding hint.

9. Migrate `src/App.tsx` `WorkshopPanel` automation block to invoke `RememberedRoutinesPanel`. Keep `showAutomation = game.prestige.runs > 0`.

10. Migrate `src/App.tsx` `ExpeditionPanel` auto-repeat-route control to share `RoutineRow` (preferred) or shared copy/classes (fallback).

11. Update `src/App.css` minimally per Section 4.8.

12. Create `docs/REMEMBERED_ROUTINES_0.10.md` per Section 5.

13. Extend `src/sim/automation.test.ts` per Sections 7.2–7.3.

14. Extend `src/sim/saveLoad.test.ts` per Section 7.4. Use `completeWatershed` (not `completeMajorExpedition`) for the Watershed reset assertions.

15. Add `src/ui/RememberedRoutinesPanel.test.tsx` per Section 7.5.

16. Extend `src/sim/balanceSimulation.test.ts` per Section 7.6 plus the locked-routine soft check from Section 6.2 and the same-seed determinism test from Section 6.3.

17. Audit copy: player-facing surfaces use Remembered Routines / earned-because framing; internal identifiers stay `automation`; no forbidden infinite-escalation framing reappears.

18. Audit file sizes: no new file over 300 lines; split to `automationView.ts` if needed; do not split unrelated files; `src/App.tsx` should shrink, not grow.

19. Audit dependencies: no new package; Slice 0.9 dependency audit still passes.

20. Run the full test suite and balance simulator. Do not add new routines, new mechanics, content, panels, resources, audio, or balance tuning.
