# Playtest Verdict — Theorycrafter
## What Turns Above (2026-05-27)

I am the Theorycrafter. I play idle games 10-15 hours/week. I quit games where every player converges on the same strategy within a week, where there is nothing to argue about, and where the optimization space is too narrow for a Discord server to stay alive past month one.

---

## 1. Verdict

**Stay — flag on automation content depth, held from 2026-05-26.**

The Phase 1+2 remediation adds meaningful player-facing data surfaces (`playerPanelPhase2.ts`, `sessionSignals.ts`) without adding new optimization axes. Community potential is unchanged: the route feed graph, condition seals, and ascension perk choices are still the real discourse surfaces, and the gaps called out yesterday (2 automation rules, 5 conditions) remain unfilled.

---

## 2. Honeymoon (first 5 min)

What activates the theorycrafter antenna immediately:

**Route net-flow preview per launch** (`playerPanelPhase2.ts:172-207`) is now visible before dispatch — cost, generated-during-route, reward-on-return, and net delta per resource. This is theorycraft fuel. The moment a player can see "Sump Dive returns +2.4 Power net after launch cost" they start comparing routes on a spreadsheet level before they have a spreadsheet. First-session optimization discourse begins here.

**Expedition readiness delta** (`playerPanelPhase2.ts:114-169`) now shows what one more route would do to the three ascension gates (Charge 300, Height 120, Insight 14; `content.ts:904-906`). This creates the "one more or ascend now?" question that every NGU player knows — a question with a non-obvious answer depending on route family, readiness stacks, and Cog preferences.

**Document title signals** (`sessionSignals.ts:44-65`) surface "Major Expedition ready", "Route returned", "Route ready", "Idle" as browser-tab status. Small addition, but it means the theorycraft community can discuss "how long does your tab say Idle between routes on cycle 3?" as a proxy for efficiency — that is the kind of micro-optimization language that forum regulars love.

What dims it: `operatorIdentity.ts` is still a display surface (callsign, rig frame, route kit count, project count). No divergence between two players who follow identical strategies.

---

## 3. Day 1 — would a forum thread form

**Yes, and the Phase 2 data accelerates it.**

The `deriveRouteLaunchNetFlowPreview` function now exposes route cost reducer percentage (`playerPanelPhase2.ts:203`) on the launch card. Players will immediately notice the cost reduction compounding from infrastructure builds and ask "what stacks with what?" — that is a forum thread within 24 hours.

The six route feed chains (`routeFeeds.ts:3-88`) are now more legible because players can see net flow before dispatch. The non-obvious chain — `sump_prime_gear_switchback`: every two Sump returns trim Gear Stair by 3%, capped at 6% (`routeFeeds.ts:33`) — is the most likely "aha" discovery. The forum thread title: "Did you know Sump still pays after you unlock Gear?" That thread gets 30 replies.

**The Blackout vs Quiet Refinery seal debate is still the anchor forum argument.** Both apply to Riser family. Blackout trades Light rewards (0.35x multiplier, `routeConditions.ts:79`) for a permanent Light soft-cap tier. Quiet Refinery shaves Charge rewards (0.7x, `routeConditions.ts:134`) but cuts Riser duration 8% (0.92 multiplier). Now that players can see exact per-route reward deltas, the argument becomes: "I ran Blackout and my Light cap unlock saves me N cycles — is that better than the Quiet Refinery duration saving?" That debate now has numbers attached.

**What bores:** The trust system (`trust.ts`) remains transparency-only — Reserve, Flow, Strain, Proof are explanation rows, not build axes. They help retention but contribute zero to theorycraft. The two-recipe refinery (`content.ts:242-265`) still cannot generate "refinery build" discourse.

---

## 4. Day 7 / long-arc — meta-game discourse longevity

**Three-month floor, six-month ceiling, unchanged from 2026-05-26.**

The `deriveExpeditionReadinessSummary` one-more-route preview now shows Cogs delta and Turns delta per route choice (`playerPanelPhase2.ts:152-153`). This directly enables the "how many Cogs to bank before ascending" optimization that is the NGU equivalent of "what's the optimal prestige point?" That question does not have a trivial answer because it depends on which ascension perks you're targeting (`content.ts:862-901`): `scrap_bonus` at 1 Cog, `power_bonus` at 1, `fixer_slots` at 2, `light_softcap` at 3, `charge_rate` at 3, `automation_tier` at 5. Six perks with variable Cog cost is sufficient to generate a genuine "first ascension perk priority" debate. The community will disagree: `automation_tier` is a 5-Cog spend that gates Auto-Patrol; some players will argue it is essential early, others will argue the 5-Cog floor is too slow and `fixer_slots` stacking pays off sooner.

