# Playtest Verdict — Antimatter Dimensions / Synergism Rigor
## What Turns Above (2026-05-27)

I built spreadsheets for AD prestige timing. I know Synergism's talent-tree formula stacks cold. I
read Trimps perk math for fun. My quit signal is invisible multipliers — numbers that move without a
named source I can audit. My stay signal is decomposed tooltips, named thresholds, and challenge
modes that force re-optimization.

---

## 1. Verdict

**Stay (conditional).**
Formula structure is present and traceable end-to-end in code; the Stats panel now surfaces a live
route net-flow table and named formula sources — but the multiplier decomposition that matters most
(fixer yield, route duration chain) still lives one click too deep to be legible at a glance,
and the challenge-mode (Conditions) is gated behind ascension so a first-session math reader sees
none of it.

---

## 2. Honeymoon (first 5 min)

Five resources visible on load: Scrap, Power, Light, Charge, Height, Insight. Each has a named
unlock threshold in `content.ts:L44–83` (e.g. hot\_salvage unlocks at 30 Scrap, vent\_run at 15
Power). That is legible idle-math onboarding — I can write a spreadsheet from those numbers before
I touch anything.

Upgrade descriptions use explicit effect notation: `"scrapMult+0.15"`, `"durationMult*0.93"`,
`"dropMult+0.25"` (`content.ts:L119–226`). This is the AD standard. Every upgrade description
string IS its formula. That is a clear signal the dev thinks in formulas.

**Problem:** the effect strings are not rendered as formula text in the UI. They feed engine math
but whether they display verbatim or get prose-translated is a UI question I cannot fully answer
from code alone. The trust drawer in StatsPanel (`StatsPanel.tsx:L200–238`) renders `row.detail`
strings from `trust.ts`, which are prose summaries, not decomposed multiplier stacks.

---

## 3. Day 1 (first session ~60 min) — formula transparency

**Route duration formula — decomposed in code, partially surfaced in UI.**
`engine.ts:L1115–1138` shows the full chain:
```
base * loadoutDuration * breakpointMult * feedMult * railMult * chamberMult * conditionMult * sealMult * watershedMult / speedMult
```
Nine named multipliers. That is legible to a formula reader — IF they can see it. The Stats panel
trust drawer (`trust.ts:L57–64`) exposes a prose summary: "base route time * loadout * route
breakpoints * feed chains * Calibration Rail level N/M * chamber * Works Posture, divided by route
speed." Named layers, source file cited (`engine.ts routeDurationMs`). This is better than most
idle games.

**Live net-flow table is new and correct.**
`playerPanelPhase2.ts:L172–208` computes per-resource cost, generated-during-route, and reward
columns. `StatsPanel.tsx:L127–146` renders them as a five-column table (Resource / Cost now / Rate
carry / Return / Net). A spreadsheet builder can read this directly. This is the key Phase 1+2
addition — and it is exactly what AD's multiplier panel does for prestige planning.

**Fixer yield formula — partially opaque at the UI surface.**
`engine.ts:L388–495` shows `scrapMult` built from: base 1.0 + loadout tool/mod effects + perk
magnitudes + turns-above yield + pressure.yieldMult + rig salvageYield. That is a clean additive
stack. `StatsPanel.tsx:L246–250` shows a prose line: "+N% fixer yields" from turns. It does not
decompose the stack by source. I cannot see "x1.15 from Tempered Picks rank 3, x1.25 from scrap
perk, x1.06 from turns" without doing the arithmetic myself. AD decomposes every multiplier in its
stats panel. WTA does not yet.

**Route cost reducer — decomposed and visible.**
`infrastructure.ts:L143–196` accumulates named contributions (best certified return, Pumphouse
Clock, Coil Ledger, remembered route), capped at 12%. `StatsPanel.tsx:L273–278` displays the
percentage. Trust drawer renders each contribution with label and detail. This is correct
formula-transparency.

**Milestone/unlock structure — all named, all numeric.**
Ascension thresholds: Charge 300, Height 120, Insight 14 (`content.ts:L904–906`). Route unlock
thresholds explicit in route defs. Project unlock thresholds explicit. Breakpoints fire at
`routeReturns == 2` with named effect text (`content.ts:L517–595`). This is milestone legibility I
want. 24 named milestone-style events: 11 upgrades, 6 projects, 6 route breakpoints, 1 route memory
breakpoint.

**Works Posture directive multipliers — visible and specific.**
`content.ts:L443–487` shows directive reward multipliers with exact ratios (materials: scrap/power/light
×1.2, charge/height/insight ×0.92; proof: reverse; expeditionPrep: +1 readiness stack). This is
the kind of tradeoff math I optimize around.

---

## 4. Day 7 / long-arc — challenge layer variety

**Conditions (challenge modes) exist — five of them.**
`routeConditions.ts:L65–167`:
- Blackout: Light rewards ×0.35, route time ×1.12 → Seal: +1 Light soft-cap tier
- No Crank: manual crank disabled, route time ×1.06 → Seal: −4% Sump duration
- Heavy Gear: launch cost ×1.35, loadout effects ×2 → Seal: −4% Gear duration
- Quiet Refinery: Charge ×0.7, route time ×0.92 → Seal: −3% Riser duration
- Thin Air: route time ×1.18, Height ×0.72 → Seal: −5% Crown duration

