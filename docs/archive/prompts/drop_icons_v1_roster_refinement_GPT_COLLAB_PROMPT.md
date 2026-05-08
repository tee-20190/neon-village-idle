# Drop Icons v1 — Roster Refinement (GPT 5.5 Pro Extended Collaboration Prompt)

**Use:** Paste this entire document into GPT 5.5 Pro Extended in a new conversation. Target a single substantive response with table-formatted output. If GPT asks clarifying questions before answering, push back — the brief is meant to be self-contained.

**Why this exists:** Claude (Opus 4.7, the Neon Village visual-design lead) drafted a 24-item drop roster + 6 set themes for the first hybrid slice's icon brief. The draft is competent baseline; it has not been pressure-tested for naming sharpness, set-theme differentiation, or world-fiction grounding. GPT's job is to be the adversarial second pass.

---

## 1 — Who you are in this workflow

You are **GPT 5.5 Pro Extended**, working as a peer to Claude (Opus 4.7) on the development of **Neon Village**, a cozy expedition-idle game by a solo developer targeting Steam Early Access mid-2027. The dev's multi-AI tooling is: Claude Max for visual design + strategic collaboration, GPT Pro for adversarial pressure-testing + naming + cross-pattern coherence, Google AI Ultra (Imagen / Veo) for raster/video generation, Gemini for bulk asset generation, Codex CLI for code implementation.

This conversation is GPT's **adversarial second pass on a 24-item drop roster**. You are not asked to be agreeable; you are asked to be sharp. The dev specifically requested this collaboration *because* Claude's draft is not yet ship-grade.

The deliverable lands in `docs/archive/prompts/drop_icons_v1_GEMINI_DESIGN_PROMPT.md` once finalized — it gates the codex slice 0.15 implementation (drop roster + tables).

---

## 2 — Game-world context (load this first)

Neon Village is set in **Rainline Commons**, a damp lantern-lit village at the edge of a permanent rain front. **Beyond the rainline lies the world that did not finish ending** — old highways, sunken canals, signal pylons that still hum, an arcology nobody enters. Crews dispatch from the village's Lantern Gate, run expedition routes, and bring back biomass, scrap, route data, and **occasionally something rare** — that's the Drops system.

**Tone anchors (locked):**
- Reference adjacencies: Stardew Valley × Citizen Sleeper × Disco Elysium painterly damp × Norco machinery still working but probably shouldn't be
- NOT: Cyberpunk 2077, Stray, Kentucky Route Zero, any ARPG loot-shower aesthetic, any high-fantasy magic-item naming, any corporate-tech naming
- Drops are TOOLS not WEAPONS — no swords, no guns, no daggers, no combat gear; this is an idle game without combat
- Drops are scavenged, hand-made, cared-for objects — they feel like things you could pick up off a damp wooden shelf
- The village NOTICES the drops; they are not celebrated as "loot" — flavor text reads as "thought you might want this"

**The 5 first-ship expedition routes (these are the existing world locations that drop themes can fictionally root in):**
1. **Market Alley Ruins** — shuttered noodle stalls, vending lights, courier drones
2. **Flooded Server Farm** — ankle-deep water, humming memory tanks, ozone smell
3. **Canal Relay Rooftops** — slick canal roofs, relay boxes, laundry lines
4. **Neon Drain Switchyard** — drain tunnels, signal pylons, neon runoff
5. **Old Arcology Door** — megastructure hatch, polite alarm light, scale figure

**The 4 first-ship village buildings:**
- **Glowhouse** — biomass / botanical / memory / warmth
- **Solder Nook** — repair / parts / drone-packing / tinkerer's bench
- **Lantern Gate** — expedition dispatch / arrival ceremony / drone pad
- **Project Board** — village memory / signal archive / pinned route notes

**Tier-2 preview ("Greenline"):** the next biome past the rainline; canopy-outpost / bioluminescent moss / banana-palm fern / mint shoots / sap. Drops can hint at this preview but should not narratively spoil it.

**Palette (locked, do NOT propose changes):** ink #080a12 · ink-soft #10131f · mint #84f7d5 · sky #79d9ff · coral #ff8c8c (sparing) · amber #ffca7a · violet #9aa2ff · text #ecfff8.

---

## 3 — Drop system mechanics (player-facing)

