# r/incremental_games Veteran — What Turns Above Playtest Verdict

I am the r/incremental_games veteran. I play idle games 15–20 hours a week. I quit games that are NGU with a skin, or that can't answer "why does this exist alongside the games that already exist."

---

## 1. Verdict

**Stay — with serious caveats about prototype gap.**

This is a genuine attempt at something. It is not Cookie Clicker with a steampunk skin. It is not NGU with a different font. The dev has read the genre and is building against a clear thesis. But the gap between the design document and the implemented systems is large enough that launch-day r/incremental_games would call it "promising but thin" rather than "a new classic." The prototype-to-release road is long and this is early on it.

---

## 2. Honeymoon (first 5 min)

The name lands. "What Turns Above" immediately signals vertical mystery inside a machine — that is a better hook than 80% of titles on the subreddit this year. The 6-tier vertical map (The Works → The Gears → Risers/Vents → Horizon/Rainline/Mist → Reaches/Crown/Veil → Beyond) has a coherent identity that Cookie Clicker and AdCap never bothered with.

The opening loop — Hand Crank → Scrap → Fixer hire → first route dispatch — follows genre convention correctly. The "touch machine → resource → hire help" arc (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §2, Band 0) is the right first verb. I know what to do in the first 5 minutes. That is not a given.

The Scrap → Power → Light → Charge conversion lattice is a clear inheritance from Idle Cave Miner / Synergism resource chains, but it is organized with a legible design intent: each conversion stage is a new pressure point, not just a bigger number. The resource IDs in `aboveNumbers.ts` (scrap, power, light, charge, height, insight, cogs) are well-named and each one has a stated role in the gamemap. No junk currencies yet.

---

## 3. Day 1 (first session, ~60 min)

**What hooks me:**

The Route Conditions system (`src/reimagined/sim/routeConditions.ts`) is the clearest novelty candidate in the current build. The mechanic is this: you can activate a self-imposed constraint on a route family (e.g., `blackout` cuts Light rewards from Riser routes by 65% and lengthens duration; `heavy_gear` raises Gear launch costs 35% but doubles equipment effects), then complete a route under that constraint to permanently bank a Seal. The Seal gives lasting compression or soft-cap relief.

This is not purely derivative. The closest analogs are Trimps challenges and NGU's challenge-for-permanent-buff structure, but those are binary (enter / exit challenge). WTA's Condition system applies per route family, stacks multipliers into the live route-duration and reward formulas (`routeConditionDurationMultiplier`, `applyRouteConditionReward`), and the Seal reward writes into the permanent route graph via `routeSealDurationMultiplier`. You can run routes with a Condition active alongside normal automation. That composability with the live route loop is a genuine departure from the Trimps/NGU model of "enter challenge, suspend normal play, exit challenge."

The Watershed layer (`src/reimagined/sim/watershed.ts`) also interests me. Requirements are specific: 2 Major Expeditions, 4 route families cleared (sump, gear, riser, crown), 2 Condition Seals. What survives Watershed is explicit: Cogs, Turns Above, gear, rigs, route records, Route Memory, Workbench mastery, Seals. What resets is explicit. The compression formula (`watershedRouteCompressionMultiplier`) is readable: `0.88^count * 0.97^echoes` for tier 1-2 routes. The Echo reward gating through Above Engine proof (`pendingWatershedEchoes` in `watershed.ts` calling `aboveEngineSpikeReport`) is disciplined — Echoes are locked until the BigNumber layer proves it can handle 1e420 scale without overflow. That is a better-designed prestige chain than most games that add a second prestige layer as an afterthought.

The Above Engine spike (`src/reimagined/sim/aboveEngineSpike.ts`, `aboveNumbers.ts`) is honest engineering. The mantissa/exponent wrapper (`AboveNumber`) is a roll-your-own Decimal library, which is a known approach (Antimatter Dimensions does the same). The proof runs at `PROOF_SCALE = 1e420` and checks all three failure modes: resource formatting, cost/reward arithmetic, save payload serialization. No Infinity or NaN in the saved JSON. This is the right way to bootstrap a BigNumber layer without committing to a full library migration — prototype first, prove correctness, expand.

**What bores me:**

Current content depth: 6 routes, 2 refinery recipes, 6 Workshop projects, 5 Conditions. The gamemap targets 16 routes and 5+ Conditions for EA (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §10). The current build is a first-cycle spine with prototype density. A Day 1 r/incremental_games player who finishes the first Major Expedition is going to hit a content cliff.

The automation layer (`src/reimagined/sim/automationComposer.ts`) is structurally sound — 4 rows (Route Loop, Refinery Max Rate, Auto-Patrol, Workbench Rules), each with unlock gates, status, and stop conditions — but it is a scaffolded list, not a working whole-cycle scripting system. The `workbench_rules` row gating on `puzzleMastery` scores is the most interesting piece (automation earned by understanding the mechanic), but the workbench calibration puzzle layer is not visible in the surface files. The "Cycle Script" for Watershed+ is planned, not present.

