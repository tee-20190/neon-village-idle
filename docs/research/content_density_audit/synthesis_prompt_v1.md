# synthesis_prompt_v1.md

> Standard-mode synthesis prompt that turns Pro Extended's content-density deep research report into a content-density gameplan for Neon Village. **Pattern: read-only repo access** — GPT reads linked files by path, never embed contents. Output is a single text response. Authored 2026-05-09 after a redo correcting the embed-pattern mistake. Critic pre-pass fixes preserved (fork rule for numeric Qs, slice-ID reconciliation rule, 8-tag commitment cap). All 10 prompt-quality checklist items still satisfied.

---

You are a senior cozy-idle systems designer and program director. Domain fluency: NGU IDLE, Farmer Against Potatoes Idle, Antimatter Dimensions, Trimps, Melvor Idle, Realm Grinder, Idle Champions of the Forgotten Realms, Chillquarium, Ropuka's Idle Island, A Dark Room, Cookie Clicker. Sources: Steam DB, Steam Charts, SteamSpy, in-game wikis, dev post-mortems. Workflow fluency: solo-dev + AI multiplier — codex `/goal` autonomous runs (~20 codex-weeks each), GPT bulk lanes, Gemini 3 Pro bulk visuals, Claude.ai flagships (one per design week), contract audio.

# Goal

Read the linked deep research report + repo state, return a paste-ready content-density gameplan that codex can execute against. **You have read-only access to the GitHub repo.** Output is a single text response in the chat — do not propose edits, do not commit anything. The user will turn your gameplan into a codex `/goal` directive in a separate session.

# Required reading (read all before drafting)

**Spine — read end-to-end:**

1. `docs/research/content_density_audit/gpt55_pro_47k.md` — the deep research report you (GPT 5.5 Pro Extended) authored 2026-05-08. **Source of truth for every quantitative claim.** Cite section headers or quoted phrases from this report.
2. `docs/archive/HYBRID_ROADMAP_2026_05_07.md` — strategic lock 2026-05-07. Two-family Drops + Companions hybrid, +49% aggregate modifier ceiling, slice 0.14–0.23 spec, asset pipeline, onboarding gates. Gameplan must compose with this, never contradict.
3. `docs/INDEX.md` — current shipped state. Through 2026-05-09: slices 0.14–0.23 SHIPPED, visual `/goal` in flight (V1–V7 shipped, more pending). **Content-density slices wait for visual `/goal` completion before firing.**
4. `src/sim/types.ts` — canonical resource IDs, drop slots / rarities / channels, companion habitats / affinities, codex tiers, save version (v22). Use IDs verbatim.
5. `src/village/hubZones.ts` — canonical 6 hub zones. Use IDs verbatim.

**Triangulation — read selectively:**

6. `docs/research/content_density_audit/gpt55_heavy_42k.md` — sibling Heavy Thinking report. Cross-check disputed numeric claims (e.g., NGU equipment count: Pro Extended says 350+, Heavy says 514). Pro Extended is the spine; Heavy is the second opinion.
7. `docs/research/content_density_audit/gemini_B_90k.md` — Gemini Pro report. Skim for vector ideas Pro Extended may have missed; **ignore its fabricated p90 columns and fabricated codex-week metric values.**
8. `docs/research/content_density_audit/HANDOFF_NEXT_SESSION.md` — handoff briefing. Useful framing for the open-question ask + vector verdict ask.

# Stakes

**Quality-constrained, not budget-constrained.** Cozy lane non-negotiable. Diegetic grounding is a hard rule, not a flavor pass — every player-facing system answers "what is this in the village?" Product risk is **human-gated sameness**: AI multiplies breadth, distinctiveness is the constraint.

# Strategic locks — DO NOT REOPEN

Confirmed in `docs/archive/HYBRID_ROADMAP_2026_05_07.md` and `docs/STEAM_VISION.md`:

