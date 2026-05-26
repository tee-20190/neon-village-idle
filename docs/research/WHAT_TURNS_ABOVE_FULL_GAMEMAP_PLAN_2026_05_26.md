# What Turns Above — Full Game Map and Competitive Idle Implementation Plan

## 0. Design thesis

**What Turns Above should become a vertical, cozy, NGU-depth optimizer where the map itself is a machine.** The player is not merely buying bigger numbers; they are proving routes, recovering equipment, tuning the Workbench, compressing earlier chores into permanent memory, and watching the Gearwell physically change as proof accumulates.

The competitive target is not to out-menu NGU, FAPI, Realm Grinder, or Antimatter Dimensions. It is to combine their strongest retention patterns while avoiding their common churn causes:

- Use **Cookie Clicker / AdVenture Capitalist clarity**: obvious first verb, visible next threshold, clean purchase pressure.
- Use **Antimatter Dimensions / Trimps reset compression**: each reset makes the old run shorter and changes the optimization problem.
- Use **NGU / FAPI preservation density**: many actions matter later, but only after the player understands why.
- Use **Cell to Singularity presentation**: world/state change is reward, not decoration.
- Use **Realm Grinder constrained drafting**: route directives, Works Posture, loadouts, rigs, and later conditions should create build identity without an unreadable wiki trap.
- Avoid **late-game guide dependence, inventory clutter, calendar obligation, solved chore loops, and feature sprawl**.

## 1. Current repo diagnosis

The current prototype already has the correct spine:

- Browser-based What Turns Above, codename Neon Village Idle.
- React optimizer surface with a Gearwell SVG stage.
- Manual Hand Crank, Scrap, early Power, Fixer jobs, upgrades, drops, equipment, loadout frames.
- Routes, Height, Insight, Workshop projects, global rig frames.
- Refinery, Light, Charge, Cogs, Major Expedition prestige, perks, offline progress, save migration, settings, and Stats.

Implementation is centered in `src/reimagined/`, with a pure TypeScript simulation core under `src/reimagined/sim/`. That is the right architecture. Keep the sim authoritative; do not move progression truth into React.

Current sim content has:

- 5 jobs: Pick Scrap, Hot Salvage, Vent Run, Deep Haul, Cathedral Route.
- 11 upgrades, including Fixer slot, Hand Crank, Scrap/Power multipliers, duration cut, drop rate, refinery rate, route speed, route payload, soft-cap and charge upgrades.
- 2 refinery recipes: Scrap → Power and Power → Light.
- 6 routes: Sump Salvage Dive, Pressure Drain, Gear Stair Survey, Switchback Relay, Riser Echo Run, Crown Intake Sounding.
- 4 route directives: Survey, Material Haul, Route Proof, Expedition Prep.
- 6 Workshop projects.
- Route readiness, route breakpoints, rig rewards, loadout memory, Workbench calibration, Works Ledger, Rail XP, Residue, Atlas clues, offline progress, Major Expedition reset, Route Conditions/Seals, Watershed proof, and an isolated Above Engine BigNumber proof.

The main weakness is not absence of a spine. It is that the current spine is still a **prototype-compressed first-cycle build**, not a tuned long-game competitive map. The 2026-05-26 local implementation pass expands the grammar in repo-doable form, but first-cycle pacing, public-link proof, and human fun still need external validation before the map can be treated as production-ready.

## 1.1 Local implementation status — 2026-05-26

The imported plan has now been implemented locally through its repo-doable proof layer:

