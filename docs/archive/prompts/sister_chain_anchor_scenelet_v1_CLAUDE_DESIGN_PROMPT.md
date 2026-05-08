# Sister-Chain Anchor Scenelet — Watershed Recognition Moment — Claude.ai Artifact Brief

**Target:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt.
**Output:** one self-contained HTML file with inline CSS and inline SVG. No external dependencies. Live previewable in the artifact pane.
**Drop-in target:** codex composites this scenelet as the FULL-SCREEN reveal moment that fires when the player triggers their first sister recognition (slice 0.23). The scenelet renders as a Phaser/HTML overlay over the current scene for ~3-5 seconds when `state.sisterScenesSeen` advances. The Atlas Evidence Ledger's sister-line callout box (already shipped as `data-region="sister-line"`) reflects the LATEST recognition line; this scenelet is the IN-MOMENT reveal. After this anchor scenelet ships, slices 0.23+ author 2-4 additional Gemini-detailed bulk follow-up scenelets that inherit this artifact's character canon + environment vocabulary.
**Save Claude.ai's HTML output to:** `visuals/generated/claude-ai/sister_chain_anchor_scenelet_v1_raw.html`
**Post-receipt eval:** apply the 16-point self-rubric in §9; then run the project-wide visual evaluation pattern documented in `reference_claude_ai_design_tier`. Target ≥14/16 to ship. Below 14: redo before delivery.
**Provenance:** week-5 final flagship in the hybrid roadmap asset queue (`docs/HYBRID_ROADMAP_2026_05_07.md` §"What ships next from this lock" #3 + §"Asset pipeline" line 170). Authored 2026-05-08. Follows Dispatch Locker (week 1, 15/16), Companion Habitat (week 2, 16/16), Atlas Evidence Ledger (week 3, 16/16), Unified Reveal/Frame Styleboard (week 4, 16/16). FINAL ARTIFACT in the 5-flagship queue.
**Lessons applied from prior shots:** alternate-state markup variants ship inline as visible examples with HTML-comment markup contracts above first instances (pattern delivered Habitat/Ledger/Styleboard 16/16 first attempt). Atmospheric surfaces additionally require numeric amplitude bounds per `feedback_claude_ai_atmospheric_amplitude.md` (the lesson from Rainline Plate landing ~14/16 due to amplitude-axis weakness — atmospheric callouts MUST be numeric, never descriptive). This prompt baked both lessons in.
**Design-adjacency lock:** the dock environment in this scenelet inherits the Rainline Plate atmospheric language (rain streaks at amplitude bounds, mint moss-glow halos, amber lantern bloom) AND the Companion Habitat dark-interior palette (--ink / --ink-soft / --mint / --amber / --violet). NO `--paper-*` tokens. The scenelet is an in-world atmospheric scene, not a journal page.
**Character canon: this is the SISTER's first canonical appearance in the game.** Every visual choice here locks the sister's silhouette, posture, and dock environment for every future sister scenelet. The character is rendered SILHOUETTE ONLY — back/three-quarter-back view, no face, no portrait detail. Cozy-painterly anchor reads as "person in coat with lantern at the dock" without crossing into the project's anti-NPC-portrait line.

---

## Paste this into Claude.ai (verbatim, top to bottom)

```
You are designing the SISTER-CHAIN ANCHOR SCENELET for NEON VILLAGE, a cozy expedition-idle game shipping to Steam Early Access mid-2027. This scenelet is the FULL-SCREEN reveal that fires the moment the player triggers their first sister recognition — specifically, when they purchase their first Watershed Seal (the first permanent ascension mark) AFTER having seen beyond the rainline at least once. The sister has been at the dock the whole time; this is the moment she acknowledges what the player has done. It is the canon-establishing visual of the sister character AND the dock environment for every subsequent sister moment in the chain.

The fiction: Rainline Commons is a hillside village patched together from repurposed corporate infrastructure. The rainline is the boundary that wraps the world's edge — beyond it, the world goes on (dev verbal anchor). The sister stays at the village dock by the water, watching the rainline. When the player crosses a meaningful threshold (first Watershed completion, first permanent seal, drop-set completion, codex-completion threshold), she "feels" it from the dock and sends a recognition line that the cartographer pins into the Atlas Evidence Ledger's callout box. Most recognition moments fire as just-the-line-on-the-page. THIS one — the first Watershed Seal — fires the full-screen scenelet. She turns slightly, raises her lantern in acknowledgment toward the rainline, and the moment lingers for three or four heartbeats before fading back into the game. Reference adjacencies: Spiritfarer character moments (silhouette + telltale lantern, no face required) × Studio Ghibli backlit dock scenes (Spirited Away ferry dock, Totoro bus stop) × Disco Elysium painterly cartographic atmosphere (rainline + signal pylon as horizon promise, never as detail). NOT a JRPG cutscene character close-up. NOT a visual-novel portrait box. NOT a Persona-style "social link rank up" overlay.

The Companion Habitat (already shipped) and Rainline Plate (already shipped) define the dark-interior + atmospheric language: `--ink` (#080a12) deep ink, `--ink-soft` (#10131f) panel ink, `--mint` (#84f7d5) accent on rainline + moss-glow halos, `--amber` (#ffca7a) lantern warmth + recognition-cue chrome, `--violet` (#9aa2ff) distant signal pylon hint. THIS PAGE INHERITS THAT LANGUAGE. The dock at night, the lantern in the sister's raised hand, the rainline arc across the horizon, the rain streaks falling at amplitude-bounded density — same world, just at the dock instead of in the village interior.

This is a one-shot brief: produce one self-contained HTML artifact with inline CSS and inline SVG showing the canonical recognition moment + the two alternate-state variants (pre-recognition empty-dock + alt-trigger postcard-in-hand) inline as visible examples. No alternates. Land it.

==========================================
1. WHAT THIS SCENELET IS (one paragraph)
==========================================

A 16:9 cinematic scenelet panel (1920×1080 reference, but proportionally rendered against any container — `aspect-ratio: 1920/1080`), depicting the village dock at night-just-before-dawn. The sister stands at the right third of the panel in three-quarter-back silhouette, shoulders + back of head + raised left arm holding a lantern, long coat falling to mid-shin. The dock extends from the right edge of the panel into the middle distance — vertical posts (4-5 of them at receding scale), horizontal railing, plank floor in the foreground. The water surface fills the lower-left two-thirds of the panel, with subtle ripple suggestion + a faint reflection of the sister + lantern. The rainline boundary arcs across the horizon at ~52% panel-height, a 1-2px --mint hairline at amplitude-bounded alpha, slightly curved (suggesting the world's edge is a great arc). Beyond the rainline at left ~18% / horizon ~42%: a single distant signal-pylon pinpoint in --violet at very low alpha, the only thing visible past the boundary. Above: a sky that grades from deep --ink (top edge) through a slow lift to a slight amber warmth at the horizon (the dawn-promise of the world beyond, tinted with --amber at 0.05-0.08 alpha — not a sunrise, just a hint that something is on the other side). 12-18 thin diagonal rain streaks fall across the upper two-thirds of the panel at amplitude-bounded density. A single dock lantern hangs from a post at the middle of the dock, glass-paned cylindrical body, amber bulb inside, mint moss-glow halo bleeding around the metal frame. The sister's raised lantern echoes the same chrome — amber bulb + bloom — and the two lanterns are the only saturated warmth in the scene. The mood: "the village notices you crossed something. she knew first."

This is an ATMOSPHERIC ILLUSTRATIVE SURFACE, not a UI panel. Codex will overlay it as a full-viewport reveal during the slice-0.23 sister recognition trigger. Your job is the painterly chrome — every region populated with the canonical anchor content (sister silhouette + dock + rainline + lantern + rain) plus the two alternate-state variants visible inline per §4 / §5 — the alternate-state contract pattern that delivered 16/16 on Companion Habitat, Atlas Evidence Ledger, and Unified Reveal Styleboard.

CRITICAL ANTI-PORTRAIT RULE: the sister is rendered SILHOUETTE ONLY. Three-quarter-back view, head turned ~30° toward the rainline. NO face. NO eyes. NO mouth. NO portrait detail. NO pupils. NO skin shading. Only --ink fill + a thin --line-strong stroke for the silhouette outline + a single rim-light highlight along the lantern-side shoulder + the back of the head as a smooth dark mass. The shape reads as "person in long coat with lantern raised" by silhouette alone. This is non-negotiable per the project's anti-NPC-portrait line. Cozy-painterly silhouette is the discipline. Studio Ghibli backlit anchors are the reference.

==========================================
2. LOCKED PALETTE (do not introduce new hues)
==========================================

These hex codes are committed in src/index.css and every shipped asset. Use these only. Tone with opacity, never with new hues. Define them on :root as CSS custom properties matching these exact names. THIS SURFACE USES THE DARK-INTERIOR + ATMOSPHERIC PALETTE — NOT the `--paper-*` family. The scenelet is in-world night-dock atmosphere, not journal paper.

  --ink            #080a12   deepest sky, deepest water, deepest dock-shadow, sister silhouette fill, dock-post fill
  --ink-soft       #10131f   sky lift above ink, water surface tone above ink-deep, dock railing tone, lantern post body
  --mint           #84f7d5   accent — rainline boundary hairline, lantern moss-glow halo, water-ripple highlight tips, distant rim-light hairline on the sister's lantern-side shoulder
  --sky            #79d9ff   FORBIDDEN on this scenelet (kept as a separate scene-state token; not for night-dock atmosphere)
  --coral          #ff8c8c   FORBIDDEN on this scenelet (warning hue, never appears on cozy reveals)
  --amber          #ffca7a   warmth — both lantern bulbs (sister's + dock-post lantern), dawn-promise horizon lift, faint amber pinpoint reflection on the water surface beneath each lantern, postcard-in-hand alt-variant chrome
  --violet         #9aa2ff   atmospheric — distant signal pylon pinpoint at amplitude-bounded alpha, faint atmospheric tint along the rainline arc at very low alpha
  --text           #ecfff8   N/A on this scenelet — no UI text on the painterly surface itself; codex composites Atlas Evidence Ledger callout text separately, this scenelet is text-free
  --text-mute      rgba(236,255,248,0.68)   N/A on this scenelet
  --line           rgba(132, 247, 213, 0.22)   faint mint hairline — rain streaks (varied alpha within bounds), water-ripple secondary lines, distant horizon mist
  --line-strong    rgba(132, 247, 213, 0.52)   strong mint hairline — sister silhouette outline rim-light, lantern halo edge, rainline arc primary stroke

LIGHT recipe on the scenelet:
  Key:    two amber lantern bulbs (sister's raised lantern + dock-post lantern), each ~10-14px solid amber bulb + ~28-44px bloom halo. Bloom amplitude bounded: 0.42-0.62 alpha at bulb edge, fading to 0 at halo edge.
  Rim:    --line-strong (mint 0.52 alpha) thin rim-light along the sister's lantern-side shoulder + lantern frame edge + dock railing top. The rim ONLY appears on edges that physically face a light source.
  Bounce: amber bulb reflection on the water surface directly beneath each lantern (small ~6-10px ellipse smear at --amber 0.18-0.28 alpha).
  Dawn promise: --amber at 0.05-0.08 alpha grading along the horizon line (~48-54% panel-height) over the leftmost 60% of the panel width — a subtle warmth signal that something exists past the rainline. NOT a sunrise. Not a sunburst. Just a hint.
  No paper. No deckle. No fold creases. No water stains. No hand-drawn ink. The scenelet is in-world atmospheric, not a paper artifact.

NEGATIVE LIST (hard rejects):
  No paper-* tokens — those belong to Atlas and Ledger, not in-world scenes.
  No pure white surfaces — light highlights stay --line-strong or --amber at appropriate alpha, never #ffffff.
  No saturated red, no hot pink, no gold, no neon-magenta, no neon-purple, no orange-red sunburst.
  No skeumorphic chrome, no metallic frames, no glossy buttons, no UI panel borders. The scenelet is a painterly scene, NOT a panel.
  No casino tropes: no "RECOGNITION!" / "SISTER ACKNOWLEDGES YOU!" / "+10 FRIENDSHIP!" copy, no foil burst, no rate readouts, no rank-up overlay, no XP gain numerals.
  No JRPG cutscene chrome: no character name banner, no portrait box, no dialogue bubble, no "TAP TO CONTINUE" overlay.
  No NPC PORTRAIT detail anywhere — sister is silhouette only, no face, no eyes, no mouth, no skin shading, no hair detail beyond a smooth dark mass at the back of the head.
  No multiple characters — only the sister. No player avatar, no other NPCs, no crew members visible at the dock.
  No emoji, no icon fonts, no text overlay describing the scene.
  No particle systems beyond the rain streaks specified in §6 — no sparkles, no lens flares, no fireflies, no light shafts beyond the bounded lantern bloom, no god-rays, no star bursts, no magical-circle glyphs, no recognition-trigger explosion effect.
  No painterly brushwork beyond what hand-built SVG paths and CSS gradients can express — every visible feature is composed of stacked SVG (path, polygon, ellipse, line) and inline CSS gradient.
  No cartographic content — no compass, no scale bar, no "you are here" marker. The Atlas owns those; the scenelet is the lived in-world.

==========================================
3. TONE ANCHORS
==========================================

YES:
  Night dock just before dawn. Deep --ink water reflecting two amber lanterns. The sister in long coat + hat or hood at the right third of the panel, three-quarter-back silhouette, lantern raised in left hand toward the rainline. The dock extends behind her — 4-5 vertical posts at receding scale, horizontal railing, plank floor with parallel hairline grain in the foreground. Hanging from the dock-middle post: a glass-paned cylindrical lantern with a single amber bulb and mint moss-glow halo bleeding around the frame. The rainline arcs across the horizon as a soft mint hairline. Beyond the rainline at left: a single violet pinpoint signal-pylon hint, barely there. 12-18 thin diagonal rain streaks fall across the upper two-thirds of the panel at amplitude-bounded density and alpha. The sky grades from deep --ink (top) through a slow lift to faint amber warmth at the horizon (the dawn-promise). The mood is COZY-RECOGNIZED: the village noticed you. Not celebration. Not climax. Acknowledgment.

  Sister silhouette construction (every detail spec'd):
    - Stance: standing, weight on right leg, left hip slightly forward, head turned ~30° to her right (toward the rainline at panel-left). Back / three-quarter-back view from the camera.
    - Silhouette anchors: head as smooth dark dome (no facial features), narrow shoulder line, long coat extending to mid-shin (calf-length), single visible boot toe peeking from coat hem at lower-right of silhouette. Coat has a subtle vertical center-back seam suggested by a thin --ink-soft hairline.
    - Lantern arm: left arm raised ~135° from body, holding the lantern at head-height-plus-12px. Arm is part of the silhouette mass — no defined sleeve cuff, just the silhouette curve up to the lantern handle.
    - Hat or hood: a smooth dome shape extending the head silhouette upward by ~12-14% of head height — could read as a soft hat or a hood pulled up. No brim detail, no decorative banding.
    - Rim-light: --line-strong (mint 0.52) thin stroke along the lantern-side (left) shoulder + lantern arm + the side of the hat/hood facing the lantern. Width ~1.4px. The rim wraps around the silhouette ONLY where it faces the lantern — never a full outline.
    - Color: --ink fill at full opacity. No interior detail. The silhouette is one solid dark mass.

  The dock construction:
    - Foreground (lower-right ~20%): plank floor extending from the right edge into the middle distance. Parallel hairlines at --ink-soft 1px stroke spaced ~6-8% panel-height apart, foreshortening as they recede.
    - Middle ground (right third, vertically across panel-height ~30-90%): 4-5 vertical dock posts at --ink fill + thin --ink-soft hairline, scaling from ~3.5% panel-width (foreground post) to ~1% (farthest post). The posts recede into the right-middle of the panel toward the horizon.
    - Railing: a horizontal --ink-soft 1.5px hairline running across the dock at ~58% panel-height, connecting the posts. A single secondary lower hairline at ~64% panel-height suggests a lower rail.
    - Lantern post: the middle dock post (3rd of 4-5) extends ~12% panel-height above the railing into a small cross-arm with a hanging glass-paned lantern (~3.5% panel-height tall × ~2.5% panel-width wide). Glass panes rendered as 3 thin vertical hairlines + 2 thin horizontal hairlines on the lantern body. Inside: a single amber bulb (~1.6% panel-width diameter) + mint moss-glow halo (~3% panel-width diameter at 0.4-0.55 alpha center).

  The water:
    - Lower-left two-thirds (panel-y ~58-100%, panel-x ~0-66%): water surface in --ink-soft tone, with subtle ripple suggestion via 4-6 horizontal hairlines at --line alpha varying 0.18-0.28, lengths varying 8-22% panel-width, randomly offset.
    - Reflections: directly beneath the dock-post lantern, a small ~3-4% panel-width × ~1.5% panel-height ellipse smear in --amber at 0.22 alpha. Directly beneath the sister's raised lantern (in water below the dock edge if visible, otherwise on the wet plank floor), a similar smear. These are the only warm spots in the water.

  The rainline:
    - A single thin --line-strong (mint 0.52 alpha) hairline arcing across the horizon at ~52% panel-height. The arc is subtle — drops by ~3-5% panel-height from the panel-edge midpoints. Stroke width 1-2px. The arc is structurally critical: it is THE BOUNDARY the player is being recognized for crossing. Its presence anchors the entire scenelet.
    - Faint --violet atmospheric tint along the arc at 0.10-0.14 alpha, ~4-6px wide, suggesting "the air is different past this line."

  Beyond the rainline:
    - A single distant signal-pylon pinpoint at panel-x ~16-20%, panel-y ~42-46% (just above the rainline arc). Rendered as a 1.4-1.8px circle in --violet at 0.55-0.65 alpha + a faint 4-5px halo at --violet 0.18-0.24 alpha. NO other detail past the rainline. The pinpoint is the ONLY thing visible past the boundary — that emptiness is intentional. The world goes on, but the village can't see it from here.

  The sky:
    - Top edge (panel-y 0-15%): pure --ink.
    - Mid-sky (panel-y 15-48%): slow gradient lift from --ink to a hair-warmer ink mix (use a CSS linear-gradient through --ink at 100% to --ink-soft at 100% over the band, with a third stop introducing --amber at 0.04 alpha at panel-y ~48%).
    - Horizon (panel-y 48-58%, panel-x 0-66%): a subtle amber lift — radial gradient from a center at panel-x ~28%, panel-y ~50% with --amber at 0.06-0.08 alpha at center fading to 0 at ~38% radius. NOT a sunrise burst. A whisper of warmth.
    - Sky over the dock (panel-x 66-100%): stays cooler — pure --ink with maybe a hairline of --ink-soft at the very top of the dock posts.

  Rain:
    - 12-18 visible rain streaks at any time across the upper two-thirds of the panel (panel-y 0-66%).
    - Each streak: a 1-1.5px diagonal line, length 14-22px, angle 28-36° from vertical (rain falls toward panel-bottom-left).
    - Stroke: --line at varied alpha within bounds 0.18-0.32 per streak (use inline CSS variable `--streak-alpha` per streak).
    - Streaks animate via §6 motion system C — never static, but never above the amplitude bounds.
    - Rain density is HIGHEST in the upper third (8-10 streaks visible), MODERATE in the middle third (3-5 streaks), and ABSENT in the lower third (rain visually fades into the water/ground, no streaks below panel-y ~66%).

NO:
  Sunrise burst. Lens flare. Magic circle. Recognition-burst aura around the sister. Floating recognition-line text. Floating glyphs. Persona-style social-link icons. Stardew "level up!" banner. Spiritfarer narrative-text overlay (this scenelet is text-free; the line lives in the Ledger callout). Dialogue bubble. "TAP TO CONTINUE" hint. Visible UI chrome of any kind on the scenelet itself.

The world: corporations failed. Their infrastructure got repurposed. The crews dispatch beyond the rainline and bring back what they find. The sister stays at the dock. She knew first. The village noticed. The mood is QUIET RECOGNITION, not climax.

==========================================
4. COMPOSITION BRIEF (material-vocabulary granularity + numeric amplitude bounds)
==========================================

The legibility unit is the silhouette + the rainline + the two lanterns. Every other detail supports those three. Every region must include the alternate-state visual variants specified inline below — the lesson from prior shots is that alternate states deferred to codex create wire-up gaps; the rubric §9 technical pass criterion explicitly checks for shipped variants.

REGION A — SKY + RAINLINE + DISTANT (top ~58% of panel-height):
  The sky grades from --ink (top) through a slow lift to a horizon-warmth band per §3. Across the horizon at panel-y ~52%, the rainline arcs as a 1-2px --line-strong hairline with a faint 4-6px --violet mist tint at 0.10-0.14 alpha along its length. The arc curves downward by 3-5% panel-height from the panel-x midpoints toward the panel edges. Beyond the rainline at panel-x ~18%, panel-y ~44%: the violet signal-pylon pinpoint per §3.
  Rain streaks per §3 numeric amplitude bounds: 12-18 visible at any time, 14-22px length, 28-36° angle, --line alpha 0.18-0.32 varied per streak.

REGION B — DOCK + SISTER + LANTERN (right ~38% of panel-width, full panel-height):
  The dock occupies panel-x ~62-100%. 4-5 vertical posts receding from foreground (panel-x ~94-98%) into middle distance (panel-x ~64-72%), foreshortening from ~3.5% panel-width to ~1%. Horizontal railing at panel-y ~58%, secondary lower rail at panel-y ~64%. Plank floor in the foreground (panel-y ~74-100%, panel-x ~70-100%) rendered as 3-4 parallel --ink-soft hairlines at receding scale.
  
  Dock-post lantern at the middle post (3rd of 4-5), hanging from a small cross-arm at panel-y ~46%. Glass-paned cylindrical body ~3.5% panel-height tall × ~2.5% panel-width wide. Single amber bulb inside (~1.6% panel-width diameter solid --amber + ~3% panel-width radius bloom halo at amplitude 0.42-0.55 alpha center). Mint moss-glow halo bleeding around the metal frame at --line alpha 0.22-0.34, ~4-5% panel-width diameter.
  
  Sister silhouette at panel-x ~74-86%, panel-y ~36-92%. Stance + construction per §3. Three-quarter-back view, lantern raised in left hand at head-plus-12px, head turned ~30° toward rainline. --ink fill, --line-strong rim along lantern-side (left) edge of shoulder/arm/hat. Rim stroke ~1.4px.
  
  Sister's raised lantern at panel-x ~80-83%, panel-y ~32-38%. Smaller than the dock-post lantern (~2.5% panel-height tall × ~1.8% panel-width wide). Single amber bulb inside (~1.2% panel-width diameter solid --amber + ~2.4% panel-width radius bloom halo at amplitude 0.45-0.60 alpha center, slightly higher amplitude than the dock-post lantern because it's the sister's intentional gesture). Mint moss-glow halo at --line alpha 0.24-0.36.

REGION C — WATER + REFLECTIONS (lower-left ~66% of panel-width, lower ~42% of panel-height):
  Water surface at panel-x ~0-66%, panel-y ~58-100%. Tone: --ink-soft. Subtle ripple suggestion via 4-6 horizontal hairlines at --line alpha varied 0.18-0.28, lengths varied 8-22% panel-width, randomly distributed across the water region. Each ripple line is slightly broken (use SVG <line> with stroke-dasharray pattern at alpha 0.22 for 6-8 dashes per line).
  
  Lantern reflections: small ~3-4% panel-width × ~1.5% panel-height ellipse smear in --amber at 0.22-0.30 alpha, positioned directly beneath each lantern in the water. Two reflections total: one beneath the dock-post lantern at panel-x ~70-73%, panel-y ~64-66%; one beneath the sister's raised lantern (smaller, fainter, at panel-x ~80-82%, panel-y ~62-64% if visible — given the sister stands on the plank floor, the reflection of her lantern may show on the wet plank rather than the water proper; render it on the plank as a smaller ellipse at --amber 0.18 alpha).

REGION D — FOREGROUND PLANK FLOOR (lower-right ~30% of panel-width, lower ~26% of panel-height):
  The plank floor extends from the dock posts at panel-y ~74% to the panel-bottom at panel-y 100%. 3-4 parallel --ink-soft hairlines at receding scale suggest the planks. Hairlines spaced ~6-8% panel-height apart, scaling from ~80% panel-width (foreground) down to ~32% panel-width (mid-distance). Each hairline is slightly broken (stroke-dasharray for plank-edge feel). The right edge of each plank is faintly lit by the sister's lantern bloom — a 1-2px --amber 0.14 alpha highlight on the right edge of each plank.

The PANEL FRAME ITSELF: --ink (#080a12) deep ink underlying everything. No paper-grain. No deckle. No fold creases. Subtle vignette at the panel corners — radial gradient from center transparent to corners --ink at 0.92 alpha at extremes (very gentle, just to focus the eye on the silhouette + lanterns). Corner radius 4px. Inset shadow at panel edges (--ink at 0.6 alpha, 1px) suggesting the scenelet sits inside a frame.

ALTERNATE-STATE VARIANT 1 — PRE-RECOGNITION EMPTY-DOCK (visible inline as a smaller inset panel):
  A second smaller scenelet panel (~30% scale of main panel) inset at the lower-right corner of the artifact, OUTSIDE the main scenelet frame. This inset shows the same dock + rainline + dock-post lantern + rain composition WITHOUT the sister silhouette. The rim-light on the dock railing is absent (no second lantern source). The dock-post lantern continues to glow. The plank floor lacks the sister's lantern reflection. The composition reads as "the dock when the sister is not standing there" — a different state codex renders for `state.sisterScenesSeen.length === 0` (before any sister moment has fired).
  HTML comment above this inset: <!-- pre-recognition empty-dock variant — codex renders this state when state.sisterScenesSeen is empty AND the player has not yet purchased a Watershed Seal. The dock exists, the lantern hangs, the rainline arcs — but the sister is not at her usual standing place. Reused chrome: dock + posts + railing + dock-post lantern + water + rain + rainline + violet pylon hint + sky gradient; removed: sister silhouette, sister raised lantern, second lantern reflection on planks, rim-light on dock railing facing the sister's lantern. The empty dock is a deliberate "she hasn't shown up yet" rather than "she's gone." -->

ALTERNATE-STATE VARIANT 2 — ALT-TRIGGER POSTCARD-IN-HAND (visible inline as a second smaller inset panel):
  A third smaller scenelet panel (~30% scale of main panel) inset at the lower-right corner BELOW Variant 1. Same composition as the canonical anchor (sister silhouette + lanterns + dock + rainline) BUT the sister's right hand (the non-lantern hand, hanging at her side) holds a small folded postcard at hip height. The postcard is rendered as a ~2.5% panel-width × ~3.5% panel-height rectangle in --amber at 0.62 alpha (warm against the silhouette), with a faint --line-strong 1px stroke around its edge and a tiny diagonal Caveat-cursive squiggle inside suggesting writing (NO real text, just gestural ink lines). The postcard represents "she has heard from beyond" — codex renders this variant when the recognition trigger is postcard-discovery rather than Watershed-Seal-purchase. The lantern still raised, the rainline still arcing, but a different cue in her hand.
  HTML comment above this inset: <!-- alt-trigger postcard-in-hand variant — codex renders this state when state.sisterScenesSeen[i].triggerType === 'postcard-discovered' rather than the canonical 'watershed-seal'. Reused chrome: full canonical anchor scene (sister + dock + rainline + lanterns + rain + sky); modified: sister's right hand holds a small folded postcard at hip height (--amber 0.62 alpha rectangle + --line-strong stroke + gestural ink squiggle inside). The postcard alters the recognition cue but preserves the moment's structure. Future sister scenelets in the chain will swap this cue for other diegetic objects (a wax-seal fragment, a small piece of brass glass, etc.) without redrawing the scene. -->

==========================================
5. LAYOUT (precise zones + data-region anchors)
==========================================

Panel aspect: 16:9, designed against a 1920×1080 reference resolution.

Container behavior:
  body { margin: 0; padding: 12px; background: #05060c; display: grid; place-items: center; min-height: 100vh; }
  .scenelet-page { position: relative; width: min(100vw, 1920px); aspect-ratio: 1920/1080; background: var(--ink); border-radius: 4px; overflow: hidden; isolation: isolate; }

The MAIN scenelet occupies the full panel area. The two ALTERNATE-STATE INSET PANELS are smaller (~30% main-panel-width × ~30% main-panel-height each) and positioned inside the main panel at the lower-right corner, stacked vertically with a small gap. They SHARE the panel's background ink — visually, the insets are "pulled aside" panels to demonstrate the alternate state contracts.

Each region MUST be present in the DOM as `<section data-region="<name>">…</section>` so codex can introspect and translate to React/Phaser. Region names:

  data-region="root"                              → outer .scenelet-page
  data-region="sky"                               → REGION A wrapper (sky + rainline + distant pylon + rain)
  data-region="rainline-arc"                      → the boundary arc hairline
  data-region="distant-pylon"                     → the violet pinpoint past the rainline
  data-region="rain-streaks"                      → wrapper for all rain streak <line> elements
  data-region="rain-streak"                       → each individual streak (12-18 instances)
  data-region="dock"                              → REGION B wrapper (dock + sister + lanterns)
  data-region="dock-posts"                        → wrapper for the 4-5 vertical posts
  data-region="dock-railing"                      → horizontal railing hairline
  data-region="dock-lantern"                      → the hanging glass-paned lantern on the middle post
  data-region="dock-lantern-bulb"                 → just the amber bulb element of the dock lantern
  data-region="dock-lantern-halo"                 → the mint moss-glow halo of the dock lantern
  data-region="sister-silhouette"                 → the sister's solid silhouette mass (head + body + coat + arm + hat/hood)
  data-region="sister-rim-light"                  → the --line-strong rim-light along the lantern-side edge
  data-region="sister-lantern"                    → the sister's raised lantern
  data-region="sister-lantern-bulb"               → the amber bulb of the sister's lantern
  data-region="sister-lantern-halo"               → the mint moss-glow halo of the sister's lantern
  data-region="water"                             → REGION C wrapper (water surface + ripples + lantern reflections)
  data-region="water-ripple"                      → each ripple hairline (4-6 instances)
  data-region="lantern-reflection"                → each amber smear reflection (2 instances)
  data-region="plank-floor"                       → REGION D wrapper (foreground plank floor)
  data-region="plank-line"                        → each plank hairline (3-4 instances)
  data-region="empty-dock-inset"                  → ALT-STATE VARIANT 1 inset panel
  data-region="postcard-in-hand-inset"            → ALT-STATE VARIANT 2 inset panel
  data-region="postcard-cue"                      → the small postcard rectangle inside Variant 2's silhouette right hand

Anchor verification rectangles: codex will programmatically read each region's bbox to confirm structural integrity. All regions inspectable via `document.querySelector('[data-region="…"]').getBoundingClientRect()`.

Rules:
  - The scenelet ships ONE canonical anchor scene as the primary visible content + TWO smaller inset panels demonstrating the alternate-state variants.
  - Each rain-streak ships with its own inline CSS variable `--streak-alpha` and `--streak-delay` to randomize phase per streak. 12-18 streaks total.
  - Sister silhouette is constructed via stacked SVG paths so codex can lift the silhouette as a standalone component for future scenelet authoring. The rim-light is its own data-region so codex can manipulate light direction independently per future scenelet.
  - The two inset panels are PROPERLY-SCALED MINIATURE SCENELETS — they share the scenelet's chrome at smaller scale, NOT a separate panel style. Reading them, the dev must immediately see "this is the same scene with X removed/modified."

`--time-of-day` CSS variable: declare on :root with default value `0.85` (just-before-dawn). Use this variable in `calc()` to drive: dawn-promise horizon amber alpha (multiply by 0.07-0.10), lantern bulb alpha bloom (multiply by 0.45-0.62), sky-gradient interpolation between night (0.0) and dawn (1.0). At runtime, codex passes `--time-of-day` to shift the same scenelet across time-of-day states without re-authoring.

Mobile / narrow viewport: at viewport width < 720px, the scenelet collapses gracefully:
  - The aspect ratio is preserved (16:9) but the alternate-state inset panels move from inset corner to BELOW the main scenelet, full-width each, stacked vertically.
  - Sister silhouette + dock detail simplifies (the smaller dock posts at panel-x ~64-72% can hide via display:none under the breakpoint to reduce visual density at small scale).
  - Rain streak count reduces to 8-12 (hide some streaks via :nth-child rules).

==========================================
6. AMBIENT MOTION (subtle, looped, atmosphere-grade — numeric amplitude bounds)
==========================================

Motion reads as in-world atmosphere, never UI-feel. ALL animations must be gated by:
  @media (prefers-reduced-motion: reduce) { ...all animations: none; ...all transforms: none; }

Three motion systems — no more — and ALL slow / atmospheric / amplitude-bounded:

  A) PANEL-FADE-IN ON LOAD (matches the Atlas/Habitat/Ledger/Styleboard fade convention):
     The whole `.scenelet-page` fades in over 0.6s ease-out on first render. Reduced-motion fallback: panel renders at full opacity instantly.

  B) LANTERN BULB AMBER PULSE (both lanterns + their reflections):
     Each amber bulb element + its bloom halo + its water reflection pulses warm amber at amplitude bounded ±6% over a 6s ease-in-out infinite cycle. The two lanterns are staggered (sister's lantern phase-offset 0s, dock-post lantern phase-offset 3s). Bloom halo alpha range strictly bounded: dock-post lantern halo 0.42 → 0.55 over the cycle; sister's lantern halo 0.45 → 0.60 over the cycle (slightly higher amplitude because it's the gesture lantern). Reduced-motion fallback: bulbs + halos at fixed mid-bloom (0.485 alpha for dock-post, 0.525 for sister's).

  C) RAIN STREAK FALL:
     Each rain streak translates from translateY(-12%) to translateY(112%) over a duration randomized per-streak in the range 1.4-2.0s, linear, infinite. Per-streak randomization via inline `--streak-duration` CSS variable. Each streak also has a randomized `--streak-delay` 0-2.0s so streaks don't all fall in lockstep. Streak alpha varies per-streak in the range 0.18-0.32 (the `--streak-alpha` from §5). Reduced-motion fallback: streaks freeze at translateY(50%) at their fixed alpha.

NO bouncing icons. NO fast pulses. NO color cycling. NO particle systems. NO scroll-triggered effects. NO mouse-follow effects. NO casino reveal flourishes. NO confetti. NO discovery-trigger flash. NO rainline pulse animation (the rainline is a stable structural anchor — animating it would dilute the sister's gesture lantern as the scene's primary focus). NO sister silhouette breathing animation (silhouette is a still photograph; the scene is the moment, not a continuous loop). NO water-ripple animation (the water is a still surface with subtle ripple suggestion — animating it would compete with the rain streaks for visual attention). NO ambient sound (this surface is silent).

If you find yourself wanting to add a fourth motion system (rainline shimmer / sister breath / water ripple / pylon twinkle) — STOP. Three is the cap. The Rainline Plate landed ~14/16 partly because of motion-amplitude weakness; this scenelet's three systems are deliberately bounded with explicit numeric ranges per the lesson from `feedback_claude_ai_atmospheric_amplitude.md`.

==========================================
7. TECHNICAL CONTRACT
==========================================

Output ONE self-contained HTML file. Structure:

  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Sister-Chain Anchor Scenelet — Watershed Recognition</title>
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
        --time-of-day: 0.85;
      }
      /* ...all other CSS inline, no Tailwind, no shadcn, no framework... */
    </style>
  </head>
  <body>
    <main class="scenelet-page" data-region="root" aria-label="Sister-Chain Anchor Scenelet — Watershed Recognition Moment">
      <section data-region="sky" aria-hidden="true">
        <!-- sky gradient + horizon dawn-promise + rainline arc + distant violet pylon + rain streaks -->
        <svg data-region="rainline-arc" aria-hidden="true">…</svg>
        <span data-region="distant-pylon" aria-hidden="true"></span>
        <div data-region="rain-streaks" aria-hidden="true">
          <span data-region="rain-streak" style="--streak-alpha:0.24;--streak-duration:1.7s;--streak-delay:0.3s"></span>
          <!-- 12-18 streaks total -->
        </div>
      </section>
      <section data-region="water" aria-hidden="true">
        <span data-region="water-ripple"></span>
        <!-- 4-6 ripples -->
        <span data-region="lantern-reflection" data-source="dock-lantern"></span>
        <span data-region="lantern-reflection" data-source="sister-lantern"></span>
      </section>
      <section data-region="plank-floor" aria-hidden="true">
        <span data-region="plank-line"></span>
        <!-- 3-4 plank lines -->
      </section>
      <section data-region="dock" aria-hidden="true">
        <div data-region="dock-posts">
          <!-- 4-5 dock posts -->
        </div>
        <div data-region="dock-railing"></div>
        <div data-region="dock-lantern">
          <span data-region="dock-lantern-halo"></span>
          <span data-region="dock-lantern-bulb"></span>
        </div>
        <svg data-region="sister-silhouette" aria-label="Sister silhouette at the dock, lantern raised toward the rainline">…</svg>
        <span data-region="sister-rim-light"></span>
        <div data-region="sister-lantern">
          <span data-region="sister-lantern-halo"></span>
          <span data-region="sister-lantern-bulb"></span>
        </div>
      </section>

      <!-- pre-recognition empty-dock variant — codex renders this state when state.sisterScenesSeen is empty AND the player has not yet purchased a Watershed Seal. The dock exists, the lantern hangs, the rainline arcs — but the sister is not at her usual standing place. Reused chrome: dock + posts + railing + dock-post lantern + water + rain + rainline + violet pylon hint + sky gradient; removed: sister silhouette, sister raised lantern, second lantern reflection on planks, rim-light on dock railing facing the sister's lantern. The empty dock is a deliberate "she hasn't shown up yet" rather than "she's gone." -->
      <aside data-region="empty-dock-inset" aria-label="Pre-recognition empty-dock alternate state">
        <!-- ~30% scale miniature of the main scenelet without the sister silhouette + sister lantern + second reflection + sister-lantern rim-light -->
      </aside>

      <!-- alt-trigger postcard-in-hand variant — codex renders this state when state.sisterScenesSeen[i].triggerType === 'postcard-discovered' rather than the canonical 'watershed-seal'. Reused chrome: full canonical anchor scene (sister + dock + rainline + lanterns + rain + sky); modified: sister's right hand holds a small folded postcard at hip height (--amber 0.62 alpha rectangle + --line-strong stroke + gestural ink squiggle inside). The postcard alters the recognition cue but preserves the moment's structure. Future sister scenelets in the chain will swap this cue for other diegetic objects (a wax-seal fragment, a small piece of brass glass, etc.) without redrawing the scene. -->
      <aside data-region="postcard-in-hand-inset" aria-label="Alt-trigger postcard-in-hand alternate state">
        <!-- ~30% scale miniature of the main scenelet with the postcard cue added in the sister's right hand -->
        <span data-region="postcard-cue"></span>
      </aside>
    </main>
  </body>
  </html>

Rules:
  - SINGLE self-contained file. Inline <style>. Inline <svg>. ONE permitted external request: Google Fonts (Caveat / Fraunces / Inter) per the existing flagship font stack — match those weights exactly. Zero other external requests in the network panel.
  - NO <img> tags. NO bitmap textures. NO base64-embedded images. NO SVG <image href> references. Every visual element is hand-built SVG (path, polygon, circle, line, ellipse) inline OR composed of CSS gradients on positioned <div>/<span> elements.
  - NO Tailwind. NO shadcn. NO frameworks. NO library imports beyond Google Fonts.
  - All colors as :root CSS custom properties matching the locked names above. NO new hues, NO hex codes inline outside :root, NO rgb()/hsl() values outside :root EXCEPT short-form opacity overlays of palette tokens (e.g., `rgba(132,247,213,0.22)` is the same as --line and is acceptable as a literal where helpful; do not invent new hues).
  - Every region present and named per §5. Every rain-streak has its own --streak-alpha + --streak-duration + --streak-delay. Every alternate-state inset has its own data-region.
  - BOTH alternate-state variants ship as visible inset miniature scenelets (~30% scale of main panel), NOT documented as future codex tasks. The artifact ships both variants with HTML-comment markup contracts above their first instances per §4.
  - Numeric amplitude bounds per §3 / §6 are STRUCTURAL REQUIREMENTS, not nice-to-haves. Lantern bloom alpha must stay within bounds. Rain streak count must stay within 12-18. Rainline arc stroke must stay 1-2px. Distant pylon pinpoint at amplitude-bounded alpha. The amplitude lesson from Rainline Plate (~14/16) is load-bearing on this surface.
  - Panel fills its container with `aspect-ratio: 1920/1080`. Internally proportioned for 1920×1080. Use % everywhere internally.
  - `--time-of-day` declared on :root with default 0.85, used in calc() expressions to drive horizon amber lift + lantern bloom + sky gradient interpolation. Codex passes the variable from the runtime scene state.
  - Accessibility:
      * `<main aria-label="Sister-Chain Anchor Scenelet — Watershed Recognition Moment">`.
      * Sister silhouette aria-label: "Sister silhouette at the dock, lantern raised toward the rainline."
      * Inset panels aria-label: "Pre-recognition empty-dock alternate state" and "Alt-trigger postcard-in-hand alternate state."
      * The scenelet has NO interactive elements (it's a fade-in/fade-out reveal overlay, not clickable). No focus-ring required on the main scene. Inset panels MAY be focusable for codex's anchor-verification harness — if so, focus ring is 2px --mint outline, offset 4px.
      * Visual content is decorative — every SVG aria-hidden where appropriate so screen readers don't read the silhouette structure.
  - JavaScript: NONE. Pure CSS animations + gradients. Random animation-delays per rain streak embedded inline.

==========================================
8. ANTI-SCOPE — WHAT THIS SCENELET IS NOT
==========================================

This is a quiet recognition moment at the village dock at night-just-before-dawn. The sister knew first. The village noticed. Read this section three times.

  - Do NOT add casino flourishes. No "RECOGNITION!" / "SISTER ACKNOWLEDGES YOU!" / "+10 FRIENDSHIP!" copy, no foil burst, no rate readouts, no "rank up" overlay, no XP gain numerals, no level-up sound visualization.
  - Do NOT add JRPG cutscene chrome. No character name banner, no portrait box, no dialogue bubble, no "TAP TO CONTINUE" overlay, no skip button.
  - Do NOT add the sister's face. NO eyes, NO mouth, NO skin shading, NO hair detail beyond a smooth dark mass at the back of the head, NO defined facial features in any orientation. The sister is silhouette only. This is a NON-NEGOTIABLE project anti-NPC-portrait line.
  - Do NOT add multiple characters. Only the sister. No player avatar in the scenelet. No crew members visible at the dock. No other NPCs. No animals or companions visible (the companion habitat is elsewhere; this is the dock).
  - Do NOT add UI chrome on the scenelet itself. No HUD, no minimap, no health bar, no progress bar, no recognition-progress meter, no completion percentage. The scenelet is a clean atmospheric scene.
  - Do NOT add text overlay describing the moment. The recognition LINE lives in the Atlas Evidence Ledger callout box; codex composites the line elsewhere. The scenelet itself is text-free. NO "She raised her lantern" caption. NO sister name plate. NO "SISTER" label.
  - Do NOT use SCREEN-glow effects beyond the amber lantern bloom + the moss-glow halos. No drop-shadow stacks faking depth, no neon-rim, no "active state" cyan, no wraparound god-rays.
  - Do NOT add particle systems beyond the bounded rain streaks. No sparkles, no fireflies, no light shafts, no magical-circle glyphs, no recognition-burst aura around the sister, no star-field, no plankton glow in the water.
  - Do NOT animate anything outside the three systems in §6 (panel fade-in, lantern bulb pulse, rain streak fall). NO sister breathing. NO water rippling. NO rainline shimmer. NO pylon twinkle. The scene is the moment; the moment is mostly still.
  - Do NOT include any text in any language (the scenelet is text-free per the brief above; UI text exemption from `reference_gemini_label_quirk.md` doesn't apply because this surface has no UI text at all).
  - Do NOT use any color outside the locked --palette tokens. Tone with opacity. No new hues invented for "sister color" or "recognition mood."
  - Do NOT use paper-* tokens, deckle edges, fold creases, water stains, or paper-grain textures. The scenelet is in-world atmospheric, not journal paper.
  - Do NOT add a "view source," "here's how it works," or in-artifact comment block describing the design. Code comments are fine; visible meta-content is not.
  - Do NOT include music, audio, <video>, <audio>, <iframe>, or any embedded media element.
  - Do NOT add a "loading…" overlay, splash, or pre-render state.
  - Do NOT add hover effects, click handlers, drag-drop handlers, or any JavaScript interactivity. Codex composites the scenelet as a fade-in/fade-out overlay; interaction is keyboard-driven (escape to dismiss) at slice 0.23 wire-up time, not a property of the artifact.
  - Do NOT redesign the existing Atlas Evidence Ledger sister-line callout. The callout box is unchanged; this scenelet is the in-moment full-screen reveal that COUPLES with the callout box.
  - Do NOT redesign the village exterior, the lantern gate, the glowhouse, the plaza, the rainline plate, or any other shipped surface. The dock is a NEW environment introduced by this scenelet.
  - Do NOT add Stardew-style social-link icons. Do NOT add Persona-style "Confidant Rank Up." Do NOT add Spiritfarer "you and X grew closer" copy. The recognition moment is silent and visual.
  - Do NOT add a sister silhouette from the front. Always three-quarter-back. The fact that the player never sees her face is part of the character's enduring presence.
  - Do NOT add cartographic elements (compass, scale bar, "you are here" marker). The Atlas owns those; the dock scenelet is the lived in-world.
  - Do NOT scale the alternate-state inset panels above 30% of the main scenelet width — the insets are demonstrative, not competing for visual weight with the main scene.

If you find yourself wanting to add chrome, decoration, character detail, signage, or "polish details" — STOP. The cozy-recognition discipline IS the brief. The silhouette + the rainline + the two lanterns are the legibility unit. Everything else supports those three.

==========================================
9. SELF-EVALUATION RUBRIC (apply before returning)
==========================================

Score yourself out of 16 before returning the artifact. If under 14, redo before delivering.

Composition (4):
  [ ] Three-anchor structure (sister silhouette / rainline arc / two lanterns) reads at a glance — eye lands on the sister within 1 second, drops to the rainline arc within 2, registers both lanterns by 3
  [ ] Sister silhouette is three-quarter-back view with NO face / eyes / mouth / portrait detail — silhouette mass + rim-light + raised-lantern silhouette is sufficient to read "person at dock with lantern" without crossing into NPC portrait territory
  [ ] Dock environment composes correctly — 4-5 receding posts + horizontal railing + plank floor + hanging dock-post lantern, all in the right third of the panel; water + rainline + sky fills the left two-thirds
  [ ] Both alternate-state insets ship as VISIBLE ~30% scale miniature scenelets at the lower-right of the main scenelet, clearly demonstrating empty-dock + postcard-in-hand variants

Palette + atmosphere (4):
  [ ] No color outside :root palette tokens appears in computed styles
  [ ] No `--paper-*` tokens used anywhere — this surface is dark-interior atmospheric, not journal paper
  [ ] No pure white anywhere — light highlights stay --line-strong (mint 0.52) or --amber at appropriate alpha, never #ffffff
  [ ] --amber appears ONLY on lantern bulbs + bloom halos + water reflections + faint horizon dawn-promise + postcard cue in Variant 2; --mint appears ONLY on rainline arc + moss-glow halos + sister rim-light + water ripple highlights; --violet appears ONLY on distant pylon pinpoint + faint atmospheric tint along the rainline arc; --sky and --coral appear nowhere

Identity (4):
  [ ] Cozy-recognition read: the scene reads as "the village noticed you crossed something" — quiet, lit, painterly — not "RECOGNITION TRIGGERED!" celebration. The sister's gesture is acknowledgment, not climax. The mood is anchor, not crescendo
  [ ] The rainline is structurally THE BOUNDARY — its hairline arc is the visual centerpiece that earns the entire scenelet's purpose. Without the rainline, the scene is "person at dock"; with it, the scene is "person acknowledging you crossed the boundary"
  [ ] Numeric amplitude bounds are visibly enforced — rain streak count (12-18), lantern bloom amplitude (0.42-0.62), rainline arc stroke (1-2px), distant pylon alpha bounded — the surface stays inside its atmospheric envelope rather than over-amping
  [ ] Both alternate-state contracts ship inline with HTML-comment markup contracts above the first instances of each — empty-dock variant + postcard-in-hand variant — both demonstrating the codex-bindable state contract pattern

Technical (4):
  [ ] File is fully self-contained except for Google Fonts (Caveat / Fraunces / Inter) — devtools network panel shows only the Google Fonts requests, no other external requests
  [ ] All regions tagged with `data-region` attributes per §5; sister silhouette is a single SVG with sub-data-regions for rim-light + lantern; rain streaks each have their own --streak-alpha + --streak-duration + --streak-delay inline CSS variables; both inset panels have their own data-region
  [ ] BOTH alternate-state variants ship as visible examples with HTML-comment markup contracts above their first instances: pre-recognition empty-dock + alt-trigger postcard-in-hand
  [ ] `prefers-reduced-motion: reduce` correctly disables all three animation systems with explicit fallback values (lantern bloom freezes at 0.485-0.525 mid-bloom, rain streaks freeze at translateY(50%) at fixed alpha, panel fade-in resolves to instant); HTML validates with no console errors; mobile breakpoint at < 720px collapses inset panels to below-main-panel stacked layout per §5

==========================================
10. WHAT NOT TO DO
==========================================

  - Do not produce alternate variants or options. Land the single perfection version.
  - Do not default to Tailwind or shadcn even if asked elsewhere — inline CSS only, hand-written, no utility classes.
  - Do not invent additional sister visuals beyond the three insets specified (canonical anchor + empty-dock + postcard-in-hand). The chain is large; the anchor scenelet is one moment in it.
  - Do not add a top-of-file "Here's a stunning take on..." preamble or any commentary in the artifact response. Ship the artifact, nothing else.
  - Do not use emoji or icon fonts.
  - Do not use box-shadow stacks as a substitute for layered SVG composition. Lantern blooms, rim-light hairlines, and rainline arc are composed of stacked SVG paths, CSS gradients, and CSS filter:blur where atmospheric — not faked depth via shadow tricks.
  - Do not add a "view source," "here's how it works," or in-artifact comment block describing the design. Code comments are fine; visible meta-content is not.
  - Do not include music, audio, <video>, <audio>, <iframe>, or any embedded media element.
  - Do not add a "loading…" overlay, splash, or pre-render state.
  - Do not add hover effects, click handlers, drag-drop handlers, or any JavaScript interactivity.
  - Do not add ANY text overlay on the scenelet — no recognition line, no sister name, no "watershed completed" banner, no caption, no narration, no diegetic English, no squiggle-text either. The scenelet is text-free. Text lives in the Atlas Evidence Ledger callout box, not here.
  - Do not redesign the village exterior, the lantern gate, the glowhouse, the plaza, the rainline plate, the Atlas, the Evidence Ledger, the Locker, the Habitat, or the Reveal Styleboard. The dock environment is NEW and exclusive to this scenelet.
  - Do not use paper-* tokens, deckle edges, fold creases, water stains, or paper-grain textures. The scenelet is in-world atmospheric, not journal paper.
  - Do not show the sister's face from any angle. Always three-quarter-back silhouette. No exceptions.
  - Do not animate the sister silhouette (no breathing, no head turn, no lantern wobble). The silhouette is a still photograph; the moment is the moment, not a continuous loop.
  - Do not animate the water surface (no ripple cycle, no shimmer). Water ripples are static suggestions, not active animation.
  - Do not animate the rainline arc (no pulse, no shimmer, no wave). The rainline is a stable structural anchor; animating it dilutes the sister's lantern as the scene's primary focus.
  - Do not exceed three motion systems. The cap is structural per the lesson from `feedback_claude_ai_atmospheric_amplitude.md`.

Now produce the artifact.
```

---

## Asset path notes (for codex follow-up after Claude.ai delivers)

- **Save the raw HTML output** to `visuals/generated/claude-ai/sister_chain_anchor_scenelet_v1_raw.html`. Run the 16-point rubric pass before promoting.
- **Wire-in target**: codex composites the scenelet as a full-viewport overlay component at `src/ui/scenelets/SisterChainAnchorScenelet.tsx`, registered in the slice-0.23 sister-recognition queue. The scenelet renders for ~3-5 seconds when `state.sisterScenesSeen` advances and the trigger event matches the canonical anchor moment (first Watershed Seal purchase post first-Watershed-completion).
- **State binding contract** (slice 0.23):
  - `data-region="sister-silhouette"` is the canonical sister anchor — slice 0.23 lifts this SVG as a standalone `<SisterSilhouette />` component reused across follow-up scenelets (Gemini-detailed bulk pass authors 2-4 additional scenelet compositions; the silhouette stays constant).
  - `data-region="empty-dock-inset"` is the empty-state contract — codex renders this composition as the dock backdrop when `state.sisterScenesSeen.length === 0`.
  - `data-region="postcard-in-hand-inset"` is the alt-trigger contract — codex swaps the silhouette's right-hand cue based on `state.sisterScenesSeen[i].triggerType`. The pattern extends to other future cues (wax-seal fragment, brass-glass shard, etc.) — codex authors those as additional `data-region="*-cue"` overlays inheriting this prompt's structural pattern.
  - `--time-of-day` is passed through from the same variable already driving home-screen plate / Locker / Habitat / Ledger.
  - `prefers-reduced-motion` already self-handled.
- **Sister character canon (locked by this artifact)**:
  - Three-quarter-back silhouette ONLY. No face. No eyes. No mouth. No skin shading. No hair detail. No portrait orientations.
  - Long coat extending to mid-shin, hat or hood as smooth dome shape extending head silhouette upward.
  - Lantern raised in left hand (always left, always raised). The raised-lantern gesture is the recognition cue.
  - Rim-light on lantern-side edge of silhouette only (never full outline).
  - Sister stands at the dock, never anywhere else. Future scenelets may show her at slightly different times of day or with different cues, but always at the dock, always silhouette only.
- **Dock environment canon (locked by this artifact)**:
  - 4-5 receding posts, horizontal railing, plank floor, hanging dock-post lantern with glass panes.
  - Water surface fills lower-left two-thirds, mint moss-glow halo on the dock-post lantern, two amber reflections (one per lantern).
  - Rainline arcs across horizon at ~52% panel-height as a 1-2px --line-strong hairline with --violet atmospheric tint.
  - Distant signal-pylon pinpoint past the rainline at panel-x ~16-20%, the only thing visible past the boundary.
- **Recognition-cue library (slice 0.23 + chain follow-ups)**:
  - This artifact ships TWO cues: empty-hand canonical + folded-postcard alt. The chain extends with: wax-seal fragment, brass-glass shard, evidence-page corner, companion-feather. Each cue is a small ~2-4% panel-width object held at hip height in the right hand. Codex authors each cue as a small SVG overlay swapped via `data-region="postcard-cue"` style markup contract.
- **Anchor verification**: codex programmatically reads each `<section data-region="…">` bbox during slice 0.23 implementation and confirms structural integrity before promotion.
- **Mobile breakpoint**: artifact handles 720px collapse internally — no additional codex work.
- **Audio coupling (slice 0.8b SFX expansion)**: when slice 0.8b ships, the sister-recognition earcon fires at scenelet fade-in start. The earcon is a separate workstream; the scenelet itself is silent.

## Why this prompt is shaped the way it is

- **Sections 2–3 (palette + tone)** lock the dark-interior + atmospheric palette and explicitly REJECT `--paper-*` tokens. This surface inherits the Companion Habitat / Rainline Plate dark-interior language because it's an in-world night-dock scene, not a journal page. The design-adjacency lock pattern (Atlas Evidence Ledger introduced) holds — but the adjacency target differs by surface type: paper artifacts inherit paper-*; in-world atmospheric scenes inherit dark-interior.
- **Section 3's NUMERIC AMPLITUDE BOUNDS** are the core lesson-applied intervention from the Rainline Plate's ~14/16 result. Per `feedback_claude_ai_atmospheric_amplitude.md`, atmospheric surfaces need numeric bounds, not descriptive adjectives. This prompt bakes amplitude callouts into every visual element: rain streak count (12-18), streak length (14-22px), streak angle (28-36°), streak alpha (0.18-0.32), lantern bulb size (10-14px / 1.6% panel-width), bloom halo radius + alpha (0.42-0.62), rainline arc stroke (1-2px), distant pylon alpha (0.55-0.65 + 0.18-0.24 halo), horizon dawn-promise alpha (0.05-0.08), water ripple alpha (0.18-0.28). Every atmospheric chrome element has a number, not an adjective.
- **Section 3's ANTI-PORTRAIT RULE** is the project's enduring anti-NPC-portrait line, applied here for the first time to a CHARACTER ANCHOR. The discipline: silhouette + telltale gesture + rim-light + raised lantern = readable as "person" without crossing into face / eyes / portrait territory. Studio Ghibli backlit silhouettes are the reference; Spiritfarer character moments are the closest direct analog.
- **Section 4 (composition)** is granular at material-vocabulary level per `feedback_prompt_precision.md` AND numeric-amplitude level per the atmospheric rule. Every visible feature is named with concrete material vocabulary AND a numeric range. The combination is the first time this prompt template applies BOTH precision + amplitude disciplines to the same surface — atmospheric scenes need both.
- **Section 5 (layout)** is precise so Claude.ai doesn't compose its own composition. Anchor-zone discipline (introspectable `data-region` rectangles + concrete %-coords) lifted directly from prior shots. The two alternate-state inset panels are explicitly placed at lower-right corner with ~30% scale to clearly distinguish from main scene.
- **Section 6 (motion)** caps at three systems with explicit reduced-motion fallbacks AND amplitude-bounded numeric ranges per system. Two systems (panel fade-in + amber pulse) inherit from prior conventions; the third (rain streak fall) is genuinely new but kept atmospheric-feel and amplitude-bounded.
- **Section 8 (anti-scope)** is repeated 3× for the fiction-protective rules (no face / no portrait / no UI chrome / no text overlay / no celebration banner / no JRPG cutscene chrome / no companion-genre-bleed) per the lesson from prior shots. Claude.ai will be tempted to over-detail when the surface is recognized as "character reveal" because that genre's training data is heavy with portrait boxes, dialogue bubbles, name banners, and rank-up celebration overlays. The cozy-recognition discipline must be enforced at the prompt level.
- **Section 9 (rubric)** asks Claude.ai to self-score against the 16-point evaluation framework. The technical-pass criterion #3 explicitly checks for TWO alternate-state variants shipped as visible examples — the lesson-applied pattern that delivered Habitat/Ledger/Styleboard 16/16 first attempt. The identity criterion #3 explicitly checks for amplitude-bound enforcement — the lesson-applied pattern that should lift this surface above Rainline Plate's ~14/16.
- **Character canon establishment**: this prompt locks the sister's silhouette, gesture, and dock environment for every subsequent sister scenelet in the chain (slices 0.23 follow-ups, plus any post-EA expansion). The §1 + §3 + §4 + §10 collectively define what is and isn't part of the sister's visual vocabulary.
- **Two-cue library + extensible pattern**: the alt-trigger postcard-in-hand variant establishes the cue-overlay pattern. Future scenelets inherit the canonical scene + swap the right-hand cue (wax-seal fragment, brass-glass shard, evidence-page corner). Codex authors each as a thin SVG overlay; the underlying scenelet stays constant. This is the cheapest way to author a chain of 3-6 sister moments without re-authoring the full scene each time.
- **Final flagship in the queue**: this is the LAST artifact in the 5-flagship hybrid roadmap queue. After this lands, the visual asset pipeline shifts to: Gemini bulk drop icons (24→48), Gemini detailed companion sprites (12→30), Gemini detailed postcard/stamp illustrations (6), Gemini detailed sister scenelet follow-ups (2-4), tile/recolor variant passes. No additional flagships authored until post-EA scope decisions.

**Return: one HTML file. Single attempt. Land it.**
