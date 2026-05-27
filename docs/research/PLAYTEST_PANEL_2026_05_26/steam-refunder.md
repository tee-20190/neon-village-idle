# Playtest Verdict — Steam Refunder
# What Turns Above (2026-05-26)

I am the Steam Refunder. I play idle games 4-6 hours a week. I quit games that waste my first hour — bad onboarding, thin first session, UI that looks student-project. I've refunded 40+ games in the last three years. I keep the ones that earn it.

---

## 1. Verdict

REFUND.

Not because the game is bad. Because it is not yet a game a stranger can pick up and evaluate. The EA launch would not survive contact with this audience at current state. Detailed reasoning follows.

---

## 2. Honeymoon (first 5 min)

**What I encounter:**

The title screen (`src/reimagined/components/TitleOverlay.tsx`) is the first surface. It has a background art asset (`gearwell_works_title_1280.webp`), a title mark, a tagline ("Climb the deeps."), flavor text, and a single button: "Enter The Works." Structurally this is correct — minimal, intentional, clear action.

**The hook problem:** The flavor text reads: "You are a Fixer in The Works - the bottom tier of a mechanism that has never stopped turning. Scrap, refine, brighten, charge, ascend." That is a list of verbs, not a promise. It tells me what I will do mechanically, not why I should care. NGU Industries gives you a number and a button in 10 seconds and the number going up IS the hook. Cookie Clicker is a cookie going up. WTA gives me five verbs and a lore sentence. For the refund-window audience, a lore sentence is not a hook.

**Boot path:** `App.tsx` loads synchronously — React + `useGame()` which holds the sim state. No async splash, no heavy asset load waterfall visible in the code. Title overlay is rendered immediately on `!state.hasSeenTitle`. Boot to "Enter The Works" button is likely sub-second. This is the one strong pass: there is no boot-time problem.

**Tab unlock state on entry:** After pressing "Enter The Works," the player sees `NextActionBar` (objective band) + `Tabs`. At game-start, `Tabs.tsx` reveals only "The Works" tab (always unlocked) and "Routes" (unlocked at power >= 4 — not at zero). Everything else — Workbench, Refinery, Workshop, Light, Loadout, Charge, Ascend, Stats — is hidden (`hideWhenLocked: true`). The new player sees one tab. One panel. No visible promise of depth.

**First 5-minute verdict:** Conditional pass on polish (single button, art asset), fail on hook (lore verb list, one visible tab, no number going up yet, no visible depth gradient).

---

## 3. Day 1 (first session, ~60 min)

**What the dev claims:** `firstCycleTelemetry.ts` is explicit that the FULL GAME target for First Major Expedition is 60-120 minutes (`FULL_GAME_FIRST_EXPEDITION_TARGET_MS`). The current tuning is classified as "prototype-compressed" — 4-10 minutes (`PROTOTYPE_FIRST_EXPEDITION_TARGET_MS`). The `STEAM_EA_READINESS_SELF_EVALUATION.md` Iteration 21 Verification confirms: `npm.cmd run first-cycle:proof` classifies the current WTA first cycle as "prototype-compressed."

**What this means for me:** The dev knows the pacing is not EA-ready. The first cycle (the entire arc from Works through first Major Expedition) completes in 4-10 minutes of prototype time, not the 60-120 minute target. I, the refund-window player, have TWO HOURS. I will blow through the entire designed first-cycle arc in under 10 minutes of actual gameplay and then be sitting in front of... what?

**Tab unlock progression:** The route to unlocking tabs is:
- Routes: power >= 4 (comes quickly from manual work)
- Workbench: after first route launch
- Refinery: after first route return
- Workshop: insight >= 4 or after first route
- Light: light > 0 or power >= 30
- Loadout: after first inventory item
- Charge: charge > 0 or light >= 50
- Ascend: charge >= 100
- Stats: after 30 seconds

The unlock gates are present and graduated. This is the right architecture. But if the first cycle (all the way to Ascend) compresses into 4-10 minutes, the player sees the entire tab unlock sequence in 10 minutes and then faces a session with 50+ minutes of content unknown.

**Balance proof (`balanceProof.ts`):** The balance proof checks six QA snapshots — fresh, works, route-returned, ascension-ready, post-ascension, closed-beta-ready — verifying no negative resources, objective text present, save checksum valid, and all routes have finite duration >= 4 seconds. 24/24 checks pass. This confirms the sim core is mechanically sound. It does NOT prove the 60-120 minute pacing target. The dev is explicit about this gap.

**Depth signal at minute 30:** If pacing is prototype-compressed (4-10 min to first ascension), minute 30 is post-first-ascension. What does the player see? The `gearwellStateChecklist.ts` shows the tier-1 checklist: routes, projects (pumphouse_clock, coil_ledger, gearwell_window, pressure_throttle, route_memory, charge_condenser), major expedition, and watershed marks. Post-ascension, some marks are lit. But I am a stranger to this game. I don't know what a "lit" mark on a checklist means, what Watershed is, or what comes next. The objective band (`NextActionBar`) gives me a next action. Is one button enough to hold me for 30 more minutes? Not if I've already seen the arc's climax.