- Phase 0 telemetry: `scripts/first-cycle-proof.ts` exports `test-results/first-cycle-proof/latest/telemetry.json` and labels current pacing as prototype-compressed.
- Phase 1 route intel: route registry fields, topology, route-return autopsy, first-clear hooks, and Major Expedition ceremony are implemented from sim state.
- Phase 2 memory: three Route Memory primer choices and second-run comparison are implemented.
- Phase 3 automation: audit rows, max-rate Refinery reserves, Route Loop fallback modes, and stop conditions are implemented.
- Phase 4 route expansion: Pressure Drain and Switchback Relay add one post-proof Sump route and one post-proof Gear route.
- Phase 5 Conditions/Seals: five starter Conditions mutate actual route/manual/resource behavior and award durable Seals.
- Phase 6 Watershed: second-prestige proof exists with requirements, reset contract, preserved identity, proof marks, and early-route compression.
- Phase 7 Above Engine proof: resources can be wrapped as mantissa/exponent values and tested at `1e420` scale after Watershed without JSON overflow; a narrow Echo reward now files from Watershed proof and compresses tier 1-2 route openers.

Still not claimed:

- Final 60-120 minute first-Major-Expedition pacing.
- 12-16 route EA content density.
- Full Echo reward economy beyond the narrow route-compression reward.
- Whole-cycle scripting/automator.
- Deployed public URL proof, human playtest proof, final assets, or Steam EA readiness.

## 2. Full game map: the vertical Gearwell

The map is a vertical machine, not a conventional walking world. Every tier is a district in the Gearwell. Every district introduces one new pressure, one new route family, one new permanent memory, and one visual change.

| Band | Player time target | Map tier | Core unlock | What the player learns | Reset/persistence role |
|---|---:|---|---|---|---|
| 0 | 0–5 min | The Works | Hand Crank, first Fixer, Pick Scrap | “Touch machine → resource → hire help.” | No prestige yet. Teach clarity. |
| 1 | 5–20 min | Sump Works | First route, first drop, first rig | Routes are timed expeditions that bring proof, not just loot. | Route returns start Ledger evidence. |
| 2 | 20–75 min | Gear Stair | Refinery, Light, Charge, Workshop | Conversion lattice: Scrap → Power → Light → Charge; routes unlock projects. | Prepares first Major Expedition. |
| 3 | 60–120 min | Riser Vents | First Major Expedition | Cash in Charge + route proof; keep Cogs, gear, rigs, memory. | Major Expedition becomes first reset compression. |
| 4 | 2–6 hr | Remembered Works | Route Memory primer, Cogs, first automation | The second run should feel shorter because the village remembers. | Cogs/perks/Residue/Rail XP reduce rebuild pain. |
| 5 | 6–20 hr | Crown Intake | Route directives matter; route feed chains; stronger loadout identity | Builds diverge: material haul, proof, prep, pressure, route kit. | Permanent route mastery and route family memory. |
| 6 | 20–60 hr | Rainline Stations | Companions/crew identities, Conditions, first Seals | Routes can mutate under conditions; completion grants durable relief. | Challenge rewards unlock automation slots and route compression. |
| 7 | 60–150 hr | Watershed | Second prestige layer | Reset a larger board, keep deeper identity: Archive, Seals, companions, high-tier rigs. | Reclassifies the game from first climb to chapter routing. |
| 8 | 150+ hr | Above Engine | Automator, high-ceiling number model, late route scripting | The player writes routines and optimizes whole cycles. | Endgame becomes route-build scripting, not manual chore repetition. |

## 3. Resource map

### Current resources: keep and clarify

| Resource | Role | Keep? | Rule |
|---|---|---:|---|
| Scrap | Base material / early buy pressure | Yes | Always visible; never becomes irrelevant. |
| Power | Job output and conversion bridge | Yes | First “machine wakes up” resource. |
| Light | Refinery output, route unlock pressure, soft-cap teaching | Yes | Should be the first explicit soft-cap lesson. |
| Charge | Expedition pressure | Yes | The reset-readiness resource. |
| Height | Route proof of vertical progress | Yes | Prestige scale and map-unlock proof. |
| Insight | Route proof / project unlock proof | Yes | Strategic unlock currency, not raw production. |
| Cogs | Major Expedition permanent perk currency | Yes | First prestige budget. |
| Turns Above | Permanent run compression scaler | Yes | The name-bearing power curve. |

