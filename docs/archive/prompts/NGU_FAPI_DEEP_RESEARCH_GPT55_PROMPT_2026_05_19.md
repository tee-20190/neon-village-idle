# GPT 5.5 Pro Extended Deep Research Prompt - NGU/FAPI Mechanics Path

Paste the block below into GPT 5.5 Pro Extended with Deep Research enabled and the project's main GitHub repo connector enabled.

Important preflight: GPT's repo connector reads `main`, not this local dirty tree. Before running this, make sure the current B4b Charge Interlock Proof is committed and pushed to `main`, or paste a short note that local repo truth says B4b is shipped/pass with first-class `charge`, save schema v27, Light -> Charge minting through Major Expedition, and a Workshop/Gearwell bank-vs-spend route-memory catalyst. If GPT cannot find B4b on `main`, it must stop and say the repo is stale for this research question.

---

```text
You are GPT 5.5 Pro Extended running Deep Research with read-only access to the main GitHub repo for the game project internally called Neon Village and publicly titled What Turns Above.

This is a high-stakes product/game-design research assignment. Your output will determine the next NGU-depth path for the project. Treat this as a board-level mechanical architecture decision, not a casual idle-game brainstorming pass.

Core question: How should What Turns Above evolve from its current B-series soft-cap/Charge proofs into a genuinely satisfying NGU/FAPI-class numbers-go-up engine, without copying either game, without adding combat, and without bloating the project into an unshippable mess?

==================================================
NON-NEGOTIABLE LEGAL AND ETHICAL BOUNDARY
==================================================

Do not decompile, scrape protected game code, use leaked source, or infer hidden implementation details from anything non-public. Use only public sources: official game descriptions, Steam pages, public wikis, public guides, public patch notes, public dev posts, public interviews, public reviews, and public player discourse. Cite sources.

You may analyze formula families and mechanical roles, but do not recommend copying NGU Idle or Farmer Against Potatoes Idle formulas, constants, names, content structure, UI layout, joke style, or progression sequence. The output must translate design principles into original What Turns Above mechanics.

For every borrowed insight, separate: observed public mechanic; why this creates satisfying numbers-go-up feel; what we must not copy; original What Turns Above translation. If you cannot answer something from public evidence, say so.

==================================================
STEP 0 - REPO GROUNDING BEFORE WEB RESEARCH
==================================================

Read the repo first. Do not answer from idle-game priors before checking source.

Required docs: `AGENTS.md`; `docs/INDEX.md`; `docs/AI_TEAM_OPERATING_MODEL.md`; `docs/CODEX_EXECUTION_CONTRACT.md`; `docs/STEAM_VISION.md`; `docs/PHASE_1_PLAN.md`; `docs/CREATIVE_DIRECTION_2026_05_17.md`; `docs/research/NUMBER_SCALE_PATH_B_DECISION_2026_05_17.md`; `docs/research/PATH_B_RECONSULT_2026_05_19.md`; `docs/slices/SLICE_B1_GEARWELL_NGU_GREYBOX.md`; `docs/slices/SLICE_B2_PUMPHOUSE_STEAM_INTERLOCK.md`; `docs/slices/SLICE_B3_SOFT_CAP_BRIDGE_PROOF.md`; `docs/slices/SLICE_B3_FOLLOWUP_LEGIBILITY_CLEANUP.md`; `docs/slices/SLICE_B4A_SOFT_CAP_ESCAPE_PROOF.md`; `docs/slices/SLICE_B4B_CHARGE_INTERLOCK_PROOF.md`.

Required source surfaces: `src/sim/types.ts`; `src/sim/state.ts`; `src/sim/core.ts`; `src/sim/production.ts`; `src/sim/finiteCap.ts`; `src/sim/lightSoftCap.ts`; `src/sim/majorExpedition.ts`; `src/sim/gearwellEquipment.ts`; `src/sim/pumphouse.ts`; `src/sim/b4aEscapeProof.ts`; `src/sim/b4bChargeInterlock.ts`; `src/sim/balanceSimulation.ts`; `src/sim/save.ts`; `src/sim/saveVersion.ts`; `src/ui/CommandConsole.tsx`; `src/ui/PrestigePanel.tsx`; `src/ui/format.ts`. Also inspect nearby tests for soft-cap, Charge, save/load migration, finite caps, command console, prestige preview, and balance simulation.

Preflight stop rule: If `docs/INDEX.md` or the B4b spec on `main` does not show B4b as shipped/pass, state that the connected GitHub repo is stale for this research task and stop after listing exactly what context you need. Do not produce a final NGU path from a pre-B4b repo snapshot.

Repo-grounded diagnosis must answer: what mechanics are real in source, not just docs; what is still vocabulary without density; which current formulas or systems likely make the NGU feel weak; which shipped choices are worth preserving; which constraints are live: no combat, no weapons, no backend/accounts/cloud, menu-heavy React ledger, ambient Gearwell/The Works backdrop, sim-authoritative TypeScript core, narrow slice specs, legal no-copy boundaries.

==================================================
PROJECT CONTEXT TO HONOR
==================================================

The game is What Turns Above. Neon Village is an internal codename.

Current locked direction: browser/Steam idle-simulation game; menu-heavy NGU-style optimizer surface; ambient Gearwell/The Works visual backdrop; vertical mystery shell where the player begins in The Works at the bottom of The Gearwell and ascends through named tiers; idle-game depth is paramount; visuals reinforce progression, not replace it.

Path B reopened NGU-tier depth on 2026-05-17. In scope through narrow specs: non-combat equipment/loadouts, BigNumber-scale investigation, automation scripting, deep challenge layers, additional optimizer resources. Out of scope unless explicitly reopened: combat, combat equipment, weapons, large world map, many NPCs, relationship systems, market simulation, backend, accounts, cloud saves, Steam integration, multiplayer.

Current B-series trajectory: B1 Gearwell greybox with dual-layer gauges/ledger and one equipment slot; B2 Pumphouse Steam interlock; B3 Light soft-cap bridge; B4a numerical soft-cap escape through existing Major Expedition/routeMemory; B4b first-class Charge interlock, Light -> Charge minting, bank-vs-spend route-memory catalyst, two-run simulator proof.

The question now is not "can we add one more row to the ledger?" The question is how to make the next 50 to 200 hours of optimizer play feel legitimately deep.

==================================================
DEEP RESEARCH SCOPE
==================================================

Primary public comparators: NGU Idle; Farmer Against Potatoes Idle / FAPI.

Secondary comparators only where useful: Antimatter Dimensions; Realm Grinder; Trimps; Idle Loops; Melvor Idle; Cookie Clicker; Idle Slayer.

For NGU Idle, research public mechanics such as rebirth/number pressure, boss/adventure/equipment loops, energy/magic/resource allocation, speed/power/cap/bar style properties, basic training, augments, time machine, blood magic, NGU, beards, yggdrasil, wishes, hacks, cards, quests, titans, ITOPOD, drop anticipation, loadouts, challenge structure and permanent rewards, offline/online tradeoffs, UI/automation unlocks that reduce solved friction, and where players report satisfaction or burnout.

For FAPI, research public mechanics such as potatoes/skulls/class XP/reincarnation/ascension loops, equipment rating/bonuses/sets/item-rating math families, classes/talents, pets, expeditions, worms/farming, cow factory, residue, reincarnation points, ascension milestones, automation/preservation unlocks, challenges and constraint rewards, collection/loadout anticipation, and where players report satisfaction or burnout.

Do not get lost cataloging every system. Extract the mechanical grammar: what resets; what persists; what grows linearly, exponentially, logarithmically, by root, by softcap, by milestone, or by multiplicative stacking; what the player actively chooses; what the player waits on; what unlocks automation; what creates "one more run" pressure; what creates "I need a spreadsheet/loadout" pressure; what causes fatigue.

==================================================
KEY RESEARCH QUESTIONS
==================================================

Answer all of these.

1. Current-state honesty: Does the current B1-B4b stack, as seen on `main`, create a credible foundation for NGU/FAPI-class progression, or is it still mostly a proof scaffold?
2. Feel diagnosis: Why might the current NGU layer "not feel good enough"? Classify reasons into curve shape, reset cadence, insufficient knobs, weak loadouts, too few persistent axes, shallow automation, insufficient challenge pressure, insufficient probabilistic anticipation, UI explanation, or other.
3. NGU mechanical essence: Which NGU Idle mechanics matter because of the feeling they create, not because of exact formula? What are the top 10 transferable principles?
4. FAPI mechanical essence: Which FAPI mechanics matter because of the feeling they create? What are the top 10 transferable principles?
5. Translation: What is the original What Turns Above version of those principles inside The Works/Gearwell fiction, without copying terms, formulas, or structure?
6. 50-hour model: What should the first 50 hours of progression contain? Name resource axes, reset loops, equipment/loadout knobs, automation unlocks, challenge gates, and player-facing decisions.
7. 200-hour model: What should exist by the 200-hour mark if the game is serious about NGU-tier depth? Be specific but production-realistic.
8. BigNumber decision: Should the project adopt Decimal/BigNumber soon, continue with ordinary JS numbers plus bounded soft-caps, or define a hybrid transition point? Give a hard recommendation and the exact evidence that would change your mind.
9. Next slice: What should B5 be: equipment multi-slot, Lore as ResourceId, automation scripting, challenges, deeper Charge, BigNumber prep, or something else? Recommend one next slice and explain why it beats alternatives.
10. Sequence: Propose a B5-B12 sequence that moves from current repo truth to real NGU/FAPI feel. Each slice must have purpose, acceptance criteria, tests/proofs, and explicit out-of-scope firewall.
11. Math: Propose original formula families for What Turns Above. Use symbolic formulas and tuning targets, not copied constants. Include cost growth, reward growth, softcaps, reset rewards, equipment stat rolls, loadout scoring, automation unlock thresholds, and challenge reward scaling.
12. UI: How should the React command-console/ledger expose this without becoming unreadable? What belongs in glance gauges, ledger rows, loadout panels, challenge panels, automation editor, and prestige preview?
13. Tests/proof: What simulator tests and browser proof should Codex require before accepting each system? Include deterministic counterfactuals, save/load migrations, no-NaN/no-Infinity checks, and player-facing preview equality-fail rules.
14. Kill criteria: What would prove that the proposed NGU path is wrong and should be changed? Name measurable failure conditions.

==================================================
OUTPUT FORMAT
==================================================

Use this exact structure.

## 1. Executive Verdict
Give a blunt verdict: current foundation grade A/B/C/D/F; does current B4b-era repo honestly feel NGU/FAPI-class yet, yes/no; recommended next path in one sentence; recommended B5 slice in one sentence; BigNumber recommendation in one sentence; confidence 1-10.

## 2. Repo Truth Audit
Ground in file references. Separate real shipped mechanics, docs promises not yet backed by mechanics, current mathematical weak spots, current strengths worth preserving, and stale/conflicting docs or rules. Use repo paths and line references where GitHub exposes them.

## 3. NGU Idle Mechanics Deconstruction
Table columns: public mechanic; public source citation; what feeling it creates; curve family/progression grammar; what must not be copied; what principle transfers to What Turns Above.

## 4. FAPI Mechanics Deconstruction
Same table columns as section 3.

## 5. Transferable Mechanical Principles
Rank the top 15 principles across NGU and FAPI. Each entry: principle name; why it matters; example public evidence; What Turns Above translation; risk if implemented badly.

## 6. Diagnosis: Why Our Current NGU Feel Is Weak
No politeness. Be precise. Tie each weakness to repo evidence or public comp evidence. Distinguish missing system from bad formula from bad UI explanation from insufficient playtest data.

## 7. Original What Turns Above NGU Model
Design an original mechanical model with core resource families, persistent attributes, reset layers, equipment/loadout structure, automation structure, challenge structure, long-count/tier ascension structure, and fiction mapping to The Works/Gearwell without copying NGU/FAPI nouns. Name concrete systems and the player decisions they create.

## 8. 50-Hour Progression Model
Timeline bands: 0-15 minutes; 15-60 minutes; 1-3 hours; 3-10 hours; 10-25 hours; 25-50 hours. For each: new system introduced; player decision unlocked; main number pressure; reset/persistence change; expected automation relief; UI surface needed; failure risk.

## 9. 200-Hour Progression Model
Timeline bands: 50-100 hours; 100-200 hours; beyond 200 hours. Be production-realistic. Do not propose ten huge systems if three deep systems would carry better.

## 10. Mathematical Architecture
Propose original symbolic formula families, not copied source formulas. Include resource production, soft-cap compression, reset reward, Charge-like secondary resource reward, future Lore-like knowledge resource, equipment roll generation, equipment score/loadout score, set or synergy bonuses if recommended, automation script capacity/cost, challenge reward scaling, and BigNumber transition threshold if recommended. For each: purpose; variables; example shape; tuning target; why it will feel good; how to test it; red flags.

## 11. BigNumber / Decimal Decision
Pick one: do not migrate yet; prep now and migrate later; migrate now. Defend with current repo impact, save schema impact, formatter impact, balance simulator impact, player-facing benefit, implementation risk, and exact gate that triggers migration.

## 12. B5-B12 Roadmap
Give a ranked slice sequence. For each slice: name; purpose; in scope; out of scope; files likely touched; tests/proof required; acceptance criteria; why this slice now; failure mode it prevents. The first slice must be detailed enough that Codex can turn it into a slice spec without another strategy session.

## 13. UI/UX Implications
Explain how the player sees and understands deeper math across command console, Workshop/Gearwell ledger, equipment/loadout screen, automation screen, challenge screen, prestige preview, save/load/offline report. Call out any current UI that will collapse under deeper systems.

## 14. Test And Simulator Contract
Define the proof ladder Codex should require for the next 3-5 slices: targeted Vitest, full test suite, balance simulator metrics, deterministic counterfactuals, save migration tests, browser proof, visual/ledger proof if applicable, and no-copy/legal design checks.

## 15. Redlines / Kill Criteria
List hard stop conditions, including UI-only fake complexity, copied mechanics/formulas/content, combat drift, symmetric resource feedback loops that explode, BigNumber migration without player-facing payoff, automation before there is enough to automate, challenges before there are enough axes to constrain, too many resources without meaningful choices, and unreachable midgame reward timing.

## 16. Final Recommendation
One page. No hedging. Give the next exact move, what to tell Codex, what to defer, what to ask Claude/Opus to review, what to playtest manually, and what evidence would overturn your recommendation.

==================================================
STYLE REQUIREMENTS
==================================================

Be direct and evidence-first. The project owner wants blunt truth. If current mechanics are still weak, say so. If the Path B promise is overclaiming, say so. If the right answer is "do not migrate BigNumber yet," say so. If the right answer is "stop adding resources and make loadout math real," say so.

Avoid generic idle-game advice. Every recommendation must connect to public NGU/FAPI evidence, current repo evidence, production constraints, or a concrete test/proof.

Do not write code. Do not draft art prompts. Do not propose combat. Do not optimize for a short answer. This should be a deep, decision-grade report.

Begin now.
```

---

## Handoff Block

- TOOL: GPT 5.5 Pro Extended Deep Research with main GitHub repo connector.
- EXPECTED RUNTIME: 45-120 minutes.
- SELF-GRADE: 9/10. The prompt forces repo grounding, public-source citations, no-copy boundaries, a BigNumber decision, a B5-B12 roadmap, and Codex-verifiable proof gates.
- PREDICTED FAILURE MODE: GPT reads stale `main` before B4b is pushed and gives a pre-Charge recommendation. The preflight stop rule is designed to catch this.
- WHAT TO DO WITH OUTPUT: paste the full report back into Codex. Codex should adjudicate against current local repo truth, then write either `docs/research/NGU_FAPI_MECHANICS_DECONSTRUCTION_2026_05_19.md` or a B5 slice spec.