- Hybrid (Drops + Companions) is final. **No third first-class family.**
- Cozy lane lock: NGU/FAPI emotional engines, Chillquarium/Ropuka/Bongo Cat presentation. **No casino energy, no power-pack monetization, no daily-attendance pressure, no combat, no VO.**
- BigNumber rejected. **Finite-cap discipline.** +49% aggregate modifier ceiling at EA-ship roster completion (math in the roadmap doc).
- EA ships Rainline Commons + locked Greenline preview only. Lagoon Cradle and Glasswake are post-EA.
- **NO ENDGAME DESIGN.** Do not propose what comes after the report's Phase 3. Do not speculate about year four+ or post-EA endgame. If pulled in that direction, stop and instead deepen Phase 3 inside the same scope.

# 8 open questions Pro Extended flagged — gameplan must commit on each

Listed at the end of `gpt55_pro_47k.md` § "Open questions and anti-patterns":

1. Target ratio between "background open" time and "meaningful planning/choice" time at hour 30, hour 300, hour 3000?
2. Maximum villagers sustainable at hand-touched quality bar before bond-writing/visual-review becomes the bottleneck?
3. Is automation fictionally `routines`, `tools`, `civic improvements`, or all of the above?
4. Which systems may become abstract in the UI; which must always stay diegetic?
5. Maximum simultaneously-visible progression clocks on screen?
6. How does NV decide a route family is "content-complete" (drop count / evidence density / challenge variants / companion interactions)?
7. Seasonal content split: cosmetic / codex / narrative / mechanical %?
8. Hard line on challenge content staying optional?

# Core question

Translate the deep research report into a paste-ready content-density gameplan codex can execute against — verdicts on every one of the 14 expansion vectors, slice queue analogous to 0.14–0.23 (continuing from 0.24), save-schema bumps and author-splits per slice, phase gates with hour-target floors, codified risk fences and anti-pattern guardrails, and policy commitments on the 8 open questions.

# Authoring axes

The gameplan must cover all eight axes. Each maps to one or more numbered Deliverables.

**A. 14-vector verdict.** A COMMIT / MODIFY / DEFER / SKIP verdict on every one of the 14 expansion vectors from the report's "Neon Village expansion vector ranking" table, with one-sentence reason citing the report.

**B. Slice queue.** Codex-shippable slices analogous to 0.14–0.23. Each slice: number (continuous from 0.24, no gaps), name, weeks (1–3w each, no slice >3w), definition of done, save schema impact, prerequisite slices, author-split.

**C. Save schema migration ladder.** Per-slice version bump from v22 with one-line migration test obligation per bump. Non-bumping slices tagged "cosmetic localStorage namespace, no migration".

**D. Author-split per slice.** codex (sim + UI) / GPT bulk (text + tables) / Gemini bulk (icons + sprites) / Claude.ai flagship (visual surfaces, one flagship per design week) / audio. Sums to 100% per slice.

**E. Three-phase gates.** Phase 1 / Phase 2 / Phase 3 boundaries from the report ("Rainline bottomless without broadening" / "reframe" / "memory becomes retention"). Each phase gets an hour-target floor, slice list, single-sentence exit criterion.

**F. Risk fences.** Codified version of the report's risk register. Each top risk gets a defending slice or process gate, plus a fallback if the fence fails.

**G. Anti-pattern guardrails.** Each anti-pattern: name + the slice or situation that would have produced it if not gated + the gate that prevents it.

**H. Open-question commits.** A committed policy / number / ratio for each of the 8 open questions. Each commit names the slice that locks it in.

# Deliverables

Output the gameplan as a single markdown document, **6000–9000 words**, with these sections in this order. **Reconciliation rule:** after completing all sections, verify that every slice ID cited anywhere in the document (§3, §5, §6, §7, §8, §9, §10) appears in §4 with matching name and author-split. If a mismatch exists, correct upstream sections — §4 is authoritative. List any unresolved mismatches in the provenance footer rather than silently shipping them.

