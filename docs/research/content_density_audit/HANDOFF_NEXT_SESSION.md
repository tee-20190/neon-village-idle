# Handoff — Content Density Research → Gameplan Prompt

**Date:** 2026-05-08
**Phase transition:** research-evaluation (complete) → deep-analyze-and-derive-gameplan-prompt (next session)
**Why fresh session:** context bloat from 4-model audit; per CLAUDE.md phase-transition discipline, write synthesis to file, /clear, reload fresh.

---

## What landed today

Tournament across 4 deep research models on the cozy expedition-idle content density question. Reports preserved at this directory.

| File | Model | Score | Notes |
|---|---|---:|---|
| `gemini_A_29k.md` | Gemini Thinking | 6/10 | 7 vectors only (prompt asked 14); recommended cozy-breaking "Sadistic Mastery"; missing labeled Executive Summary |
| `gemini_B_90k.md` | Gemini Pro | 7/10 | Competent but **fabricated p90 columns** + **fabricated codex-week metric values**; Year 1 roadmap restated current state |
| `gpt55_heavy_42k.md` | GPT 5.5 Heavy Thinking | 9/10 | Refused to fabricate; marked unpublished data N/P; ranges with bounds; treated FAPI as category |
| `gpt55_pro_47k.md` | **GPT 5.5 Pro Extended** | **9.5/10** | **WINNER.** Same honesty floor as Heavy + deeper source mining + actionable phase plans + quantified compression upper limits + policy-level single-line framings |

**Decision: GPT 5.5 Pro Extended adopted exclusively for deep research going forward.** Documented at `~/.claude/projects/C--Users-15516-Desktop-neon-village-idle/memory/reference_deep_research_tool_lock.md` with 10-item prompt quality checklist + pre-flight gates + adversarial pre-pass recipe.

**The trait that split the field:** explicit refusal to fabricate when source data unavailable. Both GPT-stack reports honored "do not invent statistics" instruction at runtime; both Gemini reports treated it as soft preference and fabricated when convenient.

---

## What the next session needs to do

**Goal:** produce a paste-ready prompt for GPT 5.5 Pro Extended **standard mode** (NOT deep research mode) that takes Pro Extended's deep research report as input and produces a **concrete actionable content-density gameplan** for Neon Village.

**Workflow:** Pro Extended deep research (done) → Pro Extended standard mode adversarial/synthesis pass (next, this is the prompt being authored) → codex /goal directive (later) → autonomous implementation.

This mirrors the drop icons workflow (see memory `project_drop_icons_v1_brief.md`): "24-item roster + 6 sets locked via GPT 5.5 Pro Extended adversarial pass."

---

## Required reading order for the next session