### Future resources: add only at chapter boundaries

| Resource | Unlock | Purpose | Anti-sprawl rule |
|---|---|---|---|
| Rail XP | After first Major Expedition | Tiny permanent route duration trim | Already exists; keep bounded. |
| Residue | After first Major Expedition | Capped starter buffer from overflow | No claim button, no daily timer. |
| Signal Fragments | Workbench / Atlas | Reveal formulas, route conditions, lore nodes | Not a second currency store. Use for understanding and automation presets. |
| Seals | Challenge Conditions | Permanent challenge rewards and automation permissions | Each Seal must unlock a concrete relief or build option. |
| Echoes | Watershed+ | Second-prestige build identity | Add only after BigNumber/scale proof. |

## 4. Route map expansion

The current 4 routes are enough for the first-cycle prototype. Competitive depth requires expanding to roughly **4 route families × 4 routes each**, but only after first-cycle readability is proven.

### Route families

| Family | Current anchor | Future identity | Primary resources | Strategic question |
|---|---|---|---|---|
| Sump Works | Sump Salvage Dive | Cheap proof, starter compression, residue | Scrap, Power, early Height | Do I farm stable short loops or push upward? |
| Gear Stair | Gear Stair Survey | Route speed, charge setup, project station unlocks | Power, Charge, Height | Do I spend Power on Light/Charge or launch another route? |
| Riser Vents | Riser Echo Run | Light pressure, route feed chains, Workbench signals | Light, Charge, Insight | Do I tune this route actively for a better return? |
| Crown Intake | Crown Intake Sounding | High proof, challenge prep, higher-tier rigs | Charge, Height, Insight, Cogs | Do I greed before Major Expedition or cash out? |

### Route template

Every route should have these fields in data, not scattered UI copy:

```ts
interface RouteMapNode {
  id: string;
  family: RouteFamilyId;
  tier: number;
  unlock: CostOrProof;
  launchCost: Partial<Resources>;
  baseDurationMs: number;
  baseReward: Partial<Resources>;
  firstClearDrop?: EquipmentSeed;
  firstClearRig?: RigId;
  firstClearProjectHook?: string;
  nextRouteHint: string;
  bottleneckText: string;
  visualStateHook: string;
}
```

### Candidate route map

| Tier | Route | Unlock | Reward identity | First-clear payoff |
|---:|---|---|---|---|
| 1 | Sump Salvage Dive | Power 4 | Height + Insight starter proof | Salvage Sense + Coil Basket |
| 1 | Pressure Drain | 2 Sump returns | Scrap/Power recovery, Sump mastery | Pressure gauge visual state |
| 1 | Black Sluice | Sump mastery 2 | Residue primer, route reserve | Residue clue |
| 1 | Drain Choir | First Expedition | Faster second-run Sump setup | Auto-patrol recipe hint |
| 2 | Gear Stair Survey | Height 10 | Charge + Height | Stair Compass |
| 2 | Switchback Relay | Gear return 2 | Route speed and feed chain | Route Loop project hook |
| 2 | Meridian Teeth | Charge 120 | Gear-to-Riser feed | Rig frame B primer |
| 2 | Clock Choir Ledge | First Expedition | Automation proof | Preferred-route script slot |
| 3 | Riser Echo Run | Insight 7 | Charge surge + Insight | Arc Lamp Cage |
| 3 | Chimney Mirror | Light 80 | Light/Charge balance | Workbench signal decode |
| 3 | Rainline Vent Crown | Rail level 2 | Signal fragments | Atlas clue expansion |
| 3 | Aural Intake | Condition unlock | Challenge prep | First Seal preview |
| 4 | Crown Intake Sounding | Light 120 | High proof + expedition readiness | Veil Gyroscope |
| 4 | Bell Loom Bridge | Crown return 2 | Readiness stacks | Crown visual state |
| 4 | White Gear Vestibule | Charge 600 | Greed-before-reset route | Crown Sextant-style rig |
| 4 | Above Gate | Watershed prep | Transition to second prestige | Watershed ceremony unlock |

