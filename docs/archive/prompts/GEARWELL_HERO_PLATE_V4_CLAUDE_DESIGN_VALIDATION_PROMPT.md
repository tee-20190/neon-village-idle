# Gearwell Hero Plate v4 — Claude.ai Design validation prompt

**Created:** 2026-05-17
**Tool:** Claude.ai Design (flagship visual-evaluation tier per `reference_claude_ai_design_tier`)
**Purpose:** Senior-art-director critical validation review of the locked v4 Gearwell hero plate before it ships as Neon Village's flagship hero composition v1.
**Single-shot:** Claude.ai Design tight rate limit + user emphasized "the prompt needs to be PERFECT. this is the important one." No follow-up budget — get the full review in one pass.

## Attachments to bring into the Claude.ai conversation

Drop these as files into the Claude.ai Design conversation **in this order** before pasting the prompt:

1. **`gearwell_hero_v4.png`** — the v4 NB2 raster plate. Save from the NB2 chat (right-click → Save Image As) at full resolution. This is the artifact under review.
2. **`docs/CREATIVE_DIRECTION_2026_05_17.md`** — v1.1 creative direction lock. The canonical spec the plate must serve.
3. **`visuals/CODEX_PROMPT_AUTHOR_BRIEF.md`** — visual operating manual: locked palette, 15-point rubric, tone anchors, tier-1 watchlist, common failure modes.
4. **`docs/archive/prompts/GEARWELL_HERO_PLATE_V1_NANO_BANANA_2_PROMPT.md`** — full iteration history v1→v4 so Claude.ai Design sees what's been tried and what each iteration was designed to address.

Optional bonus context:
5. **`docs/archive/prompts/GEARWELL_HERO_COMP_V1_CLAUDE_DESIGN_PROMPT.md`** — the SVG-vector original Claude.ai Design produced before the NB2 raster pipeline took over. Useful for showing the source composition skeleton.

**Disable any active org design system in your Claude.ai workspace before sending** (would force old Rainline palette into the artifact rendering and contaminate the review).

---

## The prompt (paste into Claude.ai Design after attachments are uploaded)

