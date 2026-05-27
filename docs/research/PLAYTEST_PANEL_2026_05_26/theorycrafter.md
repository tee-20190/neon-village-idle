# Playtest Verdict — Theorycrafter

I am the Theorycrafter. I play idle games 10-15 hours/week. I quit games where every player converges on the same strategy within a week, where there is nothing to argue about, and where the optimization space is too narrow for a Discord server to stay alive past month one.

---

## Verdict

**Stay — with a flag on depth ceiling.**

There is enough mechanic surface to spawn a community and run a Discord channel for several months. The flag is that several of the most interesting axes (route condition seals, workbench automation rules, feed chains) are currently thin in breadth: 5 conditions, 2 automation rules, 2 refinery recipes. If these don't expand in later tiers, the optimization discourse will exhaust itself faster than the ascension loop justifies.

---

## Honeymoon (first 5 min)

The theorycrafter antenna goes up immediately on two things. First: there are **three route families** visible from launch — sump, gear, riser — with a fourth (crown) gated behind them. That is exactly the structure that makes "which family first?" a real question rather than a railroad. Second: the **five route condition seals** (`routeConditions.ts`, lines 66-158) are a genuine puzzle mechanic that compounds into permanent per-route-family compression. That is the seed of a meta.

What dims the excitement slightly: the workbench operator identity (`operatorIdentity.ts`) is currently a display surface — callsign, gear, frame slots — rather than a branching build system. You can see where it wants to be (lamp/press/compass slots, rig frames, route kit memory), but right now it surfaces information rather than creating meaningful divergence between two players who play identically.

---

## Day 1 (first session, ~60 min)

**What hooks:**

The **route feed chain graph** (`routeFeeds.ts`, lines 3-88) is the most underrated mechanic in the game for community potential. Six inter-route feed chains where running one route compresses another — gear_stair feeding sump_dive, riser_echo feeding gear_stair, crown_intake feeding riser_echo — creates a genuine sequencing argument. "Should I hammer Gear Stair twice before touching Riser, or is one Sump return enough to prime the relay?" is exactly the kind of question that generates a forum thread.

The **route condition seals** compound on top of this. The Blackout condition (`routeConditions.ts` line 68) trades Light rewards on Riser routes for a permanent Light soft-cap tier. Quiet Refinery (`line 125`) trades Charge rewards for Riser timer compression. These are competing seals on the same route family, which means a player who takes Blackout is betting on soft-cap elevation over sustained Charge yield — a real build identity fork.

The **automation unlock tree** (`automationComposer.ts`) has clean narrative logic: Coil Ledger gates Route Loop, Pumphouse Clock gates Refinery Max Rate, first ascension gates Auto-Patrol, calibration mastery gates Workbench Rules. This is the progression equivalent of a talent tree that reveals itself over time, which is good. The question is whether "best automation order" becomes a real optimization debate or an obvious one.

**What bores:**

The **trust system** (`trust.ts`) is a transparency layer, not a build axis. The four rows — Reserve, Flow, Strain, Proof — explain what is happening to the player. They do not create decision points that differ between players. This is good for retention (players stay because they understand), but it contributes nothing to theorycraft discourse. A player asking "what's your trust build?" gets no interesting answer.

The **workbench automation rules** are currently two hardcoded entries (`workbenchContent.ts`, lines 305-324): high_pressure_safe_venting and charge_grounding. Both map to preset IDs. The automation composer surface is architecturally ready to support "script sharing" culture (like NGU scripting boards), but with two rules and three presets, there is nothing to share yet. This is the largest near-term gap for community depth.

Only **two refinery recipes** exist (`content.ts`, lines 242-265): scrap_to_power and power_to_light. The allocation slider creates moment-to-moment decisions, but it cannot generate sustained discourse because the recipe set is trivially small. A "refinery build" community never forms with two recipes.

---

## Day 7

**What brings you back:**

The **ascension stack** is where the game earns long-term community attention. The above-numbers layer (`aboveNumbers.ts`) is implemented cleanly — mantissa/exponent pairs, finite arithmetic proof at 1e420 scale (`aboveEngineSpike.ts` line 30), Watershed as the unlock gate. The proof is narrow (3 check rows) but the architecture is correct. Once Watershed Echo rewards start stacking, the question "how many Watershed completions before Crown push" becomes a real optimization debate.

The **route condition seal stacking** is the most theorycraft-generative mechanic in the current build. A player who holds all five seals gets: No-Crank Seal (-4% Sump duration), Heavy Gear Seal (-4% Gear duration), Blackout Seal (+1 Light soft-cap tier), Quiet Refinery Seal (-3% Riser duration), Thin Air Seal (-5% Crown duration). The question of "seal order" — which condition do you complete first given the unlock chain — is non-obvious, costs real resources in some cases (heavy_gear: 1.35x cost multiplier with doubled loadout effects during challenge run, `routeConditions.ts` line 113), and produces compounding permanent bonuses. This is the closest WTA has to a "fairy vs angel" identity fork.

The **Workbench memory choices** at prestige (`workbenchContent.ts` lines 326-342) — steady_hands, atlas_listener, route_tailor — are a clean post-ascension branch point. "I'm an atlas_listener build" versus "I'm a route_tailor build" is exactly the kind of identity language that generates Discord nicknames and wiki-page subsections. But at three choices with no synergy depth described, the discourse would exhaust itself in one conversation.

**What makes you drop it:**