## 5. Core systems to build

### 5.1 Route intelligence and autopsy

Every route card should answer:

1. What does this route cost?
2. What does it return?
3. What system will it unlock or improve?
4. What is the bottleneck?
5. What changed after the last return?
6. What will one more return do?

This is the main defense against Realm Grinder / NGU / Trimps guide dependence.

### 5.2 Equipment, rigs, and loadouts

Current equipment slots are good: Tool, Mod, Token for Fixers; Lamp, Press, Compass for rigs. Expand as follows:

- Add route-family tags: Sump, Gear, Riser, Crown, Workbench, Expedition.
- Add set bonuses at 2/3 and 3/3 pieces, but keep them readable.
- Add salvage/fuse only after inventory starts to hurt.
- Add Auto-Salvage rules as earned relief.
- Add a Collection Archive so duplicate trash still advances something small.

Rules:

- No item should require a wiki to understand.
- Gear should create route choices, not universal BiS forever.
- Loadout compare must show before/after route duration and reward.
- First-clear route rewards should be authored and memorable; RNG fills the tail.

### 5.3 Workbench active layer

The Workbench should be the optional active skill layer, not a required chore.

- During an active route, the player can run 1–3 calibrations.
- Good calibration gives speed, quality, choice, preview, stability, or mastery.
- Mastery unlocks presets and automation rules.
- Late game allows scripted calibration rules.
- Idle completion still works if the player ignores the Workbench.

This gives Tap Ninja / Idle Slayer-style active texture without making the game “not really idle.”

### 5.4 Major Expedition reset

Major Expedition is the first prestige. It should remain the identity spine.

Kept:

- Cogs
- Perks
- Turns Above
- Gear and rigs
- Workshop projects, where appropriate
- Route Memory
- Workbench mastery
- Rail XP
- Residue
- Atlas clues

Reset:

- Scrap, Power, Light, Charge, Height, Insight
- Current jobs
- Current route
- Most cycle upgrades
- Non-certified route state

Converted:

- Charge + Height + Insight → Cogs and Turns Above
- Overflow → capped Residue
- Route proof → Rail XP / route mastery / Atlas clue state

The reset screen should always show “Kept / Reset / Converted / Newly Easier / Next Cycle Effect.”

### 5.5 Route Memory primer

After the first Major Expedition, do not open a giant tree. Offer three small choices:

| Primer | Effect | Emotional role |
|---|---|---|
| Remembered Hands | First Fixer starts with a partial job-speed/loadout memory | “The machine remembers routine work.” |
| Remembered Route | One selected route starts with cost/duration compression | “My best path matters.” |
| Remembered Light | Early refinery/Light setup starts smoother | “The conversion chain is less painful.” |

Then expand these into a proper memory grid later.

### 5.6 Earned automation

Automation should be pain relief earned after the player understands the pain.

| Automation | Unlock | What it should relieve | Avoid |
|---|---|---|---|
| Auto-Patrol | First Major Expedition | Re-dispatch fixers | Do not make first 15 minutes autoplay. |
| Auto-Refinery | Pumphouse Clock / Expedition 1 | Manual allocation babysitting | Do not consume route launch reserves. |
| Route Loop | Coil Ledger | Repeating affordable preferred route | Must climb to best affordable route, not trap on starter. |
| Auto-Loadout | Automation perk / route memory | Reapplying saved kit | Must show applied deltas. |
| Workbench Rules | Puzzle mastery | Repeating calibration presets | Must require player-authored preset first. |
| Auto-Salvage | Inventory pain threshold | Trash cleanup | Must not delete new/unique items silently. |
| Cycle Script | Watershed / Above | Whole-run repeat routing | Late-game only; visible dry-run preview required. |

### 5.7 Challenge Conditions and Seals

After the player has stable automation, add challenges as **Conditions** on routes or cycles. Conditions should change how the route is solved and reward permanent relief.

