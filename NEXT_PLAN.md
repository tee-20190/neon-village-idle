> Historical legacy-runtime record. For the current React prototype, start with
> [README](README.md) and the [development index](docs/INDEX.md).
> This file does not define the active work queue or current verification.

# Next Plan

The next plan is not "add more stuff." The current slice already has a village,
idle loop, expeditions, village projects, save/load, offline progress, and a
major expedition reset. The next slice should make that loop unmistakable,
then deepen only the systems that already carry the game.

## Thesis

First run, first major expedition, and first return should teach the whole game:

1. Home changes because expedition finds become civic projects.
2. The world beyond the rainline is larger and more dangerous than the hub.
3. Optimization matters because better systems make later expeditions smoother.

The game should now be developed by success criteria, not feature checklists.
A slice is done when the observable player/sim outcome is true, not when a list
of systems has been added.

## Corrected Slice Order

Do not build "Milestone 0.3" as one additive feature bundle. Split it by the
outcome each slice must prove:

- Slice 0.3A: objective clarity plus balance sim. Complete.
- Slice 0.3B: route intel plus major expedition ceremony. Queued.
- Slice 0.3C: route memory primer UX. Queued.
- Slice 0.4: earned automation UI. Queued.
- Slice 0.5: walking layer audit. Complete.
- Slice 0.6: Watershed Ceremony system. Complete.

`docs/STEAM_VISION.md` is the canonical strategic doc for phase ordering.
The user is gameplanning Phase 1 content density externally. Do not open new
feature slices until that planning lands and the user assigns the next slice.

Immediate success criterion:

> The default balance sim reaches first prestige in 60-120 minutes, and the
> single objective HUD always points to the next concrete action.

## Guardrails

- Do not add combat, equipment, more NPCs, a large map, backend features, or new
  progression layers.
- Do not add routes unless the existing first-run route chain is readable and
  the new route directly clarifies prestige or project progression.
- Do not add new resources unless an existing resource is doing too many jobs.
- Do not move progression truth into React or Phaser. Sim remains authoritative.
- Do not add a separate Agenda system. `getRunObjective` is the one canonical
  guidance selector for now.
- Do not add broad automation until the first-return loop proves why automation
  matters. Automation should reduce second-run babysitting, not replace the
  early game.
- Do not build a larger Rainline Map or longer civic chains until the walking
  layer audit answers whether walking is earning its keep.
- Preserve save compatibility for any state-shape change.

## Must Wait For 0.3B Or Later

Do not include these in the current Slice 0.3A assignment:

- Route intel rewrite.
- Major Expedition ceremony rewrite.
- Departure/return animation.
- New Memory Primer design.
- Earned automation.
- Signal Archive.
- Rainline Map.
- Civic project chains.
- Walking layer audit.
- New NPCs.
- Combat or equipment.
- Backend, cloud, or account work.

For now, the assignment is narrower and more important: make the first run
legible, make the objective strip actually actionable, and make the balance sim
prove the player reaches the first Major Expedition on time.

## Slice 0.3A: Objective Clarity And Balance Sim

Status: complete. The objective strip is driven by `getRunObjective`, and the
balance sim proves first Major Expedition pacing in the 60-120 minute target.

Goal: prove the first run is legible and paced before adding more content or
systems.

Work:

- Add a compact run objective strip derived from `getRunObjective`, not
  hand-authored UI state. It should point to the next meaningful action without
  hiding the rest of the game.
- Use `npm run balance:sim` to identify the current time-to-prestige, route
  repetition, and idle waiting problems before changing formulas.
- Tune only existing route costs, rewards, project costs, conversion rates, and
  prestige requirements until the default sim lands in the target range.
- Keep deterministic tests aligned with the intended first-run arc.
- After tuning, verify offline progress and active expedition completion still
  follow the same sim path.

Success criteria:

- The default balance sim reaches first prestige in 60-120 minutes.
- The single objective HUD always points to the next concrete action.
- The objective source remains `getRunObjective` in the simulation layer.
- No first-run panel asks the player to infer the core loop from scattered
  flavor text.

Deferred visual/UI polish:

- Do not make generated assets a dependency for Slice 0.3A.
- Later, GPT Image 2 / Veo 3 could help with tiny route-card thumbnails for
  Market Alley, Flooded Server Farm, Canal Relay Rooftops, Neon Drain
  Switchyard, and Old Arcology Door.
- Later polish could also include a soft-neon infrastructure-styled `Next
  Commons Step` HUD badge, small project-state icons for Skylights, Beacon,
  Switchyard Map, and Archive, and a short looping Lantern Gate return/dispatch
  motion for Slice 0.3B ceremony.
- These are polish and attachment tools. They wait until the first-run path is
  mechanically clear.

## Slice 0.3B: Route Intel And Major Expedition Ceremony

Status: queued.

Goal: make route clears and the first major expedition feel authored, legible,
and worth returning from.

Work:

