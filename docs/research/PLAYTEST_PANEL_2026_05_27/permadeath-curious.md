# Playtest Verdict — Permadeath Curious
## What Turns Above (2026-05-27)

I am the Permadeath-Curious archetype. I play idle games 6-10 hours per week but only finish them if the run can fail in a way that costs me something real. I quit games that let me undo every decision, have no constraint modes, and where "wrong" choices resolve themselves automatically given enough time.

---

## 1. Verdict

**Bounce.**

WTA is still safety-first at every layer. No permadeath, no ironman flag, no challenge mode with a fail state, no missable content. The Phase 1+2 remediation shipped player-panel clarity improvements, not consequence surfaces. Nothing that addresses the stakes gap has landed.

---

## 2. Honeymoon (first 5 min)

First verb: Hand Crank, resource tick, first Fixer, first route dispatch. The industrial fiction and route-as-expedition framing remain credible. "Sump Salvage Dive — a short crew run below the conveyor" still reads like it could go wrong. It still doesn't. The route always returns. The Fixer never fails to come back. The Phase 1+2 work added a more readable player panel, Works Posture tooltips, and route net-flow previews — all legibility improvements. Legibility is not stakes.

The `NextActionBar` prompts the player toward the correct next move. From a permadeath-curious lens, a game that tells me what to do next is a game that has already decided nothing can go badly wrong.

---

## 3. Day 1 — meaningful consequence layer presence

**What is still the closest thing to a stake:** Route directives (`content.ts:L432-487`) — Survey / Material Haul / Route Proof / Expedition Prep — remain the only real tradeoff surface. Choosing Expedition Prep on a Crown Intake Sounding commits a 54-second window and a large launch cost (light: 70, charge: 50, height: 130, insight: 18 per `content.ts:L396-413`) toward readiness stacks capped at 2 (`content.ts:L489`). That is the narrowest real commit in the build.

**Save-scumming:** Unchanged. `save.ts:L38-44` writes state to localStorage on every call. `save.ts:L83-102` exports a timestamped JSON bundle with checksum. `save.ts:L47-65` reimports any valid bundle. The checksum at L96 verifies integrity, not legitimacy — there is no enforcement preventing reimport of a pre-reset snapshot. A player who is about to fail their first Major Expedition threshold can export before pressing confirm, then reimport if the perk choice was wrong. Nothing in the Phase 1+2 diff changes this.

**Inventory pressure:** `inventoryPressure.ts:L44` — auto-salvage unlocks at 18 items. `inventoryPressure.ts:L65` — "Output remains design-only here: future salvage should feed a Collection Archive before deleting anything." No items are lost in the current build. Inventory is tracked, never consumed. No stakes.

**Conditions/Seals:** The `conditions` field migrates cleanly through `save.ts:L163`. Seals are awarded on Condition completion (`watershed.ts:L163-165` reads `state.conditions.completed`). There is no fail state, no Seal loss, no time-expiry on a Condition attempt. They are slower, guaranteed content — not challenge runs.

---

## 4. Day 7 / long-arc — challenge/ironman lane

