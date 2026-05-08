# Unified Reveal / Frame Styleboard — Drop + Companion Reveal Cards × 5 Rarity Frames — Claude.ai Artifact Brief

**Target:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt.
**Output:** one self-contained HTML file with inline CSS and inline SVG. No external dependencies. Live previewable in the artifact pane.
**Drop-in target:** codex extracts pieces from this single artifact. Two reveal-card templates (Drop Reveal + Companion Reveal) become reusable React components at slice 0.16 (Drops UI) and slice 0.20 (Companions UI). Five rarity-frame primitives (Common / Uncommon / Rare / Epic / Legendary) become a shared frame component consumed by both reveal cards AND the Dispatch Locker pegboard cubbies (slice 0.16) AND the Companion Habitat codex cells (slice 0.20). One styleboard, three downstream consumers.
**Save Claude.ai's HTML output to:** `visuals/generated/claude-ai/unified_reveal_frame_styleboard_v1_raw.html`
**Post-receipt eval:** apply the 16-point self-rubric in §9; then run the project-wide visual evaluation pattern documented in `reference_claude_ai_design_tier`. Target ≥14/16 to ship. Below 14: redo before delivery.
**Provenance:** week-4 flagship in the hybrid roadmap asset queue (`docs/HYBRID_ROADMAP_2026_05_07.md` §"Asset pipeline" lines 162-166: "Drop rarity frames/foils | 5 | One Claude.ai flagship styleboard | Codex implements as reusable card components" + "Reveal card templates | 2 | One Claude.ai flagship styleboard | Drop Reveal + Companion Reveal share styleboard"). Authored 2026-05-08. Follows Dispatch Locker (week 1, 15/16), Companion Habitat (week 2, 16/16), Atlas Evidence Ledger (week 3, 16/16). Followed in week 5 by Sister-Chain Anchor Scenelet.
**Lessons applied from prior shots:** alternate-state markup variants (sealed pre-reveal / set-member badge / reveal in progress) ship inline as visible examples with HTML-comment markup contracts above first instances. Three consecutive UI flagships (Companion Habitat, Atlas Evidence Ledger) have landed 16/16 by treating alternate-state contracts as load-bearing.
**Design-adjacency lock:** these reveal cards composite INTO the Dispatch Locker and Companion Habitat panels at codex wire-up. They share the locked dark palette (`--ink` / `--ink-soft` background, `--mint` / `--amber` accents) — NOT the `--paper-*` family used by Atlas and Evidence Ledger. The reveal cards are objects displayed inside lit interior panels, not pages in a notebook.

---

## Paste this into Claude.ai (verbatim, top to bottom)

