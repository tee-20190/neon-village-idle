# Playtest Verdict — Permadeath-Curious

I am the Permadeath-Curious archetype. I play idle games 6-10 hours per week but only finish them if the run can fail in a way that costs me something real. I quit games that let me undo every decision, that have no constraint modes, and where "wrong" choices resolve themselves automatically given enough time.

---

## 1. Verdict

**Bounce.**

WTA has no permadeath, no challenge modes, no constraint runs, and no missable content in the current build. Every choice is reversible or auto-corrects through the next reset. The game is safety-first at every layer examined.

---

## 2. Honeymoon (first 5 min)

Opening feel: tap the Hand Crank, hire a Fixer, run the first route. The industrial fiction and the route-as-expedition framing are genuinely interesting. "Sump Salvage Dive — a short crew run below the conveyor" reads like it could go wrong. It doesn't. The route always returns. The Fixer always comes back. Nothing is at risk.

Within the first five minutes I am looking for: is there a "this run" framing? Is there a hardcore toggle? Is there a mode where a bad call at the refinery allocation could cost me? The answer to all three is no, and the UI's "next action bar" actively removes the ambiguity that makes stakes feel real. I am told what to do. I follow the instructions. Nobody gets hurt.

---

## 3. Day 1 (first session, ~60 min)

**What might hook me:** The route directive system (`content.ts` L432-487) offers four stances — Survey, Material Haul, Route Proof, Expedition Prep. These are real tradeoffs. Choosing Expedition Prep caps my readiness stacks (ROUTE_READINESS_CAP = 2, `content.ts` L489) and is consumed by Major Expedition, so there is a small commit moment: I spend a launch window building readiness rather than farming material. That is the closest thing to a meaningful stake in the current build.

**What bores me:** The save system (`save.ts` L38-75) writes to a single localStorage key on every state change. There is no ironman flag, no separate save slot for a "true run," no flag that would lock the export or prevent reloading a prior state. `buildSaveExportBundle` at L83-102 lets me export a timestamped JSON, reload it after a bad Major Expedition, and recover exactly. This is save-scumming by design. The checksum at L96 is cosmetic — it checks integrity, not legitimacy. Nothing stops me importing yesterday's pre-reset export.

**Inventory pressure** (`inventoryPressure.ts`): crowded at 12, pressure at 18, auto-salvage unlocks at 18. The "output remains design-only here" note at L65 confirms no real inventory loss yet — the spec says future salvage should "feed a Collection Archive before deleting anything." Inventory is tracked, never lost. No stakes.

---

## 4. Day 7

**Why I would come back:** If Challenge Conditions land. The gamemap doc (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §5.7, §Phase 5) describes exactly the surfaces I want:

- Blackout (Light production cut), No Crank (manual disabled), Heavy Gear (route costs up), Static Crown (Workbench signals unstable), Narrow Rail (one route family only), Flooded Sump (costs escalate on repeats).
- Seal rewards tied to challenge completion — permanent relief that is earned not bought.
- Challenge readiness forecast and expected-time disclosure.

This is the stakes layer I play for. If it ships with real teeth — not just a slower run with a guaranteed finish — I would return. But it is Phase 5 on a roadmap that has not completed Phase 0's first-cycle pacing validation. Estimated arrival relative to my Day 7: not there yet.

**Why I drop it:** No hardcore flag, nothing missable, every mistake self-heals through prestige. After the first Major Expedition I see: Cogs, Perks, Turns Above, gear and rigs, Route Memory, Workbench mastery, Rail XP, Residue, Atlas clues all kept. Resources reset. This is a soft prestige — clean and fair by cozy standards, consequence-free by mine. There is no Ascension variant that strips perks, no "Cog-debt" mode that makes the second run harder instead of easier. The ascension system (`aboveEngineSpike.ts`) is a numeric proof of BigNumber math, not a risk layer. It tests whether 1e420 resources serialize without overflow. Stakes-free.

---

## 5. Top 3 Concerns

**5.1 No challenge mode surface anywhere in the current codebase.**