**Bugs visible from code:** No obvious logic bugs in the files I read. The balance proof passes. Save system is robust (backup recovery, export/import). Error boundary exists. These are competent, ship-quality engineering decisions. Not a bug-refund scenario.

**Bottom line for Day 1:** The prototype-compressed pacing is the single critical failure mode. A refund-window player who hits "Ascend" at minute 10 and then faces an empty-feeling second cycle with no new visual payoff (final assets are `status: external` in `closedBetaReadiness.ts`) will interpret this as "thin game" and hit the refund button.

---

## 4. Day 7

I do not come back.

The reason: the game's own readiness assessment (`closedBetaReadiness.ts`) lists three `status: external` blockers — deployed URL smoke, final assets, and human playtest. Final assets are explicitly not present in the repo ("Repo exposes cue keys and visual states without pretending final assets exist"). Audio hooks exist but no audio. The visual village layer provides ambient cue states but the actual rendered feedback loop (Phaser burst rendering, transition families) depends on final assets that aren't there.

For the refund-window audience, Day 7 retention requires: a satisfying first session (pacing problem blocks this), something visually memorable (final assets are hook-ready but absent), and a sense that the developer is present (no community signal is evaluable from code alone, but a game in prototype-compressed state with placeholder assets reads as pre-release even if labeled EA).

I have no reason to return.

---

## 5. Top 3 Concerns

**Concern 1: Prototype-compressed pacing is the blocking problem.**

File: `src/reimagined/sim/firstCycleTelemetry.ts`, lines 3-11.

```
FULL_GAME_FIRST_EXPEDITION_TARGET_MS: { min: 60 * 60_000, max: 120 * 60_000 }
PROTOTYPE_FIRST_EXPEDITION_TARGET_MS: { min: 4 * 60_000, max: 10 * 60_000 }
```

The dev's own code names the gap. Current tuning is "prototype-compressed." The refund-window player has 120 minutes. The first arc completes in 4-10 of them. The remaining 110 minutes are not proven to hold the player. `STEAM_EA_READINESS_SELF_EVALUATION.md` Iteration 21 Verification line: "classifies the current WTA first cycle as prototype-compressed." No EA launch survives this as shipped.

**Concern 2: Final assets are absent; the experience shell is hooks without content.**

File: `src/reimagined/sim/closedBetaReadiness.ts`, lines 45-52.

```
id: "final_assets",
status: "external",
detail: "Audio, video, and generated image assets remain hook-ready but manually authored.",
proof: "Repo exposes cue keys and visual states without pretending final assets exist."
```

The ambient cue system, audio hooks, and visual state system are architecturally complete. But a player experiences the rendered output, not the hooks. No audio means the game is silent. Visual cue burst rendering exists in code but depends on asset files that are "manually authored" and not present. A silent, visually sparse game in 2027's idle market gets negative early reviews that compound on Steam's algorithm.

**Concern 3: No deployed URL — the refund-window player cannot be told to try again later.**

File: `src/reimagined/sim/closedBetaReadiness.ts`, lines 38-44.

```
id: "public_live_link",
status: "external",
detail: "Closed-beta claim still needs a deployed URL smoke test; localhost proof is not enough.",
proof: "No deployment URL is created by this repo-local run."
```

This is a pre-launch gate, not a post-launch one. But it surfaces a structural reality: the game exists only on localhost. The active gate in `PLAYTEST_SUBSTRATE_2026_05_26.md` is "Run public/live-link proof on a deployed URL." That gate is not met. Steam EA requires a deployed, stable build. This isn't a refund trigger per se — it's a launch-block. But it means I, the refund-window evaluator, am evaluating a game that cannot yet be shipped.

---

## 6. What Would Convert Me

A single change flips my verdict: **ship the 60-120 minute first-cycle pacing.**

The architecture is solid. The sim is correct. The tab unlock progression is graduated correctly. The objective band is the right UX pattern for an idle game. The save system, error recovery, and Steam wiring are ahead of most EA indie launches. The engineering is not the problem.

The problem is that the first arc — the one the player uses to decide whether to refund — completes in 4-10 minutes, not 60-120. When that gap closes, the refund-window verdict changes.

Secondary: ship with audio. A silent game in the cozy-idle lane reads as broken to players who expect ambient sound from minute one. The audio hook system exists; it just needs content.

If pacing hits 60-120 min AND audio assets land AND a deployed URL exists, I keep the game. The bones are there. The first-hour experience is not.

---

## Evidence Summary

| Question | Answer |
|---|---|
| Boot to playable | Sub-second (no async load wall; title overlay renders immediately) |
| First 5 min hook | Weak — lore verb list, one visible tab, no number going up |
| First 30 min depth | Architecture is there; pacing is not (arc completes in 4-10 min) |
| First 60 min justification | No — prototype-compressed first cycle + absent final assets |
| UI polish | Tab system, objective band, error boundary: competent. Final asset layer: absent. |
| Bugs in first hour | None visible in code; balance proof 24/24 passes |
| Dev confidence to ship | No — `closedBetaReadiness.ts` explicitly flags three external blockers |
| Store promise vs delivery | No store page exists to evaluate; the prototype-compressed state cannot be the shipped promise |

**REFUND.** Come back when pacing is 60-120 min, audio exists, and a deployed URL is live.
