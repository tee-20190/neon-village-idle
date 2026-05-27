# Playtest Verdict — Cozy Lover

**I am a cozy-first player. I play idle games 4–6 hours a week in short sessions. I quit games that have no names, no faces, no music, and nothing that feels like a return to a place.**

---

## Verdict

**Bounce — with a specific condition for conversion.**

The Gearwell has genuine soul. The place has a name, a vertical hierarchy, and machine-flavored language with warmth underneath it. But there are zero named characters in the released code, audio is hooks-only with no assets, and the progression museum is entirely numeric. The cozy thread is not absent — it's in the bones — but it has not yet been woven into the surface the player actually touches.

---

## Honeymoon (first 5 min)

The title overlay (`src/reimagined/components/TitleOverlay.tsx`) does something right. "You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning." That single line does more than any stat card. The tagline "Climb the deeps" is evocative. The art reference (`gearwell_works_title_1280.webp`) implies something painterly exists.

Then the stage loads. The SVG in `Stage.tsx` (lines 79–208) is rich: animated gears, an upper mystery zone with stars, tier labels fading up into fog — The Veil, The Crown, Rainline/Horizon, The Risers, The Gears, The Works. Each label printed at increasing opacity toward the bottom, The Works in teal at full brightness. This is the single strongest cozy moment in the prototype. It reads like a place, not a level select. I feel something when I see those fading names above me.

But: no music. `src/reimagined/sim/audioHooks.ts` is entirely hooks with `assetStatus: "Hook only; no route-return audio asset is claimed."` — all three cues, for route return, project complete, and Major Expedition, are wired but silent. A cozy player's first minutes are quiet in the wrong way.

---

## Day 1 (first session, ~60 min)

The job descriptions in `src/reimagined/sim/content.ts` have texture I respond to:

- "Scour the conveyor for usable scrap." (Pick Scrap)
- "Pull metal from the slag pits. Slower, richer." (Hot Salvage)
- "Chase the steam line. Risk gets you Power." (Vent Run)
- "All the way down. Best for late-tier scrap." (Deep Haul)
- "Through the great gears. High light yield via Power haul." (Cathedral Route)

These are not generic. "Chase the steam line" has the same energy as Cozy Grove sending you into the fog. The route descriptions carry this further: "A short crew run below the conveyor. Good first route proof." The word "crew" is doing work — it implies people.

But I never meet anyone. The crew on the Sump Salvage Dive is unnamed. The Fixers on the Works floor are colored dots with a progress bar. The upgrade "Hire Fixer" hires a dot, not a person.

`src/reimagined/sim/operatorIdentity.ts` is the closest thing to a character. The operator has a `callsign` — the test in `engine.test.ts:101` shows "Kettle-9" as the expected value. One named entity: Kettle-9. That is the entire named-character roster. No one else. No shopkeeper, no expedition contact, no voice in the machine.

`src/reimagined/sim/trust.ts` is not a character system. It is a formula transparency tool — rows labeled Reserve, Flow, Strain, Proof that explain refinery math and route reserves. The word "trust" here means "player understanding of the engine," not "your relationship with someone in the world." This is well-designed for the NGU audience and completely invisible to the cozy one.

`src/reimagined/sim/progressionMuseum.ts` has five exhibits — First route return, Workshop station online, Route Memory archive, Major Expedition seal, Calibration Rail mark. All numeric. The "stage cues" point to visual states ("cycle memory seals at the bottom rail"), which is good, but no exhibit is story-shaped. "Your first route proof is filed" beats "First route return" in isolation, but neither has a character voice attached.

The AscendPanel (`src/reimagined/components/AscendPanel.tsx`) has a ceremony — `majorExpeditionCeremonyPlan` steps through labeled beats before the reset. The ceremony overlay reads "Filed / Now / Next" as it progresses. This is ritual, not narrative, but it's the closest thing to a story beat in the UI. The confirm dialog (lines 450–488) reads: "This resets Scrap, Power, Light, Charge, Height, Insight, active jobs, active route, and cycle upgrades. You keep Cogs, perks, gear, rigs, Workshop projects, automation settings, lifetime stats, and any Route Memory-certified launch compression." Clean and honest, but purely mechanical in voice.

I am engaged, but I am not attached to anything yet.

---

## Day 7 (return cadence)

The roadmap (`docs/research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`) has band 6 labeled "Rainline Stations" with "Companions/crew identities, Conditions, first Seals." This is where cozy would normally live. That is 20–60 hours of play away, behind a second prestige layer. The roadmap does explicitly use the word "cozy" in the design thesis: "What Turns Above should become a vertical, cozy, NGU-depth optimizer."

But Band 6 is not in the current code. The word "companion" appears nowhere in the released sim files I read. "Crew identities" is a band-6 promise, not a band-0 delivery.