```
You are designing a UNIFIED REVEAL / FRAME STYLEBOARD for NEON VILLAGE, a cozy expedition-idle game shipping to Steam Early Access mid-2027. The styleboard ships as a single artifact that codex extracts THREE downstream consumers from: a Drop Reveal card template, a Companion Reveal card template, and FIVE rarity-frame primitives shared between them. The brief is unique in the asset queue — earlier flagships defined ONE surface; this one defines a multi-asset reference sheet so codex can build reusable React components without authoring each rarity / each card type independently.

The fiction: Rainline Commons is a hillside village patched together from repurposed corporate infrastructure. Crews dispatch beyond the rainline and return with salvaged equipment + occasional companion creatures. When they return with something new, the village briefly displays it: an item gets stuck on a paper-tape clip on the Dispatch Locker pegboard; a companion is gently introduced to a perch in the Companion Habitat. THESE DISPLAYS ARE THE REVEAL CARDS. They are not lootbox prize windows. They are not "GACHA REWARD!" pop-ups. They are the moment of "huh, the crew brought back something we haven't seen before" rendered as a small card sitting under the lantern light. The rarity frame around each card communicates the find's significance through a strict cumulative-escalation chrome rule (each tier ADDS one mark to the prior tier — no shouting, no foil, no burst rays). The reveal card itself shows the item or companion silhouette + a diegetic name + a single sentence of cozy flavor + the relevant numeric promise (modifier readout for drops, bond-start hint for companions). Reference adjacencies: Stardew Valley shop-stand display (cozy presentation, no celebration shout) × Spiritfarer character introduction cards (warm rim-lit silhouette, soft type) × actual physical wabi-sabi salvage shop ledgers (paper-tape labels, hand-lettered annotations, rarity expressed via the smallest deliberate marks rather than the largest). NOT a casino prize reveal. NOT a card-game collectible chrome stack. NOT a Pokémon TCG holographic foil. NOT JRPG gacha 5★ shimmer.

The Dispatch Locker (already shipped) defines the dark-interior visual language: `--ink` (#080a12) deep ink background, `--ink-soft` (#10131f) panel ink, `--mint` (#84f7d5) accent for active/seen state, `--amber` (#ffca7a) warm fictional warmth, hand-built SVG silhouettes with --ink fill and --line-strong stroke. The Companion Habitat (also already shipped) extends this with mint moss-glow halos and amber lantern bulbs. THIS PAGE INHERITS THAT DARK LANGUAGE. Reveal cards are objects sitting on a lit ink surface, never on paper.

This is a one-shot brief: produce one self-contained HTML artifact with inline CSS and inline SVG showing all 10 reveal cards (5 drops × 5 rarities + 5 companions × 5 rarities) plus the 5 isolated rarity-frame primitives below them. No alternates. Land it.

==========================================
1. WHAT THIS STYLEBOARD IS (one paragraph)
==========================================

A 16:10 dark-interior styleboard panel (1600×1000 reference) showing THREE rows of content stacked vertically. Row 1 (top card row): five Drop Reveal cards left-to-right, escalating Common → Uncommon → Rare → Epic → Legendary, each a complete reveal card with its rarity-specific frame applied + concrete drop content (item silhouette, name, slot tag, modifier readout, route origin, flavor sentence). Row 2 (middle card row): five Companion Reveal cards left-to-right, same rarity escalation, each a complete reveal card with companion silhouette, name, family tag, bond-start hint, habitat hint, flavor sentence. Row 3 (bottom legend strip): five isolated rarity-frame primitives shown without card content — just the chrome — so codex can extract the frame component cleanly. Each row has a small Caveat cursive section header on the left margin ("the locker brought something back" / "the habitat has a new resident" / "rarity frame primitives — extracted chrome only"). The whole panel sits on `--ink` deep ink with subtle ambient lantern bloom in the corners. Reads as a reference sheet pinned to the wall above a workbench, NOT as an in-game UI surface — codex will extract pieces and composite them into Locker and Habitat at component-level.

This is a multi-asset styleboard, not a single panel. Codex will:
  (a) extract each rarity-frame primitive as a single reusable `<RarityFrame rarity="..." />` React component;
  (b) extract the Drop Reveal card chrome as `<DropRevealCard drop={instance} />` consuming the rarity frame;
  (c) extract the Companion Reveal card chrome as `<CompanionRevealCard companion={instance} />` consuming the same rarity frame.
Your job is the chrome — every card populated with PLACEHOLDER content (concrete drop names, companion names, modifier values, flavor sentences) that codex will swap for live state at wire-up. The structure must be data-bindable; the chrome must be ship-grade. Sealed pre-reveal variant + set-member badge variant ship as visible examples per §4 / §5 — the alternate-state contract pattern that delivered Companion Habitat 16/16 and Atlas Evidence Ledger 16/16.

==========================================
2. LOCKED PALETTE (do not introduce new hues)
==========================================

These hex codes are committed in src/index.css and every shipped asset. Use these only. Tone with opacity, never with new hues. Define them on :root as CSS custom properties matching these exact names. THIS SURFACE USES THE DARK-INTERIOR PALETTE — NOT the `--paper-*` family. Reveal cards are dark-background objects, not journal paper.

  --ink            #080a12   deepest interior background, deepest stroke, card body deep wells
  --ink-soft       #10131f   card-body surface lift above background, panel-strip ink, secondary chrome
  --mint           #84f7d5   accent — Uncommon hairline, Rare/Epic/Legendary inner border, "set-member" badge stroke, small "new!" pip when applicable
  --sky            #79d9ff   FORBIDDEN on this styleboard (kept as a scene-state token for active route water cues; not for reveal chrome)
  --coral          #ff8c8c   FORBIDDEN on this styleboard (warning hue, never appears on cozy reveals)
  --amber          #ffca7a   warmth — Rare pinpoint pip, Legendary wax seal, modifier-readout numeric accent, lantern-bloom corner glow, set-completion chrome
  --violet         #9aa2ff   atmospheric — Epic frame faint outer-ring tint only, used at low alpha (0.18-0.22) and never as a saturated chrome color
  --text           #ecfff8   card name + flavor primary screen text on dark ink
  --text-mute      rgba(236,255,248,0.68)   secondary screen text — subtitles, route tags, family tags, dates
  --line           rgba(132, 247, 213, 0.22)   faint mint hairline — Uncommon frame inset, dashed pre-reveal placeholder, sub-grid lines
  --line-strong    rgba(132, 247, 213, 0.52)   strong mint hairline — Legendary inner border, set-member badge stroke, focus ring

LIGHT recipe on the panel:
  Key:    overhead lantern ambient amber bloom in two corners (upper-left + upper-right) at low alpha, fading to deep --ink at center. The reveal cards sit in pools of warm light, not floodlit.
  Rim:    faint --ink-soft inset shadow at all panel edges — the styleboard sits inside a wood-frame display.
  Bounce: amber wax-seal warmth on Legendary frames + ambient amber pinpoint on Rare/Epic/Legendary frames.
  No paper. No deckle. No fold creases. No water stains. No hand-torn edges. This surface is interior dark, not journal paper.

NEGATIVE LIST (hard rejects):
  No paper-* tokens — those belong to Atlas and Ledger, not reveal cards.
  No pure white surfaces — text on dark ink uses --text (#ecfff8), never #ffffff.
  No screen-glow effects on Common or Uncommon frames — those tiers are quiet.
  No saturated red, no hot pink, no gold, no neon-magenta, no neon-purple.
  No skeumorphic chrome (no "metallic frames" / "polished chrome borders" / "glossy buttons" / "beveled edges").
  No casino tropes: no "RARE!" / "EPIC DROP!" / "LEGENDARY!" celebration copy, no foil burst, no shimmer, no holographic gradient, no rainbow chrome, no rainbow cycle, no animated rarity name flashing, no "TAP TO REVEAL" overlay, no countdown timer.
  No card-game TCG references: no "MANA COST" / "HP" / "ATTACK" / "DEFENSE" / "SET ID" / "CARD NUMBER" — these are diegetic salvage cards, not collectible-card-game stat blocks.
  No JRPG quest log copy: no "REWARD: …", no "OBJECTIVE", no quest-icon tags.
  No characters, no faces, no people, no NPC portraits.
  No emoji, no icon fonts.
  No particle systems, no sparkles, no lens flares, no light shafts, no god-rays, no fireflies, no confetti, no burst rays, no shockwave effects.
  No tier shouting — the rarity is communicated via the cumulative frame chrome AND a small Caveat cursive subtitle line, NEVER a giant "LEGENDARY" banner.

==========================================
3. TONE ANCHORS
==========================================

YES:
  Dark interior. Deep --ink background with two lantern bloom pools at upper corners. Cards sit on the panel like salvaged items pinned to a workbench. Each card is a small rectangular surface in --ink-soft with the rarity-frame chrome applied and a hand-built SVG silhouette of the item or companion in the upper portion. Names in Fraunces serif italic, cozy diegetic — "Tin Bottle Lens" not "Common Lens +1%". Modifier readouts in Inter small-caps in --amber for the numeric value, --text-mute for the channel name — "+3%" warm amber, "supply refund chance" muted text. Flavor sentences in Caveat cursive in --text-mute italic — the cartographer's marginal note about what the crew said when they brought it back. Companion bond-start hints in Inter small-caps + Caveat cursive flavor "fluttering tonight" / "wary, watching the door". Set-member badge: a tiny ~10×10px hand-built SVG of a chain-link icon in --mint at --line-strong stroke, with a Caveat cursive label "Canal Memory · 1/2" beneath. Pre-reveal sealed variant: a card whose entire content area is replaced by a faint cross-hatched paper-tape "X" pattern in --line, with a single Caveat cursive "—" in the center, communicating "we know it's here, we just haven't unwrapped it yet." Each rarity tier ADDS one chrome mark to the prior tier — never replaces, never reduces.

  RARITY ESCALATION RULE (cumulative — each tier inherits prior chrome + adds ONE mark):
    COMMON   = card-body --ink-soft surface + 1px --paper-cool-equivalent (use rgba(132,247,213,0.18) — a quiet desaturated mint-ish hairline) outer stroke. NO inner accent, NO pip, NO ring, NO seal.
    UNCOMMON = COMMON + a single --line (mint 0.22 alpha) hairline inset 4px from the outer stroke. ONE mint hairline frame inside the frame. Nothing else.
    RARE     = UNCOMMON + a single ~3px --amber circular pinpoint pip stamped at the upper-right corner of the inner mint hairline. ONE warm dot. Nothing else.
    EPIC     = RARE + a faint --violet atmospheric ring extending ~12px OUTSIDE the card frame (radial gradient from --violet at 0.22 alpha at outermost edge, fading to 0 at the card frame edge — never inside the card body). ONE distant-pylon hint of horizon-promise. Nothing else.
    LEGENDARY = EPIC + an --amber wax seal (~16-18px diameter circle + 5-point star inside) stamped at the upper-LEFT corner, OVERHANGING the outer stroke (the seal half-bleeds outside the frame, conveying paper-tape applied after the card was made), AND a single --line-strong (mint 0.52 alpha) hairline 2px inside the outer stroke (a second concentric mint inner border). TWO additional marks at the highest tier — the seal AND the second hairline. Nothing else.

  Card content layout (every card, drop OR companion, every rarity, identical structure):
    1. ICON AREA (top ~58% of card): centered hand-built SVG silhouette (--ink fill + --line-strong stroke + 1 amber pinpoint pip at a meaningful detail). Background: a subtle radial gradient from --ink-soft at edges to slightly-lifted (~rgba(16,19,31,1.06) — use opacity stack) at center, suggesting the icon sits in a small pool of light. No sparkles.
    2. NAME LINE (next ~10%): Fraunces serif italic, --text, ~16px (drops) / ~16px (companions), centered, single line, never wraps. "Brass Glass" / "Lantern Moth".
    3. META STRIP (next ~14%): Inter small-caps, ~10-11px. For drops: a 2-piece line — slot tag in --text-mute on the left ("LENS" / "KIT" / "CHARM"), modifier readout on the right (--amber for the % value, --text-mute for the channel — "+5% RARE EVIDENCE CHANCE"). For companions: a 2-piece line — family tag on the left ("WINGED" / "QUADRUPED" / "DRONE" / "ARTHROPOD" / "GASTROPOD"), bond-start hint on the right ("BOND STARTS AT 0%" / "BOND STARTS AT +3% RARE EVIDENCE CHANCE").
    4. FLAVOR LINE (bottom ~12%): Caveat cursive italic, --text-mute, ~14px, centered, can wrap to 2 lines. For drops: cozy salvage flavor — "they found it tangled in the canal grate" / "warm to the touch when the rainline thins". For companions: cozy biological flavor — "it tucked in by the moss-tin and didn't move all night" / "kept following the lantern lift home, three nights in a row".
    5. SET-MEMBER BADGE (conditional, only present when a drop belongs to a set): a small mint chain-link SVG icon + Caveat cursive label "Canal Memory · 1/2" in the lower-left corner of the card body, INSIDE the rarity frame. Two cards in the styleboard ship with this badge: the Rare drop (Brass Glass — Canal Memory member 1) and the Epic drop (Canal Wire Kit — Canal Memory member 2). Companion cards never carry the set-member badge in v1.

NO:
  Casino reveal flourishes. Foil shimmer. Holographic gradients. Rainbow rarity bursts. "PULL!" / "ROLL AGAIN!" / "TRY YOUR LUCK!" copy. Animated tier text. Particle confetti. Lens flares on Legendary. "PERFECT IV" stat blocks. "SET COLLECTION 67%" progress chrome. Currency-cost overlays ("100 GEMS"). "CRAFTING" or "REFINEMENT" cost badges. Achievement unlock chrome.

The world: corporations failed. Their infrastructure got repurposed. The crews dispatch beyond the rainline and bring back what they find. Sometimes it's a tin lens. Sometimes it's a moth that won't leave. The rarity isn't celebration — it's "the village notices."

==========================================
4. COMPOSITION BRIEF (material-vocabulary granularity)
==========================================

The styleboard is a 3-row reference sheet. Every region must include the alternate-state visual variants specified inline below — the lesson from prior shots is that alternate states deferred to codex create wire-up gaps; the rubric §9 technical pass criterion explicitly checks for shipped variants.

ROW 1 — DROP REVEAL CARDS (5 cards left-to-right, ~38% of panel height after section header):
  Five drop reveal cards in escalating rarity. Each card is a 3:4 portrait surface ~17% panel-width × ~36% panel-height, sitting on --ink-soft surface with the rarity-specific frame chrome applied per the §3 escalation rule. Concrete content per card:

    DROP 1 — COMMON: "Tin Bottle Lens"
      Icon: a hand-built SVG of a small bottle-shaped lens — flattened oval body + thin neck + circular cap + 1 amber pinpoint pip on the lens curve. --ink fill, --line-strong stroke.
      Slot tag: "LENS"
      Modifier: "+1% ROUTE YIELD" (% in --amber, channel in --text-mute)
      Origin tag: small Caveat cursive italic in --text-mute below the meta strip — "from: salt path · early run"
      Flavor: "the crew said it was wedged in the seawall fascia"

    DROP 2 — UNCOMMON: "Mended Solder Kit"
      Icon: a small folded toolkit — rounded rectangular body + diagonal strap-line + 2 small tool nubs at the top + 1 amber pinpoint pip on the strap clasp. --ink fill, --line-strong stroke.
      Slot tag: "KIT"
      Modifier: "+3% SUPPLY REFUND CHANCE"
      Origin tag: "from: east run · 4th return"
      Flavor: "missing one solder iron, otherwise intact"

    DROP 3 — RARE: "Brass Glass" — set member
      Icon: a hand-built SVG of a brass-rimmed circular lens — concentric circles + 4 small bracket details around the rim + 1 amber pinpoint pip on a rim bracket. --ink fill, --line-strong stroke.
      Slot tag: "LENS"
      Modifier: "+5% RARE EVIDENCE CHANCE"
      Origin tag: "from: canal relay rooftops · 7th return"
      Flavor: "warm to the touch when the rainline thins"
      SET BADGE (in lower-left, inside frame): mint chain-link icon + Caveat cursive "Canal Memory · 1/2"

    DROP 4 — EPIC: "Canal Wire Kit" — set member
      Icon: a small spool-of-wire kit — circular spool + 3-strand wire arc + small clip + 1 amber pinpoint pip on the spool hub. --ink fill, --line-strong stroke. Faint --violet atmospheric ring extending outside the card frame per §3.
      Slot tag: "KIT"
      Modifier: "+6% CONDITION TOLERANCE"
      Origin tag: "from: lantern lift · 9th return"
      Flavor: "the wire still hums when it rains"
      SET BADGE (in lower-left, inside frame): mint chain-link icon + Caveat cursive "Canal Memory · 2/2"

    DROP 5 — LEGENDARY: "Watershed Lockchain" (charm slot)
      Icon: a hand-built SVG of a small ornate chain-link clasp — interlocked oval + cross-hatch detail + small tassel + 1 amber pinpoint pip on the clasp catch. --ink fill, --line-strong stroke. Faint --violet ring per Epic. AMBER WAX SEAL overhanging upper-left corner — circle + 5-point star + --amber fill at 95% + --ink stroke. Second --line-strong inner border 2px inside outer stroke.
      Slot tag: "CHARM"
      Modifier: "+8% MAJOR EXPEDITION PREP"
      Origin tag: "from: server farm dome · 14th return"
      Flavor: "it answered the rainline before the rainline answered us"

  Above ROW 1, on the LEFT margin: a Caveat cursive section header in --text-mute italic, ~14px, "the locker brought something back".

  PRE-REVEAL SEALED VARIANT (alternate state): below DROP 5, ship a 6th smaller card (~70% of the standard card scale) showing the SEALED PRE-REVEAL state. Card body is the same --ink-soft surface, but the icon area + name + meta + flavor are ALL replaced by:
    - A cross-hatched paper-tape "X" pattern in --line (mint 0.22 alpha), filling ~80% of the card's interior.
    - A single Caveat cursive "—" centered in --text-mute at ~22px.
    - The rarity frame chrome is ABSENT (no rarity is yet known until the player taps to reveal).
    - A small Inter small-caps label below the card "PRE-REVEAL — SEALED" in --text-mute 10px.
  HTML comment above this variant: <!-- pre-reveal sealed variant — codex renders this state for state.drops.pendingReveal[index] when the player has a pending drop awaiting tap-to-reveal. Reused chrome: card body surface + ambient lift; removed: rarity frame, icon, name, meta, flavor, set badge; added: cross-hatched X pattern, single em-dash, "SEALED" label. The rarity is encoded server-side; the client doesn't render the frame until the player triggers the reveal. -->

ROW 2 — COMPANION REVEAL CARDS (5 cards left-to-right, ~38% of panel height after section header):
  Five companion reveal cards in escalating rarity, identical card dimensions to ROW 1, identical card structure (icon / name / meta / flavor), but with companion-specific content per the §3 meta-strip rule.

    COMPANION 1 — COMMON: "Lantern Moth"
      Icon: hand-built SVG silhouette — moth body (oval) + two upper wings + two lower wings + segmented antennae + 1 amber pinpoint pip on the head. --ink fill, --line-strong stroke. (Match the Companion Habitat artifact's discovered-cell silhouette vocabulary — every species in the styleboard is in the canonical 12-roster.)
      Family tag: "WINGED"
      Bond-start: "BOND STARTS AT 0%"
      Habitat hint: small Caveat cursive italic in --text-mute below the meta strip — "habitat: moss-tin perch"
      Flavor: "fluttering near the lantern most of the night"

    COMPANION 2 — UNCOMMON: "Mossback"
      Icon: hand-built SVG silhouette — small quadruped body (rounded rectangular) + 4 short legs + small head with 2 ears + arched moss-detail along the spine (3-4 small humps) + 1 amber pinpoint pip on the eye. --ink fill, --line-strong stroke.
      Family tag: "QUADRUPED"
      Bond-start: "BOND STARTS AT 0%"
      Habitat hint: "habitat: blanket shelf"
      Flavor: "wary, watching the door for the first hour"

    COMPANION 3 — RARE: "Patch Drone"
      Icon: hand-built SVG silhouette — asymmetric quad body + 4 small rotor circles at corners + a taped antenna at angle + 1 amber sensor pip near the antenna base. --ink fill, --line-strong stroke. (Match the Companion Habitat artifact's PERCH II silhouette.)
      Family tag: "DRONE"
      Bond-start: "BOND STARTS AT +2% SUPPLY REFUND CHANCE"
      Habitat hint: "habitat: lantern hook"
      Flavor: "hangs by a thread, blinks in time with the lift cable"

    COMPANION 4 — EPIC: "Tin Sparrow"
      Icon: hand-built SVG silhouette — small bird body + crest at head + 2 wings folded + thin legs + 1 amber pinpoint pip on the breast. --ink fill, --line-strong stroke. Faint --violet atmospheric ring per §3.
      Family tag: "WINGED"
      Bond-start: "BOND STARTS AT +3% RARE EVIDENCE CHANCE"
      Habitat hint: "habitat: moss-tin perch"
      Flavor: "followed the crew home, three nights running"

    COMPANION 5 — LEGENDARY: "Ribbon Snake"
      Icon: hand-built SVG silhouette — long sinuous body coil + small head with 2 eye pips + faint scale-pattern along the body + 1 amber pinpoint pip on the eye. --ink fill, --line-strong stroke. Faint --violet ring per Epic. AMBER WAX SEAL overhanging upper-left corner. Second --line-strong inner border 2px inside outer stroke.
      Family tag: "SERPENT"
      Bond-start: "BOND STARTS AT +5% RARE EVIDENCE CHANCE"
      Habitat hint: "habitat: lantern hook"
      Flavor: "it slept curled around the cable like it had been waiting"

  Above ROW 2, on the LEFT margin: a Caveat cursive section header in --text-mute italic, ~14px, "the habitat has a new resident".

  REVEAL-IN-PROGRESS VARIANT (alternate state): below COMPANION 5, ship a 6th smaller card (~70% scale) showing the REVEAL IN PROGRESS state — between sealed and fully-revealed. The card shows:
    - The rarity frame chrome IS present (rarity has been determined and is being revealed).
    - The icon area is partially obscured: the silhouette is faintly drawn (--line opacity 0.22) instead of full --line-strong. A horizontal --line scan line crosses the icon at ~50% height, suggesting "the reveal is mid-render."
    - The name line shows just "—" placeholder in Fraunces serif italic --text-mute.
    - The meta strip is empty (no slot tag, no modifier).
    - The flavor line shows a single Caveat cursive "—" in --text-mute.
    - A small Inter small-caps label below the card "REVEAL — IN PROGRESS" in --text-mute 10px.
  HTML comment above this variant: <!-- reveal-in-progress variant — codex renders this state during the ~240ms cozy reveal animation between sealed and revealed. Reused chrome: rarity frame applied; modified: icon at low opacity + scan line, name as em-dash, meta empty, flavor as em-dash. The frame is committed; the content fills in over the animation duration. -->

ROW 3 — RARITY FRAME PRIMITIVES (5 isolated frames left-to-right, ~14% of panel height after section header):
  Five isolated rarity-frame primitives, sized at ~17% panel-width × ~12% panel-height each (wider than tall, ~3:2 ratio for clarity). Each frame contains NO content — just the rarity chrome on an empty --ink-soft surface, so codex can extract the frame component cleanly. Below each primitive, a Caveat cursive label in --text-mute italic ~12px naming the rarity ("common" / "uncommon" / "rare" / "epic" / "legendary"), and below THAT a tiny Inter small-caps detail line in --text-mute 9px stating which marks are present:
    COMMON: "outer stroke only"
    UNCOMMON: "+ inner mint hairline"
    RARE: "+ amber pinpoint"
    EPIC: "+ violet outer ring"
    LEGENDARY: "+ amber wax seal · + line-strong inner border"
  Above ROW 3, on the LEFT margin: a Caveat cursive section header in --text-mute italic, ~14px, "rarity frame primitives — extracted chrome only".

THE PANEL FRAME ITSELF: --ink (#080a12) deep ink background. Two ambient amber bloom pools at upper-left (0%, 0%) and upper-right (100%, 0%) — radial gradients from --amber at ~0.06 alpha at center to 0 at ~28% radius. --ink-soft inset shadow at all panel edges (~rgba(16,19,31, 0.45) at 0.5-1px) suggesting the styleboard sits inside a wood-frame display. NO paper, NO deckle, NO fold creases, NO water stains.

Mark-making rules: every chrome element is a CLEAN SVG path or a hand-built CSS gradient. Every silhouette is hand-built SVG (path, polygon, circle), --ink fill + --line-strong stroke + 1 amber pinpoint pip. NO photographic textures. NO emoji. NO bitmap images. NO foil gradients. NO holographic shimmers. NO sparkles. The icon legibility unit is the rule.

==========================================
5. LAYOUT (precise zones + data-region anchors)
==========================================

Panel aspect: 16:10, designed against a 1600×1000 reference resolution.

Container behavior:
  body { margin: 0; padding: 12px; background: #05060c; display: grid; place-items: center; min-height: 100vh; }
  .styleboard { position: relative; width: min(100vw, 1600px); aspect-ratio: 1600/1000; background: var(--ink); border-radius: 6px; overflow: hidden; isolation: isolate; }

Vertical region anchors (% of panel height, top to bottom, all coordinates measured INSIDE the styleboard frame which is inset 24px from the .styleboard edges):
  Top header strip (panel title chrome — see below):     ~1% → ~5%
  ROW 1 section header (left-margin Caveat label):       ~6% → ~9%
  ROW 1 Drop reveal cards (5 main cards + sealed variant): ~10% → ~46%
  ROW 2 section header:                                    ~47% → ~50%
  ROW 2 Companion reveal cards (5 main + reveal-in-progress variant): ~51% → ~87%
  ROW 3 section header:                                    ~88% → ~91%
  ROW 3 Rarity frame primitives strip:                     ~92% → ~99%

Horizontal cell layout per ROW 1 / ROW 2:
  Left margin section header column: 0% → 6% (Caveat cursive italic label, rotated -90deg if needed, or laid horizontally inline with the row top — your call but consistent across all 3 rows)
  5 main cards: 7% → 89% with ~2% gutters between cards (each card ~16% wide)
  Sealed/Reveal-in-progress variant card: 90% → 99% (~9% wide, smaller scale ~70% of main card scale)

Horizontal cell layout per ROW 3:
  Left margin section header column: 0% → 6%
  5 frame primitives: 8% → 88% with ~2% gutters between (each ~16% wide × ~6% tall)

Top header strip (subtle, not shouting): a small Inter small-caps label in --text-mute, ~11px, centered horizontally — "DROP & COMPANION REVEALS — RARITY STYLEBOARD V1" — this is a reference-sheet identifier, NOT in-game UI chrome. The label sits in the upper margin and is barely-there.

Each region MUST be present in the DOM as `<section data-region="<name>">…</section>` so codex can introspect and translate to React. Region names:

  data-region="root"                              → outer .styleboard
  data-region="panel-backing"                     → ink background + ambient bloom pools
  data-region="header-strip"                      → top reference-sheet identifier label
  data-region="drop-row"                          → ROW 1 wrapper
  data-region="drop-row-header"                   → ROW 1 left-margin Caveat label
  data-region="reveal-card"                       → each card (10 main cards: 5 drops + 5 companions; plus 2 alternate-state cards)
                                                       attributes per card:
                                                       data-card-type="drop"|"companion"
                                                       data-card-rarity="common"|"uncommon"|"rare"|"epic"|"legendary"|"sealed"|"in-progress"
                                                       data-card-index="0..5" (indexed within row)
  data-region="card-frame"                        → the rarity chrome layer of each card
  data-region="card-icon"                         → the silhouette area
  data-region="card-name"                         → the Fraunces italic name line
  data-region="card-meta"                         → the Inter small-caps meta strip (slot/family tag + modifier/bond-start)
  data-region="card-flavor"                       → the Caveat cursive flavor line
  data-region="card-origin"                       → the Caveat cursive origin tag (drops only) / habitat hint (companions only)
  data-region="set-badge"                         → conditional set-member badge (Rare drop + Epic drop)
  data-region="companion-row"                     → ROW 2 wrapper
  data-region="companion-row-header"              → ROW 2 left-margin Caveat label
  data-region="frame-legend"                      → ROW 3 wrapper
  data-region="frame-legend-header"               → ROW 3 left-margin Caveat label
  data-region="frame-legend-cell"                 → each isolated frame primitive (5 instances)
                                                       attributes: data-card-rarity="common|uncommon|rare|epic|legendary"

Anchor verification rectangles: codex will programmatically read each region's bbox to confirm structural integrity. All regions inspectable via `document.querySelector('[data-region="…"]').getBoundingClientRect()`.

Rules:
  - ROW 1 ships 5 main drop cards indexed 0..4 (Common → Legendary) + 1 sealed pre-reveal variant card indexed 5.
  - ROW 2 ships 5 main companion cards indexed 0..4 (Common → Legendary) + 1 reveal-in-progress variant card indexed 5.
  - ROW 3 ships 5 isolated frame primitives.
  - Set-member badge appears on EXACTLY 2 cards in ROW 1: data-card-rarity="rare" (Brass Glass · 1/2) and data-card-rarity="epic" (Canal Wire Kit · 2/2). Companion cards never carry the set-member badge in v1.

Mobile / narrow viewport: at viewport width < 720px, the styleboard collapses gracefully:
  - ROW 1 + ROW 2 main cards collapse from 5-across to 2-across × 3-rows-each (Common+Uncommon / Rare+Epic / Legendary+sealed-variant). Card aspect held at 3:4.
  - ROW 3 frame primitives wrap to 2-across × 3-rows.
  - Section-header Caveat labels move from left-margin to a row-top inline position.
  - Caveat / Fraunces / Inter font sizes shrink ~10% to maintain legibility.

==========================================
6. AMBIENT MOTION (subtle, looped, atmosphere-grade)
==========================================

Motion reads as cozy ambient warmth, never reveal-shock. ALL animations must be gated by:
  @media (prefers-reduced-motion: reduce) { ...all animations: none; ...all transforms: none; }

Three motion systems — no more — and ALL slow / interior-feel, never UI-feel:

  A) STYLEBOARD-FADE-IN ON LOAD (matches the prior artifacts' fade convention):
     The whole `.styleboard` fades in over 0.6s ease-out on first render. Reduced-motion fallback: panel renders at full opacity instantly.

  B) WAX-SEAL AMBER PULSE on Legendary frames + amber pinpoints on Rare/Epic/Legendary:
     Each --amber chrome element (1 wax seal on Legendary drop + 1 wax seal on Legendary companion + amber pinpoints on Rare/Epic/Legendary frames in ROW 1, ROW 2, AND the corresponding frames in ROW 3 = ~9 amber elements total) pulses warm amber ±6% bloom intensity over a 6s ease-in-out infinite cycle, staggered (each element has its own random animation-delay 0-3s). Reduced-motion fallback: amber elements stay at fixed mid-bloom.

  C) AMBIENT LANTERN BLOOM CORNER DRIFT:
     The two upper-corner ambient amber bloom pools (--amber at low alpha) drift in opacity from 0.04 → 0.08 over an 8s ease-in-out infinite cycle, staggered (left corner phase-offset by 4s from right corner). The drift is barely perceptible — adds room-feel without UI-feel. Reduced-motion fallback: bloom pools fixed at 0.06 alpha.

NO bouncing icons. NO fast pulses. NO color cycling. NO particle systems. NO scroll-triggered effects. NO mouse-follow effects. NO casino reveal flourishes. NO confetti. NO discovery-trigger flash. NO foil shimmer. NO holographic gradient cycling. NO rarity-name-flashing animation. NO ambient sound (this surface is silent).

If you find yourself wanting to add a fourth motion system — STOP. Three is the cap. The reveal-card hover lift, the card flip-from-sealed-to-revealed transition, etc. are all CODEX'S JOB at slice 0.16 / 0.20 wire-up. The artifact ships only the static styleboard with three ambient motion systems.

==========================================
7. TECHNICAL CONTRACT
==========================================

Output ONE self-contained HTML file. Structure:

  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Drop & Companion Reveal — Rarity Styleboard v1</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
      :root {
        --ink: #080a12;
        --ink-soft: #10131f;
        --mint: #84f7d5;
        --sky: #79d9ff;
        --coral: #ff8c8c;
        --amber: #ffca7a;
        --violet: #9aa2ff;
        --text: #ecfff8;
        --text-mute: rgba(236, 255, 248, 0.68);
        --line: rgba(132, 247, 213, 0.22);
        --line-strong: rgba(132, 247, 213, 0.52);
      }
      /* ...all other CSS inline, no Tailwind, no shadcn, no framework... */
    </style>
  </head>
  <body>
    <main class="styleboard" data-region="root" aria-label="Drop and Companion Reveal Rarity Styleboard">
      <section data-region="panel-backing" aria-hidden="true">
        <!-- ink background + two amber ambient bloom pools at upper corners -->
      </section>
      <header data-region="header-strip">DROP &amp; COMPANION REVEALS — RARITY STYLEBOARD V1</header>

      <section data-region="drop-row" aria-label="Drop reveal cards by rarity">
        <h2 data-region="drop-row-header">the locker brought something back</h2>
        <article data-region="reveal-card" data-card-type="drop" data-card-rarity="common" data-card-index="0">…</article>
        <article data-region="reveal-card" data-card-type="drop" data-card-rarity="uncommon" data-card-index="1">…</article>
        <article data-region="reveal-card" data-card-type="drop" data-card-rarity="rare" data-card-index="2">
          <!-- includes data-region="set-badge" -->
          …
        </article>
        <article data-region="reveal-card" data-card-type="drop" data-card-rarity="epic" data-card-index="3">
          <!-- includes data-region="set-badge" -->
          …
        </article>
        <article data-region="reveal-card" data-card-type="drop" data-card-rarity="legendary" data-card-index="4">…</article>
        <!-- pre-reveal sealed variant — codex renders this state for state.drops.pendingReveal[index] when the player has a pending drop awaiting tap-to-reveal. Reused chrome: card body surface + ambient lift; removed: rarity frame, icon, name, meta, flavor, set badge; added: cross-hatched X pattern, single em-dash, "SEALED" label. The rarity is encoded server-side; the client doesn't render the frame until the player triggers the reveal. -->
        <article data-region="reveal-card" data-card-type="drop" data-card-rarity="sealed" data-card-index="5">…</article>
      </section>

      <section data-region="companion-row" aria-label="Companion reveal cards by rarity">
        <h2 data-region="companion-row-header">the habitat has a new resident</h2>
        <article data-region="reveal-card" data-card-type="companion" data-card-rarity="common" data-card-index="0">…</article>
        <article data-region="reveal-card" data-card-type="companion" data-card-rarity="uncommon" data-card-index="1">…</article>
        <article data-region="reveal-card" data-card-type="companion" data-card-rarity="rare" data-card-index="2">…</article>
        <article data-region="reveal-card" data-card-type="companion" data-card-rarity="epic" data-card-index="3">…</article>
        <article data-region="reveal-card" data-card-type="companion" data-card-rarity="legendary" data-card-index="4">…</article>
        <!-- reveal-in-progress variant — codex renders this state during the ~240ms cozy reveal animation between sealed and revealed. Reused chrome: rarity frame applied; modified: icon at low opacity + scan line, name as em-dash, meta empty, flavor as em-dash. The frame is committed; the content fills in over the animation duration. -->
        <article data-region="reveal-card" data-card-type="companion" data-card-rarity="in-progress" data-card-index="5">…</article>
      </section>

      <section data-region="frame-legend" aria-label="Rarity frame primitives — extracted chrome only">
        <h2 data-region="frame-legend-header">rarity frame primitives — extracted chrome only</h2>
        <article data-region="frame-legend-cell" data-card-rarity="common">…</article>
        <article data-region="frame-legend-cell" data-card-rarity="uncommon">…</article>
        <article data-region="frame-legend-cell" data-card-rarity="rare">…</article>
        <article data-region="frame-legend-cell" data-card-rarity="epic">…</article>
        <article data-region="frame-legend-cell" data-card-rarity="legendary">…</article>
      </section>
    </main>
  </body>
  </html>

Rules:
  - SINGLE self-contained file. Inline <style>. Inline <svg>. ONE permitted external request: Google Fonts (Caveat / Fraunces / Inter) per the Atlas/Locker/Habitat font stack — match those weights exactly. Zero other external requests in the network panel.
  - NO <img> tags. NO bitmap textures. NO base64-embedded images. NO SVG <image href> references. Every silhouette is hand-built SVG (path, polygon, circle, line) inline.
  - NO Tailwind. NO shadcn. NO frameworks. NO library imports beyond Google Fonts.
  - All colors as :root CSS custom properties matching the locked names above. NO new hues, NO hex codes inline outside :root, NO rgb()/hsl() values outside :root EXCEPT short-form opacity overlays of palette tokens (e.g., `rgba(132,247,213,0.22)` is the same as --line and is acceptable as a literal where helpful for readability, but do not invent new hues).
  - Every region present and named per §5. Every reveal card has data-card-type, data-card-rarity, data-card-index. Every frame-legend cell has data-card-rarity.
  - All TWO alternate-state variants ship as visible examples in the artifact, NOT documented as future codex tasks. The artifact ships the sealed-pre-reveal drop variant + the reveal-in-progress companion variant with HTML-comment markup contracts above their first instances per §4.
  - The 5-tier RARITY ESCALATION RULE is structurally enforced: each tier's chrome ADDS one mark to the prior tier — never replaces, never reduces. A reader looking at the 5 frame primitives in ROW 3 should immediately see "ah, each one inherits the prior + adds one mark."
  - Panel fills its container with `aspect-ratio: 1600/1000`. Internally proportioned for 1600×1000. Use % everywhere internally.
  - Accessibility:
      * `<main aria-label="Drop and Companion Reveal Rarity Styleboard">`.
      * Each reveal card has aria-label: "<rarity> <type> reveal: <name>" — e.g., "rare drop reveal: Brass Glass" / "legendary companion reveal: Ribbon Snake".
      * Sealed variant aria-label: "Pre-reveal sealed drop card".
      * Reveal-in-progress aria-label: "Reveal in progress".
      * Frame-legend cells aria-label: "<rarity> frame primitive — extracted chrome".
      * Visible focus ring on all interactive elements (each reveal card is interactive — codex will wire a click handler at slice 0.16/0.20 to open a detail view): 2px --mint outline, offset 4px.
      * Color-contrast minimum 4.5:1 for primary text on dark ink. The --text token (#ecfff8) on --ink-soft passes contrast at body sizes; verify smaller meta-strip text (Inter 10-11px) sits at full opacity.
  - JavaScript: NONE. Pure CSS animations + hover effects. Random animation-delays per amber element embedded inline.

==========================================
8. ANTI-SCOPE — WHAT THIS STYLEBOARD IS NOT
==========================================

This is a reference sheet of cozy reveal cards + their rarity chrome. Read this section three times.

  - Do NOT add casino flourishes. No "RARE!" / "EPIC DROP!" / "LEGENDARY!" celebration copy, no foil burst, no shimmer, no holographic gradient, no rainbow chrome, no rainbow cycle, no animated rarity name flashing.
  - Do NOT add a "TAP TO REVEAL" overlay, no "PULL!" button, no countdown timer, no "next drop in N" text.
  - Do NOT add card-game TCG references — no "MANA COST", no "HP", no "ATTACK", no "DEFENSE", no "SET ID", no "CARD NUMBER", no "RARITY: 4★".
  - Do NOT add JRPG quest-log copy — no "REWARD: …", no "OBJECTIVE", no quest-icon tags.
  - Do NOT add tier shouting. The rarity is communicated via the cumulative frame chrome + a small Caveat cursive subtitle line in the frame legend ("common" / "uncommon" / "rare" / "epic" / "legendary"). No banners, no oversized rarity text, no rarity-color name treatments.
  - Do NOT redesign the rarity-escalation rule. The 5-tier escalation is fixed: outer stroke → +mint hairline → +amber pinpoint → +violet ring → +amber wax seal & line-strong inner border. Do not add a 6th rarity. Do not move or replace marks. Do not add per-tier color tints to the card body — only the chrome marks differ between tiers.
  - Do NOT add a "DUPLICATE" / "REFINEMENT +1" / "DISMANTLE" badge. Drop refinement chrome lives at the Dispatch Locker, not on the reveal card.
  - Do NOT add particle systems, sparkles, lens flares, light shafts, god-rays, fireflies, or any "wow effect" decoration. The cozy-reveal discipline IS the wow.
  - Do NOT include any text in any language other than English on this page (UI surfaces are exempt from the squiggle-only rule per `reference_gemini_label_quirk.md` — info surfaces / panels can use real English).
  - Do NOT use any color outside the locked --palette tokens (--ink / --ink-soft / --mint / --amber / --violet / --text / --text-mute / --line / --line-strong). Tone with opacity. No new hues invented for "rarity tier color."
  - Do NOT add a "VIEW DETAILS" / "EQUIP NOW" / "SEND TO INVENTORY" / "BREAK DOWN" button. The reveal card is a presentation surface; codex wires actions at slice 0.16/0.20.
  - Do NOT use SCREEN-glow effects beyond the explicit ambient amber lantern bloom pools at the corners + the wax-seal pulse + amber pinpoint pulse. No drop-shadow stacks faking depth, no neon-rim, no "active state" cyan.
  - Do NOT animate anything outside the three systems in §6 (panel fade-in, wax-seal/pinpoint amber pulse, ambient lantern bloom drift).
  - Do NOT add a "Welcome to Reveals" header or any meta-content addressing the player. The styleboard's identifier label ("DROP & COMPANION REVEALS — RARITY STYLEBOARD V1") is for the dev's benefit at handoff time, not a user-facing chrome.
  - Do NOT add any text that frames rarity as "your luck" or "you got lucky!" — the village notices what the crews bring back; nobody is gambling.
  - Do NOT include music/audio elements — audio is a separate workstream (slice 0.8b SFX expansion handles reveal earcons, not the styleboard).
  - Do NOT redesign the existing Dispatch Locker or Companion Habitat panels. The styleboard ships standalone; codex composites pieces into Locker/Habitat at component-level, not surface-level.
  - Do NOT use paper-* tokens. This is dark-interior, not journal paper. The Atlas/Ledger surfaces own the paper language; the reveal cards do not.
  - Do NOT add per-rarity background tints to the card body. The card body stays --ink-soft on every rarity. Only the chrome (frame stroke, hairlines, pinpoints, rings, seals) differs between tiers.
  - Do NOT add hover effects beyond the implicit focus ring. Hover-lift, click-to-zoom, drag-to-equip — all CODEX's job, not the artifact's.
  - Do NOT use box-shadow stacks as a substitute for layered SVG composition. The amber pinpoints, wax seals, hairlines, and chain-link set badges are genuinely composed of stacked SVG paths and CSS gradients, not faked depth via shadow tricks.

If you find yourself wanting to add chrome, decoration, "polish details," or rarity-tier-color tints — STOP. The cozy-reveal discipline IS the brief.

==========================================
9. SELF-EVALUATION RUBRIC (apply before returning)
==========================================

Score yourself out of 16 before returning the artifact. If under 14, redo before delivering.

Composition (4):
  [ ] Three-row structure (drops / companions / frame primitives) reads at a glance — eye lands on Row 1 left-edge first, scans rightward through escalating rarity, drops to Row 2, scans rightward, drops to Row 3 within 3 seconds
  [ ] All 10 main reveal cards (5 drops + 5 companions) read as identical-format cards with rarity-specific chrome — the LAYOUT is constant, only the FRAME differs between tiers, only the CONTENT differs between drop and companion
  [ ] All 5 rarity frame primitives in Row 3 read as the cumulative-escalation rule: a viewer scanning left-to-right immediately sees "each tier inherits the prior + adds one mark"
  [ ] Sealed pre-reveal variant + reveal-in-progress variant ship as VISIBLE secondary cards alongside their rows, clearly distinguishable from the main reveal cards (smaller scale + clear "SEALED" / "IN PROGRESS" label)

Palette + atmosphere (4):
  [ ] No color outside :root palette tokens appears in computed styles
  [ ] No `--paper-*` tokens used anywhere — this surface is dark-interior, not journal paper
  [ ] No pure white anywhere — text on dark ink uses --text (#ecfff8), never #ffffff
  [ ] --amber appears ONLY on wax seals, pinpoints, modifier % values, ambient lantern bloom corners; --mint appears ONLY on Uncommon hairlines, set-member badges, Legendary inner border; --violet appears ONLY on Epic outer rings; --sky and --coral appear nowhere

Identity (4):
  [ ] Cozy-reveal read: each card reads as "the village noticed something" — quiet, lit, hand-built — not "RARE DROP!" celebration. The rarity hierarchy is communicated by chrome marks, never by tier-name banners or color-burst backgrounds
  [ ] Cumulative-escalation rule visible AND structurally enforced: a viewer can name each tier's "added mark" in one sentence (Common: nothing / Uncommon: mint hairline / Rare: amber pip / Epic: violet ring / Legendary: wax seal + inner border)
  [ ] Drop cards use slot tags (LENS / KIT / CHARM) + modifier readouts (+%) + cozy salvage flavor; companion cards use family tags (WINGED / QUADRUPED / DRONE / etc) + bond-start hints + cozy biological flavor; the two card types are immediately distinguishable from their meta strip alone
  [ ] Set-member badge appears on EXACTLY 2 cards (Rare drop + Epic drop, both Canal Memory members 1/2 and 2/2); companion cards do NOT carry set-member badges in v1; the badge chrome is structurally extracted as `data-region="set-badge"` so codex can lift it cleanly

Technical (4):
  [ ] File is fully self-contained except for Google Fonts (Caveat / Fraunces / Inter) — devtools network panel shows only the Google Fonts requests, no other external requests
  [ ] All regions tagged with `data-region` attributes per §5; all 12 reveal cards (10 main + 2 alternate-state) have data-card-type + data-card-rarity + data-card-index; all 5 frame-legend cells have data-card-rarity
  [ ] BOTH alternate-state variants ship as visible examples with HTML-comment markup contracts above their first instances: pre-reveal sealed (drop row, index 5) + reveal-in-progress (companion row, index 5)
  [ ] `prefers-reduced-motion: reduce` correctly disables all three animation systems; HTML validates with no console errors; mobile breakpoint at < 720px collapses cards to 2-across × multi-row + frame primitives wrap per §5

==========================================
10. WHAT NOT TO DO
==========================================

  - Do not produce alternate variants or options. Land the single perfection version.
  - Do not default to Tailwind or shadcn even if asked elsewhere — inline CSS only, hand-written, no utility classes.
  - Do not invent additional drops, additional companions, or additional rarity tiers. The 5+5 content is fixed; the 5-tier escalation is fixed.
  - Do not add a top-of-file "Here's a stunning take on..." preamble or any commentary in the artifact response. Ship the artifact, nothing else.
  - Do not use emoji or icon fonts.
  - Do not use box-shadow stacks as a substitute for layered SVG composition. Amber pinpoints, wax seals, set badges, and hairlines are composed of stacked SVG paths and CSS gradients, not shadow tricks.
  - Do not add a "view source," "here's how it works," or in-artifact comment block describing the design. Code comments are fine; visible meta-content is not.
  - Do not include music, audio, <video>, <audio>, <iframe>, or any embedded media element.
  - Do not add a "loading…" overlay, splash, or pre-render state.
  - Do not add hover effects beyond the focus ring. The reveal-card hover-lift, the click-to-zoom, etc. are codex's job at slice 0.16/0.20.
  - Do not add click handlers, drag-drop handlers, or any JavaScript interactivity. Codex will wire React handlers via the data-region attributes after handoff.
  - Do not add any text that frames rarity as "your luck" or "you got lucky!" — the village notices what the crews bring back; the player isn't gambling.
  - Do not redesign the existing Dispatch Locker, Companion Habitat, Atlas, or Ledger artifacts. The styleboard ships standalone; codex composites pieces at component-level.
  - Do not use paper-* tokens, deckle edges, fold creases, water stains, or paper-grain textures. This is dark-interior, not journal paper.
  - Do not add per-rarity background tints to the card body. The card body stays --ink-soft across every rarity. Only the chrome marks differ.

Now produce the artifact.
```

