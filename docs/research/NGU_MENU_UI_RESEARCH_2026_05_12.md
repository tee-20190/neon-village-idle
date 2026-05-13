# NGU-Style Menu UI Research

Status: research note, 2026-05-12. This is not an implementation spec yet.

## Question

Neon Village has made mechanical and visual progress, but the current UI does not yet feel like the idle games it is trying to satisfy. The working hypothesis is that the issue is not only copy, pacing, or art. It is screen architecture: core progress is spread across scrollable overlay panels instead of fixed, dense, always-trackable menu screens.

## Verdict

The hypothesis is right. The next UI direction should be an NGU-style fixed command console: persistent global status, one dense active mechanic screen, sub-tabs or pages for overflow, and no required scrolling for the main loop at normal desktop sizes.

This does not mean removing the village. It means demoting the village from "the primary container for all optimization UI" to "ambient home/status/payoff surface" while the player does real idle-game work in fixed menu screens.

If we keep adding route, drop, companion, evidence, and project depth into the current scrolling right-side panels, the game will get worse even as the sim gets better. Scroll hides progress state, makes comparison harder, and turns every new system into another below-the-fold obligation.

## What NGU-Style Screens Do

1. Persistent global rails stay visible.
   NGU Idle screenshots show a fixed left stack for stats/resources, rebirth/save/actions, and feature navigation while the active screen changes in the main area. The player does not have to hunt for the core economy state.

2. One active mechanic owns the screen.
   Fight Boss, Inventory, Basic Training, Augmentation, and similar menus are not long editorial pages. They are compact workspaces with repeated controls, bars, tables, and obvious next clicks.

3. Progress is visible as rows, bars, and counters.
   NGU's core loop is resource allocation into features. The official guide describes Energy/Magic/R3 as top-left bars with speed, power, cap, and bars properties, and the Basic Training page describes two fixed skill categories with unlock thresholds and level bars.

4. Complexity is tabbed, paged, or locked, not stacked vertically.
   Good incremental UI tolerates tabs when each tab is a meaningful work screen. The failure case is tab-clicking every few seconds or replacing tabs with long scroll pages.

5. Future scope is hinted, but internals are hidden until relevant.
   Incremental players often like seeing that later features exist, but too many locked controls up front creates overload. The better pattern is visible major buttons, locked feature names, and limited previews/tooltips.

## Repo Diagnosis

Current Neon has several good primitives: top resource bar, bottom core-loop rail, quickbar, objective callout, and a live village scene. The problem is that opened mechanics still behave like modern overlay panels.

Evidence in current code:

- `src/App.css` defines `.panel` as an `overflow: auto` container.
- Desktop panels are right-side overlays, roughly `min(500px, 40vw)`, not full command screens.
- Mobile/tablet panels cap height to part of the viewport, guaranteeing scrolling for real work.
- `ExpeditionPanel` stacks route preview, objective route CTA, old-door progress, expedition state, `DispatchLockerPanel`, a long `route-list`, footer actions, and Remembered Routines into one panel.
- A live Solder Nook browser check showed the first conversion controls visible, but upgrades and lower actions already fall below the panel viewport.

That means the current UI is closer to "village with dashboard drawers" than "NGU idle cockpit." It can look more polished than NGU while feeling less playable.

## Target Layout

Desktop target: fixed 1280x720 and 1366x768 command console.

Proposed regions:

- Left rail, about 170-210px: resources, objective, active expedition timer, save/menu, feature buttons.
- Center workspace, about 680-780px: current mechanic screen. No vertical scroll for core workflow.
- Right rail, about 260-330px: village preview/status, Miri, current return summary, selected route/drop/companion detail.
- Bottom strip: four core actions or hotkeys only if they remain useful after the left rail exists.

Overflow rule:

- Main workflow screens must not require vertical scrolling at 1280x720 or 1366x768.
- If content does not fit, split it into sub-tabs, pages, collapsible advanced sections, or a secondary codex screen.
- Scrolling is allowed for codex/archive/lore/history/inventory overflow, not for "what should I do next?"

## Screen Translations

Grow / Glowhouse:
- Fixed production screen.
- Biomass rate, cap, next objective, and upgrades in compact rows.
- Companion/habitat hooks shown as small status slots, not a large card stack.

Solder:
- Conversion table with biomass -> parts and parts -> supplies rows.
- Upgrade rows under the conversion table.
- Remembered Routine status as a compact row after prestige, not a prose block.

Gate:
- Route table, not route cards.
- Columns: route, status, time, cost, guaranteed reward, chance find, completions.
- Selected route detail in the right rail.
- Dispatch Locker becomes a sub-tab or right-rail detail, not a large block above the route list.

Project Board:
- Project queue/table with ready, cost, effect, and complete status.
- Completed projects collapse behind a toggle or page.

Atlas / Evidence / Habitat:
- Allowed to be deeper browser/codex screens.
- They should not be required to complete the first-session main loop unless the current objective explicitly points there.

## Design Constraint

Neon should stop treating "beautiful card panel" as the default UI atom for core progression. The NGU-style atom is a compact row with:

- current value
- rate or timer
- required input
- progress bar or completion count
- one primary action
- one optional advanced action

Cards can stay for reveals, modals, collectibles, and flavor. They should not be the default shape for routes, upgrades, conversions, or project lists.

## Recommended Next Slice

Before more content-density work, run a UI architecture slice:

Name: Fixed Command Console Prototype

Goal:
- Replace the current scroll-panel mental model for core screens with a no-scroll fixed cockpit prototype for Grow, Solder, Gate, and Project Board.

Acceptance checks:
- At 1280x720, Grow opens with no active workflow scrollbar.
- At 1280x720, Solder opens with conversion actions, needed resources, and upgrade rows visible without scrolling.
- At 1280x720, Gate opens with route table, selected route detail, dispatch action, and active expedition timer visible without scrolling.
- At 1280x720, Project Board opens with ready project, costs, effect, and completed/locked summary visible without scrolling.
- Objective, resources, and active expedition timer remain visible on every core screen.
- Codex/Atlas/lore overflow may scroll, but first-session loop screens may not.

Non-goals:
- No new sim systems.
- No new content tables.
- No new art commissions.
- No mobile-perfect pass in the first prototype.
- No deletion of the village scene.

## Sources Consulted

- NGU Idle MobyGames screenshots: fixed 960x600 menu framing with persistent left stats/actions/navigation and dense active workspace.
- NGU Idle guide, General Info: resources are represented by bars and allocated into features; settings include UI themes, tooltips, and bar display options.
- NGU Idle Basic Training wiki: first feature menu has two categories, six skills each, unlock thresholds, level bars, and cap tooltip behavior.
- Idling to Rule the Gods Might tab wiki: later idle systems also use tab-contained stat/progress-bar workspaces.
- Incremental-games community discussion: tabs are acceptable when each tab is a meaningful screen; replacing tab structure with scroll can be worse. Progressive reveal is preferred over dumping many locked controls up front.
