> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.10 — GPT 5.5 Pro Extended brief

> Upstream brief for GPT 5.5 Pro Extended. GPT has no filesystem access — it cannot read local files, cannot save output. Workflow: paste this brief + the listed codebase files into one chat message → GPT outputs the Codex-bound spec as a single markdown code block → I copy-paste the result into `docs/SLICE_0_10_PROMPT.md` myself.

## How to use this brief (workflow note for me, not GPT)

1. Open one of the listed files (e.g. `docs/SLICE_0_9_PROMPT.md`) and paste it into the same chat message after this brief, prefixed with `--- FILE: <path> ---`.
2. Repeat for every file in the "Files to paste alongside this brief" section below.
3. Send. GPT outputs the spec inline.
4. Copy the spec output into `docs/SLICE_0_10_PROMPT.md` locally.
5. Run a Claude cleanup pass before handing to Codex (mirrors the 0.9 cleanup that tightened cap headroom rules and fixed the audit-test self-match).

Everything below this line is for GPT.

---

## Your job

Produce the Codex-bound spec for **Slice 0.10 — Earned automation UI: Remembered Routines surface**. Output format must mirror `docs/SLICE_0_9_PROMPT.md` exactly: ten numbered sections plus a "Mandatory quick win punch list" plus a "FOR CODEX EXECUTION" closer. Long-form, prescriptive, exact type and function contracts, exact test expectations, explicit non-goals, fallback conditions.

Output the full spec as a **single markdown code block** in your reply. No preamble, no summary, no chatty wrapper before or after the code block. The code block content begins with the spec's header line ("# Slice 0.10 — ...") and ends with the FOR CODEX EXECUTION section's last line. I will copy-paste your output into `docs/SLICE_0_10_PROMPT.md` myself — you have no filesystem access and should not pretend to save anything.

Do not produce a high-level plan, a discussion document, or a checklist. Produce a Codex-bound contract.

## Slice ordering note (read first)

Locked Phase 1 ordering in `docs/PHASE_1_PLAN.md` is 0.7 → 0.8 (audio) → 0.9 (finite-cap) → 0.10 → 0.11. We have shipped 0.7 and 0.9. We are deferring 0.8 (audio) until the audio asset pipeline (Suno/Lyria + ElevenLabs) catches up — Codex would otherwise wire placeholder silence. **0.10 is the next slice**, executed before 0.8. Audio assets generate in parallel on the Claude side.

You are drafting the spec for **0.10, not 0.8**. Acknowledge this reordering in a one-line note at the top of your output, but do not relitigate it.

## Slice 0.10 — Scope summary

The sim already implements automation: `src/sim/automation.ts` exports `getAutomationStatus`, `setAutomationConfig`, `applyAutomation`, `getAutomationSummary`, `getAutomationMaxSupplyTarget`, `normalizeAutomationSupplyTarget`. The UI surface exists but is buried inside `WorkshopPanel` in `src/App.tsx` and an auto-repeat-route control exists in `ExpeditionPanel`. The current surface is functional but underexplained, scattered, and locked behind `game.prestige.runs > 0` only — not behind the actual Memory Primer that gates each routine.

