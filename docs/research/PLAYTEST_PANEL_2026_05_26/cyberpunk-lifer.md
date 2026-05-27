# Playtest Verdict — Cyberpunk Lifer

**Internal framing. The word "cyberpunk" appears below as internal genre classification only. It must not appear in any public-facing copy.**

I am the Cyberpunk Lifer. I play idle games 10–15 hours a week, but only the ones where the world earns my attention. I quit games that use a setting as a hat — where "industrial slums" is a color scheme applied to number go up, not a place that breathes. I quit when tier names are labels, not addresses. I quit when I can't feel what the mechanism IS.

---

## 1. Verdict

**Stay — with reservation.**

WTA is not tourist-mode. The dev has clearly read the genre. The bones are right. But the flesh is uneven: the stage SVG and the route names carry genuine atmospheric weight; the operator identity layer and audio layer are almost entirely hollow. The world exists in the data. It does not yet exist in the player's hands.

---

## 2. Honeymoon (first 5 min)

The title screen lands correctly. "You are a Fixer in The Works — the bottom tier of a mechanism that has never stopped turning." That sentence does the thing. It establishes place, role, scale, and mystery in one line. "Climb the deeps" as tagline is three words and they're the right three words. The button reads "Enter The Works" — not "Start Game." That's the dev signaling they know what they're building.

The stage SVG is the strongest atmospheric surface in the repo. Six tier labels are stacked vertically in the frame at load:

```
THE VEIL          (opacity 0.34 — barely visible, far above)
THE CROWN         (opacity 0.40)
RAINLINE / HORIZON (opacity 0.52)
THE RISERS        (opacity 0.64)
THE GEARS         (opacity 0.78)
THE WORKS         (opacity 0.98, highlighted in mint)
```

This is verticality expressed mechanically. The opacity gradient is not decoration — it communicates that those tiers are real but inaccessible, occluded by the mechanism itself. The player is at the bottom of something enormous. The colossal unnamed machine is felt, not labeled, in this single design choice. This is the best single atmospheric decision in the codebase.

The gear layer below the Works floor rotates. Machine speed is driven by `workIntensity + refineryIntensity`, so the world visibly reacts to what you're doing. The light pillar and charge battery fill as resources accumulate. The refinery glows amber when active. These are industrial light sources, not decoration — they change based on state.

The palette in `style.css` is correct for the lineage:
- Background deep: `#060810` — near-black with a cold blue undertone, not pure black
- Accent mint: `#84f7d5` — industrial bioluminescence, not "green"
- Amber: `#ffca7a` — heat-source orange, not gold
- Sky: `#79d9ff` — arc-light blue

This is a developer who has looked at the reference material. The palette reads industrial-decay-with-cold-neon, not generic fantasy blue or warm cozy. Functional critical signal: the sky gradient goes `#050711 → #0b1120 → #182032`. That's light pollution from below, viewed from inside the mechanism. Correct.

---

## 3. Day 1 (first session, ~60 min)

**What hooks me:**

The route names do atmospheric work. "Vent Run," "Sump Salvage Dive," "Hot Salvage," "Cathedral Route," "Riser Echo Run." These are place-names as actions. "Cathedral Route" is particularly good — it implies scale and religion-of-machine without saying either word. "Pull metal from the slag pits. Slower, richer." is a job description that has texture. "Chase the steam line. Risk gets you Power." is a sentence that implies a place.

The route districts are named: Sump Works, Gear Stair, Riser Vents, Crown Intake. These are not abstract tier labels. They're addresses. "Sump Works" tastes like somewhere below the waterline. "Gear Stair" implies a specific navigational hazard. The first-run progression moves between named places with distinct physical characters.

The "Gearwell Window" project — "Major Expeditions award one extra Cog from route proofs" — uses "window" as a project name in a context where it means an aperture cut into a mechanism to allow light or observation. That's correct genre vocabulary. A window in a machine-world is not a domestic object.

**What bores me:**

The operator identity layer (`operatorIdentity.ts`) is a stat-bag. Four rows:
1. Callsign + gear list
2. Rig frame number + slot contents
3. Route kit memory count
4. Project count

None of these surfaces have atmospheric text. "Rig Frame 2" tells me nothing about where I am. "Workshop footprint" is a UI-inventory label, not a diegetic object. The operator is a spreadsheet entry, not a person in a place. For a game that opens with "You are a Fixer in The Works," this panel is a category miss. A Fixer should read like a person who has been in the slag pits. Their callsign should feel earned, not typed.

The refinery recipe labels are pure function: "Scrap -> Power," "Power -> Light." These are the two places where the atmospheric writing absolutely goes cold. Every other surface has genre-aware naming. The refinery reads like a prototype placeholder that didn't get a pass. "Sump Light Filter," "Mapped Gear Switchbacks," "Pressure Drain Gauge" (breakpoint names) have texture. The recipe labels don't.

The `ROUTE_DIRECTIVE_ORDER` labels: "Balanced survey," "Material haul," "Route proof," "Expedition prep." Functional. Accurate. No taste. Compare to "Cathedral Route" — the difference is the dev writing in genre-voice versus writing in game-design-voice. The directives need a single voice pass.

---

## 4. Day 7

**What makes me come back:**

The stage is reactive in ways that accumulate meaning. The gear speed responds to production intensity. The charge battery fills visually. The route return stamp ("ROUTE RETURN / FIRST CLEAR") is a physical document — a file stamp, a bureaucratic record in a machine-world. That's Disco Elysium vocabulary: places generate paperwork, the paperwork is real. "Handoff logged at the Works" as a fallback return message is three words that imply an entire administrative layer.