| Mechanic | Detail |
|---|---|
| Active equip slots | 3, named **Lens · Kit · Charm** (one of each can be equipped at a time) |
| First-ship roster | 24 items (8 Lens + 8 Kit + 8 Charm) |
| EA-ship roster | 48 items (16 Lens + 16 Kit + 16 Charm) — post-v1, separate brief |
| Sets | 6 sets at 24-item ship, 10 sets at 48-item ship; each set in v1 contains exactly 4 items spanning multiple slots |
| Rarity tiers | 5: Common · Uncommon · Rare · Epic · Legendary (rarity is rolled per drop, NOT a property of the item identity — same item can drop at any rarity) |
| Modifier caps | Per-item +8% on one channel; channel cap +20%; set-completion bonus +6% per set (capped +12% total active set bonus) |
| Pity counter | Guaranteed Rare+ within ~20 returns to prevent drought |
| Unlock | First Flooded Server Farm clear (second route ever cleared) |
| Vibe | Cozy reveal language — Chillquarium / Ropuka, NOT casino |

**Key implication for naming:** since rarity is a runtime roll and NOT part of item identity, item names should NOT signal rarity (no "Legendary Brass Glass" vs "Common Brass Glass" — they are the SAME item, identified the same way; the frame chrome conveys rarity). Names should signal **identity** (what this object IS) and **set membership** (which fictional grouping it belongs to).

---

## 4 — What's locked vs. open

### LOCKED — do NOT propose changes to:
- Palette (8 hex tokens listed above)
- Slot system (3 slots, named Lens / Kit / Charm)
- 24-item count + 8/8/8 slot distribution
- 6-set count + 4-items-per-set structure
- Rarity tier names + count (5: Common · Uncommon · Rare · Epic · Legendary)
- 5 expedition route names + 4 village building names (existing canonical world)
- Drop ID format (`drop.<snake_case>`)
- World fiction (the rainline, the village notices, no-combat lane)
- "Tools not weapons" rule
- The fact that the icon is rarity-agnostic (one PNG per item, frame conveys rarity)