This slice **does not add new automation behaviors**. It makes the existing earned automation legible, diegetic, and safe to ship to Steam EA. The reconnaissance report (`docs/MARKET_SCAN_2026_05.md` + the cozy-idle Recon #2 deep research, summarized below) makes the design intent explicit:

- The cozy-idle lane rewards "active verbs over passive hum." Automation is a comfort unlock, not a replacement for play.
- Failure mode in the lane is under-explained UI and shallow first-content arcs (Incremental Town RPG, Roofgrown Life). Automation cannot ship as an opaque toggle.
- Winners frame progression as a place becoming richer over time. Automation framing should be diegetic: villagers learn rhythms, the Solder Nook remembers routines.
- Direct-to-1.0 viability rests on polish and clarity. Automation must read as earned mastery, not a parallel game.

Implementation pillars:

1. **Consolidated Remembered Routines surface.** A single, scoped automation panel inside an existing parent panel (Workshop or a sibling section near upgrades). Not a new top-level panel. Not a new modal. The auto-repeat-route control in ExpeditionPanel can stay where it is contextually but should pull copy and visual treatment from the same shared component so the two surfaces feel like one feature.
2. **Per-routine unlock visibility.** Each routine — auto-press parts, auto-pack supplies, auto-repeat route — shows: locked / earned / paused / active state, the diegetic reason it became available (Memory Primer name, route memory threshold, Signal Archive record where relevant), and a one-line preview of what the routine will do this tick.
3. **Earned-because copy.** Each routine line states the unlock fact: "Earned by remembering Rows Under Glass" rather than "Memory Primer unlocked." Tone matches existing Miri / village voice.
4. **Onboarding step on first unlock.** When the player first earns *any* routine, surface a one-time hint near the routines panel. No new tutorial step in the existing tutorial sequence; this is a contextual hint that auto-dismisses on first interaction or after a short readable delay. Persist its dismissal in save state.
5. **Sim contract tests.** Routines do not fire when locked. Routines do not mutate unavailable actions. Routines survive save/load. Watershed reset preserves earned routines (Memory Primers persist) but resets active toggles to off so a fresh run starts manual. Seed-based determinism preserved.
6. **No new sim behavior.** No new routine types. No new automation economy. No free resources, no hidden time skips. The slice exposes existing infra; it does not extend it.

This slice does not change the simulator economy, does not add a new ResourceId, does not add a new prestige layer, does not change visual reactivity (beyond optionally showing routine state in `getVillageVisualState`), does not touch Slice 0.11 scope.

## Recon #2 distilled (pin this above the sections)

The deep research report from 2026-05-04 confirmed the cozy-idle full-screen lane is alive on Steam through 2024–2026, with one breakout (Shelldiver, peak CCU 2,286) and a healthy mid-tier band (Tiny Biomes, Chonkers, Tiny Terraces, Time Is Honey, Ribbit Ranch). Three findings shape Slice 0.10 directly:

- **Active over passive.** Winners layer manual gathering, expansion, or short-run loops on top of ambient hum. Automation in Rainline must therefore feel like the village taking over a rhythm the player already proved, not a "play itself" mode.
- **Onboarding punishes opacity.** Incremental Town RPG and Roofgrown Life flattened on launch because UI was unexplained. The Remembered Routines surface needs strong tooltips, clear earned-because copy, and a no-mystery "what will this do next tick" preview.
- **Diegetic framing wins.** Time Is Honey sells hives and bees; Ribbit Ranch sells frog types. Rainline's equivalent is the village remembering. "Routines" beats "automation"; "the Solder Nook learned to keep three supplies packed" beats "supply target: 3."

Do not relitigate the lane analysis in the spec. Use these three findings to justify copy direction and UX guardrails inside the relevant sections.

## Files to paste alongside this brief

These files exist on my machine. You cannot read them directly — they are pasted into the same chat message after this brief, each delimited by `--- FILE: <path> ---`. Reference them by exact path in your output. If a file you expected isn't pasted, prescribe the integration point in prose and let Codex resolve at execution time — do not guess at code that wasn't pasted.

Files attached:

- `docs/PHASE_1_PLAN.md` — slice 0.10 paragraph is the source of truth for scope
- `docs/SLICE_0_9_PROMPT.md` — output template; mirror its shape and rigor
- `docs/MARKET_SCAN_2026_05.md` — Recon #1 cozy-idle market scan
- `src/sim/automation.ts` — full existing automation contract
- `src/sim/automation.test.ts` — existing automation test surface (extend, do not duplicate)
- `src/sim/types.ts` — ResourceId, AutomationState, RouteMemoryUpgradeDefinition, RunObjective
- `src/sim/state.ts` — GameState shape, cloneState, roundState
- `src/sim/balance.ts` — MEMORY_PRIMER_UPGRADES, ROUTE_ORDER
- `src/sim/majorExpedition.ts` — `hasMemoryPrimerUpgrade` source
- `src/sim/signalArchive.ts` — `hasSignalArchiveRecord`, gate_timing_notes for max supply target
- `src/sim/save.ts` and `src/sim/saveVersion.ts` — save serialization for automation state and onboarding flag
- `src/App.tsx` — the WorkshopPanel automation block (lines roughly 906–973) and the ExpeditionPanel auto-repeat-route block
- `src/App.css` — existing `.automation-panel`, `.automation-toggle`, `.automation-target`, `.automation-locks` styles
- `src/ui/PrestigePanel.tsx` — existing earned-because copy reference (Memory Primer purchase flow)
- `src/ui/format.ts` — `formatResourceAmount`, `formatNumber` for any resource counts in routine preview lines
- `src/sim/objectives.ts` (if present) — RunObjective shape for the routines preview

## Output contract

The spec you produce must contain, at minimum, these sections in this order:

### 1. Objective
One paragraph thesis. Restate that 0.10 is a UI-legibility slice for existing earned automation, not a new mechanic slice. State that the slice frames automation as "Remembered Routines" — diegetic, comfort-tier, earned. State that no new routine type, no new ResourceId, no new prestige layer is added. State that the simulator economy is unchanged. Anchor briefly on the cozy-idle Recon #2 finding: active verbs + clear onboarding > opaque toggles.

### 2. Slice success criteria
Numbered list of acceptance criteria. Include:

- A `RememberedRoutinesPanel` (or equivalent named component) renders inside an existing parent panel with all current routines unified.
- Each routine row shows: state badge (locked/earned/paused/active), earned-because copy, next-tick preview, toggle (or input) where applicable, disabled state when locked.
- The auto-repeat-route control in ExpeditionPanel reuses the same shared row component (or at minimum the same copy + visual treatment), so a player sees one feature in two places, not two features.
- First-unlock onboarding hint appears once per save, dismissible by interaction, persisted across reload.
- `setAutomationConfig` rejects toggle attempts on locked routines (already enforced in sim — verify and add a UI test that the disabled toggle never calls the controller with a true value).
- Watershed reset zeroes active toggles but preserves the earned routines (Memory Primers persist through Watershed; that is existing behavior — verify with a regression test).
- Save/load round-trips automation state + onboarding-dismissal flag.
- Existing test suite still passes. First Major Expedition timing window (75–105 min) and first Watershed timing window unchanged.
- No file added in this slice exceeds 300 lines; touched files approaching 300 are split immediately.
- No new package dependency.

### 3. Sim layer changes
Exact contracts. Mandatory contents:

- **No new automation behaviors.** Reuse existing `getAutomationStatus`, `setAutomationConfig`, `applyAutomation`, `getAutomationSummary`, `getAutomationMaxSupplyTarget`, `normalizeAutomationSupplyTarget`. If GPT identifies a missing helper that pure UI work would have to construct ad hoc — for example a `getRoutineRowDescriptors(state: GameState): RoutineRowDescriptor[]` helper that returns one row per routine with `{ id, label, earnedReason, status, nextTickPreview, controlKind }` — prescribe it as a sim-layer addition in `src/sim/automation.ts` (or a new `src/sim/automationView.ts` if `automation.ts` would exceed 300 lines). The descriptor must be derived state, not stored state.
- **Onboarding-dismissal flag.** Add `automation.routinesOnboardingDismissed: boolean` to `AutomationState` and to save normalization. Old saves default to `false` so the hint can show once. The flag flips to `true` the first time the player toggles any routine on or explicitly dismisses the hint.
- **Save version bump only if required.** `SAVE_VERSION` in `src/sim/saveVersion.ts` should increment only if the existing migration framework cannot default the new flag silently. State the rule and let Codex resolve at execution time.
- **No new clamp logic.** Slice 0.9 already clamps resources at `roundState`; routines do not bypass that. Cite the existing routing-through-`roundState` invariant rather than re-stating clamp behavior.
- **`RoutineId` type.** A small string-literal union (e.g. `"auto_press_parts" | "auto_pack_supplies" | "auto_repeat_route"`) so descriptors and tests reference routines by stable identifier. Place in `src/sim/types.ts` or `src/sim/automation.ts` — prescribe one.
- **`RoutineRowDescriptor` type.** Exact shape:

  ```ts
  export interface RoutineRowDescriptor {
    readonly id: RoutineId;
    readonly label: string;
    readonly earnedReason: string;
    readonly status: "locked" | "earned" | "paused" | "active";
    readonly nextTickPreview: string;
    readonly controlKind: "toggle" | "supplyTarget" | "routeSelect";
    readonly value?: number | boolean | string | null;
  }
  ```

- **Pure-derivation rule.** `getRoutineRowDescriptors` must take only `GameState` (and optionally the active `RunObjective` if the preview line needs it). It must not read `Date.now`, `Math.random`, or any module-level mutable state.

### 4. UI / copy changes
Specific call-site migrations. List every existing component that renders an automation control and prescribe the migration:

- `src/App.tsx` WorkshopPanel automation block (currently lines ~906–973): replace inline JSX with a single `<RememberedRoutinesPanel game={game} onSetAutomation={onSetAutomation} />` invocation. The new component renders the row list driven by `getRoutineRowDescriptors`.
- `src/App.tsx` ExpeditionPanel auto-repeat-route control: render via the same `RoutineRow` subcomponent, or at minimum apply the same earned-because copy string and the same status badge styles.
- `RememberedRoutinesPanel` ownership: prescribe `src/ui/RememberedRoutinesPanel.tsx` as the new component file. Keep under 300 lines. Imports ordered: external, internal modules, relative.
- Onboarding hint: a small inline `<RoutinesOnboardingHint />` that shows when `automation.routinesOnboardingDismissed === false` AND at least one routine has status `earned` or higher. Auto-dismiss on first toggle. Manual dismiss button. Copy direction: "The village can remember this rhythm now. Toggle Auto-press parts to let the Solder Nook keep up while you plan the next route."
- Earned-because copy table — prescribe exact strings:

  | Routine | Locked copy | Earned copy |
  | --- | --- | --- |
  | auto_press_parts | "Remembering Rows Under Glass would teach the Solder Nook to press parts on its own." | "Earned by remembering Rows Under Glass." |
  | auto_pack_supplies | "Salvage Habits would let the Solder Nook keep supplies packed without prompting." | "Earned by remembering Salvage Habits." |
  | auto_repeat_route | "Lantern Recall would let a courier rerun the last route from memory." | "Earned by remembering Lantern Recall." |

  GPT must verify these primer-to-routine mappings against the pasted `automation.ts` and `balance.ts`. If a primer name differs in code, use the code name and call out the discrepancy in a single comment in the spec.

- Next-tick preview copy: each row shows what the routine will do this tick given current state. Examples — "Will press 4 parts (need 12 for next supply pack)." / "Holding 2 supplies of 3 target." / "Waiting on Market Alley dispatch readiness." Use `formatResourceAmount` for any resource counts.
- Status badge styles: extend existing `.automation-toggle` / `.automation-toggle.locked` patterns. Add `.routine-row`, `.routine-row.locked`, `.routine-row.active`, `.routine-row.paused`, `.routine-row__hint`. Keep CSS additions minimal.
- Copy audit (light pass): replace the word "automation" with "routines" in player-facing strings only. Keep `automation` in code identifiers, sim names, and test labels. Verify no forbidden infinite-escalation framing creeps in (Slice 0.9 enforced this; do not regress).
- No new top-level panel. No new modal. No new badge component. No animation that competes with the village reactivity layer.

### 5. Documentation deliverables
Codex creates `docs/REMEMBERED_ROUTINES_0.10.md` with:

- One paragraph on the design intent (earned mastery, comfort unlock, diegetic framing).
- A table of routines: id, label, unlock source (Memory Primer / Signal Archive record), unlock effect, control kind, earned-because copy.
- One paragraph on the onboarding-hint behavior and dismissal persistence.
- One paragraph on what the slice explicitly did not change (no new routines, no new economy, no new prestige layer).
- One paragraph on post-EA routine expansion as a future fork (not a Phase 1 dependency). Cite the cozy-idle Recon #2 finding that automation should remain a comfort layer over active verbs, not a replacement.
- Stay under 250 lines.

### 6. Balance sim hook
The existing simulator already toggles automation in some scenarios (Memory Primer recovery comparison). Slice 0.10 does not add new economic behavior, so the simulator does not need new metrics — but it must still confirm:

- Routines never fire when locked. Add an assertion inside the existing simulator harness: at every observed frame, for any routine where `getAutomationStatus(state)[unlockedFlag] === false`, the corresponding `state.automation[activeFlag]` must be `false`. Wire as a soft check that fails the test if violated.
- Onboarding-dismissal flag does not affect simulator outcomes. The simulator already runs deterministic seeded paths; the flag must be sim-irrelevant. Add a regression test that runs the simulator twice — once with `routinesOnboardingDismissed=false` and once with `true` — and asserts identical milestone timestamps.
- No new `BalanceSimulationResult` field. No new compact report line. The simulator's role here is regression containment, not new reporting.

### 7. Tests
Canonical. Add or extend `src/sim/automation.test.ts`, add `src/ui/RememberedRoutinesPanel.test.tsx`, extend `src/sim/saveLoad.test.ts`, extend `src/sim/balanceSimulation.test.ts`. Include exact `expect(...)` lines mirroring the 0.9 prompt's level of rigor. Required tests:

- `getRoutineRowDescriptors` returns one entry per `RoutineId` regardless of unlock state.
- Locked routine descriptor has `status: "locked"`, the locked copy string, and `value` set to the current sim value (not undefined) — UI must render the disabled state without throwing.
- Earned routine descriptor has `status: "earned"` when toggle is off, `status: "active"` when toggle is on, `status: "paused"` when toggle is off but the routine has previously been on this run (if the slice exposes that distinction; otherwise omit `paused` and document the omission).
- `setAutomationConfig` with `autoPressParts: true` on a state without `remembered_rows` Memory Primer leaves `automation.autoPressParts === false` (existing behavior — regression test).
- Save/load round-trips `automation.routinesOnboardingDismissed === true`.
- Save/load defaults `routinesOnboardingDismissed` to `false` for legacy saves missing the field.
- A Watershed reset preserves Memory Primer purchases (so routines stay earned) but flips active toggles to off and leaves `routinesOnboardingDismissed` unchanged.
- Component test (Vitest + React Testing Library or whatever the repo uses): rendering `RememberedRoutinesPanel` with a state that has all three routines locked produces three rows with `aria-disabled="true"` (or equivalent) and the locked copy strings.
- Component test: clicking the auto-press toggle when the routine is locked does not call `onSetAutomation`. When earned, exactly one call with `{ autoPressParts: true }`.
- Component test: onboarding hint appears when `routinesOnboardingDismissed === false` AND at least one routine is earned. Disappears after a toggle interaction. Stays hidden if `routinesOnboardingDismissed === true`.
- Simulator regression: same-seed runs with `routinesOnboardingDismissed=false` vs `true` produce identical milestone timestamps and identical final resource bag.
- Simulator regression: locked-routine soft check passes across the full 24h representative run.
- Existing first Major Expedition window (75–105 min) and first Watershed window unchanged.

### 8. Explicit non-goals
- New routine types. New automation behavior beyond what `applyAutomation` already does.
- New ResourceId. New prestige layer. New mechanic.
- New top-level panel. New modal. New tutorial step in the existing tutorial sequence.
- Cap-driven throttle. Soft slowdown. Storage expansion mechanic.
- Visual reactivity changes beyond optionally surfacing routine state in `getVillageVisualState` (and even that is preferred deferred to Slice 0.11).
- Audio implementation. Walking-layer expansion. Any Slice 0.8 work.
- Slice 0.11 work — no new routes, projects, primers, archive records, conditions, or upgrade tiers.
- Economy retune.
- BigNumber, break_eternity.js, decimal.js, math.js, Long, BigInt.
- Files over 300 lines.
- Dependency installs.
- Save wipe. Player-facing panic on missing onboarding flag.
- Renaming `automation` in code identifiers, types, function names, or test labels. The diegetic rename is player-facing copy only.
- Animation that competes with village reactivity.
- Mobile-specific work, though nothing in this slice should make mobile harder later.

### 9. Fallback conditions
- If `getRoutineRowDescriptors` would push `automation.ts` past 300 lines: split into `src/sim/automationView.ts`. Imports ordered.
- If the WorkshopPanel automation block migration risks breaking the existing automation test surface: extract `RememberedRoutinesPanel` first, wire it inside the existing `<section className="automation-panel">` element with the same `aria-label`, and migrate ExpeditionPanel after the panel test passes.
- If a Memory Primer name in `balance.ts` does not match the table in Section 4: use the code name and add a one-line note to `docs/REMEMBERED_ROUTINES_0.10.md`. Do not rename primers.
- If the "paused" state is not derivable from existing sim state without a new field: omit it. The three-state model (locked/earned/active) ships; the four-state model is a future polish item.
- If save migration cannot default `routinesOnboardingDismissed` silently in the existing migration framework: bump `SAVE_VERSION` and add a single-step migration that defaults the flag.
- If the simulator soft check trips because of a real bug in `applyAutomation` or `setAutomationConfig`: fix the bug. Do not loosen the check.
- If onboarding-hint copy creates layout overflow on the smallest existing breakpoint: shorten the hint, do not move the panel.
- If a touched file is already over 300 lines from a prior slice: leave it untouched beyond the migration this slice requires; flag the bloat in the doc but do not split as a side quest.
- If existing tests fail because of the legacy `automation.routinesOnboardingDismissed` default: investigate root cause; do not flip the default.

### 10. Mandatory quick win punch list
Five quick wins. Suggested:

- **QW-01** — Extract `RememberedRoutinesPanel` from the inline WorkshopPanel JSX. No behavior change, no copy change. Just the component boundary.
- **QW-02** — Replace player-facing "automation" / "routine" copy with the diegetic earned-because strings from Section 4. Code identifiers stay.
- **QW-03** — Document routines in `docs/REMEMBERED_ROUTINES_0.10.md` per Section 5.
- **QW-04** — Wire the onboarding-dismissal flag end-to-end: state field, save normalization, hint visibility predicate, dismissal handler.
- **QW-05** — Add the simulator locked-routine soft check and the same-seed-with-flag regression test.

### FOR CODEX EXECUTION
Closing primary-tasks list, mirroring the 0.9 closer. Numbered. Ends with "Run the full test suite and balance simulator. Do not add new routines, new mechanics, content, panels, resources, audio, or balance tuning."

## Hard constraints on the spec you produce

- Exact type signatures, not prose descriptions of types.
- Exact test bodies with `expect(...)` lines, not "test that the panel works."
- Reference real file paths from the pasted codebase. Where the pasted content does not surface a specific function name, prescribe the integration point in prose and let Codex resolve. Do not invent function names that aren't in the pasted files.
- Keep all new files under 300 lines.
- Prefer extending existing modules over creating new ones; create a new module only when a clean separation is justified (component file is justified; sim splits only if a file would exceed 300 lines).
- No emojis. No filler. No reassurance language. Match the voice of the 0.9 prompt: terse, prescriptive, contract-first.
- No file should declare or import BigNumber, break_eternity, decimal.js, math.js, Long, or BigInt. Slice 0.9's dependency audit must continue to pass.
- Use `const` over `let`. Explicit return types on exported functions. Imports ordered: external, then internal modules, then relative.
- Player-facing copy changes only. Internal `automation` / `setAutomationConfig` / `getAutomationStatus` names stay.

## Project context (for the parts you don't have)

- Solo developer. Target: Steam Early Access mid-2027. Cozy idle lane (Cell to Singularity / FAPI / Idle Iktah), not NGU. Recon #2 (`docs/MARKET_SCAN_2026_05.md` + the May 2026 deep research) confirmed the lane is alive but unforgiving on opaque UX.
- Slice 0.7 shipped (visual reactivity). Slice 0.9 shipped (finite caps + canonical resource formatter). Audio (0.8) deferred until assets land. Slice 0.10 is next.
- Current automation behaviors: `auto-press parts` (Memory Primer `remembered_rows`), `auto-pack supplies` (Memory Primer `salvage_habits`), `auto-repeat route` (Memory Primer `lantern_recall`). Max supply target lifts from 20 to 30 when Signal Archive record `gate_timing_notes` is unlocked.
- Resource list: `biomass, parts, supplies, scrap, routeData, blueprints, routeMemory`. Caps are in `src/sim/finiteCap.ts`. Use `formatResourceAmount` for any resource counts in routine preview lines.
- Existing test framework: Vitest. Component tests use the same framework — verify pattern in `src/ui/PrestigePanel.test.ts` and `src/ui/format.test.ts`.
- `roundState` clamps resources via `clampResourceBag`. Routines must not bypass this — they already route through `roundState` per Slice 0.9 audit.
- 155 tests currently pass on `codex/stabilization-0-3a-1`.

## Output instructions (final reminder)

- Single markdown code block. Nothing outside it.
- Begins with a header that follows the 0.9 spec's pattern ("Codex-bound prompt. GPT 5.5 Pro Extended drafted; Claude cleaned ...") and a one-line note acknowledging the slice reordering vs `docs/PHASE_1_PLAN.md`.
- Then the ten sections, then quick wins, then the FOR CODEX EXECUTION closer.
- Target length comparable to the 0.9 spec (roughly 800–1100 lines).
- Do not say "I have saved this to ..." — you have no filesystem.
- Do not summarize after the code block — just stop.
