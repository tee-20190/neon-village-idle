> **ARCHIVED 2026-06-09** — Point-in-time sync/handoff log; work completed.

# Handoff — Gearwell Hero Plate v5 (visual workstream)

**Created:** 2026-05-17 ~15:00
**Reason:** session context bloated after v1→v4 NB2 iteration + Claude.ai Design validation pass. Fresh session needs full state to continue.
**Scope:** Gearwell hero plate visual workstream only. Does NOT cover the playtest-gate workstream — that's `.claude/state.md` (snapshot date 2026-05-13, pre-reboot).

---

## TL;DR — what the new session does first

**Immediate next action:** author the v5 Nano Banana 2 surgical edit prompt that batches Claude.ai Design's refinements #1, #2, #3, #4 in a single source-image-aware pass on v4. Output paste-ready in a fenced code block. Append it to `docs/archive/prompts/GEARWELL_HERO_PLATE_V1_NANO_BANANA_2_PROMPT.md` under a new "Iteration 5" section. User runs through NB2 in Google AI Studio, in-chat continuation of the existing v1→v4 conversation.

**Do NOT** start any other work until v5 prompt is delivered. User explicitly asked for a clean handoff because context is bloated; respect that by being terse and surgical.

---

## State of play

### What landed across this session

1. **v1.1 creative direction lock** (already complete before this session, `docs/CREATIVE_DIRECTION_2026_05_17.md`) — Neon Village rebooted to Gearwell register: Kowloon-density village inside colossal still-running mechanism. Path B NGU scope reopened. EA shifted to late 2027.

2. **Gearwell Hero v1 (SVG)** — Claude.ai Design produced an SVG/HTML composition skeleton. Scored ~14.75/16 on prompt rubric but vector-flat — user feedback "cartoonish, not visually stunned." → Tool pivot to raster.

3. **Gearwell Hero plate v1→v4 (Nano Banana 2)** — four iterations of raster regeneration:
   - **v1:** initial NB2 paint from prompt + SVG composition reference. Painterly register landed, lantern warmth + crew silhouettes + verdigris pillars worked. Cosmic gear too dominant in upper register.
   - **v2:** added dense vertical hive-city silhouettes + warm window pinpricks at depth + veiled gear + no-visible-ceiling. User: "i really like this."
   - **v3:** added tiny figure silhouettes on walkway bridges + light shaft + drone + tall pillar exiting frame top. Drone misrendered as flying laundry. Light shaft came out theatrical.
   - **v4:** removed drone + softened light shaft + cinematic film-still rendering polish (DOF, specular, bloom, particulate). User: "i think it looks good.. probably time to hand it off to claude design."

4. **Claude.ai Design validation pass on v4** — returned `Gearwell Hero v4 Critical Review.html` in zip 26. Substantial verdict (initially looked broken because of image path mismatch — fixed by copying image to `review/gearwell_hero_v4.jpg`):
   - **Verdict: REFINE** (not SHIP)
   - **15-point rubric: 12/15** (ship threshold 14+)
   - **AAA hero-shot bar: 18/25** (sr. art-director ship bar 21/25)
   - **Fork verdict: preserve painterly identity** (no pivot to cinematic-realistic — pivot cost > upside, painterly headroom remains)
   - **Single next step: v5 NB2 surgical edit batching refinements #1-4**

### Claude.ai Design's ranked refinement list (cite-by-region, all NB2-editable)

| Rank | Refinement | Impact | Effort |
|---|---|---|---|
| **#1** | Push horizon gear back — raise haze over upper-center gear from ~35% → ~70%, shrink gear apparent-width by ~25% to land 30:1 dwarfing. Risk: cap haze at 70%, gear can't drop out of read. | **HIGH** | NB2 edit |
| **#2** | Wet-floor specular on plaza — pooled-water reflections on cobblestone between pillars carrying inverted lantern-string streaks (the literal "Rainline" cue is missing). Risk: keep painterly, brush-broken, not crisp SaaS-render. | **HIGH** | NB2 edit |
| **#3** | Desaturate CRT cyan — two salvage screens (mid-left balcony, mid-right shopfront) currently fight the warm chord. Pull ~40% toward mint `#84f7d5`, drop value 15%. Risk: keep flicker hint so they don't lose "salvage tech" beat. | MED | NB2 edit |
| **#4** | Amplify verdigris streaks descending from brass bearing rings on both iron pillars at human-architectural height — currently barely registering. Risk: keep them gravity-pulled verticals only, not graffiti. | MED | NB2 edit |
| #5 | Dust motes in the diagonal warm beam (~20 motes max). Risk: video-game-bloom drift. | LOW | NB2 edit |
| #6 | Sharpen brass-bearing specular (3-5 pinpoints per ring, cap at warm-amber not white). Risk: chrome drift. | LOW | NB2 edit |

