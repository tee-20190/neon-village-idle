# Drop Icons v1 — Gemini Design Brief

**Status:** Roster v1.1 — 2026-05-08. Refined via GPT 5.5 Pro Extended adversarial pass per `drop_icons_v1_roster_refinement_GPT_COLLAB_PROMPT.md`. 3 set names + 9 item names changed; 15 items + 3 set names kept. IDs updated to match display names so codex slice 0.15 inheritance stays clean. First Gemini bulk lane post-flagship-queue.
**Position in pipeline:** Gates Slice 0.15 (Drop Roster + Tables). Codex slice 0.14 (Drops Sim Foundation) ships with 6 starter defs and renders icons via fallback rectangles when assets are missing — so this brief does NOT block 0.14, but MUST land before 0.15 ships.
**Reference docs:**
- `docs/HYBRID_ROADMAP_2026_05_07.md` (strategic lock — 24 → 48 drops, 6 sets, 5 rarity tiers)
- `docs/slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md` (engine spec)
- `docs/archive/prompts/unified_reveal_frame_styleboard_v1_CLAUDE_DESIGN_PROMPT.md` (rarity frame contract — icons sit INSIDE these frames)
- `visuals/STYLE_GUIDE.md` (palette + tone anchors — locked)
- `reference_style_lock` memory (palette mirror)

**Tool:** **Gemini Nano Banana Pro (NB2 Pro)** primary; **Nano Banana** acceptable for simpler line-style items (judgment call per item — see §6).

---

## §0 — TL;DR for the operator

You are generating **24 unique item icons** for the Expedition Drops system. Each icon is a **single small painted object on a transparent background**, framed at runtime by one of 5 rarity-tier frame chromes (those frames already exist as React components from the Unified Reveal/Frame Styleboard). The icon itself does NOT change per rarity — frame chrome conveys rarity, icon conveys identity.

24 items split into:
- **3 slots:** Lens (8), Kit (8), Charm (8) — slot determines which of the 3 active equip positions on the player accepts the drop
- **6 sets:** Canal Silt, Lantern Watch, Greenline Cuttings, Beacon Relay, Switchyard Hand, Hatch Dust — set membership grants completion bonuses
- Each set contains exactly 4 items spanning multiple slots (no slot-pure sets)

After v1 ships, the EA expansion adds 24 MORE items to reach 48 total + 4 more sets (10 total). Plan generation order so the v1 24 establish all 6 set visual languages clearly enough that the EA-24 follow-on can extend each set without style drift.

---

## §1 — One-paragraph context (the fiction the painter is serving)

> Neon Village is a cozy expedition-idle game set in a damp, lantern-lit village called Rainline Commons that sits at the edge of a permanent rain front. Beyond the rainline lies the world that did not finish ending — old highways, sunken canals, signal pylons that still hum, an arcology nobody enters. Crews dispatch from the village's Lantern Gate to bring back biomass, scrap, route data, and **occasionally something rare**. The Drops are those rare things. They are not weapons. They are not magic items. They are tools, lenses, charms, scrap-with-meaning that a returning crew tucks into the crate next to the biomass — *"thought you might want this"*. The village notices them. The painter's job is to make each one feel like an object you could pick up off a damp wooden shelf.

---

## §2 — Locked palette (mirror — paste verbatim into every prompt)

```
--ink            #080a12   deep background, sky, deep shadow
--ink-soft       #10131f   mid-shadow, interiors, panel surface
--mint           #84f7d5   PRIMARY ACCENT — lanterns, plant glow, route memory, mint moss, mint hairline
--sky            #79d9ff   COOL NEON — water reflections, beacon trim, sky-blue cloth
--coral          #ff8c8c   warning, expedition-active, danger trim — RARELY used in drops (only sparing accents)
--amber          #ffca7a   warm windows, lanterns, attention badges, lantern bead glow
--violet         #9aa2ff   distant signal pylons, archive UI, cool secondary, arcology dust
--text           #ecfff8   body copy, inscription text
```

