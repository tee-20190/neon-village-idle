# Playtest Verdict — Cyberpunk Lifer
## What Turns Above (2026-05-27)

**Internal framing. The word "cyberpunk" appears below as internal genre classification only. It must not appear in any public-facing copy.**

I am the Cyberpunk Lifer. I play idle games 10–15 hours a week, but only the ones where the world earns my attention. I quit games that use a setting as a hat — "industrial slums" as color scheme, not as a place that breathes. I quit when tier names are labels. I quit when the mechanism has no weight. I've been in this world once before (2026-05-26). I'm reading the diff cold.

---

## 1. Verdict

**Stay — with reservation (held, not moved).**

The Phase 1+2 player panel remediation is a systems pass, not an atmosphere pass. The bones are the same: genre-literate writing on the stage and route surfaces, hollow operator identity, silent audio layer, functional-voice refinery labels. New player-panel machinery (`playerPanelPhase2.ts`, `sessionSignals.ts`, `display.ts`) adds readiness tracking, ticker signals, net-flow previews, and document title cycling — all mechanically competent, atmospherically inert. The world is exactly as promising and exactly as unfinished as it was yesterday.

---

## 2. Honeymoon (first 5 min) — tonal authenticity

Unchanged from the prior verdict. `TitleOverlay.tsx:27-29`: "You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning." That sentence still does the job. "Enter The Works" not "Start Game." "Climb the deeps." These three words are still the right three words.

The stage SVG tier labels (`Stage.tsx:317-327`) are unchanged and still the strongest single atmospheric decision in the codebase:

```
The Veil         opacity 0.34
The Crown        opacity 0.40
Rainline/Horizon opacity 0.52
The Risers       opacity 0.64
The Gears        opacity 0.78
The Works        opacity 0.98, highlighted mint
```

This opacity gradient communicates that the upper tiers are real but occluded by the mechanism itself. Verticality is felt before a single number ticks. Nothing in Phase 1+2 touched this.

The `display.ts` route-family color tokens added in this build map each family to a distinct hue — sump as `#84f7d5` (mint, below-waterline bioluminescence), gear as `#ffca7a` (heat-source amber), riser as `#b9a8ff` (pressure-violet), crown as `#79d9ff` (arc-blue altitude). These are correct genre colors applied to vertical progression. `display.ts:50-83` is quiet atmospheric work that reads as a developer who knows what cold neon looks like at altitude.

---

## 3. Day 1 — Works-voice, refinery labels, directives

**Unchanged problems:**

The refinery recipe labels (`content.ts:246, 254`) are still `"Scrap -> Power"` and `"Power -> Light"`. Arrow notation in a menu-heavy game set inside a named industrial mechanism. Every object adjacent to these labels has genre-aware naming: "Brass Manifold" (upgrade), "Pumphouse Clock" (project), "Riser Echo Baffle" (breakpoint). The refinery labels remain the single most jarring tonal gap in the first session. They read as if copied from a design spec that never got a world-voice pass.

The route directive labels (`content.ts:432-486`) are unchanged: "Balanced survey," "Material haul," "Route proof," "Expedition prep." Still accurate, still toneless. Still the dev writing in game-design voice rather than world voice.

**New in Phase 1+2 — atmospherically neutral:**

`sessionSignals.ts` adds document title cycling: "Route ready," "Route returned," "Major Expedition ready," "Idle." Functional. No world voice. `display.ts:23-31` adds `RESOURCE_LABELS` mapping resource IDs to display names — "Scrap," "Power," "Light." Sensible. No atmospheric texture. The `playerPanelPhase2.ts` module adds expedition readiness summaries and route net-flow previews. All labels are functional ("Charge," "Height," "Insight" thresholds as named columns). No missed opportunity so severe as the refinery labels, but no atmospheric addition either.

The ticker signals (`sessionSignals.ts:28-37`) classify log entries into route/drop/milestone/ascend/action/system tags for display. Correct. The tag labels (`tickerEventTagLabel`) return uppercase functional strings. There was an opportunity here to use world-voice tag names — "PROOF" instead of "MILESTONE," "HAUL" instead of "ROUTE" — and it wasn't taken.

---

## 4. Day 7 / long-arc — colossal-mechanism atmosphere

The Watershed system (`watershed.ts:94`) still has the right atmospheric shape. "The Gearwell can open a new face and file an Echo because Above Engine proof passes." "Open a new face" is geological/industrial vocabulary. The mechanism has interior surfaces that the player reveals by proof. This is place-as-verb: the world changes because you did things in it.

The `WORKS_GLOSSARY` entries (`worksLedger.ts:91-139`) define terms like:

- "The Works Ledger" — "The never-lost proof book: certified route returns, preserved route memory, calibration marks, and expedition choices." (`worksLedger.ts:99-101`)
- "Major Expedition" — "The controlled reset climb: temporary cycle state converts into Cogs, Turns Above, Ledger proof, and a clearer next bottleneck." (`worksLedger.ts:122-125`)

