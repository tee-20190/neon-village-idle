# Playtest Verdict — Lore Digger
## What Turns Above (2026-05-27)

I am the Lore Digger. I play idle games 10–15 hours a week, but only when the world earns it. I read every codex entry, I track named NPCs across systems, and I quit games where the fiction contradicts itself or never existed in the first place. I quit games that make me feel like I am operating a spreadsheet with a skin.

---

## 1. Verdict

**Bounce — held from prior panel.**

One structural change moved between builds but not the change that matters: named Fixers now exist in the roster pool (`engine.ts:2139`), but they remain invisible to the player as fiction. The lore surface is still an inch deep everywhere and a mile deep nowhere.

---

## 2. Honeymoon (first 5 min)

The title screen (`src/reimagined/components/TitleOverlay.tsx:27`) still delivers the one sentence that works:

> "You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning."

Tagline "Climb the deeps." Button "Enter The Works." These respect the fiction. The opening log entry (`engine.ts:356`) adds a second beat: "Welcome to The Works. The mechanism turns above you." Two sentences that imply scale, age, indifference — the right register.

That is the complete fiction surface at game entry. After it, the player is in a resource UI. A lore-reader in the first five minutes is scanning for: who am I, what is this place's history, what am I reacting to? WTA answers the first (Fixer), gestures at the second (unnamed mechanism, never stopped), ignores the third.

---

## 3. Day 1 — first-clear lore presence, named characters

### Named characters: two names exist, zero are characters

This is the single structural change vs the prior panel. `engine.ts:254` names the starting Fixer "Tib." `engine.ts:2139` gives the hire roster ten names: Tib, Renn, Mira, Osk, Jule, Pell, Sora, Klin, Voss, Yara. These names exist in code and show up in the UI (Fixer cards display the `name` field per `WorkbenchPanel.tsx:490`).

The problem: these names are cosmetic labels on anonymous slot-counts. Tib has no description, no line of dialogue, no flavor text, no reaction to anything the player does. Tib is indistinguishable from Renn except by the string "Tib." In Hades, Skelly comments on your deaths. In Hollow Knight, Cornifer hums. In A Short Hike, every character has a reason to be there. In WTA, "Tib" is a name floating on a stat block.

The operator callsign `"Kettle-9"` (`workbench.ts:101`) is the player's own handle. The `operatorIdentity.ts` rows — callsign, rig frame, route kit memory count, workshop project count — are inventory summaries. The operator has no backstory, no voice, no history inside the machine.

Named characters with actual personhood: **zero.**

### Gearwell flavor

District names taste right: Sump Works, Gear Stair, Riser Vents, Crown Intake. Route descriptions are mechanical but physically implied: "Pull metal from the slag pits. Slower, richer." (`content.ts:38`) The first-clear hooks in `content.ts:283` (`firstClearProjectHook: "pumphouse_clock"`) chain discovery into projects, which is structurally sound.

But there is no entry that describes what the Gearwell is as a place. No prose about why the mechanism exists, how old it is, who built it, who besides Fixers inhabits it. The Gearwell is treated as known, not as something the player discovers.

### Codex / lore-log surface

None. The Works Ledger (`worksLedger.ts`) tracks mechanical milestones and glossary terms. The Progression Museum (`progressionMuseum.ts`) tracks mechanical milestones: first route return, workshop station online, Route Memory archive, Major Expedition seal, Calibration Rail mark. These are proof-of-progress markers, not lore discoveries.

Route descriptions, upgrade descriptions, tool/mod/token descriptions, project descriptions, rig descriptions — all purely mechanical. The Arc Lamp Cage (`content.ts:706`): slot, stat, value, source route. No lore. Compare FromSoft items: the description tells you who made it, what it was used for, what it implies about the world. WTA items tell you their stat and their source.