---

## Asset path notes (for codex follow-up after Claude.ai delivers)

- **Save the raw HTML output** to `visuals/generated/claude-ai/unified_reveal_frame_styleboard_v1_raw.html`. Run the 16-point rubric pass before promoting.
- **Wire-in target**: codex extracts THREE downstream consumers from this single artifact:
  1. `<RarityFrame rarity="common|uncommon|rare|epic|legendary" />` — a reusable React component at `src/ui/components/RarityFrame.tsx`. Lifts the 5 frame primitives from Row 3 directly. Used by Locker pegboard cubbies (slice 0.16), Habitat codex cells (slice 0.20), AND both reveal cards.
  2. `<DropRevealCard drop={DropInstance} />` — a React component at `src/ui/panels/DropRevealCard.tsx` consuming `<RarityFrame />` and rendering the icon + name + slot + modifier + flavor + (conditional) set badge. Lifts Row 1 chrome.
  3. `<CompanionRevealCard companion={CompanionInstance} />` — a React component at `src/ui/panels/CompanionRevealCard.tsx` consuming `<RarityFrame />` and rendering icon + name + family + bond-start + habitat hint + flavor. Lifts Row 2 chrome.
- **State binding contract** (slice 0.16 for drops, slice 0.20 for companions):
  - Drop reveal opens when `state.drops.pendingReveal` is non-empty. The reveal card is fed:
    - icon: looked up from `getDropDefinition(drop.defId).iconPath` (slice 0.16 wires the SVG inline-SVG library or `<img>` reference)
    - name: `getDropDefinition(drop.defId).name`
    - slot tag: uppercase of `getDropDefinition(drop.defId).slot`
    - modifier readout: from `drop.rolledModifierValue` + the channel name from definition
    - origin tag: `drop.acquiredRoute` resolved via `getRouteName(routeId)`
    - flavor: `getDropDefinition(drop.defId).flavor`
    - set badge: present iff `getDropDefinition(drop.defId).setMembership !== null` — text format "<setName> · <pieceIndex>/<totalPieces>"
  - Companion reveal opens when a new companion is acquired (slice 0.20 spec details). The reveal card is fed:
    - icon: from `getCompanionDefinition(companion.defId).iconPath`
    - name: `getCompanionDefinition(companion.defId).name`
    - family tag: uppercase of `getCompanionDefinition(companion.defId).family`
    - bond-start: derived from companion's starting bond modifier
    - habitat hint: from `getCompanionDefinition(companion.defId).preferredPerchType`
    - flavor: `getCompanionDefinition(companion.defId).flavor`
  - Sealed pre-reveal variant: codex renders this state for `state.drops.pendingReveal[i]` BEFORE the player taps the locker to reveal it. The rarity is encoded in `state.drops.pendingReveal[i].rolledRarity` but not displayed until tap.
  - Reveal-in-progress variant: codex renders this during the ~240ms cozy reveal animation when transitioning from sealed to revealed. The frame is committed at animation start; the content fills in over the duration.
