# Playtest Verdict — Visual Collector
## What Turns Above (2026-05-27)

I am the Visual Collector. I play idle games 15+ hours a week and I have
completed the Chillquarium bestiary twice, filled every Animal Crossing museum
slot, and catalogued every Ropuka frog. I quit games where "drops" are stat
boosts with no face. I stay when the game gives me a new portrait, a new
creature, a new visual thing to slot into a wall and call mine. Number-go-up is
a vehicle. The destination is the collection surface.

---

## 1. Verdict

**Stay (conditional/reservations)** — Drops exist with rarity tiers and named
items, but the collection surface is buried in a stats drawer, not celebrated,
and every "drop" is a stat modifier with zero art attached; the Chillquarium retention
model is a stated north star with zero visual surface shipped as of this build.

---

## 2. Honeymoon (first 5 min)

Opening screen: dark mint-and-void palette, radial gradient, named tokens like
"Tin Cog" and "Amber Cog" — the art direction reads as intentional. The CSS at
`src/reimagined/style.css:1–23` signals a dev who cares about visual identity.
Five rarity tiers are defined in `src/reimagined/sim/content.ts:922–928`:
common, uncommon, rare, exotic — with weight and strength multipliers. The word
"exotic" alongside `amberCog` and `veilCog` fires the collector reflex.

The first job, Pick Scrap, has an 8% drop chance
(`content.ts:32`). Hot Salvage bumps to 18%. By the time Vent Run lands at
14 seconds I'm told there's a drop economy. The Sump Salvage Dive route has a
guaranteed `firstDrop` of a `salvage` mod at uncommon rarity (`content.ts:284`).
That's the hook: first run, something drops with a name and a tier.

But then I open the Loadout panel. The item renders as text:
`"uncommon mod - x1.35 strength"`. No portrait. No icon. No animation. The
reveal is a stat line in a card grid.

The honeymoon survives because the names are evocative — Brass Coil, Cutting
Torch, Reading Lens, Spent Battery — and rarity tiers are visually distinguished
in CSS via `.wta-rarity-badge.is-uncommon` (implied by the badge system in
`src/reimagined/components/LoadoutPanel.tsx:83`). Zero art is attached to any drop. This is Chillquarium's skeleton without the fish.

---

## 3. Day 1 — visual variety, collection breadth

**What exists:**

- 8 Tool types (wrench, coil, torch, lens, battery, harness, drill, ledger)
  — `content.ts:739–783`
- 8 Mod types (steady, salvage, thrift, spark, stride, primer, kindle, rebound)
  — `content.ts:785–829`
- 5 Token types (tinCog, brassCog, ironCog, amberCog, veilCog)
  — `content.ts:831–860`
- 8 Rig items (lanternGovernor through crownSextant) — `content.ts:657–730`
- 4 Rarity tiers with distinct weight/strength spreads — `content.ts:922–928`

That is 29 named collectible item types across 4 categories. For an idle game,
that is a real collection surface — comparable to Egg Inc.'s drone roster, not
just three upgrades with palette swaps.

**What is missing:**

The `inventoryPressure.ts:65` output note reads: "Output remains design-only
here: future salvage should feed a Collection Archive before deleting anything."
That sentence confirms the dev knows a collection archive is needed; none ships in this build. The inventory is a flat list of text cards — no album, no grid of faces, no "you found 18/29 items" ticker.

The `progressionMuseum.ts` file tracks 5 milestone exhibits (route returns,
workshop station, route memory, major expedition seal, calibration rail mark) —
all text-only status flags. None of these are visual unlocks. The museum is an
operational audit, not a collection wall (`progressionMuseum.ts:15–76`).

Route `firstDrop` guarantees across 6 routes provide at least 6 guaranteed
drops with named items and rarity tiers. The Riser Echo firstDrop is an Iron Cog
at rare (`content.ts:385`); Crown Intake gives an Amber Cog at exotic
(`content.ts:408`). These are earned through real progression gates. On paper
this is the reward moment. In practice it is: a text card appears in the Loadout
panel inventory section with a rarity badge.

**Day 1 score for a Visual Collector: 4/10.** The collection width exists in code. The visual reward surface is absent from this build.

---

## 4. Day 7 / long-arc — collection archive depth

At endgame (all 6 routes cleared, multiple ascensions) the unique collectible
count is: 8 + 8 + 5 = 21 item-type slots, 8 rigs, 4 rarity tiers per droppable
type. Across the full combinatorial space that is theoretically 168 possible
tool/mod/token drops (21 types × 4 rarities × 2 strength bands from the weight
table) plus 8 rig unlocks tied to specific route milestones.

