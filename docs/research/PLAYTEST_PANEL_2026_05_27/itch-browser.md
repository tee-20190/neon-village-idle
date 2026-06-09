# Playtest Verdict — Itch.io Browser
## What Turns Above (2026-05-27)

I am the Itch Browser. I play idle and incremental games 10-15 hours a week across itch.io, Newgrounds, and browser tabs. I quit games that feel like someone checking a genre box. I stay when the dev has an obsession I can feel through the seams.

---

## 1. Verdict

**Stay (conditional) — the voice gap I flagged yesterday is still open, but a new layer of player-facing session legibility landed and it is doing real work.**

---

## 2. Honeymoon (first 5 min)

The title screen is unchanged from yesterday. "Climb the deeps." / "You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning." Still correct. Still the best three-word tagline in the itch.io idle space this week. The stage panel tier labels still fade from THE WORKS at 98% opacity to THE VEIL at 34% — cosmic register visible from second one, which is the right call for an itch.io pre-Steam drop.

What's new in the first impression: `sessionSignals.ts` now drives the document title dynamically — the browser tab reads "Route returned" or "Major Expedition ready" or "Route ready" depending on game state (`deriveDocumentTitleStatus`, lines 52-66). This is a small thing. It is not a small thing for itch.io. When I tab away and come back, the tab title is a status update from The Works. That is diegetic pull. Spiritfarer did this in early demos. This dev is doing it in pre-Steam browser idle.

The `StageProgress.tsx` component is new in this build. The progression surface is gaining a legibility layer that wasn't present yesterday. I have not read the full implementation but the file exists and is wired into the build at `src/reimagined/components/StageProgress.tsx`.

---

## 3. Day 1 — diegetic Works documents

The Works session feedback loop is where this build adds most of its Day 1 weight. `playerPanelPhase2.ts` is a new module (lines 1-60 read). It surfaces expedition readiness with per-resource rows: charge, height, insight — each with `have`, `need`, `missing`, and `progress` fields. This is not "fill three bars." This is a Works filing system showing you exactly where your shortfall is, in the language of The Works economy. The `ExpeditionReadinessSummary` struct is the kind of design decision that shows up in Idle Loops and Realm Grinder — transparency as respect for the optimizer-player.

The route return stamp flow is unchanged and still the strongest diegetic moment in the game. "ROUTE RETURN / FIRST CLEAR" as a shipping document from an industrial world — still unlike anything else in the browser idle space.

The `worksLedger.ts` Atlas clues are still the sleeper mechanic — "Repeated Sump proof teaches the Ledger how to reduce Sump launch waste" (line 71-73). The game is teaching you its own rules through diegetic Ledger entries. That is a Disco Elysium structural move inside an idle game, and it is still mostly invisible at minute 20. That invisibility is the correct choice for the NGU-depth audience; it is the wrong choice for the itch.io browser who tabs out at minute 12.

The offline progress module (`offlinePhase2.test.ts` now exists — this is new work from this build). Offline legibility matters for itch.io retention because I close tabs. If the game can tell me what happened while I was gone in the language of The Works, that is a session hook. I am reading the test file name as evidence that offline signaling improved, not the implementation itself.

---

## 4. Day 7 / long-arc

The long-arc story is unchanged: Watershed Echo is still the most mechanically novel prestige design in the file. `watershed.ts` lines 141-143 — `Math.pow(0.88, state.watershed.count) * Math.pow(0.97, state.watershed.echoes)` — dual-tracked compression multiplier compounding separately on Watershed count and Echo count. This changes route topology each cycle, not just global speed. Still not being charitable. Still novel.

The `aboveEngineSpike.ts` proof at `1e420` is still there and still passing. The dev is not pretending BigNumber is future work. The save format has mantissa/exponent pairs. The cascade from first prestige to BigNumber territory has a verified handoff. This is the kind of technical commitment that makes a Day 7 player trust that the depth is real.

What the Phase 1+2 remediation appears to add to Day 7: more legible session signals. If `sessionSignals.ts` correctly drives unread-count notification via `countUnreadLogEntries` (lines 17-26), then a returning player sees "(3) Route returned - What Turns Above" in the tab before they click back in. That is the itch.io equivalent of a push notification. For a game that asks you to come back repeatedly across 100+ hours, this is not cosmetic.