**No hue outside this table is admissible.** No cyan-greens, no hot pinks, no true reds, no chrome polish, no white surfaces. If a generation introduces an unlisted hue, reject and regenerate.

---

## §3 — Tone anchors (yes / no list — paste verbatim)

**YES:** patched glass · sealed seams · tape · zip ties · blue-tarp repairs · steam from grates · drips · pooling water · vines climbing repurposed signage · glowing moss in cracks · lanterns on cable · improvised antennas · drones with personality · soft amber windows · scratched brass · waxed cord · canvas straps · leather wraps · oxidized copper · mint moss in seams · violet patina on old metal · etched script · trapped warmth in glass beads (reflection, not aura) · hand-tied knots · dust caught in light · single material highlights · river silt · canal scum · brass patina.

**NO:** chrome · mirror polish · aggressive holograms · clean corporate tech · cyberpunk red-magenta-only palette · visible weapons · blood · body horror · crowds · anime faces · real-language text on background signage · screen-glow halos · foil shimmer · holographic gradients · rainbow chrome · loot-burst particles · "MAGIC" sparkles · "LEGENDARY!" stamps · gem-sockets · stat-roll numbers floating around the icon · jewel-encrusted-everything · rarity auras radiating off the object · "magic essence" inner glow that reads as supernatural rather than reflected light · weapons of any kind (no swords, no guns, no daggers — these are TOOLS not weapons).

**Light-on-material policy:** when an item description references inner glow or warmth (lantern bead, signal pip, dust vial), render it as **trapped reflection / caught warmth in the material itself** (a single warm highlight inside glass, a single cool reflection on a faceted surface), NEVER as a halo or aura emanating outward from the object. Light belongs to the material, not to a fictional power.

**Adjacency reference:** Stardew Valley × Citizen Sleeper × Disco Elysium painterly damp × Norco machinery still working. NOT Cyberpunk 2077, Stray, Diablo, Hades, Path of Exile, any ARPG loot-shower aesthetic.

---

## §4 — Per-icon technical contract

| Property | Spec |
|---|---|
| **Generation resolution** | 1024 × 1024 |
| **Final runtime resolution** | 96 × 96 (downsized post-generation) |
| **Background** | **Either solid uniform dark ink #080a12 OR transparency checkerboard** — both post-process cleanly via `scripts/process-drop-icons.py`. Reality: Google AI Studio (NB2 Pro / Nano Banana) exports JPG only; PNG-with-alpha is unavailable. When prompted for "transparent background" the model bakes a transparency-indicator checkerboard pattern into the JPG; when prompted for solid #080a12 BG the model paints a uniform dark color. The `process-drop-icons.py` script handles both: corner sampling + flood-fill at tolerance 60 bridges the two checkerboard greys (which sit ~30 RGB units apart), and the same flood handles a solid BG with margin to spare. The drop shadow at #10131f survives because it's not connected to corner BG seeds. **Per-subject caveat for glass/lens/vial items:** if the model renders the glass interior as see-through (checkerboard inside the rim), corner-only flood-fill cannot reach that enclosed region — it will read at runtime as cloudy painted glass-with-grid-noise (acceptable at 96×96 scale; defect at full-res). Use `--include-enclosed` flag with caution: it wipes any pixel matching the corner signature globally, which can over-strip subject mid-tones that share the BG grey palette. Alpha-corner check after post-process is a HARD reject criterion. |
| **Composition** | Single object, ~60–70% of frame, centered. Soft drop shadow on bottom edge ONLY (3–5px feathered, --ink-soft alpha 0.4) — no full-360 floor shadow, no contact ground. |
| **Lighting** | Key from upper-left, warm amber. Fill from below-right, faint mint or sky-blue depending on item. Rim from upper-right, faint violet at low alpha (0.15–0.20). |
| **Material vocabulary** | Granular — see §5 per-item theme/material descriptors. NEVER summary words like "fantasy magic item." |
| **Style** | Painterly damp — visible brush texture acceptable, but readable at 96×96 thumbnail. Test-shrink before approval: if silhouette goes muddy at 96×96, redo with simpler form. |
| **No text** | Items may have *suggestive* etched glyphs (squiggle script, abstract marks) but NEVER readable English on the icon itself. The set-member badge in the frame chrome carries the readable label. |
| **Aspect** | Square. No banner, no cropped edges, subject fully contained inside the 1024 frame with ~10% margin. |