The route return backplate is a webp image loaded into the SVG — meaning there's an actual generated piece of art that appears when a crew returns. The return flash trace (`#fff2c0` and `#84f7d5` lines dropping the full height of the spine) is genuinely exciting as a visual event. This is neon as light source, not decoration: the return flash is the mechanism briefly illuminated.

The Watershed system (`watershed.ts`) has the right shape atmospherically. The summary text: "The Gearwell can open a new face and file an Echo because Above Engine proof passes." "Open a new face" — that's geological/industrial vocabulary for a mechanism that has interior surfaces. The Gearwell is not a zone label; it's a structural entity that has faces. "Echo" as a resource name that compounds on proof marks is a strong genre-flavored name.

**What might drop me at Day 7:**

The audio layer is entirely placeholder. Three hooks defined (`route_return`, `project_complete`, `major_expedition`), all marked "Hook only; no [X] audio asset is claimed." The restraint notes are correct — "No repeat nag after the return is reviewed" — but the absence of any ambient industrial layer means the world is silent. In this genre, silence is wrong. The mechanism should be heard. Even a single ambient industrial drone under the works floor would transform the atmospheric register. This is the single largest gap between the world's promise and its current delivery.

---

## 5. Top 3 Concerns

**Concern 1: The operator identity layer is a stat-bag.**

`src/reimagined/sim/operatorIdentity.ts`, lines 11–47. The four rows returned by `deriveOperatorFrameIdentity` have labels ("Rig Frame 2", "Route kit memory", "Workshop footprint") that read as UI inventory labels. No atmospheric texture. For a genre where the player character's relationship to the world is the primary emotional hook, this panel is a missed opportunity at exactly the moment the player is most receptive: when they've just built something and they're looking at what they've accumulated.

Minimum fix: one sentence of diegetic flavor per row, written from inside the world. "Three Workbench sessions filed on the Coil Ledger. The ledger lives in the lower Works."

**Concern 2: The audio layer is null.**

`src/reimagined/sim/audioHooks.ts`, lines 23–45. Three hooks, all `assetStatus: "Hook only; no [X] audio asset is claimed."` The `latestWorksAudioCueKey` function works correctly but has nothing to fire at. The mechanism is visually reactive but aurally dead. An idle game in this world-shell needs at minimum an ambient industrial bed — the sound of the mechanism turning. This is not a feature request; it's an atmospheric requirement. The genre is defined by the sound of infrastructure. Without it, the world reads as a rendered image, not a place.

**Concern 3: The refinery recipe labels and route directive labels are written in game-design voice, not world voice.**

`src/reimagined/sim/content.ts`:
- Line 246: `label: "Scrap -> Power"` — functional, no place-feel
- Line 254: `label: "Power -> Light"` — same
- Lines 436–486: directive labels ("Balanced survey", "Material haul") are accurate but toneless

The routes that surround them have genre-aware names. "Sump Salvage Dive" and "Power -> Light" cannot coexist at the same atmospheric register. The refinery is the most industrial object in the game — a machine that converts one form of energy to another. Its labels should sound like they belong in the mechanism, not in a design document.

---

## 6. What Would Convert Me

**The minimum viable atmospheric upgrade is not a feature — it's a voice pass on three surfaces.**

1. **Refinery recipe labels**: rename to something diegetic. "Scrap Burn" and "Light Vent" are not great but they're better. The Refinery Throughput upgrade is called "Brass Manifold" — that's the voice. Apply it to the recipes.

2. **One ambient audio asset**: a procedural or looping low-frequency industrial drone, volume-scaled to `workIntensity`. The hooks already exist. The atmosphere is already defined. One asset would close the largest gap.

3. **Operator identity flavor**: two sentences per row that place the operator inside The Works. The callsign display is already there. Give it a line of where the callsign came from, what the fixer's reputation is in the Sump, what the route kit means to someone who operates down here.

If those three things ship, the Cyberpunk Lifer verdict moves from "Stay — with reservation" to "Stay — evangelize." The bones are genre-literate. The dev has clearly read the material. The writing on the routes and stage is doing real work. The gaps are real but they're surface area, not architecture.

---

## Evidence Summary

| Question | Finding | Source |
|---|---|---|
| Does "Gearwell" feel like a place or a label? | Place — used as structural entity ("open a new face"), not zone label | `watershed.ts:94`, `content.ts:619` |
| Where is verticality expressed? | TierLabels in Stage SVG, opacity-graduated 0.34→0.98 | `Stage.tsx:277–288` |
| Does writing have atmospheric texture? | Yes in routes/jobs/upgrades; No in refinery recipes and operator identity | `content.ts:26–91`, `operatorIdentity.ts:11–47` |
| Is the palette industrial-decay-with-neon? | Yes — cold near-black, mint bioluminescence, amber heat, arc-blue | `style.css:3–23` |
| Does audio suggest the setting? | No — hooks exist, no assets claimed | `audioHooks.ts:23–45` |
| Does the dev love the genre? | Yes — the stage SVG tier label gradient is not a tourist's decision | `Stage.tsx:277–288` |
| Would a Disco Elysium fan be impressed? | By the route return stamp and the title screen text, yes. By the operator identity panel, no. | `Stage.tsx:1017–1050`, `TitleOverlay.tsx:27–30` |

---

*Internal classification: cyberpunk atmospheric fidelity. Not for public copy.*