Examples:

| Condition | Rule | Reward |
|---|---|---|
| Blackout | Light production heavily reduced | +1 Light soft-cap tier or a Light automation rule |
| No Crank | Manual crank disabled | Stronger Auto-Patrol starter rule |
| Heavy Gear | Route costs higher, but equipment effects doubled | Gear set slot / compare UI upgrade |
| Static Crown | Workbench signals unstable | Workbench preset slot / stability memory |
| Narrow Rail | Only one route family available | Route Loop scripting slot |
| Flooded Sump | Sump costs rise after repeats | Sump mastery cap +1 or residue efficiency |

Challenge UI must include a readiness estimate, expected time, and reward. Never make the player guess through external guides.

### 5.8 Second prestige: Watershed

Watershed is the chapter reset. It should arrive after the player has completed several Major Expeditions and route Conditions.

Purpose:

- Reset more of the route board.
- Preserve Cogs, Turns, route records, Workbench mastery, Seals, core gear collection, and Atlas proof.
- Grant Echoes or another second-layer currency only after BigNumber/high-ceiling proof.
- Unlock deeper route variants and cycle scripting.

Watershed should not be “Major Expedition but bigger.” It should change the map: the Gearwell opens another vertical face, previous routes become compressed/opening moves, and Conditions become normal build modifiers.

## 6. Living Gearwell presentation plan

The world must be the UI. Every major state should alter the Gearwell stage:

| State change | Required visual result |
|---|---|
| First route unlocked | A route spine/stair lights up. |
| Route active | Crew marker moves upward; timer visible on the map. |
| Route returned | Stamp/manifest appears; reward bundles travel back to Works. |
| First rig found | Physical socket fills on the stage. |
| Project built | Permanent mechanical plate, lamp, rail, gauge, or hatch appears. |
| Light soft-cap reached | Lattice brightness hits visible pressure state. |
| Charge ready | Crown/upper chamber visibly hums. |
| Major Expedition completed | New scar/mark remains on Gearwell. |
| Route Memory built | Previous route marks persist after reset. |
| Condition completed | Seal appears on route family node. |
| Watershed | A new map layer opens, not just a new tab. |

Walking can remain optional flavor. The critical hook is **living dashboard + vertical mystery**.

## 7. UX anti-churn requirements

For every system, ship the explainer with the mechanic:

- **Next action bar**: one canonical sim-derived objective.
- **Bottleneck autopsy**: “You are waiting on X because Y.”
- **One-more preview**: what one more route/reset/buy would change.
- **Before/after compare**: equipment, routes, projects, automation, reset.
- **Persistence contract**: every reset screen must show kept/reset/converted.
- **Formula disclosures**: readable, compact, in-game. No wiki-required hidden breakpoints.
- **Quiet mode / reduced motion**: already exists; keep respecting it.
- **No chore dailies in EA**: avoid calendar pressure until the core game retains without it.

## 8. Economy and balance plan

### Early formula families

- Job yields: base × additive/multiplicative loadout/perk modifiers.
- Upgrade costs: geometric; current baseCost × growth^owned is fine.
- Route rewards: base reward × route payload × directive × loadout × calibration × posture.
- Light: soft-cap ladder with explicit retained ratios.
- Major Expedition: Charge + Height + Insight bands → Cogs / Turns.
- Residue: capped overflow starter resources.
- Rail XP: capped micro-duration relief.

### Long-game scaling

Before claiming NGU-tier depth, implement a high-ceiling number proof:

- Option A: Decimal/BigNumber library migration for `Resources`.
- Option B: layered mantissa/exponent wrapper only for resources, with ordinary numbers for UI timers/progress.
- Option C: finite banded prestige if BigNumber feels wrong, but then do not market “NGU-tier endless ascension.”

Recommendation: prototype BigNumber in a branch with only Resources and Cost math first. Do not refactor the entire game until the proof shows tests, formatting, save migration, and balance sim still work.

