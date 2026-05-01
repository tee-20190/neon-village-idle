# Game Identity

Rainline Commons is a cozy cyberpunk idle village where the player rebuilds a
tiny neon community by growing resources, crafting upgrades, and sending
expeditions beyond the village boundary.

## Tone

Cute, weird, soft neon, lightly funny, and mildly suspicious.

The game should feel like cozy survival infrastructure: old corporate tech
repurposed into community tools, strange vending machines, drones with opinions,
rain, warm windows, and odd neighbors. It should not become pure parody or grim
cyberpunk.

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