### OPEN for refinement:
- All 24 item names (Claude's draft below in §5 — replace freely, justify each replacement)
- All 6 set names (Claude's draft: Canal Memory · Lantern Watch · Greenline Echo · Beacon Relay · Switchyard Hand · Old Arcology)
- Per-set theme statement
- Per-set slot distribution within 4 items (Claude drafted: each set varies — e.g., Canal Memory is 1L/2K/1C, Lantern Watch is 1L/1K/2C — these can shift as long as the global 8/8/8 holds)
- Per-item slot assignment
- Per-item set assignment
- Per-item material vocabulary (one-line descriptor sufficient at this stage — Gemini brief carries the full descriptor)

### EXPLICITLY NOT in scope:
- Adding a 7th set (24/4 = 6, locked)
- Changing slot count or names
- Adding a 6th rarity tier
- Re-opening combat
- Proposing alternate art tools (NB2 Pro is locked for primary generation)
- Renaming the village or routes
- Suggesting EA expansion items 25–48 (separate brief later)

---

## 5 — Claude's draft roster (the artifact under review)

### Set 1 — Canal Memory
*Theme: wet drainage and signal-pylon residue · Materials: oxidized copper, mint moss, water droplets, waxed cord, rust + mint*

| ID | Name | Slot | One-line material |
|---|---|---|---|
| `drop.brass_glass` | Brass Glass | Lens | small antique brass-rimmed magnifier with a water droplet caught on the lens, mint moss creeping along the rim |
| `drop.canal_wire_kit` | Canal Wire Kit | Kit | coil of mint-oxidized copper wire wrapped around a wooden spool with waxed-cord tie |
| `drop.drain_hook` | Drain Hook | Kit | rusted iron drainage hook with mint moss in the curve and a short loop of waxed cord at the eye |
| `drop.pebble_knot` | Pebble Knot | Charm | three small mint river-pebbles tied flat in a hand-knotted waxed cord |

### Set 2 — Lantern Watch
*Theme: warm string-lantern care · Materials: amber glass, brass, leather, waxed wick, carved bone*

| ID | Name | Slot | One-line material |
|---|---|---|---|
| `drop.bronze_loupe` | Bronze Loupe | Lens | small amber-tinted jeweler's loupe on a brown leather strap, brass body with hand-tooled chevron |
| `drop.wick_trimmer` | Wick Trimmer | Kit | old brass wick scissors with carved bone handles, single waxed wick threaded through a finger-loop |
| `drop.match_tin` | Match Tin | Charm | small battered painted tin matchbox, paint half-flaked, single match laid across the closed lid |
| `drop.lantern_bead` | Lantern Bead | Charm | round amber glass bead on a frayed brown waxed cord with tiny brass bell at the knot, faint inner glow |

### Set 3 — Greenline Echo
*Theme: botanical Tier-2 preview, biomass and shoot motifs · Materials: living wood, sap, mint moss, fern, sealed seedpod*

| ID | Name | Slot | One-line material |
|---|---|---|---|
| `drop.mossglass` | Mossglass | Lens | small round glass disc fully grown over with mint moss except a single clear corner |
| `drop.fern_eye` | Fern Eye | Lens | rolled-fern viewing tube — one tightly-curled fern frond bound with green twine into a 1-inch tube |
| `drop.shoot_splice` | Shoot Splice | Kit | small bouquet of green twine wrapping a clear glass tube of clear-amber sap with a tiny mint shoot suspended inside |
| `drop.seed_pod` | Seed Pod | Charm | closed brown-grey teardrop seed pod with one faint mint hairline crack along the spine |

### Set 4 — Beacon Relay
*Theme: signal pylon and sky-blue relay residue · Materials: copper wire, sky-blue glass, brass, violet tags*

| ID | Name | Slot | One-line material |
|---|---|---|---|
| `drop.pylon_mirror` | Pylon Mirror | Lens | tiny parabolic dish on a folding brass tripod with sky-blue tinted reflective interior |
| `drop.antenna_quill` | Antenna Quill | Lens | copper-wire-wrapped antenna shaped like a quill pen with a violet paper tag at the base |
| `drop.relay_coil` | Relay Coil | Kit | round coil of waxed copper wire with a violet paper tag and one sky-blue glass bead threaded mid-coil |
| `drop.signal_pip` | Signal Pip | Charm | small violet glass pip on a thin tin band with faint inner sky-blue cool glow |

### Set 5 — Switchyard Hand
*Theme: drain-tunnel tool work · Materials: oil-stained leather, iron, brass wrench heads, mint-flag tags*

| ID | Name | Slot | One-line material |
|---|---|---|---|
| `drop.wrench_lens` | Wrench Lens | Lens | small magnifying glass set into the open jaw of a brass wrench head with a mint-painted handle |
| `drop.pipe_strap` | Pipe Strap | Kit | short leather strap with iron buckle, mint-paint flag tag at the free end, oil-stained leather |
| `drop.oil_cloth` | Oil Cloth | Kit | small folded blue-tinted oily cloth tied with brown waxed twine, faint sky-blue oil-sheen on the folds |
| `drop.bolt_charm` | Bolt Charm | Charm | single iron bolt strung on a brown waxed-cord lanyard with a mint-paint flag etched into the bolt head |

### Set 6 — Old Arcology
*Theme: pre-rainline ruin and violet dust · Materials: corroded brass, violet patina, etched script (squiggle, NOT readable English)*

| ID | Name | Slot | One-line material |
|---|---|---|---|
| `drop.etched_lens` | Etched Lens | Lens | small corroded brass lens with suggestive script squiggles around the rim and violet patina on the metal |
| `drop.hatch_wrench` | Hatch Wrench | Kit | oversized old brass wrench head with violet patina and dust accumulation in the jaw recesses |
| `drop.echo_coin` | Echo Coin | Charm | old metal coin with half-faced engraving showing a stylized lantern silhouette and violet patina on the obverse |
| `drop.dust_vial` | Dust Vial | Charm | sealed clear glass vial with violet dust inside and brass cap, faint inner violet glow when light catches the dust |

### Aggregate distribution check
- Slots: Lens 8, Kit 8, Charm 8 ✓
- Sets: 4 items each × 6 sets = 24 ✓
- Set slot mix: Canal Memory 1L/2K/1C · Lantern Watch 1L/1K/2C · Greenline Echo 2L/1K/1C · Beacon Relay 2L/1K/1C · Switchyard Hand 1L/2K/1C · Old Arcology 1L/1K/2C ✓
- Each set has at least 2 of the 3 slots (no slot-pure sets) ✓

---

## 6 — Naming quality bars (the rubric you're applying)

A drop name in this world should pass at least **6 of 8** of these:

1. **Object grade, not concept grade.** "Wick Trimmer" reads as an object you could pick up; "Resilience" reads as a concept. Object-grade names ship.
2. **Two-word maximum** — one word preferred for highest-evocation names (e.g., "Mossglass," "Pebble Knot," "Echo Coin"). Three words admissible only when the third word adds a specific material qualifier ("Canal Wire Kit" — "Canal" tells you which wire).
3. **Material-anchored.** The name names a material or recognizable object class. "Brass Glass" works (brass + glass = identifiable). "Whisper Light" doesn't (vague atmosphere).
4. **Set-coherent.** Within a set, names share a register. Canal Memory items should sound like Canal Memory items — not one named "Brass Glass" and another named "Mystic Echo."
5. **No magic register.** Words to AVOID: rune, sigil, talisman, charm of [vague], mystic, blessed, ancient, eternal, soul-, spirit-, essence-, divine-. Even "Charm" as a SLOT is admissible only because it grounds in folk-charm tradition (a lucky bead, a rabbit's foot) — it should NOT escape into "Charm of Whispers."
6. **No corporate register.** AVOID: -tron, -tech, -corp, -fyx, brand-style portmanteaus, spec-sheet language ("Mark IV," "v2.0," "+15 efficiency"). The world ate the corporations; their naming logic shouldn't survive.
7. **Slot legibility.** A player should be able to roughly guess slot from name. "Canal Wire Kit" → Kit. "Bronze Loupe" → Lens. "Echo Coin" → Charm. If two items in the same set have inverted slot-readings (a "Lens" name on a Kit item), revise.
8. **Memorable, not generic.** "Match Tin" is memorable (specific object). "Old Box" is generic. The 24 names should produce 24 distinct mental images, not 24 variations of "old thing."

You may propose a 9th rule if you can articulate one we should be applying.

---

## 7 — Common failure modes to flag

If Claude's draft contains any of these, call them out by item ID:

- **Concept-grade slip** — name is a feeling, not an object
- **Within-set register drift** — one item in a set sounds different from the other 3
- **Slot-illegibility** — a Charm name reads as a Lens name (or vice versa)
- **Magic creep** — an adjective from the magic register slipped in
- **Corporate creep** — a tech-spec adjective slipped in
- **Generic verb-noun coupling** — "Drain Hook" works (specific) but "Found Tool" wouldn't (generic)
- **Too-obvious portmanteau** — "Mossglass" works (terse, two materials fused); a hypothetical "Mintbottle" wouldn't (forced)
- **Set-theme dilution** — does each of the 6 set themes have a clear, distinguishable identity? Or do two sets read as variations of each other?

The set themes themselves should also pass the same bars. "Lantern Watch" is good (specific role + activity). "Old Arcology" is borderline (place name as theme — does it tell us what the SET is about, or just where the items came FROM?). Push back on weak set themes.

---

## 8 — Output format (return this structure exactly)

Return **one structured response** with these sections in order:

### A. Verdict on Claude's draft (3–5 sentences)
What's strong, what's weak, what specifically the refined pass needs to fix. No preamble — start with the verdict.

### B. Set-theme refinements
Table of 6 rows, columns: `Original set name` · `Proposed set name` · `Original theme` · `Proposed theme` · `Why change (or "keep")`.

### C. Refined 24-item roster
Six tables, one per set, each with 4 rows. Columns: `ID` · `Name (proposed)` · `Slot` · `One-line material` · `Original name (if changed)` · `Why change (or "keep")`.

For items you keep unchanged, fill `Why change` with `keep — <one sentence why this name passes the rubric>` so we know you considered it rather than skipped it.

### D. Aggregate distribution check
Confirm: 8 Lens / 8 Kit / 8 Charm globally · 4 items per set · each set has at least 2 slots represented · no duplicate IDs.

### E. Anything Claude got materially wrong
1–3 bullet points. Be direct. If the draft is broadly fine and only needs naming polish, say that. If there's a structural problem (e.g., set-theme overlap between Beacon Relay and Old Arcology), flag it explicitly.

### F. Anything OUT of the brief that you'd flag for Claude
Optional 1–3 bullets. If you noticed something tangential (a weak rubric criterion, a world-fiction inconsistency, a slot-name issue) but it's NOT in your scope to refine — flag it for Claude's downstream consideration, then stop.

### G. Stop
Do not propose extending to 48 items, do not propose adding a 7th set, do not propose changing the palette, do not propose moving to a different generation tool. The "OUT of scope" list in §4 is the wall.

---

## 9 — Anti-loop clauses

Read these three times before responding:

- **You are not asked to be agreeable.** A response that returns Claude's draft with two minor name swaps and "looks great!" wastes the round-trip. If the draft is broadly fine, defend that conclusion against this rubric and the dev moves on.
- **You are not asked to expand scope.** No 25th item. No 7th set. No "while we're at it, what about a 6th rarity tier?"
- **You are not asked to second-guess the locked items.** If you have a strong argument against a locked item (palette, slot count, etc.), file it as a §F flag — do not rewrite it.
- **You are not asked to write the Gemini brief.** That artifact already exists at `docs/archive/prompts/drop_icons_v1_GEMINI_DESIGN_PROMPT.md`. Your output goes to its §5; everything else in that brief stays.
- **You are not asked to debate process.** "Have you considered using GPT for the icon generation instead of Gemini?" — no. The pipeline tool is locked. Just refine the roster.

---

## 10 — Final framing for the dev

After GPT returns its response, the dev pastes it back into Claude. Claude then:
1. Diffs GPT's refinements against the original draft
2. Accepts changes that pass the rubric
3. Pushes back on changes that introduce drift or violate the locked items
4. Updates §5 of `drop_icons_v1_GEMINI_DESIGN_PROMPT.md` with the merged final roster
5. Commits + pushes the updated brief

GPT does NOT need to think about Claude's diff/merge step — return clean output and that step happens elsewhere.

---

**End of collaboration prompt. GPT, return §A–G now.**