---

## §5 — The 24-item visual roster (canonical — codex slice 0.15 inherits item names + IDs from this section)

### Set 1 — Canal Silt
*Theme: silt-wet canal salvage · Materials: oxidized copper, mint moss, river silt, water droplets, waxed cord, rust + mint*

| ID | Name | Slot | Material vocabulary |
|---|---|---|---|
| `drop.silt_glass` | Silt Glass | Lens | small antique brass-rimmed circular magnifier · slightly cloudy glass · single water droplet caught on the lens · mint moss and grey-mint canal silt gathered along the rim · scratched brass · 1 amber pinpoint reflection caught in the glass |
| `drop.canal_spool` | Canal Spool | Kit | coil of mint-oxidized copper wire wrapped around a small wooden spool · waxed cord tying the loose end · faint rust where the wire meets the wood · drip of water on the spool's underside |
| `drop.drain_hook` | Drain Hook | Kit | rusted iron drainage hook · mint moss in the curve · short loop of waxed cord at the eye · single amber pip where light catches the hook's tip |
| `drop.pebble_knot` | Pebble Knot | Charm | three small mint river-pebbles tied in a flat hand-knotted waxed cord pattern · faint sky-blue cool reflection on the wettest pebble · cord ends frayed |

### Set 2 — Lantern Watch
*Theme: lantern-tending pocket objects · Materials: amber glass, brass, leather, waxed wick, carved bone, trapped warmth (reflection, not aura)*

| ID | Name | Slot | Material vocabulary |
|---|---|---|---|
| `drop.amber_loupe` | Amber Loupe | Lens | small amber-tinted jeweler's loupe on a short brown leather strap · brass body with hand-tooled chevron pattern · single amber highlight caught inside the glass · 1 amber pinpoint reflection at the eye-side rim |
| `drop.wick_trimmer` | Wick Trimmer | Kit | old brass wick scissors · carved bone handles with mint-stained inset · single waxed wick threaded through one finger-loop · amber-warm metal patina |
| `drop.match_tin` | Match Tin | Charm | small battered painted tin matchbox · paint half-flaked revealing pale brass · single matchstick laid diagonally across the closed lid · faint amber reflection on the matchhead's red tip · waxed cord wrap around the body |
| `drop.lantern_bead` | Lantern Bead | Charm | single round amber glass bead strung on a frayed brown waxed cord · single warm highlight trapped INSIDE the bead's curvature (a caught reflection, not an outward aura) · cord ends knotted with a tiny brass bell |

### Set 3 — Greenline Cuttings
*Theme: early botanical samples from beyond the rainline · Materials: living wood, sap, mint moss, curled fern frond, sealed seedpod, glass tube of green sap*

| ID | Name | Slot | Material vocabulary |
|---|---|---|---|
| `drop.mossglass` | Mossglass | Lens | small round glass disc fully grown over with mint moss EXCEPT for one clear corner (about 25% of the surface) · brass rim mostly hidden under moss · faint amber pinpoint reflection visible through the clear corner |
| `drop.fern_tube` | Fern Tube | Lens | rolled-fern viewing tube — a single tightly-curled young fern frond bound with green twine into a thumb-length peep · pale mint-green fronds · sap-glistening texture · faint amber pip at the rolled-end opening |
| `drop.graft_tube` | Graft Tube | Kit | clear glass tube of clear-amber sap with one tiny mint shoot suspended inside · capped with two living-wood plugs at top and bottom · green twine wrapping the tube body · waxed-cord bow tying the bundle |
| `drop.seed_pod` | Seed Pod | Charm | closed brown-grey teardrop seed pod · single faint mint hairline crack along the spine hinting at imminent split · 1 amber pinpoint where light hits the crack · faint dust of mint-spore on the pod's underside |

