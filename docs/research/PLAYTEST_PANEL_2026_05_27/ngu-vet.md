# Playtest Verdict — NGU Vet
## What Turns Above (2026-05-27)

**I am a 4000+ hour incremental player. I play idle games 15-20 hours/week across NGU Industries (late challenges), Antimatter Dimensions (e308+ via BigNumber mod), Synergism (auto-buyer scripts), and Idling to Rule the Gods (full god rebirth cycle). I quit games that cap below e50 in the first 100 hours, ship prestige under 3 layers, or call four on/off toggles an "automation surface."**

---

## 1. Verdict

**Stay (conditional) — one layer upgrade from Bounce.**

The Phase 1+2 remediation shipped a real surface addition: `playerPanelPhase2.ts` now gives the player route net-flow math, live rate rows, and a "one more route" readiness delta before every ascension decision. That is spreadsheet-builder bait. The core complaints from 05-26 — automation as toggles, pre-Watershed numeric ceiling opacity, layer 3 prestige absent — are all still structurally true. But the readiness math visibility earns a conditional Stay because the optimization gradient is now actually legible in the UI.

---

## 2. Honeymoon (first 5 min)

Same as 05-26 read: `aboveNumbers.ts` passes the smell test immediately. Custom `{ mantissa, exponent }` BigNumber, clean normalization, `aboveFormat` switches to scientific at e6, `aboveToNumber` correctly returns `null` above exponent 308. Proof scale in `aboveEngineSpike.ts:30` tests `1e420` costs and `3.2e420` height rewards without overflow. Someone who plays incrementals wrote this.

New this build: the `ExpeditionReadinessSummary` type in `playerPanelPhase2.ts` surfaces per-resource progress rows plus a "one more route" projection — before/after readiness percent, Cog delta, Turns delta, per-resource deltas. That shows up in `AscendPanel.tsx:77` via `deriveExpeditionReadinessSummary`. A player who opens the ascension panel in the first five minutes sees not just "you need more Charge" but the exact delta the next route produces. That is the correct NGU first impression: "I can see the math."

---

## 3. Day 1 (first session ~60 min)

**What hooks me:**

`playerPanelPhase2.ts:172` adds `deriveRouteLaunchNetFlowPreview`: for any route, computes cost, passive generation during the route, and reward-on-return across all tracked resources, then produces a signed net-delta per resource. This is route ROI in a tabular format. On day 1 I build this into a spreadsheet to rank routes by net Charge/sec and Insight/sec. That is the spreadsheet-builder hook that was missing 05-26.

`deriveLiveRatesSummary` (`playerPanelPhase2.ts:210`) exposes per-recipe refinery throughput: inputPerSec, outputPerSec, allocation, enabled state. Cross-reference with the route net-flow table and I can model the full resource steady-state. That's Synergism-level transparency.

The `hasAuthoredRouteMemoryPrimer` (`playerPanelPhase2.ts:243`) check in the ascension confirm dialog (`AscendPanel.tsx:519`) is a friction gate that rewards players who engage with the Workbench before ascending. Minor but correct design.

**What bores me:**

The pre-Watershed number scale is still opaque. `balanceProof.ts:38` runs six QA snapshots (fresh through closed-beta-ready) on `state.r[id]` plain numbers. The balance proof does not print what the peak resource values are in those snapshots — it only checks non-negative, finite save export, and route duration >= 4000ms. I still can't tell whether "ascension-ready" has Charge at e4 or e8 or e12. If it's e4, this reads casual-idle. If it's e12, it's NGU-early. The proof does not say.

The Progression Museum (`progressionMuseum.ts`) is five milestones. Unchanged. Five is not a map. NGU Industries ships 40+ so you can see the next ceiling. WTA still looks like it ends at Watershed.

---

## 4. Day 7 / Long-arc — Depth Ceiling

**What makes me come back:**

Works Posture (`AscendPanel.tsx:360`) with before/after delta cards and formula source disclosure. The route duration formula spelled out in `trust.ts:60` is the exact thing I paste into Google Sheets on day 2: `base * loadout * breakpoints * feed chains * Calibration Rail level * Duration Chamber * Works Posture / route speed`. On day 7 I have this formula parameterized and I'm testing Posture swap timing.

The Watershed compression stacking (`watershed.ts:142`): `Math.pow(0.88, count) * Math.pow(0.97, echoes)`. Echo count is now tracked (`state.watershed.echoes`). Running multiple Watersheds compounds compression. That is a real optimization gradient: when do I Watershed vs. when do I spend more cycles to push the Echo count higher first? That's the decision tree I want.

Route net-flow preview now shows me which routes are positive-sum before I launch. On day 7 I'm using this to chain routes that maximize Charge generation while minimizing Scrap drain. The data surface is correct.

**What makes me drop it:**

