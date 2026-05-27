# What Turns Above Autopsy Implementation Plan - WTA Roadmap

Status: LIVE source-of-truth roadmap, opened 2026-05-24. Keep this document as
the canonical checklist until every accepted implementation slice is checked
off.

Update 2026-05-26: the full game-map / implementation plan was imported as
[`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`](WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md)
and distilled into the Full Game Map Lock below. That imported plan is a source
input; this live roadmap remains the authoritative ordering surface.

Update 2026-05-26 player panel: the 28-archetype playtest panel under
`PLAYTEST_PANEL_2026_05_26/` is official player-evidence input. Codex triage
and the next implementation prompt are locked in
[`PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md`](PLAYTEST_PANEL_2026_05_26_CODEX_FINDINGS_AND_GOAL_PLAN.md).
Its immediate gate is first-session sensory/signal repair before broad content
expansion.

Purpose: accumulate Codex-adjudicated findings from the 14-game GPT 5.5 Pro
Extended idle autopsy program into a concrete implementation plan for **What
Turns Above**.

This is not a raw research dump. Raw reports are archived under:

`docs/research/idle_game_autopsies/`

This live doc should contain only findings that survive Codex dissection against
the current game, current repo truth, legal boundaries, and the user's product
direction.

## Current Product Guardrails

- Preserve the current playable first-session feel unless a narrow, evidence-led
  change clearly improves it.
- The game is **What Turns Above**. Neon Village is only the internal codename.
- Core identity: menu-heavy idle/simulation optimizer, ambient Gearwell / The
  Works presentation, deterministic sim progression, route/equipment/project /
  Charge / Light / Workbench / ascent loops.
- Simulation logic stays in pure TypeScript. Presentation and React UI should
  not own hidden progression math.
- Do not copy protected expression: names, formulas, constants, content order,
  exact UI layouts, writing style, art, or assets.
- Legal-but-dirty retention mechanics may be studied, but each must be marked
  `embrace`, `soften`, or `reject` before implementation.
- Avoid backend/accounts/cloud/multiplayer/live-service scope unless explicitly
  reopened by the user.
- Combat drift is rejected unless later reframed as a clearly non-combat
  optimizer abstraction.
- New systems must reinterpret existing route / Workshop / Refinery / Workbench
  / expedition surfaces. A slice that only adds another panel or checklist is
  secondary unless it helps the player name a bottleneck, repair it, and later
  see remembered proof.

## WTA Identity Contract

Status: draft identity lock added 2026-05-24. Treat this as the lens for
ranking the implementation roadmap until a stronger playtest-backed identity
contract replaces it. Before this identity contract becomes locked product
doctrine, hand this section to GPT 5.5 Pro Extended for an adversarial pass and
fold only repo-compatible, current-evidence-backed changes back into this file.

Core promise:

**What Turns Above is the deterministic idle game that does not lie to you.**
The player lives at the bottom of a colossal, still-running mechanism. They do
not grind because the game hides odds, demands attendance, or dangles fake
near-misses. They grind because every route, return, calibration, bottleneck,
and expedition teaches them how the machine actually works.

Theory of fun:

- Solver mastery: the player can inspect the machine, forecast a decision, run
  it, read the autopsy, and improve the next attempt.
- Discovery archaeology: progress is decoding a visible world that existed
  before the player understood it.
- Industrial intimacy: the reward is not conquest. It is making a strange,
  old, wet, luminous machine answer to the player's care.
- Honest compounding: numbers go up because the player improved a legible
  process, not because the game hid the best play in a wiki or timer.

Emotional payoff signature:

**Wall -> diagnosis -> repair -> remembered proof.**

WTA's repeatable high should be the moment a vague wall becomes a named
bottleneck, the player changes one thing, and the next return visibly proves
the machine learned. Cookie Clicker owns absurd escalation. NGU owns
outscaling. Trimps owns wall-breaking through prep. WTA should own the feeling
of an autopsied machine becoming intelligible.

First 15 seconds:

- The first screen should make the scale legible immediately: the player is in
  The Works, under something enormous, with machinery overhead that they cannot
  yet interpret.
- The first action should be obvious without a tutorial wall.
- The first click/hold/route cue should make the machine visibly and audibly
  answer.
- The first number should connect to a physical system: scrap, power, pressure,
  Light, Charge, route proof, or another WTA-native state.
- The first unresolved question should be spatial and mechanical: what turns
  above, and why is The Works feeding it?

Session length contract:

- 3-5 minutes: a good check-in should produce one clear claim, diagnosis, or
  next threshold.
- 15-30 minutes: a focused session should complete at least one satisfying
  route/project/Workbench decision and leave a clean next target.
- 2-8 hours / overnight: offline or long-run play should produce an honest
  shift report, not missed-event guilt or exact-window pressure.
- Multi-day: long-horizon progress should come from preserved machine memory,
  Atlas/Workshop/route proof, or mastery rails, not calendar attendance.

Anti-comparables:

- WTA is not Cell to Singularity with a factory skin. Presentation matters only
  when it reflects real route, Workshop, Refinery, Atlas, Charge, Light, or
  expedition state.
- WTA is not NGU with combat removed. It should borrow depth, not boss shells,
  loot merge labor, or daily claim rituals.
- WTA is not AdVenture Capitalist with nicer copy. Route rows need thresholds,
  but the core fantasy is operating a place, not watching businesses mature.
- WTA is not a cozy live-service checklist. Calm, local-first, and deterministic
  are product identity, not missing monetization.

Steam capsule sentence candidate:

**Descend into The Works, decode the machine beneath the sky, and build an
idle engine that shows you every bottleneck it asks you to solve.**

## Full Game Map Lock 2026-05-26

Status: accepted roadmap overlay from
[`WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md`](WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md).
Use this section to rank future work before adding new content.

Core verdict:

**What Turns Above should not become "an idle game with many tabs."** It should
become a **vertical Gearwell optimizer**: the map is the machine, routes are
proof, equipment changes route identity, the Workbench gives optional active
tuning, and each Major Expedition compresses the previous cycle into permanent
memory.

Implementation rule:

Expand the existing grammar. Do not bolt on unrelated systems. Every new feature
must deepen at least one of these WTA verbs:

- crank / repair
- dispatch / route
- refine / charge
- calibrate / tune
- remember / compress
- ascend / reveal

Full map bands:

| Band | Target time | Map tier | Core unlock | What the player learns |
|---:|---:|---|---|---|
| 0 | 0-5 min | The Works | Hand Crank, first Fixer, Pick Scrap | Touch machine -> get resource -> hire help. |
| 1 | 5-20 min | Sump Works | First route, first drop, first rig | Routes are timed proof missions, not just loot timers. |
| 2 | 20-75 min | Gear Stair | Refinery, Light, Charge, Workshop | Scrap -> Power -> Light -> Charge is the first conversion lattice. |
| 3 | 60-120 min | Riser Vents | First Major Expedition | Cash in Charge plus route proof; keep memory and Cogs. |
| 4 | 2-6 hr | Remembered Works | Route Memory primer, first automation | The second run is easier because the machine remembers. |
| 5 | 6-20 hr | Crown Intake | Route directives, route feed chains, stronger loadouts | Builds diverge by haul, proof, expedition prep, pressure, and kit memory. |
| 6 | 20-60 hr | Rainline Stations | Conditions and Seals | Challenges mutate known routes and award permanent relief. |
| 7 | 60-150 hr | Watershed | Second prestige layer | The map opens a new face; previous routes become compressed openers. |
| 8 | 150+ hr | Above Engine | Automator, high-ceiling numbers, route scripting | Endgame becomes cycle planning, not manual chore repetition. |

Phase order:

1. Lock the current first cycle with telemetry, replayable proof, and deliberate
   first Major Expedition timing.
2. Make route returns authored through topology, return autopsy, first-clear
   intel, and Major Expedition departure/return ceremony.
3. Add a small Route Memory primer after the first Major Expedition instead of
   opening a giant tree.
4. Expand earned automation as pain relief after the relevant pain is understood.
5. Grow the route map toward 12-16 routes only when each route family has a
   unique bottleneck and visual payoff.
6. Add Conditions and Seals after automation exists.
7. Add Watershed as a second prestige layer that changes the map face, not just
   a bigger Major Expedition.
8. Add Above Engine / automator depth only after high-ceiling number proof.

Critical technical proof:

Before late-game systems claim NGU-tier endless ascension, run a branch spike
that wraps `Resources` and cost math in a Decimal/BigNumber layer while keeping
timers and progress as ordinary numbers. Verify save migration, formatting,
tests, balance sims, and offline settlement before touching the wider game. If
that proof fails, choose a finite banded prestige model and stop promising
unbounded number depth.

Immediate ticket order:

1. Add first-cycle telemetry export. **Done 2026-05-26:** `npm.cmd run
   first-cycle:proof` now writes
   `test-results/first-cycle-proof/latest/telemetry.json` with objective
   transitions, route launches/returns, idle-without-route time, manual clicks,
   automation toggles, reset readiness, and ascension completion.
2. Reconcile first Major Expedition timing: prototype speed vs full-game
   60-120 minute target. **Done 2026-05-26:** the proof classifies the current
   reimagined build as `prototype-compressed` (roughly five to eight minutes to
   first Major Expedition readiness), not as full-game 60-120 minute pacing.
   Future full-game content claims still need a later full-game tuning pass.
3. Add route node registry fields: tier, family, bottleneck, visual hook, next
   unlock, first-clear project hook. **Done 2026-05-26:** `RouteDef` now owns
   these authored fields and route topology/forecast/autopsy surfaces read from
   the registry instead of loose UI copy.
4. Add Route Topology summary inside Routes. **Done 2026-05-26:** Routes now
   expose topology rows, district/stage hooks, next unlock hints, route feed
   chains, and proof-gated unlock status.
5. Make Route Return Autopsy the default post-return surface. **Done
   2026-05-26:** route returns feed the autopsy/notice path with last-return
   deltas, certified records, first-clear payoffs, and next-route hints.
6. Add Major Expedition ceremony state machine. **Done 2026-05-26:** Major
   Expedition now runs an in-panel ceremony before dispatching the reset, with a
   completion report after return.
7. Add first Route Memory primer choices. **Done 2026-05-26:** Remembered
   Hands, Remembered Route, and Remembered Light apply concrete second-run
   modifiers for job speed, route cost/speed, quality, stability, preview, and
   Light setup.
8. Add second-run comparison report. **Done 2026-05-26:** Ascend now shows a
   before/after second-run report derived from sim state.
9. Add automation audit panel. **Done 2026-05-26:** automation rows explain
   why a rule is unlocked, what fired last, and what stop condition applies.
10. Add Auto-Refinery reserve UI. **Done 2026-05-26:** the Refinery exposes
    max-rate route launch reserves instead of silently starving route costs.
11. Add Route Loop stop conditions and best-affordable fallback display.
    **Done 2026-05-26:** Route Loop can prefer the best affordable route or a
    preferred route with fallback, and can stop at Major Expedition readiness,
    next breakpoint, or never.
12. Add inventory pressure tests and auto-salvage design spec. **Done
    2026-05-26:** inventory pressure is reported without deleting items; the
    auto-salvage spec protects equipped gear, saved frames, first-clear route
    gear, rare/exotic gear, and best-known copies.
13. Add BigNumber/Decimal resource spike branch. **Done 2026-05-26:** the
    Above Engine spike wraps resources as finite mantissa/exponent values,
    proves `1e420`-scale cost/reward/save formatting after Watershed, and keeps
    Echo rewards gated behind executable proof.
14. Add two post-proof route nodes: one Sump and one Gear. **Done 2026-05-26:**
    Pressure Drain and Switchback Relay add route-return unlocks, authored
    first-clear payoffs, route feed chains, topology status, and tests.
15. Add visual Gearwell state checklist so every major route/project/reset
    leaves a derived stage mark. **Done 2026-05-26:** the Stage now renders
    sim-derived marks for route, project, Major Expedition, and Watershed proof.

Additional full-map local tickets completed from the imported plan:

- Conditions and Seals. **Done 2026-05-26:** five starter Conditions mutate
  route costs, duration, rewards, loadout value, Light caps, and manual-crank
  availability; completed Conditions file Seals with permanent relief.
- Watershed proof. **Done 2026-05-26:** Watershed requires two Major
  Expeditions, all route-family proof, and two Seals; the reset preserves deep
  identity, clears temporary state, files proof marks, and compresses early
  routes.
- Above Engine proof visibility. **Done 2026-05-26:** Ascend/Watershed UI shows
  locked/pass/fail status for the high-ceiling number proof so Echo-scale
  claims remain gated by executable evidence.
- Narrow Echo reward. **Done 2026-05-26:** when a Watershed-ready state passes
  the Above Engine proof, Watershed now files one Echo and Echoes add a small
  tested compression layer to tier 1 and tier 2 routes.

## Missing Locks Before More Scope

These are useful gaps in the current roadmap. Do not create separate docs for
them unless the user explicitly asks; resolve them by updating this file.

1. First Major Expedition experience:
   - Highest-churn design moment.
   - Must show what is lost, kept, converted, newly unlocked, and immediately
     easier.
   - Needs a small ceremony beat, a neutral reset preview, and a post-reset
     "the machine remembers..." proof moment.

2. In-fiction definitions:
   - Charge, Light, Cogs, Atlas, Workbench, Refinery, route memory, and The
     Works need short canonical definitions inside this roadmap.
   - Codex implementation prompts should not assume prior chat lore.

3. Single anchor economy:
   - Working recommendation: **The Works Ledger** is the one never-lost anchor.
   - It records certified route returns, calibration seeds, preserved Workshop
     patterns, route proof, and expedition decisions.
   - Atlas explains and indexes the memory; Workbench/Workshop act on it; route
     memory feeds it. Avoid five equal "persistent dignity" layers that blur
     emotional ownership.

4. Save schema / migration contract:
   - Every slice adding persistent state must name the save field, migration
     default, legacy behavior, export/import impact, and targeted migration
     test.
   - Source status must be backed by code, not by roadmap checkmarks alone.

5. Home-visible progression rule:
   - Every major progression system should become visible on the Gearwell/The
     Works home surface before the roadmap expands that system's content.
   - Visuals must not own progression math, but they must prove the world
     noticed the progression.

6. Audio identity:
   - Audio should be treated as state feedback and emotional punctuation, not
     background decoration.
   - First-pass target: small state-aware score library plus route/project/
     expedition/return stings tied to surfaces that already have visual state.
   - No voice-over dependency unless the whole product posture changes.

7. Mobile / Steam Deck / store-shot readability:
   - Any meaningful UI session should include at least one narrow-viewport
     proof when the changed surface is player-facing.
   - Store screenshots need a legible first-viewport signal: The Works, the
     colossal mechanism, a readable number loop, and one clear decision.

8. Streamer / creator legibility:
   - A cold streamer should be able to narrate what just happened after a route
     return, what the next bottleneck is, and why a Major Expedition is tempting
     without reading hidden docs.
   - This favors autopsy cards, visible thresholds, field notes, and state
     changes over silent multiplier stacking.

9. Playtest hypothesis ladder:
   - Next playtest should prove one claim at a time.
   - Current first claim: players understand what the machine is doing and what
     the next useful action is after route/offline/expedition moments.
   - Next claim after that: route threshold bars create anticipation without
     business-row sameness.
   - Later claims: loadout memory reduces repeated setup; expedition
     preservation reduces reset fear; doctrines create identity without guide
     dependence.

10. Failure-mode signatures:
    - Player cannot state the next useful action after 60 seconds.
    - Player delays or avoids first Major Expedition because reset fear beats
      preview clarity.
    - Player describes routes as "same thing, different timer."
    - Player keeps panels open to babysit caps, anomalies, or readiness lights.
   - Player asks for a wiki, spreadsheet, or "best build" before the game has
     earned that complexity.
   - Player likes the art but cannot explain why numbers went up.

11. Maximum-autonomy execution scope:
    - Roadmap sessions are ordering units, not artificial stopping points.
    - A `/goal` or one-shot implementation run may complete multiple sessions
      when repo truth, test coverage, build proof, and browser proof support it.
    - Do not stop at one green patch when adjacent roadmap work is local,
      player-visible, and lower risk than another context switch.

## Standout Pattern Bank

These are not separate systems by default. They are implementation patterns to
fold into the existing route, equipment, project, Charge, Light, Workbench,
Refinery, offline, and ascent loops when a roadmap session needs stronger WTA
identity.

### 1. Deterministic Universe

Positioning: **the idle game that does not lie to you.**

Rules:

- Same seed and same state should produce the same route/anomaly/clue result.
- Odds, caps, floors, ceilings, and missed-value boundaries should be visible
  when they affect player choices.
- Hidden randomness may create flavor only when it cannot affect core
  progression trust.

Implementation pressure: anomaly windows, Atlas clues, route forecasts, offline
settlement, and doctrine previews should all inherit this rule.

### 2. Past As Resource

Prior runs should be physically useful in later runs. The player is not merely
earning currency; they are leaving proof in the machine.

Candidate expressions:

- Certified route returns become Workshop/Refinery forecast inputs.
- Route-return records become doctrine/history-stat ingredients.
- Calibration seeds or preserved patterns become The Works Ledger entries.
- Atlas interprets past runs as evidence, not as collectible clutter.

Guardrail: past-as-resource must never become arbitrary lifetime-count pressure.
Only meaningful proofs and bottlenecks should become material.

### 3. Sacrifice Ladder

Preservation asks what the player gets to keep. The inverse can be more unique:
what the player earns the right to permanently stop doing.

Candidate expressions:

- Retire a solved setup step into infrastructure.
- Archive a route's old prep ritual once enough proof exists.
- Compress a known Workbench/Refinery operation into a remembered procedure.
- Convert a subsystem from manual loop to background dignity after the player
  has demonstrated understanding.

Guardrail: sacrifice must feel like earned compression, not content deletion or
punishment.

### 4. The Works Pays Attention Back

The game should notice what the player does in fiction and diagnostics without
becoming an NPC sim.

Candidate expressions:

- Return field notes mention cap parking, skipped prep, overdrawn Light, strong
  calibration, or an unusually clean route.
- Offline reports explain productive uptime and starvation neutrally.
- Gearwell stage state changes when the player repeatedly favors a route family
  or stabilizes a bottleneck.
- Major Expedition returns name what The Works remembered.

Guardrail: reactive text must support decisions and atmosphere, not shame the
player or fake intelligence.

### 5. Horizon Selector As A Primary Verb

Time budget can be a first-class input instead of an external planning problem.

Candidate selector:

- Short check-in.
- Focused route session.
- Overnight / away.
- Expedition prep.

Effect: recommendations, route ordering, Workbench priority, Refinery emphasis,
and offline warnings re-sort around the chosen horizon.

Guardrail: horizon mode must never become the only correct way to play. It is a
planning lens, not a commitment contract.

### 6. Visual Style As Prestige

Progress can upgrade how the player sees The Works, not just what the player
owns.

Candidate expressions:

- Early state: rough, dim, occluded, provisional machinery.
- Mid state: clearer silhouettes, more station lighting, more legible flow.
- Later state: refined materials, stable Light paths, richer motion, distant
  mechanism layers becoming interpretable.

Guardrail: style upgrades must map to real sim milestones and stay readable on
desktop, mobile, and Steam Deck-like widths.

### 7. Inverted Onboarding

Most idles start small and reveal more screens. WTA can show the silhouette of
the whole impossible mechanism immediately while withholding interpretation.

Implementation pressure:

- First viewport shows scale, not a tiny isolated shop.
- Locked station hints should be physical and honest: visible but not fake UI.
- Unlocks decode existing silhouettes rather than spawning arbitrary new tabs.

Guardrail: visible mystery is good; clickable fake future systems are not.

### 8. Anti-FOMO As Positioning

WTA should be comfortable saying: the game wants you to stop when you are done.

Replacement retention:

- Curiosity that does not expire.
- Route and Atlas mysteries that wait.
- Honest offline settlement.
- No daily claims, streaks, push notifications, calendar power, or missed
  jackpot language.

Guardrail: anti-FOMO must still provide strong next goals. Calm is not the same
as aimless.

### 9. Quiet Hours / Dim Machine Mode

The opposite of genre pressure can become identity.

Candidate expressions:

- A player-controlled low-noise mode that collapses noncritical cues.
- Ambient score and stage motion shift toward dim, steady operation.
- Return/offline summaries remain available, but the UI stops chasing attention.

Guardrail: quiet mode is a presentation and cue-priority mode, not a hidden
progress multiplier or calendar feature.

### 10. Mechanism As Mechanical Input

The colossal thing above The Works should not stay wallpaper. It should become
the reason routes, Light, Charge, Cogs, Atlas, and Major Expedition matter.

Candidate expressions:

- Route districts export proof, power, or material to specific mechanism layers.
- Major Expedition is a controlled attempt to read or alter a higher part of
  the mechanism.
- Cogs and Turns Above are not generic prestige; they are partial authority over
  the motion overhead.
- Atlas is not just lore. It is the player's map of what the mechanism allowed
  them to understand.

Guardrail: do not explain everything too early. The mechanism should become
more interpretable through play, not through a lore dump.

## Roadmap Integrity Gate

This file is the source of truth, but roadmap status is not proof by itself.
Before a session checks off a slice or session:

1. The changed behavior must exist in source on the active branch or be named as
   branch-only work.
2. The relevant files changed must be listed under the session note.
3. The proof commands must be listed with pass/fail status.
4. UI work must include browser proof when practical.
5. Save/progression work must include deterministic save/load/offline coverage.
6. Any "done" claim copied from a prior branch must be reconciled against
   current `main` before future sessions rely on it.

Current reconciliation note, 2026-05-25:

- This roadmap is tracked on current `main` as the source of truth.
- Session 0 is now implemented and verified on current `main` as of
  2026-05-25. Its evidence row lives in the Session 0 tracker entry below.
- Future sessions should start with Session 4 and add an evidence row before
  marking the next slice cluster done.

## Intake Status