- Rewrite the first-run panel copy around a single chain: grow biomass, craft
  supplies, send Market Alley crews, spend finds on the Project Board, prepare
  the major expedition.
- Make the Project Board explain which projects are home upgrades, route
  unlocks, or major-expedition prep.
- Make the prestige panel read like a departure plan: readiness paths, reward,
  reset list, and what permanently improves the next run.
- Tighten route first-clear intel so each route points to the next route,
  project, archive idea, or major expedition implication.
- Add departure/return notifications that make the major expedition feel like a
  ceremony, not a reset button.

Success criteria:

- The player can tell why expedition rewards matter before the first prestige.
- The player can tell what resets and what persists before pressing the major
  expedition button.
- First-clear intel gives routes a reason beyond raw resource farming.

## Slice 0.3C: Route Memory Primer

Status: queued.

Goal: the first return should teach that route memory is permanent practical
knowledge, not a generic percentage currency.

Work:

- Keep route memory purchases small and tutorial-like.
- Make each primer choice improve second-run recovery in a visible way.
- Preserve save/load behavior and old-save defaults.
- Use the balance sim to compare first-run and post-prestige recovery.

Success criteria:

- The player can spend first route memory without opening a giant tree.
- At least one primer choice makes the second run measurably smoother.
- The UI explains what was remembered and why it matters.

## Milestone 2: Make Home React To Working Systems

Goal: village changes should prove that the Project Board matters.

Work:

- Audit existing village visual tiers against the four current projects.
- Make each completed project produce one visible village change and one clear
  feed/Miri acknowledgement.
- Keep the changes derived from `GameState` through `getVillageVisualState`.
- Avoid adding extra buildings; use the current Glowhouse, Solder Nook, Lantern
  Gate, Project Board, route markers, lighting, and ambient details.

Success criteria:

- Completing a project changes both numbers and the village presentation.
- The walking layer feels like home reacting to sim progress, not a separate
  minigame.

## Slice 0.4: Earned Automation

Status: queued.

Goal: the second run should require less manual babysitting than the first.

This follows Slice 0.3C. It should build directly on the first Major Expedition
and Memory Primer critique: route memory should not only make numbers larger,
it should make recovery smoother because the village remembers routine work.

Add only:

- Auto-convert biomass to parts.
- Auto-craft supplies up to a player-selected threshold.
- Maybe auto-repeat one selected route, only if the first two automations are
  already clear and testable.

Unlock rules:

- Unlock automation through route memory purchases or civic projects.
- Keep automation state in the simulation core.
- Keep automation effects in selectors/actions, not React timers.
- Save/load must preserve automation settings.
- Old saves must default to automation disabled.

Success criteria:

- A post-prestige run reaches its first useful expedition with meaningfully
  fewer manual conversion clicks than the first run.
- Automation does not create new resources, routes, buildings, NPCs, or a large
  tech tree.
- The player can tell why each automation was earned and what it is doing.
- The balance sim reports first-run versus second-run recovery with manual
  conversion count or equivalent babysitting metric.

## Slice 0.5: Walking Layer Audit

Status: complete. The audit landed in `docs/archive/WALKING_LAYER_AUDIT.md`; the
recommendation is that walking stays optional flavor, not the next core
progression surface.

Goal: decide whether the walkable village is core identity, optional flavor, or
an expensive distraction before adding a larger Rainline Map or deeper civic
chains.

This is not a content milestone. It is a product-truth audit of the village
layer after the first loop has enough visible state to judge. It moves earlier
because the whole identity depends on the village being more than decoration.

Questions to answer:

- Does the player notice village changes?
- Does walking reveal new information?
- Does Miri or location interaction add attachment?
- Does the player ever voluntarily walk after quickbar unlocks?
- Is the village legible?
- Are interactables obvious?
- Is movement pleasant enough?

Possible outcomes:

- Keep and deepen walking.
- Shrink walking to a more diorama-like hub.
- Make walking mostly optional flavor.
- Cut expensive movement ambitions and focus on village-as-living-dashboard.

Success criteria:

- The audit produces a blunt recommendation, not a compromise by default.
- Recommendation is based on observed interaction, browser playthrough notes,
  and whether the current village state changes are noticed without explanation.
- The next roadmap step explicitly follows the recommendation.

## Slice 0.6: Watershed Ceremony System

Status: complete. Watershed Ceremony landed as the second-layer prestige loop:
marks, generation multiplier, three seals, old-save grandfathering, PrestigePanel
surface, balance-sim proof, and the five quick wins.

## Milestone 6: Civic Project Chains

Goal: expand the Project Board into staged village arcs only after the walking
layer audit confirms what kind of village surface is worth deepening.

Slice 0.5 audit result: make walking mostly optional flavor. The next step is
not larger traversal. Before adding civic chains, make the existing project
reactions more obvious in the current village/dashboard surface so the village
works as a living dashboard even when players use the quickbar.

Each civic chain should feel like rebuilding a specific part of Rainline
Commons, not buying invisible stat nodes.

