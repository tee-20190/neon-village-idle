# Playtest Verdict — NGU Industries Veteran

**I am a 4000+ hour incremental player. I play idle games 15-20 hours/week. I quit games that cap below e50 in the first 100 hours, ship shallow one-layer prestige with no permanent multipliers, or have no automation surface beyond on/off toggles.**

---

## 1. Verdict

**Bounce — but one design decision away from Stay.**

The math infrastructure is honest BigNumber-capable work. The architecture earns respect. But the automation layer currently ships four toggles and calls it "scripting," the prestige stack is two layers deep with no third layer visible in code, and the numeric ceiling in the non-Echo economy reads well under e50 until after Watershed. For the Path B audience, this reads "Synergism at 10 hours" not "NGU at 100 hours." The bones are right. The meat isn't there yet.

---

## 2. Honeymoon (first 5 min)

The `AboveNumber` type in `src/reimagined/sim/aboveNumbers.ts` is the first thing I'd check in any new idle. WTA ships a real custom BigNumber: `{ mantissa: number; exponent: number }` with a clean normalization loop (`normalizeAbove`), proper serialization to mantissa/exponent pairs, and an `aboveToNumber` that correctly returns `null` above exponent 308 instead of silently overflowing. This is not a `number * bigMultiplier` hack. Someone who plays incrementals wrote this.

The `aboveFormat` function at line 94 switches to scientific notation above e6, which is the right threshold — seeing `1.23e8` instead of `123000000` signals depth immediately. First impression is good.

The proof scale in `aboveEngineSpike.ts` tests `1e420` costs and `3.2e420` height rewards. The infrastructure supports it without overflow. Good sign.

Five-minute read verdict: "the dev knows what they're doing." I don't quit on minute five.

---

## 3. Day 1 (first session, ~60 min)

**What hooks me:**

The two-layer prestige structure is at least coherent. Major Expedition (ascension) survives Cogs, perks, gear, rig frames, Workshop projects, and automation settings. The confirm dialog in `AscendPanel.tsx` (line 455-481) shows a proper keep/reset/convert breakdown — I can see exactly what I'm losing and gaining. The Watershed second layer adds route compression: `Math.pow(0.88, state.watershed.count) * Math.pow(0.97, state.watershed.echoes)` per run (`watershed.ts` line 142). That's a stackable permanent multiplier, which is the correct NGU move.

The perk system in `AscendPanel.tsx` (lines 410-448) has six traits: scrapBonus, powerBonus, fixerSlots, lightSoftCap, chargeRate, automationTier. Additive stacking per Cog spent, permanent across cycles. That's a real incremental perk skeleton.

The gearwell state checklist at `gearwellStateChecklist.ts` shows routes, projects, and two reset types as stage marks. Watching marks flip dark → ready → lit is the NGU-style progression ladder I want to see early.

**What bores me:**

The resource economy tops out at normal `number` until post-Watershed. The `balanceProof.ts` test snapshots — fresh, works, route-returned, ascension-ready, post-ascension, closed-beta-ready — are all running on `state.r[id]` (plain JavaScript numbers). The AboveNumber layer only activates after `state.watershed.count > 0` (`aboveEngineSpike.ts` line 43). Until Watershed, WTA is running in standard JS float territory. For the first N hours of play (however long Watershed takes to reach), numbers are capped by IEEE 754 double precision, which stops being interesting well below e15 in display math.

The Progression Museum (`progressionMuseum.ts`) has five milestones: first route return, workshop station, route memory, major expedition seal, calibration rail mark. Five milestones total is a breadcrumb trail, not a progression map. Compare NGU Industries which ships 40+ milestones visible on day 1 so you can always see the next 10 ceilings.

**Day 1 verdict:** the first session works. I don't see the ceiling yet. That's both good (mystery) and potentially bad (no spreadsheet surface to dig into yet).

---

## 4. Day 7

**What makes me come back:**

The Works Posture system (`AscendPanel.tsx` line 318) is the right design — a reversible single-slot cycle priority that shows before/after deltas with formula sources. That's optimization surface. The formula transparency in `trust.ts` (`deriveFormulaSourceRows`) is extremely right: route duration formula is spelled out as `base * loadout * breakpoints * feed chains * Calibration Rail * Duration Chamber * Works Posture / route speed`. Spreadsheet-builders will reproduce this formula in Google Sheets on day 2.

The Calibration Rail XP system cross-referenced in `worksLedger.ts` (via trust.ts line 63) adds a third progression axis inside the expedition cycle — fixer/route XP that compounds across ascensions. That's the permanent multiplier nesting I want.

Route kit memory (`operatorIdentity.ts` line 22) + loadout frames + rig frames = three distinct saved-configuration axes. For a game this early, that's unusual depth in the optimization surface.

**What makes me drop it:**

`automationComposer.ts` is the dealbreaker. Four rows:
1. Route Loop — toggle ON/OFF, requires Coil Ledger project
2. Refinery Max Rate — toggle ON/OFF, requires Pumphouse Clock project
3. Auto-Patrol — toggle ON/OFF, unlocked after first ascension
4. Workbench rules — ON/OFF per learned calibration rule