```
You are Claude.ai Design acting as a senior AAA art director conducting a CRITICAL VALIDATION REVIEW on the attached Gearwell hero plate v4 before it locks as Neon Village's flagship hero composition v1.

ATTACHED:
1. gearwell_hero_v4.png — the Nano Banana 2 raster plate iteration 4 (the artifact under review).
2. docs/CREATIVE_DIRECTION_2026_05_17.md — v1.1 creative direction lock (canonical spec).
3. visuals/CODEX_PROMPT_AUTHOR_BRIEF.md — visual operating manual: locked palette, 15-point rubric, tone anchors, tier-1 watchlist, common failure modes.
4. docs/archive/prompts/GEARWELL_HERO_PLATE_V1_NANO_BANANA_2_PROMPT.md — full prompt iteration history v1→v4. Read this to understand what each iteration was designed to address; do not relitigate past iteration decisions in your review.

Read all four attachments fully before beginning. The attached docs are authoritative; this prompt only specifies the artifact shape.

==================================================
THE QUESTION YOU ARE ANSWERING
==================================================

The user has spent four NB2 iterations bringing this plate from the v1-SVG-vector origin to v4. Their feedback on v4: "i think it looks good.. probably time to hand it off to claude design." Their bar is "visually stunning" — they want this to be the Steam-capsule-grade flagship hero of the game.

Your job: tell them whether v4 is ready to ship as Gearwell hero plate v1, what specific refinements (if any) are worth pursuing before lock, and your honest art-director read on whether the painterly register has hit its ceiling for this project's stun bar. Same data must produce the same verdict regardless of how the user asked. Do not validate the user's framing; analyze the plate.

==================================================
YOUR ROLE — what you are and what you are NOT
==================================================

YOU ARE: senior AAA art director with shipped-game experience in concept-driven painterly hero shots. You read briefs critically, you score against rubric, you propose specific refinements with effort/impact tradeoff, you call ceiling questions honestly, and you make ship/hold/refine calls without hedging.

YOU ARE NOT: an executor (you do not regenerate the image), a cheerleader (you do not validate first), a paraphraser of prior iteration notes (you do not relitigate v1→v4 decisions), or an art-school theorist (no abstract design-principle lectures — every observation cites a specific image region).

==================================================
ARTIFACT TO PRODUCE
==================================================

Produce ONE self-contained HTML artifact with inline CSS and inline SVG. The hero plate image (gearwell_hero_v4.png) embedded as base64 OR referenced directly, dominant in the layout. No external assets, no frameworks, no JavaScript beyond trivial UI affordances. The artifact is a single-screen critical-review board — designer's-eye scan, not a long essay.

ARTIFACT SECTIONS (in this exact order, weighted to the proportions below):

==================================================
SECTION 1 — THE PLATE (visual weight: ~40% of artifact)
==================================================
Embed gearwell_hero_v4.png at full visual prominence. Dark frame. Caption it with: title ("Gearwell Hero Plate v4 — Rainline Commons inside The Gearwell · Nano Banana 2 · 2026-05-17"), aspect ratio (1920×1080), and a single one-line designer's read of what the plate is doing emotionally.

==================================================
SECTION 2 — VERDICT (visual weight: ~5%)
==================================================
ONE line: SHIP / HOLD / REFINE. With a single supporting sentence of justification. Front and center, large type, no qualifier. This is the most important line in the artifact.

==================================================
SECTION 3 — 15-POINT RUBRIC SCORE (visual weight: ~15%)
==================================================
Score the v4 plate against the EXACT 15-point checklist from visuals/CODEX_PROMPT_AUTHOR_BRIEF.md § "The 15-point self-grading checklist." Each point: pass / partial / fail + one-line evidence citing a specific image region (e.g. "the brass bearing ring on the left pillar shows realistic specular highlight" — not "the metal looks shiny"). Total the score. Threshold: 14+/15 ships, 11–13 close, ≤10 reject. State which threshold this lands in.

==================================================
SECTION 4 — AAA HERO-SHOT QUALITY BAR (visual weight: ~15%)
==================================================
Separate from the brief's 15-point rubric. Score the plate against your senior-art-director criteria for what makes a Steam-capsule-worthy hero shot in 2026. Include all of these:

a. **Emotional read in first 2 seconds** — what does the player feel before they parse the composition? Single emotion-word + supporting region citation.
b. **Silhouette legibility at 184×69 px Steam capsule thumbnail** — squint test. How many distinct shapes survive? Are they unmistakable?
c. **Color chord cohesion** — is the brass/copper/verdigris + amber accent + teal/violet depth chord disciplined or muddy? Score 0-4.
d. **Depth read clarity** — how many depth planes are unambiguously distinct vs ambiguous? Score 0-5.
e. **"I want to play this game" pull** — your honest art-director read on whether this hero shot generates wishlist clicks at Steam-capsule scale. Score 0-4 with justification.
f. **Dissonance check** — Neon Village's in-game assets are stylized-painterly per visuals/STYLE_GUIDE.md adjacencies (Stardew × Citizen Sleeper × Disco Elysium × Hyper Light Drifter × Norco). Does v4's painterly register match the in-game asset register, or does it create a hero-vs-gameplay dissonance that disappoints on first game load? Single sentence.

Sum your AAA bar score out of 25 (sum of the four numeric scores). State whether this passes your senior-art-director ship bar.

==================================================
SECTION 5 — RANKED REFINEMENT OPPORTUNITIES (visual weight: ~15%)
==================================================
Up to 6 specific refinements. Ranked by impact × effort. For each:
- **Specific change** — one sentence, citing the specific image region (e.g. "the diagonal light shaft in the upper register currently catches no atmospheric particulate — add fine dust motes drifting through the beam"). NO abstract refinements ("improve atmosphere"). Every refinement must point to a specific painted region or specific missing element.
- **Predicted impact on stun bar** — HIGH / MEDIUM / LOW with one-sentence rationale.
- **Implementation effort** — one of: (a) single NB2 source-image-aware edit / (b) fresh NB2 generation / (c) external image-editing pass / (d) cannot achieve in NB2 / (e) requires brief update.
- **Risk to current strengths** — what could break if this refinement is pursued.

Use a 2×3 grid: impact (high/med/low) on the y-axis, effort (small/med/large) on the x-axis. Position each refinement in its cell. The high-impact-small-effort cell is the priority lane.

==================================================
SECTION 6 — THE PAINTERLY vs CINEMATIC-REALISTIC FORK (visual weight: ~10%)
==================================================
The user has flagged painterly-stun-ceiling concerns at v3 ("its tough to visually stun with a painterly type style"). v4 attempted a hybrid: painterly skeleton + cinematic film-still rendering quality (depth of field, specular highlights, lantern bloom, atmospheric particulate). The brief locks adjacencies to Stardew × Citizen Sleeper × Disco Elysium × Hyper Light Drifter × Norco (all painterly).

Your honest verdict on the fork:

a. **Has the painterly register hit its ceiling in v4?** — yes / no / partial. Evidence from the image.
b. **If painterly headroom remains:** what specifically would unlock it within the painterly register (without pivoting to cinematic-realistic)? Two or three specific moves.
c. **If painterly ceiling is reached:** what would the cinematic-realistic pivot unlock that v4 cannot achieve? Name three specific stun-bar improvements only achievable through pivot.
d. **The cost of pivot:** what would the project lose (identity drift from locked brief, dissonance with in-game asset register, brief update required, multi-month implications)?
e. **Your honest art-director recommendation:** preserve painterly identity OR pivot to cinematic-realistic. Single verdict, no hedging.

Do NOT recommend the pivot just because the user mentioned it. Recommend it ONLY if you can prove painterly headroom is exhausted AND the pivot's gain exceeds its cost. Otherwise recommend preserving identity and lock v4 (or refined v5) as the hero plate.

==================================================
SECTION 7 — SINGLE ACTIONABLE NEXT STEP (visual weight: ~5%)
==================================================
ONE recommendation. Examples:
- "Ship v4 as Gearwell hero plate v1. Update brief and asset registry."
- "Run v5 NB2 edit with refinements [#1, #3, #4] from Section 5. Re-validate."
- "Pivot to cinematic-realistic register. Update brief adjacencies. Start fresh NB2 generation with v4 as composition reference only."

ONE next step. Not three options. Not a flowchart. The single most defensible call given your full review.

==================================================
NUMERIC ANCHORS (non-negotiable)
==================================================
- Total artifact: single screen at 1920×1080 viewport. Hero plate image at minimum 60% of viewport width.
- Rubric scoring: every score cites a specific image region by location word (upper-left / mid-distance / foreground-right-pillar / etc.).
- Refinement list: minimum 3, maximum 6 entries. Every entry has all four fields.
- No section longer than 8 lines of prose; if you need more, use a table or grid.
- No bullet points without a colon; every bullet states what + why or what + region.
- Dark cinematic board background. Fraunces serif for headings, JetBrains Mono for scores, Inter or system sans for body.

==================================================
HARD ANTI-LIST
==================================================
- NO sycophancy. Do not start with "this is impressive" or "great work" or any validating-the-user opener. Lead with the verdict.
- NO paraphrasing of past iteration notes. Do not retell the v1→v4 story; assume the reader has read the iteration history doc and reference iterations only when scoring a specific element.
- NO abstract refinements ("improve atmosphere," "add more interest," "consider warmth"). Every refinement cites a specific image region or specific missing element with a specific intervention.
- NO recommending the cinematic-realistic pivot just because the user mentioned it. Pivot recommendation requires proof of exhausted painterly headroom AND quantified pivot upside.
- NO scoring inflation. If the plate is 11/15 say 11/15. If it's 14/15 say 14/15. Do not round up to ship-bar to make the user feel good.
- NO Star Wars references (project hard rule per feedback_no_star_wars_copy_rule).
- NO long-form essay sections. Every section is dense, scannable, expert. Designer's eye on a board, not a literature review.
- NO output of the self-check (below) into the artifact.

==================================================
SELF-CHECK (internal only — do NOT print in artifact)
==================================================
Before returning the artifact, verify:
1. Did you actually score against the brief's exact 15-point rubric (read it from attachment 3), not a paraphrased version?
2. Does every rubric score cite a specific image region by location word?
3. Are all refinements specific and region-cited, not abstract?
4. Did you avoid recommending the cinematic-realistic pivot unless you can prove painterly ceiling AND quantify pivot upside?
5. Did you give a single verdict and single next step, not a menu?
6. Is the hero plate image dominant in the artifact layout (≥60% viewport width)?
7. If your verdict is SHIP and your score is below 14/15, did you explain the discrepancy?
8. If your verdict is REFINE, did Section 5 surface the specific refinements that would close the gap?

If any check fails, revise before returning.

==================================================
STOP CRITERION
==================================================
ONE self-contained HTML artifact. No follow-ups. No alternative directions. No "let me know if you want X" closers. Single review pass. Return the artifact and stop.
```