**Why I would return:** If Challenge Conditions land with real fail states — a time cap, a resource floor, or a route cap that expires and costs me the Seal opportunity for two Major Expeditions. The roadmap (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md:§5.7`) describes Blackout, No Crank, Heavy Gear, Static Crown, Narrow Rail, Flooded Sump. The vocabulary is right. The implementation is absent.

**The ascension reset:** `engine.ts:L2861-2940` — `ascend()` keeps Cogs, Turns Above, gear, rigs, route memory, automation settings, projects, Workbench, Works Ledger, watershed state, settings, and lifetime counters. Resources reset plus residue starter. This is a soft prestige — fair and clean, consequence-free from my perspective. There is no variant that strips perks, no Cog-debt mode, no option for a harder reset that makes the second run a genuine challenge rather than a compression improvement.

**Watershed:** `watershed.ts:L117-119` — `canCompleteWatershed` requires 2 Major Expeditions, all 4 route families filed, and 2 Condition Seals. This is gated depth, not a risk layer. Watershed resets resources and current active state (`watershed.ts:L101-103`) but keeps Cogs, Turns Above, gear, rigs, route records, Route Memory, Workbench mastery, and Seals (`watershed.ts:L98-99`). Same soft-prestige contract, second layer.

**Above Engine:** `aboveEngineSpike.ts:L30-110` is a numeric proof that 1e420-scale resources serialize without JSON overflow. It is infrastructure for future BigNumber content, not a risk layer. No stakes surface.

**Automation composer:** `automationComposer.ts:L16-104` — four rows: Route Loop, Refinery Max Rate, Auto-Patrol, Workbench Rules. All are opt-in convenience toggles. A "no automation" constraint run is conceptually possible — just don't enable them — but there is no enforcement, no scoring bonus, no Seal reward for the constraint. The game does not know you refused automation.

---

## 5. Cross-archetype conflicts (you vs cottage-idler/loss-averse)

Direct conflict. The cottage-idler archetype and the loss-averse archetype are the design's primary retention targets. Every safety rail WTA has installed — the NextActionBar, the dark-pattern audit's irreversible-state warning (`darkPatternAudit.ts:L81-88`), the Route Memory primer warning before reset, the auto-salvage protection classes in `inventoryPressure.ts:L81-89` — is correct design for them and is incompatible with my archetype's requirements. The dev is not failing here; they are consciously prioritizing safety-first design. The honest read is that my archetype is a secondary audience at best.

The one viable coexistence path: a separate hardcore save slot. Cottage-idlers play the normal mode. I opt into ironman. No shared state, no forced consequence on them. This is the standard industry pattern (Diablo II Hardcore, Path of Exile Hardcore leagues). It requires a `state.mode` flag, a gate in `ascend()`, and a disabled export path — not a redesign of the base game.

---

## 6. Recommended next move

**If the dev wants to convert this archetype before Steam EA:**

Priority 1: Ironman save flag. New-game-only toggle. `state.mode: "normal" | "ironman"`. In ironman, `buildSaveExportBundle` (`save.ts:L83`) is disabled. `ascend()` (`engine.ts:L2861`) checks mode: if thresholds are not met, resources reset but also dock 1 Cog from the Cog pool (or wipe a perk). If Cogs reach zero, the run ends and a post-mortem export is generated. Scope: one small slice, one new save-schema field, two gate checks.

Priority 2: Condition fail states. Add `failCondition` to the Condition definition — a time cap in Major Expedition cycles, or a resource floor. If breached, the Seal is not awarded and the Condition enters a cooldown. This transforms existing Conditions from guaranteed-slower-content into actual challenge runs.

Neither requires touching the base-game experience for cozy players.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (`docs/research/PLAYTEST_PANEL_2026_05_26/permadeath-curious.md:L9`):

> **Bounce.**

**Held. No movement.**

The Phase 1+2 remediation delivered player-panel legibility, route net-flow previews, Works Posture tooltips, and session signal improvements. These are quality-of-life improvements for existing archetypes. None of the changes that would move the permadeath-curious needle landed:

- No ironman/hardcore mode flag in `save.ts`, `engine.ts`, or the type contracts.
- No challenge-mode fail states in `routeConditions.ts` or the Conditions schema.
- No time-limited or window-closing content anywhere in the content registry.
- `inventoryPressure.ts` still reads "design-only" at L65 — no real item loss.
- `buildSaveExportBundle` (`save.ts:L83`) still produces freely reimportable snapshots.

The file:line change that would have moved me: a `mode: "ironman"` field added to `GameState` in `types.ts`, or a `failState` definition added to the Conditions schema in `content.ts`. Neither exists. Verdict holds at Bounce.