The Operator Identity system (`src/reimagined/sim/operatorIdentity.ts`) and Trust layer (`src/reimagined/sim/trust.ts`) are thin. `deriveOperatorFrameIdentity` reads four fields: callsign, active rig frame, route kit memory count, and Workshop project count. That is a summary panel, not a character-building axis. `deriveAllocationGrammarRows` and `deriveFormulaSourceRows` in `trust.ts` are transparency tools — they show the player the source of the formulas — which is good design, but they are not axes of identity or build differentiation on their own. These are closer to Antimatter Dimensions' "Information" tab than to a novel identity system.

The Progression Museum (`src/reimagined/sim/progressionMuseum.ts`) tracks 5 milestones: first route return, Workshop station, Route Memory archive, Major Expedition seal, Calibration Rail mark. This is a directed-graph tutorial proxy, not a museum in any novel sense. Melvor Idle has a more substantial mastery tracking system. This is a "have you done the tutorial steps" checklist with a thematic name.

---

## 4. Day 7

**What brings me back:**

The Watershed-compressed second cycle, if pacing is tuned correctly. The design explicitly targets "35–65% faster second Major Expedition" (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §8). If that compression is legible — if the player can see "this run is faster because of the Blackout Seal and the Route Memory primer I chose" — that is the retention hook that distinguishes WTA from games that just make the same loop quieter each cycle.

The Workbench mastery-gated automation is a genuine design bet. NGU's idle/manual toggle and Synergism's scripting layer are the closest competitors, but both are unlocked by progression, not by demonstrating understanding. WTA's model (automation rule fires only if `puzzleMastery[rule.puzzleType] >= rule.minMastery`) means the player has to have engaged with the calibration system to earn the automation. That is the right sequencing. If the Workbench calibration puzzles are fun for 5–10 minutes per route, the mastery gate creates a meaningful pre-automation arc.

The thematic coherence of the vertical machine world holds. The gamemap presentation — "living dashboard + vertical mystery" — is a viable differentiator if the Gearwell stage reacts to sim state. The planned visual hooks (route returns stamp the map, projects mount physical plates, Conditions complete with Seals on route family nodes) are well-specified in §6 of the gamemap doc. None of that is implemented beyond design intent, but the intent is correct.

**What drops me:**

If the Day 15 content wall hits — which it will unless the 12–16 route EA density ships on time — the subreddit verdict will be "great concept, abandoned early access." The competitor response matrix in the gamemap (`§11`) correctly identifies the risk: "content debt from too many shops." Right now WTA has the shops but not the content to fill them.

The Above Engine Echo economy is essentially empty. One Echo per Watershed, applying a `0.97^echoes` compression multiplier to tier 1-2 route costs, is a thin reward for reaching the second prestige layer. The gamemap acknowledges this: "Full Echo reward economy beyond the narrow route-compression reward" is not claimed. But at launch, this will read as "second prestige does almost nothing."

---

## 5. Top 3 Concerns

**Concern 1: Operator Identity / Trust are cosmetic, not mechanical.**

`src/reimagined/sim/operatorIdentity.ts` derives four rows from state — callsign, rig frame, route kit count, project count. These are readouts, not build axes. The gamemap mentions "Works Posture, directives, loadout/rig templates" creating "build identity without wiki traps" (§0), but the current `operatorIdentity.ts` is just a stats summary. Compare to Realm Grinder, where your chosen class combination materially changes which production chains are viable. WTA's loadout and rig system has the skeleton for this (3 rig slots: lamp, press, compass; route-family-tagged gear in §5.2) but the identity expression layer is not connected to a visible "this is your build" surface. The Trust rows in `trust.ts` (Reserve, Flow, Strain, Proof) are formula transparency, which is good for anti-guide purposes, but they are read-only. The player cannot act on them.

**Concern 2: Automation depth vs NGU is not yet competitive.**

The `automationComposer.ts` scaffold is well-structured but the top-end automation (Cycle Script, scripted route plans, Workbench rule chains) is all Phase 7 / Above Engine territory — 150+ hours of playtime per the gamemap. NGU's idle toggle and equipment management, Synergism's scripting system, and Trimps' automatic route management are all present in their games from the mid-game onward. WTA's current automation is: auto-refinery (boring), auto-patrol (fine), route loop (correct), workbench rules (interesting but gated deep). For the NGU-depth audience that Path B targets, this is thin until Phase 7. The dev knows this — the gamemap is clear that Cycle Script is late-game — but it means WTA is asking NGU players to wait 150 hours for the automation layer they came for.

**Concern 3: First-cycle pacing is unvalidated and acknowledged as prototype-compressed.**