### Time targets

| Beat | Target |
|---|---:|
| First manual payoff | < 10 seconds |
| First Fixer | 1–3 minutes |
| First route launch | 8–15 minutes |
| First route return | 10–25 minutes |
| Refinery understood | 20–40 minutes |
| First Major Expedition | 60–120 minutes for full build; shorter only for demo/prototype mode |
| Second Major Expedition | 35–65% faster than first |
| First earned automation | Immediately after first Expedition or first route memory choice |
| First Condition | 4–8 hours |
| First Watershed | 20–60 hours |

## 9. Implementation roadmap

### Phase 0 — Current-state lock and telemetry

Goal: stop designing from vibes. Measure the current first cycle.

Build:

- Dev telemetry export: objective transitions, route launches/returns, idle time, manual clicks, automation toggles, reset readiness.
- First-session playtest packet: 15 / 60 / 120 minute script.
- Balance sim output for first and second Major Expedition.
- A “first cycle mode” seed that can be replayed deterministically.

Files likely touched:

- `src/reimagined/sim/engine.ts`
- `src/reimagined/sim/diagnostics.ts`
- `src/reimagined/sim/offline.ts`
- `scripts/first-cycle-proof.ts`
- `scripts/balance-sim.ts`

Acceptance:

- Player always knows the next action.
- First route, refinery, charge, and Major Expedition are understood without external docs.
- First reset screen teaches what is kept, reset, converted, and newly easier.

### Phase 1 — Route Intel + Major Expedition ceremony

Goal: make the first climb feel authored.

Build:

- Route return autopsy panel as a first-class surface.
- Route topology mini-map.
- First-clear route intel with next unlock / project / route hint.
- Major Expedition departure and return ceremony.
- Better stage events for route returned and expedition complete.

Acceptance:

- The player can explain why routes matter before pressing reset.
- The first Major Expedition feels like a climax, not a spreadsheet button.

### Phase 2 — Route Memory primer + second-run compression

Goal: make the second run prove the game’s promise.

Build:

- Three first-memory choices.
- Explicit “this run is easier because…” summary.
- Route memory applied to one route family.
- Side-by-side first-run vs second-run recovery metrics.

Acceptance:

- Second Major Expedition is materially faster.
- The player sees exactly what was remembered.

### Phase 3 — Earned automation

Goal: reduce babysitting only after it has been taught.

Build:

- Auto-Patrol v2.
- Auto-Refinery reserve controls.
- Route Loop configuration: preferred route, best-affordable, stop conditions.
- Auto-Loadout behind first automation perk.
- Workbench presets and automation rules behind mastery.
- Automation status panel: what fired, why, and what it preserved.

Acceptance:

- Post-prestige manual action count drops meaningfully.
- Automation does not hide progression truth.

### Phase 4 — Route map expansion

Goal: grow content density without tab sprawl.

Build:

- Add second route per family, then third, then fourth.
- Route feed chains between adjacent families.
- New first-clear rigs and authored drops.
- Project hooks per new district.
- Stage visuals per route family.

Acceptance:

- Each route has a unique reason to exist.
- No new route is “same reward, bigger number.”

### Phase 5 — Challenge Conditions + Seals

Goal: add strategic variety and permanent relief.

Build:

- Condition framework in sim.
- 5 starter conditions.
- Seal rewards: automation slots, route compression, soft-cap lifts, or Workbench persistence.
- Challenge readiness forecast.

Acceptance:

- Conditions create build changes, not just slower runs.
- Rewards are desirable but not mandatory chores.

### Phase 6 — Watershed chapter reset

Goal: prove the second prestige layer.

Build:

- Watershed requirements: route family proof + Seals + Major Expedition count.
- Watershed reset contract.
- Echoes / second-layer currency only if BigNumber proof is ready.
- New visual map layer.
- New route variants after Watershed.

Acceptance:

- Watershed changes the optimization problem.
- The early game is heavily compressed after Watershed.