These definitions are written in world-voice. "The controlled reset climb" describes a prestige mechanic as a narrative event. "The never-lost proof book" gives the ledger an identity as a durable physical object in the mechanism, not a save-state variable. This is the dev's best writing surface and it's buried in a glossary most players will not read in their first seven days.

The long-arc problem is unchanged: the audio layer (`audioHooks.ts:23-45`) is entirely procedural hooks with no claimed assets. Four cues defined, all marked "Procedural Web Audio bridge; no final [X] asset is claimed." The mechanism is visually reactive to production intensity but aurally dead. At day 7, you have learned to love the gear animation, the light pillar, the charge battery. You have not learned to love the sound of the mechanism because it has no sound. This is the single largest atmospheric gap and it was not addressed in this build.

---

## 5. Cross-archetype conflicts (you vs cozy-lover)

The Cozy Lover wants warmth, organic texture, soft palette, low-stakes progress. WTA's palette — `#060810` deep background, `#84f7d5` mint accent, `#ffca7a` amber — is not warm. The background is cold. The gears are industrial silhouettes against near-black. The cozy-lover is buying something that will not feel like what they expect.

This is not a conflict I want resolved in the Cozy Lover's favor. The palette is correct for what WTA is. The cozy label on the Steam capsule (if it ever applies) will cause returns from the Cozy Lover and keep-plays from the Lifer. The dev should know the Cozy Lover buy is a mismatch with this palette and resist softening it.

---

## 6. Recommended next move

The player panel systems added in Phase 1+2 are necessary infrastructure. They don't move the atmospheric needle. The three surface-area gaps from the prior verdict remain exactly as filed:

1. **Refinery recipe labels.** `content.ts:246, 254`. Two rename-passes. "Scrap Burn Line" and "Light Vent Channel" are placeholder suggestions — the voice is "Brass Manifold," not "Scrap -> Power." This is a 20-minute change that closes the largest tonal gap in the first session.

2. **Audio ambient layer.** `audioHooks.ts`. The hooks exist. A single procedural industrial drone scaled to `workIntensity` would transform the atmospheric register. The world has light sources that respond to state. It needs a sound source that does the same.

3. **Operator identity voice.** `operatorIdentity.ts:11-47`. The four rows are still a stat-bag. One sentence of diegetic flavor per row. "Three sessions filed on the Coil Ledger" → "Three sessions filed on the Coil Ledger in the lower Works. The ledger smells like hot metal and record grease." This is not scope; it's two hours of writing.

The Phase 1+2 build makes the game more mechanically legible. It does not make the world more real. The Lifer's verdict does not move on mechanical legibility alone.

---

## 7. Verdict shift vs 2026-05-26

Now reading: `docs/research/PLAYTEST_PANEL_2026_05_26/cyberpunk-lifer.md`.

Prior verdict line: **"Stay — with reservation."**

**Held. Verdict does not move.**

The 2026-05-26 verdict cited three gaps in rank order: operator identity (stat-bag), audio (null), refinery labels (game-design voice). All three gaps are present in the 2026-05-27 build without change. The files that moved the prior verdict to "with reservation" were `operatorIdentity.ts:11-47`, `audioHooks.ts:23-45`, and `content.ts:246,254`. None of those lines changed.

What changed in Phase 1+2: `playerPanelPhase2.ts` (new), `sessionSignals.ts` (new), `display.ts` (new), route-family color tokens, expedition readiness summaries, net-flow previews, ticker tag classification. These are correct mechanical additions. None of them write in world-voice. None of them address the audio layer. None of them touch the operator identity surface.

The dev delivered what the commit said: "Phase 1+2 player panel remediation." That is a systems pass. The atmospheric reservation is structural to the current build, not coincidental. It moves when the three surfaces get a voice pass, not before.

---

| Question | 2026-05-26 Finding | 2026-05-27 Finding | Delta |
|---|---|---|---|
| Does "Gearwell" feel like a place? | Yes — structural entity, geological vocab | Unchanged | None |
| Where is verticality expressed? | TierLabels, opacity 0.34→0.98 | Unchanged | None |
| Does writing have atmospheric texture? | Uneven: yes in routes, no in refinery/operator | Unchanged | None |
| Is the palette correct? | Yes — cold near-black, mint, amber, arc-blue | Route-family colors added in display.ts; correct | Slight improvement |
| Does audio suggest the setting? | No — hooks exist, no assets | Unchanged | None |
| Does the dev love the genre? | Yes | Yes | Unchanged |
| Would a Disco Elysium fan be impressed? | By route stamp and title screen, yes. Operator panel, no. | Unchanged | None |

---

*Internal classification: industrial-decay atmospheric fidelity audit. Not for public copy.*