The roadmap (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md:98`) mentions Signal Fragments at Band 5–6 (6–20 hrs). Not present.

### Trust: social or numeric?

`trust.ts` exports `deriveAllocationGrammarRows` (Reserve / Flow / Strain / Proof) and `deriveFormulaSourceRows`. These render system-transparency text. "Trust" in the filename means the player trusts the numbers, not social trust between characters or factions. No faction, no relationship, no actor whose opinion of you changes.

### Watershed Echo: meaning beyond mechanic?

Mechanically coherent. The summary `"The Gearwell can open a new face and file an Echo because Above Engine proof passes."` (`watershed.ts:94`) uses good physical language — "open a new face" implies geological scale, real weight.

But what is the Watershed? What does "Echo" mean in the fiction of the machine? Why is it called that? A lore-reader presses "Hold Watershed" after filing two Major Expeditions, four route families, two Seals, and receives a compression reward. They get no story beat, no revelation. The name promises meaning it does not carry.

### Sister-chain canon

Per user's locked memory (`MEMORY.md`): the Sister-Chain Anchor Scenelet v1 (2026-05-08) established a named sister character and dock canon, locked as first character anchor.

Across all files read: **zero reference** to any sister character, dock, or sister-chain relationship. The anchor of a flagship visual design has no textual presence in the sim or UI fiction. This is a consistency failure, not a deferred feature.

---

## 4. Day 7 / long-arc — codex breadth

Nothing to return to read. No lore entry unlocked since day 1. No NPC line queued. No item description that grew with the player's route history. A lore-reader who reads everything visible on day 1 has read everything the game will show them, because the fiction surface does not grow with progression.

The Progression Museum (`progressionMuseum.ts`) is the closest thing to a reward ledger. It has five exhibits: first route return, workshop station, Route Memory archive, Major Expedition seal, Calibration Rail mark. Each is a mechanical state check labeled as a "stage cue" pointing at a visual. These are not lore entries — they are UI milestone markers with no accompanying fiction.

The Day 7 drop-off for a lore-reader happens on Day 1.

---

## 5. Cross-archetype conflicts

The AscendPanel (`AscendPanel.tsx:103`) uses the phrase "Cash in Charge plus route proof to climb." This is an honest mechanical description. It coexists cleanly with the expedition ceremony sequence (`AscendPanel.tsx:553`) which steps through labeled phases ("Filed" / "Now" / "Next"). The ceremony has the right structural gesture — a ritual — but without fiction, it is a progress bar with labels.

The Works Posture system (`AscendPanel.tsx:360`) introduces posture labels that lean toward mechanical: "Balanced," [others via `WORKS_POSTURES`]. No posture has flavor text that locates it in the machine's fiction. "Foundry Posture," if it exists, should imply something about what the Foundry is as a place. Without fiction, posture is build theory, not world.

The ticker (`Ticker.tsx`) surfaces log entries categorized as route / drop / milestone / ascend. Log text is mechanical: "Bought Tempered Picks." "Route complete." No log entry reads as fiction.

No cross-archetype consistency failure identified beyond the sister-chain gap — the mechanical systems are internally consistent. The conflict is between the fiction promised by the names (The Works, The Gearwell, Watershed, Turns Above, What Turns Above) and the fiction delivered by the content.

---

## 6. Recommended next move

Two changes, in order of unlock cost:

**1. Give Tib one line.** When the player assigns Tib to their first job, show one sentence in the ticker that only Tib can generate. Not generic. Not procedural. "Tib takes the pick side of the conveyor. Hasn't said anything yet." That sentence costs one string in the content file. It teaches the player the world has inhabitants with interiority. It makes the hiring system a fiction surface, not a slot count.

**2. Add one lore fragment to the first-clear drop.** The `firstDrop` field on `sump_dive` (`content.ts:284`) fires on first route clear. Attach two sentences to that moment. "The sump reeks of old grease and newer rust. The crew comes back with proof and something nobody expected." Route descriptions already imply a physical world. A first-clear beat proves the world has language. The unanswered "what didn't they expect?" is worth fifty mechanics.

Without these, or something of equivalent lore weight, the fiction surface stays at one paragraph (the title screen). The Lore Digger reads everything in five minutes and has nothing to return for.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (`docs/research/PLAYTEST_PANEL_2026_05_26/lore-digger.md:9`):

> **Bounce — with a clear path to Stay.**

Prior named character count: **0.**

Current named character count in code: Tib + nine roster names (Renn, Mira, Osk, Jule, Pell, Sora, Klin, Voss, Yara) at `engine.ts:2139`. The starting Fixer named Tib is displayed in the WorkbenchPanel via `operator.callsign` / fixer cards.

This is a structural improvement — names exist. But the prior verdict identified two conditions for conversion: (1) give at least one hired Fixer a name with flavor, and (2) give the Sump first-clear a two-sentence lore moment. The Fixer names arrived without flavor. The first-clear lore moment did not arrive.

`engine.ts:2139` — the name array exists. That is the file:line change that partially moved. It did not move my verdict because the names have no accompanying fiction, no description, no line. They are cosmetic. The Fixer named Tib is indistinguishable from a Fixer named "fx_1" in terms of fiction delivered to the player.

The sister-chain consistency failure (`MEMORY.md` records the anchor as a locked first character) remains unaddressed across all files read.

**Verdict held: Bounce.** The path to Stay is the same as prior panel. Nothing in the Phase 1+2 player panel remediation (`84eac37`) addresses lore depth — it addresses mechanical clarity and expedition readiness surfaces. Those are real improvements for other archetypes. They do not move the lore-reader verdict.

---

### Summary findings

| Question | Answer |
|---|---|
| Named characters with personhood | 0 (names exist as cosmetic labels; no NPC has a line, history, or interiority) |
| Named characters as strings in code | 10 (Tib + 9 roster pool: `engine.ts:254,2139`) |
| Codex / lore-log surface | None present |
| Gearwell flavor beyond stat-bucket | Names taste right; no descriptive prose or discoverable fiction |
| Sister-chain canon references | Zero — inconsistency with locked design canon per `MEMORY.md` |
| Operator personhood | Camera with stats; callsign is player-set label only |
| Unanswered questions in fiction | Unnamed mechanism (good discipline); no scaffolding to feel the mystery |
| World depth for 50-hour lore reader | No. Fiction surface does not grow with progression in current build |

**Files read:** `src/reimagined/components/TitleOverlay.tsx`, `src/reimagined/sim/content.ts`, `src/reimagined/sim/operatorIdentity.ts`, `src/reimagined/sim/trust.ts`, `src/reimagined/sim/watershed.ts`, `src/reimagined/sim/progressionMuseum.ts`, `src/reimagined/components/AscendPanel.tsx`, `src/reimagined/sim/engine.ts` (selected ranges), `src/reimagined/components/Ticker.tsx`, `src/reimagined/display.ts`, `docs/research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` (§0–§2).