**Seal order is still the dominant long-arc debate.** Five seals across four families, with the Heavy Gear challenge (1.35x cost, doubled loadout effects, `routeConditions.ts:113,116`) remaining the most punishing condition to run and the most rewarding to seal. The question "do you save Heavy Gear for when you have maximum rig stacks or run it early cheap?" is still non-obvious and will run for days.

**The Calibration Rail** (`worksLedger.ts:19-20`, WORKS_RAIL_LEVEL_CAP=12, XP_PER_LEVEL=100) adds a slow permanent duration bonus from expedition proof. The community will discover around day 5 that Rail level matters for route timing in a way that compounds with feed chains. "My Rail is 7 and my Sump returns are faster than yours at Rail 4 — here's the math" is a late-week forum post.

---

## 5. Cross-archetype conflicts

**vs. the Grinder:** The Phase 2 net-flow preview makes explicit that manual crank is viable for resource accumulation but does not improve expedition readiness directly. A Grinder who spams crank and ignores routes will see their Charge/Height/Insight delta as zero for crank actions. The Theorycrafter will argue "crank is dead weight after Riser unlock" and have numbers to back it. This is a real cross-archetype disagreement with data.

**vs. the Skinner:** The `sessionSignals.ts` ticker signals ("Route returned", "Route ready") give the Skinner constant loop feedback, but the Theorycrafter will argue that optimizing for ticker event frequency is wrong — the optimal route cycle for Cog/hour may require longer routes with fewer ticks. This disagreement (maximize events vs maximize Cog/time) will never resolve cleanly, which is healthy.

**vs. the Completionist:** Five conditions with permanent seals means the Completionist and the Theorycrafter want the same things but in different order. The Theorycrafter wants the seal with the best Cog/route-investment ratio first; the Completionist wants all five. They will agree on the same content, disagree on sequencing — which is the productive kind of cross-archetype tension.

---

## 6. Recommended next move

Two changes flip this from "stay, flagged" to "stay, strong" — neither requires new content to be invented, both extend existing systems:

**1. Add a second route condition per major family so players must choose.** Riser already has two (`blackout`, `quiet_refinery`). Replicate that pattern for Sump and Gear. "Do you take the Sump speed seal or the Sump scrap seal first?" is a week-long argument. Currently Sump and Crown each have zero competing conditions, and Gear has one.

**2. Expose automation rule mastery gates to the player as a writable condition.** `automationComposer.ts:19` already filters `learnedWorkbenchRules` by `puzzleMastery >= minMastery`. The content layer (`workbenchContent.ts:305-324`) has only two hardcoded rules. Adding even 4-6 more rules with different mastery thresholds and signal conditions — without a full scripting engine — produces enough variation that players can compare setups. "My automation fires on pressure+instability>0.3, yours fires on charge+instability>0.24 — mine is faster on Riser, yours wins on Sump" is exactly the community discussion this surface is designed to host but currently cannot.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26, `docs/research/PLAYTEST_PANEL_2026_05_26/theorycrafter.md`, line 9):

> **Stay — with a flag on depth ceiling.**

**Held. No movement.**

The Phase 1+2 remediation (`playerPanelPhase2.ts`, `sessionSignals.ts`) adds player-legible data surfaces — net-flow previews, expedition readiness deltas, document title signals — that improve the theorycraft floor. Players now have numbers to argue with sooner. This is a genuine improvement to the community-formation potential.

But it did not touch the two structural gaps that earned the original flag:

- `workbenchContent.ts:305-324` still ships 2 automation rules. The automation rule count has not changed.
- `routeConditions.ts:161-167` still defines 5 conditions across 4 families, with only Riser holding two competing conditions. No new condition was added.

The flag stands because the gaps are content gaps, not architecture gaps, and Phase 1+2 was a player-panel remediation pass, not a content expansion. The data surfaces added by `playerPanelPhase2.ts` make the existing optimization arguments more legible — which is progress — but they do not generate new arguments.

File that moved the original verdict to "stay": `routeConditions.ts:65-158` (five seals, one per family except Riser). File that would move it to "stay, strong": that same file with Sump and Gear each gaining a competing condition.

---

*Sources: `src/reimagined/sim/operatorIdentity.ts`, `src/reimagined/sim/trust.ts`, `src/reimagined/sim/automationComposer.ts`, `src/reimagined/sim/aboveEngineSpike.ts`, `src/reimagined/sim/aboveNumbers.ts`, `src/reimagined/sim/routeConditions.ts`, `src/reimagined/sim/routeFeeds.ts`, `src/reimagined/sim/workbenchContent.ts`, `src/reimagined/sim/content.ts`, `src/reimagined/sim/playerPanelPhase2.ts`, `src/reimagined/sim/sessionSignals.ts`, `src/reimagined/sim/worksLedger.ts`.*