### Set 4 — Beacon Relay
*Theme: pylon-field signal pieces · Materials: copper wire, sky-blue glass, brass, violet paper tags, folding brass instruments, small marked receivers*

| ID | Name | Slot | Material vocabulary |
|---|---|---|---|
| `drop.pylon_mirror` | Pylon Mirror | Lens | tiny parabolic dish (~3-inch) on a folding brass tripod · dish interior is sky-blue tinted reflective surface · 1 amber pinpoint reflection at the focal point · faint violet rim around the dish edge · waxed-copper antenna feed running into the dish base |
| `drop.antenna_glass` | Antenna Glass | Lens | copper-wire-wrapped quill-shaped antenna — straight metal shaft with copper wire spiraling along most of the length · pinhead-sized sky-blue glass peep set near the tip (this is the lens function) · 1 amber pinpoint reflection at the glass peep · violet paper tag tied with waxed cord at the base |
| `drop.relay_coil` | Relay Coil | Kit | round coil of waxed copper wire (~2-inch diameter) · violet paper tag tied to the loose end with waxed cord · single sky-blue glass bead threaded onto the wire mid-coil · faint amber pinpoint at the tag's edge |
| `drop.signal_pip` | Signal Pip | Charm | small violet glass pip (~1-inch sphere) set into a thin tin band like a finger ring · single sky-blue cool reflection caught INSIDE the pip's curvature (trapped light, not outward glow) · 1 amber pinpoint at the band's seam · waxed-cord lanyard knotted to the band |

### Set 5 — Switchyard Hand
*Theme: maintenance-hand pocket tools · Materials: oil-stained leather, iron, brass wrench heads, waxed twine, mint-flag tags, blue-oily cloth*

| ID | Name | Slot | Material vocabulary |
|---|---|---|---|
| `drop.wrench_lens` | Wrench Lens | Lens | small magnifying glass built into the open jaw of a brass wrench head — wrench is mint-handled · glass is in the wrench-jaw cavity · 1 amber pinpoint reflection at the magnifier's center · faint oil-stain on the wrench grip |
| `drop.pipe_strap` | Pipe Strap | Kit | short leather strap (~6 inches) with an iron buckle · drainage tag (mint-paint flag) on the strap's free end · oil-stained leather darkening near the buckle · waxed-twine binding on the buckle pin |
| `drop.oil_cloth` | Oil Cloth | Kit | small folded blue-tinted oily cloth (~3-inch folded square) tied with brown waxed twine · faint sky-blue oil-sheen on the cloth's visible folds · 1 amber pinpoint at the knot |
| `drop.bolt_lanyard` | Bolt Lanyard | Charm | single iron bolt (~2-inch) strung on a brown waxed-cord lanyard worn around the neck · mint-paint flag etched into the bolt's head · faint oil-stain at the threads · 1 amber pinpoint at the head |

### Set 6 — Hatch Dust
*Theme: sealed-hatch threshold objects · Materials: corroded brass, violet patina, unreadable squiggle marks (NOT readable English), sealed glass containers, dust caught in light*

| ID | Name | Slot | Material vocabulary |
|---|---|---|---|
| `drop.etched_glass` | Etched Glass | Lens | small corroded brass-rimmed glass disc (~3-inch diameter) · faint unreadable squiggle marks etched around the rim (abstract glyph marks, never readable English) · violet patina on the brass · 1 amber pinpoint reflection at the glass center · faint dust of violet on the lower rim |
| `drop.hatch_wrench` | Hatch Wrench | Kit | oversized old brass wrench head (~4-inch) · violet patina on the metal · 1 amber pinpoint reflection at the wrench's adjustable cog · faint dust accumulation in the jaw recesses · waxed-cord wrap around the handle base |
| `drop.patina_coin` | Patina Coin | Charm | old metal coin (~1.5-inch) · half-faced engraving (the half visible shows a stylized lantern silhouette) · violet patina across the obverse · faint mint pip at the coin's edge · brown waxed-cord lanyard threaded through a small drilled hole at the top |
| `drop.dust_vial` | Dust Vial | Charm | sealed clear glass vial (~2-inch tall) with violet dust inside · brass cap · waxed-cord lanyard around the neck · single violet glint visible only when light catches the dust (reflection on suspended particles, not an inner aura) · 1 amber pinpoint at the cap's seam |