- **Rarity frame extraction**: codex lifts each frame primitive from Row 3 as a standalone CSS class (e.g., `.rarity-frame--common`, `.rarity-frame--uncommon`, etc.) and applies it via class on the reveal card or any other rarity-bearing surface. The escalation rule is encoded structurally — each higher tier inherits the prior tier's class + adds one mark via cascading CSS.
- **Set-member badge**: codex extracts the badge as a small `<SetMemberBadge setId={SetId} pieceIndex={n} totalPieces={m} />` component, conditionally rendered inside `<DropRevealCard />` when the drop has set membership. The badge chrome from Row 1 (Brass Glass, Canal Wire Kit) is the canonical reference.
- **Reduced-motion**: scene-level user setting mirrors by toggling a class on the styleboard root.
- **Anchor verification**: codex programmatically reads each `<section data-region="…">` bbox during slice 0.16/0.20 implementation and confirms structural integrity before promotion.
- **Mobile breakpoint**: artifact handles 720px collapse internally — no additional codex work.

## Why this prompt is shaped the way it is

- **Sections 2–3 (palette + tone)** lock the dark-interior palette and explicitly REJECT `--paper-*` tokens. The prior week-3 Atlas Evidence Ledger surface inherited paper-* from Atlas v1 because they composite as a journal spread; this week-4 surface inherits the LOCKER + HABITAT dark-interior palette because reveal cards composite into those panels at component-level. The design-adjacency lock pattern (introduced in `project_atlas_evidence_ledger_v1.md`) holds — but the adjacency target differs by surface.
- **Section 3's RARITY ESCALATION RULE** is structurally enforced as a 5-tier cumulative inheritance. This is the core anti-casino intervention: rarity is communicated through additive marks, not through color shouting / banner text / particle systems. The rule is named, numbered, and repeated in §4 / §5 / §9 to ensure Claude.ai treats it as a structural requirement.
- **Section 4 (composition)** is granular at material-vocabulary level per `feedback_prompt_precision.md` — every visible feature is named with concrete material vocabulary (chain-link icon, amber pinpoint pip, --line hairline inset, --line-strong inner border, paper-tape "X" pattern). This is a multi-card UI surface; amplitude callouts from `feedback_claude_ai_atmospheric_amplitude.md` apply minimally — the dominant requirement is hand-built SVG silhouette consistency across 10 cards.
- **Section 5 (layout)** is precise so Claude.ai doesn't compose its own grid. Anchor-zone discipline (introspectable `data-region` rectangles + concrete %-coords) lifted directly from prior shots. The 3-row structure is structurally enforced with the alternate-state variant cards explicitly placed at index 5 of Rows 1 and 2.
- **Section 6 (motion)** caps at three systems with explicit reduced-motion fallbacks. Two systems (panel fade-in + amber pulse) inherit from Atlas/Locker/Habitat conventions; the third (ambient lantern bloom drift) is genuinely new but kept interior-feel and barely perceptible.
- **Section 8 (anti-scope)** is repeated 3× for the fiction-protective rules (no casino chrome, no TCG stat blocks, no rarity-color tints, no "TAP TO REVEAL" overlays) per the lesson from prior shots. Claude.ai will be tempted to over-detail when the surface is recognized as "rarity reveal UI" because that genre's training data is heavy with foil shimmer, particle bursts, holographic gradients, and giant rarity banners. The cozy-reveal discipline must be enforced at the prompt level.
- **Section 9 (rubric)** asks Claude.ai to self-score against the 16-point evaluation framework. The technical-pass criterion #3 explicitly checks for TWO alternate-state variants shipped as visible examples — the lesson-applied pattern that delivered 16/16 on Companion Habitat and Atlas Evidence Ledger. The identity criterion #2 explicitly checks for the cumulative-escalation rule visibility — a viewer should be able to name each tier's added mark in one sentence.
- **Multi-asset extraction**: this is the first prompt in the 5-flagship queue that ships ONE artifact for THREE downstream component consumers. The §5 layout + §7 technical contract both name the extraction targets explicitly (RarityFrame / DropRevealCard / CompanionRevealCard) so Claude.ai understands the artifact is a reference sheet, not a single panel surface.
- **Diegetic English required** per `reference_gemini_label_quirk.md`. Reveal cards are info surfaces — drop names, modifier readouts, companion families, flavor sentences can all use real English. The squiggle-only rule applies to BACKGROUND signage in painted plates, not to UI/journal/panel surfaces.
- **Sealed pre-reveal + reveal-in-progress are mandatory ship contracts**, not nice-to-haves. The sealed variant covers the moment between "the crew brought back something" and "the player tapped to see what." The in-progress variant covers the ~240ms cozy reveal animation. Codex inherits both wholesale.

**Return: one HTML file. Single attempt. Land it.**
