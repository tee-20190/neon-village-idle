# Game Identity

Rainline Commons is a cozy cyberpunk idle village where the player rebuilds a
tiny neon community by growing resources, crafting upgrades, and sending
expeditions beyond the village boundary.

## North Star

Rainline Commons is a cozy cyberpunk idle RPG-sim where you rebuild a tiny neon
village by sending crews beyond the rainline, converting strange discoveries
into visible civic upgrades, and slowly turning local survival into a permanent
expedition network.

The game should not grow by adding unrelated systems. Every milestone should
strengthen the relationship between village, expedition, and idle optimization.

## Emotional Pillars

- Home: the village visibly changes because of what the player does.
- Unknown: expeditions feel like reaching into a dangerous larger world.
- Mastery: idle systems become more automated, optimized, and interconnected.

The two failure modes to avoid are a pretty village with shallow numbers, and a
spreadsheet idle game with a decorative walking layer.

## Tone

Cute, weird, soft neon, lightly funny, and mildly suspicious.

The game should feel like cozy survival infrastructure: old corporate tech
repurposed into community tools, strange vending machines, drones with opinions,
rain, warm windows, and odd neighbors. It should not become pure parody or grim
cyberpunk.

Detailed content rules live in `DESIGN_CONTENT_STYLE.md`. From this point on,
route names, intel entries, Miri lines, project copy, prestige/departure text,
notifications, and upgrade names are a core production bottleneck, not polish.

## Core Fantasy

I am rebuilding a weird neon village by sending expeditions into the unknown and
turning their discoveries into better systems.

## Core Loop

1. Greenhouse produces biomass.
2. Workshop converts biomass into parts and supplies.
3. Expedition Gate spends supplies to send drones and crews outside the village.
4. Expeditions return with scrap, route data, blueprints, and rare finds.
5. Upgrades improve production, conversion, expedition rewards, and automation.
6. A major expedition acts as prestige: local progress resets, but permanent
   route memory and blueprints remain.

## Difficulty Shape

Difficulty should come from changing the player's constraints, not from making
the same numbers larger forever.

The intended progression shape is:

- Early game: resource bottlenecks and route unlocks.
- Post-first-prestige: optimization bottlenecks and automation thresholds.
- Midgame: expedition conditions and asymmetric reset constraints.
- Longer term: route networks with competing specialization paths.

Challenge runs should use asymmetric constraints with specific permanent
rewards. A condition should change how the run is planned, which routes matter,
or what the player gives up during reset. It should not be an exponential wall
of bigger costs, bigger timers, or invisible punishment.

## Interaction Rule

Walking is for vibe, discovery, NPCs, and attachment.

Routine optimization should move to UI panels, quickbar, map, and dashboards
once fast access is unlocked. The player should not need to repeatedly walk
between buildings for normal midgame optimization.

## Architecture Layers

### Simulation Core

`src/sim/` is pure deterministic game logic. It owns game state, resources,
production, conversions, upgrades, expeditions, offline progress, prestige,
serialization, and simple migrations. It must not import React, Phaser, or touch
the DOM.

### Village Renderer

`src/village/` is the Phaser walkable hub. It reads derived game state, renders
the village, controls player movement, handles building interactables, shows one
NPC, provides ambient feel, and emits interaction events. It does not own core
progression math.

### UI Layer

`src/ui/` and `src/App.tsx` are the React/controller layer. The UI talks to the
simulation through `useGameController`, displays panels and overlays, owns
quickbar/map access, shows expeditions and notifications, handles save/load
buttons, and adapts browser persistence to the pure serialization functions.

The current run objective is not a separate UI agenda system. The canonical
guidance source is `getRunObjective` in the simulation layer; React may display
that primary objective and route the player to its target panel, but it should
not independently decide what the player should do next.