1. **`gpt55_pro_47k.md`** — the deep research report. Source of truth for findings. Read end-to-end before drafting the gameplan prompt.
2. **`gpt55_heavy_42k.md`** — sibling GPT report. Cross-reference for any disputed numeric claims (e.g., NGU equipment count: Pro says 350+, Heavy says 514). Triangulation.
3. **`gemini_B_90k.md`** — Gemini Pro report. Read selectively for vector ideas Pro Extended may have missed; ignore its fabricated p90 / codex-week metrics.
4. The **original deep research prompt** is preserved in conversation transcript at `~/.claude/projects/C--Users-15516-Desktop-neon-village-idle/87f458ec-3d69-4f6f-846f-3770b7d7529e.jsonl`. Match Pro Extended's deliverables against the prompt's 12 numbered asks to identify any structural gaps.
5. **`docs/archive/HYBRID_ROADMAP_2026_05_07.md`** — current strategic lock; the gameplan must compose with it, not contradict it.
6. **`docs/INDEX.md`** — current shipped state (slices 0.14–0.23 implemented per codex's last megagoal fire).
7. **`src/sim/types.ts`** — canonical resource IDs (biomass / parts / supplies / scrap / routeData / blueprints / routeMemory). Gameplan must use these, not invented ones.
8. **`src/village/hubZones.ts`** — canonical 6 hub zones. Gameplan must use these.

---

## What "content-density gameplan" means

A document that translates Pro Extended's research findings into:

1. **Decision lock-ins** — which of the 14 expansion vectors NV will commit to, in what order, with what numeric scope. (Pro Extended's top 3 are routes / atlas evidence / companion bonds; the gameplan says yes/no/modify on each.)
2. **Slice queue** — codex-shippable slices analogous to 0.14–0.23 but for content density. E.g., "SLICE_CD_1_ROUTE_GRAPH" (route depth: 6→18 route families, 3-5 conditional branches each, 2-3 weather states), "SLICE_CD_2_EVIDENCE_LATTICE", etc.
3. **Save schema impact** — which slices need v22→v23+ migrations, which can use the cosmetic localStorage namespace.
4. **Author-split assignments** — which work goes to codex (sim + UI), which to GPT/Gemini bulk (text content), which to Claude.ai flagships (visual surfaces), which to audio lane.
5. **Phase-1 / Phase-2 / Phase-3 gates** — explicit hour-target milestones (per Pro Extended: Phase 1 makes Rainline Commons feel bottomless without broadening; Phase 2 reframes; Phase 3 turns memory into retention).
6. **Risk fences** — codified versions of Pro Extended's risk register (AI homogeneity, onboarding cliff, balance debt cascade, endless-runway trap, procgen sterility).
7. **Anti-pattern guardrails** — codified do-not-do list (no flat drop expansion before route conditions; no 100+ villager dump before bond graph; no challenge-as-mandatory; no second colony before Rainline Commons is bottomless).

---

## Constraints the gameplan must respect

- **NO endgame design.** User is explicit ("i dont even want to hear about endgame right now"). Gameplan stops at the research's three-year shape; it does not propose what's after that.
- **Cozy quality bar uncompromised.** Diegetic grounding rules from Pro Extended are non-negotiable.
- **Solo dev + AI multiplier reality.** ~20 codex-weeks per autonomous run; bulk content via GPT/Gemini; visual flagships via Claude.ai.
- **Visual /goal currently cooking** — gameplan slices cannot collide with the in-flight visual lift (zone plates, HUD chrome, reveal cards, etc.). Sequencing must wait for visual /goal completion before content-density slices fire.
- **Save schema discipline.** Visual /goal froze schema at v22. Content-density slices may bump (drops, companions, evidence already use v22 hooks); each bump needs migration test.
- **Existing balance lock.** +49% aggregate-modifier ceiling, per-channel sums, pity counter rules — gameplan extends the balance harness, doesn't break it.

---

## Pro Extended's findings to bring forward (high-confidence)

These are the lines from `gpt55_pro_47k.md` worth quoting verbatim into the gameplan-derivation prompt:

- **"Neon Village cannot hit NGU/FAPI-scale hours on collection charm alone. It needs a second clock and a third clock layered under the cozy shell."** — strategic posture lock.
- **Phase plan:** "Phase 1: routes 6 → 18 route families; each gets 3–5 conditional branches and 2–3 weather states. Phase 2: evidence ledger expands to 150–250 entries tied to route states rather than only to drop IDs. Phase 3: companions expand to 36 with bond curves, route preferences, and pair-banter clusters."
- **Top 3 vectors with quantified ROI ranges:** Route depth (35–60 h/cw, 2/5 risk, Excellent fit), Atlas evidence depth (28–45 h/cw, 2/5 risk, Excellent), Companion bond curves (22–40 h/cw, 3/5 risk, Excellent).
- **Anti-pattern lock:** "Do not expand drops first and figure out meaning later. That is the cleanest route to fake content density."
- **Compression upper limits:** "5–8x perceived surface area from one authored family; 3–4 variants per family before players stop caring; 3–4 major reframings before cognitive overload; 4–6 distinct role archetypes before decision fatigue; quarterly is safe, monthly full events often become noise."
- **Surprise budget cadence:** "every 2–4 hours early, every 8–12 hours midgame, every 30–50 hours late."
- **Pacing rhythm:** "small visual pauses every 8–12 minutes early, scenic pauses every 30–45 minutes midgame, major reflective beats every 2–3 hours."
- **Monetization posture:** "Monetize delight, not relief."
- **Closing discipline:** "Your AI multiplier is a force multiplier for breadth, but the product risk is still human-gated sameness. The constraint is not generation; it is distinctiveness."

---

## Open questions Pro Extended flagged that the gameplan must answer

(These came back UNanswered in the research; the gameplan needs to commit on each.)

1. Target ratio between "game open in background" time and "meaningful planning/choice" time at hour 30, hour 300, hour 3000?
2. Maximum villagers sustainable at hand-touched quality bar before bond-writing/visual-review becomes the bottleneck?
3. Is automation fictionally **routines**, **tools**, **civic improvements**, or all of the above?
4. Which systems are allowed to become abstract in the UI; which must always stay diegetic?
5. Maximum simultaneously-visible progression clocks on screen?
6. How does NV decide a route family is "content-complete" (drop count / evidence density / challenge variants / companion interactions)?
7. Seasonal content split: cosmetic / codex / narrative / mechanical %?
8. Hard line on challenge content staying optional?

---

## Pre-flight before next session fires the gameplan-derivation prompt

Run the 10-item checklist from `reference_deep_research_tool_lock.md` against the drafted prompt, even though this fire is non-deep mode. The honesty discipline that worked for deep research applies equally to standard mode — and a sloppy synthesis prompt produces a sloppy gameplan.

**The "do not invent" fence is still the highest-leverage line.** Pro Extended in standard mode will respect it just as it did in deep research mode.

**Also run the adversarial pre-pass:** before firing the synthesis prompt at full scope, fire a 5-minute draft against GPT 5.5 standard mode asking "find the 3 weakest points in this synthesis prompt that will produce a less-actionable gameplan." Iterate. Then fire.

---

## Final session output deliverable

A paste-ready prompt the user fires at GPT 5.5 Pro Extended standard mode. The prompt's expected output is the gameplan document described in section "What 'content-density gameplan' means" above.

After that gameplan returns, the SESSION AFTER will turn the gameplan into a codex /goal directive — same pipeline as the non-visual megagoal (2026-05-08) and the visual /goal (currently cooking).