---

## 5. Cross-archetype conflicts

The itch.io browser and the optimizer-idle veteran share no real conflict here. The game is correctly niche — it is not trying to be Steam-broad. The vocal visual layer (stage SVG, route return stamp, tier labels) serves the atmospheric-narrative crowd without bloating the mechanical surface. The Works panel crank button, fixer dots, and refinery are legible without tutorial copy. The NGU optimizer can ignore the diegetic register entirely and still find enough numbers to optimize.

The itch.io browser's conflict is with the ambient-idle player who is not an optimizer. The upgrade descriptions are still in mechanical copy voice ("Push the Light soft-cap ceiling higher" — `content.ts` line 183). The operator identity is still generic (`operatorIdentity.ts` — no "Works-born," no "Fixer-class," no diegetic document register). These surfaces still speak to a player who is already inside the game, not to a browser who needs the voice to carry them past the upgrade panel.

---

## 6. Recommended next move

The operator identity gap from yesterday's report remains unaddressed in this build. `operatorIdentity.ts` still generates four rows that read like a loadout screen — callsign, rig frame, route kit count, project count. None of those rows use the Works vocabulary established in `CREATIVE_DIRECTION_2026_05_17.md` lines 61-63: "Works-born / from the Works / Works folk," "The Sump," "The Forge," "Catwalk Three." The operator identity should feel like a filing from the Works registry, not a character sheet. One line: change `"Rig Frame ${state.rigs.activeFrame}"` to something that puts the rig in a Works location — "Rig mounted in Catwalk Three" or "Frame registered at The Anvil." That single change costs 15 minutes and increases immersion at the moment of maximum player investment.

Secondary: the Atlas clue system in `worksLedger.ts` needs one more point of entry earlier in the session. "Sump pressure bottleneck" (line 70) unlocks through repeated Sump proof — but the itch.io browser who tabs out at minute 20 never sees it. One line in the route return stamp that says "Filed in the Ledger — check Atlas" would surface the system without breaking the diegetic register.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (2026-05-26): **"Stay — with one caveat about the voice-to-mechanics gap."**

This verdict (2026-05-27): **Stay (conditional)** — same lane, no directional movement.

The Phase 1+2 remediation added measurable work: `sessionSignals.ts` (document title as diegetic status pull), `playerPanelPhase2.ts` (expedition readiness transparency), `offlinePhase2.test.ts` (offline legibility evidence), `StageProgress.tsx` (new progression surface). These are real improvements to session legibility. They did not address the two concerns I named yesterday: operator identity voice and the upgrade panel copy register.

File:line that moved me (modestly): `src/reimagined/sim/sessionSignals.ts:49` — `deriveDocumentTitle` now surfaces "Route returned / Major Expedition ready / Route ready" as the browser tab title. This is diegetic pull in the correct itch.io register. Small. Real. Counts.

File:line that failed to move me: `src/reimagined/sim/operatorIdentity.ts:22-45` — four identity rows, none of which use Works vocabulary. Yesterday I said "the operator is the player's face in The Works — if it reads like a loadout screen, the immersion layer breaks." This is still true. Build `84eac37` did not touch this file.

I am holding Stay (conditional). The dev has taste and commitment. The gap is narrow. The operator identity fix is one deliberate afternoon.

---

*Verdict written 2026-05-27 against commit `84eac37` ("Implement Phase 1+2 player panel remediation"). Source files read: `PLAYTEST_SUBSTRATE_2026_05_26.md`, `TitleOverlay.tsx`, `Stage.tsx`, `content.ts` (lines 1-200), `watershed.ts`, `operatorIdentity.ts`, `style.css` (lines 1-80), `CREATIVE_DIRECTION_2026_05_17.md` (lines 1-80), `aboveEngineSpike.ts` (lines 1-85), `sessionSignals.ts`, `playerPanelPhase2.ts` (lines 1-60), `worksLedger.ts` (lines 1-80), `WorksPanel.tsx` (lines 1-60), prior panel `PLAYTEST_PANEL_2026_05_26/itch-browser.md`.*