**Target after v5:** 14+/15 rubric · 21+/25 AAA bar → lock as `hero_gearwell_v1`.

---

## Required reading before drafting v5 prompt

In order, minimum-viable for v5 authorship:

1. `MEMORY.md` (auto-loaded; check `project_gearwell_hero_v1`, `reference_sw_coruscant_moodboard_2026_05_16`, `project_reboot_direction_locked_2026_05_17`, `project_path_b_ngu_scope_reopen_2026_05_17`)
2. `docs/archive/prompts/GEARWELL_HERO_PLATE_V1_NANO_BANANA_2_PROMPT.md` (full v1→v4 iteration history — read so v5 matches the in-chat continuation tone; do NOT relitigate past iterations)
3. **Sections from this handoff:** "Refinement list" above, "Constraints to preserve" below
4. `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md` § Prompt anatomy + 15-point rubric + Common failure modes — invoke via `neon-visual-prompt-author` skill if uncertain on prompt discipline

**Do NOT re-read** `docs/CREATIVE_DIRECTION_2026_05_17.md`, the Claude.ai Design validation HTML, or any other v1.1 reboot research docs — context is bloated, those are already captured here.

---

## Constraints v5 prompt MUST preserve

These came out of v1→v4 iteration AND v4's strengths cited in Claude.ai Design's rubric passes. Do not lose:

- **Painterly identity** — Stardew × Citizen Sleeper × Disco Elysium × Hyper Light Drifter × Norco adjacencies. Hybrid push (cinematic film-still rendering within painterly skeleton) is the v4 lock; don't accidentally pivot to photoreal.
- **Foreground untouched** — village mass, wedged structures, lanterns, lantern strings, crew silhouettes (incl. figure at right CRT counter + two on mid-distance walkway bridge), CRT screens (those are now refinement #3 targets but stay structurally present), route gate, awnings, hanging laundry, copper-tape seams, lacquered wood, condensation pipes.
- **Two foreground iron pillars** with brass bearings (refinement #4 amplifies their verdigris streaks but doesn't remove pillars).
- **Mid-distance hive-city silhouettes** with warm window pinpricks. Tiny figure silhouettes on walkway bridges. Tall improvised pillar/chimney exiting frame top.
- **Drive belts** mid-ground. **Steam plumes** mid-ground.
- **Secondary smaller gear** upper-right.
- **Color chord:** brass / verdigris / iron / amber accent / deep teal/violet depth / paper-white vapor. Refinement #3 fixes the cyan-CRT chord break.
- **Diagonal warm light shaft** upper-right (softened from v3 god-ray). Refinement #5 adds motes to it (low priority, optional v5 inclusion).
- **No visible cavity ceiling** — vertical-infinity-bore read intact.

## Hard rules (project-wide, never violate)

- **No Star Wars references** in any prompt — `feedback_no_star_wars_copy_rule` HARD legal rule. Use principle vocabulary only. SW Coruscant moodboard at `C:\Users\15516\Pictures\Screenshots\` is for human composition reference only — NEVER attach those images to NB2 / Veo / GPT prompts (contamination vector).
- **No "cyberpunk" in public-facing copy** — internal pitch only.
- **No magenta, pure white, chrome, gold, saturated red, coral-as-default-accent** in painted output. Coral is warning-only.

---

## Open decisions after v5

**Don't autonomously resolve these — surface to user when v5 lands.**

1. **Re-validate v5 via Claude.ai Design or eyeball?** User has seen the rubric now; eyeball check + memory-pattern scoring from Claude Code may suffice. Claude.ai Design rate limit is tight; second pass on the same asset may not be needed if v5 visibly hits the gaps.
2. **GPT 5.5 Pro Extended capsule-worthiness audit** — this is the SEPARATE strategic question ("should this be the hero shot we lead Steam capsule with?"). NOT a visual-refinement question. Right tool for that. Do NOT conflate with another visual review pass. Sequence: lock v5 visually first, then run GPT for capsule-worthiness as Q2.
3. **Brief update** — after v5 lock, promote Gearwell palette block into `visuals/CODEX_PROMPT_AUTHOR_BRIEF.md` § Locked palette as a second-register section. Currently the brief locks the OLD Rainline palette only; v1.1 needs Gearwell-register added.
4. **Asset registry** — add `hero_gearwell_v1` to `visuals/ASSET_REGISTRY.md` after lock.
5. **Save the v4 plate canonically** — copy `C:\Users\15516\Downloads\Generated Image May 17, 2026 - 2_29PM (1).jpg` to `visuals/generated/heroes/gearwell_hero_v4.jpg` for posterity, and the v5 final to `gearwell_hero_v1.png`.
6. **Codex greybox slice** — separately, the v1.1 direction's first proof gate is the mechanical greybox (per `docs/CREATIVE_DIRECTION_2026_05_17.md` § Next-Step Proof Gates #1). User had requested a Codex slice spec for that "in parallel" earlier in this session but accepted the hero-plate iteration as the actual parallel work. Greybox spec is still owed if user wants to fire it. Mention only if user asks.

---

## Asset locations (so the new session doesn't hunt)

| Asset | Path |
|---|---|
| v4 NB2 plate image (final iteration) | `C:\Users\15516\Downloads\Generated Image May 17, 2026 - 2_29PM (1).jpg` |
| v3 NB2 plate image (intermediate) | not saved — only in NB2 chat history |
| v2 NB2 plate image (intermediate) | not saved — only in NB2 chat history |
| v1 NB2 plate image (initial) | `C:\Users\15516\Downloads\Generated Image May 17, 2026 - 2_02PM.jpg` |
| Original SVG Gearwell composition | `C:\Users\15516\Downloads\neon_zip_25\Gearwell Hero Composition.html` |
| Claude.ai Design validation artifact | `C:\Users\15516\Downloads\neon_zip_26\Gearwell Hero v4 Critical Review.html` (image path fixed to `review/gearwell_hero_v4.jpg`) |
| SW Coruscant + Silo moodboard (10 refs) | `C:\Users\15516\Pictures\Screenshots\` (2026-05-16 22:46–23:51 cluster) — NEVER attach to AI prompts |
| Full NB2 prompt iteration history (v1→v4) | `docs/archive/prompts/GEARWELL_HERO_PLATE_V1_NANO_BANANA_2_PROMPT.md` |
| Original Claude.ai Design SVG-hero prompt | `docs/archive/prompts/GEARWELL_HERO_COMP_V1_CLAUDE_DESIGN_PROMPT.md` |
| Claude.ai Design validation prompt sent | `docs/archive/prompts/GEARWELL_HERO_PLATE_V4_CLAUDE_DESIGN_VALIDATION_PROMPT.md` |

---

## User feedback patterns observed this session (carry forward)

- **Broken render masked real value.** Claude.ai Design's validation artifact had a broken image path — user opened it and dismissed it with "doesnt look like it did anything lol" before realizing the actual content was substantive. Lesson: when delivering Claude.ai Design artifacts, verify image paths resolve before handing over.
- **"Visually stunned" bar is user's stun bar, not rubric bar.** User accepted v2 as "really like this" but pushed for more cinematic register at v4. The 14/15 rubric threshold is necessary but insufficient — user's emotional threshold is the actual ship gate.
- **Tool-match honesty wins user trust.** User proposed GPT 5.5 Pro Extended for visual refinement; I called the tool mismatch and recommended Claude.ai Design instead. User accepted. Pattern: be honest about tool fit even when user has a preference.
- **Auto mode active.** User in autonomous mode — execute, don't survey. Reserve questions for genuine ambiguity (e.g., where SW reference images live).
- **Painterly-vs-cinematic fork unresolved philosophically.** v4 + Claude.ai Design verdict says preserve painterly. If v5 doesn't hit user's stun bar, the fork resurfaces and becomes a real conversation about brief update + in-game asset register dissonance. Don't autonomously pivot.

---

## Stop criterion for the new session

Draft the v5 NB2 prompt batching refinements #1-4 (and optionally #5, #6 if they fit cleanly without bloating the prompt). Append to the NB2 prompt history doc. Output paste-ready. Stop. Let user run it, paste v5 result, then continue.