The daily ritual a cozy player would grab onto — return, check on a character, see if anything changed — does not exist yet. The route return stamp (`Stage.tsx` lines 1017–1049) has the bones: "ROUTE RETURN / FIRST CLEAR / Crew returned / haul logged / Handoff logged at the Works." The word "crew" appears. The stamp is visual. This could be a moment of return if someone were there to greet you, but no one is.

The Watershed description (`src/reimagined/sim/watershed.ts` line 94–95) has the best ambient fiction: "The Gearwell can open a new face and file an Echo because Above Engine proof passes." This is language with mystery. The mechanism's metaphysics — the "face" opening, the machine filing proof — implies something alive. But it is a system description, not a character speaking.

By day 7 I have probably quit. Not because the game is bad, but because there is nothing to come back to that feels personal. Stardew has Penny. Cozy Grove has the bears. This game has Kettle-9's callsign in a workshop row.

---

## Top 3 Concerns

**1. Zero named characters accessible at launch.**

`src/reimagined/sim/content.ts` (961 lines) contains no named characters. Jobs, upgrades, recipes, routes, tools, mods, tokens, rigs, perks — all are named things, not people. The operator callsign ("Kettle-9" per `engine.test.ts:101`) is the entire roster, buried in a Workshop sub-row in `operatorIdentity.ts`. The route descriptions say "crew" and "Fixer" but attach no names. The cozy threshold for me is at least 2–3 named entities by the 15-minute mark; the current prototype has fewer than one.

**2. Audio is hooks-only — no warmth, no silence-breaking moment.**

`src/reimagined/sim/audioHooks.ts` (65 lines) defines three cues: route return sting, project completion clank, Major Expedition seal. All three carry `assetStatus: "Hook only; no route-return audio asset is claimed."` The restraint notes are sensible ("Sound toggle gates playback; visuals and copy remain sufficient"), but visuals and copy cannot carry the emotional weight of a warm audio layer alone. The first route return — the moment a cozy player would feel the game has a heartbeat — is silent. A single soft ambient loop would change this evaluation substantially.

**3. Progression milestones are numeric, not narrative.**

`src/reimagined/sim/progressionMuseum.ts` (82 lines) has five exhibits. Every `detail` is a count: "14 route returns filed in The Works," "3 projects online: Pumphouse Clock, Coil Ledger, Gearwell Window." The `stageCue` fields hint at visual responses ("Cycle memory seals at the bottom rail"), but no exhibit fires a story beat, a character voice, or a line of fiction. Spiritfarer's progression moments are conversations. Cozy Grove's are requests completed. WTA's are numbers acknowledged. The exhibit structure is already in place — it just needs authored strings.

---

## What Would Convert Me

One targeted change flips my verdict: **give the route return a name and a voice.**

When the Sump Salvage Dive crew returns, the stamp should say something like: "Kettle-9 filed the haul. First time down the Sump. The scrap is clean." Not a novel. One authored line per first-clear, maybe three for the Major Expedition ceremony. The infrastructure (`RouteReturnStamp` in `Stage.tsx`, the `firstClearProjectHook` field in every route def, the `completionReport.ceremony` string already rendered in `AscendPanel.tsx` line 183) is already there. The authored text is not.

Secondary ask: one ambient audio loop. Not aggressive. Soft synths, low hum, the sound of machinery breathing. Even a placeholder that's warm would tell me I'm in a place, not a spreadsheet.

If those two changes land before I finish band 1, I stay. Without them, I am gone before the first Major Expedition.

---

## Is Cozy Surviving as Co-Primary?

Structurally: yes, the skeleton is cozy-compatible. The Gearwell is a place with a name, a vertical hierarchy, and language that implies life. The tier labels fading into fog in `Stage.tsx` are the best cozy moment in the current build. The job descriptions have warmth. The route return stamp has ceremony.

Practically: cozy is being crowded out by NGU depth. The trust system is transparency math. The operator identity system is a gear-and-project ledger. The progression museum is counts. The Watershed fiction ("the Gearwell opens a new face") is buried behind mechanics explanations. Band 6 is where cozy lives on the roadmap — 20–60 hours in. A cozy player will not reach band 6.

The cozy thread is present in the world-building and absent in the surface. That is the gap. It is fixable without scope creep: authored first-clear strings, a callsign with a voice, one audio loop. The bones are good. The warmth has not been woven in yet.

---

*Files read: `src/reimagined/sim/content.ts`, `src/reimagined/sim/trust.ts`, `src/reimagined/sim/operatorIdentity.ts`, `src/reimagined/sim/progressionMuseum.ts`, `src/reimagined/components/AscendPanel.tsx`, `src/reimagined/components/TitleOverlay.tsx`, `src/reimagined/components/Stage.tsx`, `src/reimagined/sim/audioHooks.ts`, `src/reimagined/sim/watershed.ts`, `docs/research/WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`*
