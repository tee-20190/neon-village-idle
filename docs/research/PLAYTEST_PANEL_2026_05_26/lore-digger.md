# Playtest Verdict — Lore Digger

I am the Lore Digger. I play idle games 10–15 hours a week — but only when the world earns it. I quit games that make me feel like I'm operating a spreadsheet with a skin. I stay when the fiction is buried, not broadcast.

---

## Verdict

**Bounce — with a clear path to Stay.**

The skeleton of a world exists. The names taste right. The structure is honest. But right now WTA is a mechanism, not a place. The fiction surface is an inch deep everywhere and a mile deep nowhere. A lore-reader has nothing to excavate after the first screen.

---

## Honeymoon (first 5 min)

The title screen (`src/reimagined/components/TitleOverlay.tsx`) lands one sentence that works:

> "You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning."

"A mechanism that has never stopped turning" is good. It implies scale, age, indifference. The tagline "Climb the deeps." is evocative. The button "Enter The Works" respects the fiction.

That is the entire fiction surface at game entry. One paragraph. After that, the player is in a resource UI.

A lore-reader in the honeymoon window is scanning for: Who am I? What is this place's history? What is happening that I'm reacting to? WTA answers the first question (Fixer), gestures at the second (unnamed mechanism, never stopped), ignores the third entirely.

---

## Day 1 (first session, ~60 min)

### Named characters: zero

After a full read of every file in scope, the named character count across the entire codebase is **zero**. There are no named NPCs. No named Fixers. No named crew members. No named contacts. The "callsign" field in `operatorIdentity.ts` (`state.workbench.operator.callsign`) is the player's own handle — not a character in the world.

The "Fixer" is the player's job title, not a person. The "Fixers" hired via `fixer_slot` upgrades are anonymous slot-counts. Nothing in the content data (`src/reimagined/sim/content.ts`) names a single inhabitant of The Works, The Gearwell, or anything above.

For a lore-reader, this is a session-one quit signal. I hire my first Fixer and they have no name, no line, no existence beyond "+1 to parallel job count." In Hades, every character has a voice. In Hollow Knight, every NPC has a soul. In A Short Hike, Claire talks to five strangers and each one lands. WTA hires eight anonymous units.

### Does "Gearwell" have flavor beyond stat-bucket?

Barely. The route data in `content.ts` uses district labels — "Sump Works," "Gear Stair," "Riser Vents," "Crown Intake" — and these names taste right. "Sump Works" implies industrial decay. "Riser Vents" implies vertical pressure. But there is no description of what these places look like, smell like, feel like, or why they exist. Each route description is purely mechanical:

- "Scour the conveyor for usable scrap." (Pick Scrap)
- "Pull metal from the slag pits. Slower, richer." (Hot Salvage)
- "Chase the steam line. Risk gets you Power." (Vent Run)
- "Map a safe stair through exposed teeth for Height and Charge." (Gear Stair Survey)

These are good job descriptions. They imply a physical world. But they stop there. "The slag pits" — whose slag? From what process? How old is this installation? "Exposed teeth" — teeth of what scale? Are workers afraid of them? The description is tactile but not inhabited.

The Gearwell itself — the named starting tier — has no entry that tells me what the Gearwell is as a place. There is no codex entry. No in-game description. The word appears in route labels, upgrade labels ("Gearwell Window" project), and roadmap docs. It is treated as known, not as something the player discovers.

### Is there a codex / lore-log surface?

No. There is no codex, no lore log, no item-description lore layer in the FromSoft sense, no discoverable text beyond:
- Route descriptions (mechanical, no flavor prose)
- Upgrade descriptions (purely mechanical)
- Tool/Mod/Token descriptions (purely mechanical)
- Project descriptions (purely mechanical)
- Watershed summary text (mechanical/procedural)

The roadmap (`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`) mentions "Signal Fragments" as a future resource that could "reveal formulas, route conditions, lore nodes" — but this is a future feature, not a present surface. The museum (`progressionMuseum.ts`) tracks mechanical milestones, not lore discoveries.

The closest thing to a lore surface is the route `nextUnlockHint` field. Example from `sump_dive`: "Gear Stair at 10 Height, Pumphouse Clock at 2 Insight." That is a progression hint, not a lore fragment.

### Does the operator have personhood?

No. `operatorIdentity.ts` derives four rows: callsign (player label), active rig frame, route kit memory count, workshop project count. These are inventory summaries. The callsign is a string the player set. The operator has no background, no voice, no history inside the machine. They are a camera with stats.

This is the deepest miss for the lore-reader archetype. In Disco Elysium, the protagonist has a history that the player uncovers. In Citizen Sleeper (the design touchstone the roadmap invokes), the Sleeper has a specific corporate origin and a specific existential condition that the fiction explores. The WTA operator exists only as a holder of gear slots.

### Is "trust" socially rendered?

No. `trust.ts` exports `deriveAllocationGrammarRows` and `deriveFormulaSourceRows`. These render as system-transparency text: Reserve / Flow / Strain / Proof. The "trust" in the filename refers to system legibility — teaching the player to trust the numbers — not social trust between characters or factions. There is no faction, no relationship, no actor in the world whose opinion of you changes. The filename implies personhood that the contents do not deliver.

### Does "Watershed Echo" have meaning beyond a reward mechanic?

Mechanically, yes — it is well-constructed. `watershed.ts` gives the Watershed its own readiness requirements, a kept/reset/converted contract, proof marks, and route compression layering. The summary text `"The Gearwell can open a new face and file an Echo because Above Engine proof passes."` is evocative. "Open a new face" is good physical language.