If the route family count stays at four and the condition count stays at five through multiple ascensions, the meta will be solved by week 3. "Optimal seal order: no_crank → heavy_gear → quiet_refinery → thin_air → blackout" will be pinned and the discussion stops. NGU survived for years because new content kept invalidating old solutions. WTA needs the same mechanism.

---

## Top 3 Concerns

**1. Route condition breadth is the meta ceiling.**

Five conditions mapped to four route families (`routeConditions.ts` lines 161-167: `ROUTE_CONDITION_ORDER`). Once solved, sealed, and pinned on the wiki, this mechanic is done. The seal permanence design is correct — permanent compression rewards for challenge runs is a tested pattern. But five conditions at ~2-3 ascensions of play means the debate ends before a community forms around it. Need 8-12 conditions with family overlap (two conditions competing for the same family slot) to generate real "which seal first" argument chains.

**2. Automation is architecturally correct but content-empty.**

`automationComposer.ts` exposes four automation rows with clear unlock gates. The Workbench rules row (`lines 88-104`) is the intended "script sharing" surface — the NGU scripting boards equivalent. But `workbenchContent.ts` lines 305-324 ship only two hardcoded rules with two presets. There is no user-authored rule system, no condition-action grammar players can write, no sharable preset strings. The surface reads as "community scripting will happen here" but there is no mechanism for it yet. If the automation rules stay at 2-3 hardcoded entries, this mechanic generates zero forum discussion.

**3. Operator identity is cosmetic, not a build axis.**

`operatorIdentity.ts` derives four display rows: callsign, rig frame (lamp/press/compass slots), route kit memory count, and workshop project count. None of these create divergent player archetypes. The rig frame slots (`RIGS` lookup, lines 55-62) reference a content registry, but the frame identity is display output, not an input to any formula visible in this file. For the theorycraft community to form around "builds," operator identity needs to feed meaningfully different numerical outcomes — a lamp-spec rig vs a compass-spec rig should produce a spreadsheet-worthy difference in route yield or workbench puzzle performance. Right now it would not.

---

## What Would Convert Me (from "stay with flag" to "stay, strong")

Two changes flip this verdict to a confident keep:

**1. Expand route conditions to 10+ with family competition.** Specifically: add a second condition per major route family so players must choose between two seals for the same family slot. "Blackout OR High Voltage for Riser: which do you take first on cycle 3?" is a forum thread. Five conditions with one per family is not.

**2. Give automation rules a user-editable condition-action grammar.** Even a simple one: IF [signal_type] AND [mastery >= N] THEN [apply_preset]. Shareable automation rule strings on the wiki are the highest-leverage community mechanic WTA could add. The architecture (`automationComposer.ts`, the learnedWorkbenchRules filter at line 19) is already watching mastery gates. Expose a rule-builder to the player and this mechanic immediately generates the "post your script" culture from NGU boards.

---

## What the First Wiki Page Would Cover

**"Route Condition Seals — order, cost, and permanent effects."** It would document the five conditions, their unlock gates (with exact project/route requirements from `routeConditions.ts`), the per-family reward trade-offs, and the permanent seal stacking table. It would be the most-edited page in the first month.

## What the First Forum Debate Would Be

**"Heavy Gear or No-Crank first?"**

No-Crank seal requires ascension + Coil Ledger (accessible). Heavy Gear requires two filed Gear Stair returns after ascension + Coil Ledger (slightly later) but the *during-condition* effect doubles all loadout effects (`routeConditions.ts` line 113, `applyRouteConditionLoadoutEffects` lines 269-284) at the cost of 1.35x launch cost. The question of whether you push Heavy Gear early (high reward but costs more per run) or bank No-Crank first (lower cost, guaranteed Sump compression immediately) is a real trade-off with non-obvious optimum. That debate runs for 3-4 days minimum.

## Hidden Depth the Community Would Discover

The **route feed chain graph** is the non-obvious mechanic. Most players will not read `routeFeeds.ts` at first — they will see route returns and notice a speed buff without connecting it to the source. The wiki page "Feed Chain Sequencing — why Sump matters after Gear" will be the "aha" moment for the community. The sump_prime_gear_switchback chain (`routeFeeds.ts` line 33: every two Sump Dive returns trim Gear Stair by 3%) means that late-game players who abandoned Sump returns as "starter content" are leaving free speed on the table. Discovering that mid-tier routes improve from investing in tier-1 routes is exactly the kind of non-obvious depth that generates 100-reply threads.

## Could a Discord Server Run a Year?

Six months at current depth, assuming ascension adds new routes and conditions per tier. A year requires: at least one new condition per tier unlock, user-editable automation, and route family branching that creates real "did you go Sump-heavy or skip to Gear?" divergence between players. The architecture supports all of this — the content does not yet deliver it.

---

*Sources: `src/reimagined/sim/operatorIdentity.ts`, `src/reimagined/sim/trust.ts`, `src/reimagined/sim/automationComposer.ts`, `src/reimagined/sim/aboveEngineSpike.ts`, `src/reimagined/sim/aboveNumbers.ts`, `src/reimagined/sim/routeConditions.ts`, `src/reimagined/sim/routeFeeds.ts`, `src/reimagined/sim/workbenchContent.ts`, `src/reimagined/sim/content.ts`. `src/reimagined/sim/routeNodeRegistry.ts` does not exist — only the test contract (`routeNodeRegistry.test.ts`) is present; the registry lives in `content.ts` ROUTES + `diagnostics.ts` topology output.*
