> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# GPT 5.5 Pro Extended — Build a Codex-Ready Plan from the Retention Teardown

*Run with Deep Research + GitHub repo access. Both. The teardown is already done; your job is to convert findings into a sequenced implementation plan that Codex can execute slice by slice.*

## Inputs you must read before planning

1. `docs/RETENTION_TEARDOWN_2026_05.md` — the research report. Treat it as ground truth for retention findings; do not re-research.
2. `docs/PHASE_1_PLAN.md` — current slice scope (0.7 → 0.12).
3. `docs/STEAM_VISION.md` — north star and lane.
4. The repo itself, especially:
   - `src/sim/core.ts`, `src/sim/save.ts`, `src/sim/objectives.ts`, `src/sim/balanceSimulation.ts`, `src/sim/finiteCap.ts`
   - `src/village/visualTypes.ts`, `src/village/visualAssetManifest.ts`, `src/village/visualState.ts`
   - `src/phaser/village/VillageVisualReactionController.ts` and adjacent Phaser code
   - `src/content/villageProjects.ts`, `src/content/expeditionRoutes.ts`, `src/content/prestige.ts`, `src/content/signalArchive.ts`
   - `src/App.tsx`, `src/App.css`, `src/ui/gameController.ts`, `src/ui/desktopBridge.ts`
   - `desktop/src/main.ts`
5. Any QA spec files referenced from the teardown (e.g. `docs/QA_0.7_MAKE_HOME_REACT.md`).

Do not restate the report. Use it.

## Constraints on the plan

- **Codex is the implementer, not GPT.** Output is a plan Codex will execute. Codex does well with long, granular specs (50+ bullets across 10 sections is fine and preferred). Do not summarize; specify.
- **Do not invent new systems.** Every recommendation must extend an existing file. Cite `path/file.ts:line-range` for every change. The teardown already classified mechanisms as have / partially have / missing — respect that classification.
- **Finite-cap economy is locked.** No BigNumber, no `break_eternity`, no exponential resets. Prestige stays cozy and ceremonial.
- **No new prestige layer, no new core primitive.** If you find yourself proposing one, stop and re-read the teardown's "do not spend those slices inventing new core systems" line.
- **Solo dev + AI multiplier.** Scope each slice so Codex can land it in a single focused session. If a slice is too large, split it; do not hand-wave.
- **Style:** Codex outputs from prior sessions have been rejected as "clunky / pixelated" when given vague specs. Specs must include: exact file paths, function/symbol names, before/after behavior, test/QA hooks, and acceptance criteria. No "consider doing X" — write "in `foo.ts` add Y at line Z, behavior is W."

## What I want you to produce

A single markdown plan with these sections:

### 1. Sequencing decision (with reasoning)

The teardown surfaced findings spanning slices 0.7, 0.11, and 0.12, plus an orthogonal offline-catch-up fix. Decide the right execution order. Justify with retention impact, dependency order, and Codex session size. The current `PHASE_1_PLAN.md` ordering is the default; only deviate if the teardown evidence justifies it.

Output a numbered sequence like:
```
1. Slice 0.7a — ambient reaction layer (extends existing hooks)
2. Slice 0.7b — archive/condition visual key binding
3. Offline catch-up segmented iteration (orthogonal, can land alongside 0.7)
4. Slice 0.11 — collection expansion 22→31 with reactions
5. Slice 0.12 reframe — in-strip cadence scheduler (not OS toasts)
6. Slice 0.8 — audio (deferred per dependency)
…etc
```
For each entry give a one-line "why now" and the expected retention lever it pulls.

### 2. First slice — fully specified Codex prompt

Write the **first slice in the sequence** as a complete, paste-ready Codex prompt. This is the deliverable I will hand to Codex tomorrow, so it must be self-sufficient.

Required structure for the Codex prompt:

- **Slice header** — name, goal, retention lever from teardown, success criteria.
- **Files modified** — explicit list with paths.
- **Files read but not modified** — explicit list (so Codex grounds itself).
- **Behavior changes** — bullet per change. Each bullet: file path, line range or symbol name, current behavior, target behavior. No prose without a code anchor.
- **New visual keys / state additions** — exact key names following existing conventions in `visualTypes.ts`. Show the type extensions inline.
- **Reaction wiring** — for each new reaction, name the trigger condition (e.g. "biomass / cap > 0.85"), the visual hook (Phaser controller method or CSS class), the duration, and the suppression rule (e.g. "do not fire while ceremony modal open").
- **QA hooks** — what tests or balance-sim invariants to add or extend. Cite `balanceSimulation.ts` patterns.
- **Acceptance criteria** — bullet list. Must include a quantitative reaction-density target derived from the teardown (e.g. "midgame visible reactions/hr ≥ X measured by [method]").
- **Out of scope** — explicit list of things Codex should NOT touch in this slice (the most common Codex failure mode is scope creep; preempt it).
- **Test plan** — manual repro steps + automated test additions.

Length is not a constraint. Density is. A 200-line Codex prompt is fine if every line earns its place.

### 3. Subsequent slices — scoped outlines

For each remaining slice in your sequence, produce a 10–20 line outline:
- Goal + retention lever
- Files to modify (paths only)
- Key behavior changes (one line each)
- Acceptance criteria (one line each)
- Open questions to resolve before promoting to a full Codex prompt

These will become full Codex prompts in later sessions. Do not write them in full now.

### 4. Cross-slice risks and ordering hazards

What can go wrong if these are landed in the wrong order or in parallel? Specifically: race conditions in `VillageVisualState`, balance-sim drift if reaction count changes mid-slice, save-version implications of new visual keys, ceremony-modal vs ambient-cue suppression conflicts. Be specific.

### 5. Memory updates the teardown justifies

The teardown produced findings that should update existing memory files at `C:\Users\15516\.claude\projects\C--Users-15516-Desktop-neon-village-idle\memory\`. List the proposed updates as a diff-style bullet list:

- File: `<memory file>.md` — change: `<one line>` — reason: `<one line, citing teardown section>`

I will apply them; you do not write to memory.

### 6. Open questions for the user

Things the teardown did not resolve and the repo does not answer. Ask before assuming. Examples of the shape: "Should slice 0.7a include audio cues or wait for slice 0.8?" — explicit, scoped, answerable.

## Output format

A single markdown document I can save to `docs/RETENTION_PLAN_2026_05.md`. Section 2 (the first slice's Codex prompt) should be wrapped in a clearly delimited block I can copy-paste verbatim.

Begin with section 1. Read the report and the repo first.
