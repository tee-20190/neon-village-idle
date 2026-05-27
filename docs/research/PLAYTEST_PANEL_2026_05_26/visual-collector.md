# Playtest Verdict — Visual Collector

I am the Visual Collector. I play idle games 15+ hours a week. I quit games that make me grind numbers with no new thing to look at.

---

## Verdict

**Bounce — currently. Conditional stay if Collection Archive and visual drop reveals land by EA.**

---

## Honeymoon (first 5 min)

The Hand Crank gives a tactile first verb. Scrap counter ticking up feels okay. First Fixer hire is a satisfying beat. Then I look for what's going to APPEAR. What's the thing I'll be collecting?

I find: equipment drops flagged as `common / uncommon / rare / exotic` in `src/reimagined/sim/content.ts` (lines 922-928) with 4 rarity tiers. Drops exist. First route `sump_dive` guarantees a `firstDrop` of Salvage Sense mod at uncommon rarity, and a `firstRig` of Coil Basket. That's a authored first pull. This is the right instinct.

But then I open the Loadout panel. The drop appears as text: `"uncommon mod - x1.35 strength"`. No art. No portrait. No reveal animation. The item is a stat line. The rarity color (`wta-rarity-uncommon` CSS class in `src/reimagined/components/LoadoutPanel.tsx`, line 176) is presumably just a color tint on the name string. My Chillquarium brain lights up for 0.2 seconds on the rarity tier, then goes dark when I realize there is no image.

---

## Day 1 (first session, ~60 min)

I run routes. Drops accumulate in inventory. I have up to 18 inventory slots (`INVENTORY_PRESSURE_LIMIT = 18` in `src/reimagined/sim/inventoryPressure.ts`, line 4) before pressure fires.

Counting unique visual collectibles available to me across the whole current content set:

- **Tools**: 8 types (wrench, coil, torch, lens, battery, harness, drill, ledger) — `content.ts` lines 739-783
- **Mods**: 8 types (steady, salvage, thrift, spark, stride, primer, kindle, rebound) — `content.ts` lines 785-829
- **Tokens**: 5 types (tinCog, brassCog, ironCog, amberCog, veilCog) — `content.ts` lines 831-860
- **Rigs**: 8 physical pieces (lanternGovernor, salvageYoke, routeNeedle, coilBasket, stairCompass, arcLamp, veilGyroscope, crownSextant) — `content.ts` lines 657-730

That's **29 distinct item types** across 4 rarity tiers. The rarity system exists. The items have evocative names (Arc Lamp Cage, Veil Gyroscope, Crown Sextant). The lore flavor is genuinely good — these feel like objects from the machine world, not generic stat-up tokens.

But every one of them is rendered as a text row in `LoadoutPanel.tsx`. The inventory list at lines 168-203 is `wta-inv-row` divs containing `<strong>` name, rarity/strength span, optional badges, description, and stat compare. No art slot. No card face. No portrait grid. The `wta-rarity-*` CSS class colors the name text — that's the full visual differentiation.

The Progression Museum in `StatsPanel.tsx` (lines 252-285) tracks 5 mechanical milestones: first route return, workshop station online, route memory archive, major expedition seal, calibration rail mark. These are proof-state text entries. `ProgressionMuseumExhibit` has a `stageCue` field (e.g. "Cycle memory seals at the bottom rail") that implies visual counterparts exist in the Gearwell stage, but from the React side, this is text-only. The museum surface does not display collected items — it displays mechanical milestone text.

By hour 1, I have maybe 10 drops in inventory. I'm looking at a list of text rows, managing "safe duplicates" and "protected" items via discard buttons. The inventory system (`inventoryPressure.ts`) is functionally clean and the auto-salvage design note at line 65 explicitly mentions "future salvage should feed a Collection Archive before deleting anything" — which is a signal the dev knows a collection surface is needed. But it does not exist yet.

I am not coming back tomorrow.

---

## Day 7

If I somehow stayed this far, I'd have progressed through Major Expeditions, accumulated rigs, and unlocked higher-tier drops (rare ironCog from Riser Echo, exotic amberCog from Crown Intake). The routes each have a unique authored `firstDrop` and `firstRig` — there are at least 6 authored first-clear rewards in `ROUTES` (`content.ts`, lines 267-413), each with explicit rarity and strength. These are good collection seeds.

