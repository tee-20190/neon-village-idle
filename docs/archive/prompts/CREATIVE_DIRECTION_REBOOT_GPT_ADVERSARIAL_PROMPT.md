# GPT 5.5 Pro Extended — Adversarial Pass on Creative Direction Reboot

Paste the block below into GPT 5.5 Pro Extended. Direction lock is now on `main` at `docs/CREATIVE_DIRECTION_2026_05_17.md`. GPT reads main — do not paste file contents, only reference paths.

---

```text
You are a senior indie-game strategy analyst and risk reviewer with deep familiarity with the idle-game and cozy-game Steam markets. You have read-only access to the Neon Village repo via the main branch.

Your job is adversarial. The project owner just locked a major creative-direction reboot. Default posture: assume this direction will fail. Prove why. Then recommend what to harden, what to kill, or whether to ship as-is.

This is NOT a polish or validation pass. The cost of catching a flaw now is one Pro Extended pass. The cost of catching a flaw after Codex builds the first Gearwell-register flagship is days of wasted asset and engineering work. Be ruthless.

==================================================
REPO PATHS TO READ
==================================================

Primary (the lock you are critiquing):
- docs/CREATIVE_DIRECTION_2026_05_17.md

Supporting context (read before forming critique):
- docs/STEAM_VISION.md (current Steam positioning, strategy hub)
- docs/INDEX.md (canonical orientation; see the new entry for the direction lock)
- docs/PHASE_1_PLAN.md (slice sequencer; what was shipped under old direction)
- docs/HYBRID_ROADMAP_2026_05_07.md (Drops + Companions roadmap, slices 0.14–0.23, all shipped)
- docs/HUB_VISUAL_DESIGN_DIRECTION.md (the now-SUPERSEDED prior visual lock)
- docs/CODEX_EXECUTION_CONTRACT.md (production reality, proof gates)
- docs/AI_TEAM_OPERATING_MODEL.md (peer-AI roles)
- AGENTS.md, CLAUDE.md (operational rules, scope exclusions)
- docs/research/MARKET_SCAN_2026_05.md (cozy-idle market context from May 2026)
- docs/research/UNUSED_VISUAL_AUDIO_AUDIT_2026_05_11.md (current asset inventory)
- docs/archive/prompts/CREATIVE_DIRECTION_REBOOT_CLAUDE_DESIGN_PROMPT.md (the prompt that produced the reboot artifacts)
- docs/archive/prompts/MECHANISM_NOUN_GPT_RESEARCH_PROMPT.md (your prior noun-naming brief, for context on how the Gearwell name was chosen)

If you cannot find a referenced path, flag it and continue — do not invent its contents.

==================================================
THE DIRECTION UNDER CRITIQUE (summary — full text on main)
==================================================

The reboot replaces "cozy rainy neon village" with: "Neon Village is a patched-together Kowloon-dense neighborhood wedged inside The Gearwell — a vertical cavity at the bottom of a colossal still-running manufactured whole no one alive built and no one alive understands."

Three-audience fusion thesis: NGU optimizer + cozy chill player + Cell-to-Singularity cosmic-awe player all served on the same screen.

NGU is paramount. Visuals never replace mechanics.

Two-tier nomenclature: The Gearwell (proper noun for starting slums tier); the colossal whole intentionally unnamed in-fiction (preserves cosmic mystery).

Journey gradient: dense Kowloon interior → mid-game thresholds → late-game vast far-reaches.

Star Wars is reference by principle only (lived-in worlds, huge horizons, distinct silhouettes, home base on edge of mythic scale). Hard legal rule: zero SW copying. Kowloon Walled City is the density-genre reference. Cell to Singularity is the cosmic-awe register reference.

Full detail on main at docs/CREATIVE_DIRECTION_2026_05_17.md.

==================================================
CRITIQUE CRITERIA
==================================================

Attack the direction across these vectors. For each, you must produce a concrete risk OR explicitly say "this vector does not apply / direction is sound here." Do not skip vectors.

1. SCOPE RISK — does this expand scope beyond what a solo dev + AI team can ship by Steam EA mid-2027? Compare to the locked Phase 1 + Hybrid Roadmap.
2. MECHANICAL FEASIBILITY — can "diegetic gauges as stat sheet" actually be built and stay legible past 6 resources × 5 automation tiers × 3 prestige scopes? Does the gauge-as-UI thesis break down in practice?
3. AUDIENCE-FUSION PLAUSIBILITY — can NGU optimizer + cozy + cosmic-awe really coexist same-screen, or does serving three populations dilute each? Cite competing games where this was attempted and outcomes.
4. MARKET POSITIONING — does "Kowloon-density inside unnamed mechanism" stand out in Steam's cozy-idle lane (per docs/research/MARKET_SCAN_2026_05.md), or get categorized poorly and miss its audience? What store tag set works for this?
5. IP / TRADEMARK RISK — Kowloon imagery is widely mined (Blade Runner, Akira, Ghost in the Shell, Cyberpunk 2077, Stray). What's the actual differentiation? Is "still-running unknowable machine" too close to Half-Life, BioShock, Subnautica, Outer Wilds, or other major IPs?
6. PRODUCTION EFFORT — Phaser + React + solo-dev + Codex/Gemini/Veo stack. Can this render vertical-Kowloon density + slow-rotating distant gears at sufficient frame rate without performance issues? What's the asset-payload risk?
7. BRAND TRANSITION — existing shipped flagship artifacts (Rainline Plate v1, Companion Habitat v1, Atlas v1, etc.) are anchored to cozy-rainy register. Does the reboot lose existing audience or create messaging chaos? What's the comms plan?
8. MYSTERY-ENGINE RISK — "unnamed colossal whole" as long-tail engine. Does this actually carry multi-year retention, or does the lack of payoff disappoint NGU players who want every system explained eventually? Cite idle games with successful or failed mystery-driven retention.
9. NGU SPINE CREDIBILITY — does the locked NGU spine (Light/Salvage/Steam/Charge/Time/Lore, T1-T5 automation, local/tier/long-count prestige) actually satisfy a veteran NGU Idle / Cell to Singularity / Antimatter Dimensions / Trimps player? Or is this surface-level NGU language without the actual mechanical depth?
10. "JOURNEY IS THE REWARD" CLAIM — does this hold up? Or does the journey require so much progression-time that the visual reward never lands for most players who churn before mid-game?

==================================================
OUTPUT FORMAT
==================================================

1. **Top 5 risks ranked by severity × likelihood.** For each:
   - What the risk is (1-2 sentences)
   - Why it's real (evidence: cite repo paths, comparable games, market data)
   - How to mitigate (concrete change to the doc) OR how to kill the direction (what the alternative is)

2. **Vector-by-vector findings.** One paragraph per vector (1-10 above). If a vector is genuinely fine, say so explicitly with reasoning — don't manufacture critiques.

3. **Hidden risks.** Anything not in the criteria list that you noticed during repo read. Free-form.

4. **Final verdict.** One of:
   - SHIP AS IS (direction is sound; proceed to flagship hero comp)
   - REVISE FIRST (specific changes named; small effort)
   - RECONSIDER (fundamental flaw; redo the lock conversation)

   With confidence rating 1-10 and a one-paragraph defense of the verdict.

==================================================
STOP CRITERION
==================================================

Stop when you have produced top-5 ranked risks + vector findings + hidden-risk addendum + final verdict. Do NOT iterate further. Do NOT propose alternative creative directions unless the verdict is RECONSIDER.

==================================================
FALLBACK
==================================================

If after honest critique the direction is actually sound, SAY SO with evidence. Do not manufacture risks to fill the output template. A verdict of "SHIP AS IS" with strong defense is more useful than five weak risks padded out for show.

If you cannot find a referenced repo path, flag the missing path and continue with what you can read. Do not invent content.

Now begin.
```

---

## Handoff Block

- TOOL: GPT 5.5 Pro Extended (deep research mode OR standard chat — deep research recommended for the comparable-games evidence on vectors 3/5/8/9)
- EXPECTED RUNTIME: 30-60 min deep research; 10-20 min standard chat
- SELF-GRADE: 9/10 predicted (explicit adversarial framing, forced vector-by-vector coverage, evidence-required mitigations, honest-fallback rule prevents manufactured risks)
- PREDICTED FAILURE MODE: GPT pattern-matches to "this is a solid creative direction" and produces five weak risks because it's primed to be helpful. The fallback rule + "default posture: assume this will fail" framing mitigates but watch the output for sycophancy.
- WHAT TO DO WITH OUTPUT: paste back in chat. I'll triage the risks against the lock — accept genuine hardening, push back on weak critiques, escalate any RECONSIDER verdict to a fresh lock conversation.