But there is no answer to: what is the Watershed? Why is it called that? What does it mean that the Gearwell "opens a new face"? Is the Watershed a place? A phenomenon? An event in the machine's history? A lore-reader finishes two Major Expeditions, earns all four route family proofs, files two Seals, and presses "Hold Watershed" — and receives a compression reward. They get no story beat, no revelation, no glimpse of what opened. The name promises meaning it does not yet carry.

### Sister-chain canon references

Per the user's locked memory, the "sister-chain anchor scenelet v1" (shipped 2026-05-08) established a sister character and dock canon. There is **zero reference** to any sister character, dock, or sister-chain relationship anywhere in the read files. No named sister. No dock location. No NPC continuity from the flagship visual design into the sim or UI fiction.

This is a consistency failure: a named character (the anchor of a flagship visual) has no textual presence in the game world. If a player somehow saw the scenelet visual and then played the game, the character does not exist in any text they can find. The canon established in design is not reflected in code.

### Where are the unanswered questions left in the fiction?

The roadmap (`§2`, game map table) does leave deliberate mystery: the mechanism is "unnamed in-fiction" per direction lock. That is good lore discipline. The six-tier ascension world (Works → Gears → Risers → Horizon/Rainline/Mist → Reaches/Crown/Veil → Beyond) implies vast unknowable space above, which is a solid structural choice. "What turns above?" is the right question to leave unanswered at game start.

But right now the player is not asked the question in a way that lands emotionally. They are told the mechanism is large; they are not shown it. They are told they are at the bottom; they are not given a reason to want to reach the top beyond the numeric reward. Mystery requires contrast — something known against which the unknown presses. WTA currently has neither shore well enough populated to feel the depth between them.

---

## Day 7

There is nothing to come back to read. No lore entry unlocked yesterday. No NPC line queued. No item description to parse for implication. The player who reads everything they can see on day 1 has read everything the game will ever show them, because the lore surface does not grow with progression.

The roadmap promises Signal Fragments and lore nodes at Band 5–6 (Crown Intake / Rainline Stations, 6–20 hrs). If those ship as designed, a lore surface could emerge. But that is 6–20 hours away, and nothing before it rewards the reader archetype. The Day 7 drop-off for a lore-reader happens on Day 1.

---

## Top 3 Concerns

### 1. Zero named characters across the entire codebase

`src/reimagined/sim/content.ts` — entire file. `src/reimagined/sim/operatorIdentity.ts` — full read. No NPC, no Fixer with a name, no contact, no crew member, no faction representative. The game uses "Fixers" as an anonymous unit label. The player hires and manages people who do not exist as people. This is a structural fiction failure, not a missing polish item. Without at least one recurring named character in the first session, the lore-reader has nothing to track between sessions.

### 2. No in-game lore surface at all — not even item description flavor

Every description in `content.ts` (jobs, upgrades, recipes, routes, projects, tools, mods, tokens, rigs) is purely mechanical. "Sump Salvage Dive: A short crew run below the conveyor. Good first route proof." The Arc Lamp Cage ("Arc Lamp Cage", slot: lamp, stat: lightRate, value: 0.55, source: "Riser Echo Run") has no lore attached. Compare to a FromSoft item: the description would tell you who made it, what it was used for, what it implies about the world. WTA items tell you their stat and their source route. The fiction layer is entirely absent from the drop system, which is typically the richest lore surface in an idle game.

### 3. Sister-chain canon inconsistency

The user's memory records that the Sister-Chain Anchor Scenelet v1 (2026-05-08 eighth flagship) established a named sister character and dock canon, locked as first character anchor. That character does not appear — by name, by reference, by implication — in any file read. The visual flagship and the sim/UI fiction are disconnected. Canon locked in design has no corresponding text presence in the sim or UI — that is a consistency failure, not a deferred feature.

---

## What Would Convert Me

One change that flips my verdict from Bounce to Stay:

**Give the Sump Salvage Dive first-clear a two-sentence lore moment.** When the player files their first route return, show a text beat — not a wall of prose, not a codex entry, just two sentences from the Gearwell. Something like: "The sump reeks of old grease and newer rust. The crew comes back with proof and something nobody expected." Then attach the first-clear drop to that beat.

This costs one content entry. It teaches the player that the world has language. It makes the drop feel like discovery rather than a float roll. And it opens the question: what didn't they expect? That unanswered question is worth fifty mechanics.

Secondary: give at least one hired Fixer a name. Not all eight. One. When the player buys the first `fixer_slot`, generate or hardcode a name ("Kern. First hire. Carries a coil basket."). The roster grows as a cast, not as a slot count. That single change makes the Fixer system a lore surface.

Without either of these, the game is a well-built mechanism with no inhabitants. The mechanism is impressive. The Gearwell is a good name. "What Turns Above" is a great title. But a title is a promise, and right now the fiction inside the box does not honor it.

---

## Summary Findings

| Question | Answer |
|---|---|
| Named characters anywhere in code | 0 |
| Codex / lore-log surface | None present |
| "Gearwell" flavor beyond stat-bucket | Names taste right; no descriptive prose |
| Sister-chain canon references | Zero — inconsistency with locked design canon |
| Operator personhood | Camera with stats; callsign is player-set label only |
| Unanswered questions in fiction | Unnamed mechanism (good); no scaffolding to feel the mystery |
| World depth for 50-hour lore reader | No. Lore surface does not grow with progression in current build |

**Files read:** `src/reimagined/sim/content.ts`, `src/reimagined/sim/operatorIdentity.ts`, `src/reimagined/sim/trust.ts`, `src/reimagined/sim/watershed.ts`, `src/reimagined/sim/progressionMuseum.ts`, `src/reimagined/components/AscendPanel.tsx`, `src/reimagined/components/TitleOverlay.tsx`, `docs/research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` (§0–§5.7).