Every project in a chain must have:

- Visible village change.
- Mechanical effect.
- Route, prestige, or automation implication.
- Short flavor identity.

Allowed shape:

- Small staged chains around existing village locations.
- One or two projects per stage, with clear prerequisites.
- Project effects that clarify the route/prestige/automation loop.

Do not add:

- Invisible upgrade bloat.
- Generic percentage-only projects without visible consequences.
- New buildings just to hold more upgrades.
- Long chains before the existing projects are readable.

Success criteria:

- A player can point at the village and see what each completed chain changed.
- The Project Board feels like civic reconstruction, not a second upgrade shop.
- Every chain creates a next route, prestige, or automation decision.

## Milestone 7: Rainline Map / Route Graph

Goal: turn routes into a real Rainline Map only after the village loop and first
prestige economy are stable.

Routes eventually need to feel like a connected world beyond the village, not a
flat button list. But a route graph before the first-run economy is proven would
hide weak progression under map UI.

Prerequisites:

- First-run economy is proven by balance sim and playthrough.
- First Major Expedition is legible, earned, and worth returning from.
- Post-prestige recovery has a clear automation path.
- Walking layer audit has decided how much village surface to keep.
- Civic project chains are readable and not invisible upgrade bloat.

Allowed shape:

- Small route graph using existing route identities first.
- Route nodes that show unlock requirements, rewards, first-clear intel, and
  prestige relevance.
- Map structure that clarifies choices instead of adding fake complexity.

Do not add:

- A large world map.
- New routes just to fill space.
- Route graph work before the economy and prestige loop are stable.

Success criteria:

- The player understands why one route is next.
- Route unlocks connect back to village projects, automation, or prestige.
- The map makes the route system more legible than the current list.

## Milestone 8: Hour 5-20 Retention Hook

Goal: add the first real reason to keep playing after the first few prestige
cycles, without bloating the first-run economy.

Retention ladder:

- Hours 0-2: first run, first projects, first route unlocks, first prestige,
  and the route memory primer.
- Hours 2-5: automation unlocks, faster second and third prestiges, more civic
  project chains, and more route branches.
- Hours 5-20: Signal Archive opens, route intel becomes research fuel,
  blueprints unlock permanent systems, Rainline Conditions introduce constrained
  runs, and the village gains a second visible development layer.

The hour-5 hook is the Signal Archive revealing that route intel is not just
lore; it is a permanent research map. That gives the player a reason to keep
clearing routes beyond raw resource farming.

### Signal Archive

Signal Archive turns route intel, blueprints, and route memory into a long-term
research layer. It should answer the questions the early game starts but does
not finish:

- What am I collecting intel for?
- What do blueprints become later?
- Why do I care about repeated prestiges?

Allowed shape:

- A compact archive/research layer fed by route intel, blueprints, and route
  memory.
- Unlocks that explain the rainline, routes, and village systems while also
  improving long-term progression.
- A few meaningful records or research tracks, not a giant codex.
- A visible research map that turns repeated route clears into permanent
  strategic progress.

Do not add:

- Lore with no mechanical consequence.
- A huge research tree.
- New currencies just for archive progress.

### Rainline Conditions

Follow after Signal Archive.

Rainline Conditions are challenge runs. They should answer:

- What creates difficulty?
- Why replay under constraints?
- How does mastery matter?

Allowed shape:

- A small set of optional run modifiers.
- Clear rewards tied to mastery, archive progress, prestige, or route memory.
- Deterministic condition rules that can be tested.
- Asymmetric constraints that make the player plan differently instead of
  inflating the same costs and timers across the board.

Difficulty progression:

- Early game uses resource bottlenecks and route unlocks.
- Post-first-prestige uses optimization bottlenecks and automation thresholds.
- Midgame uses expedition conditions and asymmetric reset constraints.
- Longer-term route networks create competing specialization paths.

Seed condition set:

- Blackout Departure: Glowhouse production is heavily reduced for the run.
  Reward: permanent expedition speed.
- Thin Supplies: expeditions cost more supplies. Reward: better supply crafting
  automation.
- No Beacon Run: Lantern Gate project bonuses are disabled. Reward: improved
  route memory gain.
- Flood Season: selected routes are slower, but route-data rewards increase.
  Reward: Signal Archive unlock.

Do not add:

- Random punishment modifiers.
- Challenge modes before the base loop is stable.
- Conditions that require combat, equipment, or a large world map.
- Conditions whose only identity is "numbers bigger."

Success criteria:

- Hour 5-20 has a visible long-term goal beyond "numbers go up."
- Intel, blueprints, and route memory each have a future-facing purpose.
- Repeated prestige has a reason beyond earning more passive percentage.

## Next Planning Session

Pause feature work here. The next session should start from
`docs/STEAM_VISION.md` and the user's external Phase 1 content-density plan.
Do not open 0.3B, 0.3C, 0.4, or any new feature slice until the user assigns the
next slice.