| # | Game | Raw archive | Codex dissection | Blueprint status |
|---|---|---|---|---|
| 1 | NGU Idle | [01-ngu-idle-report.md](idle_game_autopsies/01-ngu-idle-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 2 | Farmer Against Potatoes Idle | [02-farmer-against-potatoes-idle-report.md](idle_game_autopsies/02-farmer-against-potatoes-idle-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 3 | Antimatter Dimensions | [03-antimatter-dimensions-report.md](idle_game_autopsies/03-antimatter-dimensions-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 4 | Cell to Singularity | [04-cell-to-singularity-report.md](idle_game_autopsies/04-cell-to-singularity-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 5 | Idle Slayer | [05-idle-slayer-report.md](idle_game_autopsies/05-idle-slayer-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 6 | Idle Research | [06-idle-research-report.md](idle_game_autopsies/06-idle-research-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 7 | Cookie Clicker | [07-cookie-clicker-report.md](idle_game_autopsies/07-cookie-clicker-report.md) | Complete 2026-05-24 | 3 candidate slices promoted |
| 8 | Leaf Blower Revolution | [08-leaf-blower-revolution-report.md](idle_game_autopsies/08-leaf-blower-revolution-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 9 | Realm Grinder | [09-realm-grinder-report.md](idle_game_autopsies/09-realm-grinder-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 10 | Evolution Idler | [10-evolution-idler-report.md](idle_game_autopsies/10-evolution-idler-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 11 | AdVenture Capitalist | [11-adventure-capitalist-report.md](idle_game_autopsies/11-adventure-capitalist-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 12 | Tap Ninja | [12-tap-ninja-report.md](idle_game_autopsies/12-tap-ninja-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 13 | Trimps | [13-trimps-report.md](idle_game_autopsies/13-trimps-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |
| 14 | Idle Cave Miner | [14-idle-cave-miner-report.md](idle_game_autopsies/14-idle-cave-miner-report.md) | Complete 2026-05-24 | 4 candidate slices promoted |

## Dissection Protocol

For each report, Codex should:

1. Archive the raw report.
2. Read the entire report before synthesizing.
3. Extract all major claims into evidence buckets:
   `confirmed`, `public community math`, `inferred`, `speculative`, `not found`,
   and `unsupported`.
4. Separate the report into:
   - loop mechanics;
   - formula families;
   - UI/frontend patterns;
   - save/offline/state implications;
   - retention and dark patterns;
   - failure modes;
   - What Turns Above translations.
5. Mark each candidate as `accept`, `reject`, `modify`, or `defer`.
6. Promote only accepted or modified candidates into this live plan.
7. Keep an explicit kill list so repeated tempting-but-bad ideas do not return
   after later reports.

## Accepted Mechanics

### NGU Idle

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Shared allocation grammar | Give Charge, Light, Cogs, routes, Workshop, and Refinery a small common language such as flow, intensity, reservoir, and channels. | NGU proves many systems stay learnable when they reuse one resource grammar. |
| Partial-reset compression | Major Expedition should compress the board by resetting temporary route/calibration state while preserving selected permanent layers. | Rebirth works because it creates tempo without deleting the player's real investment. |
| Feature unlock ladder | Gate new WTA complexity behind route, project, and expedition milestones. | NGU's systems are dense, but they arrive as earned unlocks rather than one menu dump. |
| Long-horizon permanent bars | Theory Rails, Refinery Intrusions, Atlas Wishes, or similar WTA-native projects can permanently improve future cycles under harsh diminishing returns. | NGUs, hacks, and wishes show the value of always having a meaningful long project. |
| Best-run snapshot income | A best certified route return can seed passive Workshop or Refinery throughput for the rest of an expedition. | Time Machine's strongest role is turning one successful push into run-local passive leverage. |
| Ambient capped overflow conversion | Capped reservoirs can accumulate ambient resonance that converts to permanent progress at expedition end. | Beard/Ygg-style long-run value rewards patience without requiring a new tab every time. |
| Specialized loadout identity | Operator frames should support route yield, calibration speed, workshop output, fragment recovery, and offline integrity roles. | NGU loadouts make one inventory become a toolkit; WTA needs clear role identity, not gear bloat. |
| Tool-readable stat breakdowns | Major bonuses need breakdown drawers and deterministic source math. | NGU's external tool ecosystem is a warning: deep systems must be internally explainable. |
| Earned convenience | Route templates, auto-calibration, auto-refinery choice, and return-summary actions should unlock after mastery. | QoL is satisfying when it compresses learned play rather than curing manufactured pain. |
| Restrained readiness signaling | Readiness lights should signal meaningful action, not urgency across every surface. | NGU's rail lights reduce search cost but can become chore routing. |

### Cookie Clicker

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Obvious first action and visible next threshold | Surface the next useful route, project, frame, calibration, or ascent threshold more consistently. | WTA already has strong loop material; the missing risk is legibility, not content volume. |
| Predictable compounding cost ladders | Keep category-specific growth curves for projects/upgrades/equipment and make affordability timing readable. | Compatible with current `content.ts` cost growth patterns. |
| Intermittent payoff spikes | Build toward route-bound or machine-state-bound surge preparation. | Memorable bursts can improve session excitement without copying clicker presentation. |
| Prestige as speed memory | Preserve Cogs/Turns as persistent reset memory while reviewing the curve after more prestige-heavy reports. | Already aligned with current ascent loop. |
| Slow permanent progress outside the main currency | Use Atlas, Workbench memory, route memory, or ascent-linked permanence. | Creates long-tail attachment without needing real-time harvest pressure. |
| Side systems on different clocks | Deepen Routes, Workbench, Refinery, Charge, Light, and ascent before adding new annex systems. | The repo already has enough surfaces; the work is integration and payoff. |
| State-reactive fiction | Make Gearwell visuals and route summaries react to strain, Light imbalance, Charge state, route intensity, and operator confidence. | Reinforces WTA's ambient identity while making math feel embodied. |
| Client-owned local state | Keep local save/migration/export resilience as the default. | Cookie Clicker shows deep idle play does not require server authority. |

### Farmer Against Potatoes Idle

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Progressive preservation across harsher resets | Each Major Expedition tier can preserve one more meaningful subsystem: route maps, operator mastery, Workshop templates, Refinery tuning, calibration seeds, or Atlas state. | FAPI's strongest lesson is that resets feel humane when the player earns the right to stop losing specific progress. |
| Side systems reduce core reset pain | Workshop, Refinery, Atlas, and route mastery should lower route setup cost, calibration drift, Light loss, or refinery friction. | FAPI makes side systems matter because they change the price of older bottlenecks. |
| Specialty loadouts by intent | Create distinct route/loadout intents such as push, return yield, calibration precision, Atlas hunt, and expedition prep. | Separate intent builds create mastery without adding combat. |
| Anchor economy through harsh loops | Make one major WTA subsystem unusually persistent across Major Expedition. | An anchor economy gives safety and continuity while the main reset stays meaningful. |
| Volatile plus persistent mastery | Operators or route frames can have run-local familiarity, persistent role mastery, and capped identity upgrades. | One identity object can serve short, medium, and long horizons if the UI is clear. |
| Automation relief as earned progression | Route macros, auto-return summaries, auto-refine presets, and Workbench rules should unlock through mastery. | Convenience can be a reward when it compresses real learned complexity. |
| Exponent/reducer breakthroughs | Reserve cost-exponent shaves or reducer caps for late visible breakthroughs. | Exponent edits can feel powerful at high scale, but must be explicit and capped. |
| Route economic signatures | Every route/district should advertise its signature payoff and bottleneck. | FAPI's area/expedition identity reinforces Idle Cave Miner and Trimps lessons. |
| In-client planner support | Build recommendation panes for route selection, frame assignment, Workshop priority, and horizon setup. | External planner dependence is evidence that deep systems need native planning tools. |
| Save/export trust | Preserve local-first save/export clarity and avoid vague cloud dependency. | FAPI's save/cloud complaints show that save trust is part of the retention contract. |

### Antimatter Dimensions

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Reset for leverage | Major Expedition should feel like an engine upgrade, not a wipe. | WTA already has Cogs, Turns Above, kept gear/projects/automation, and a reset contract. |
| Reset layers create new decisions | Do not add a prestige layer unless it changes route, Workbench, automation, or doctrine choices. | AD's strongest lesson is reset-compression, not raw scale. |
| Piecewise scaling regimes | Use explicit normal/strained/overdrawn requirement regimes when curves need extension. | Lets progression stretch without silent grind cliffs. |
| Threshold-forward reset CTA | Show reward deltas, kept/reset state, and post-reset next verb. | Current Ascend panel has the contract; it can become more decision-useful. |
| Unlock routing as teaching | Route attention to the newly relevant panel when a route, project, Workbench feature, or expedition unlocks. | The current tab/next-action system can support this without modals. |
| Route-return records | Compare current route return against prior best by target. | WTA already has route-return cards; records can make optimization visible. |
| Automation ladder | Grow from toggles to Workbench rules to doctrine presets. | Current automation exists, but `automationTier` is still mostly future-facing. |
| Offline honesty | Explain bounded/capped offline simulation rather than pretending equivalence. | WTA already has bounded offline simulation and an offline modal. |
| Numeric readability safeguards | Treat formatting/notation as functional UX when numbers grow. | Dense optimizer UI depends on readable numbers. |

### Cell to Singularity

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Presentation as progression | Make Gearwell / The Works itself change as routes, projects, Light, Charge, Atlas, and expeditions progress. | Cell proves a simple idle economy can feel large when the world becomes the reward surface. |
| World-anchored system entrances | Keep Workshop, Refinery, Workbench, Atlas, routes, and Major Expedition visually anchored in Gearwell. | Side systems feel more cohesive when they are places in the machine, not detached tabs. |
| Spatial progression maps | Use route networks, Works topology, and district state to make progression readable. | Spatial layout can turn dependency chains into discovery if the branches represent real choices. |
| Capped cross-loop bonuses | Let routes, Workshop, Atlas, and expeditions feed modest capped bonuses back into the main loop. | Cell's Meso/Beyond/event coupling makes everything feel relevant; WTA needs caps so side loops do not become mandatory chores. |
| Logs and field notes | Route reports, return summaries, and Atlas entries can carry both diagnostics and world texture. | Narrative framing makes resets and repeated loops feel like chapters rather than accounting. |
| Thresholded rank beats | Route mastery, frame grades, refinery tiers, and expedition ranks should have sharp visible breakpoints. | Discrete ranks create breakthrough moments without hidden multiplier soup. |
| Re-entry acceleration | Offline/return surfaces should restart the player cleanly with one meaningful claim and next action. | The best return loop says "the machine moved" without becoming a checklist. |
| Small collection layers with functional edges | Atlas fragments, calibrated tools, operator ledgers, and Works relics can be collectible if each has a bounded effect. | Collection creates ownership; clutter destroys legibility. |
| Single long-term meta spine | Major Expedition plus Atlas/mastery should unify long-tail progress. | A meta spine gives certainty without adding many thin currencies. |
| Local-first deterministic core | Keep core progression browser-owned and deterministic. | Cell's service layers are useful evidence, not a reason for WTA to add backend/accounts. |

### Leaf Blower Revolution

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Recontextualized bottlenecks | New layers should change the current bottleneck, not only add panels. | Reinforces the AD reset lesson from a content-sprawl game. |
| Reset-safe side-progress | Strengthen operator identity, gear frames, rigs, Workbench memory, Atlas, route memory, Cogs, and Turns. | WTA already keeps several dignity layers through ascent. |
| Chores become infrastructure | Workshop and Refinery should convert repeated setup into owned machine capability. | Fits The Works better than a content-count race. |
| Bottleneck-diagnosing summaries | Route/offline returns should explain caps, conversions, overflow, acceleration, and next thresholds. | Current summaries show gains, but not enough cause. |
| Visible conversion ratios | Refinery lines should expose input/output ratios, caps, and tradeoffs. | Makes converter logic legible without extra currencies. |
| Early UI pruning | Hide/collapse solved surfaces before menu count grows. | LBR shows that navigation debt compounds. |
| Local-first progression | Keep deterministic local progression as the baseline. | LBR only justifies optional cloud/live layers for a different product. |

### Realm Grinder

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Limited-slot drafting | Use a small doctrine/workbench slot budget instead of buy-everything trees. | WTA already has calibration slots, rig frames, and persistent unlocks. |
| Identity by source stat | Doctrines should value different metrics: Charge peak, Light stability, route depth, calibration grade, refinery throughput, route count. | This creates real run identity without cloning factions. |
| Persistent unlocks plus run-specific selection | Unlock the pool permanently; draft a small subset per expedition or route cycle. | Fits Cogs, Turns, Workbench memory, Atlas, projects, and route memory. |
| History stats as formula ingredients | Use visible past-run/lifetime metrics in bounded doctrine formulas. | WTA already records lifetime and route history. |
| Optional burst windows over idle baseline | Calibration or overclock windows can cash in setup without constant attention. | Reinforces Cookie surge prep and avoids pure babysitting. |
| Consistent formula language | Reuse a few readable scaling idioms across systems. | Reduces hidden-math risk in a menu-heavy optimizer. |
| Earned automation | Automation compresses understood manual loops. | Aligns with current automation toggles and Workbench rules. |
| Density controls and templates | Add grouped views, hide-ineligible, delta previews, and presets only when build complexity justifies them. | LBR and RG both show UI debt from late complexity. |

### Evolution Idler / Evolve Idle

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Meaningful run identity through rule changes | Route Charters or Major Expedition doctrines that rewrite one economy law. | Reinforces AD/RG: resets should change the next cycle's decision surface. |
| Reset payout forecast | Major Expedition return preview with gained/kept/reset state and bottleneck forecast. | Long reset games need in-client planning, not external calculator dependence. |
| Local-first save/export model | Keep deterministic browser-owned saves, export/import, backup, and restore clarity. | Deep idle progression does not require accounts or server authority. |
| Banked absence relief as a candidate | Explore capped Stored Charge / Overclock banking only if it improves return agency. | Evolve's accelerated-time bank is useful as a pattern, but WTA already has bounded offline fast-forward. |
| Readable early formulas with cross-family synergy | Keep early upgrades transparent and show when one subsystem amplifies another. | Teachable math is a strength in menu-heavy idle games. |
| Visible caps and softcaps | Expand Light/route/refinery cap diagnosis and next ceiling-mover previews. | WTA already has Light softcaps; the missing piece is cause/effect legibility. |
| Staged horizon reveal | Unlock new surfaces only when they introduce new verbs. | Current progressive tabs support this; avoid tab sprawl. |
| Chunked megaprojects with partial utility | Large Workshop projects can deliver staged benefits during construction. | Segmentation is only useful when each milestone matters. |
| Embedded planner logic | Forecast panes and route/expedition previews inside the client. | The report's wiki/calculator praise is evidence that planning tools are part of the product. |
| Automation as compression of solved play | Automation arrives after comprehension, not after irritation. | Scripting pressure is a churn signal, not a badge of depth. |

### Idle Slayer

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Hybrid active surface plus optimizer core | Let Gearwell route execution feel tactile while deterministic route, Charge, Light, and ascent math stay sim-owned. | Idle Slayer proves active embodiment can make spreadsheet play feel alive, but WTA must preserve idle/sim parity. |
| Ascension as acceleration | Major Expedition should show how the reset improves future route throughput before the player commits. | Reset fear drops when the math is visible and the next-cycle benefit is concrete. |
| Deterministic surprise cadence | Add route/workshop anomalies with announced reward bands, floors, and no blind bust state. | Captures "one more run" energy without importing gambling or screen babysitting. |
| Multiple horizon loops | Short route return, medium project completion, long Major Expedition, and very-long Atlas/mastery should coexist cleanly. | Idle Slayer retains by rotating attention across time horizons. WTA can do this without calendar chores. |
| Route/district constraints | Machine configuration, route district availability, and loadout fit can create planning tension. | Portal friction is useful as a planning principle, not as travel frustration. |
| Meta specialization board | A small reversible Tuning of the Works board can specialize throughput, resonance, recovery, or similar WTA-native axes. | Stones of Time show the value of playstyle identity; the WTA version must stay readable and non-trapping. |
| Activity-changing unlocks | A few route-expression tools can alter route handling or anomaly capture. | New verbs revive stale phases when they enrich the same economy instead of adding combat. |
| Equipment and loadout breakpoints | Gear frames, rigs, projects, or route memory thresholds should unlock discrete route/refinery behavior. | Chunky breakpoints are more satisfying than invisible percentage soup. |
| Spatialized metagame | Gearwell stations and stage state can wake up as systems become mechanically relevant. | The Village lesson translates as spatial anchoring, not a second game. |
| Next-value feedback | Strengthen route previews, return autopsies, and Current Works State diagnostics. | Idle Slayer keeps players oriented in a dense economy; WTA needs that clarity before more layers. |

### Idle Research

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Nested systems recontextualize the old loop | New layers should change route/workbench/refinery rules before old play goes stale. | WTA needs depth by rule change, not content count. |
| Automation as earned relief | Workbench/route/loadout automation compresses learned setup. | Existing automation can deepen without becoming mandatory scripting. |
| Prestige changes reset semantics | Major Expedition should alter what resets, what persists, and what the next cycle optimizes. | Already aligned with Cogs, Turns Above, kept projects, and route memory. |
| Persistent mastery targets bottlenecks | Operator/route/workbench mastery should speed or stabilize specific known pain points. | Creates meaningful permanence without generic flat multipliers. |
| Alternate modes transform core output | A Charge-stressed or Refinery-stressed route mode can cash out changed rules on exit. | Good fit if capped, clear, and non-calendar. |
| Finite allocation vectors | Route-frame presets with fixed gear/Charge/Cog capacity and readable leftovers. | Turns loadout into planning instead of inventory clutter. |
| Recursive improvement tools | Higher loops can improve the tools that improve lower loops. | Useful for Workshop/Workbench/project identity if explained. |
| Guide / Unlockables as roadmap | A WTA Codex should show next threshold, current bottleneck, and newly relevant panel. | Menu-heavy depth needs native documentation. |
| Sparse attention routing | State-reactive nav cues only for meaningful unlocks or bottlenecks. | Reinforces readiness hygiene without badge spam. |
| Readability toggles | Notation, compact mode, and collapsible sections are functional progression UX. | WTA's dense optimizer surface will need this as scale grows. |

### AdVenture Capitalist

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| One-screen actionable rows | Route cards should carry status, action, expected reward, and next threshold together. | WTA is menu-heavy; scan speed matters. |
| Visible threshold bars | Show progress to the next route efficiency, payload, automation, memory, or Workbench/Atlas breakpoint. | Turns abstract math into readable anticipation without copying AdCap's theme. |
| Prestige preview clarity | Expand Major Expedition into a stronger current-value and kept/reset preview. | Reset fear drops when the delta is concrete. |
| Automation as earned relief | Route loops, Workbench rules, and presets compress solved play. | Managers are useful as a principle, but WTA should not manufacture pain first. |
| Mixed cadence lanes | Preserve short route loops and longer industrial hauls with different pacing roles. | Fast/slow rhythm makes a simple route economy feel alive. |
| Future-system telegraphing | Show locked systems with requirements and payoff. | Gives players a horizon without surprise sprawl. |
| Convenience tools as progression | Earned repeat/apply/queue actions after the player understands the loop. | Convenience can be a reward without becoming paid relief. |
| Safe persistent-spend warnings | Warn when durable spending delays a visible threshold. | Helps players spend Cogs/Charge/Light without guide dependence. |
| No fail state, only inefficiency | Choices can be slower or faster, not hard-failed. | Protects experimentation across doctrines, routes, and projects. |

### Tap Ninja

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Tactile layer over optimizer depth | Gearwell stage punctuates route, Charge, Light, and return events while React menus hold the depth. | WTA already has the presentation/sim separation needed to do this cleanly. |
| Active input restores or amplifies automation | One bounded manual action can stabilize or overclock a route cycle. | Adds agency without replacing idle play if capped. |
| Intermittent visible incidents | Gearwell anomalies, Light surges, or line faults as optional incidents. | Breaks passive sameness while staying inside WTA's world. |
| Readiness-signaling UI | Tighten tab glow, checks, NextActionBar, and return notices around meaningful actions. | Tap Ninja shows value-routing is retention-critical; WTA already has the wiring. |
| Route-return punctuation | Return summary shows spikes, contributions, and newly affordable thresholds. | Makes route cycles feel embodied instead of purely accounting-driven. |
| Gear identity slots | Operator frames, rigs, standby gear, and route kits shape behavior. | Pet/build identity translates better to WTA gear than to collections. |
| Side systems feeding the core | Workshop, Refinery, Workbench, Atlas, and routes all reinforce one economy. | Breadth should deepen the core, not become chores. |
| Current-vs-lifetime stats | Contribution breakdowns for route yield, offline gains, equipment, and anomalies. | Supports the solver fantasy without external calculators. |
| Rebalance trust | Use migration/conversion/make-good logic when balance changes affect saves. | Protects player trust in a deterministic local game. |

### Trimps

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Maps as prep runs | Route Directives / Route Rehearsals before a route family or Major Expedition. | WTA already has route cards, route memory, and Major Expedition; this deepens an existing spine. |
| Reset converts wall into leverage | Major Expedition becomes a planned banking action with visible next-cycle consequences. | Aligns with Cogs, Turns Above, kept projects, route memory, and current reset contract. |
| Short prep ritual before a push | Bounded route-readiness stack for a matching route family or expedition objective. | Creates "setting the board" without importing combat maps. |
| Perk allocation pressure | Cogs/Turns/doctrine planning with before/after deltas and humane respec. | Persistent spending needs native planning to avoid guide obedience. |
| Staged automation | Workbench route rules and presets compress learned route setup. | Existing Workbench automation is already the right surface. |
| Number breakdown culture | Contribution explanations for route returns, ascent rewards, and offline settlement. | Dense optimizer UI needs self-explaining math. |
| Persistent gear identity | Gear frames, rigs, and route kits can persist and shape route behavior. | Fits WTA's operator identity better than random heirlooms. |
| Local-first deep progression | Preserve browser-owned saves, export/import, and deterministic offline settlement. | Deep idle progression does not require backend authority. |

### Idle Cave Miner

| Mechanic | WTA translation | Why accepted |
|---|---|---|
| Specialized worlds with clean gates | Routes become specialized districts with a primary export, secondary find, and visible bottleneck. | WTA already has routes; this gives each route a stronger economic identity. |
| Asymmetric worker roles | Operator frames, rigs, and route kits bend route economics rather than combat damage. | Fits WTA's non-combat operator identity. |
| Throughput lattice | Refinery and Workshop convert raw route output into processed leverage and meta progress. | Deepens existing systems without adding unrelated currencies. |
| Transparent sublinear prestige | Major Expedition payout should be explainable and diminishing enough to avoid endless overstay. | Supports deterministic reset planning. |
| Infrastructure survives reset | Workshop, Refinery, route memory, Atlas, and loadout identity should soften Major Expedition loss. | Preserves account dignity through ascent. |
| Route-specific teams | Per-route frame/rig/loadout memory. | Avoids ICM's global-loadout friction and supports optimizer play. |
| Batch transmutation | Inefficient but instant batch conversion unlocked through Workshop/Refinery mastery. | Compresses rote farming without deleting base routes. |
| Distribution previews | Pre-dispatch route yield/risk/bottleneck forecast. | Keeps baseline strategy inside the client. |
| Crackable formula families | Explain selected route/refinery/ascent formulas in plain UI. | Encourages mastery without external calculators. |
| Stage progression identity | Gearwell should visibly reconfigure around route, loadout, and workshop output. | Preserves atmosphere while menus grow denser. |

## Modified Mechanics

### NGU Idle

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Rebirth NUMBER and time factors | Major Expedition cash-out curve with visible local optima. | Optional timing optimization only; no alarm-clock reset schedule. |
| Speed / power / cap / bars | WTA shared allocation grammar such as flow, intensity, reservoir, and channels. | Do not make every stat equally strong or abstract away WTA's existing resource identity. |
| Time Machine | Workshop Forecast Engine seeded by best certified route return. | No snapshot abuse or hidden best-kill dependency. |
| NGUs / Hacks / Wishes | Theory Rails, Refinery Intrusions, and Atlas Wishes as permanent long projects. | Each rail needs distinct allocation logic and visible diminishing returns. |
| Beards / Yggdrasil | Ambient capped-overflow conversion at expedition end. | No real-time harvest pressure or exact daily ripeness. |
| ITOPOD | Maintenance Shaft / Survey Deck fallback loop. | Fallback value must not dominate authored routes. |
| Gear Optimizer ecosystem | Native breakdowns and optional tool-readable stats. | External tools can be supported, never required for baseline play. |
| Daily Spin / Money Pit | Reject daily/hourly claim loops. | No daily spin, hourly pit, fake-random jackpot, or ready-light treadmill. |
| Inventory merging / boosts | Reject inventory labor; use deterministic frame/loadout growth. | No merge busywork, accessory-slot sprawl, or junk triage as content. |
| Challenge removal of QoL | Rule-mutating route trials with real tradeoffs. | Do not make challenges "same game but more annoying." |

### Cookie Clicker

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Random jackpot clicking | Forecastable Charge/Light anomalies tied to route, Workbench, or refinery preparation. | No mandatory vigilance lottery. |
| Achievement-fed productivity | Bounded mastery/Atlas/workbench utility. | No arbitrary grind-count power gates. |
| Slow real-time currency | Progress from route completions, calibration sessions, ascents, or broad session bands. | No exact daily ripeness or alarm-clock optimization. |
| Bank-management pressure | Previewed reserve-band bonuses with caps. | No hidden hoarding traps. |
| Pain then relief | Automation and clarity unlocks that remove honest early friction. | Do not make baseline UX deliberately annoying. |
| Long-tail absurdity | Optional cosmetic/status challenges. | Core power must not require months or years of fixed waiting. |
| Minigame annexes | Use existing Workbench/Refinery/Route/Atlas surfaces for clock diversity first. | No side system with weak payoff just because Cookie has one. |

### Farmer Against Potatoes Idle

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Reincarnation / Ascension preservation | Major Expedition preservation ladder. | Each preservation milestone must keep reset identity meaningful; do not erase the reset too early. |
| Residue and expedition-hour reducers | Main-loop bottleneck reducers from Workshop, routes, Atlas, and Refinery. | Reducers must be capped, visible, and tied to understood bottlenecks. |
| Push / cash-out / Whack gear sets | Intent loadouts for route push, route return, calibration, Atlas, and expedition prep. | No tedious pre-reset swap ritual every run. |
| Farming as persistent anchor | Workshop infrastructure or Gearwell ambient state as the unusually persistent economy. | Anchor economy cannot overshadow every other route choice. |
| Pet level / rank / promotion | Operator run familiarity, persistent role mastery, and capped identity upgrades. | Use sparingly; no duplicate-grind treadmill. |
| Soul-shop QoL and buy-all relief | Earned route, Workbench, and Refinery convenience. | Do not manufacture annoyance to make relief feel valuable. |
| Expedition routing planner | In-client route/workshop planner and horizon selector. | External tools can be optional expert toys, not required literacy. |
| Whack minigame | Reject active-tax timer; at most bounded calibration actions with idle parity. | No five-minute bump mechanic or manual anti-idle chore. |
| Daily code / daily quest | Reject calendar claim ritual. | No daily code, streak, attendance reward, or auto-claim relief. |
| Online events / multiplayer seasons | Reject for current scope. | No backend/account/FOMO pressure by default. |

### Antimatter Dimensions

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Higher tiers produce lower tiers | Route/feed chains where deeper routes improve older route cadence, quality, or context. | No eight-row abstract producer clone. |
| Buy-10 breakpoints | Discrete workshop/frame/route thresholds where fiction supports them. | No copied per-10 dimension economy. |
| Tickspeed/global cadence | One or two visible machine cadence levers, such as route speed, Charge conversion, or Workbench clocking. | No generic "tickspeed" stat. |
| Challenges | Temporary rule mutations on known route/workbench systems. | No disconnected challenge chores. |
| Glyph buildcraft | Deterministic route doctrines, rig tags, Workbench memory, or Atlas loadouts. | Avoid random loot-rarity inventory as the late-game spine. |
| Automator | Presets/rules/doctrine scripts after mastery. | The normal path must stay no-code. |
| Public math ecosystem | Exact enough for mastery, explained enough in-game. | Do not rely on external calculators for baseline play. |

### Cell to Singularity

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Science theme park wrapper | Gearwell / The Works as a living industrial museum. | No evolution, dinosaur, astronomy, science-fact, or educational-skin clone. |
| Spatial tech trees | Works topology, route map, and station state. | Spatial maps must expose real choices, not fake branching over a linear shop. |
| Side simulations | Existing WTA systems cross-feed through capped route, Workshop, Atlas, and expedition bonuses. | Side loops must deepen the main spine, not become mandatory maintenance. |
| Research Level | Major Expedition / Atlas mastery as the long meta spine. | Avoid another generic account-level currency unless it changes decisions. |
| Event badges | Archived Works Programs or route audits with small capped bonuses, if used at all. | No missable permanent power, leaderboards, FOMO, or calendar replacement. |
| Time Chambers | Route Duration Chambers with hard caps and visible stop points. | Do not create contradictory reset incentives or best-play over-waiting. |
| Compilers | Cycle Compilers from completed routes or expeditions. | Must reward meaningful completions, not reboot spam. |
| Capacitors by owned count | Breadth bonuses from mastered routes, stations, or gear identities. | Hard cap and explain them so breadth does not become checklist prison. |
| Nanobots | Earned automation windows and route loops. | No ad/Darwinium cooldown bypass, paid relief, or intentionally rationed baseline automation. |
| Logs and science blurbs | Route reports, Atlas entries, and tooltips that teach WTA systems and world state. | Flavor must not excuse weak decisions or grind. |
| Live-service event hub | Non-invasive Works bulletin for optional local programs or anomalies. | No daily card, event pressure, offer funnel, or account/service requirement. |

### Leaf Blower Revolution

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Area routing/favorites | Route or district favorites only when route count actually needs them. | No premature world-map sprawl. |
| Multi-layer reset spine | New ascent layers must add verbs/doctrines, not currency piles. | Preserve the liked current feel. |
| Printers/infrastructure | Workshop projects that produce background leverage or reduce repeat setup. | No weak passive source that becomes a chore. |
| Converters | Refinery ratio families with readable caps and tradeoffs. | Avoid hidden conversion math. |
| Pets/equipment/crafting | Operator frames, gear identity, rigs, Atlas, and Workbench calibration. | No collection bloat or combat gear chase. |
| Best-spike offline rewards | Prepared-state offline credit only if capped, transparent, and not superior to play. | No offline abuse as optimal strategy. |
| Daily/weekly challenges | Optional local route audits with no calendar reset, account ladder, or power FOMO. | Defer until more reports support it. |
| Claim-all/inbox | Compact settlement ledger only if delayed rewards become numerous. | Do not create a dopamine inbox prematurely. |

### Realm Grinder

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Factions/alignments | Route Doctrines or Works postures. | No fantasy faction cosplay. |
| Research slots | Workbench Draft Board or doctrine slot budget with persistent unlocks. | No massive icon board. |
| Mercenary mixing | Cross-Department Contracts that borrow one or two off-doctrine bonuses after mastery. | No external template dependence. |
| Spells | Machine overclock, calibration burst, or route-cashout windows. | Optional burst over passive flow, not mandatory uptime. |
| Challenges | Optional route/workbench constraints with visible requirements and reversible rewards. | No hidden requirement chains. |
| Trophies/artifacts | Route/operator/Atlas milestones with bounded utility. | No hidden mandatory chores. |
| Deterministic RNG | Deterministic fragments only if clue state is visible in-game. | Never require save readers or forecast tools. |
| Build templates | Saved local loadout/doctrine/calibration presets once complexity warrants them. | Templates support mastery; they must not become the assumed route. |

### Evolution Idler / Evolve Idle

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Species/genus/traits | Route Charters, Major Expedition doctrines, operator frames, or Works postures. | No biology theme, race taxonomy, or source expression. |
| Early identity branch | A subtle first-cycle charter only after route/ascent proof is clearer. | Preserve the accepted first-session feel. |
| Accelerated-time bank | Optional Stored Charge or Overclock bank. | Capped, transparent, and never better than active play. |
| Softcap extender currency | Use current Light softcap and threshold-upgrade patterns first. | No universal ceiling tax until long-tail pressure is proven. |
| Segmented projects | Workshop milestones that unlock partial utility. | No flat 100-part treadmill. |
| Challenges/reruns | Major Expedition Directives or route audits that mutate known systems. | Reversible, visible, and never chores for hidden power. |
| Hidden discoveries | Optional Atlas resonances with in-game clue state. | Hide delight, not critical QoL. |
| Save-aware calculators | Embedded forecast panes and return previews. | Baseline strategy must stay inside WTA. |

### Idle Slayer

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Endless-runner action layer | Bounded route micro-expression and anomaly resolution on the Gearwell stage. | No runner, combat, enemy-kill economy, or constant active labor. |
| Random Boxes | Deterministic or seeded route anomaly windows with visible reward bands. | No blind click lottery, no mandatory vigilance, no hidden odds as core pacing. |
| Chest Hunt | Salvage audit or anomaly cashout with guaranteed floor and no bust state, if used at all. | Preparation must not be invalidated by a blind pick. |
| Portals and dimensions | Route districts, machine configuration, and route availability constraints. | Planning friction is acceptable; travel frustration is not. |
| Minions | Workshop crews or automation timers that compress learned setup. | No schedule babysitting, wasted-time pressure, or alarm-clock servicing. |
| Stones of Time | Tuning of the Works axes with readable effects and humane reversal. | No trap allocations, opaque multiplier soup, or mandatory guide builds. |
| Village | Gearwell spatial reactivity and station ownership. | Do not bolt on a second adventure layer or NPC errand game. |
| Daily and weekly quests | Optional local work orders only if they are non-calendar and non-replacing. | No UTC reset, streak, ad reroll, or power-bearing attendance loop. |
| Premium convenience and ad relief | Earned QoL through mastery or projects. | No rewarded ads, premium pain relief, or platform-unequal convenience. |
| Server-side casino | Reject entirely. | Luck integrity features are the wrong tonal center for WTA. |

### Idle Research

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Flasks/tubes/color chain | Route, Charge, Light, Refinery, Atlas, and Workbench chains. | No chemistry skin or color-ladder clone. |
| Preset slot vectors | Route-frame allocation presets. | Readable controls, no cryptic vector strings. |
| Mastery levels | Persistent operator/route/workbench mastery. | Must target a known bottleneck; no universal runaway. |
| Fire speed/yield tradeoff | Charge or Refinery cycle-speed tradeoff. | Make cost, yield loss, and payoff explicit. |
| Freeze / Ice Age | Charge-stressed Refinery pass or alternate route condition that softens with stabilization. | No active-only progress, no hard cashout caps. |
| Guide / Unlockables | WTA Codex / bottleneck roadmap. | In-client, not Discord-dependent. |
| Daily solitaire | Optional local calibration drill only if ever needed. | No daily cadence, premium payout, or card-minigame transplant. |
| Ads / diamonds | Remove entirely. | No ad rewards, premium reminders, or paid relief. |
| PlayFab/cloud | Local-first save/export with optional sync only if explicitly reopened. | Do not create account/save anxiety. |

### AdVenture Capitalist

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Business rows | Route/operation rows with status, reward, threshold, and action. | No capitalist/business theme or copied layout. |
| Timer halvings | Route efficiency breakpoints from returns, rig calibration, Workbench mastery, or route-speed projects. | No exact threshold ladder or invisible near-miss traps. |
| Managers | Foremen, operator routines, route loops, Workbench automation rules, and calibration presets. | No paid relief or automation withheld for irritation. |
| Angel Investors | Cogs, Turns Above, route memory, and doctrine/mastery baselines. | Use original sublinear curves and WTA terms. |
| Reset suggestions/orange dots | Neutral current-value and one-more-route forecast. | No nagging, shame copy, or urgency manipulation. |
| Buy Max / Quik Buy / EZ Upgrader | Earned convenience buttons after choices are learned. | Do not let convenience choose strategy too early. |
| Event/world remixes | Local route directives or district variants only if they change pacing role. | No calendar, leaderboard, account, or live-service pressure. |
| Safe Angel spend prompts | Payback warnings for Cogs, Charge, Light, or doctrine choices. | Inform, do not block experimentation. |

### Tap Ninja

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Fireflies | Gearwell anomalies, Light surges, or line faults. | No slot-machine odds for core pacing. |
| Slash/tap action | One short manual intervention per route cycle. | No constant tapping or combat. |
| Energy restoration | Capped route overclock, Charge stabilization, or return-quality nudge. | Active play must not dominate offline/idle. |
| Pets | Operator gear frames, rigs, standby loadout effects, or route kits. | No pet collection bloat. |
| Daily quests | Optional shift briefs or maintenance goals. | No streak chains or attendance loss. |
| Seasonal runs | Local route directives or lab conditions only if strategic. | No calendar exclusivity or economic FOMO. |
| Achievements | Teach systems and broaden play. | No day-count hostage achievements. |
| Side modes | Fold lessons into Workshop, Refinery, Workbench, Routes, and Atlas. | No Conquest/combat graft. |
| VIP/no-ads relief | Treat as a friction diagnostic. | Remove pain; do not monetize relief. |

### Trimps

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Maps | Route Directives / Route Rehearsals. | No Trimps map chamber, enemy zones, fragments, or combat board. |
| Same-level map bonus | Route Readiness stack with a small cap and explicit summary. | It must help a push, not become mandatory ritual. |
| Perks | Cogs, Turns Above, route doctrines, and Workbench memory. | No copied perk names, constants, or formula branches. |
| Heirlooms | Deterministic gear frames, rigs, and route kits. | No random rarity treadmill or junk-vault anxiety. |
| Breeding / Coordination | Non-combat capacity tension: route throughput, Workbench occupancy, Charge refill, and Light stability. | No population combat economy. |
| Daily challenges | Optional local route conditions or shift briefs only. | No calendar obedience, streak chains, or power-bearing dailies. |
| Map at Zone | Workbench route triggers and return rules. | No mandatory scripting path for normal play. |
| Calculator ecosystem | Native preview, contribution, and delta panels. | External tools can be optional curiosity, not baseline literacy. |

### Idle Cave Miner

| Source mechanic | Modified WTA version | Guardrail |
|---|---|---|
| Mines/worlds | Route districts and The Works departments. | No mining/cave/biome clone. |
| Miners | Operator frames, rigs, and route kits. | No combat roster or paid character power. |
| Forges | Refinery/Workshop conversion lines. | No timer walls as content. |
| Premium gem upgrades | Earned catalysts, Cogs, route memory, or Workbench mastery. | No paid throughput relief. |
| Birds/tasks | Route-return summaries and station alerts. | No transient tap pests, ads, or interruption loops. |
| Abyss | Later ascent mode that changes optimization grammar. | No endless rank/tier treadmill without new verbs. |
| Global loadout friction | Route-specific preferred frames/loadouts. | No one-size-fits-all loadout tax. |
| Cloud/account save | Local-first save/export with optional sync only if explicitly reopened. | Do not require accounts to feel safe. |
| Offline cap upgrades | Honest offline diagnosis and earned infrastructure. | No sold absence relief. |

## Rejected Mechanics

- NGU Idle theme, names, jokes, combat/boss/titan shell, adventure zones,
  inventory merge treadmill, AP/Sellout Shop, Daily Spin, Money Pit, exact
  formulas, constants, UI structure, art, writing, or protected expression.
- Fake-random daily jackpots, hourly pit loops, daily save stipends, or stacked
  schedule breakpoints as retention backbone.
- Inventory merging, boosting, accessory-slot inflation, long-tail item
  ascension, junk triage, or online-only normal loot pressure.
- AP-style QoL cash gating, rotating sale pressure, paid loadout slots, paid
  timer cuts, or monetized reminder lights.
- External optimizer dependence for normal play, hidden ratio requirements, or
  guide-mandatory resource allocation.
- Challenges that mainly remove comfort, disable offline progress, or reproduce
  the same loop with worse QoL.
- Final-feature filler that adds a late tab without recontextualizing the whole
  machine.
- Cookie Clicker theme, center-cookie clicker surface, grandmas, golden-cookie
  language, exact UI layout, exact constants, or any protected expression.
- Golden-cookie-style vigilance as dominant late-game skill.
- Exact daily harvest loops, alarm-clock pressure, or mandatory multi-year power
  gates.
- Stock-market-like side complexity with weak emotional or mechanical payoff.
- Arbitrary counting exceptions that turn completion into rule-lawyering.
- Exploit-shaped mastery based on degenerate selling, save manipulation, or
  unreadable timing chains.
- Backend/accounts/cloud/multiplayer/combat/live-service scope from this source.
- Farmer Against Potatoes Idle theme, farmers, potatoes, combat waves, enemies,
  pets as copied roster, Whack, soul shop, daily codes, exact formulas,
  constants, UI structure, art, writing, or protected expression.
- Manual Whack-style active-tax minigames, five-minute check-in loops, daily
  code rituals, daily quests, or auto-claim relief for attendance chores.
- Online-only events, multiplayer seasons, ladder pressure, Discord-code
  rewards, event pets, or FOMO-linked core progression.
- Planner-only hidden efficiency gaps, Discord/wiki dependence, or balance that
  assumes external tools for normal play.
- Pain-first UI that later sells or unlocks relief from deliberately created
  noise, storage clutter, flashing, or animation friction.
- Duplicate/promotion grind on every operator or gear identity by default.
- Broad reset preservation so aggressive that Major Expedition stops feeling
  like a real reset before the game has earned it.
- Opaque cloud/save ownership, account dependency, or sync ambiguity.
- Antimatter Dimensions names, prestige labels, exact constants, exact formulas,
  structural beats, or eight-tier producer rows.
- Randomized glyph-equivalent inventory as the primary late-game identity.
- Mandatory scripting or pseudo-programming before the player already loves the
  base loop.
- Hidden formula cliffs that require wiki rescue.
- Reset layers that add currencies without changing the optimization problem.
- Offline behavior that claims exactness when the simulation is approximate.
- Cell to Singularity theme, evolution ladder, science park framing, biology,
  dinosaurs, astronomy, sharks, Entropy, Idea, Metabits, Darwinium, Logits,
  Science, exact formulas, constants, UI structure, art, writing, or protected
  expression.
- Permanent power from short-window events without a fair archive.
- Daily Mutation-style streaks, daily premium sampling, event cards, or
  calendarized reward replacement.
- Infinity Pass-style paid friction removal, time skips, cooldown bypasses,
  premium offline multipliers, or ad/Darwinium automation relief.
- Event leaderboards, paid score advantages, competitive divisions, cheater
  buckets, or backend scope imported to support ranking.
- Contradictory reset incentives that oscillate between reset spam and
  over-waiting.
- Educational or lore text used as moral cover for thin grind.
- Collection clutter where badges, relics, achievements, or fragments do not
  alter play.
- Live-service tuning churn that frequently rewrites effort value or mastery.
- Leaf Blower Revolution theme, leaves, tools, shops, areas, pets, reset names,
  exact formulas, constants, UI structure, or protected expression.
- Raw content-count arms race: dozens of shops, currencies, panels, districts,
  or collection categories.
- Combat/boss progression as a direct clone.
- Calendarized daily rewards, streaks, real-time events, event-only power,
  time-travel items, paid recurring boosts, supporter acceleration, split paid /
  F2P ladders, Discord-code rewards, or live-service scaffolding as defaults.
- Buying relief from artificial friction.
- Offline formulas that make going offline the optimal active strategy.
- Opaque hidden percentages and unreadable long resource lists.
- Excessive reset rebuy chores that later need preserve upgrades to feel humane.
- Currency proliferation without semantic separation.
- Realm Grinder names, factions, alignments, spells, mercenaries, research
  labels, exact formulas, constants, UI structure, fantasy presentation, or
  protected expression.
- Wrong-build dead runs where experimentation becomes irrational.
- Icon-soup research boards and hover-to-understand comparison.
- Hidden mandatory unlocks, exact real-world day/hour gates, long hatch timers,
  or clock-gated power.
- Progress balanced around external calculators, forecast tools, save readers,
  or wiki-only requirements.
- Filler reincarnations/ascents that add time but no new decisions.
- Ads, ad-gated boosts, platform-unequal power, premium permanent boosts, daily
  presents, event stack caps, or calendar retention.
- Offline paths that are dramatically worse than active paths in an idle/sim
  game.
- Pseudo-combat or fantasy faction dressing.
- Evolve Incremental / Evolve Idle theme, biology ladder, species names,
  race/genus taxonomy, reset labels, exact formulas, constants, UI structure,
  source wording, or protected expression.
- Manual cap babysitting as the main early-game texture.
- "Use scripts or suffer" balance.
- Deliberately late automation that exists mainly to relieve manufactured pain.
- Weak visualization of power progression.
- Replaying an almost identical opening every ascent.
- Fake identity choices that are only flat throughput modifiers.
- Hidden critical QoL, hidden mandatory routes, or mystery that blocks core
  progress.
- Spreadsheet-only presentation that discards the Gearwell / The Works feel.
- Seasonal permanent power, event-only prestige, or calendar FOMO.
- External planner dependence for baseline play.
- Idle Slayer theme, title language, slayer/soul terminology, endless runner,
  enemies, bow/Rage/Wind Dash verbs, Chest Hunt, Village/Casino/Lounge, exact
  constants, exact formulas, UI structure, art, writing, or protected
  expression.
- Blind-pick jackpot or bust minigames that can erase prepared value.
- Random-box screen vigilance, key trailing, box stacking, menu pausing, or
  close/reopen optimizer rituals as intended mastery.
- Ad-structured daily or weekly throughput, ad rerolls, ad savers, ad-removal
  convenience, or any platform where one version is plainly more humane.
- Server-side casino, roulette, daily spin, or luck-integrity service scope.
- Premium currency as portal reset, material relief, cooldown skip, or pain
  relief for intentionally slow systems.
- "Not really idle" framing where optimal play turns into active labor and
  offline progress is a consolation prize.
- Achievement walls, limited-time skins, event FOMO, or weekly replacement
  chores as the late-game spine.
- AdVenture Capitalist theme, capitalist satire, businesses, planets, angels,
  managers, exact formulas, constants, UI layout, store language, art, assets,
  or protected expression.
- Monetized time compression, paid time warps, consumable route skips, or any
  copy that frames intended WTA pacing as a problem to be paid away.
- Rewarded-ad offline doubling, ad-watch boosts, ads as progression input, or
  intermittent ads reduced by rewarded-ad engagement.
- Reset-bypass monetization such as paying to claim expedition value without
  honoring the reset decision.
- Random item vaults, randomized sale of core progression power, or gacha-like
  operator parts.
- Calendarized event ladders, leaderboard-exclusive power, event carryover that
  punishes late joiners, contact-list/CRM funnels, subscription-style friction
  removal, or ad-removal-pass logic.
- Low-novelty "new worlds" that are only coefficient swaps.
- Currency bloat where every new layer is another flat multiplier family.
- Backend/account/cloud/live-service scope expansion merely to imitate AdCap.
- Tap Ninja theme, ninjas, combat lane, slashes, fireflies, pets, Conquest,
  Survival Dungeon, Seasons, exact formulas, constants, UI structure, art,
  assets, writing, or protected expression.
- Spending-player-only end tasks.
- VIP/no-ads relief, ad-removal monetization, loot boxes, Amber packs, or paid
  friction relief.
- Perfect Ascension or any Major Expedition skip that grants reset rewards
  without the reset cost.
- Daily eggs, streak chains, day-count attendance achievements, holiday date
  locks, or calendar-hostage progression.
- Leave-open superiority where true offline progress is materially worse.
- Event overspend banking, seasonal carryover power, temporarily exclusive
  cosmetics, or limited-time account boosts.
- Combat-mode bloat or separate hero progression grafted onto WTA's operator
  gear identity.
- Hidden formulas for critical pacing, opaque variable reward weights, or wiki
  dependence for baseline play.
- Push-notification maintenance alarms or off-session nagging.
- Trimps theme, trimps, combat, population/breeding combat, zones, maps,
  portals, helium, heirloom names, exact constants, exact formulas, UI
  structure, source wording, art, or protected expression.
- Calculator-required baseline play.
- Calendar daily challenges, weekly pressure, streaks, or date-indexed power.
- Babysitting-heavy early/post-reset labor as a retention pillar.
- Pain-first automation that exists to relieve intentionally withheld UX.
- Random heirloom rarity or junk inventory as the main identity system.
- Offline behavior that can silently damage a long run or make a player seek
  save editing.
- Late-content walls that make new work irrelevant to most players for months.
- Server/cloud/account assumptions imported only because another game supports
  cloud.
- Idle Cave Miner theme, caves, miners, mines, forges, birds, Abyss, exact
  formulas, exact constants, UI structure, art, writing, or protected expression.
- Ads, ad-gated gem birds, rewarded-ad drops, skip-ad purchases, Auto Tap, paid
  miners, gem packs, bundles, or paid throughput relief.
- Timer walls as primary content.
- Premium currency as the obvious best fix for a bottleneck.
- Global loadouts across all routes.
- Opaque production where the player cannot see expected output, proc value, or
  bottleneck source.
- Mobile-first narrow shell as a desktop/browser UI target.
- Daily/weekly/monthly mission loops as core progression.
- Account/cloud dependency as the default answer to save confidence.
- Leaderboards or anti-cheat/server scope imported only because another game
  has service plumbing.
- Randomized fragment conversion where deterministic conversion would be
  cleaner.
- Idle Research theme, chemistry, flasks, tubes, colors, fire/ice/dark labels,
  adventure/combat, exact formulas, exact constants, UI structure, art, writing,
  or protected expression.
- Daily solitaire, 23-hour cadence tuning, daily premium drip, or best-score
  daily cashout.
- Ads, ad bundles, free ad rewards, ad notification frequency, premium bundles,
  or pain-relief monetization.
- Black-ice-style hard caps, forced repeated short cashouts, or capped
  redemptions as endgame scaffolding.
- Alternate modes that progress only while the game is open.
- Generic late currencies with weak semantic separation.
- Explanation debt deferred to Discord, wiki, or community guides.
- Promised future layers that are not truly on deck.
- Broken/removed achievement power or achievement-linked premium economy.

## Deferred Questions

- Does the current Cogs/Turns ascent curve need a more explicit diminishing or
  cubic-style memory curve? Antimatter Dimensions strengthens the need to
  review it, but defer until Realm Grinder, NGU Idle, Trimps, and Idle Research
  are dissected.
- What should WTA's shared allocation grammar be: flow/intensity/reservoir/
  channels, or a simpler Charge/Light/Cog-specific version?
- Can Major Expedition support visible local timing optima without creating
  NGU-style short-reset ritual pressure?
- Should best-route snapshot income become Workshop Forecast Engine,
  Refinery ghost logistics, or a route-memory effect?
- Which long-horizon permanent rail is safest first: Theory Rails, Refinery
  Intrusions, Atlas Wishes, or Workbench memory projects?
- Does WTA need a fallback endless sink, or would it weaken authored route
  identity at the current route count?
- Should achievement-like utility exist as its own system, or should it stay
  inside current Workbench/Atlas/mastery structures?
- Can seasonal salvage checklists be original, optional, and low-pressure enough
  to be worth adding?
- Should the slow permanent currency be a new named resource or an extension of
  Atlas fragments, Workbench memory, route memory, or ascent state?
- Which subsystem should the first Major Expedition preservation milestone keep:
  route maps, operator mastery, Workshop templates, Refinery tuning, calibration
  seeds, or Atlas state?
- Which first reducer should side systems affect: route setup time, calibration
  drift, Light loss, refinery cost, or route-loop downtime?
- Can intent loadouts be useful without creating mandatory pre-reset swapping?
- Should WTA model operator growth as run-local familiarity plus persistent
  mastery, or is that too much identity structure before route depth improves?
- How much in-client planning is enough to prevent external-spreadsheet
  dependence without flattening discovery?
- Should Major Expedition gain route doctrines soon, or should that wait until
  the current first-cycle route/Charge/ascent loop is clearer?
- Should route-feed chains be expressed through route memory, rig synergy,
  Workbench calibration memory, or ascent doctrine?
- Does WTA ever need true scripting, or are presets/rules/doctrine automation
  enough for the intended audience?
- How far should numeric scale grow before engineering-readable notation
  safeguards become necessary?
- Should Gearwell get a Works topology map soon, or is the current menu/stage
  structure clearer until routes and districts have more distinct behavior?
- Which cross-loop bonus is safe to prototype first: route family mastery,
  Workshop station mastery, Atlas fragment sets, or expedition rank?
- Can Route Duration Chambers add long-run meaning without recreating Cell's
  reset-spam versus over-wait tension?
- Are archived Works Programs ever worth adding, or should WTA avoid event-like
  structure entirely until the core route/ascent loop is deeper?
- Which collection surface can stay small enough to matter: Atlas wall,
  operator ledger, calibrated relic rack, or route report archive?
- Should challenge-like route constraints be base-game progression or long-tail
  optional content?
- Are route/district favorites needed, or is the current route count still too
  small to justify them?
- Does WTA need a settlement inbox, or can route/offline returns stay in the
  existing summary surfaces?
- Should prepared-state offline credit exist at all, given the risk of "go
  offline for best play" incentives?
- Should Atlas fragments become landmark-linked ascent math or remain
  Workbench-facing discovery?
- Should the first doctrine draft arrive after the first Major Expedition, or
  after a later proof point to protect first-session feel?
- How many doctrine slots can WTA support before the draft board becomes
  homework?
- Which history metrics are safe doctrine inputs: Charge peak, Height, Insight,
  route count, route time, calibration grade, refinery throughput, Workbench
  mastery, or Atlas fragments?
- Should deterministic Atlas clue content be core progression or optional
  long-tail discovery only?
- When, if ever, are saved/importable templates justified by actual WTA build
  complexity?
- Should WTA augment or replace its current offline fast-forward with a banked
  Stored Charge / Overclock model?
- Should a doctrine/charter appear in the first serious session or wait until
  after the first Major Expedition?
- Should Stored Charge be a Charge expression, a Workbench reserve, or a
  separate absence-relief meter?
- Which first doctrine identities are safest to test: Salvage, Calibration,
  Illumination, Refinery, Atlas, or Route Memory?
- Is a softcap extender currency useful, or are existing Light threshold
  upgrades already the correct ceiling mover?
- Do staged megaprojects belong in Workshop now, or only after route/ascent
  forecasting is stronger?
- Which WTA breakpoints deserve route-row threshold bars: return count,
  route-speed tiers, payload quality, route-memory survival, automation, or
  Atlas/Workbench clue progress?
- Should the Major Expedition preview include an explicit "one more route would
  add..." comparison, and how can it avoid compulsion copy?
- How aggressive should safe-spend warnings be before they become patronizing?
- Are earned convenience buttons needed now, or only after route/loadout
  complexity increases?
- How should mixed route cadence be tuned without turning WTA into business-row
  math?
- Should a pacing proof script track threshold distance and ascent acceptance
  across fresh saves?
- Should WTA add any anomaly layer before route/ascent preview work is stronger?
- Should anomalies be deterministic/seeded, semi-random with pity, or purely
  route-threshold-triggered?
- Which resource should active intervention touch first: Charge, Light, route
  speed, return quality, Atlas fragments, or Workbench calibration?
- How much active uplift is safe before offline and ambient play feel
  second-class?
- Should WTA prototype deterministic route anomalies before or after route
  breakpoint bars, given that anomalies need return-summary proof to avoid
  feeling like noise?
- What is the first safe Tuning of the Works axis set: Throughput, Resonance,
  Recovery, or a more WTA-native trio from current sim state?
- Which route or loadout threshold deserves the first discrete behavior change
  instead of another percentage bonus?
- How far can Gearwell spatial progression go before it becomes a second game
  instead of a state-reactive anchor for existing systems?
- Can optional work orders ever be non-calendar enough to add value, or should
  all directed goals stay route/project/ascent-bound?
- Does tab readiness need a formal "meaningful action" rule set before more
  systems are added?
- Should current-vs-lifetime stats live in the Stats panel, route summaries, or
  a future route audit ledger?
- Should route prep be a small directive option on existing route cards first,
  or a separate Route Rehearsal surface later?
- Should route-readiness stacks attach to route family, Workbench calibration,
  Major Expedition objective, or a future doctrine?
- How much route authorship can fit before WTA becomes homework instead of an
  elegant optimizer?
- Should Workbench automation grow into a rule composer soon, or wait until
  route directives create enough repeated setup to justify it?
- Do gear frames/rigs need heirloom-like upgrade economics, or is current gear
  identity enough until route planning deepens?
- Should offline settlement eventually support stop conditions, or is bounded
  simulation plus a better report sufficient?
- Should WTA define a route district export matrix now, or wait until route
  threshold bars and expedition previews are stronger?
- Should route-specific loadout memory be implemented before route directives,
  or does it need the directive layer to justify the extra UI?
- Which conversion relief belongs in Refinery versus Workshop versus Workbench
  calibration?
- How much formula transparency belongs directly on cards versus in a Stats or
  Ledger panel?
- Should Gearwell stage reconfiguration follow route family, loadout frame,
  Refinery state, or Major Expedition phase first?
- Does offline settlement need "productive uptime / queue starvation / return
  recovery" fields now, or only after batch conversion adds enough queue state?
- Should persistent operator mastery attach to route family, Workbench puzzle,
  loadout frame, or Major Expedition doctrine first?
- Should route-frame allocation presets wait for per-route loadout memory, or
  should they be introduced together?
- Can WTA support one alternate-state route mode without confusing the first
  Major Expedition loop?
- Which stat should a speed-versus-yield tradeoff touch first: Charge, route
  duration, return quality, Refinery output, or Light stability?
- Should the Codex / Unlockables roadmap be a new panel, part of Stats, or a
  stronger NextActionBar/tooltip layer?
- How much collapsible density/readability control is needed before the UI is
  genuinely crowded?

## Cross-Game Patterns

As reports arrive, this section should track repeated patterns and the games
that support them.

| Pattern | Supporting games | Evidence strength | What Turns Above translation | Status |
|---|---|---|---|---|
| First action must be obvious | Cookie Clicker, AdVenture Capitalist | High | Preserve current playable feel, but keep the next meaningful action visible. | Accept |
| Compounding costs need visible thresholds | Cookie Clicker, Antimatter Dimensions, AdVenture Capitalist | High | Continue category-specific cost curves; improve preview/affordability clarity. | Accept |
| Status, action, and threshold belong together | AdVenture Capitalist, Idle Cave Miner | High | Route rows should show cost, reward, progress to next breakpoint, and dispatch/repeat action in one scan. | Candidate |
| Threshold cliffs need visible progress bars | AdVenture Capitalist, Idle Cave Miner, Cell to Singularity | High | Use route/workbench/ascent breakpoint bars where the threshold is real and useful. | Candidate |
| Route locations need economic identity | Idle Cave Miner, Trimps, Cell to Singularity, Farmer Against Potatoes Idle | High | Each route/district should have a dominant export, secondary surprise, visible bottleneck, and best use case. | Candidate |
| Presentation can be progression | Cell to Singularity, Cookie Clicker, Tap Ninja, Idle Slayer | High | Gearwell should visibly change as routes, projects, Light, Charge, Atlas, and expeditions advance. | Candidate |
| World-anchored hubs reduce menu detachment | Cell to Singularity, Idle Slayer, Idle Cave Miner | High | Route, Workshop, Refinery, Workbench, Atlas, and Expedition entrances should feel anchored in The Works. | Candidate |
| Capped cross-loop rewards make everything matter | Cell to Singularity, Leaf Blower Revolution, Idle Cave Miner | High | Side surfaces can feed modest capped bonuses back into the route/ascent spine. | Candidate |
| Bursts create memory better than smooth baselines | Cookie Clicker, Idle Slayer | High | Build original route-bound Charge/Light surge prep and deterministic anomalies, not random click targets. | Modify |
| Tactile presentation gives math a body | Tap Ninja, Idle Slayer | High | Gearwell can host brief route/Charge/Light incidents while sim math stays in TypeScript. | Candidate |
| Active embodiment can enrich idle math | Tap Ninja, Idle Slayer | High | Add bounded micro-expression only where it clarifies route execution, anomaly resolution, or return payoff. | Candidate |
| Deterministic surprise beats blind RNG | Cookie Clicker, Tap Ninja, Idle Slayer | High | Use seeded/announced anomalies with floors and return attribution, not bust-risk jackpot boards. | Candidate |
| Reset memory sustains long tail | Cookie Clicker, NGU Idle, Farmer Against Potatoes Idle, Antimatter Dimensions, Realm Grinder, Evolution Idler, Idle Slayer, AdVenture Capitalist, Trimps, Idle Research | High | Preserve ascent memory; add doctrine only if it changes the next-cycle decision. | Accept spine / defer curve |
| Progressive preservation makes harsh resets humane | Farmer Against Potatoes Idle, Leaf Blower Revolution, Idle Cave Miner, Trimps | High | Major Expedition can keep one more meaningful subsystem over time, with exact keep/reset previews. | Candidate |
| Shared resource grammar lets complexity scale | NGU Idle, Antimatter Dimensions, Idle Research | High | Reuse a small allocation language across routes, Workshop, Refinery, Charge, Light, and Cogs. | Candidate |
| New systems should reinterpret old systems | Idle Research, Antimatter Dimensions, Evolution Idler, Idle Slayer | High | Add layers only when they change the route/workbench/refinery relationship, not when they merely add a tab. | Accept |
| Micro-run prep can create route mastery | Trimps | High | Route Directives / Rehearsals can make routes authored preparation for a bigger push. | Candidate |
| Short prep stacks can make "setting the board" legible | Trimps | High | A bounded route-readiness stack may improve the next route family or Major Expedition. | Candidate |
| Slow permanent currency gives long-horizon attachment | Cookie Clicker, Cell to Singularity | High | Use broad route/session/ascent-linked permanence, not exact daily timers. | Modify |
| Different clocks make the economy feel deep | Cookie Clicker, Antimatter Dimensions, Idle Slayer | High | Deepen existing Route/Workbench/Refinery/Charge/Light/ascent clocks without calendar chores. | Accept |
| Fiction should react to mechanical state | Cookie Clicker, Cell to Singularity, Idle Slayer | High | Gearwell state should reflect strain, Light, Charge, route intensity, route history, and confidence. | Accept |
| Active burst/optimization exploitation can overpower idle play | Cookie Clicker, Antimatter Dimensions, Realm Grinder, Tap Ninja, Idle Slayer | High negative evidence | Surge prep, manual overclock, anomalies, and doctrine optimization must respect unattended deterministic progress. | Guardrail |
| Completionist absurdity can become retention cruelty | Cookie Clicker | High negative evidence | Keep absurd goals optional/cosmetic/status-only. | Modify/reject |
| Reset must change the optimization problem | NGU Idle, Antimatter Dimensions, Leaf Blower Revolution, Realm Grinder, Evolution Idler, Idle Slayer, Trimps, Idle Cave Miner, Idle Research | High | Every future ascent layer needs a new route/workbench/automation/doctrine decision. | Accept |
| Persistent mastery should target known bottlenecks | Idle Research, Realm Grinder, Trimps | High | Mastery should improve a route/workbench/refinery pain point the player understands. | Candidate |
| Piecewise scaling beats silent grind inflation | Antimatter Dimensions | High | Telegraph normal/strained/overdrawn regimes for route/ascent/project requirements. | Candidate |
| UI unlock routing teaches progression | Antimatter Dimensions | Medium-high | Newly relevant panels should become the obvious next verb at unlock time. | Accept |
| Readiness routing can become chore routing | Tap Ninja, AdVenture Capitalist | High | Glow only meaningful actions; avoid constant claim/checklist states. | Candidate |
| Automation should compress solved play | Antimatter Dimensions, Leaf Blower Revolution, Realm Grinder, Evolution Idler, AdVenture Capitalist, Trimps, Idle Research | High | Grow toggles/rules/presets after mastery; keep scripting optional and avoid manufactured friction. | Modify |
| Offline approximation must be honest | Antimatter Dimensions, Leaf Blower Revolution, Evolution Idler, Tap Ninja, Trimps, Idle Research | High | Offline reports should disclose caps, efficiency, route completions, and bottlenecks. | Accept |
| Offline must stay competitive with open-game idling | Tap Ninja, Leaf Blower Revolution, Idle Slayer | High negative evidence | Active/open-browser play can add texture, but absence must not feel punished. | Guardrail |
| Readability is a progression system | Antimatter Dimensions | Medium-high | Number notation and summaries must stay decision-useful at high scale. | Candidate |
| Guide dependence is a design failure signal | NGU Idle, Antimatter Dimensions, Farmer Against Potatoes Idle, Leaf Blower Revolution, Realm Grinder, Evolution Idler, Idle Slayer, Trimps, Idle Cave Miner, Idle Research | High negative evidence | In-game previews must carry baseline strategy. External tools can be optional, not required. | Guardrail |
| Explanation burden scales faster than content count | Idle Research, Trimps, Realm Grinder | High negative evidence | Every new WTA layer needs native thresholds, bottleneck labels, and summaries before more tabs. | Guardrail |
| Production opacity kills optimizer trust | Idle Cave Miner, Leaf Blower Revolution, Trimps | High negative evidence | Route, Refinery, Workbench, and offline output need source breakdowns and bottleneck labels. | Guardrail |
| Recontextualize bottlenecks before adding breadth | Leaf Blower Revolution | High | Let new WTA layers change which route/workbench/refinery problem matters. | Accept |
| Permanent side-progress protects resets | Leaf Blower Revolution | High | Preserve operator identity, gear frames, rigs, Atlas, Workbench memory, and route memory. | Accept |
| Route/offline summaries should diagnose, not just count | Leaf Blower Revolution | High | Explain caps, overflow, conversion, calibration, and next thresholds in summaries. | Candidate |
| Infrastructure ownership beats chore repetition | Leaf Blower Revolution, Idle Cave Miner | High | Workshop/Refinery upgrades should remove solved setup and show before/after effects. | Candidate |
| Conversion lattices need semantic purpose | Idle Cave Miner, Leaf Blower Revolution | High | Refinery resources should compress, redirect, unlock, or forecast; no currency bloat. | Candidate |
| Content breadth creates UI debt | Leaf Blower Revolution, Farmer Against Potatoes Idle, Cell to Singularity | High negative evidence | Add pruning, collapse, favorites, and focused routing before adding many surfaces. | Guardrail |
| Calendar/live-service hooks are powerful but off-tone | Leaf Blower Revolution, Farmer Against Potatoes Idle, Idle Slayer, Cell to Singularity | High negative evidence | Reject dailies, streaks, ladders, events, paid boosts, and account pressure for core WTA. | Reject |
| Constrained drafting creates run identity | Realm Grinder | High | Give WTA a small doctrine/workbench slot budget with persistent unlocks. | Candidate |
| Different builds should value different history metrics | Realm Grinder | High | Doctrines can value Charge peaks, route depth, calibration grade, refinery throughput, or route count. | Candidate |
| Persistent unlock pool plus run draft beats buy-everything trees | Realm Grinder | High | Unlock options permanently, but select only a few per expedition/cycle. | Candidate |
| Deterministic hidden content must be solvable in-game | Realm Grinder | High negative evidence | Atlas clues must expose enough state inside WTA; no save-reader expectations. | Guardrail |
| Wrong-build punishment destroys experimentation | Realm Grinder | High negative evidence | Bad doctrines can be slower, not dead; respec must be humane. | Guardrail |
| UI density needs novice and expert modes | NGU Idle, Realm Grinder, Leaf Blower Revolution, Idle Research | High | Group/hide/collapse/delta-preview before draft surfaces grow. | Candidate |
| Law-changing identity beats flat multipliers | Realm Grinder, Evolution Idler, Idle Research | High | Route Charters and doctrines should rewrite one economy law, not add generic rate buffs. | Candidate |
| Alternate modes should transform core rules | Idle Research, Antimatter Dimensions, Evolution Idler | High | Stress/charter/directive modes should reuse WTA routes and resources under changed rules. | Candidate |
| Caps should diagnose, not babysit | Leaf Blower Revolution, Evolution Idler | High negative evidence | Light/refinery/route caps should name the limiting ceiling and next mover. | Candidate |
| New screens need new verbs | Leaf Blower Revolution, Evolution Idler | High | Progressive tabs should unlock only when the player gains a new action mode. | Accept |
| Local-first saves can support deep idle | Cookie Clicker, NGU Idle, Farmer Against Potatoes Idle, Antimatter Dimensions, Cell to Singularity, Leaf Blower Revolution, Realm Grinder, Evolution Idler, Trimps, Idle Cave Miner, Idle Research | High | Keep browser-owned deterministic save/export as the default product posture. | Accept |
| Save trust is a retention contract | Farmer Against Potatoes Idle, Idle Cave Miner, Idle Research | High negative evidence | Export/import, migration, and restore affordances are part of game design, not just settings. | Guardrail |
| Prestige preview converts loss into agency | Antimatter Dimensions, Evolution Idler, AdVenture Capitalist, Idle Cave Miner | High | Major Expedition should show exact deltas, kept/reset state, and next-cycle effect before commit. | Candidate |
| Reset should preserve visible infrastructure | Leaf Blower Revolution, Idle Cave Miner, Trimps | High | Major Expedition should clearly keep Workshop/Refinery/route/loadout dignity while resetting what needs tension. | Candidate |
| Convenience controls are progression tools | NGU Idle, Farmer Against Potatoes Idle, AdVenture Capitalist, Antimatter Dimensions, Realm Grinder, Idle Research | Medium-high | Repeat/apply/preset controls should unlock after comprehension and reduce solved input. | Candidate |
| Specialty loadouts create intent | NGU Idle, Farmer Against Potatoes Idle, Idle Cave Miner, Realm Grinder, Trimps | High | Route/loadout presets should express push, return, calibration, Atlas, or expedition intent. | Candidate |
| Best-run snapshot can power a run | NGU Idle, AdVenture Capitalist, Idle Slayer | Medium-high | A certified best route return can seed run-local Workshop/Refinery forecast value. | Candidate |
| Finite allocation creates compact buildcraft | Idle Research, Realm Grinder, Trimps | Medium-high | Use small route-frame/doctrine/loadout budgets instead of buy-everything trees. | Candidate |
| Mixed cadence lanes create economy rhythm | Cookie Clicker, AdVenture Capitalist | Medium-high | Maintain fast route loops and slower industrial hauls with clear payoff roles. | Candidate |
| Time-compression monetization rots trust | AdVenture Capitalist, Cell to Singularity, Leaf Blower Revolution, Idle Cave Miner | High negative evidence | No paid skips, ads, rewarded boosts, reset bypasses, auto-tap, or subscription-style relief. | Reject |
| Event live-ops can fill shallow-system gaps | Cell to Singularity, Leaf Blower Revolution, AdVenture Capitalist | High negative evidence | Use local non-calendar route variants only if they add real decisions. | Guardrail |
| Calendar and attendance systems are not depth | Leaf Blower Revolution, Farmer Against Potatoes Idle, Realm Grinder, Evolution Idler, Idle Slayer, Cell to Singularity, Tap Ninja, Idle Research | High negative evidence | Reject streaks, day-count achievements, holiday essentials, and season power. | Reject |
| Side systems must feed the core economy | NGU Idle, Leaf Blower Revolution, Farmer Against Potatoes Idle, Idle Slayer, Cell to Singularity, Tap Ninja, Idle Cave Miner, Idle Research | High | Workshop, Refinery, Workbench, Atlas, and routes should reinforce one route/ascent spine. | Accept |
| Side systems should reduce known bottlenecks | Farmer Against Potatoes Idle, Leaf Blower Revolution, Idle Research, Cell to Singularity | High | Side progress should lower setup cost, drift, downtime, caps, or conversion friction, not only add output. | Candidate |
| Collection layers need functional edges | Cell to Singularity, Cookie Clicker, Realm Grinder | High | Atlas fragments, operator ledgers, relics, and achievements need bounded utility or stay cosmetic. | Candidate |
| Per-route loadouts beat global friction | Idle Cave Miner, Realm Grinder | Medium-high | Save preferred frame/rig/loadout intent per route or directive once route complexity warrants it. | Candidate |
| Contribution breakdowns reduce guide dependence | Tap Ninja, Evolution Idler, Idle Slayer, AdVenture Capitalist, Trimps, Idle Cave Miner | Medium-high | Route returns and Stats should explain which systems produced the result. | Candidate |
| Dense systems must explain their marginal value | Trimps, Realm Grinder, Evolution Idler, Idle Research | High negative evidence | Every important route, doctrine, and reset number needs a plain contribution breakdown. | Guardrail |
| Future-layer teasing creates content debt | NGU Idle, Idle Research, Farmer Against Potatoes Idle, Cell to Singularity | High negative evidence | Do not expose placeholder layers unless the implementation is actually on deck. | Guardrail |

## Formula Blueprint

Track formula families here only after they survive legal/no-copy review.

| System | Formula family | Source influence | Original WTA variables | Test target | Status |
|---|---|---|---|---|---|
| Upgrades/projects/equipment | Category-specific exponential or hybrid cost growth | Cookie Clicker cost ladder principle only | scrap, power, route unlocks, frame tier, project tier | Next target remains legible; no runaway affordability cliff in first session. | Accept existing, tune later |
| Route/refinery/workbench burst | Seeded or forecastable surge window with pity/cap logic | Cookie Clicker jackpot principle, not implementation | Light reserve, Charge state, route id, calibration quality, loadout frame, pressure | Same seed/state gives same result; prepared state wins within caps; idle route still valid. | Candidate |
| Gearwell anomaly | Low-frequency stage-native incident with capped optional interaction | Tap Ninja firefly role, not expression | route cycle, Light state, Charge reserve, Workbench calibration, Atlas clue | Ignoring preserves baseline; resolving adds bounded value and is shown in return summary. | Candidate |
| Deterministic route anomaly window | Seeded route incident with visible floor, ceiling, and no bust state | Idle Slayer surprise-box cadence lesson, with Chest Hunt risk removed | route id, route cycle, Light stability, Charge reserve, loadout tag, Workbench calibration | Same seed/state produces the same anomaly band; ignoring preserves baseline; resolving is attributed in the return. | Candidate |
| Manual overclock | One short intervention improves a route cycle with diminishing returns | Tap Ninja active-energy role, not combat | route cooldown, Charge stabilization, overclock reserve, return quality | Active touch improves texture without beating idle/offline over time. | Candidate |
| Ascent memory | Diminishing-return persistent reset curve | Cookie Clicker prestige principle | lifetime height, route completions, insight, Charge, Cogs, Turns | Reset reward accelerates replay without invalidating early loop. | Defer |
| Loadout synergy | Readable pair/local synergy lattice | Cookie Clicker old-system-relevance principle | equipment tags, rig tags, route hazards, calibration signals | Old equipment remains situationally useful without hidden combinatorics. | Candidate |
| Slow permanence | Broad route/session/ascent cadence | Cookie Clicker sugar-lump lesson with timer harm removed | atlas fragments, workbench memory, route memory, ascents | Progress cannot require exact real-world timing. | Candidate |
| Cross-loop capped bonus spine | Side-loop completions feed modest main-loop value | Cell to Singularity cross-simulation coupling lesson | route family mastery, Workshop station mastery, Atlas sets, expedition rank, cap budget | Side systems feel relevant without becoming mandatory chores. | Candidate |
| Major Expedition preservation ladder | Higher reset tiers preserve one more subsystem | Farmer Against Potatoes Idle preservation architecture | route maps, operator mastery, Workshop templates, Refinery tuning, calibration seeds, Atlas state | Each preservation unlock is visible and reset identity remains meaningful. | Candidate |
| Shared allocation grammar | Small set of resource properties reused across systems | NGU speed/power/cap/bars lesson, not names/formulas | flow, intensity, reservoir, channels, Charge, Light, Cogs | New systems reuse known allocation controls without flattening existing resource identity. | Candidate |
| Route feed chain | Upstream/downstream route leverage | Antimatter Dimensions producer-chain principle | route families, route memory, rig tags, calibration memory | Later routes improve earlier-route relevance without abstract clone rows. | Candidate |
| Route Duration Chamber | Uninterrupted run/route value rises to hard caps | Cell to Singularity Time Chamber lesson, with reset-tension guardrail | active route duration, route loop uptime, Light stability, Charge reserve, cap tier | Long runs matter, but reset timing does not oscillate between spam and over-wait. | Candidate |
| Route district export matrix | Dominant export plus secondary find plus bottleneck | Idle Cave Miner world-specialization principle | route family, export resource, secondary reward, bottleneck tag, unlock target | Every route has a distinct best use case and no pure reskin rows. | Candidate |
| Route directive prep | Authored micro-run purpose and stop condition | Trimps map-prep principle, not maps/combat | directive purpose, route family, stop trigger, risk band, return target | Directive choice changes an inspectable return or next-threshold result. | Candidate |
| Route readiness stack | Capped additive prep for next push | Trimps same-level map bonus role, not constants | route family, prep completions, readiness cap, expedition target | A few prep completions matter; rote max-stacking is not always optimal. | Candidate |
| Major Expedition doctrine | Reset reward changes next-cycle macro-goal | Antimatter Dimensions reset-compression principle | Cogs, Turns, route proof, doctrine choice, Workbench memory | At least two doctrines produce different best choices for different macro-goals. | Candidate |
| Expedition cashout factor | Visible local optima in reset timing | NGU rebirth time-factor role, not jump table | route duration, best return, calibration stability, Light state, Cogs, Turns | Cashout curve creates planning without enforcing short reset rituals. | Candidate |
| Expedition reset yield bonus | Reset reward tied to banked lifetime output and route proof | Idle Slayer ascension-as-acceleration lesson, not SP formula | lifetime route output, route diversity, Height, Insight, Cogs, Turns, route proof | Reset preview explains future throughput and does not reward endless overstay. | Candidate |
| Cycle Compiler | Completed cycles improve future cycle efficiency | Cell to Singularity compiler role, not formula | route completions, Major Expedition count, route proof, Workbench memory, cap tier | Completed cycles improve future planning without rewarding reset spam. | Candidate |
| Main-loop bottleneck reducer | Side progress lowers friction, cost, or drift with caps | Farmer Against Potatoes Idle residue/expedition reducer role | route setup time, calibration drift, Light loss, refinery cost exponent, downtime, reducer cap | Reducer attacks a named bottleneck and cannot hide a 99%-style opaque cap. | Candidate |
| Tuning of the Works | Small reversible specialization board | Idle Slayer Stones role, Realm Grinder finite drafting lesson | throughput axis, resonance axis, recovery axis, Cogs, Turns, route proof | Two tunings change best route/workbench decisions without trap allocations. | Candidate |
| Perk / doctrine planning curve | Persistent-spend cost with visible deltas | Trimps perk-planning lesson, not formulas | Cogs, Turns, doctrine tier, route proof, threshold delay | Player can compare two choices without a guide or spreadsheet. | Candidate |
| Automation trigger policy | Route trigger, stop, preset, and return rule family | Trimps Map-at-Zone automation role, not scripting | preferred route, affordability, Charge band, calibration slot, preset id | Rule reproduces learned manual setup and explains what fired. | Candidate |
| Persistent operator mastery | Geometric XP with bounded targeted effect | Idle Research mastery role, not formulas/theme | route family, Workbench puzzle, operator frame, mastery xp, effect cap | Mastery improves a known bottleneck without flattening route choice. | Candidate |
| Route-frame allocation vector | Finite slot budget with readable defaults | Idle Research preset-vector lesson, not raw vector strings | frame slots, rig budget, Charge reserve, Cog reserve, route purpose | Two presets create different best use cases with visible deltas. | Candidate |
| Speed-versus-yield converter | Cycle time tradeoff with visible yield cost | Idle Research fire speed/yield tension, not fire/flasks | Charge spend, route duration, return quality, refinery output, Light stability | Faster cycle is useful sometimes but not always dominant. | Candidate |
| Penalty-softening stress mode | Temporary penalty that eases through stabilization | Idle Research Freeze/Ice Age role, not hard caps | Charge stress, refinery strain, stabilization time, exit payout, penalty floor | Mode changes one cycle's best actions without active-only pressure. | Defer/prototype |
| Recursive improvement tooling | Higher loop improves improvement tools | Idle Research accelerator-on-accelerator lesson | Workbench mastery, project tier, automation quality, route calibration | A higher layer improves a lower-layer tool and explains the source. | Candidate |
| Route charter law rewrite | One visible rule mutation per run identity | Evolution Idler species/genus principle, Realm Grinder drafting principle | Light bleed, Charge conversion, refinery compression, calibration efficiency, Cog carryover | Three charters create different best next actions without dead picks. | Candidate |
| Dual-input expedition payout | Reset reward values throughput plus investment | Evolution Idler plasmid/payout principle, Idle Cave Miner transparent prestige lesson | route throughput, project investment, Charge peak, route proof, Cogs | Greeding for one metric is not always best; forecast explains why. | Candidate |
| Sublinear expedition reward | Diminishing reset value discourages endless overstay | AdVenture Capitalist square-root prestige principle only | lifetime route output, Charge peak, Height, Insight, Cogs, Turns | "Reset now vs push" remains a decision; one long run does not dominate. | Candidate |
| Requirement regimes | Normal/strained/overdrawn piecewise scaling | Antimatter Dimensions galaxy-scaling principle | route duration, route cost, ascent thresholds, project tiers | Boundary transitions are tested and surfaced in UI. | Candidate |
| Route breakpoint ladder | Visible efficiency/payload/automation milestones | AdVenture Capitalist threshold principle and Idle Slayer equipment-breakpoint role | route returns, route memory, route speed, payload quality, Workbench mastery, loadout threshold | Threshold bars match real simulator breakpoints and do not create fake near-misses. | Candidate |
| Expedition / frame rank thresholds | Fixed ownership or proof thresholds trigger visible jumps | Cell to Singularity Beyond-rank threshold lesson | frame grade, route ownership proof, project count, route mastery, expedition rank | Rank jumps are visible and deterministic, not hidden account-level soup. | Candidate |
| Mixed additive/multiplicative families | Add within family, multiply across families for readability | AdVenture Capitalist multiplier-family lesson | frame bonuses, rig tags, refinery doctrine, route quality, operator mastery | Scaling remains inspectable and avoids one giant multiplier soup. | Candidate |
| Breadth capacitor | Small efficiency from unique mastered stations/routes/gear | Cell to Singularity capacitor role, not content/theme | mastered routes, station set, gear identity, Atlas set, cap tier | Diversification matters, but checklist breadth cannot dominate core mastery. | Candidate |
| Route output rating curves | Different stat families use linear/sublinear curve shapes | Farmer Against Potatoes Idle equipment bonus-power lesson | route output rating, frame role, calibration rating, Light quality, refinery role | Rating helps compare gear/loadouts but never replaces role-specific judgment. | Candidate |
| Best-run snapshot income | Certified best return seeds run-local passive throughput | NGU Time Machine role, not gold/drop formula | best route return, certification tier, Workshop forecast, Refinery ghost logistics | One strong route creates passive leverage without snapshot abuse. | Candidate |
| Capped ambient overflow conversion | Capped reservoirs convert overrun into permanent gain | NGU beard/Ygg long-run role, not timers/theme | capped Charge, capped Light, route idle time, Gearwell resonance, expedition end | Long runs earn visible permanent residue without exact harvest pressure. | Candidate |
| Persistent research milestones | Small per-level gains plus chunky milestones | NGU NGU/hack/wish role, not names/formulas | Theory Rail level, Atlas proof, Refinery intrusion, Workbench memory | Every level matters a little; milestone levels change the next decision. | Candidate |
| Operator three-lane growth | Volatile familiarity plus persistent mastery plus capped identity | Farmer Against Potatoes Idle pet level/rank/promotion role | run familiarity, role mastery, identity tier, route family, cap | Identity persists without duplicate grind or runaway account power. | Defer/prototype |
| Route-return records | Best-run comparison by target | Antimatter Dimensions record/optimization principle | Light, Charge, Height, Insight, equipment, route time | Summary explains why current run beat or missed prior best. | Candidate |
| Return contribution breakdown | Baseline plus system contributions | Tap Ninja punctuation/stat lesson | route reward, calibration, gear, rigs, anomaly, route memory, offline | Player can name the main contributor without external math. | Candidate |
| Automation policy ladder | Toggle -> rule -> preset -> optional script | Antimatter Dimensions automation principle | auto patrol, route loop, Workbench rules, doctrine presets | No-code path remains progression-complete. | Candidate |
| Route bottleneck diagnosis | Summary fields for capped/converted/overflow/accelerated results | Leaf Blower Revolution bottleneck-browser lesson | Light cap stage, refinery allocation, route memory, calibration, reserve state | Summary recommendations match actual sim state. | Candidate |
| Offline diagnosis | Bounded offline deltas plus cap/efficiency/bottleneck explanation | Leaf Blower Revolution offline optimization warning | elapsed time, cap hit, efficiency, route completions, resource deltas | Offline report reconciles with sim and never shame-frames absence. | Candidate |
| Banked offline overclock | Capped absence bank spent by the player | Evolution Idler accelerated-time bank principle only | elapsed absence, Stored Charge, overclock window, cap disclosures | Useful return agency without making offline setup the best strategy. | Defer/prototype |
| Refinery conversion lattice | Visible ratio and cap families | Leaf Blower Revolution converter principle | scrap, power, light, charge, refinery tier, catalyst/project state | Input/output previews match tick results. | Candidate |
| Batch conversion relief | Inefficient instant transform with explicit opportunity cost | Idle Cave Miner transmutation lesson, not recipe/timer copying | scrap, power, light, charge, catalyst, Workbench calibration, route export | Batch conversion relieves repetition without making base routes obsolete. | Candidate |
| Production forecast ledger | Expected output split by uptime, starvation, and recovery | Idle Cave Miner production-visibility failure | route export, refinery queue, offline elapsed, active route, loadout, calibration | Forecast/settlement reconciles with sim and names the limiting system. | Candidate |
| Horizon-based route assignment | Route/workshop plan depends on intended time horizon | Farmer Against Potatoes Idle planner/farming lesson | target horizon, route duration, offline window, Workbench queue, refinery capacity | Short, overnight, and long-session plans produce different recommendations. | Candidate |
| Cap/softcap diagnosis | Visible ceiling plus next ceiling mover | Evolution Idler cap-churn warning, WTA Light softcaps | Light cap stage, refinery cap, route cap, threshold upgrades | Player knows what capped gains and what raises the ceiling. | Candidate |
| Staged project utility | Chunked large build with partial benefits | Evolution Idler megaproject segmentation warning | Workshop stages, route unlocks, refinery capacity, Atlas unlocks | Each stage changes utility; no flat segment treadmill. | Candidate |
| Persistent-spend warning | Payback and threshold-delay check | AdVenture Capitalist safe-spend prompt principle | Cogs, Charge, Light, doctrine slots, threshold forecasts | Warn only when a spend meaningfully delays a visible breakpoint. | Candidate |
| Standby gear influence | Reduced passive influence from unequipped identity pieces | Tap Ninja inactive-pet role, not pet collection | operator frames, rig tags, route kits, loadout slots | Standby effects add identity without collection bloat or optimal-template lock-in. | Defer |
| Persistent route gear identity | Deterministic carried/equipped route tool growth | Trimps heirloom-persistence role, not rarity loot | gear frame, rig kit, route tag, upgrade material, carried slot | Gear identity persists without random junk or template lock-in. | Defer |
| Landmark-linked ascent reward | Route/depth landmark plus stored industrial state | Leaf Blower Revolution MLC principle, not formula | route depth, height, insight, route memory, Cogs, Turns, Atlas | Reward depends on visible landmarks and stockpiled state. | Defer |
| Limited-slot doctrine draft | Scarce run-level selection from persistent pool | Realm Grinder research/mercenary principle | doctrine slots, Workbench unlocks, Cogs, Turns, route goals | Three draft combinations produce different priorities without dead runs. | Candidate |
| History-stat doctrine bonuses | Sublinear conversion from visible history metrics | Realm Grinder stat-memory principle | Charge peak, route depth, route count, calibration grade, refinery throughput | Monotonic, bounded, visible source metric. | Candidate |
| Cross-department contracts | Borrow one or two off-doctrine effects after mastery | Realm Grinder mercenary-mixing principle | route family, Workbench memory, rig tags, doctrine branch | Borrowed effects create build variety without becoming mandatory templates. | Defer |
| Deterministic Atlas clues | Inspectable deterministic discovery | Realm Grinder deterministic RNG warning | Atlas fragments, route signals, Workbench ledger | Player can infer eligibility in-game; core progress never blocks on hidden clue. | Candidate |

## UI Blueprint

| Surface | Pattern | Source influence | WTA adaptation | Risk | Status |
|---|---|---|---|---|---|
| Main stage | One anchored visual focus | Cookie Clicker central anchor principle | Keep Gearwell as visual anchor around optimizer menus. | Stage can become decorative if not state-reactive. | Accept |
| Main stage | Progression museum | Cell to Singularity presentation-as-progression lesson | Gearwell lighting, density, machinery, skyline, and station activity reflect real sim milestones. | Presentation cannot compensate for weak route decisions forever. | Candidate |
| System access | World-anchored entrances | Cell to Singularity portal/hub lesson | Workshop, Refinery, Workbench, Atlas, routes, and Expedition entry points are visible parts of The Works. | Too many entrances can become world-map clutter. | Candidate |
| Goal surfacing | Always-visible next useful threshold | Cookie Clicker store clarity | Show next project/frame/route/calibration/ascent target with payoff preview. | Too much guidance can flatten discovery. | Candidate |
| Route / Works map | Spatial topology over flat list | Cell to Singularity tech-tree lesson | Route families, district states, bottlenecks, and station unlocks can appear as a compact topology map when real branching exists. | Fake spatial branching is worse than a clear list. | Defer/prototype |
| Codex / roadmap | Guide plus unlockables plus bottleneck notes | Idle Research guide/unlockables lesson | Show current bottleneck, next unlock, and why a panel is newly relevant. | Can become a checklist or spoil discovery. | Candidate |
| Works state | Current machine-state overview | Idle Slayer armory/stat overview role | Show total throughput, waste, bottleneck, route loop, automation contribution, and current specialization in one scan. | Can become a second dashboard if it duplicates Stats. | Candidate |
| Route rows | Status/action/threshold colocation | AdVenture Capitalist one-screen row lesson | Route card shows cost, reward, next breakpoint, and dispatch/repeat action. | Can become too mechanical if stripped of WTA texture. | Candidate |
| Route rows | Breakpoint progress bar | AdVenture Capitalist threshold-bar lesson | Show progress to next route efficiency, payload, memory, or automation milestone. | Fake near-misses would be manipulative. | Candidate |
| Route rows | District export identity | Idle Cave Miner world-specialization lesson | Route card shows primary export, secondary find, current bottleneck, and next unlock. | Can become currency clutter if routes lack distinct verbs. | Candidate |
| Routes | Distribution preview before dispatch | Idle Cave Miner travel-preview lesson and Idle Slayer portal-preview role | Forecast expected yield, route availability, bottleneck relief, and loadout effect before committing. | Bad forecasts damage trust quickly. | Candidate |
| Routes | Horizon selector | Farmer Against Potatoes Idle planner lesson | Let route/workshop recommendations key off short session, overnight, or long run intent. | Can become a planner wall if shown too early. | Candidate |
| Route directives | Authorable prep-run controls | Trimps map-prep lesson | Let a route choose purpose, stop condition, and return behavior when complexity warrants it. | Can become homework if every route needs configuration. | Candidate |
| Route readiness | Prep stack display | Trimps pre-push ritual lesson | Show bounded readiness stacks and exactly where the next push benefits. | Mandatory prep rituals can become chores. | Candidate |
| Route returns | Payoff summary as emotional reward | Cookie Clicker burst feedback | Split baseline, prep bonus, surge bonus, and long-tail gains truthfully. | Misleading summaries would damage trust. | Candidate |
| Side systems | Optional annexes with shared machine language | Cookie Clicker minigame layering | Workbench/Refinery/Atlas panels should feel like parts of one machine. | New panels can become chores. | Accept with restraint |
| Side systems | Capped cross-loop payoff labels | Cell to Singularity cross-sim bonus lesson | Show how a side completion affects the main route/ascent spine and where the cap is. | Without caps, optional systems become mandatory maintenance. | Candidate |
| Attention cues | Adjustable anomaly prompts | Cookie Clicker golden-cookie salience | Audio/visual cues should be configurable and low-pressure. | Cues can become harassment. | Modify |
| Gearwell stage | Ambient anomaly surface | Tap Ninja active-lane role | Stage shows optional line faults, Light surges, or return anomalies tied to sim state. | Active cues can become screen babysitting. | Candidate |
| Ambient fiction | State-reactive world changes | Cookie Clicker Grandmapocalypse lesson | Change lighting, signage, soot, interference, and motion from sim state. | Must not obscure dense controls. | Candidate |
| Spatial unlocks | Station wakeups as systems become relevant | Idle Slayer Village-as-spatial-anchor lesson | Refinery, Workbench, Major Expedition, Atlas, and Tuning stations visibly activate when they gain real mechanics. | Overbuilding stations can become a second game. | Candidate |
| Major Expedition | Threshold-forward reset CTA | Antimatter Dimensions reset visibility | Show exact reward delta, kept/reset state, and recommended next verb. | Too much detail can scare first-cycle players. | Candidate |
| Major Expedition | Save-aware return forecast | Evolution Idler calculator ecosystem lesson | Add before/after preview for Charge, Light, Cogs, Turns, route memory, and Atlas where relevant. | Bad forecasts damage trust. | Candidate |
| Major Expedition | Current delta and one-more-route comparison | AdVenture Capitalist prestige-preview lesson | Show exact climb-now value and optionally what one more route might change. | Almost-wasted copy can become compulsion bait. | Candidate |
| Major Expedition | Exact keep/reset/preserve ladder | Farmer Against Potatoes Idle preservation lesson | Show what is lost, kept, converted, newly preserved, and newly reduced before expedition. | Too many kept items can hide the real reset. | Candidate |
| Navigation | Next-verb routing | Antimatter Dimensions tab-routing lesson | After unlocks, focus/pulse the relevant panel through existing next-action system. | Over-routing can feel bossy. | Accept |
| Navigation | Meaningful readiness rules | Tap Ninja ready-value routing lesson | Tabs and NextActionBar pulse only when a real action or claim has material payoff. | False positives turn the UI into chores. | Candidate |
| Route returns | Best-run/target comparison | Antimatter Dimensions optimization-record lesson | Compare returns by macro-goal and explain acceleration source. | Can become shame framing if phrased as wasted potential. | Candidate |
| Route returns | Claim moment as summary | Idle Cave Miner short-session loop, with ad pests removed | Return summary gives one satisfying claim plus one useful improvement lead. | Can become a dopamine inbox if overbuilt. | Candidate |
| Numeric display | Readability fallback | Antimatter Dimensions notation lesson | Keep compact, engineering-readable numbers available even if style display changes. | Dry formatting can reduce atmosphere. | Candidate |
| Automation | Layered control surface | Antimatter Dimensions Automator lesson | Use toggles, rules, and doctrine presets before optional scripting. | Mandatory scripting would alienate normal idle players. | Modify |
| Automation | Rule-composer postmortem | Trimps Map-at-Zone lesson | Workbench route rules should summarize trigger, preset, route, and stop reason. | Configuration overhead can replace manual overhead. | Candidate |
| Presets | Readable finite allocation controls | Idle Research preset-vector lesson | Route-frame presets use explicit slots and defaults instead of raw strings. | Presets can become homework if too early. | Candidate |
| Loadouts | Intent presets | Farmer Against Potatoes Idle push/cash-out/loadout lesson | Save route, return, calibration, Atlas, and expedition-prep intents with clear deltas. | Mandatory swap rituals are a failure state. | Candidate |
| Loadouts | Quick-swap role buttons | NGU specialized-loadout lesson | One-click frame swaps for route, Workshop, Refinery, fragment, and offline focus once roles are learned. | Quick swaps must not create mandatory pre-cashout rituals. | Candidate |
| Convenience | Earned quick actions | AdVenture Capitalist convenience-tool lesson | Repeat known route, apply known loadout, or queue recommended project after mastery. | Premature convenience can hide the real decision. | Candidate |
| Tool belt | Pinned workshop and route actions | Idle Slayer quick-action/tool-access role | Let players pin a few learned calibration, route, or loadout actions once repetition justifies it. | Pinned actions can hide cause/effect if unlocked too early. | Defer |
| Route returns | Bottleneck diagnosis | Leaf Blower Revolution bottleneck-browser lesson | Show cap/conversion/calibration/route-memory causes and next threshold. | Bad wording can become shame framing. | Candidate |
| Route returns | Punctuation and contribution breakdown | Tap Ninja burst/feedback lesson | Show baseline, calibration, gear, route memory, anomaly, and newly affordable thresholds. | Can become a loot-inbox if overbuilt. | Candidate |
| Route returns | Field-note framing | Cell to Singularity log/milestone lesson | Return summaries include one terse world-state note plus the diagnostic math. | Flavor text must not hide the decision. | Candidate |
| Number breakdowns | Click-to-explain major metrics | Trimps dense-UI literacy lesson | Route reward, Charge, Light, Cogs, Turns, and offline gains explain source contributions. | Too many nested popovers can bury the decision. | Candidate |
| Allocation controls | Cap and percent buttons | NGU cap/custom-percent lesson | Add allocate-to-threshold, allocate 25%, and allocate until next route/Workbench breakpoint controls where math warrants. | Control density can intimidate if added before the need is real. | Candidate |
| Offline modal | Honest settlement report | Leaf Blower Revolution offline warning | Expand current modal with cap hit, route completions, conversion movement, and next threshold. | Too much detail can overwhelm return moment. | Candidate |
| Offline modal | Productive/starved/recovery split | Idle Cave Miner production-visibility failure | Show productive uptime, queue starvation, route completions, and return-trip recovery where relevant. | Overexplaining absence can feel punitive. | Candidate |
| Offline modal | Stop-condition and route-loop disclosure | Trimps Time Warp risk lesson | If offline routes use stop conditions, show what fired and where progress stopped. | Bad wording can make absence feel punished. | Defer/prototype |
| Offline modal | Optional banked overclock explanation | Evolution Idler accelerated-time bank lesson | If Stored Charge is prototyped, show how it was earned and where it can be spent. | Can imply absence is required if framed poorly. | Defer/prototype |
| Caps/softcaps | Ceiling diagnosis | Evolution Idler cap-churn warning | Show what capped the route/offline return and which project/upgrade moves that ceiling. | Too much diagnostic copy can feel accusatory. | Candidate |
| Navigation | Solved-surface pruning | Leaf Blower Revolution UI-debt lesson | Hide/collapse solved projects and exhausted alerts while keeping history reachable. | Hiding too much can make the sim feel opaque. | Candidate |
| Navigation | Sparse unlock/bottleneck badges | Idle Research attention-routing lesson | Pulse only newly relevant panels or bottleneck movers; no badge carpet. | Badge spam becomes chore routing. | Candidate |
| Routes | Favorites / return points | Leaf Blower Revolution area-favorites lesson | Add only if route/district count becomes hard to scan. | Premature favorites add UI without need. | Defer |
| Rewards | Settlement ledger | Leaf Blower Revolution claim-all lesson | Use only when delayed rewards outgrow current route/offline cards. | Inbox mechanics can become compulsion bait. | Defer |
| Doctrine draft | Limited-slot selection with delta preview | Realm Grinder constrained-choice lesson | Small draft board with plain-language effects and next-route guidance. | Can become homework if introduced too early. | Candidate |
| Route charters | Law-changing run identity | Evolution Idler species/genus lesson | Small charter picker with one rule rewrite and exact impact preview. | Introduced too early, it can muddy the first session. | Candidate |
| Build comparison | Before/after deltas | Realm Grinder UI failure lesson | Show what doctrine/workbench/loadout choices change before commit. | Bad forecasts damage trust. | Candidate |
| Templates | Saved local presets | Realm Grinder template-culture lesson | Save doctrine/loadout/calibration presets only after build complexity warrants them. | Templates can make copying the meta the real game. | Defer |
| Loadout | Per-route preferred setup | Idle Cave Miner global-loadout failure | Save frame/rig/kit preference by route or directive, with explicit apply/save controls. | Templates can hide strategy if introduced too early. | Candidate |
| Gear / frames | Rating plus role fit comparison | Farmer Against Potatoes Idle item-rating lesson | Show delta-to-current, route-role fit, and preservation relevance instead of one universal score. | One score can become misleading if role context matters. | Candidate |
| Atlas clues | In-game clue ledger | Realm Grinder deterministic-RNG warning | Surface clue state in Workbench/Atlas ledger. | Hidden clues become wiki tax. | Candidate |
| Density controls | Grouped/flat and hide-ineligible views | Realm Grinder and LBR UI-debt lesson | Provide novice/expert density if doctrine/workbench surfaces grow. | Too many toggles are their own clutter. | Candidate |
| Density controls | Collapsible optimizer sections | Idle Research rewrite/section lesson | Collapse solved or advanced sections while keeping formulas and history reachable. | Hiding information can create false simplicity. | Candidate |
| Readability | Notation and compact-mode toggles | Idle Research accessibility/readability lesson | Add low-cost numeric/display controls when scale or density demands it. | Too many preferences can fragment QA. | Candidate |
| Save controls | Local export/import/backup clarity | Evolution Idler local-save lesson | Preserve clear local save recovery, export strings, and restore affordances. | Save UI can become noisy if overexposed. | Accept |
| Persistent spend | Safe-spend warning | AdVenture Capitalist Angel-spend lesson | Warn when Cogs, Charge, Light, or doctrine spend delays a visible route/ascent breakpoint. | Warnings can become patronizing or meta-dictating. | Candidate |
| Stats | Current-vs-lifetime contribution ledger | Tap Ninja stats/documentation lesson | Expose route yield, offline gains, equipment, anomaly EV, and lifetime contribution. | Too much stats chrome can bury atmosphere. | Candidate |
| Stats | Factor-source breakdown drawers | NGU stat-breakdown/tooling lesson | Every major bonus exposes source factors, caps, and next mover in one drawer. | Dense breakdowns can become a guide inside the UI if not prioritized. | Candidate |
| Collections | Atlas / operator / relic ledger | Cell to Singularity collection-wall lesson | Keep a small deterministic ledger of mastered routes, calibrated tools, and Atlas finds with bounded utility. | Collection walls can become checklist clutter. | Candidate |
| Planning | In-client planner panes | Farmer Against Potatoes Idle external-planner warning | Provide lightweight route/frame/Workshop priority recommendations with source math. | If it becomes required homework, the client failed. | Candidate |
| Noise controls | Mute/collapse solved pressure | Farmer Against Potatoes Idle notification/animation relief lesson | Let advanced players collapse solved surfaces and mute low-value alerts while preserving history. | Initial noise must not be manufactured just to unlock relief. | Candidate |

## Dark Pattern Ledger

Legal-but-dirty tactics go here before any implementation decision.

| Tactic | Source games | Why it works | Player harm | Stance | WTA adaptation |
|---|---|---|---|---|---|
| Random limited-time jackpot spawn | Cookie Clicker | Creates vigilance and excitement. | Trains screen babysitting and punishes idle play. | Soften/reject | Use forecastable route-bound surges with no click target. |
| One-more-box timer | Idle Slayer | A short surprise cadence delays quitting and creates anticipation. | Teaches players to wait past natural stopping points. | Soften/reject | Use route-bound deterministic anomalies with honest stop points and no screen-babysitting requirement. |
| Blind bust jackpot | Idle Slayer | High variance creates memorable jackpots and near-misses. | A blind pick can erase carefully prepared value. | Reject | No Chest Hunt analog; anomaly and salvage systems need guaranteed floors. |
| Exact daily harvest timer | Cookie Clicker | Builds real-world habit. | Creates alarm-clock pressure and missed-window anxiety. | Reject | Use broad session/route/ascent cadence instead. |
| Banking threshold pressure | Cookie Clicker | Makes holding resources feel strategic. | Can turn spending into anxiety and hidden optimization. | Soften | Only previewed reserve bands with caps and no surprise penalties. |
| Productivity achievements | Cookie Clicker | Turns completion into power. | Encourages arbitrary grind and checklist compulsion. | Soften | Mastery utility from normal route/workbench play, not arbitrary counts. |
| Pain-relief unlocks | Cookie Clicker, Evolution Idler | Makes automation feel valuable. | Can justify intentionally bad UX. | Soften | Relieve real complexity; do not manufacture irritation. |
| Absurd completion targets | Cookie Clicker | Gives ultra-long-tail identity. | Can convert play into obligation. | Soften/reject | Optional cosmetic/status goals only. |
| Exploit-shaped mastery | Cookie Clicker | Creates elite optimization lore. | Makes best play unreadable and hostile. | Reject | Keep optimizer depth explicit, inspectable, and sim-owned. |
| One-more-reset pressure | Antimatter Dimensions | Turns every wall into a tempting reset. | Extends sessions past intent. | Soften | Make reset gain clear, but avoid shame/urgency language. |
| Short optimum rebirth rhythm | NGU Idle | Local reset windows make the next cycle feel mathematically irresistible. | Players learn to overshoot their intended stop point for one more optimized cashout. | Soften/reject | Major Expedition can show neutral cashout curves, but no hidden alarm-clock sweet spots. |
| Hourly pit loop | NGU Idle | Short recurring cashout rituals create dependable check-ins. | The player's schedule becomes part of the economy. | Reject | No hourly vent, pit, or claim loop tied to core power. |
| One-more-zone / one-more-portal pressure | Trimps | Keeps a meaningful breakpoint just beyond the current run. | Encourages session overrun and reset anxiety. | Soften | Forecast the next route/ascent benefit plainly without urgency copy. |
| One-more-floor pressure | Idle Cave Miner | Clean route/depth gates make the next unlock feel near. | Can turn route pushing into overlong sessions. | Soften | Use visible gates, but neutral copy and honest stop points. |
| Near-threshold pressure | Antimatter Dimensions, AdVenture Capitalist | Tiny remaining gaps feel worth waiting out. | Encourages compulsive checking. | Soften | Show thresholds honestly; avoid manipulative "almost wasted" prompts. |
| Map ritual compulsion | Trimps | Short prep loops make the next push feel smarter. | Can turn every push into rote setup. | Soften | Route readiness must be capped, explained, and skippable. |
| Delayed automation relief | Antimatter Dimensions, Evolution Idler | Makes automation feel earned. | Can justify too much manual tedium and scripting pressure. | Soften | Gate automation behind comprehension, not irritation. |
| Pain-first automation | Trimps, Antimatter Dimensions, Evolution Idler | Relief feels powerful after repetition. | Normalizes bad early UX and later configuration fatigue. | Soften/reject | Compress real learned complexity; do not create friction to sell relief. |
| Monetized QoL relief | NGU Idle | Paid or premium-adjacent convenience turns friction into value. | Incentivizes building tedious systems so relief can be sold or status-gated. | Reject for monetization | Convenience may be earned through mastery, never payment pressure. |
| Overnight/offline optimization pressure | Antimatter Dimensions | Sleep becomes progress fantasy. | Creates obligation to set the perfect farm. | Soften/reject | Offline progress should be useful and honest without exact-window setup. |
| Build optimization trap | Antimatter Dimensions | Choices create ownership and mastery. | Wrong builds feel like wasted time. | Soften | Make doctrines reversible and previewed. |
| Challenge completionism | Antimatter Dimensions | Permanent rewards make constraints mandatory-feeling. | Turns optional puzzles into chores. | Soften | Rule-mutating routes must be limited, clear, and rewarding. |
| Buffered daily challenge pressure | Trimps, Tap Ninja | Backlogs reduce harsh FOMO while still creating attendance cadence. | Calendar planning starts to feel mandatory. | Reject for core | Optional local directives only; no date-indexed power. |
| Daily code / claim ritual | Farmer Against Potatoes Idle | A small daily reward keeps players checking in. | Attendance becomes a tax and later needs auto-claim relief. | Reject | No daily code, streak, or claim ritual. |
| Daily spin / save stipend | NGU Idle | Daily randomness and save-linked stipends make opening the game feel productive. | Habit capture replaces deliberate play and creates missed-day pressure. | Reject | Keep power-bearing rewards route, project, or expedition bound. |
| Daily/weekly ad quest pressure | Idle Slayer | Replacing tasks, rerolls, and extra tasks create reliable attendance and ad compliance. | Strategy becomes calendar and ad maintenance. | Reject | Directed goals stay route/project/ascent-bound and non-calendar. |
| Daily premium sampling | Cell to Singularity | Lets players feel premium convenience before the upsell. | Premium relief becomes normalized as part of daily routine. | Reject | No daily pass samples, streak rewards, or premium-equivalent habit loop. |
| Daily best-score premium drip | Idle Research | Gives stalled players a useful daily action. | Missing a day feels like losing premium progress. | Reject for core | No daily premium-equivalent loop. |
| Anti-drift daily cooldown tuning | Idle Research | Keeps daily habits from slipping later. | Optimizes schedule capture rather than player agency. | Reject | No 23-hour habit engineering. |
| Automation-as-status | Antimatter Dimensions | Scripting mastery feels prestigious. | Non-scripters feel second-class. | Reject for core | Presets/rules first; scripting optional only. |
| Hidden breakpoints/community-tool dependence | Antimatter Dimensions, Evolution Idler, Trimps | External math culture sustains mastery. | Baseline play becomes wiki-dependent. | Reject | Keep necessary formulas and tradeoffs in-game. |
| External optimizer dependence | NGU Idle | Tool ecosystems let extreme depth survive weak in-client explanations. | Normal competence leaves the game client and guide obedience becomes expected. | Reject for baseline | Use source-factor drawers, forecasts, and native planners for core decisions. |
| Production opacity | Idle Cave Miner | Hidden production/proc value keeps players checking and guessing. | Optimization becomes superstition or guide dependence. | Reject | Forecast output and name bottlenecks in-client. |
| Cap babysitting | Evolution Idler | Keeps players returning to spend just before/after a cap. | Turns idle progress into tab-checking labor. | Reject/soften | Use visible caps as planning constraints, then provide infrastructure relief. |
| Hard-cap cashout repetition | Idle Research | Repeated capped exits create near-afford loops. | Turns endgame into resentful maintenance. | Reject | No black-ice-style capped redemption loop. |
| Active-only mode reward | Idle Research | Presence feels efficient and absence feels wasteful. | Punishes healthy disengagement and leave-closed play. | Reject/soften | Alternate modes must respect offline/idle parity. |
| Online-only normal loot | NGU Idle | Online drops make the active tab feel like the legitimate way to progress. | Leave-closed players feel punished for using an idle game idly. | Reject/soften | Offline settlement can be bounded, but normal route materials should not require an open tab. |
| Timer walls as content | Idle Cave Miner | Waiting creates pressure to check, spend, or buy relief. | Makes progress feel like queue management rather than play. | Reject/soften | Use batch relief and infrastructure, not bare waiting. |
| Five-minute active-tax loop | Farmer Against Potatoes Idle | Short bump timers keep players near the game. | Turns idle play into hovering and later demands automation relief. | Reject | No Whack analog or timer-bump minigame. |
| Timer service crews | Idle Slayer | Multi-hour missions produce easy check-in habits. | The player's schedule becomes part of the optimization formula. | Reject/soften | Workshop crews must settle honestly and avoid wasted-time pressure. |
| Cooldown bypass monetization | Cell to Singularity | Rationed automation makes paid recharge feel valuable. | The game sells relief from its own cooldown. | Reject | Automation cooldowns must be design bounds or earned mastery, never ad/premium inputs. |
| Content flood as retention | Leaf Blower Revolution, AdVenture Capitalist | Future systems keep dangling novelty. | Turns the game into backlog anxiety. | Reject | Add layers only when they change the current problem. |
| Calendarized engagement | Leaf Blower Revolution, Evolution Idler | Daily rewards, weekly tasks, and events build habits. | Creates obligation and FOMO. | Reject | No dailies/streaks/events for core progression. |
| Ladder FOMO | Leaf Blower Revolution | Ranked rewards make optional play feel mandatory. | Social pressure and schedule pressure. | Reject | No ladders/accounts unless explicitly reopened. |
| Monetized time compression | Leaf Blower Revolution | Sells relief from waiting. | Converts impatience into payment pressure. | Reject | No paid boosts/time skips. |
| Paid forge / queue relief | Idle Cave Miner | Converts bottleneck pain into premium throughput value. | Incentivizes designing bad bottlenecks. | Reject | No paid Workshop/Refinery acceleration. |
| Ad-gated bird drops | Idle Cave Miner | Transient visible rewards condition screen babysitting and ad habits. | Interrupts idle play and monetizes attention. | Reject | Route-return summaries and station alerts replace pests. |
| Ad reward compliance | Idle Research, AdVenture Capitalist | Small boosts normalize ad watching as optimization. | Turns strategy into ad maintenance. | Reject | No rewarded ads or ad-multiplied returns. |
| Monetized notification frequency | Idle Research | Reminder cadence becomes a purchasable engagement lever. | Treats attention as inventory. | Reject | No notification-driven progression. |
| Auto-tap monetization | Idle Cave Miner | Sells relief from repetitive active input. | Admits the active loop is too repetitive. | Reject | Remove or cap repetitive input; do not sell relief. |
| Offline cap monetization | Idle Cave Miner | Sells absence relief as progression. | Makes not playing feel economically penalized. | Reject | Offline limits must be design bounds, not payment hooks. |
| Supporter reward inflation | Leaf Blower Revolution | Recurring boosts create durable acceleration. | Paid progress normalization. | Reject | No recurring power boosts. |
| Offline best-spike optimization | Leaf Blower Revolution | Rewards setup cleverness. | Can make going offline the best play. | Soften/reject | Offline can respect prepared state, but must stay capped and transparent. |
| Pain-relief sale loop | Leaf Blower Revolution | Relief feels valuable after friction. | Rewards designing bad friction. | Reject for monetization | QoL may unlock through mastery, never payment pressure. |
| Pain-first relief ladder | Farmer Against Potatoes Idle | Filters, autos, toggles, and buy-all feel great after clutter. | Can justify making the base UI noisy or tedious. | Soften/reject | Relief should compress real learned complexity, not cure manufactured pain. |
| Premium cooldown/material relief | Idle Slayer | Sells direct relief from portal, material, and pacing bottlenecks. | Converts intentionally slow systems into purchase pressure. | Reject | No premium currency or paid relief for route, refinery, or expedition constraints. |
| Subscription-style pass relief | Cell to Singularity, AdVenture Capitalist | Bundles many tiny annoyances into one attractive purchase. | Incentivizes designing minor annoyances everywhere. | Reject | Baseline WTA friction must be solved by design or earned progression. |
| External community-code pressure | Leaf Blower Revolution | Rewards Discord/community checking. | Pulls retention outside the game. | Reject | Keep all power-bearing rewards inside the game. |
| Planner-only mastery | Farmer Against Potatoes Idle | Expert tools create sticky optimization craft. | Baseline competence leaves the game client. | Reject for baseline | Native previews and recommendations must cover normal play. |
| Wrong-build dead runs | Realm Grinder | Makes choices feel consequential. | Punishes experimentation and drives guide obedience. | Reject | Suboptimal doctrines may be slower, never run-killing. |
| 24-hour respec lock | Farmer Against Potatoes Idle | Stabilizes long-horizon builds. | Makes experimentation expensive in a complex system. | Reject/soften | Use readable previews and humane retuning, not calendar locks. |
| Hidden unlock bait | Realm Grinder | Mystery fuels discovery and community talk. | Becomes wiki tax and clock gaming. | Reject | Optional secrets only; core unlocks visible. |
| Real-world time gates | Realm Grinder | Memorable weirdness and return cadence. | Calendar rent and anti-player scheduling. | Reject | No day/hour gated power. |
| Ad-gated boosts | Realm Grinder | Direct monetization and re-engagement. | Platform unfairness and flow interruption. | Reject | No ads as progression input. |
| Platform convenience asymmetry | Idle Slayer | Different platforms can use ads or automatic ad-equivalent convenience. | One platform feels intentionally worse or more choreful. | Reject | Keep browser/local progression parity as a product constraint. |
| Server-side casino/luck loop | Idle Slayer | Server authority makes luck content credible and monetizable. | Adds gambling tone, account requirements, and service scope. | Reject | No casino, roulette, or luck-integrity backend. |
| Paid leaderboard scoring | Cell to Singularity | Competitive score pressure monetizes high-intent players. | Solo optimization becomes pay-to-rank grind. | Reject | No leaderboards or paid score multipliers for core WTA. |
| Deterministic forecast-tool dependence | Realm Grinder | Veterans can optimize "randomness." | Normal players need external tools. | Reject | Deterministic clues must be inspectable in-game. |
| Filler ascensions | Realm Grinder | Adds long-term runway. | Adds time without agency. | Reject | Every ascent layer needs a new verb or decision. |
| Icon-soup research UI | Realm Grinder | Compresses huge option volume. | Hover tax and unreadability. | Reject | Small draft boards with text/delta previews. |
| Script normalization | Evolution Idler | Hardcore players patch over official friction. | Signals that the client withheld needed automation and planners. | Reject for core | Official no-code automation and forecast tools must cover baseline play. |
| Over-segmented megaprojects | Evolution Idler | Constant segment progress keeps the bar moving. | Flat segments become disguised waiting. | Soften/reject | Use milestones only when each stage unlocks partial utility. |
| Seasonal prestige freebies | Evolution Idler | Re-activates lapsed players with permanent currency. | Calendar nudges become power pressure. | Reject | Non-calendar milestone gifts only, if any. |
| Permanent event badge power | Cell to Singularity | Temporary events keep mattering after they expire. | Optional windows become mandatory account maintenance. | Reject/strict archive | Any Works Program reward must return through an archive and stay capped. |
| Paid time warps | AdVenture Capitalist | Converts frustration into instant progress. | Teaches that intended pacing is a problem to buy away. | Reject | No paid or consumable route skips. |
| Reset-bypass claims | AdVenture Capitalist | Lets players keep momentum while collecting prestige value. | Cheapens the reset decision and monetizes loss aversion. | Reject | Major Expedition must remain an honest strategic reset. |
| Rewarded-ad offline boosts | AdVenture Capitalist | Daily ad habits make offline returns feel healthier. | Turns absence relief into ad maintenance. | Reject | Offline reports stay deterministic and ad-free. |
| Ad-frequency relief through ad engagement | AdVenture Capitalist | Conditions players to watch ads or buy relief from ads. | Openly hostile loop: ads become both pain and medicine. | Reject | No ads or ad-relief mechanics. |
| Random item vaults | AdVenture Capitalist | Rarity and uncertainty drive collection spending. | Breaks deterministic optimizer trust. | Reject | Operator parts and gear stay earned or deterministic. |
| Inventory merge busywork | NGU Idle | Constant item cleanup creates many tiny "useful" actions. | The player manages clutter instead of decisions. | Reject | Route returns should consolidate, compare, or auto-resolve learned clutter. |
| Event leaderboard FOMO | AdVenture Capitalist, Leaf Blower Revolution | Social comparison plus time limits drives urgency. | Pressures spending, schedule obedience, and latecomer disadvantage. | Reject | No leaderboards or event-only power for core WTA. |
| Online-only event progression | Farmer Against Potatoes Idle, Cell to Singularity | Short online windows create urgency and social relevance. | Adds FOMO, connection risk, and backend scope. | Reject | Core WTA progression stays local and non-calendar. |
| Event power carryover | AdVenture Capitalist | Veterans enter later temporary content stronger. | New players feel behind before they start. | Reject | Optional variants must be fair without prior event inventory. |
| CRM offer funnel | AdVenture Capitalist | Extends retention pressure outside play. | Feels like mobile live-ops contamination. | Reject | No contact-list/special-offer progression hooks. |
| Pass-expiry offer nudge | Cell to Singularity | The end of a premium period becomes a sales moment. | Monetization follows the player into a vulnerable friction point. | Reject | No offer funnel around friction or expired convenience. |
| Subscription-style friction removal | AdVenture Capitalist | Monetizes removal of discomfort. | Incentivizes making default play worse. | Reject | Baseline UX must be good without payment. |
| Account/cloud save anxiety | Idle Cave Miner | Sync gives cross-device promise and lock-in. | Lost progress or account dependency damages trust. | Reject by default | Stay local-first with clear export/import; optional sync only if explicitly reopened. |
| Save/sync fragility | Idle Research, Idle Cave Miner | Cloud portability promises safety. | One bad sync can erase weeks of optimizer trust. | Reject by default | Local-first export/import and backups before any sync scope. |
| Save/cloud ambiguity | Farmer Against Potatoes Idle | Cloud convenience can coexist with local saves. | Ambiguous ownership and sync failures undermine months of trust. | Reject by default | Export/import and restore clarity before optional sync is reopened. |
| Future-layer placeholder debt | Idle Research | Teased horizons keep players waiting. | Unshipped layers become resentment and dead scaffolding. | Reject | Do not surface future systems until implementation is on deck. |
| Achievement-linked premium drip | Idle Research | Completionists chase power-adjacent rewards. | Broken achievements become economy-trust failures. | Reject | Achievements teach and celebrate; they do not feed core power. |
| Spending-player-only end tasks | Tap Ninja | Lets high-engagement spenders chase final tasks. | Publicly admits the tail is tuned around spend pressure. | Reject | No paid-only or spender-assumed objectives. |
| Perfect prestige bypass | Tap Ninja, AdVenture Capitalist | Removes reset pain while granting prestige value. | Cheapens the reset and proves the reset was made painful. | Reject | Major Expedition rewards require the honest expedition reset. |
| Daily eggs/streak chains | Tap Ninja | Tiny daily chores become durable habits. | Captures attendance rather than rewarding play quality. | Reject | Optional shift briefs only, no streak loss. |
| Day-count achievements | Tap Ninja, Realm Grinder | Gives extreme long-tail goals. | Turns calendar presence into progress debt. | Reject | No 30/90/180/360-day power or status gates. |
| Leave-open advantage | Tap Ninja | Inflates engagement and makes active-idle feel superior. | Turns the browser into an appliance players feel bad closing. | Reject/soften | Offline/ambient progress must stay competitive. |
| Opaque variable reward weights | Tap Ninja, Cookie Clicker | Mystery jackpots sustain attention. | Hidden odds make core pacing feel manipulative. | Soften/reject | Anomalies should be legible, capped, and non-core. |
| Fake-random daily jackpot smoothing | NGU Idle | A spinner can feel lucky while secretly steering expected value. | Trust erodes once players suspect the game is performing randomness. | Reject | No simulated-random daily payout surface; use explicit deterministic rewards. |
| Menu/pause/stacking exploit meta | Idle Slayer | Optimizers enjoy squeezing value from spawn and timer edge cases. | Best play becomes ugly ritual instead of fantasy-rich mastery. | Reject | Route/anomaly rules should be explicit and not reward UI abuse. |
| Educational moral laundering | Cell to Singularity | Learning wrapper makes grind feel respectable. | Informational flavor can hide shallow or coercive loops. | Reject as cover | WTA notes/tooltips must support decisions and world feel, not excuse chores. |
| Reskin treadmill | Cell to Singularity, AdVenture Capitalist | New themes refresh a reused loop cheaply. | Players eventually see the chassis and feel managed. | Reject/guardrail | Variants must change route context, constraints, or payoff, not just labels. |
| Rebalance churn | Cell to Singularity | Live tuning can keep late economies alive. | Rewrites effort value and damages trust in mastery. | Guardrail | Balance changes need migration notes and make-good logic when saves are affected. |
| Duplicate promotion grind | Farmer Against Potatoes Idle | Repeated acquisition stretches identity progression. | Converts attachment into checklist farming. | Reject/soften | Operator identity upgrades must be capped and deterministic. |
| Seasonal carryover power | Tap Ninja, AdVenture Capitalist | Makes temporary participation matter later. | Temporary modes become mandatory account maintenance. | Reject | Local non-calendar variants only if they add decisions. |
| Push-notification maintenance alarms | Tap Ninja | Pulls players back at scheduled moments. | Off-session nagging breaks WTA's atmosphere. | Reject | No notification-driven progression. |

## Implementation Roadmap

## Roadmap Completion Tracker

Use this as the session-by-session checklist. Future sessions should update this
tracker first: check finished sessions, append proof, and only then edit deeper
slice notes if the plan changed.

### Session Order

- [x] Session 0 - Diagnosis, forecasts, and return autopsy.
  - Status: implemented and source-verified on current `main`, 2026-05-25.
  - Correction 2026-05-25 resolved: source changes and proof now exist on the
    current implementation branch.
  - Covers: SLS-4, LBR-1, TAP-4, ADV-1, ICM-1, ADV-2, EVO-2, TRM-4,
    ICM-4, LBR-2, CCK-3, IDR-4, FAPI-4.
  - Target player result: Routes, Stats, Offline, and Major Expedition explain
    current bottlenecks, forecast route value, show return contributions, and
    preview ascent kept/reset consequences.
  - Required proof: focused sim/component tests, full `npm.cmd run test`,
    `npm.cmd run build`, browser proof for route return, Stats roadmap,
    ascension preview, and mobile route return.
  - Files changed: `src/reimagined/sim/diagnostics.ts`,
    `src/reimagined/sim/engine.ts`, `src/reimagined/sim/offline.ts`,
    `src/reimagined/components/RoutePanel.tsx`,
    `src/reimagined/components/StatsPanel.tsx`,
    `src/reimagined/components/OfflineModal.tsx`,
    `src/reimagined/components/AscendPanel.tsx`,
    `src/reimagined/style.css`, `src/reimagined/sim/engine.test.ts`,
    `src/reimagined/components/firstCycleCleanup.test.tsx`, and this roadmap.
  - Proof 2026-05-25: targeted sim test passed, 46 tests; targeted component
    test passed, 25 tests; `npm.cmd run test` passed, 104 files / 797 tests;
    `npm.cmd run build` passed.
  - Browser proof 2026-05-25: `http://127.0.0.1:5173/?qaState=route-returned`
    showed Return autopsy, Main source, forecast, next threshold, route
    baseline, and Route Memory; `?qaState=stats` showed Current Works State,
    Bottleneck Roadmap, source math, and the Short/Away/Climb planner with no
    raw `scrap_bonus` leak; `?qaState=ascension-ready` showed Expedition
    Preview, kept/reset, one-more-route, reward, and Route Memory; mobile
    390x844 route-return proof showed the same return/autopsy/forecast labels.
    All four browser passes had one `#root`, no console warnings/errors, no Vite
    error overlay, and no horizontal overflow.
  - Visual proof 2026-05-25: `npm.cmd run visual:qa:reimagined` passed with 55
    captures, 0 errors, 0 warnings, 0 console errors, and 0 page errors.

- [x] Session 1 - Route breakpoint unlocks.
  - Status: implemented and source-verified on current `main`, 2026-05-25.
  - Covers: SLS-2, ADV-1 follow-up, AD-3, EVO-4.
  - Player result: route rows name the next real behavior-changing breakpoint,
    not just generic affordability.
  - Scope: route-return thresholds, route memory thresholds, before/after text,
    and tests proving the threshold changes simulator behavior.
  - Stop if breakpoints are only disguised multipliers.
  - Files changed: `src/reimagined/sim/routeBreakpoints.ts`,
    `src/reimagined/sim/content.ts`, `src/reimagined/sim/types.ts`,
    `src/reimagined/sim/engine.ts`, `src/reimagined/sim/diagnostics.ts`,
    `src/reimagined/components/RoutePanel.tsx`, `src/reimagined/style.css`,
    `src/reimagined/sim/engine.test.ts`,
    `src/reimagined/components/firstCycleCleanup.test.tsx`, and this roadmap.
  - Behavior 2026-05-25: route-return breakpoints now unlock future behavior:
    Sump returns add Light after the Sump Light Filter, Gear Stair runs shorten
    after mapped switchbacks, Riser Echo can later add Light, and a Coil
    Ledger-backed Route Memory threshold doubles the auto-refinery launch
    reserve. Route rows show current-vs-breakpoint text for the next real
    breakpoint.
  - Proof 2026-05-25: targeted breakpoint sim test passed, 3 tests; targeted
    breakpoint component test passed, 1 test; touched sim file passed, 49
    tests; touched component file passed, 26 tests; `npm.cmd run test` passed,
    104 files / 801 tests; `npm.cmd run build` passed.
  - Browser proof 2026-05-25: in-app browser at
    `http://127.0.0.1:5173/?qaState=route-returned` showed the Sump Light
    Filter row before the breakpoint, including current and breakpoint text,
    no console warnings/errors, one `#root`, and no horizontal overflow.
    In-app browser at `?qaState=ascension-ready`, after opening Routes, showed
    the post-Sump-breakpoint forecast including Light, no Sump Light Filter as
    the next threshold, and Gear Stair's next mapped-switchback breakpoint.
    Mobile Playwright proof at 390x844 showed the same before/after route-row
    assertions with no console/page errors and no horizontal overflow. A
    saved-state browser proof showed Route Memory: Two-Launch Reserve and its
    one-launch/two-launch text on route rows.
  - Visual proof 2026-05-25: `npm.cmd run visual:qa:reimagined` passed with 55
    captures, 0 errors, 0 warnings, 0 console errors, and 0 page errors.

- [x] Session 2 - Per-route loadout memory and intent save/apply.
  - Status: implemented and source-verified on current `main`, 2026-05-25.
  - Covers: ICM-2, FAPI-3, IDR-2, RG-3 template subset.
  - Player result: a player can save a useful frame/rig/loadout for a route and
    see its forecast before dispatch.
  - Scope: explicit save/apply controls, migration-safe save shape, route-return
    contribution text, and no hidden optimal template.
  - Stop if setup starts feeling like homework before route depth warrants it.
  - Files changed: `src/reimagined/sim/types.ts`,
    `src/reimagined/sim/save.ts`, `src/reimagined/sim/engine.ts`,
    `src/reimagined/sim/diagnostics.ts`,
    `src/reimagined/components/RoutePanel.tsx`,
    `src/reimagined/style.css`, `src/reimagined/sim/engine.test.ts`,
    `src/reimagined/components/firstCycleCleanup.test.tsx`, and this roadmap.
  - Behavior 2026-05-25: route rows now expose explicit Save current kit and
    Apply saved kit controls. The saved route kit stores the selected fixer
    loadout plus current rig setup per route, previews saved-vs-current route
    reward/duration before dispatch, snapshots applied route-kit effects at
    dispatch, and names the applied route kit in the return autopsy.
  - Proof 2026-05-25: targeted route-kit sim/migration tests passed inside
    `src/reimagined/sim/engine.test.ts`, 52 tests; targeted component test
    passed inside `src/reimagined/components/firstCycleCleanup.test.tsx`, 27
    tests; `npm.cmd run test` passed, 104 files / 805 tests; `npm.cmd run
    build` passed.
  - Browser proof 2026-05-25: in-app browser at
    `http://127.0.0.1:5173/?qaState=route-loadout` showed Gear Stair Saved kit
    forecast, Saved kit delta, Apply saved kit, Applied kit forecast, Gear Stair
    route return, ROUTE KIT MEMORY contribution text, and Rig Frame attribution
    on desktop 1280x720 and mobile 390x844. Both passes had one `#root`, no
    console warnings/errors, no Vite error overlay, and no horizontal overflow.
  - Visual proof 2026-05-25: `npm.cmd run visual:qa:reimagined` passed with 55
    captures, 0 errors, 0 warnings, 0 console errors, and 0 page errors.

- [x] Session 3 - Earned convenience and readiness hygiene.
  - Status: implemented and source-verified on current `main`, 2026-05-25.
  - Covers: TAP-3, ADV-3, AD-4, TRM-3, LBR-4.
  - Player result: the client routes attention to meaningful value and compresses
    solved loops without turning every panel into a chore light.
  - Scope: NextAction priorities, tab cues, route loop/workbench rules, solved
    surface pruning, and proof that cues map to real payoffs.
  - Stop if readiness becomes notification pressure.
  - Files changed: `src/reimagined/sim/engine.ts`,
    `src/reimagined/sim/types.ts`, `src/reimagined/sim/workbench.ts`,
    `src/reimagined/App.tsx`, `src/reimagined/components/Tabs.tsx`,
    `src/reimagined/components/RoutePanel.tsx`,
    `src/reimagined/components/WorkshopPanel.tsx`,
    `src/reimagined/components/WorkbenchPanel.tsx`,
    `src/reimagined/style.css`, `src/reimagined/sim/engine.test.ts`,
    `src/reimagined/components/firstCycleCleanup.test.tsx`, and this roadmap.
  - Behavior 2026-05-25: NextAction now prefers route returns, saved route-kit
    payoffs, buildable projects, and meaningful supervised workbench actions
    over routine dispatch churn. Tab cues come from sim-owned readiness rules:
    reward and ready cues may badge, soft wait cues do not, and completed work
    checks off. Route-return notices are suppressed for trivial repeats, solved
    route and Workshop clutter is filed into collapsible details, saved route-kit
    controls only appear after the player has learned or saved that route, and
    Workbench automation explains the simple mastered rule that fired.
  - Proof 2026-05-25: targeted readiness/payoff, pruning, route-kit, and
    automation sim tests passed inside `src/reimagined/sim/engine.test.ts`, 58
    tests; targeted component tests for visible cues, filed solved surfaces, and
    false-positive route/workbench/tab prompts passed inside
    `src/reimagined/components/firstCycleCleanup.test.tsx`, 33 tests;
    `npm.cmd run test` passed, 104 files / 817 tests; `npm.cmd run build`
    passed.
  - Browser proof 2026-05-25: in-app browser at `http://127.0.0.1:5173/`
    checked `route-loadout`, `route-active`, `route-returned`,
    `session3-routes-pruned`, `session3-workshop-pruned`, and
    `session3-workbench-automation` on desktop 1280x720, plus the key soft cue,
    filed route, and route-return states on mobile 390x844. Passes showed one
    `#root`, no console warnings/errors, no Vite overlay, no horizontal
    overflow, no route-return notice on routine active-route waiting, and no
    badge on the soft Workbench calibration cue.
  - Visual proof 2026-05-25: `npm.cmd run visual:qa:reimagined` passed with 55
    captures, 0 errors, 0 warnings, 0 console errors, and 0 page errors.

- [x] Session 4 - Workshop and Refinery infrastructure reducers.
  - Covers: NGU-2, FAPI-2, LBR-3, ICM-3, CTS-2.
  - Player result: side progress attacks known bottlenecks such as refinery
    starvation, launch-cost drains, and repeated setup.
  - Scope: best-return or Workshop forecast, capped reducers, batch conversion
    preview, and clear input/output ratios.
  - Stop if conversion becomes a second currency maze.
  - Landed 2026-05-25: a pure-sim infrastructure forecast records the best
    certified route return, applies a capped route launch-cost reducer, shows
    Workshop/Refinery before/after math, and adds a 30 second Refinery batch
    action with 90% efficiency and route reserve disclosure.
  - Player-visible result: Workshop and Refinery now name the current side action
    that most directly compresses the bottleneck, Next Action routes batch relief
    only when it makes the target route launchable, and Route cards disclose the
    active infrastructure reducer instead of hiding the payoff.
  - Proof 2026-05-25: targeted sim/component tests cover best-return overwrite
    rules, reset clearing, capped reducer affordability/spend, batch preview/run
    math, no zero-output batch advice, and no false-positive Refinery cue;
    `npm.cmd run test`, `npm.cmd run build`, `npm.cmd run balance:sim`, and
    `npm.cmd run visual:qa:reimagined` all passed. In-app browser proof covered
    desktop and 390x844 mobile Workshop forecast, Refinery batch preview,
    NextAction routing, tab cues, and Route reducer disclosure.
  - Deliberate limit: this is one narrow reducer/forecast spine, not a broad
    conversion resource maze.

- [x] Session 5 - Route directives and prep stack.
  - Covers: TRM-1, TRM-2, AD-2, ICM-1 follow-up, CTS-3.
  - Player result: routes can be chosen for purpose, such as resource farming,
    route proof, Atlas clue hunting, or expedition preparation.
  - Scope: small directive choices, capped readiness stack, route family binding,
    and return/expedition attribution.
  - Landed subset on current `main`: per-route directive selectors now expose
    balanced survey, material haul, route proof, and expedition prep purposes;
    route cards show district/family, expected bounded payoff, and readiness
    copy before dispatch; route returns attribute the directive; expedition-prep
    returns add a capped family readiness stack that is visible, bounded at two,
    counted in Major Expedition preview, and consumed on Major Expedition.
  - Proof landed for the subset: targeted sim tests cover bounded directive
    reward changes, threshold/payoff deltas, readiness cap, and consumption;
    targeted component tests cover route-card controls, return-summary
    attribution, and no false-positive NextAction/tab urgency; full test, build,
    visual QA, and desktop/mobile browser checks passed.
  - Second landed subset in this pass: Riser Echo now feeds a capped Gear Stair
    cadence memory. Each Riser Echo return shortens Gear Stair Survey by 5%,
    capped at 10%; route cards forecast the chain with district/family/bottleneck
    language, and route-return autopsy attributes the feed. RoutePanel now shows
    a compact The Works topology strip with route families, districts,
    bottlenecks, and the Riser Vents -> Gear Stair link inside the existing
    route surface.
  - Third landed subset in this pass: Gear Stair now feeds a smaller capped Sump
    Works relay, and the RoutePanel topology strip shows compact route state,
    bottleneck, station, next-unlock, feed-chain, and Pumphouse Clock station
    context without creating a world map or urgency cue.
  - Proof landed for the second subset: targeted sim/diagnostic tests cover the
    later-route cadence change, cap, forecast attribution, and return-autopsy
    contribution; targeted component tests cover topology/feed UI, return-summary
    attribution, and no false-positive Route tab or NextAction urgency; full
    test, build, visual QA, and desktop/mobile browser checks passed.
  - Proof landed for the third subset: targeted sim/diagnostic tests cover the
    second feed-chain cap and locked/available station topology; targeted
    component tests cover topology readability, station context, and no
    false-positive Route tab or NextAction urgency; full test, build, visual QA,
    and desktop/mobile browser checks passed.
  - Fourth landed subset in this pass: Sump Works now feeds a capped Gear Stair
    primer, so the starter route remains useful after its breakpoint without
    adding a chore loop. Every two Sump Salvage Dive returns add one Gear Stair
    cadence stack, capped at two stacks / 6% route time. Route cards now show
    source-route family leverage, filed route rows retain older-route
    usefulness text, and the RoutePanel topology includes a station rail for
    all current Workshop projects: Pumphouse Clock, Coil Ledger, Gearwell
    Window, Pressure Throttle, and Route Memory. Station statuses are derived
    from existing project unlock/cost/built state and stay local to route
    surfaces.
  - Proof landed for the fourth subset: targeted sim/diagnostic tests cover the
    Sump -> Gear cap, preservation of Riser Echo -> Gear Stair and Gear Stair ->
    Sump Works feed chains, all-project station topology, and quiet-state route
    cue behavior; targeted component tests cover RoutePanel topology/readability,
    source-route leverage, filed-route usefulness, project-station rail, and no
    false-positive route-return/tab/NextAction pressure; full `npm.cmd run test`,
    `npm.cmd run build`, `npm.cmd run visual:qa:reimagined`, and in-app browser
    desktop plus 390x844 mobile proof passed.
  - Completion note: Session 5 is checked off for the current three-route /
    five-project roster. Future route families or Workshop stations should add
    equivalent feed/topology coverage when they land, but there is no remaining
    Session 5 source gap on current `main`.
  - Stop if every expedition becomes a rote prep checklist.

- [x] Session 6 - Major Expedition preservation ladder.
  - Covers: FAPI-1, EVO-2 follow-up, ADV-2 follow-up, CTS-2 follow-up.
  - Player result: deeper expeditions preserve one more meaningful subsystem and
    make reset feel like engine compression instead of wiping.
  - Scope: one narrow preservation tier, previewed kept/reset changes, save
    migration, and counterfactual tests.
  - Behavior 2026-05-25: Route Memory now preserves the best certified route
    return through Major Expedition as machine infrastructure, so the next cycle
    starts with inspectable launch-cost compression instead of losing that proof.
    The Major Expedition preview separates kept, reset, converted, newly easier,
    and post-reset proof rows; the Ledger/Stats surface shows Machine Remembers
    evidence after reset; preserved old route returns do not replay as Route tab
    or NextAction urgency.
  - Proof landed: targeted sim tests cover Route Memory preservation versus the
    no-Route-Memory counterfactual, reset behavior, save migration/defaults, and
    before/after route-cost compression; targeted component tests cover Ascend
    preview/confirmation readability, Machine Remembers post-reset readability,
    and no false-positive NextAction/tab urgency from informational preservation.
    Full `npm.cmd run test`, `npm.cmd run build`,
    `npm.cmd run visual:qa:reimagined`, and in-app browser desktop plus 390x844
    mobile proof passed.
  - Completion note: Session 6 is checked off for one bounded, save-backed
    Route Memory preservation tier. Future preservation ladders should add new
    tiers only when fresh playtest evidence proves reset friction remains the
    highest local gap.
  - Stop if preservation removes the reset's decision value.

- [x] Session 7 - Doctrine / Works specialization draft.
  - Covers: AD-1, RG-1, RG-2, EVO-1, SLS-3, TRM-4 follow-up, ADV-4.
  - Player result: after enough proof, the player can choose a reversible
    next-cycle Works Posture that changes route/stability/refinery priorities.
  - Scope: tiny slot budget, explicit delta preview, humane retune, bounded
    history-stat formulas, and safe-spend warnings.
  - Behavior 2026-05-25: Works Posture is one free, reversible slot with
    `balanced` as the no-effect state. The active choices are Survey Posture,
    Lamplight Posture, and Foundry Posture. It unlocks only after a Major
    Expedition and a Route Memory-preserved best certified return prove that the
    machine has remembered something. Survey adds capped route-proof lift from
    filed route returns; Lamplight adds capped Light launch-pressure relief only
    while visible Light/Charge stability holds; Foundry adds a small capped
    Refinery throughput lift from built Workshop projects. Route launches
    snapshot the active posture so later switching does not rewrite an in-flight
    dispatch.
  - Save/migration 2026-05-25: reimagined save schema is v11 for the posture
    shape: `unlocked`, `active`, `unlockedIds`, `retunesThisExpedition`, and
    `lastRetunedAtExpedition`. Missing or unknown posture state falls back to
    `balanced`; legacy Route Charter / Bench Steward / Refinery Governor ids map
    safely to Survey / Lamplight / Foundry.
  - Proof landed: targeted sim tests cover Balanced no-op behavior, unlock
    proof gating, selection/switch/clear, save/load migration/defaults,
    Survey/Lamplight/Foundry counterfactual deltas, active-route posture
    snapshots, and no false-positive NextAction/tab urgency from informational
    posture state. Targeted component tests cover the preview/readability
    surface, selected-state clarity, undo/switch copy, and restrained
    Refinery/Stats attribution. Full `npm.cmd run test`, `npm.cmd run build`,
    `npm.cmd run visual:qa:reimagined`, and in-app browser desktop plus 390x844
    mobile proof passed on the corrected posture contract.
  - Continuation pass 1, 2026-05-25: Session 7.1/7.2/7.3 stabilization added
    posture fit wording and an in-client comprehension check. Stats can name a
    bottleneck-fit posture while saying other postures remain viable, and the
    Major Expedition posture surface now carries the expected playtest questions
    and answers. Proof: `npm.cmd run test -- src/reimagined/components/WorksPosture.test.tsx src/reimagined/sim/engine.test.ts`
    passed with 87 tests.
  - Continuation pass 2, 2026-05-25: Session 8.1 added The Works Ledger as the
    single proof anchor vocabulary and first UI surface. `src/reimagined/sim/worksLedger.ts`
    derives route, Route Memory, calibration, expedition, and posture proof
    rows from existing state; Stats and Workbench both render the same ledger
    concept instead of a disconnected new board. Proof: `npm.cmd run test --
    src/reimagined/sim/worksLedger.test.ts src/reimagined/components/WorksPosture.test.tsx`
    passed with 6 tests after correcting the fixture to include a real
    calibration mark.
  - Continuation pass 3, 2026-05-25: Session 8.2/8.3 added one schema-migrated
    `worksLedger` permanence state: Calibration Rail XP, capped residue, and
    source strings. Major Expedition files rail XP from expedition proof, caps
    residue at 24, carries residue into next-cycle Scrap/Power starter buffer,
    and applies a tiny disclosed route-duration trim from the rail. There are
    no timers, claim buttons, harvest windows, hidden odds, or broad multiplier
    board. Proof: `npm.cmd run test -- src/reimagined/sim/worksLedger.test.ts
    src/reimagined/sim/engine.test.ts src/reimagined/components/WorksPosture.test.tsx`
    passed with 91 tests.
  - Continuation pass 4, 2026-05-25: Session 8.4/8.5 added bounded Sump
    Pressure Mastery and Atlas clue ledger v1. Mastery advances only from
    repeated Sump returns, caps at five levels, and trims only Sump launch cost;
    Gear and Riser routes do not inherit the benefit. Atlas clue rows are
    deterministic `hidden`/`hinted`/`proven` rows derived from Ledger state and
    shown inside the existing Workbench Atlas surface. Proof: `npm.cmd run test
    -- src/reimagined/sim/worksLedger.test.ts src/reimagined/sim/engine.test.ts
    src/reimagined/components/WorksPosture.test.tsx` passed with 93 tests.
  - Continuation pass 5, 2026-05-25: Session 9.1/9.2/9.3/9.4/9.5 added
    `worksTexture` schema v13, deterministic route anomaly windows, non-clickable
    Gearwell anomaly visuals, one optional manual overclock per cycle, a
    Sump-only Route Duration Chamber, and an attention-pressure audit surface.
    The anomaly copy explicitly says no reward is lost, no harvest window
    exists, and Stage owns no progression math. Proof: `npm.cmd run test --
    src/reimagined/sim/activeTexture.test.ts src/reimagined/sim/worksLedger.test.ts
    src/reimagined/sim/engine.test.ts src/reimagined/components/firstCycleCleanup.test.tsx
    src/reimagined/components/WorksPosture.test.tsx` passed with 147 tests.
  - Continuation pass 6, 2026-05-25: Session 10.1/10.2/10.3/10.4 added
    shared allocation grammar rows, formula source drawers, compact density
    mode, and save/export trust UX. Save schema is now v14 because settings
    migrate `densityMode`; the Settings menu can copy a checksumed JSON export
    that discloses local save slot, schema, and checksum metadata. Proof:
    `npm.cmd run test --
    src/reimagined/sim/trust.test.ts src/reimagined/sim/engine.test.ts
    src/reimagined/components/WorksPosture.test.tsx` passed with 94 tests.
  - Continuation pass 7, 2026-05-25: Session 10.5/10.6 added a Progression
    Museum proof index and audio identity hooks. The museum derives at least
    three visible milestones from route, Workshop, Route Memory, Major
    Expedition, and Ledger proof, and Stage exposes the milestone count as
    reflected state only. Audio is hook-only: route return, project completion,
    and Major Expedition cue keys are exposed without claiming final assets or
    forcing audio nags. Proof: `npm.cmd run test --
    src/reimagined/sim/progressionMuseum.test.ts src/reimagined/sim/audioHooks.test.ts
    src/reimagined/stageVisualModel.test.ts src/reimagined/components/WorksPosture.test.tsx`
    passed with 11 tests.
  - Continuation pass 8, 2026-05-25: First Major Expedition completion now has
    a post-reset completion report that names remembered proof, Ledger
    permanence, Route Memory status, and the next bottleneck from live
    diagnostics. The glossary was expanded with Major Expedition, Works
    Posture, Route Duration Chamber, Manual overclock, Progression Museum, and
    Audio hook terms. Proof: `npm.cmd run test --
    src/reimagined/sim/engine.test.ts src/reimagined/components/firstCycleCleanup.test.tsx
    src/reimagined/components/WorksPosture.test.tsx src/reimagined/sim/worksLedger.test.ts`
    passed with 146 tests.
  - Continuation pass 9, 2026-05-25: Added the Crown Intake route family,
    Crown-to-Riser route feed proof, Crown Expedition readiness, the Charge
    Condenser Refinery v2 project, Operator / Frame Identity, and Automation
    composer v3 as existing route / Workshop / Refinery / Workbench grammar.
    Works Posture v2 was deliberately not expanded because the bounded posture
    slot still needs fresh playtest evidence before more doctrine surface is
    justified. Proof: `npm.cmd run test --
    src/reimagined/sim/engine.test.ts src/reimagined/sim/operatorIdentity.test.ts
    src/reimagined/sim/automationComposer.test.ts
    src/reimagined/components/firstCycleCleanup.test.tsx` passed with 144
    tests.
  - Continuation pass 10, 2026-05-25: Added schema v15 presentation settings
    for Quiet Hours and Capture mode, local closed-beta readiness rows,
    dark-pattern audit rows, expanded reimagined visual QA states, and a
    deterministic WTA balance/proof harness. These rows explicitly separate
    repo-ready local proof from public deployed URL proof, final external
    asset production, and human playtest evidence. Full local proof:
    `npm.cmd run test` passed 113 files / 892 tests, `npm.cmd run build`
    passed, `npm.cmd run balance:reimagined` passed 22/22 deterministic
    checks, `npm.cmd run balance:sim` passed the long balance harness,
    `npm.cmd run visual:qa:reimagined` passed 80 captures with 0 errors,
    warnings, console errors, or page errors, `npm.cmd run visual:qa` passed
    95 captures with 0 errors, warnings, console errors, or page errors,
    in-app browser proof passed the desktop closed-beta state and 390x844
    mobile capture-mode state with no console warnings/errors or horizontal
    overflow, and `git diff --check` passed.
  - Completion note: Session 7 is checked off for a bounded posture layer only.
    Do not expand it into a doctrine board, anomaly window, or irreversible
    build rail without fresh playtest evidence that this tiny slot is readable
    and useful.
  - Stop if doctrine choices require an external guide or create dead runs.

- [x] Session 8 - Long-horizon permanent rails and overflow.
  - Covers: NGU-3, NGU-4, CCK-2, IDR-1, RG-4.
  - Player result: capped permanent projects and mastery give a durable long-tail
    goal without adding broad new systems.
  - Scope: one permanent rail, capped ambient overflow, bounded mastery, Atlas
    clue explainability, and reset persistence tests.
  - Stop if the rail is flat account power with no decision.

- [x] Session 9 - Optional active texture: anomalies and manual overclock.
  - Covers: SLS-1, TAP-1, TAP-2, CCK-1, EVO-3, IDR-3, CTS-4.
  - Player result: occasional bounded route/machine incidents add agency without
    making open-browser vigilance optimal.
  - Scope: deterministic schedule, visible floor/ceiling, optional resolution,
    capped contribution, and return/offline attribution.
  - Stop if ignoring the mechanic feels punishing.

- [x] Session 10 - Final density, polish, and trust pass.
  - Covers: NGU-1 remaining wording, CTS-1, LBR-4 follow-up, UI Blueprint
    density controls, save/export trust, and any proof debt from prior sessions.
  - Player result: the now-deeper game remains readable, local-first, and
    internally explainable.
  - Scope: grouping/collapse controls, formula source notes, visual/state
    feedback, save/export clarity, full build/test/browser proof.
  - Stop if this becomes a broad redesign instead of cleanup.

### Expanded Post-Session-7 Slice Queue

Sessions 8-10 shipped through these smaller implementation slices:

- Session 7.1 - Works Posture copy pass: every card must be explainable in one
  sentence, remove math walls, and keep "reversible" plus "future dispatches"
  visible.
- Session 7.2 - Bottleneck-fit recommendation restraint: Stats may say a posture
  fits a bottleneck, but must not imply one correct build.
- Session 7.3 - Playtest gate script: add QA states and comprehension checks:
  What is your posture, what does it change, and can you change it later?
- Session 8.1 - Define The Works Ledger as the single permanent proof anchor.
- Session 8.2 - Add one slow permanent rail only, with tiny per-level value and
  occasional behavior-changing milestones.
- Session 8.3 - Add capped ambient overflow as bounded expedition residue, not
  cap babysitting or harvest windows.
- Session 8.4 - Add bounded mastery v1 against one known bottleneck; no flat
  account multiplier board.
- Session 8.5 - Add Atlas clue ledger v1 so deterministic clues are readable
  in-game without save-reader or wiki expectations.
- Session 9.1 - Deterministic route anomaly scaffold: sim-owned windows with
  visible floors/ceilings, no stage click target yet.
- Session 9.2 - Gearwell anomaly visuals: Stage renders sim state and owns no
  progression math.
- Session 9.3 - Manual overclock v1: one bounded touch, optional by design, with
  offline remaining competitive.
- Session 9.4 - Route Duration Chamber prototype for one route family only,
  capped and disclosed offline.
- Session 9.5 - Attention pressure audit before any active texture ships.
- Session 10.1 - Shared allocation grammar: reserve, flow, strain, proof,
  memory, channel, and stability.
- Session 10.2 - Formula source drawers for route reward, Light/Charge,
  Cogs/Turns, refinery output, posture effect, and offline settlement.
- Session 10.3 - Solved-surface density controls that collapse clutter without
  hiding first-session required actions.
- Session 10.4 - Save/export trust pass as product design, not settings polish.
- Session 10.5 - Gearwell progression museum v1 with at least three mechanical
  milestones visibly changing The Works.
- Session 10.6 - Audio identity v1 for route return, project completion, and
  Major Expedition stings without audio nags.

### Slice Status Index

| Status | Slices |
|---|---|
| Done | Session 0: ADV-1, ADV-2, CCK-3, EVO-2, FAPI-4, ICM-1, ICM-4, IDR-4, LBR-1, LBR-2, SLS-4, TAP-4, TRM-4; Session 1: SLS-2, ADV-1 follow-up, AD-3, EVO-4; Session 2: ICM-2, FAPI-3, IDR-2, RG-3 template subset; Session 3: TAP-3, ADV-3, AD-4, TRM-3, LBR-4; Session 4: NGU-2, FAPI-2, LBR-3, ICM-3, CTS-2; Session 5: TRM-1, TRM-2, AD-2, ICM-1 follow-up, CTS-3 for the current route/project roster; Session 6: FAPI-1, EVO-2 follow-up, ADV-2 follow-up, CTS-2 follow-up; Session 7: AD-1, RG-1, RG-2, EVO-1, SLS-3, TRM-4 follow-up, ADV-4; Session 8: Works Ledger v1, one slow Calibration Rail, capped residue, bounded Sump mastery, Atlas clue ledger; Session 9: deterministic anomalies, Gearwell anomaly visuals, manual overclock, Route Duration Chamber, attention-pressure audit; Session 10: allocation grammar, formula drawers, density controls, save/export trust, Progression Museum, audio hooks, first Major Expedition completion report, glossary; post-10 local production roadmap: Crown Intake route family, Workshop/Refinery v2 Charge Condenser, Operator/frame identity, automation composer v3, Quiet Hours / Dim Machine Mode, mobile/Steam Deck readability proof, local QA instrumentation, balance proof harness, capture mode, migration/backup UX, dark-pattern audit, and closed-beta readiness truth surface. |
| Partial on `main` | None for repo-doable local roadmap work. Works Posture v2 was intentionally not expanded because fresh playtest evidence is needed before adding more doctrine surface. |
| Next | Public/live-link smoke on a deployed URL, final external/manual visual and audio asset production, and real human closed-beta playtest evidence. |
| Queued after local roadmap | Fix only Codex-verified issues from deployed/live proof, human playtest evidence, or fresh surrogate blockers. |
| Later | No additional local systems are queued until those external gates produce evidence. |
| Rejected / guardrail only | Daily claims, ad pressure, paid relief, fake randomness, hidden odds, calendar FOMO, guide-required progression, backend sprawl, live ops habits, combat drift |

Each promoted slice should include:

- player outcome;
- in scope;
- out of scope;
- likely files/systems;
- simulator proof;
- UI/browser proof if needed;
- kill criteria.

### NGU-1: Shared Allocation Grammar

Player outcome: Charge, Light, Cogs, route dispatch, Workshop throughput,
Refinery conversion, and long projects all speak one small resource language,
so a player can transfer understanding instead of relearning each panel.

In scope: define a WTA-native grammar such as flow, intensity, reservoir, and
channels; apply it first to route/workshop/refinery previews; add labels and
factor breakdowns where the current math is already exposed.

Out of scope: NGU terminology, exact power/speed/cap/bars formulas, combat
stats, or a broad rebalance before the vocabulary proves useful.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/engine.ts`, route/workshop/refinery helpers,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/WorkbenchPanel.tsx`,
`src/reimagined/components/RefineryPanel.tsx`, and
`src/reimagined/components/StatsPanel.tsx`.

Proof: previews and tick results agree; renamed/explained factors do not change
save values; the same state produces the same route and workshop outputs before
and after documentation-layer changes.

Kill criteria: the grammar becomes decorative jargon, hides a simpler formula,
or forces unrelated systems to share names when their decisions do not rhyme.

### NGU-2: Workshop Forecast Engine

Player outcome: the best certified route return in the current expedition seeds
a passive Workshop/Refinery forecast layer, letting one strong run create
visible run-local leverage without requiring constant reruns.

In scope: certified best-return snapshot, capped passive contribution,
before/after preview, route-return summary contribution line, and expedition
reset handling.

Out of scope: copying Time Machine gold/drop math, hidden best-kill snapshots,
or making one stale record dominate the whole expedition.

Likely files/systems: `src/reimagined/sim/engine.ts`,
`src/reimagined/sim/ascension.ts`, route completion logic,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/WorkbenchPanel.tsx`,
`src/reimagined/components/RefineryPanel.tsx`, return-summary UI, and save/load
schema if a new run-local record is persisted.

Proof: a better certified return improves the forecast within caps; lower
returns do not overwrite the record; Major Expedition resets only temporary
forecast state while preserving intended permanent memory.

Kill criteria: snapshot fishing becomes the dominant play, the passive layer
obscures the route loop, or the forecast cannot be explained in one summary row.

### NGU-3: Permanent Theory Rails

Player outcome: the player always has a meaningful long-horizon project that
keeps moving slowly, grants small per-level value, and hits occasional milestone
breakpoints that change future route or Workshop decisions.

In scope: one prototype rail only; harsh diminishing returns; clear milestone
preview; contribution line in Stats; Major Expedition preservation rules.

Out of scope: three new tabs at once, wish/hack/NGU naming, exact root/exponent
curves, or a filler endgame layer that exists only to extend time.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/engine.ts`, `src/reimagined/sim/ascension.ts`,
`src/reimagined/components/StatsPanel.tsx`, project/workbench panels, and
save/load migration tests if new persistent fields are added.

Proof: per-level and milestone effects are monotonic, bounded, and visible;
ascent preserves only intended rail state; no rail can create negative,
infinite, or runaway output.

Kill criteria: the rail becomes a mandatory idle timer with no decision, or its
best strategy requires an external calculator.

### NGU-4: Capped Ambient Overflow Conversion

Player outcome: when capped resources would otherwise waste progress, the
Gearwell records a bounded ambient residue that converts at Major Expedition,
rewarding long runs without daily harvest pressure.

In scope: reservoir-overflow accumulator, cap disclosure, expedition conversion
preview, offline settlement line, and restrained stage-reactive feedback.

Out of scope: real-world ripeness timers, harvest windows, daily claims, or a
conversion rate that makes cap babysitting optimal.

Likely files/systems: `src/reimagined/sim/engine.ts`,
`src/reimagined/sim/offline.ts`, `src/reimagined/sim/ascension.ts`,
`src/reimagined/components/AscendPanel.tsx`,
`src/reimagined/components/OfflineModal.tsx`,
`src/reimagined/stageVisualModel.ts`, and save/load schema if the accumulator
persists across sessions.

Proof: capped overflow converts deterministically within documented bounds;
offline and online settlement match; Major Expedition preview equals the actual
conversion; uncapped play is not worse than forced cap parking.

Kill criteria: optimal play becomes sitting at cap, checking harvest windows, or
leaving the browser open for superior residue.

### CCK-1: Forecastable Charge/Light Surge Prep Loop

Player outcome: route/refinery/workbench payoffs can be boosted by preparing
for a visible or forecastable machine anomaly with the right calibration,
loadout frame, and reserve state.

In scope: sim-owned anomaly state, deterministic seed or pity model, capped prep
bonus, UI preview, route-return breakdown, state-reactive Gearwell feedback.

Out of scope: random clickable spawns, real-world harvest timers, hidden
banking traps, copied Cookie language/constants/assets.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/content.ts`, `src/reimagined/sim/engine.ts`,
`src/reimagined/sim/workbench.ts`, `src/reimagined/sim/offline.ts`,
`src/reimagined/stageVisualModel.ts`, route/workbench/refinery panels, return
summary UI.

Proof: deterministic same-state outcome, no `NaN`/negative/runaway rewards,
prepared beats unprepared only within documented caps, offline completion stays
truthful.

Kill criteria: active screen-watching becomes optimal, idle progress feels
second-class, or the mechanic requires hidden timing math.

### CCK-2: Bounded Mastery Utility

Player outcome: existing mastery, Atlas, and Workbench progress unlock clearer
previews, convenience, and small controlled output improvements.

Proof: utility arrives from normal play and route variety; no arbitrary
achievement-count power gates.

Kill criteria: the system turns into a checklist of unrelated chores.

### CCK-3: Offline Return Memo V2

Player outcome: returning players see what routes completed, how Light/Charge
moved, whether prepared bonuses applied, and what threshold is most relevant
next.

Proof: offline summary reconciles with sim state and never reports missed
limited-time rewards as punishment.

Kill criteria: the memo creates FOMO or implies offline players lost value they
could only have captured by babysitting.

### FAPI-1: Major Expedition Preservation Ladder

Player outcome: each serious expedition milestone earns the right to preserve a
specific subsystem, making harsher resets feel like advancement instead of
erasure.

In scope: ordered preservation milestones, exact keep/reset/convert preview,
newly preserved state callout, save migration, and route/ascent summary
attribution.

Out of scope: combat/reincarnation cloning, preserving everything too early,
opaque reset rules, or backend/cloud dependency.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/ascension.ts`, `src/reimagined/sim/save.ts`,
`src/reimagined/components/AscendPanel.tsx`,
`src/reimagined/components/StatsPanel.tsx`, and ascent/save tests.

Proof: each milestone preserves one named subsystem; the preview reconciles with
post-expedition state; the reset still changes the next-cycle decision.

Kill criteria: Major Expedition stops feeling like a reset or the player cannot
predict what will survive.

### FAPI-2: Main-Loop Bottleneck Reducer Economy

Player outcome: side progress attacks known route bottlenecks such as setup
time, calibration drift, Light loss, refinery cost, or route-loop downtime.

In scope: reducer source categories, caps, before/after labels, contribution
lines in route/ascent summaries, and tests for boundary behavior.

Out of scope: hidden 99%-style caps, generic output multipliers, currency
sprawl, or reducers that require daily/event participation.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/engine.ts`, `src/reimagined/sim/workbench.ts`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/WorkbenchPanel.tsx`,
`src/reimagined/components/RefineryPanel.tsx`, and focused sim tests.

Proof: each reducer names the bottleneck it affects; cap behavior is visible;
side progress helps without becoming mandatory for baseline play.

Kill criteria: reducers become an unreadable multiplier pile or replace route
strategy with checklist completion.

### FAPI-3: Intent Loadouts And Cash-Out Preview

Player outcome: players can save and compare route/loadout intents such as push,
return yield, calibration precision, Atlas hunting, and expedition prep without
performing tedious pre-reset swaps.

In scope: intent labels, delta-to-current comparison, role-fit notes,
preservation relevance, cash-out preview effects, and explicit save/apply
controls.

Out of scope: combat gear, universal item rating as the only score, random
rarity treadmill, mandatory swap rituals, or planner-only optimal templates.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/save.ts`, `src/reimagined/sim/engine.ts`,
`src/reimagined/components/LoadoutPanel.tsx`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/AscendPanel.tsx`, and loadout/route tests.

Proof: at least two intents produce different best choices; preview explains the
tradeoff before dispatch or expedition; switching intents does not hide
strategy.

Kill criteria: optimal play becomes swapping through a ritual before every
cash-out.

### FAPI-4: In-Client Planner Relief

Player outcome: deep route, Workbench, Refinery, and expedition choices can be
understood inside WTA through lightweight recommendations and horizon setup
instead of external spreadsheets.

In scope: recommendation panes, short/overnight/long horizon selector, source
math disclosure, solved-surface collapse, noise controls, and no-code defaults.

Out of scope: full external planner clone, Discord/wiki dependence, mandatory
scripting, or UI noise manufactured just to justify relief.

Likely files/systems: `src/reimagined/components/StatsPanel.tsx`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/WorkbenchPanel.tsx`,
`src/reimagined/components/RefineryPanel.tsx`,
`src/reimagined/components/Tabs.tsx`, `src/reimagined/sim/engine.ts`, and
focused UI/browser proof.

Proof: a player can choose a route/workshop plan for a stated time horizon from
in-game surfaces; hidden best practice does not live outside the client.

Kill criteria: the planner pane becomes homework or replaces actual game
decisions with a single best button.

### AD-1: Doctrine-Led Major Expedition V2

Player outcome: after a Major Expedition, the player chooses a clear
player-facing **Works Posture** for the next cycle. Each posture favors a
different macro-goal such as route proof, visible Light/Charge stability, or
stronger refinery conversion.

In scope: small Works Posture choice surface, reversible mutually exclusive
choices, clear preview, post-reset route/stability/refinery recommendation,
sim-owned effects on existing systems.

Out of scope: massive study tree, hard-to-respec punishment, copied prestige
nouns, external-math requirements.

Proof: at least two doctrines produce different best choices for different
macro-goals; preview explains the tradeoff; old systems remain relevant.

Kill criteria: doctrine choice becomes a fake choice, requires a guide, or
breaks the current first-session feel.

### AD-2: Route Feed Chain

Player outcome: deeper or riskier routes feed leverage back into shorter or
older routes, making old routes relevant without abstract producer rows.

In scope: route memory, rig tags, or Workbench calibration memory that improves
a related route family; return-summary explanation; caps against dominance.

Proof: a later route improves an earlier route's cadence or reward context;
earlier routes remain useful for at least one macro-goal; feed effects are
visible and bounded.

Current status: implemented for the current route roster. Riser Echo returns add
capped Gear Stair cadence memory, Gear Stair returns add a smaller capped Sump
Works relay, and repeated Sump Works returns now prime a capped Gear Stair
approach bonus. The three links cover every current route family as a source or
target, preserve older-route usefulness, and stay visible in route forecasts,
source-route leverage text, RoutePanel topology, filed-route rows, and
route-return autopsies when a feed advances. Reopen AD-2 only when new route
families land.

Kill criteria: every route collapses into one obvious best loop.

### AD-3: Scaling Regime Telegraphs

Player outcome: when requirements enter a harsher regime, the game says so in
WTA language instead of silently stretching the grind.

In scope: labels and previews for normal, strained, and overdrawn requirement
regimes; boundary tests; in-fiction explanation.

Proof: crossing a regime changes preview text and math predictably; no hidden
wall appears without prior UI signaling.

Kill criteria: scaling labels become flavor text without real decision value.

### AD-4: Automation Ladder Without Mandatory Scripting

Player outcome: automation grows from toggles, to Workbench rules, to doctrine
presets. Expert scripting may be a future optional capstone, but the main game
never requires code.

In scope: make existing automation tiers meaningful, keep preset/block-style
controls primary, use automation to compress solved play.

Proof: a no-code player can achieve core progression; automation does not
unlock before the player understands the manual loop it replaces.

Kill criteria: scripting becomes the best or only real path through progression.

### CTS-1: Gearwell Progression Museum

Player outcome: progress changes what the player sees. Gearwell feels more
alive, occupied, lit, strained, and architecturally altered as routes, projects,
Light, Charge, Atlas, and expeditions advance.

In scope: milestone-to-stage-state mapping, visible station changes, ambient
lighting/material changes, route/project unlock reactions, and no hidden
progression math in the visual layer.

Out of scope: Cell science theme, biology/evolution/space presentation,
decorative-only museum clutter, or a second explorable game.

Likely files/systems: `src/reimagined/stageVisualModel.ts`,
`src/reimagined/Stage.tsx`, `src/reimagined/components/StatsPanel.tsx`,
`src/reimagined/components/RoutePanel.tsx`, `src/reimagined/sim/engine.ts`, and
visual/browser proof.

Proof: at least three mechanical milestones produce distinct Gearwell state
changes; the stage remains non-authoritative over progression and readable on
desktop/mobile.

Kill criteria: visual progression becomes wallpaper that does not correspond to
real sim state.

### CTS-2: Capped Cross-Loop Bonus Spine

Player outcome: completing meaningful work in routes, Workshop, Atlas, or Major
Expedition leaves a small permanent trace that makes the main loop feel
cohesive.

In scope: capped bonus budget, source attribution, route/Workshop/Atlas/
expedition source categories, return/ascent summary text, and hard caps that
protect optionality.

Out of scope: event-badge FOMO, missable power, uncapped global speed,
leaderboards, premium scoring, or thin side currencies.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/engine.ts`, `src/reimagined/sim/ascension.ts`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/AscendPanel.tsx`,
`src/reimagined/components/StatsPanel.tsx`, and sim tests.

Proof: a side completion produces a visible capped main-loop benefit; ignoring
the side loop slows a specialty path but does not stall core progression.

Kill criteria: every side surface becomes mandatory because the bonus is too
large or uncapped.

### CTS-3: Works Topology Map

Player outcome: the player can see routes, stations, districts, bottlenecks,
and locked systems as a compact topology of The Works rather than a pile of
detached menus.

In scope: route/station topology view, visible district states, locked-system
requirements, current bottleneck labels, and links back into existing panels.

Out of scope: fake branching, full world-map sprawl, event hub pressure, or
navigation that replaces the current power-user panels.

Likely files/systems: `src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/Tabs.tsx`, `src/reimagined/components/StatsPanel.tsx`,
`src/reimagined/stageVisualModel.ts`, and focused UI/browser proof.

Proof: the topology helps identify the next route/station decision faster than
the flat panel alone; locked states are accurate and do not tease unbuilt
systems.

Current status: implemented for the current route/project roster inside
RoutePanel. The compact topology shows route family nodes, district labels,
state, bottleneck, station context, next unlocks, all three bounded feed links,
and a station rail for every current Workshop project. Station states are
derived from existing unlock/cost/built data, distinguish locked/available/
online systems, and stay local to route surfaces without creating Next Action or
tab urgency by themselves. Reopen CTS-3 only when new route families, stations,
or locked systems land.

Kill criteria: the map is decorative, misleading, or slower than the existing
route list.

### CTS-4: Route Duration Chambers

Player outcome: some routes gain capped value from uninterrupted operation,
giving longer sessions a purpose without making reset timing incoherent.

In scope: route-duration counter, hard caps, visible cap text, reset/ascent
interaction, offline settlement disclosure, and a route-return contribution
line.

Out of scope: exact Time Chamber formulas, multi-day pressure, premium time
skips, reset-spam rewards, over-wait rewards, or daily timing.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/engine.ts`, `src/reimagined/sim/offline.ts`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/OfflineModal.tsx`,
`src/reimagined/components/AscendPanel.tsx`, and sim/offline tests.

Proof: duration value rises to a disclosed cap, appears in return/offline
summaries, and does not make either immediate reset spam or excessive waiting
dominant.

Kill criteria: the system creates Cell-style reboot timing arguments instead of
clear route planning.

### LBR-1: Route Return Bottleneck Diagnosis

Player outcome: after a route returns, the card explains what came back, why the
run performed that way, and what bottleneck now matters.

In scope: sim-owned diagnostic fields, capped Light notes, refinery pressure,
route memory, calibration contribution, first-clear value, and next-threshold
guidance.

Out of scope: new currencies, calendar hooks, wasted-potential pressure, or
external calculator dependence.

Proof: capped Light, calibrated routes, first clears, and route-memory effects
produce truthful neutral diagnostics.

Kill criteria: the card becomes guilt/friction copy instead of useful diagnosis.

### LBR-2: Offline Return Diagnosis V2

Player outcome: returning players see elapsed time, cap/efficiency, route
completions, key gains, and the important bottleneck without being punished for
absence.

In scope: expand the existing offline report/modal with cap-hit disclosure,
conversion movement, route completions, and a useful next threshold.

Out of scope: best-spike abuse, daily claim framing, missed-reward messaging.

Proof: offline report matches resource deltas and discloses caps truthfully.

Kill criteria: offline play feels second-class or going offline becomes optimal
active strategy.

### LBR-3: Infrastructure Ownership Pass

Player outcome: Workshop and Refinery feel like owned infrastructure that
compresses repeated labor.

In scope: audit projects, refinery lines, and automation toggles; improve
previews and ratios; prefer admin-reducing upgrades over raw multiplier padding.

Out of scope: dozens of shops, paid convenience, rebuy-chore loops.

Proof: each infrastructure upgrade has a visible before/after effect and removes
only solved play.

Kill criteria: infrastructure becomes another maintenance panel.

### LBR-4: Solved-Surface Pruning

Player outcome: completed or no-longer-relevant project/route/workbench clutter
compresses out of the main decision surface.

In scope: hide/collapse solved projects or exhausted alerts, preserve history,
and lean on existing next-action routing.

Out of scope: a new dashboard or hiding required first-session actions.

Proof: new players still see required actions; later-cycle players scan active
bottlenecks faster.

Kill criteria: important state becomes unreachable or opaque.

### RG-1: Limited-Slot Doctrine Draft

Player outcome: after a Major Expedition, the player selects a small number of
posture slots from a persistent unlock pool. The selected slots define what the
next cycle values and how route/stability/refinery priorities shift.

In scope: small draft budget, persistent unlock pool, low-punishment respec,
plain-language tradeoff preview, and route-return summaries that show posture
contributions.

Out of scope: massive research tree, tiny icon grid, hidden unlocks, dead-run
punishment.

Proof: at least three posture choices produce visibly different priorities;
a suboptimal draft is slower but viable; a new player can understand the choice
from in-game text.

Kill criteria: players need a guide before the draft feels playable.

### RG-2: History-Stat Doctrine Formulas

Player outcome: past play becomes material for future specialization through
visible, bounded history metrics.

In scope: source metrics such as Charge peak, route depth, calibration grade,
refinery throughput, route count, Workbench mastery, and Atlas fragments;
sublinear formula idioms; UI that names the source metric.

Out of scope: hidden stat dependencies, lifetime-grind obligations, or explosive
stacking that invalidates first-cycle pacing.

Proof: formula outputs are monotonic, bounded, and shown near the decision they
affect.

Kill criteria: history metrics become arbitrary checklist pressure.

### RG-3: Draft Delta Preview And Templates

Player outcome: buildcraft stays self-contained. The player can compare current
and proposed doctrine/workbench/loadout choices without opening a guide.

In scope: before/after preview for draft choices; saved local presets only after
complexity justifies them; novice/expert density views when needed.

Out of scope: social sharing as required progression, assumed external meta
templates, or broad templates before the build surface exists.

Proof: a player can tell what a draft changes before committing.

Kill criteria: templates become a substitute for understanding.

### RG-4: Deterministic Atlas Clues Without External Tools

Player outcome: if Atlas or route fragments use deterministic discovery, WTA
exposes enough clue state that players can solve it inside the game.

In scope: in-game clue ledger, deterministic inspectable fragment conditions,
and optional long-tail discoveries that do not block core progress.

Out of scope: save-reader forecasting, real-world day/hour gates, mandatory
hidden artifacts.

Proof: a player can infer an eligible fragment path from in-game state.

Kill criteria: missing a clue blocks core progression or requires a wiki.

### EVO-1: Law-Changing Route Charter

Player outcome: the player picks a small route or expedition posture that
changes one rule of the next cycle, making the run feel meaningfully different
without adding a new subsystem.

In scope: one rule rewrite per charter; candidate laws include Light bleed,
Charge conversion, Refinery surplus, Workbench calibration efficiency, Cog
carryover, or route proof; plain-language before/after preview; reversible or
low-punishment switching; route-return summaries that name the charter
contribution.

Out of scope: biology/race/faction framing, a large doctrine tree, hidden best
choices that require a wiki, or dead runs from a bad pick.

Proof: at least three charters produce different best next actions; each
charter changes a recognizable decision rather than a flat multiplier; a
suboptimal charter is slower, not failed.

Kill criteria: the charter becomes cosmetic, guide-required, or disruptive to
the accepted first-session feel.

### EVO-2: Major Expedition Return Preview

Player outcome: before committing to a Major Expedition, the player sees the
expected return value, what resets, what persists, and which bottleneck will
matter afterward.

In scope: reward delta for Cogs, Turns, Charge, Light, route memory, and Atlas
where relevant; kept/reset ledger; bottleneck prediction; next recommended
verb; doctrine/charter impact preview.

Out of scope: external calculator dependency, shame framing around "wasted"
potential, or unverifiable estimates.

Proof: preview reconciles with actual reset results; forecast is accurate enough
to support strategy without hidden cliffs; new players can understand the reset
contract without reading docs.

Kill criteria: forecast copy manipulates urgency, or the preview cannot be kept
truthful as formulas change.

### EVO-3: Banked Offline Overclock

Player outcome: absence can create a capped controllable overclock window
instead of only dumping offline production.

In scope: research-only or prototype-only at first; capped bank generated from
elapsed absence; spendable overclock or Stored Charge window; UI explaining the
bank without making absence feel mandatory.

Out of scope: exact Evolve accelerated-time math, daily claim framing, making
offline setup better than active play, or punishing players for not preparing a
perfect offline state.

Proof: current deterministic offline integrity remains intact; the bank is
useful but not dominant; returning players feel informed rather than
manipulated.

Kill criteria: going offline becomes optimal active strategy, or the mechanic
creates schedule pressure.

### EVO-4: Cap Pressure Cleanup And Softcap Diagnosis

Player outcome: caps and softcaps become readable planning constraints instead
of tab-checking irritants.

In scope: Light cap and softcap explanation upgrades; route/refinery/storage
cap hit diagnostics in return summaries; next threshold and ceiling-mover
preview; automation or infrastructure relief for solved cap friction.

Out of scope: tiny cap babysitting as a primary loop, hidden softcap extender
tax, alarm-clock pressure, or exact-window pressure.

Proof: a player can tell which cap limited a route or offline return; the UI
names the next ceiling mover; cap friction creates a decision once, then
infrastructure can compress it.

Kill criteria: cap text becomes guilt copy, or the solution adds more
maintenance than it removes.

### ADV-1: Route Threshold Bars

Player outcome: each route row tells the player what it costs and pays now,
plus the next meaningful route breakpoint and how close they are.

In scope: route-card progress to the next route-specific threshold; thresholds
for efficiency, payload quality, automation unlocks, route-memory survival, or
Workbench/Atlas milestones; simulator-owned threshold data; neutral copy.

Out of scope: AdCap business rows, owned-business counts, manager language,
exact timer halving ladders, fake near-misses, or calendar thresholds.

Proof: a player can identify the next useful route milestone from the route
card; threshold bars match real simulator state; the route surface remains
readable on desktop and narrow viewports.

Kill criteria: threshold bars create urgency without strategy or make the route
surface feel like a stripped-down business spreadsheet.

### ADV-2: Major Expedition Delta Preview

Player outcome: the player understands current expedition value, the kept/reset
contract, and whether one more route materially changes the reward.

In scope: exact Cogs and Turns Above preview; stronger kept/reset ledger;
"climb now" value; optional "one more route likely affects..." preview;
post-expedition next verb and bottleneck prediction.

Out of scope: orange-dot nagging, almost-wasted copy, reset shaming, paying to
claim expedition value without resetting, or hidden prestige formulas.

Proof: preview reconciles with `ascend()` results; the UI reduces reset fear
without rushing the player; the player can explain what changes after the
expedition.

Kill criteria: the forecast becomes manipulative, inaccurate, or louder than
the Gearwell atmosphere.

### ADV-3: Earned Convenience Contracts

Player outcome: once a route/loadout/workbench loop is understood, WTA lets the
player compress repeated input through in-world contracts and presets.

In scope: repeat known route, apply known loadout, queue recommended project, or
trigger saved Workbench preset; unlocks tied to route memory, Workbench mastery,
or Major Expedition progress; clear distinction between convenience and power.

Out of scope: paid convenience, relief from deliberately bad UX, mandatory
scripting, or hidden optimizer automation.

Proof: convenience removes repeated clicks without choosing strategy too early;
no-code progression remains complete; manual play still feels valid.

Kill criteria: convenience becomes the real game before the player understands
the loop.

### ADV-4: Safe Persistent-Spend Warnings

Player outcome: spending durable resources feels informed rather than risky or
guide-dependent.

In scope: warning when a Cog, Charge, Light, or doctrine spend would delay a
visible route or Major Expedition breakpoint; payback language based on current
simulator state; soft warnings that can be ignored.

Out of scope: blocking experimentation, hidden optimal-build enforcement, or
guide-style exact meta recommendations.

Proof: warnings trigger only for meaningful opportunity costs; projected delay
or affected threshold is truthful; warning copy reads like accounting, not
scolding.

Kill criteria: warnings become patronizing, constant, or a substitute for
player judgment.

### TAP-1: Gearwell Anomaly Layer

Player outcome: occasional visible incidents make the Gearwell stage feel alive
and give the player a small optional burst decision tied to the existing route
machine.

In scope: low-frequency Gearwell anomalies, Light surges, or line faults;
sim-owned deterministic or seeded anomaly state; optional resolution for
Charge, Light, route quality, or Atlas/Workbench payoff; route-return summary
line showing what changed.

Out of scope: firefly clones, random clickable spam, hidden odds, calendar
events, combat targets, or paid boosts.

Proof: ignoring anomalies preserves normal idle progress; resolving one feels
meaningful but capped; the stage and route return both explain the effect.

Kill criteria: anomalies become screen-babysitting or the strongest path
through progression.

### TAP-2: Route-Cycle Manual Overclock

Player outcome: one short manual intervention can improve route texture without
turning active play into the dominant economy.

In scope: one bounded intervention per route cycle or broad cooldown;
diminishing returns inside a session; candidate effects include Charge
stabilization, slight remaining-route reduction, return-quality improvement, or
a small overclock reserve; offline and idle parity guardrail.

Out of scope: constant tapping, hand-strain mechanics, active-only optimal
progression, or leave-open pressure.

Proof: active intervention improves perceived agency but does not overpower
route automation, offline progress, or baseline idle returns; tests prove caps
and cooldowns.

Kill criteria: players feel punished for closing the browser or ignoring the
intervention.

### TAP-3: Readiness Routing Hygiene

Player outcome: the interface tells the player where meaningful value is
waiting without flashing every surface into a chore list.

In scope: rules for tab glow/check states, NextActionBar priorities,
route-return notices, and objective pulses; "meaningful action" thresholds for
Workshop, Refinery, Routes, Workbench, Loadout, Ascend, and Stats; reduced
false-positive claims.

Out of scope: daily checklists, notification pressure, streak prompts, or
constant orange-dot behavior.

Proof: each readiness cue maps to a real action with measurable payoff; no
panel glows only because a trivial claim exists; new and returning players can
follow the next action without feeling nagged.

Kill criteria: readiness UI becomes chore UI.

### TAP-4: Return Punctuation And Contribution Breakdown

Player outcome: a route return feels like a satisfying decompression moment and
teaches what caused the result.

In scope: return summary breakdown for route baseline, loadout/rigs, Workbench
calibration, route memory, anomaly/overclock contribution, and newly affordable
thresholds; current-vs-lifetime or recent-best context where useful; neutral
language.

Out of scope: loot-box reveals, jackpot spam, guide-required formulas, or FOMO
copy.

Proof: summary fields reconcile with simulator math; player can identify which
system mattered most; return punctuation supports the ambient stage rather than
becoming a separate claim inbox.

Kill criteria: return summaries become noisy loot theater instead of useful
settlement.

### TRM-1: Route Directive Prep Runs

Player outcome: a route can be used as an authored prep operation with a clear
purpose such as resource farming, route proof, Atlas clue hunting, readiness
setup, or Major Expedition preparation.

In scope: small route-directive choices, deterministic effects, route-return
summary lines, existing route family integration, and no new combat surface.

Out of scope: map generators, enemy zones, Trimps map UI, random loot chambers,
calendar directives, or copied formulas.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/content.ts`, `src/reimagined/sim/engine.ts`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/RouteReturnCard.tsx` if split later, and
route-return summary UI.

Proof: directive choice changes return quality or next-threshold progress in a
bounded, inspectable way; simulator tests cover each directive purpose and its
summary text.

Kill criteria: route prep feels mandatory, repetitive, or detached from current
route/ascent decisions.

### TRM-2: Route Readiness Stack

Player outcome: completing matching prep routes can briefly improve the next
major push, so the player feels they are setting the board before committing.

In scope: capped additive readiness bonus, visible stack count, clear expiry or
use rule, route family/expedition target binding, and return/expedition summary
attribution.

Out of scope: long rituals, hidden caps, map-bonus constants, or "always do ten
prep runs first" optimal play.

Likely files/systems: route state in `src/reimagined/sim/types.ts`, route
completion in `src/reimagined/sim/engine.ts`, route content in
`src/reimagined/sim/content.ts`, Major Expedition preview in
`src/reimagined/components/AscendPanel.tsx`, and route cards in
`src/reimagined/components/RoutePanel.tsx`.

Proof: one or two prep completions can be worth considering, skipping them is
still viable, and readiness attribution reconciles with simulator math.

Kill criteria: readiness turns every Major Expedition into a rote checklist.

### TRM-3: Automation Rule Composer V2

Player outcome: repeated route setup can be compressed into supervised
Workbench rules after the player has learned what the setup does.

In scope: no-code route triggers, stop conditions, preferred-route selection,
preset application, and rule summary language explaining what fired.

Out of scope: mandatory scripting, opaque automator language, hidden rule
priority traps, or automation that silently ruins a run.

Likely files/systems: `src/reimagined/sim/workbench.ts`,
`src/reimagined/sim/workbenchContent.ts`, Workbench automation functions in
`src/reimagined/sim/engine.ts`, `src/reimagined/components/WorkbenchPanel.tsx`,
route-loop controls in `src/reimagined/components/RoutePanel.tsx`, and
Workbench tests.

Proof: a rule reproduces a learned manual pattern, postmortem text explains the
trigger/preset/stop reason, and disabled or invalid rules fail safely.

Kill criteria: configuring automation becomes more annoying than playing the
route.

### TRM-4: Perk / Doctrine Planning Breakdown

Player outcome: persistent spending and doctrine choices feel strategic because
the client explains immediate, threshold, and next-cycle effects before commit.

In scope: Cogs/Turns/doctrine delta previews, threshold-delay warnings,
contribution sources, and humane respec assumptions.

Out of scope: copied perk trees, guide-mandatory optimal builds, hidden
special-case formulas, or wrong-build dead runs.

Likely files/systems: `src/reimagined/sim/engine.ts`,
`src/reimagined/sim/types.ts`, `src/reimagined/sim/content.ts`,
`src/reimagined/components/AscendPanel.tsx`,
`src/reimagined/components/WorkshopPanel.tsx`, Stats/route summary surfaces,
and focused sim tests around `pendingCogs`, `pendingTurns`, and future doctrine
state.

Proof: player can compare two persistent choices without opening a spreadsheet;
previews match committed simulator results; warnings trigger only for material
threshold delay.

Kill criteria: the planning screen becomes a wall of math with no action.

### ICM-1: Route District Export Matrix

Player outcome: every route feels like a real economic district with a reason to
exist, not just a different timer.

In scope: for each route, define one dominant export, one secondary discovery,
one bottleneck, one next unlock, and one route-memory or Workbench interaction.

Out of scope: mine/cave/biome copying, raw route-count expansion, or cosmetic
district labels with no economy change.

Likely files/systems: `src/reimagined/sim/content.ts`,
`src/reimagined/sim/types.ts`, `src/reimagined/sim/engine.ts`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/stageVisualModel.ts`, and route-return summary UI.

Proof: each route has a distinct best use case; route cards and return
summaries can explain why that route matters; no route is just a reskinned
reward row.

Kill criteria: routes become a currency list instead of distinct decisions.

### ICM-2: Per-Route Loadout Memory

Player outcome: players can tune a route once and trust the game to remember the
right operator frame, rig, or kit for that route/purpose.

In scope: route-specific preferred frame/rig/loadout memory, explicit apply/save
controls, and summary text showing which loadout influenced the return.

Out of scope: paid operators, combat classes, random rarity, hidden optimal
templates, or global loadout friction.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/save.ts`, `src/reimagined/components/LoadoutPanel.tsx`,
`src/reimagined/components/RoutePanel.tsx`, route start/completion logic in
`src/reimagined/sim/engine.ts`, and loadout/route tests.

Proof: switching routes does not destroy a useful setup; route returns show the
loadout contribution; save migration preserves existing games.

Kill criteria: loadout memory becomes template homework or hides the real
strategy from the player.

### ICM-3: Batch Conversion Relief

Player outcome: rote resource conversion can be compressed with an earned,
inspectable time-for-efficiency trade.

In scope: Refinery/Workshop batch transforms, catalyst or calibration costs,
input/output preview, inefficiency disclosure, and no paid skips.

Out of scope: timer walls, premium acceleration, random conversion outcomes, or
conversion that invalidates base routes too early.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/content.ts`, `src/reimagined/sim/engine.ts`,
`src/reimagined/components/RefineryPanel.tsx`,
`src/reimagined/components/WorkshopPanel.tsx`, and focused conversion tests.

Proof: batch conversion relieves a repeated bottleneck while preserving route
value, previews match simulator math, and no conversion produces negative or
runaway resources.

Kill criteria: conversion becomes a second currency maze with weaker fantasy.

### ICM-4: Production Forecast And Offline Starvation Ledger

Player outcome: before dispatch and after return/offline settlement, the player
can see what produced value, what starved, and what to improve next.

In scope: route distribution preview, expected route yield, bottleneck relief,
offline productive uptime, queue starvation, return recovery, and clear
before/after deltas.

Out of scope: opaque proc math, shame framing, external calculator dependence,
or notification-style nagging.

Likely files/systems: `src/reimagined/sim/engine.ts`,
`src/reimagined/sim/offline.ts`, `src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/OfflineModal.tsx`,
`src/reimagined/components/StatsPanel.tsx`, and route/offline tests.

Proof: forecast and settlement numbers reconcile with simulator state; the
player can identify the limiting system without leaving the game.

Kill criteria: forecasts become noisy walls of numbers or create anxiety instead
of agency.

### SLS-1: Deterministic Route Anomaly Windows

Player outcome: route loops occasionally produce a visible, WTA-native incident
that makes the next return feel alive without forcing screen vigilance or
gambling.

In scope: sim-owned anomaly schedule, deterministic seed or route-threshold
trigger, visible floor/ceiling, optional bounded resolution, return-summary
attribution, and stage feedback.

Out of scope: Random Box clone, Chest Hunt, bust risk, hidden odds, click spam,
ads, daily cadence, or leave-open superiority.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/engine.ts`, `src/reimagined/sim/routes.ts`,
`src/reimagined/stageVisualModel.ts`, `src/reimagined/components/RoutePanel.tsx`,
route-return summary UI, and focused sim tests.

Proof: same seed/state produces the same anomaly window and reward band;
ignoring the anomaly preserves baseline route progress; resolving it adds a
bounded value that appears in the return breakdown.

Kill criteria: anomalies become a vigilance lottery or the best strategy becomes
keeping the game open.

### SLS-2: Route Breakpoint Unlocks

Player outcome: route, loadout, project, or Workbench thresholds unlock discrete
behavior changes that feel like new machine capability, not another small
percentage.

In scope: breakpoint definitions, route-row threshold bars, behavior-changing
effects, before/after text, migration-safe state, and route-return attribution.

Out of scope: copied equipment ladders, fake near-misses, hidden breakpoints,
random rarity gear, or combat stats.

Likely files/systems: `src/reimagined/content.ts`,
`src/reimagined/sim/types.ts`, `src/reimagined/sim/engine.ts`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/LoadoutPanel.tsx`,
`src/reimagined/components/WorkbenchPanel.tsx`, and route/loadout tests.

Proof: crossing a breakpoint changes an inspectable route/refinery behavior;
the UI names the next breakpoint and the sim result matches the preview.

Kill criteria: breakpoints are only disguised multiplier bumps or create
compulsive near-threshold prompting.

### SLS-3: Tuning Of The Works Specialization Board

Player outcome: after enough route/ascent proof, the player can specialize the
machine toward a few readable WTA-native priorities and see how that changes the
next cycle.

In scope: small reversible axis set, explicit effect text, delta preview,
respec/retune guardrail, persistence through Major Expedition, and route/ascent
summary attribution.

Out of scope: Stones of Time names/formulas, trap allocations, massive icon
boards, hidden optimal templates, or mandatory external guides.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/engine.ts`, `src/reimagined/sim/ascension.ts`,
`src/reimagined/components/AscendPanel.tsx`,
`src/reimagined/components/StatsPanel.tsx`, and sim/ascent tests.

Proof: two tuning choices create different best uses for routes, Workbench, or
Refinery; changing tuning is understandable and does not brick a run.

Kill criteria: tuning becomes flat account power or a guide-only build tree.

### SLS-4: Current Works State And Return Autopsy

Player outcome: a player can tell what the machine is currently doing, what
just paid, what clogged, and which next action is actually meaningful.

In scope: Current Works State summary, route-return autopsy fields, anomaly and
breakpoint attribution, bottleneck labels, automation contribution, and sparse
next-value guidance.

Out of scope: badge carpet, chore checklist, future-system teasers, shame copy,
or duplicating every Stats panel detail.

Likely files/systems: `src/reimagined/components/StatsPanel.tsx`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/OfflineModal.tsx`,
`src/reimagined/components/Tabs.tsx`, `src/reimagined/sim/engine.ts`, and
existing summary/proof tests.

Proof: after a route return or offline settlement, the summary reconciles with
sim state and identifies the main source, bottleneck, and next useful threshold.

Kill criteria: the surface becomes a noisy checklist or tells the player to
service timers instead of explaining the sim.

### IDR-1: Persistent Operator Mastery

Player outcome: repeated route and Workbench success leaves a permanent,
specific improvement that attacks a known bottleneck in later cycles.

In scope: mastery XP/source tracking for a small number of route or Workbench
families, bounded mastery effect, reset persistence, and route-return/ascent
summary attribution.

Out of scope: chemistry mastery, universal production multipliers, combat stats,
or runaway account power.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/engine.ts`, `src/reimagined/sim/workbench.ts`,
`src/reimagined/components/RoutePanel.tsx`,
`src/reimagined/components/WorkbenchPanel.tsx`,
`src/reimagined/components/AscendPanel.tsx`, and sim/workbench tests.

Proof: mastery improves one specific bottleneck without invalidating first-cycle
pacing or making all routes feel the same; summaries explain the source.

Kill criteria: mastery becomes a flat account multiplier with no decision value.

### IDR-2: Route-Frame Allocation Presets

Player outcome: a player can build a compact route frame by assigning limited
capacity across gear, Charge, Cog reserve, Workbench attention, or route purpose,
then reuse it without cryptic setup.

In scope: finite allocation slots, readable preset save/apply controls, clear
leftover/default behavior, and route-return contribution text.

Out of scope: raw vector strings, hidden optimal templates, mandatory scripting,
or random loadout rarity.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/save.ts`, `src/reimagined/components/LoadoutPanel.tsx`,
`src/reimagined/components/RoutePanel.tsx`, `src/reimagined/sim/engine.ts`,
and loadout/route tests.

Proof: two presets produce different best use cases and their deltas are visible
before dispatch; existing saves migrate cleanly.

Kill criteria: presets become homework before route depth justifies them.

### IDR-3: Charge-Stressed Calibration Mode

Player outcome: one optional alternate-state route/refinery mode changes the
rules for a short cycle, weakens output at first, then improves as the player
stabilizes it and cashes out clearly on exit.

In scope: sim-owned mode state, visible penalty, softening/stabilization rule,
exit payout, no hard per-run cap, and route/offline summary disclosure.

Out of scope: Freeze/Ice naming, active-only progress, hard-cap loops, daily
cadence, or required mode maintenance.

Likely files/systems: `src/reimagined/sim/types.ts`,
`src/reimagined/sim/engine.ts`, `src/reimagined/sim/offline.ts`,
`src/reimagined/components/RefineryPanel.tsx`,
`src/reimagined/components/WorkbenchPanel.tsx`,
`src/reimagined/components/OfflineModal.tsx`, and focused sim tests.

Proof: mode changes the optimal action for one cycle, can be ignored without
stalling baseline progress, and summary math reconciles with sim state.

Kill criteria: the mode becomes black-ice-style maintenance labor.

### IDR-4: Codex Bottleneck Roadmap

Player outcome: a returning player can immediately see the current bottleneck,
next unlock, and why the highlighted panel matters.

In scope: in-client Codex/Unlockables or Stats roadmap, next threshold, current
bottleneck, sparse navigation emphasis, collapsible details, and exact source
references for important formulas.

Out of scope: tutorial bloat, Discord/wiki dependence, constant badges, or
future-layer teasers that are not implemented.

Likely files/systems: `src/reimagined/sim/engine.ts`,
`src/reimagined/components/StatsPanel.tsx`, `src/reimagined/components/Tabs.tsx`,
`src/reimagined/components/NextActionBar.tsx` if present, route/workbench panels,
and first-cycle cleanup tests.

Proof: after a break, the player can identify the current bottleneck and next
useful action from in-game surfaces alone.

Kill criteria: roadmap becomes a noisy checklist or promises systems that do
not exist.

## Current Next Step

The 2026-05-26 full game-map lock is now locally implemented through the
repo-doable proof layer: first-cycle telemetry, route registry/topology/autopsy,
Major Expedition ceremony, Route Memory primer, second-run comparison,
automation audit/reserves/stop conditions, inventory pressure/auto-salvage spec,
two route expansions, Gearwell state checklist, Conditions/Seals, Watershed,
and the Above Engine BigNumber spike.

Keep the current runtime labeled as prototype-compressed until a later
full-game tuning pass deliberately stretches the first Major Expedition to
60-120 minutes. The current local build proves the systems and contracts; it
does not yet prove final full-game pacing or human fun.

All currently identified repo-doable full-map items are implemented through the
narrow Echo reward. Do not implement full cycle scripting/automator or claim
NGU-tier endless depth until external playtest evidence and later content
density justify that layer.

External validation remains stronger than internal harnesses. Public/live-link
smoke, real human closed-beta playtest evidence, and high-volume surrogate
first-cycle friction should continue to override roadmap confidence when they
find concrete comprehension or pacing failures.