`content.ts` contains jobs, upgrades, recipes, routes, projects, rigs, tokens, mods, and ascension perks. Search any of them for "challenge," "hardcore," "ironman," "constraint," or "no-automation": absent. `automationComposer.ts` lists four automation rows (`deriveAutomationComposerRows`, L16): Route Loop, Refinery Max Rate, Auto-Patrol, Workbench Rules. All are opt-in conveniences. A "no automation" challenge run is plausible as a concept but has zero enforcement surface. The player can simply not toggle them. No game-enforced mode, no reward for the constraint.

**5.2 Save-scumming is structurally permitted.**

`save.ts` L68-75: `clearSave()` wipes the slot. L83-102: `buildSaveExportBundle` lets the player snapshot state at will. `loadState()` at L47-65 migrates any valid export back. Single save slot means no separation between a "true" run and a practice run. A hardcore idle player typically expects: single file, no export while alive, export only on permadeath. WTA has none of those constraints. The schema version field (`v`, L156) and checksum (L94-102) are migration tools, not integrity enforcement.

**5.3 Trust/identity layer has no loss surface.**

`trust.ts` exposes allocation grammar rows, formula source rows, and save trust rows (`deriveSaveTrustRows`, L84-103). All three are informational: "here is how your resources work, here is how your save works." Trust cannot be lost. `operatorIdentity.ts` derives callsign, rig frame, route kit memory, and Workshop footprint from current state (`deriveOperatorFrameIdentity`, L10-47). Identity deepens with play but cannot be damaged. The named Operator exists as a cosmetic layer. No faction, no allegiance, no choice that closes a branch.

---

## 6. What Would Convert Me

Two surfaces would flip my verdict, in priority order:

**6a. A hardcore/ironman save mode with a real contract.**

Mechanic: toggle at new-game-only, stored as `state.mode = "ironman"`. On Major Expedition: if thresholds are not met, the run fails — resources reset but Cogs and Route Memory are also wiped (or docked by a fixed penalty). Export disabled while alive; export allowed only on death, as a post-mortem. This is one `GameState` flag, a gate in the `ascend` action, and a disabled export button. Scope is one small slice.

**6b. Challenge Conditions that ship with a fail state, not just a slower finish.**

The roadmap §5.7 conditions are framed as "route or cycle" constraints. Right now they are described as permanent relief vending machines: you attempt Blackout, you finish it eventually, you get a Light automation rule. That is not a stake — that is a grind. What I need: if the Condition fails (time limit, route cap, resource floor breached), the Seal is not awarded and the Condition cooldowns. One failed Blackout run that costs me a Seal opportunity for two Major Expeditions is more interesting than ten guaranteed slower runs.

Neither requires a new game mode. Both require the design to treat consequence as a feature, not a bug. The gamemap doc shows the vocabulary is present (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §5.7). The implementation does not exist yet.

---

## Evidence Summary

**Permadeath / hardcore mode:** Absent. No mode flag in `content.ts`, `save.ts`, or `engine.ts`. No ironman toggle anywhere in the type contracts.

**Constraint runs / challenge modes:** Specified in `WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §5.7 and scheduled for Phase 5. Zero challenge-mode code ships in the current build. The Conditions system (`routeConditions.ts`) exists but enforces unlocks, not run-ending failure states.

**Can the player permanently lose anything?** No. The Major Expedition kept list (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §5.4) preserves Cogs, Turns Above, gear, rigs, Route Memory, Workbench mastery, Rail XP, Residue, and Atlas clues. Resources reset; identity does not.

**Save-scumming possible?** Yes. Single localStorage slot. `buildSaveExportBundle` (`save.ts` L83-102) produces a timestamped JSON the player can reimport at will. Checksum is integrity verification, not a lock against deliberate reloads.

**Missable content:** None observed. Every route unlocks by resource threshold or prior-route proof count, not by time windows. Content does not close.

**Dev interest in stakes:** Present at the design level — Conditions and Seals are authored with real vocabulary (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §5.7). Current execution posture is safety-first: every Condition is described as awarding permanent relief after completion, with no fail state defined.

The design is honest about what it is: a cozy NGU-depth optimizer. It treats softness as a feature. For my archetype, that is the correct read — and the correct reason to bounce.