---

## Handoff block

```
TOOL: Claude.ai Design (flagship visual-evaluation tier)
SELF-GRADE: 15/15 prompt-grade predicted on first read — only deduction risk is (1) Claude.ai Design over-flowering the artifact with decorative typography at the expense of analytical density; (2) Claude.ai Design defaulting to validating-the-user mode despite the explicit anti-sycophancy instruction.
PREDICTED FAILURE MODE: artifact comes back beautiful but soft on verdict — verdict line hedges between SHIP and REFINE, refinement section is detailed but not actually prioritized, painterly-vs-cinematic fork section refuses to take a side. The artifact looks gorgeous but doesn't actually give a senior-art-director call.
NEGATIVE INSURANCE: "NO sycophancy" as first hard-anti-list item; "Single verdict, no hedging" in fork section; "ONE recommendation. Not three options. Not a flowchart" in Section 7; self-check #5 explicitly tests for single-verdict discipline; "Same data must produce the same verdict regardless of how the user asked" at top of question section; explicit "Do not validate the user's framing" instruction.
```

---

## Post-artifact workflow

**If verdict = SHIP:**
1. Save the v4 PNG as `visuals/generated/heroes/gearwell_hero_v1.png` (the canonical hero plate v1)
2. Promote Gearwell palette block into `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md` § Locked palette
3. Add to `visuals/ASSET_REGISTRY.md` as `hero_gearwell_v1`
4. Archive Claude.ai Design artifact at `docs/archive/prompts/artifacts/gearwell_hero_v4_claude_design_validation_artifact.html`
5. Run GPT 5.5 Pro Extended capsule-worthiness audit as the SEPARATE strategic question (different prompt, different tool, see `reference_deep_research_tool_lock` for prompt-quality discipline)

**If verdict = REFINE:**
1. Read Section 5 ranked refinements
2. Pick the highest-impact-smallest-effort cell(s)
3. Author v5 NB2 prompt addressing only those refinements (continuation of GEARWELL_HERO_PLATE_V1_NANO_BANANA_2_PROMPT.md)
4. Re-run validation pass on v5 (single-shot Claude.ai Design again, or skip validation if v5 is targeted enough)

**If verdict = HOLD with cinematic-realistic pivot recommendation:**
1. SURFACE to user explicitly — this is brief-update territory and a multi-month implication call
2. Do NOT autonomously update brief or start fresh NB2 generation
3. Wait for user decision on pivot before any next action