---

## §6 — Generation pipeline (operational instructions)

### Tool selection per item
- **Default: NB2 Pro** for every item. Higher fidelity, stronger material rendering, better palette adherence on first attempt. Each NB2 Pro generation costs more than Nano Banana but produces shippable-first-shot quality more reliably for small painted objects.
- **Fallback to Nano Banana** ONLY for items with simple silhouettes (`drop.bolt_lanyard`, `drop.pebble_knot`, `drop.signal_pip`) where NB2 Pro's added cost isn't justified. Test-shot one Nano Banana item per set first before committing the full set; if Nano Banana drift breaks set coherence, fall back to NB2 Pro for everything.

### Generation order (set-locked, not slot-locked)
Generate one full set at a time, all 4 items in immediate succession, BEFORE moving to the next set. This locks the set's material vocabulary in your visual short-term memory and in the tool's recent-output bias. Cross-set generation order:

1. **Canal Silt** (4 items) — canonical mint-rust set, locks the base painterly damp aesthetic
2. **Lantern Watch** (4 items) — warm-amber set, validates the warm side of the palette holds
3. **Switchyard Hand** (4 items) — oil-stain industrial set, validates muted palette items
4. **Beacon Relay** (4 items) — sky-blue/violet cool set
5. **Greenline Cuttings** (4 items) — botanical preview set, deliberately last among "village" sets so green/biomass doesn't bleed into the others
6. **Hatch Dust** (4 items) — violet-patina ruin set, last because its palette is the most distinct and won't drift the earlier sets

### Tile/recolor strategy (variants — NOT for the 24 base items)
The 24 base items are **each unique single-shot generations**. No tile-and-recolor for the base 24.

The "tile + recolor" pipeline applies to the **EA expansion (items 25–48, post-v1)** as follows:
- For sets that share a clear motif (e.g., Lens family of magnifiers, Charm family of small-talisman items), batch 2–3 EA items into a single 3-cell contact-sheet generation, then split + transparent-BG-process per cell. This locks coherence within a sub-family.
- Recolor variants apply ONLY when an EA item is a clear hue-shift of an existing v1 item (rare; we want unique items, not palette swaps). Default to fresh single-shot generations for EA items unless time pressure forces otherwise.

### Per-generation prompt template (use for every shot)

The post-processor (`scripts/process-drop-icons.py`) handles BOTH BG patterns the model produces — transparency-checkerboard (when prompt says "transparent background") and solid-color (when prompt says "solid #080a12 BG"). Pick whichever phrasing produces the cleanest SUBJECT (round 1 evidence: shorter prompts produce on-spec subjects; longer prompts with explicit BG steering can over-restrict the model and trigger palette-spread drift). Default to the shorter "transparent BG" template below; switch to the solid-BG variant only if the model keeps adding BG artifacts (palette swatches, grids, captions) that resist the no-decorative-chrome clause.

**Default template (preferred — shorter, less subject drift):**

```
Single small painted object on a transparent background. Painterly damp style, Stardew × Citizen Sleeper × Disco Elysium. Square 1024×1024 frame, subject occupies ~65% centered with ~10% margin all sides. Subject: <ITEM NAME from §5>, described as: <MATERIAL VOCABULARY from §5>.

Lighting: key from upper-left warm amber (#ffca7a), fill from below-right faint mint (#84f7d5), rim upper-right faint violet (#9aa2ff at 0.18 alpha). Single soft drop shadow at the bottom edge only, 3-5px feathered, dark ink (#10131f at 0.4 alpha).

Palette LOCKED to: ink #080a12, ink-soft #10131f, mint #84f7d5, sky #79d9ff, amber #ffca7a, violet #9aa2ff, coral #ff8c8c (sparing only). NO hue outside this list. NO chrome polish, NO mirror surface, NO clean corporate tech, NO weapons, NO readable English text on the object (suggestive squiggle marks acceptable). NO loot-burst particles, NO holographic gradient, NO foil shimmer, NO rarity aura, NO magic essence inner glow.

ABSOLUTELY NO palette swatch, color-grid row, color-chip strip, color-reference bar, or color-sample legend anywhere in the image. The 1024×1024 frame contains ONLY the single subject + its drop shadow + a transparent or dark-ink background. No decorative chrome, no border, no caption, no contact-sheet variants.

Subject must read clearly at 96×96 thumbnail — silhouette stays legible after downsize.

Format: JPG output is acceptable. The downstream post-processor converts the BG to real alpha=0 via flood-fill (handles both checkerboard and solid-color BG patterns).
```