The gamemap (`§1.1`) states: "Final 60-120 minute first-Major-Expedition pacing" is not claimed. The telemetry export at `scripts/first-cycle-proof.ts` labels current pacing as "prototype-compressed." The time target for first Major Expedition is "60–120 minutes for full build" (`§8`), which is correct for genre convention (AD's first Infinity, NGU's first boss, Synergism's first challenge all hit in roughly this range). But the prototype is not tuned to this target. The r/incremental_games community notices pacing drift immediately — it is the most common complaint in launch-week comment threads. If the first reset happens in 15 minutes because the prototype is compressed, the Day 1 experience breaks the promise. This is the highest-priority pre-launch risk.

---

## 6. What Would Convert Me

Three things, in priority order:

**First:** Validate and ship the 60–120 minute first-Major-Expedition pacing. Not "it is designed to be" — actually play it (or run a human playtest) and prove the arc lands. The telemetry export exists; use it. A first-cycle playtest report with objective timestamps is the gating artifact before anything else.

**Second:** Implement the living Gearwell stage reactions to sim state (gamemap §6). The visual differentiation is the one thing WTA can offer that NGU/AD/Synergism cannot. If the machine looks different after every major proof — route return stamps, project plates, Expedition scars, Condition Seals on route family nodes — the presentation is the hook. Right now that is all planned and none of it is verified as shipped. This converts casual browsers who would skip a pure-menu incremental into players who stay for the world.

**Third:** Give the Operator Identity layer real mechanical bite. Rig frame + callsign + kit count is a readout; it is not a build identity. Pick one of the three: (a) give each rig frame a visible specialization that changes how one route family behaves, (b) make the Works Posture choices persistent and visible as a "current build" summary, or (c) let the player name their route kit memory and see it referenced back in the autopsy. Any one of these turns a stats panel into character expression.

---

## 7. Competitive Position and Niche

WTA fits in a niche that does not currently have a strong occupant: **NGU-depth optimizer with a legible world and anti-guide design philosophy.** NGU Idle has the depth but is famously opaque. Synergism has the math but no world. Antimatter Dimensions has the prestige clarity but no setting. Trimps has the vertical loop but a dated UI. WTA is trying to be the game you recommend to someone who wants "something like NGU but I can actually understand what is happening."

That is a real niche. The r/incremental_games thread "games like NGU but less overwhelming" exists and has no great answer. If WTA executes on the anti-guide promise — formula disclosures, next-action bar, bottleneck autopsy, one-more preview, before/after compare (all specified in gamemap §7) — it has a genuine claim. No current game in the genre has all five of those UX guarantees shipped coherently.

The risk is that WTA is trying to be that game while also being the "living world" incremental. Those are two different audiences. The NGU-depth optimizer does not need a beautiful machine; the Chillquarium/cozy-idle player does not want 150 hours of route scripting. The gamemap acknowledges this tension ("NGU + cozy + C2S audience fusion") but does not resolve it. At launch, WTA will have to pick a primary audience. The current design bets on "optimizer who wants a world to care about." That is a bet worth making; it is just a harder bet than picking one.

---

## 8. Would I recommend WTA in a "good new incremental" thread?

At current prototype state: no. At EA launch with validated first-cycle pacing and the living Gearwell stage: yes, with the caveat "early access, but the design bones are the best I have seen this year."

---

## 9. Top Reddit comment on launch day

> WTA is the game I have been wanting someone to make since 2019. Route Conditions as permanent self-imposed modifiers that stack with your live automation loop instead of pausing it — that is a cleaner idea than anything Trimps or NGU did with challenges. The Watershed requirements are specific and fair. The formula disclosures are in-game. The world has a name.
>
> What holds it back at launch: the first cycle is not tuned yet (hits the Major Expedition in well under an hour in prototype mode), the automation depth is scaffolded but not filled until you are 150 hours in, and the Gearwell stage reactions that the trailer promises are mostly design docs. The dev clearly knows exactly what the game should be. The gap between "clearly knows" and "has shipped" is where this sits right now.
>
> Put it on your wishlist. If the EA launch has a 90-minute first climb, a working living map, and 12+ routes, it is a Day 1 buy. Check back in 6 months.

---

## 10. Is there a reason for this game to exist alongside NGU, Synergism, Melvor?

Yes. One specific reason: the Condition-Seal composability model (`src/reimagined/sim/routeConditions.ts`, `applyRouteConditionReward`, `routeSealDurationMultiplier`) is the first implementation I have seen of challenge-as-live-route-modifier rather than challenge-as-mode-switch. Every other game in the genre makes you enter a challenge, suspend normal play, and exit. WTA lets you activate a Condition on a specific route family while the rest of your automation continues. That is a structural novelty. If it plays as well as it reads, it earns a place on the genre shelf.

The Above Engine proof-before-Echo discipline (`watershed.ts` calling `aboveEngineSpikeReport` before awarding Echoes) is also the right behavior for a game that is planning BigNumber expansion. Most games in the genre bolt on BigNumber after the fact and break their save files. WTA has the gate in the sim before the currency exists. That is a sign the dev understands the failure mode.

Those two things, plus a coherent 6-tier world with named districts and a clear design philosophy, make this worth watching. It is not finished. But it is not derivative.

---

*Verdict filed 2026-05-26. Source files evaluated: `src/reimagined/sim/aboveEngineSpike.ts`, `src/reimagined/sim/aboveNumbers.ts`, `src/reimagined/sim/automationComposer.ts`, `src/reimagined/sim/watershed.ts`, `src/reimagined/sim/operatorIdentity.ts`, `src/reimagined/sim/trust.ts`, `src/reimagined/sim/routeConditions.ts`, `src/reimagined/sim/progressionMuseum.ts`, `docs/research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`.*