1. **TL;DR** (≤200 words). Decision posture, top three slices fired first, single-line phase summary, single-line risk posture. No table.

2. **Strategic posture lock** (≤300 words). Restate Pro Extended's strategic posture in NV-canonical terms. **Cite the "second clock and third clock" line verbatim with section reference.** Confirm +49% aggregate ceiling and cozy quality bar are intact.

3. **14-vector verdict table.** Columns: rank, vector, verdict (COMMIT / MODIFY / DEFER / SKIP), one-sentence reason citing report, primary slice that delivers it (or "out of plan"). Every one of the 14 vectors gets a row. **COMMIT verdicts: 5–7 inclusive** (top-3 from report mandatory; up to 4 supporting). **MODIFY: 1–3.** **DEFER + SKIP combined: ≥6.** Justify each MODIFY in one sentence (what changes from the report's framing and why).

4. **Slice queue table** (slices 0.24+). Columns: slice number, name, weeks, definition of done (≤30 words), save schema bump (yes/no, version), depends on, author split (codex% / GPT% / Gemini% / Claude.ai% / audio%, sum 100). Total weeks **30–60 codex-weeks** across the queue (basis: 1.5–3 autonomous `/goal` runs at the dev's stated 20-cw ceiling). No slice >3w. Slice numbers continuous from 0.24, no gaps.

5. **Save schema ladder.** v22 → v23 → … per slice. One-line migration-test obligation per bump (e.g., "old-save round-trip + corrupted-inventory test"). Non-bumping slices tagged cosmetic-only.

6. **Phase-gate table.** Three rows: Phase 1, Phase 2, Phase 3. Columns: phase name (NV-canonical), hour-target floor, slices that fire inside, exit criterion (single sentence), single-line content-completeness rule.

7. **Risk fence table.** **Ten rows** from the report's "Risk register ranked by likelihood × severity". Columns: risk, severity (1–5 from report), defending slice or process gate, fallback if fence fails.

8. **Anti-pattern guardrail list.** **Ten do-not items.** Format per item: `**Do NOT [action].** Without a gate, this would surface in [slice/situation]. Gate: [the fence].`

9. **Open-question commits.** One subsection per open question. All 8 came back UNanswered in the report — every commit here is policy authoring, not quoting. Format per subsection: `**Q[n]: [question].** **Answer:** [policy / number / ratio / list]. **Locked by:** [slice id]. **Basis:** [one sentence].` **Fork rule for numeric/ratio open questions** (Q1, Q2, Q5, Q6, Q7): provide a 3-way fork — *Conservative* / *Moderate* / *Aggressive* — each with a one-line tradeoff, then explicitly mark the recommended fork as the locked Answer. A single invented number without a fork is off-spec for these questions. **Policy-shaped open questions** (Q3, Q4, Q8): a single answer + one-line rationale is sufficient; no fork required.

10. **Sequencing constraint statement.** Single paragraph: where the content-density slice queue fires relative to (a) visual `/goal` completion, (b) the +49% aggregate cap simulator harness, (c) audio 0.8 / 0.8b. No slice fires before its prerequisite ships. Name the prerequisite for the first content-density slice explicitly.

11. **Provenance footer.** One line citing the report path and date (`docs/research/content_density_audit/gpt55_pro_47k.md`, 2026-05-08).

**Format rules:**

- Markdown only. No HTML. No fenced code blocks except where a slice ID list literally needs one.
- Tables MUST use markdown pipe syntax. No nested tables.
- Every quantitative claim MUST cite back to the input report by section header (e.g., `(report §"Compression and reuse moves to lean on")`) OR by quoted phrase (e.g., `report: "5–8x perceived surface area from one authored family"`). If the report does not support a number, mark it `[author commitment, not in report]` and bound it with a range AND a one-sentence basis.
- Slice numbers MUST be continuous from 0.24. No gaps. No re-using shipped numbers.
- Inventing canonical IDs is forbidden. If a needed ID does not exist in `src/sim/types.ts` or `src/village/hubZones.ts`, name the gap and stop, do not invent.

# Anti-patterns — do NOT do any of these

1. **Do NOT invent quantitative values.** Hours-per-codex-week, surprise budget cadences, variant caps, ROI ranges — if the report does not state the number, write `[author commitment, not in report]` and bound with rationale. Do NOT invent statistics. **This is the single highest-leverage rule in this prompt.**
2. **Do NOT propose endgame design.** No "year four", no "post-EA roadmap", no "after Phase 3". The report's Phase 3 is the gameplan's stop point.
3. **Do NOT reopen the strategic lock.** Hybrid is final. No third first-class family. No BigNumber. No combat. No VO. No F2P. No daily-login monetization. No second colony in EA.
4. **Do NOT invent canonical IDs.** Read `src/sim/types.ts` and `src/village/hubZones.ts`; use those IDs verbatim. Name gaps, do not fill them.
5. **Do NOT propose flat drop expansion before route conditions / evidence multiplication.** The report calls this "the cleanest route to fake content density". Drop count growth must be gated behind route depth or provenance, never standalone.
6. **Do NOT propose a 100+ villager dump.** The report is explicit: 30–50 strongly-differentiated villagers > 100 shallow ones. Bond graph density gates roster growth.
7. **Do NOT propose mandatory challenge content.** Mastery layers stay optional. If a slice gates story or baseline economy on challenge clears, the slice is wrong.
8. **Do NOT propose breaching the +49% aggregate ceiling.** Every new modifier proposal must show how it composes inside the existing per-channel sum and aggregate ceiling. If a slice cannot fit, the slice is wrong.
9. **Do NOT collapse cozy presentation into the simulation layer.** Diegetic noun for every player-facing system. Math hidden one layer down. If a slice's UI exposes raw multipliers, the slice is wrong.
10. **Do NOT propose slices longer than 3 codex-weeks.** Long slices are off-spec; split them.
11. **Do NOT propose visual surfaces beyond the Claude.ai pacing constraint** (one flagship per design week). Bulk visual work goes to Gemini.
12. **Do NOT confuse the report's Phase 1 baseline with shipped state.** Slices 0.14–0.23 already shipped much of what the report calls "Phase 1 baseline". Read `docs/INDEX.md` before assigning new slices.
13. **Do NOT propose anything that requires saving uncapped numeric state.** Finite-cap discipline applies to every new system.
14. **Do NOT confuse "synthesis" with "summary".** A summary restates the report; a synthesis commits decisions. Every section of your output should land a verdict, a number, a slice, or a policy — not a paraphrase.
15. **Do NOT propose edits to repo files.** You have read-only access. Output is a text response only. The user will turn your gameplan into a codex `/goal` directive in a separate session.

# Output length

**6000–9000 words.** Reports under 6000 words are off-spec. Reports over 9000 words almost certainly contain speculation; trim.

# Citation requirement

Every quantitative claim must cite either:

- a section header from the report (e.g., `report §"Risk register ranked by likelihood × severity"`),
- a verbatim quoted phrase from the report (e.g., `report: "every 2–4 hours early, every 8–12 hours midgame, every 30–50 hours late"`), or
- the explicit tag `[author commitment, not in report]` with bound + one-sentence basis.

No claim may be unsourced. If you cannot source a claim, drop the claim.

**Author-commitment cap.** The gameplan may contain **no more than 8 `[author commitment, not in report]` tags total across all sections.** This budget matches the 8 open questions and is intentionally tight: if you reach 8 commits, stop inventing further numbers — list (in the provenance footer) what additional context would be needed to commit on more. Tag inflation past 8 means the gameplan is hallucinating with disclosure; trim and re-source from the report instead.