**Per-subject color-lock clause (insert AFTER the material vocabulary line when the subject has a clear single-color identity to prevent palette-spread drift):**

```
SUBJECT COLOR LOCK for this icon: the subject uses ONLY <set-anchor-color> with shading variation — do NOT distribute the locked palette across this object. The locked palette list above tells you what colors EXIST in the world, not which colors to use in this single icon.
```

Round 1 evidence (Pebble Knot, 2026-05-08): the long palette list at the top of the prompt gave NB2 Pro implicit permission to use every listed color in the subject. Some rolls ignored the permission; some took it (multi-colored pebbles). The color-lock clause closes that leak for items where it matters. Use sparingly — most subjects have material vocabulary specific enough that the lock is unnecessary.

**Solid-BG fallback variant (if default keeps generating palette swatches / captions / decorative chrome despite the anti-clause):**

Replace the first sentence with: *"Single small painted object on a SOLID FLAT DARK INK background — color exactly #080a12, a single uniform color filling the entire frame behind the subject."* Add: *"For glass / lens / vial subjects: paint the glass interior as cloudy semi-opaque material with visible painted body — NEVER as see-through emptiness revealing the dark background. The glass has its own substance."*

Substitute `<ITEM NAME>` and `<MATERIAL VOCABULARY>` from §5 per item. Do not paraphrase the material vocabulary — paste the descriptor as-written.

---

## §7 — Per-set coherence rules (apply during review)

After all 4 items of a set are generated, evaluate as a group:
1. **Palette consistency** — do all 4 items share the set's signature accent (mint-rust for Canal Silt, amber-warm for Lantern Watch, violet-patina for Hatch Dust, etc.)?
2. **Material family consistency** — does the set read as "items found together" rather than "random objects"?
3. **Scale consistency** — do the items appear at approximately the same physical scale within their frames? (A pocket-sized lens and a teacup-sized vial should both occupy ~65% of frame; the player understands the frame normalizes scale.)
4. **Brush-texture consistency** — same level of painterly visible-stroke vs. cleaner finish across the set.
5. **Silhouette differentiation** — even within a set, the 4 silhouettes must be distinguishable at 96×96 thumbnail. If two items in the same set have near-identical silhouettes, regenerate the second to differentiate.

If a set fails any of (1)–(4), regenerate the offending item(s) before moving to the next set. If a set fails (5), redesign the offending item's form (consult §5 material vocabulary for alternative readings).

---

## §8 — Evaluation rubric (16 points — apply per item before approval)

| # | Criterion | Pass = |
|---|---|---|
| 1 | Transparent background | Alpha = 0 in all 4 corners (post-process if needed) |
| 2 | Palette adherence | No hue outside the 8 locked tokens |
| 3 | Subject framing | Subject fills 60–70% of frame, centered, ~10% margin |
| 4 | Single object | One subject, no scattered ornaments, no contact-sheet variants |
| 5 | Material vocabulary read | An informed viewer can identify the materials called out in §5 |
| 6 | Lighting key | Warm amber from upper-left visible in highlights |
| 7 | Lighting fill | Mint or sky-blue cool tone visible in shadow side |
| 8 | Lighting rim | Faint violet rim at upper-right, low alpha |
| 9 | Drop shadow | Single bottom-edge shadow only, soft, --ink-soft tone |
| 10 | Painterly texture | Visible brush stroke, not clean vector / not photoreal |
| 11 | Thumbnail legibility | Silhouette readable at 96×96 |
| 12 | No banned content | No chrome / no foil / no weapons / no readable English / no loot-burst |
| 13 | Set coherence | Reads as belonging to the assigned set's material family |
| 14 | Slot legibility | A player who knows Lens/Kit/Charm can guess the slot from form alone |
| 15 | Cozy tone | Object feels hand-made / scavenged / cared-for, not "epic loot drop" |
| 16 | Scale consistency | Subject scale matches other items in the same set |