### Phase 7 — Above Engine / Automator / high-ceiling proof

Goal: compete with NGU / AD / Trimps depth.

Build:

- BigNumber/Decimal resource path if Phase 6 validated it.
- Cycle scripting / automator.
- Route plan dry-run preview.
- Late-game build templates.
- Archive records that expose formulas and historical run improvements.

Acceptance:

- Late game is playable in-client without spreadsheets.
- The automator is understandable, testable, and does not require a coding background.

## 10. Content budgets for EA

Minimum EA target:

- 12–16 routes.
- 4 route families.
- 12–18 projects.
- 24–36 equipment items.
- 8–12 rigs.
- 8–12 route memory / perk choices.
- 5–8 Conditions.
- 1 full prestige layer and a preview/proof of second prestige.
- 10–15 hours of meaningful content before repeat grind dominates.

Do not add all of this before the first-cycle proof. Add it after the loop is readable.

## 11. Competitor response matrix

| Competitor lesson | What Turns Above implementation | Mistake to avoid |
|---|---|---|
| Cookie Clicker clarity | Always visible next objective and next threshold | Hidden math and idle dead air |
| AdVenture Capitalist polish | Progress bars, obvious affordance, fast early relief | Shallow reskins of same loop |
| Antimatter Dimensions reset compression | Major Expedition, Watershed, Automator | Late routing that requires guides |
| NGU Idle earned automation | Pain first, relief later via Cogs/Seals/projects | Inventory clutter and calc dependence |
| FAPI preservation density | Cogs, route memory, residue, rail XP, companions | Chore stack and solved planner reliance |
| Cell to Singularity presentation | Gearwell reacts visually to every sim proof | Pretty wrapper over thin decisions |
| Trimps constrained planning | Route costs, timing, conditions, loadout routing | Babysitting-heavy early loops |
| Realm Grinder draft depth | Works Posture, directives, loadout/rig templates | UI icon soup and wiki unlocks |
| Leaf Blower breadth | Many pivots inside one map grammar | Content debt from too many shops |
| Idle Slayer / Tap Ninja active texture | Optional crank and Workbench skill bursts | “Not really idle” optimal play |
| Idle Cave Miner conversion lattice | Scrap→Power→Light→Charge→proof chain | Forge-style timer wall without choices |
| Idle Research recontextualized bottlenecks | Same graph, new pressure at each tier | Confusing explanations and unfinished scaffolds |
| Evolve route identity | District/family traits matter | Slow cap babysitting |

## 12. Immediate backlog: next 15 tickets

1. Add telemetry export for first-cycle playtest.
2. Reconcile first-cycle pacing target: prototype/demo vs full-game 60–120 minute first Major Expedition.
3. Add route node registry fields: tier, family, bottleneck, visual hook, next unlock, first-clear project hook.
4. Add Route Topology panel summary inside Routes, not a new tab.
5. Upgrade route return autopsy to the default post-return surface.
6. Add Major Expedition ceremony state machine: ready → departing → above → returned → memory mark.
7. Add first memory primer choices after first Major Expedition.
8. Add second-run comparison report.
9. Add automation audit panel: what is automated, why unlocked, last fired, next stop condition.
10. Add Auto-Refinery reserve UI.
11. Add Route Loop stop conditions and best-affordable fallback display.
12. Add inventory pressure tests and auto-salvage design spec.
13. Add BigNumber spike branch for Resources only.
14. Add 2 additional route nodes after first-cycle proof, one Sump and one Gear, with first-clear authored rewards.
15. Add visual Gearwell state checklist: every major route/project/reset must have a derived stage mark.

## 13. Final rule

Do not add systems because the competitor games have them. Add systems only when they deepen one of the existing WTA verbs:

- crank / repair
- dispatch / route
- refine / charge
- calibrate / tune
- remember / compress
- ascend / reveal

If a feature does not strengthen one of those verbs, it is probably content debt.