But the game has no surface to display them. The Watershed module (`watershed.ts`) tracks proof marks and Echoes — these are numeric counters, not visual collectibles. The `operatorIdentity.ts` module surfaces a callsign, rig frame state, and route kit count — textual identity, not portrait states or visual unlocks.

The roadmap in `WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §5.2 explicitly plans a "Collection Archive" for duplicate equipment, authored first-clear drops, and set bonuses at 2/3 and 3/3 pieces. §6 describes visual Gearwell state changes for every major mechanical event. These are design intentions that match exactly what I want. But they are future plans, not current reality.

At Day 7, the game is pure number optimization. I cannot browse my collection as a ritual. I cannot show off rare gear. The only "wall" is a text list in the Loadout tab.

---

## Top 3 Concerns

### 1. No collection display surface

The `progressionMuseum` in `src/reimagined/sim/progressionMuseum.ts` tracks 5 text-label milestones and renders them in `StatsPanel.tsx` lines 252-285 as text cards. This is not a collection wall. It is a proof checklist. The Chillquarium audience wants a grid of acquired items where gaps are visible invitations to keep playing. No such surface exists anywhere in the component tree.

The `inventoryPressure.ts` `outputLine` at line 65 states: "future salvage should feed a Collection Archive before deleting anything." The Collection Archive is acknowledged as a future design need but has no implementation.

### 2. Drops are stat rows, not visual objects

`LoadoutPanel.tsx` lines 168-203 render every inventory item as a flex row with a text label and rarity CSS color. The 4-tier rarity system (`common / uncommon / rare / exotic`) in `content.ts` lines 922-928 has weight ratios (60/28/10/2) that would make exotic drops feel genuinely rare. But there is no visual treatment to celebrate them. An exotic `amberCog` from Crown Intake (`content.ts` line 407-411) looks identical in structure to a common `tinCog` — same layout, just a different CSS color class on the name text.

The `firstDrop` authored pulls across 6 routes (sump_dive, pressure_drain, gear_stair, switchback_relay, riser_echo, crown_intake) are good collection seeds. They are named, rare, authored. They need card faces.

### 3. Operator identity has no visual state

`operatorIdentity.ts` exposes callsign, rig frame state, route kit count, and project count. None of these unlock portrait states, visual badges, or appearance changes. The function `deriveOperatorFrameIdentity` returns text rows for a stats panel. The gap between "callsign" (an evocative named identity hook) and "portrait that changes as you progress" is where Ropuka retention lives — and it is currently empty.

---

## What Would Convert Me

The single highest-leverage change: **a Collection Archive tab with visual item cards**.

Concrete spec:
- Each unique `defId` in the drop pool (`TOOL_IDS` × `TOKEN_IDS` × `MOD_IDS` = 21 named types) gets a card face — even a simple illustrated icon.
- The card shows locked state for items not yet seen, silhouette or name-only for seen-but-not-held, and full art for held/archived.
- Rarity border or frame distinguishes the 4 tiers visually, not just with CSS text color.
- First-clear route drops (`firstDrop` in each `RouteDef`) are flagged as authored collectibles with a small route-origin label.
- The Collection Archive persists through Major Expeditions and Watershed — the roadmap's "kept" list in `watershed.ts` lines 98-99 already mentions gear and rigs survive.

This is exactly what `inventoryPressure.ts` line 65 implies and what `WHAT_TURNS_ABOVE_FULL_GAMEMAP_PLAN_2026_05_26.md` §5.2 plans. Ship the Collection Archive before EA. Even sprite-sheet placeholder art beats text rows for this audience.

Secondary change that matters: **drop reveal moment**. When a fixer returns with a drop, it should animate into view. Even a simple card-flip with rarity color-burst. The `firstDrop` authored pulls exist in content — they just need presentation.

If those two surfaces land, the 29 item types × 4 rarity tiers = theoretical ceiling of ~116 collectible variants is enough to carry 40-60 hours of collection motivation. Not Chillquarium's fish count, but a real museum floor.

Without them, this is an excellent number optimizer that will lose the Chillquarium/Ropuka audience on day 1. The design north stars are correct. The art instinct is present in the naming and world-building. The collection surface gap is a buildable problem, not a design flaw — but it needs to be built.