**Ship threshold: ≥14/16 per item.** Below 14: regenerate. Items 1, 2, 4, 12 are HARD requirements (zero-tolerance reject if fail).

---

## §9 — Out of scope (do NOT generate in this brief)

- **Rarity frames** — already shipped via Unified Reveal/Frame Styleboard as React components. The icon does not embed a frame.
- **Set-completion banners / chrome** — set-member badge is part of the frame component, not the icon.
- **Drop reveal animations** — handled by codex (slice 0.16) using CSS / Canvas. The icon is a static PNG.
- **Drop pre-reveal "sealed" state** — the styleboard's sealed variant is a frame state, not an icon variant.
- **Modifier numbers / stat readouts** — codex renders these inside the reveal card chrome, never on the icon itself.
- **Audio stingers** — slice 0.8b (post-0.23).
- **EA expansion items 25–48** — separate brief, post-v1-validation.

---

## §10 — Filing + handoff

After approval per item:
1. Save raw JPG output from Google AI Studio as `visuals/generated/drops/_raw_<drop_id>.jpg` (~1024×1024).
2. Run `python scripts/process-drop-icons.py visuals/generated/drops/_raw_<drop_id>.jpg --drop-id <drop_id>`. The script auto-detects the BG pattern (solid color or checkerboard) by sampling 4 corners and flood-fills at tolerance 60. Output lands at `visuals/generated/drops/<drop_id>.png` with real alpha. For glass/lens/vial items where the model painted a transparent interior, add `--include-enclosed` ONLY after eyeballing whether the enclosed grey region is genuinely BG (safe to wipe) vs cloudy-glass mid-tones (will be over-stripped).
3. Verify alpha-corner check: open the PNG and confirm all 4 corners have alpha=0 (visible checkerboard in image viewer = pass; visible solid color = fail).
4. Add an entry to `visuals/ASSET_REGISTRY.md` under a new "Drops" section table mirroring the existing structure: ID · class=drop · description · 1024×1024 PNG · tool · status=approved.
5. Codex slice 0.15 will pick up `visuals/generated/drops/<drop_id>.png` directly — no further manual wiring needed beyond the drop_id matching the slice 0.15 enumeration in `src/sim/drops/`.
6. After all 24 items land + are filed, write a `project_drop_icons_v1.md` memory entry capturing the per-set evaluation summary, any mid-stream redirects, and the evaluation rubric average.

---

## §11 — Anti-scope clauses (read three times)

- **No third-axis exploration.** This brief generates exactly 24 items per the §5 roster. Adding "what if there were a 7th set" is out of scope until 0.15 ships and the EA expansion brief opens.
- **No premature EA expansion.** Items 25–48 are not generated in this brief. Locking the 24-item visual language is the entire job.
- **No icon-rarity variants.** The icon is rarity-agnostic — a Common Silt Glass and a Legendary Silt Glass use the SAME icon PNG; the rarity is conveyed by the runtime frame component alone.
- **No companion sprite work.** Companions are a separate Gemini lane that opens after this brief is ~50% through.
- **No re-opening the palette.** Locked. If a generation produces an attractive hue outside the 8 tokens, reject the generation and regenerate.

---

## §12 — Why each piece is here (read once, then act)

