> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.9 — GPT 5.5 Pro Extended brief

> Upstream brief for GPT 5.5 Pro Extended. GPT has no filesystem access — it cannot read local files, cannot save output. Workflow: paste this brief + the listed codebase files into one chat message → GPT outputs the Codex-bound spec as a single markdown code block → I copy-paste the result into `docs/SLICE_0_9_PROMPT.md` myself.

## How to use this brief (workflow note for me, not GPT)

1. Open one of the listed files (e.g. `docs/SLICE_0_7_PROMPT.md`) and paste it into the same chat message after this brief, prefixed with `--- FILE: <path> ---`.
2. Repeat for every file in the "Files to paste alongside this brief" section below.
3. Send. GPT outputs the spec inline.
4. Copy the spec output into `docs/SLICE_0_9_PROMPT.md` locally.
5. Run a Claude cleanup pass before handing to Codex (mirrors the 0.7 cleanup that stripped Section 5 generation-side columns).

Everything below this line is for GPT.

---

## Your job

Produce the Codex-bound spec for **Slice 0.9 — Finite-cap commitment and formatting polish**. Output format must mirror `docs/SLICE_0_7_PROMPT.md` exactly: ten numbered sections plus a "Mandatory quick win punch list" plus a "FOR CODEX EXECUTION" closer. Long-form, prescriptive, exact type and function contracts, exact test expectations, explicit non-goals, fallback conditions.

Output the full spec as a **single markdown code block** in your reply. No preamble, no summary, no chatty wrapper before or after the code block. The code block content begins with the spec's header line ("# Slice 0.9 — ...") and ends with the FOR CODEX EXECUTION section's last line. I will copy-paste your output into `docs/SLICE_0_9_PROMPT.md` myself — you have no filesystem access and should not pretend to save anything.

Do not produce a high-level plan, a discussion document, or a checklist. Produce a Codex-bound contract.

## Slice ordering note (read first)

The locked Phase 1 ordering in `docs/PHASE_1_PLAN.md` is 0.7 → 0.8 (audio) → 0.9 (finite-cap) → 0.10 → 0.11.

**Claude has recommended forking from this ordering and running 0.9 before 0.8.** Reason: audio asset generation (Suno/Lyria + ElevenLabs) is a Claude-side parallel-track task and the audio asset pipeline has not started yet. If Codex begins 0.8 today he wires placeholder silence and rewires when assets land. Slice 0.9 is pure sim/formatting/tests with zero asset dependency, so it is the cheapest next move. Audio assets will be generated in parallel and 0.8 becomes a wiring slice when assets are in hand.

You are drafting the spec for **0.9, not 0.8**. Acknowledge this reordering in a one-line note at the top of your output, but do not relitigate it.

## Slice 0.9 — Scope summary

The slice resolves the BigNumber fork by committing to a finite-cap Steam EA identity. See the pasted `docs/FORK_RESOLUTION_BIGNUMBER.md` for the resolved decision. The slice is a strategic clarity slice as much as a code slice.

Implementation pillars:

1. **Centralized resource formatting.** Unified `formatResourceAmount`, `formatRate`, audit of scattered number formatting. `formatDurationCompact` already shipped in 0.7 (`src/sim/timeFormat.ts`) — extend, do not duplicate.
2. **Safe resource caps.** Define explicit per-resource maximums. Cap is a clamp at the production layer, not a soft visual marker. Caps must hold across simulator runs of representative depth.
3. **Overflow tests and save-serialization tests.** Round-trip high-but-valid resource values through save/load. Assert no resource exceeds its cap during a representative simulator run.
4. **UI polish.** Numbers stay legible without scientific notation or meme suffixes. The cozy lane (Cell to Singularity / FAPI / Idle Iktah) sells comprehension over numerical escalation. Default to `k` and `m` suffixes only; `b` allowed only if simulator runs require it. No `e+15`-style scientific notation. No NGU-style `aa/bb/cc` letter suffixes.
5. **Documentation.** A short ceiling document: what maximums are expected before EA, what values are invalid, what happens if a future balance pass approaches a cap. Goes in `docs/FINITE_CAP_CEILING_0.9.md`.
6. **Copy edits.** Frame progression as village capacity, expedition readiness, and memory preservation rather than infinite currency inflation. Light pass — do not rewrite tutorial or panel copy beyond what's needed for cap legibility.

This slice does not add BigNumber, does not add a prestige layer, does not retune economy, does not change visual reactivity. It does not touch slices 0.10 or 0.11 in any way.

## Files to paste alongside this brief

These files exist on my machine. You cannot read them directly — they are pasted into the same chat message after this brief, each delimited by `--- FILE: <path> ---`. Reference them by exact path in your output. If a file you expected isn't pasted, prescribe the integration point in prose ("the existing post-tick reconciliation step in `src/sim/production.ts`") and let Codex resolve at execution time — do not guess at code that wasn't pasted.

Files attached:

- `docs/PHASE_1_PLAN.md` — slice 0.9 paragraphs are the source of truth for scope
- `docs/FORK_RESOLUTION_BIGNUMBER.md` — the strategic commitment
- `docs/SLICE_0_7_PROMPT.md` — output template; mirror its shape and rigor
- `src/ui/format.ts` — current formatter surface (formatNumber, formatCostList, formatTimer, formatClock, etc.)
- `src/sim/timeFormat.ts` — formatDurationCompact (already exists; do not duplicate)
- `src/sim/types.ts` — ResourceId, Cost, ResourceBag
- `src/sim/balance.ts` — current balance constants
- `src/sim/balanceSimulation.ts` — simulator entry point
- `src/sim/state.ts` — GameState shape
- `src/sim/save.ts` and `src/sim/saveVersion.ts` — save serialization
- `src/sim/production.ts` — production tick (clamp insertion site lives here)

## Output contract

The spec you produce must contain, at minimum, these sections in this order:

### 1. Objective
One paragraph thesis. Restate the commitment to finite-cap. State that BigNumber is rejected for Phase 1. State that the slice is pure sim/formatting/tests with no visual or audio dependency.

### 2. Slice success criteria
Numbered list of acceptance criteria. Include: centralized formatter coverage, cap definitions exist, cap clamping at production layer, overflow tests pass, save-serialization round-trip tests pass, simulator emits a finite-cap headroom report, no resource exceeds its cap during a 24h+ representative run, existing test suite still passes, copy audit done. Hard guardrails: first Major Expedition timing unchanged, first Watershed timing unchanged, no economy retune.

### 3. Sim layer changes
Exact contracts. Mandatory contents:

- A new module `src/sim/finiteCap.ts` (or equivalent) exporting:
  - `RESOURCE_HARD_CAPS: Readonly<Record<ResourceId, number>>` — per-resource ceiling
  - `clampResourceAmount(resource: ResourceId, value: number): number`
  - `clampResourceBag(bag: ResourceBag): ResourceBag`
  - `isResourceAtCap(resource: ResourceId, value: number, threshold?: number): boolean` — for UI hint usage
- Integration point: production tick clamps via `clampResourceBag` at the existing post-tick reconciliation step. Identify the exact existing function in `src/sim/production.ts` from the pasted file content and prescribe the clamp insertion site by function name and line range. If the pasted production file does not make the integration site obvious, prescribe by behavior ("immediately after the per-tick resource accumulation reduce") and let Codex resolve.
- `src/ui/format.ts` extensions:
  - `formatResourceAmount(resource: ResourceId, amount: number): string` — canonical, includes `at cap` suffix when at-cap
  - `formatRate(amount: number, perSeconds: number): string`
  - All call sites of `formatNumber` for resource values must migrate to `formatResourceAmount`. Non-resource numeric formatting (counts, percentages) stays on `formatNumber`.
- Suffix policy: `k` from 1_000, `m` from 1_000_000, `b` from 1_000_000_000. No `t`. No scientific notation. No letter-pair suffixes.
- Cap policy: choose ceilings such that representative 24h+ runs land at 30–60% of cap and the headroom remaining at end of EA content scope is ≥ 4×.

### 4. UI / copy changes
Specific call-site migrations. List every existing component that renders a resource amount and prescribe its migration to `formatResourceAmount`. The 0.7 quick-win cleanup added `formatDurationCompact`; reuse, do not duplicate. Add an at-cap visual hint (small caption or color shift) on resource readouts only — no new panel, no new badge component beyond what 0.7 already added.

Copy edits: light pass over panels that mention "infinite", "endless", or numerically-escalating language. Replace with capacity / readiness / preservation framing. Do not rewrite the tutorial.

### 5. Documentation deliverables
Codex creates `docs/FINITE_CAP_CEILING_0.9.md` with:

- Per-resource cap table with chosen value, unit, expected EA peak, headroom multiplier
- One paragraph on why each cap was chosen
- One paragraph on the "approach-to-cap" behavior (UI hint, no overflow, soft slowdown is out of scope unless it is already in the sim)
- One paragraph on post-EA escape hatch: if player behavior shows demand for endless escalation, BigNumber becomes a fork to revisit, not a Phase 1 dependency

### 6. Balance sim hook
Extend the existing simulator to emit a finite-cap report. Exact shape:

```ts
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

Hard fail conditions: `anyResourceHitCap === true` during a run that does not also reach Watershed reset (i.e., player shouldn't be cap-locked during normal pre-prestige play). Print one compact summary line.

### 7. Tests
Canonical. Add or extend `src/sim/finiteCap.test.ts`, extend `src/sim/balanceSimulation.test.ts`, and add formatter tests under `src/ui/format.test.ts` if not present. Include the same kind of explicit test bodies the 0.7 prompt uses — give Codex actual `expect(...)` lines. Required tests:

- Cap clamp: production at value > cap returns exactly cap
- Cap clamp: production at value < cap is unchanged
- formatResourceAmount: < 1_000 renders bare integer
- formatResourceAmount: 1_500 renders "1.5k"
- formatResourceAmount: 1_500_000 renders "1.5m"
- formatResourceAmount: at cap renders with "at cap" suffix
- formatResourceAmount: NaN / Infinity render as "0"
- formatRate: amount=120, perSeconds=60 renders "2/s"
- Save round-trip: serialize a state with a high-but-valid resource value, deserialize, assert equality
- Save round-trip: a save written before caps existed deserializes without crash; values exceeding new caps clamp on load with no data loss panic
- Simulator: 24h representative run never trips `anyResourceHitCap`
- No call site of `formatNumber` for a resource amount remains; grep-style assertion or per-component test

### 8. Explicit non-goals
- BigNumber. break_eternity.js. decimal.js. Any arbitrary-precision scaffold.
- New prestige layer. New ResourceId. New mechanic.
- Economy retune. Cap-driven throttle. Soft slowdown near cap.
- Visual reactivity changes. Audio implementation. Walking-layer expansion.
- Tutorial rewrite. New top-level panel. New automation surface.
- Migration to BigInt. Math.js. Long.js.
- Scientific notation rendering. Letter-pair suffixes. Meme suffixes.
- Files over 300 lines.

### 9. Fallback conditions
- Cap chosen too low and simulator trips it: raise cap rather than retune economy. Document the choice.
- Save migration on existing high values: clamp on load, no panic, log a one-line diagnostic in dev only.
- Formatter call site is in non-React code (e.g., balance sim console output): migrate too — `formatResourceAmount` is the canonical formatter for resource values regardless of consumer.
- Existing tests fail because of cap clamping: investigate root cause; do not raise cap to silence a test.
- File approaches 300 lines: split immediately.

### 10. Mandatory quick win punch list
Five quick wins. Suggested:

- **QW-01** — Add at-cap visual hint to resource readouts (no new panel)
- **QW-02** — Audit and migrate every `formatNumber` resource call site
- **QW-03** — Document per-resource caps in `docs/FINITE_CAP_CEILING_0.9.md`
- **QW-04** — Dev-only finite-cap headroom badge in debug overlay
- **QW-05** — Copy pass on panels mentioning "infinite" or "endless"

### FOR CODEX EXECUTION
Closing primary-tasks list, mirroring the 0.7 closer. Numbered. Ends with "Run the full test suite and balance simulator. Do not add BigNumber, new mechanics, content, panels, resources, audio, automation, or balance tuning."

## Hard constraints on the spec you produce

- Exact type signatures, not prose descriptions of types.
- Exact test bodies with `expect(...)` lines, not "test that the formatter works."
- Reference real file paths from the pasted codebase. Where the pasted content does not surface a specific function name, prescribe the integration point in prose and let Codex resolve. Do not invent function names that aren't in the pasted files.
- Keep all new files under 300 lines.
- Prefer extending existing modules over creating new ones; create a new module only when a clean separation is justified.
- No emojis. No filler. No reassurance language. Match the voice of the 0.7 prompt: terse, prescriptive, contract-first.
- No file should declare or import BigNumber, break_eternity, decimal.js, math.js, Long, or BigInt.
- Use `const` over `let`. Explicit return types on exported functions. Imports ordered: external, then internal modules, then relative.

## Project context (for the parts you don't have)

- Solo developer. Target: Steam Early Access mid-2027. Cozy idle lane (Cell to Singularity / FAPI / Idle Iktah), not NGU.
- Slice 0.7 just shipped. The codebase has working visual reactivity, a Phaser village scene, four projects, five routes, three Watershed Seals, three Memory Primers, Major Expedition prestige, and Watershed meta-prestige.
- Current resource list: `biomass, parts, supplies, scrap, routeData, blueprints, routeMemory` (see pasted `src/sim/types.ts`).
- The simulator runs deterministic 24h+ headless runs and asserts balance targets. It already reports village visual hash changes after 0.7. Add the finite-cap tracker alongside, do not displace it.
- Existing formatter strategy: `formatNumber` is overloaded for both resource amounts and generic numeric counts. The 0.9 split should reserve `formatResourceAmount` for resources, leave `formatNumber` for generic counts, and migrate all resource call sites.

## Output instructions (final reminder)

- Single markdown code block. Nothing outside it.
- Begins with a header that follows the 0.7 spec's pattern ("Codex-bound prompt. GPT 5.5 Pro Extended drafted; Claude cleaned ...") and a one-line note acknowledging the slice reordering vs `docs/PHASE_1_PLAN.md`.
- Then the ten sections, then quick wins, then the FOR CODEX EXECUTION closer.
- Target length comparable to the 0.7 spec (roughly 800–1100 lines).
- Do not say "I have saved this to ..." — you have no filesystem.
- Do not summarize after the code block — just stop.