These are genuine challenge modes with explicit numeric penalties and formula-readable rewards.
Heavy Gear (loadout ×2, cost ×1.35) is a direct optimization problem: does doubled loadout
value exceed the 35% cost premium? I can do that math. Blackout forces a rebuild around Light
soft-cap relief. These are Trimps Z-zone equivalent.

**Problem: Conditions gate behind first ascension.**
`routeConditions.ts:L73–77` — all Conditions require `state.ascension.count >= 1`. A first-session
math reader sees no challenge layer at all. For a 60-minute session they get jobs, upgrades, and
routes — the formula surface is there, but the re-optimization surface is not.

**Watershed compression formula is clean.**
`watershed.ts:L137–143`:
```
tier1-2 compression = 0.88^(watershedCount) * 0.97^(echoCount)
```
Exact exponent stacking. Visible. I can model this for session N planning offline.

**Above-scale number system (AboveNumber) — transparent.**
`aboveNumbers.ts` is a full mantissa/exponent library. Proof scale 1e420 (`aboveEngineSpike.ts:L30`).
The system handles BigNumber-style progression without hiding it. Whether this becomes a player-facing
math surface depends on whether late-game tooltips expose it — code is ready, UI commitment unknown.

**Ascension perk tree — too thin for Day 7.**
`content.ts:L862–901`: 5 perks (scrapBonus, powerBonus, fixerSlots, lightSoftCap, chargeRate,
automationTier). Costs: 1, 1, 2, 3, 3, 5 Cogs. That is a flat buy-in-order list, not a talent
tree. No forks, no competing allocations, no Synergism-style specialization. Day 7 perk math is
trivial — spend Cogs in order of cost efficiency, which the formula reader solves in 30 seconds.

---

## 5. Cross-archetype conflicts

For the NGU vet: number scale (e420 ceiling, AboveNumber system) is credible depth. For me the
depth comes from formula interaction, not ceiling height. The route duration chain with nine named
multipliers gives me interaction surface. The Conditions give me re-optimization pressure. The perk
tree does not give me enough to fight over.

The live net-flow table (`playerPanelPhase2.ts`) is a direct answer to the math-lover's core need:
"what does this route cost me in opportunity terms?" It works. But it is in the Stats tab, not
inline on the route launch button where the AD player would expect the decomposed preview.

---

## 6. Recommended next move

**Inline multiplier decomposition on fixer yield.** The route duration chain is exposed in the
trust drawer. The fixer scrapMult/powerMult stack (`engine.ts:L412–495`) is not. Add a Stats
sub-section that lists each contribution to the active fixer yield: base + perk stacks + turns
multiplier + loadout equipment + pressure. This is the single highest-value formula-legibility
gap. It would close the last remaining "numbers from nowhere" complaint for a Day 1 math reader.

Secondary: surface one early Condition (no\_crank or heavy\_gear) before ascension as an opt-in
"Hard Mode" toggle. Right now zero challenge math is available in the first session.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26): **"Stay — cautiously. The formula spine is present and mostly readable,
but the tooltip decomposition layer is a docs drawer, not an inline tooltip. Fix that and I'm in
for the long haul."**

**Held. No movement.**

The prior panel's central complaint was "live multiplier decomposition is missing from tooltips —
formula source drawers show factor lists with no live values." That complaint is still accurate.

What moved in Phase 1+2: `playerPanelPhase2.ts` (`deriveRouteLaunchNetFlowPreview`, `deriveLiveRatesSummary`)
and the five-column net-flow table in `StatsPanel.tsx:L127–146` are genuinely new. Per-resource
cost/rate-carry/return/net is exactly the kind of decomposition I asked for at the route level.
This is a real improvement over the prior panel.

What did not move: the fixer yield stack (`engine.ts:L412–495`) is still not decomposed in UI.
The trust drawer still presents a prose factor list with no live numeric values attached
(`trust.ts:L54–82`). The Day 1 concern — "I can see 6 base scrap and I can see +15% from
Tempered Picks, but I cannot see the composed multiplier" — remains open.

The net-flow table moves me from "Stay cautiously" toward "Stay" — the route math is now
meaningfully more legible. The fixer yield gap and the absence of any pre-ascension challenge mode
keep me from moving to "Stay without reservation." Same verdict word, slightly more confident.

Key file that moved me toward Stay: `src/reimagined/sim/playerPanelPhase2.ts:L172–208`
(RouteLaunchNetFlowPreview — new, correct, directly answers my question about route opportunity cost).

Key file that failed to move me: `src/reimagined/sim/trust.ts:L54–82`
(deriveFormulaSourceRows — still prose summaries, still no live multiplier values).
Key file that failed to move me: `src/reimagined/sim/routeConditions.ts:L65–77`
(all Conditions still gated at `ascension.count >= 1` — no pre-ascension challenge surface).