- **§1 fiction context** — NB2 Pro responds well to a single grounding paragraph that names the world's tone. Without it, the tool defaults to generic fantasy-game-icon aesthetic.
- **§2 palette** — locked palettes prevent the slow drift across 24 generations that would otherwise creep into a 25th item that no longer matches set 1.
- **§3 yes/no list** — the "no" half is the load-bearing half; NB2 Pro's training set is loud with chrome / holographic / loot-burst aesthetics and must be explicitly steered away from them.
- **§5 roster** — the material-vocabulary granularity is the core of `feedback_prompt_precision` discipline. Summary words ("a magic charm") produce generic output. Granular descriptors ("three small mint river-pebbles tied in a flat hand-knotted waxed cord pattern") produce shippable output.
- **§6 generation order** — set-locked sequencing is faster + more coherent than slot-locked because set-coherence is the higher-stakes failure mode (a failed slot read can be rescued by the frame; a failed set read breaks the collection fantasy).
- **§7 set coherence review** — catching set-level drift after 4 items is cheaper than catching it after 24.
- **§8 rubric** — same evaluation discipline as the flagship surfaces, scaled to the smaller asset class.
- **§11 anti-scope** — solo-dev pipeline; scope creep on a 24-item lane silently doubles its duration.

---

## §13 — Naming principles inherited from v1 (preserved for EA expansion brief author)

These principles emerged from the GPT 5.5 Pro Extended adversarial pass on the v1 24-item roster (2026-05-08). They are not operationally relevant for the v1 Gemini operator — the v1 names are already locked in §5. They MATTER for whoever writes the EA expansion brief that adds items 25–48 + 4 more sets, so the EA roster doesn't drift from v1's register.

### The 9 naming rules

1. **Object grade, not concept grade.** "Wick Trimmer" reads as an object you could pick up; "Resilience" reads as a concept. Object-grade names ship.
2. **Two-word maximum.** One word preferred for highest-evocation names ("Mossglass," "Pebble Knot," "Match Tin"). Three words admissible only when the third word adds a specific material qualifier — none in v1 use three words after the GPT pass.
3. **Material-anchored.** The name names a material or recognizable object class. "Silt Glass" works (silt + glass = identifiable). "Whisper Light" doesn't (vague atmosphere).
4. **Set-coherent.** Within a set, names share a register. Canal Silt items should sound like Canal Silt items — not one named "Silt Glass" and another named "Mystic Echo."
5. **No magic register.** Forbidden words: rune, sigil, talisman, charm of [vague], mystic, blessed, ancient, eternal, soul-, spirit-, essence-, divine-. Even "Charm" as a SLOT is admissible only because it grounds in folk-charm tradition (a lucky bead, a rabbit's foot) — it must NOT escape into "Charm of Whispers" in EA expansion.
6. **No corporate register.** Forbidden: -tron, -tech, -corp, -fyx, brand-style portmanteaus, spec-sheet language ("Mark IV," "v2.0," "+15 efficiency"). The world ate the corporations; their naming logic shouldn't survive.
7. **Slot legibility.** A player should be able to roughly guess slot from name. "Canal Spool" → Kit. "Amber Loupe" → Lens. "Patina Coin" → Charm. If two items in the same set have inverted slot-readings, revise.
8. **Memorable, not generic.** "Match Tin" is memorable (specific object). "Old Box" is generic. The roster should produce N distinct mental images, not N variations of "old thing."
9. **The name should still work when shown without its set header.** Set / route / location words can SUPPORT the name, but they should not be the only thing making the object legible. If a name only reads correctly when the set badge is visible, the name is leaning on the set; the set should be free to drop the name (in tooltips, in collection codex flat-list views, in flavor text) without the object becoming unrecognizable. Test by reading each EA expansion item name without its set context — does it still evoke a specific object?

### The light-on-material discipline

When EA expansion items reference inner light, glow, or warmth in their material vocabulary, the descriptor MUST express the light as a property of the material:
- **Reflection** — a single highlight caught on a curved surface
- **Trapped light** — warmth visible inside a translucent material
- **Material behavior** — dust catching light, oil-sheen on cloth, water droplet on glass

Forbidden descriptor language for EA expansion:
- "rarity aura"
- "magic essence"
- "inner glow radiating outward"
- any phrasing that reads as supernatural light separate from the object's physical form

Light belongs to the material, not to a fictional power.

---

**End of brief. Run the pipeline.**