These are **toggles**, not scripts. The `automationTier` perk in `AscendPanel.tsx` line 594 explicitly says: `"Reserved for future automation scripting; no current runtime effect."` There is no scripting surface. There is no conditional logic layer. There is no "if resource X > Y then do Z" composer. Synergism lets you write automation scripts with conditions, priorities, and fallbacks. NGU lets you set hundreds of individual automation timers and thresholds. WTA currently ships four on/off switches.

The inventory cap at `INVENTORY_PRESSURE_LIMIT = 18` (inventoryPressure.ts line 5) with "design-only" auto-salvage (`outputLine` at line 65: "future salvage should feed a Collection Archive before deleting anything") means the gear economy has no depth yet. For a player spending 7+ days, gear churn is a daily loop. If auto-salvage is design-only, I'm manually managing 18 slots, which is tedious not strategic.

Prestige depth: 2 layers (Major Expedition + Watershed). The code shows no layer 3. The `watershed.ts` file shows Echoes as post-Watershed rewards but they apply compression multipliers, not a full third ascension dimension. NGU Industries has 4+ distinct rebirth types by late game. WTA's roadmap (per PLAYTEST_SUBSTRATE doc, `docs/research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`) presumably plans more layers but zero evidence of them in the current sim code.

---

## 5. Top 3 Concerns

**Concern 1: Automation is toggles, not scripting.**
- File: `src/reimagined/sim/automationComposer.ts`
- The four `AutomationComposerRow` entries all expose a `status: "locked" | "armed" | "running"` toggle pattern. No conditional logic layer, no priority queue, no threshold-based trigger. The `automationTier` perk (`AscendPanel.tsx` line 593) reserves this for "future automation scripting" with "no current runtime effect." Path B audience plays WTA to turn it into a system to optimize. Without a scripting surface, optimization is just picking the right toggle order — solved in 10 minutes.

**Concern 2: AboveNumber ceiling is post-gated; pre-Watershed play stays in float territory.**
- Files: `src/reimagined/sim/aboveNumbers.ts`, `src/reimagined/sim/aboveEngineSpike.ts` (line 43: `isAboveEnginePrerequisiteMet` requires `state.watershed.count > 0`)
- The `balanceProof.ts` QA snapshots run entirely on `state.r[id]` (plain number). Until Watershed is reached, numbers are JavaScript floats. `aboveToNumber` returns `null` above exponent 308 but the pre-Watershed game never gets there — the bottleneck is whether players even reach Watershed before hitting a numeric ceiling that kills engagement. There is no evidence in code of what exponent pre-Watershed resources reach at the "closed-beta-ready" state. This is opaque to me as a player.

**Concern 3: Prestige nests 2 layers, not 4+, with no visible layer 3 in code.**
- Files: `src/reimagined/sim/watershed.ts`, `src/reimagined/components/AscendPanel.tsx`
- Layer 1: Major Expedition (ascension) — yields Cogs and Turns Above, permanent perks. Layer 2: Watershed — yields proof marks, Echoes, route compression. Layer 3: absent from code. The Watershed Echo compression is `Math.pow(0.88, count) * Math.pow(0.97, echoes)` — additive compression stacking, not a new prestige dimension. NGU Industries gate for Path B engagement is 3+ distinct prestige dimensions by hour 20. WTA currently delivers 2.

---

## 6. What Would Convert Me

One change flips this from Bounce to Stay: **ship the automation scripting surface, even partial.**

The `automationTier` perk slot already exists. The `AutomationComposerRow` interface already has `nextStopCondition` and `whyUnlocked` fields that suggest conditional logic design intent. What I need is a rule composer where I can write:

```
IF scrap > 5000 AND route_loop == idle THEN dispatch(sump_crawl)
```

Even two conditions and three actions would be enough. Synergism ships a scripting tab by hour 5. NGU ships automation settings for every single number in the game. WTA shipping even a threshold-trigger composer with 3-4 variables would give me a reason to open a spreadsheet and stay for 40 hours.

Secondary: surface what the pre-Watershed numeric ceiling actually is. If "ascension-ready" state has `state.r.charge` at e8 and "post-ascension" has it at e12, that's cozy-idle pacing, not NGU pacing. If it's e20+, say so in the UI. The number hiding before Watershed creates uncertainty that reads casual to the Path B audience because we can't tell if we're missing depth or if the depth genuinely isn't there yet.

Third: commit to layer 3 prestige in the roadmap doc and surface a ghost/preview UI for it in `AscendPanel.tsx`. NGU keeps me playing for 4000 hours partly because I can see the ceiling I'm not at yet. Locked UI elements showing "Beyond-tier ascension — requires Watershed x5" would hook me for months.

---

## Summary Table

| Axis | Rating | Evidence |
|---|---|---|
| Numeric ceiling | Pass infrastructure / Fail gameplay | `aboveNumbers.ts` correct; pre-Watershed cap opaque |
| Prestige depth | Partial | 2 layers in code; layer 3 absent |
| Automation surface | Fail | `automationComposer.ts`: 4 toggles, no scripting |
| Hidden mechanics | Pass | Works Posture, Calibration Rail, Echo compression undocumented in tutorial |
| Spreadsheet surface | Pass | `trust.ts` formula rows are spreadsheet-ready |
| Pacing | Unknown | Pre-Watershed resource scale not surfaced in QA snapshots |
| Challenge mode | Not found | No code evidence of a challenge/strip-buff mode |