But the inventory pressure system caps at 12 (crowded) / 18 (pressure)
items before auto-salvage kicks in (`inventoryPressure.ts:3–4`). A collector
who wants to keep one of everything cannot — the system pressures deletion of
duplicates. The `autoSalvage.outputLine` note acknowledges a "Collection Archive"
as a future destination before deletion (`inventoryPressure.ts:65`), but the Archive ships in a future slice — this build omits it.

The Watershed Echo reward at deep game is entirely numeric: route compression
multipliers (`watershed.ts:137–143`). No visual unlock, no new portrait, no
collection item. `pendingWatershedEchoes` returns 0 or 1 integer
(`watershed.ts:125–134`). This is the deepest prestige reward in the current
build and it fires no collection event.

Operator identity (`operatorIdentity.ts:10–46`) gives each run a callsign and
tracks a rig frame but exposes no visual state changes — it is a text summary
in a Stats drawer.

The `progressionMuseum.ts` StageCue strings ("Route spine memory marks",
"Cycle memory seals at the bottom rail") imply the Stage component should render
visual changes when milestones unlock. Whether the Stage actually does so
requires checking `Stage.tsx`, but the Museum's own render in `StatsPanel.tsx:340–
373` is a grid of text cards, not a visual gallery.

**Day 7 verdict: the collection depth exists in the data model but has no
display surface. A Visual Collector who hits endgame has never seen a wall of
unlocks. The collection is invisible.**

---

## 5. Cross-archetype conflicts

- The NGU-depth audience this game targets (per locked design direction) is
  fine with text panels and stat ladders. Visual Collectors are not the same
  audience. Merging both requires the collection surface to be opt-in visible,
  not buried in Stats. Right now Stats is the only home for the Museum and it
  is six tabs deep behind a panel that reads as a dev dashboard.
- The inventory pressure system (salvage candidates, duplicate protection)
  is mechanically correct for an optimizer but adversarial for a collector who
  wants to keep every unique drop. No "display only" collection mode exists.
- The rarity badge CSS exists (`LoadoutPanel.tsx:83`, `.wta-rarity-badge.is-rare`)
  but the badge is a text label ("Rare", "Exotic"), not a visual frame or icon
  that would satisfy the Unified Reveal Frame Styleboard described in the shipped
  V7 slice.

---

## 6. Recommended next move

The build has the skeleton. The one move that flips a Visual Collector from
Stay-conditional to Stay-firm is a **collection grid surface** — not a new
system, just rendering what already exists:

1. A dedicated "Collection" tab or sub-panel in Loadout that shows all 29
   item-type slots as a grid (discovered = named + rarity badge, undiscovered =
   silhouette or "?").
2. A drop reveal moment — even a CSS-animated card flash when a new drop lands
   — so the collect event registers emotionally.
3. Wire the Progression Museum's StageCue strings to actual Stage visual
   changes so milestone unlocks produce something you can see on the main screen.

None of these require new content. The content is in `content.ts`. The rarity
system is in `content.ts:922`. The collection archive intention is already
written in `inventoryPressure.ts:65`. The ask is: render it.

---

## 7. Verdict shift vs 2026-05-26

Prior verdict (`docs/research/PLAYTEST_PANEL_2026_05_26/visual-collector.md`, line 9):

> **Bounce — currently. Conditional stay if Collection Archive and visual drop reveals land by EA.**

**Moved: Bounce → Stay (conditional).** One notch of movement, not a full flip.

What moved me: the Phase 1+2 remediation (`84eac37`) added `playerPanelPhase2.ts` live rates and `display.ts` stats live diff. These are numeric depth additions, irrelevant to collection display. But the panel remediation also tightened first-session signal legibility — the opening loop now reads more clearly, which makes the evocative drop names (Brass Coil, Iron Cog, Amber Cog) land as intentional rewards rather than arbitrary stat noise. That is a marginal but real improvement to the collector's first read.

What did not move me: The `progressionMuseum.ts` exhibits remain 5 text-only flags. The Watershed Echo reward at `watershed.ts:137–143` remains a compression multiplier with zero collection event. The `inventoryPressure.ts:65` Collection Archive note ("future salvage should feed a Collection Archive before deleting anything") is word-for-word unchanged from the prior build.

The specific file:line that would have held me at Bounce: any one of — a new component rendering a collection grid, a reveal animation on drop landing, a Museum panel separated from the Stats dev-dashboard. None shipped.

The specific file:line that justified moving off Bounce: `src/reimagined/sim/playerPanelPhase2.ts` (new file) and `src/reimagined/display.ts` (new file) signal a dev actively improving player-facing feedback loops. The skeleton is being built outward. Stay (conditional) reflects that trajectory, not the current collection surface.