`automationComposer.ts` is unchanged. Four rows, all toggles. `automationTier` perk (`AscendPanel.tsx:755`): "Reserved for future automation scripting; no current runtime effect." The perk buys nothing. The word "scripting" in the perk description is a promise with zero current surface. By day 7 in Synergism I have written conditional auto-buyer scripts. By day 7 in WTA I have four toggles and a perk slot that does nothing. Path B audience burns out here.

Inventory cap at 18 (`inventoryPressure.ts:5`). Auto-salvage remains design-only (line 65: "future salvage should feed a Collection Archive before deleting anything"). On day 7 I've cleared gear drops on every route. Manual 18-slot management is not strategy, it's friction. This is the second biggest drop risk after automation.

Prestige: still two layers. `watershed.ts` Echo compression is additive within layer 2, not a new dimension. No layer 3 in any code path visible. `gearwellStateChecklist.ts:45` shows the reset mark list: major-expedition and watershed. Two entries. No third prestige hook. The `WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` presumably plans this but zero sim code evidence today.

---

## 5. Cross-archetype Conflicts

The Phase 1+2 changes sharpen the conflict with casual-idle archetypes: the net-flow preview table in `playerPanelPhase2.ts` is dense. A casual player who sees `netDelta` per resource per route will be overwhelmed. The "one more route" readiness calculation (`lines 131-169`) silently runs `completeRoute(startRoute(state, routeId))` — a full route simulation — to compute post-route state. That is impressive sim depth for an optimizer. It is noise to a casual player. WTA is drifting harder toward Path B but the density is not yet earning the depth to justify it, because the automation surface is still toggle-level.

---

## 6. Recommended Next Move

Priority order:

1. **Automation scripting surface, even MVP.** The `automationTier` perk exists. The `AutomationComposerRow` interface already has `nextStopCondition`. Wire one conditional: "if resource X >= threshold, dispatch route Y." Two inputs, one trigger action. That one IF-THEN rule composer flips the automation verdict from Fail to Pass and converts the `automationTier` perk from dead slot to meaningful purchase.

2. **Print the pre-Watershed resource ceiling in the balance proof.** `balanceProof.ts` runs six snapshots. Add a detail line per snapshot that shows `state.r.charge`, `state.r.insight`, `state.r.height` at the peak state. If the numbers are e8+, say so in the QA output. The opacity of the pre-Watershed ceiling is the single biggest reason a Path B player suspects this is cozy-idle in disguise.

3. **Layer 3 ghost UI.** Even a locked card in `AscendPanel.tsx` below the Watershed section that says "Beyond-tier ascension — requires Watershed x5" gives the player a visible ceiling to work toward. NGU keeps players for 4000 hours because the horizon is always visible. WTA currently ends at Watershed in the player's view.

---

## 7. Verdict Shift vs 2026-05-26

Prior verdict (05-26): **"Bounce — but one design decision away from Stay."**

Current verdict (05-27): **Stay (conditional).**

Held on: automation as toggles (unchanged), pre-Watershed ceiling opacity (unchanged), prestige at 2 layers (unchanged).

Moved on: `playerPanelPhase2.ts` is the change that moved me. `deriveRouteLaunchNetFlowPreview` (line 172) and `deriveExpeditionReadinessSummary` (line 114) add real optimizer surface that was absent 05-26. The "one more route" readiness delta — a full route sim run to project post-route readiness percent plus signed Cog/Turn deltas — is exactly the kind of math-on-demand surface that earns a spreadsheet session. It converted "Bounce" to "Stay" because it proves the dev is building toward the optimization gradient, not just decorating a casual idle. But it is conditional: the `automationTier` perk at `AscendPanel.tsx:755` still says "no current runtime effect." The day that perk does something, this becomes unconditional Stay. Until then, a Path B player has the data surface but not the automation surface, and automation is what makes NGU replayable to 4000 hours.

---

## Summary Table

| Axis | Rating | Evidence |
|---|---|---|
| Numeric ceiling | Pass infrastructure / Fail gameplay | `aboveNumbers.ts` correct; pre-Watershed peak still unpublished in QA output |
| Prestige depth | Partial | 2 layers in code; layer 3 absent from `gearwellStateChecklist.ts` |
| Automation surface | Fail | `automationComposer.ts`: 4 toggles, `automationTier` perk "no current runtime effect" |
| Spreadsheet surface | Pass (upgraded from 05-26) | `playerPanelPhase2.ts` net-flow preview is direct route ROI math |
| Hidden mechanics | Pass | Works Posture, Calibration Rail, Echo compression undocumented in tutorial |
| Pacing | Unknown | `balanceProof.ts` snapshots confirm non-negative but don't print peak values |
| Challenge mode | Not found | No strip-buff challenge code in any visible sim file |
