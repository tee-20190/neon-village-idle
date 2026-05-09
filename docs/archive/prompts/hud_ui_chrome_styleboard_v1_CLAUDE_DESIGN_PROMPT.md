I have enough context. Now drafting the full prompt. The deliverable is a single HTML styleboard for HUD/UI Chrome covering all 10 surface specs.

---

```markdown
# HUD / UI Chrome Styleboard v1 — Top Bar + Quickbar + Panel Frame + Toast Stings + Buttons + Tooltips + Loading + Errors — Claude.ai Artifact Brief

**Target:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt.
**Output:** one self-contained HTML file with inline CSS and inline SVG. Live previewable in the artifact pane.
**Drop-in target:** codex extracts pieces from this single artifact. Ten chrome surfaces become reusable React components / CSS modules at slice 0.10 (automation UI), slice 0.16 (drop reveal toast wiring), slice 0.20 (companion reveal toast wiring), slice 0.22 (evidence stinger toast wiring), slice 0.23 (sister recognition toast wiring), and the persistent shell that wraps every panel (Locker, Habitat, Atlas, Codex, Archive, Conditions, Project Board, Memory Primer, Watershed Seal). One styleboard, ten downstream consumers.
**Save Claude.ai's HTML output to:** `visuals/generated/claude-ai/hud_ui_chrome_styleboard_v1_raw.html`
**Post-receipt eval:** apply the 16-point self-rubric in §11; then run the project-wide visual evaluation pattern documented in `reference_claude_ai_design_tier`. Target ≥14/16 to ship. Below 14: redo before delivery.
**Provenance:** 10th flagship Claude.ai surface for Neon Village. Follows title screen, atlas map, rainline plate, dispatch locker, companion habitat, atlas evidence ledger, unified reveal/frame styleboard, sister-chain anchor scenelet. The hybrid-roadmap 5-flagship envelope was nominally spent at the sister-chain shot; this one is queued as a scope-expansion shot that covers persistent overlay chrome NOT covered by the in-zone panel flagships, which were each one-surface-deep.
**Lessons applied:** alternate-state markup variants ship inline as visible examples with HTML-comment markup contracts above first instances (4 prior 16/16 shots confirm this is load-bearing). Numeric amplitude bounds on every motion system (Sister-Chain Anchor scenelet lifted +1 from Rainline Plate by baking amplitude into spec). Multi-asset extraction template (Reveal/Frame Styleboard 16/16 ships ONE artifact for THREE consumers; this one ships ONE artifact for TEN consumers). Strict palette tokens at gradient stops — NO new interpolation hexes outside :root; intermediate stops use opacity overlays (closes the Sister scenelet's sole 15/16 gap). Diegetic English allowed and required on all surfaces — these are functional info chrome, not background signage.
**Design-adjacency contract:** this chrome MUST read AS the title screen's tonal sibling. Same Inter+Fraunces+Caveat font stack, same `--ink`/`--ink-soft`/`--mint`/`--amber` palette discipline, same lantern-bloom warmth in active states. Chrome MUST sit OVER painted plates (Rainline Commons home plate, future Greenline plate, route-end vistas) without competing for visual weight. The plates own the "wet slate + amber lantern + damp atmosphere" register; the chrome owns "felted parchment + ink + brass" in restrained low-saturation form. Where they meet, the chrome lifts off the plate via a thin --line-strong inset hairline + an --ink-soft ambient shadow under panel edges, NEVER via a hot-neon glow or a translucent-glassmorphism blur.

---

## Paste this into Claude.ai (verbatim, top to bottom)

```
You are designing the HUD & UI CHROME STYLEBOARD for NEON VILLAGE, a cozy expedition-idle game shipping to Steam Early Access mid-2027. The styleboard ships as a single artifact that codex extracts TEN downstream consumers from: (1) the persistent top bar / resource readout, (2) the persistent quickbar with 6 zone-jump tiles plus an auto-open tile, (3) the unified panel frame chrome that wraps every modal panel (Dispatch Locker, Companion Habitat, Atlas, Codex, Archive, Conditions, Project Board, Memory Primer, Watershed Seal — one frame, nine contents), (4) the notification toast / cue-sting visual surface for five distinct event types (drop reveal, companion discovery, codex tier completion, evidence stinger, sister recognition), (5) the button + click-affordance vocabulary (primary / secondary / tertiary-cancel / disabled / danger × hover/active/pressed/focus/disabled), (6) the modal close + back-action chrome (close X, back arrow, breadcrumb, esc-key affordance hint), (7) the tooltip + hover-popover surface, (8) the reduced-motion variant of every animated state, (9) the loading / between-zone transition surface, (10) the error / save-failed / connection-lost chrome.

The fiction: Rainline Commons is a hillside village patched together from repurposed corporate infrastructure. The HUD chrome is the hand-drawn ink-and-felted-parchment overlay the player carries on top of the painted village. It is the smallest possible diegetic surface that still reads as functional UI: hand-built linework, soft warm parchment fill on lifted surfaces, brass corner-caps on major frames, mint hairlines for active state, amber pinpoints for attention, ink for body type. NOT a sci-fi HUD. NOT a glassmorphism overlay. NOT a translucent neon ribbon. NOT a corporate-saas dashboard. Reference adjacencies: Stardew Valley HUD (cozy, restrained, never competes with the painted world) × Spiritfarer panel chrome (warm-rim-lit, soft-cornered, hand-feel) × Disco Elysium dialogue UI (paper-and-ink discipline, diegetic typography) × Norco "machinery still working but probably shouldn't be" (brass corner caps, felted edges, lived-in restraint). NOT: Cyberpunk 2077 HUD, Stray UI, casino reveal toasts, Pokémon GO catch-card chrome, "WOW LEGENDARY DROP!" particle bursts, glassmorphism translucent gradients, drop-shadows-over-4px, complex multi-stop foil gradients.

The home plate (already shipped — Rainline Commons painterly backdrop) defines the wet-slate-and-amber-lantern atmospheric register. The HUD chrome sits OVER this plate without competing. Where chrome meets plate: chrome lifts via a 1px --line-strong inset hairline + an --ink-soft ambient shadow at 1-2px under panel edges. Never via translucent backdrop-filter blur. Never via hot-neon outer glow. Never via a saturated card-of-cards stack.

This is a one-shot brief: produce one self-contained HTML artifact with inline CSS and inline SVG showing all ten chrome surfaces, each with all interaction states and reduced-motion variants, all in one styleboard panel. No alternates. Land it.

==========================================
1. WHAT THIS STYLEBOARD IS (one paragraph)
==========================================

A 16:10 dark-interior styleboard panel (1600×1000 reference) showing TEN chrome surfaces arranged in a deliberate reading order on a low-fi mock village backdrop. The layout is: a "live HUD mockup" band across the top 14% (where chrome surfaces 1–2 are shown sitting on a low-fi plate to prove non-competition), then a gridded reference area in the lower 86% where surfaces 3–10 sit as labeled cards with all their interaction states. Each chrome surface gets: a base appearance, all interaction states (hover/active/pressed/focus/disabled where applicable), the reduced-motion variant of any animated state, and a small Inter-small-caps extraction-note label naming the codex consumer. The whole panel sits on a low-fi painted-plate stand-in: a horizontal band of muted slate ink with two amber lantern blooms approximating the Rainline Commons plate's tonal mass — JUST enough plate-feel to verify the chrome reads OVER it without competing. Reads as a reference sheet pinned to a workbench, not as in-game UI — codex extracts pieces and composites them into the persistent overlay layer at component-level.

This is a multi-asset styleboard. Codex will extract ten consumers:
  (a) `<TopBar />` — the always-visible header (resources + zone label + Miri-quote slot + time-of-day badge);
  (b) `<Quickbar />` — 6 zone-jump tiles + 1 auto-open tile, with hover/active/disabled per tile;
  (c) `<PanelFrame>{children}</PanelFrame>` — the unified panel chrome wrapping every modal (Locker, Habitat, Atlas, Codex, Archive, Conditions, Project Board, Memory Primer, Watershed Seal);
  (d) `<NotificationToast type="..." />` — the 5-event-type visual layer (drop / companion / codex-tier / evidence / sister);
  (e) `<Button variant="primary|secondary|tertiary|disabled|danger" />` — the action vocabulary;
  (f) `<PanelCloseChrome />` + `<BackChrome />` + `<BreadcrumbChrome />` + esc-hint — the modal navigation chrome;
  (g) `<Tooltip />` — the hover-popover surface;
  (h) reduced-motion stylesheet + CSS class — applied as a body-level class swap;
  (i) `<LoadingTransition />` — the brief between-zone gap surface;
  (j) `<ErrorToast />` + `<SaveFailedBanner />` — minimal cozy error chrome.

Your job is the chrome — every surface populated with PLACEHOLDER content (concrete labels, button copy, tooltip text, toast strings) that codex will swap for live state at wire-up. The structure must be data-bindable; the chrome must be ship-grade. All interaction states + all reduced-motion variants + alternate-state contracts ship as visible examples per §4 / §5 — the alternate-state contract pattern that delivered four consecutive 16/16 flagships is now load-bearing prompt vocabulary, not optional.

==========================================
2. LOCKED PALETTE (do not introduce new hues)
==========================================

These hex codes are committed in src/index.css and every shipped asset. Use these only. Tone with opacity, never with new hues. Define them on :root as CSS custom properties matching these exact names. STRICT GRADIENT-STOP RULE: for any multi-stop gradient between palette tokens, use ONLY palette tokens at gradient stops; if intermediate stops are needed, use opacity overlays (e.g., `rgba(8,10,18,0.85)`) rather than new interpolation hex values. NO new hex codes inline outside :root.

  --ink            #080a12   deepest interior background, deepest stroke, panel deep wells, bar background
  --ink-soft       #10131f   panel-body surface lift above background, secondary chrome, button rest fill, top-bar fill
  --panel          rgba(9, 17, 28, 0.9)   primary panel-frame fill at high alpha (matches src/index.css)
  --panel-soft     rgba(19, 32, 45, 0.82) elevated panel-frame fill (matches src/index.css)
  --mint           #84f7d5   accent — primary-button stroke, active-tile hairline, focus ring, evidence-stinger tint, eyebrow text small-caps
  --sky            #79d9ff   FORBIDDEN as a saturated chrome color on this surface (kept as a scene-state token for active route water cues; never on persistent UI chrome)
  --coral          #ff8c8c   restrained — danger button only (rare), error toast accent only (rare), expedition-active indicator only on top bar; NEVER on default chrome
  --amber          #ffca7a   warmth — codex-tier-completion gold-filigree stinger, drop-reveal rarity tint when applicable, lantern-bloom corner glow on active panel frames, time-of-day badge, attention pinpoint
  --violet         #9aa2ff   atmospheric only — sister-recognition halo at low alpha (0.18-0.28), distant-pylon-style hint on Memory Primer panel header, never as a saturated chrome color
  --text           #ecfff8   primary screen text on dark ink; resource readouts, button labels, panel titles, body copy
  --text-mute      rgba(236,255,248,0.68)   secondary screen text — eyebrow tags, breadcrumbs, tooltip body, toast body, time-of-day text, disabled text
  --line           rgba(132, 247, 213, 0.22)   faint mint hairline — panel inset, button rest stroke, quickbar tile rest stroke, tooltip border
  --line-strong    rgba(132, 247, 213, 0.52)   strong mint hairline — focus ring, active-tile stroke, panel active-edge, primary button hover stroke

LIGHT recipe on the styleboard:
  Key:    overhead lantern ambient amber bloom in the top-bar region + lower-corner amber pool under the panel-frame mockup, fading to deep --ink at center. Active chrome elements sit in pools of warm light, not floodlit.
  Rim:    --line-strong (mint 0.52) hairline on every active-state surface (focused button, active quickbar tile, hovered panel header). 1px width, never thicker.
  Bounce: amber pinpoint pulse on attention badges + amber filigree on codex-tier-completion toast.
  No paper. No deckle. No fold creases. No water stains. No hand-torn edges. This surface is interior dark, not journal paper. (Note: the --paper-* family is owned by Atlas / Atlas Evidence Ledger and is FORBIDDEN here.)

NEGATIVE LIST (hard rejects):
  No paper-* tokens — those belong to Atlas and Ledger, not HUD chrome.
  No pure white surfaces — text on dark ink uses --text (#ecfff8), never #ffffff.
  No glassmorphism — no `backdrop-filter: blur(...)` on persistent chrome. The panel frame uses solid --panel fill at 0.9 alpha, NOT a translucent blur.
  No drop-shadows over 4px. The shadow vocabulary is: 1-2px --ink-soft ambient under panel edges, 0-3px amber pinpoint bloom on attention markers, 0-4px --line-strong focus ring, 0-2px --ink under elevated buttons. Anything beyond this is forbidden.
  No screen-glow effects on default chrome — only active-state hairlines + amber attention pinpoints.
  No saturated red, no hot pink, no gold (use --amber, never #ffd700-style gold), no neon-magenta, no neon-purple, no chrome-metal sheen.
  No skeumorphic chrome (no "metallic frames" / "polished chrome borders" / "glossy buttons" / "beveled edges").
  No casino tropes: no "+1 RARE!" celebration copy on toasts, no foil burst, no shimmer, no holographic gradient, no rainbow chrome, no rainbow cycle, no animated rarity name flashing, no "TAP TO REVEAL" overlay.
  No corporate-saas chrome: no "settings cog" Material-Design glyphs, no "hamburger menu" three-line icon, no breadcrumb chevrons that look like Bootstrap, no rounded-rectangle buttons with 12px+ border-radius, no bright-blue links, no bright-cyan call-to-action buttons.
  No emoji, no icon fonts, no Lucide / Phosphor / Heroicons / Material Icons / Font-Awesome glyphs. Every glyph in the artifact is hand-built inline SVG.
  No more than 2 fonts in active use: Inter (UI body + small-caps) + Fraunces (panel titles + flavor italic). Caveat is allowed for diegetic margin labels and tooltip flavor only — keep its surface area small.
  No particle systems, no sparkles, no lens flares, no light shafts, no god-rays, no fireflies, no confetti, no burst rays, no shockwave effects.
  No "tier shouting" on toasts — rarity is expressed via the rarity-frame styleboard's chrome (already shipped), NEVER via a giant rarity banner on the toast.

==========================================
3. TONE ANCHORS
==========================================

YES:
  Hand-drawn linework. Soft warm parchment-FEEL on lifted surfaces (never literal paper). Brass corner-caps on major frames (rendered as small hand-built SVG L-shapes in --amber at 0.62 alpha + --ink-soft inner stroke). Felted edges on cozy beats (a 1-2px --ink-soft inset shadow softening the hard --line edge — felt-feel, not chrome-feel). Mint hairlines for active state. Amber pinpoints for attention. Ink for body text. Diegetic English required on every surface — these are functional info chrome, not background signage. Inter at small-caps tracking 0.18-0.22em for eyebrow tags, slot labels, button labels, time-of-day. Fraunces serif italic for panel titles + flavor lines. Caveat cursive for diegetic margin labels (extraction-note labels, tooltip flavor, recognition lines). Resource readouts in Inter tabular-numerals at 13-14px on a 1.0em line-height. Quickbar tiles as small ~52×52px hand-drawn-feel SVG icons in a 6-tile row with brass corner-cap accents on the active tile only. Toasts as small 320-360px wide felted-parchment-feel cards entering from the upper-right corner over 220-280ms ease-out, sitting for 3.6-4.4s, dismissing over 180-220ms ease-in. Buttons as 32-40px tall hand-drawn-feel rectangles with --line stroke at rest, --line-strong stroke on hover, amber pinpoint on focus, --ink-soft fill always. Tooltips as small 240-280px wide felted-parchment-feel popovers with a 1px --line border + 2px --ink-soft ambient shadow + Caveat cursive flavor + Inter small-caps key.

  CHROME ESCALATION RULE (cumulative — each interaction state inherits prior + adds ONE mark, mirrors the rarity styleboard):
    REST     = --ink-soft fill + 1px --line stroke. Nothing else.
    HOVER    = REST + --line-strong stroke (replaces --line). ONE mark added: the stroke goes mint-strong.
    FOCUS    = HOVER + 2px --line-strong outline offset 4px. ONE mark added: the focus ring.
    ACTIVE   = FOCUS + amber pinpoint (3px --amber circle) at the upper-right corner of the chrome. ONE mark added: the warm dot.
    PRESSED  = ACTIVE + 1px translateY(1px) + reduced --line-strong alpha to 0.42. ONE mark added: the press settle.
    DISABLED = REST + --text-mute on label + 0.42 opacity on stroke. ONE mark removed: the mint warmth dies.
    DANGER   = REST + --coral 0.62 alpha replacing --line on the stroke. ONE mark substituted: mint→coral. (Used sparingly: only on irreversible-action confirms.)

  EVENT-TYPE VISUAL CONTRACT for the notification toast / cue-sting visual surface — coordinate with the EXISTING audio cue map at src/audio/audioAssetManifest.ts; do NOT redefine event types:
    DROP REVEAL toast — fires alongside `sfx_route_unlock` / drop reveal moment. Visual: a small 320×72px felted-parchment-feel card entering from upper-right. Header (Inter small-caps): "the locker brought something back." Body (Fraunces italic): drop name placeholder. Right edge: rarity-tinted brief flash — a thin 4px vertical bar in the rarity color (--mint 0.62 for Common/Uncommon, --amber 0.85 for Rare/Epic, --line-strong + --amber wax-pip composite for Legendary). The brief flash pulses ONCE over 320ms ease-out at toast entry, then settles to 0.42 alpha. Entry: translateX(+24px) → 0 + opacity 0 → 1 over 240ms ease-out. Sit: 4.0s. Dismiss: opacity 1 → 0 + translateX(0 → +12px) over 200ms ease-in. Reduced-motion variant: card appears at full opacity instantly + sits 4.4s + fades out over 200ms (translateX disabled).
    COMPANION DISCOVERY toast — fires alongside companion-discovery moment. Visual: same 320×72px card. Header: "the habitat has a new resident." Body: companion name. Right edge: a soft warm spread — a 12px-wide --amber radial-gradient at 0.42 alpha → 0 expanding 320ms ease-out at toast entry, then settling to 0.18 alpha. Entry/sit/dismiss timing identical to drop reveal. Reduced-motion: same as drop reveal.
    CODEX TIER COMPLETION toast — fires alongside `sfx_watershed_ceremony` (also used for codex-tier passage). Visual: same 320×72px card with a slightly taller 96px variant for two-line body. Header: "the journals fill." / "the room remembers." / "the village hears them." / "the rainline answers." (mirrors the four codex tiers from project_companion_habitat_v1.md line 21). Body: tier flavor sentence in Fraunces italic. Right edge: gold filigree — a tiny 24×72 hand-built SVG of three concentric --amber arcs (1px stroke, 0.62/0.42/0.22 alpha respectively) emanating from the card's right edge over 480ms ease-out at entry, then settling at the static composite. Entry: 280ms. Sit: 5.0s (longer for ceremonial weight). Dismiss: 220ms. Reduced-motion: arcs render at full opacity instantly, no emanation animation.
    EVIDENCE STINGER toast — fires when a new evidence entry lands in the Atlas Evidence Ledger. Visual: same 320×72px card. Header: "from the dock." Body: evidence flavor sentence in Caveat cursive italic (NOT Fraunces — evidence lives in the journal-paper register, so even though the toast itself is dark-interior chrome, its body type acknowledges the journal source). Right edge: a paper-revealed mark — a small 18×72 SVG of a torn-paper-tape strip in --line at 0.42 alpha emerging from the card's right edge over 220ms ease-out. Entry/sit/dismiss timing identical to drop reveal. Reduced-motion: paper-tape strip renders at static position.
    SISTER RECOGNITION toast — fires alongside the sister-recognition scenelet trigger (slice 0.23). Visual: same 320×72px card. Header (Inter small-caps): "she said you'd find it." (or any other line from the slice-0.23 sister-line library). Body: empty (the line itself is the body — no second flavor line). Right edge: a quiet character-tinted halo — a 16px-wide --violet radial-gradient at 0.18 alpha (NEVER higher — sister recognition is restrained), expanding 360ms ease-out at toast entry, then settling at 0.12 alpha. Entry: 280ms. Sit: 5.0s. Dismiss: 240ms. Reduced-motion: halo renders at static 0.15 alpha, no expansion.

  Every toast carries an Inter small-caps eyebrow tag at the upper-left ("DROP" / "COMPANION" / "CODEX" / "EVIDENCE" / "SISTER") in --text-mute at 9-10px tracking 0.22em, plus a tiny close-X chrome at the upper-right (hand-built SVG, 12×12px, --line at rest, --line-strong on hover, allowing manual dismiss). The eyebrow tag + close-X are constant across all 5 toast types; only the header / body / right-edge treatment differ.

  REDUCED-MOTION DISCIPLINE: every animated state has an explicit reduced-motion variant. Card entries become opacity-only fades. Hover lifts (2-3px translateY on buttons) become outline-color shifts. Toast slide-ins become opacity fades. Loading-transition spinners become a static "loading…" Caveat label. The reduced-motion variant must convey THE SAME AFFORDANCE as the animated version — affordance does not depend on motion.

NO:
  Sci-fi HUD register. Cyberpunk holo readouts. Glassmorphism translucent backdrops. Casino reveal flourishes. Foil shimmer. Holographic gradients. Rainbow rarity bursts. "PULL!" / "ROLL AGAIN!" / "TRY YOUR LUCK!" copy. Animated tier text. Particle confetti. Lens flares on Legendary toasts. Achievement unlock chrome. Toast stack chrome that mimics mobile-app notification trays (iOS/Android style). Settings cog Material icons. Hamburger menu icons. Bootstrap-feel rounded-rectangle buttons. Saas-dashboard kpi tiles.

The world: corporations failed. Their infrastructure got repurposed. The HUD is the smallest possible diegetic surface that still reads as functional UI — hand-drawn ink and felted parchment over the painted village, never competing for visual weight.

==========================================
4. COMPOSITION BRIEF (material-vocabulary granularity, per surface)
==========================================

The styleboard ships ten chrome surfaces. Each gets: a base appearance, all interaction states, the reduced-motion variant of any animated state, an extraction-note label, and HTML-comment markup contracts above any alternate-state variant. Every numeric amplitude in this section is a HARD bound — Claude.ai must enforce it, not soften it.

SURFACE 1 — TOP BAR / RESOURCE READOUT
Base: a 56px-tall horizontal bar pinned to the top edge of the styleboard's "live HUD mockup" band. Fill: --ink at 0.92 alpha (NOT a backdrop-filter blur — solid fill). Lower edge: 1px --line hairline (the felted edge above the painted plate). Three regions:
  Left (32% width): a small 16×16px hand-built SVG village-glyph (a rooftop silhouette + a lantern dot) + Caveat cursive italic "Rainline Commons" in --text 13px + a tiny --text-mute Inter small-caps "ZONE" eyebrow tag above the cursive label.
  Center (44% width): five resource readouts laid horizontally. Each readout: a 14×14px hand-built SVG resource glyph + Inter tabular-numerals at 14px in --text + a small Inter small-caps unit label ("BIO" / "PARTS" / "SUP" / "SCRAP" / "MEM") at 9px tracking 0.22em in --text-mute. Resources separated by 1px --line vertical hairlines at 50% height. When a resource hits cap: the numerals shift to --amber and a 3px --amber pinpoint pip appears at the upper-right of the numeral group (same amber pinpoint pattern as the rarity styleboard's Rare-tier mark).
  Right (24% width): a Miri-quote slot — a felted-parchment-feel 240×40px panel inset 8px from the bar's top/bottom edges, with Caveat cursive italic "miri:" prefix + a single Caveat italic line ("the lanterns held tonight") in --text-mute, max 1 line, ellipsis-truncated if longer. To the LEFT of the Miri slot: a small 28×28px time-of-day badge — a hand-built SVG of a quarter-arc representing the time-of-day position with a single amber pinpoint at the current position. The badge is amber at full day, --line at rainline, --violet at deep dusk.
States: the top bar has only one state (always visible, never interactive). Reduced-motion: time-of-day badge shows a static current-time mark; the amber-pinpoint pulse on resource caps becomes a static high-alpha mark.
Extraction-note label below: "TopBar — persistent header. Resource readout binds to state.resources; cap state from isResourceAtCap; Miri quote rotates from getMiriPanelLines."
Numeric amplitudes: bar height 56px hard. Resource numeral 14px hard. Cap pinpoint 3px hard. Time-of-day badge 28×28px hard. Miri slot height 40px hard. Lower hairline 1px hard.

SURFACE 2 — QUICKBAR
Base: a 64px-tall horizontal bar pinned to the bottom edge of the live HUD mockup band, centered horizontally, 7 tiles total (6 zone-jump + 1 auto-open). Tiles: 52×52px each, 8px gutter, total bar width ~440px. Each tile: --ink-soft fill, 1px --line stroke, 2px border-radius (felted corners, not Material), centered hand-built SVG glyph (12-22px), tile label below as 9px Inter small-caps tracking 0.22em in --text-mute.
The 6 zone glyphs: home-rooftop (commons home), gate-arch (lantern gate plaza), greenhouse-frond (glowhouse interior), workshop-anvil (solder nook), board-tack (project board), atlas-compass (atlas dock). The 7th tile (auto-open): a small ear-of-wheat / harvest-mark glyph indicating earned-automation. The auto-open tile is OFFSET 16px to the right of the 6 zone tiles and carries a 1px --line vertical hairline divider to its left, signaling its different role.
States per tile (visible ALL together as 7 tiles × 5 states arranged as a small reference grid below the live HUD mockup):
  REST: --ink-soft fill, --line stroke, glyph at 0.82 alpha.
  HOVER: --ink-soft fill, --line-strong stroke, glyph at 1.0 alpha, 2px translateY(-2px) lift (DISABLED in reduced-motion). Tooltip appears (see surface 7).
  ACTIVE (zone is current zone): --ink-soft fill, --line-strong stroke, glyph at 1.0 alpha, 3px --amber pinpoint at upper-right corner of tile, brass corner-caps (4×4px hand-built SVG L-shapes in --amber at 0.62 alpha) at all 4 tile corners.
  FOCUS (keyboard-navigated): REST + 2px --line-strong outline offset 4px.
  DISABLED (zone locked): --ink fill (deeper), --line at 0.42 alpha, glyph at 0.42 alpha, label in --text-mute.
Reduced-motion: hover lift (2px translateY) becomes a stroke-color shift only — no transform.
Extraction-note label below: "Quickbar — 6 zones + 1 auto-open. Tile state binds to current zone + getQuickbarBuildingIds. Click handler dispatches zone-jump."
Numeric amplitudes: tile 52×52px hard. Gutter 8px hard. Border-radius 2px hard. Hover translateY 2px hard. Focus offset 4px hard. Brass corner-cap 4×4px hard.

SURFACE 3 — PANEL FRAME (the unified chrome wrapping every modal)
Base: a panel frame demonstrated at 720×440px reference size. Fill: --panel (rgba(9,17,28,0.9)), backdrop deepens to --ink-soft at 0.92 alpha BEHIND the frame to create a soft modal-backdrop-feel without using backdrop-filter blur (NEVER use backdrop-filter on this surface). Frame: 1px --line outer stroke + 1-2px --ink-soft ambient inset shadow softening the hard edge (the felted-edge effect). Brass corner-caps at all 4 corners: 8×8px hand-built SVG L-shapes in --amber at 0.62 alpha + --ink-soft inner stroke at 1px.
Header strip (top 56px of panel): --panel-soft fill (slight lift). Left: a small Inter small-caps eyebrow tag in --mint 9px tracking 0.22em ("BUILDING" / "FAST ACCESS" / "VILLAGE PROJECT" / etc per src/App.tsx PANEL_LABELS). Below the eyebrow: a Fraunces serif italic 18px panel title in --text. Right: the close-X + esc-hint group (see surface 6).
Body region (middle): empty placeholder rectangle showing where panel content lives — a single Caveat cursive italic in --text-mute "panel content lives here" centered, indicating the frame is content-agnostic.
Footer strip (bottom 48px, OPTIONAL — only when the panel has a primary action): --panel-soft fill. Right-aligned: 1-2 buttons (primary + cancel) per the button vocabulary in surface 5.
States:
  REST (default): the static frame as described.
  ACTIVE / FOCUSED (player has interacted with this panel last): a slightly brighter --line-strong outer stroke (replacing --line) + a faint amber pinpoint pulse on the brass upper-left corner-cap (6s ease-in-out infinite, --amber alpha 0.62 ↔ 0.78). DISABLED in reduced-motion (corner-cap stays at 0.7 alpha static).
  OPENING (transition from no-panel to panel): opacity 0 → 1 + scale(0.985) → 1 over 220-280ms ease-out. The 1.5% scale lift is the "settle" feel. Reduced-motion: opacity-only fade over 200ms.
  CLOSING: opacity 1 → 0 + scale(1) → 0.985 over 180-220ms ease-in. Reduced-motion: opacity-only fade over 180ms.
Extraction-note label below: "PanelFrame — wraps Locker/Habitat/Atlas/Codex/Archive/Conditions/ProjectBoard/MemoryPrimer/WatershedSeal. One frame, nine contents. Eyebrow + title from PANEL_LABELS."
Numeric amplitudes: frame stroke 1px hard. Inset shadow 1-2px hard. Brass corner-cap 8×8px hard. Header strip 56px hard. Footer strip 48px hard (when present). Open animation 220-280ms hard. Scale lift 1.5% hard (0.985 → 1.0).

SURFACE 4 — NOTIFICATION TOAST / CUE-STING VISUAL SURFACE (5 event types)
Demonstrated as a 5-card vertical stack in the styleboard reference area, each card showing the toast in its mid-life "sit" state (so all 5 types are visible simultaneously for codex extraction comparison). Each toast: 320×72px (or 320×96px for the codex-tier variant when the body wraps to 2 lines). Layout:
  Upper-left: Inter small-caps eyebrow tag in --text-mute 9px tracking 0.22em ("DROP" / "COMPANION" / "CODEX" / "EVIDENCE" / "SISTER").
  Upper-right: 12×12px hand-built close-X chrome (--line at rest, --line-strong on hover).
  Center-left (header): Inter small-caps 11px tracking 0.18em in --text — the "the locker brought something back" / "the habitat has a new resident" / "the journals fill" / "from the dock." / "she said you'd find it." copy.
  Center-bottom (body): Fraunces italic 14px in --text (drops/companions/codex) OR Caveat cursive italic 14px in --text-mute (evidence stinger) OR empty (sister recognition — header is the body).
  Right edge (event-type accent): the per-event-type visual treatment per §3.
States per toast:
  ENTRY (0–280ms after fire): translateX(+24px) → 0 + opacity 0 → 1 + the per-event-type emanation animation runs once. Reduced-motion: opacity-only fade, no translateX, no emanation animation (right-edge accent renders at static composite).
  SIT (steady-state, 4.0–5.0s depending on event type): card sits at full opacity, right-edge accent at settled alpha, eyebrow + close-X stable.
  DISMISS (final 180–240ms): opacity 1 → 0 + translateX(0 → +12px). Reduced-motion: opacity-only fade.
Five toasts ship as visible examples in the styleboard. HTML-comment markup contracts above the first toast: <!-- NotificationToast — 5 event types: drop / companion / codex / evidence / sister. Each toast wires to a sting event in src/audio/audioAssetManifest.ts. Codex extracts <NotificationToast type="..." /> as a single component with type-specific right-edge accent + header text. -->
Extraction-note label below: "NotificationToast — fires from sting events. type='drop' wires to drop reveal moment, 'companion' to discovery, 'codex' to sfx_watershed_ceremony, 'evidence' to evidence-stinger event, 'sister' to slice 0.23 sister-recognition trigger."
Numeric amplitudes: toast 320×72px hard (or 320×96px for codex 2-line variant hard). Right-edge accent 18-24px wide hard. Entry translateX 24px hard. Dismiss translateX 12px hard. Entry duration 240-280ms hard. Sit duration 4.0-5.0s hard. Dismiss duration 180-240ms hard. Eyebrow tracking 0.22em hard. Header tracking 0.18em hard.

SURFACE 5 — BUTTON + CLICK-AFFORDANCE VOCABULARY
Demonstrated as a 5-row × 5-column reference grid: rows are button variants (primary / secondary / tertiary-cancel / disabled / danger), columns are interaction states (rest / hover / focus / active / pressed). 25 button instances total. Each button: 36px tall, ~120-140px wide depending on label, 2px border-radius (felted, not Material), Inter 13px label at letter-spacing 0.04em (not all-caps for button labels — that reads too saas; ALL-CAPS is reserved for eyebrow tags).
PRIMARY (mint-stroke, the dominant CTA): --ink-soft fill, --line-strong stroke at REST, --line-strong + 2px --line outer-glow on HOVER, +amber pinpoint on FOCUS, +amber pinpoint at upper-right + 1px translateY(1px) on PRESSED, --line-strong + amber pinpoint stable on ACTIVE.
SECONDARY (line-stroke, the supporting CTA): --ink-soft fill, --line stroke at REST, --line-strong stroke on HOVER, +focus ring on FOCUS, +amber pinpoint on ACTIVE, 1px translateY(1px) on PRESSED.
TERTIARY-CANCEL (no fill, line-stroke, the dismissal): transparent fill, --line stroke at REST, --line-strong stroke on HOVER, +focus ring on FOCUS, +amber pinpoint on ACTIVE, 1px translateY(1px) on PRESSED.
DISABLED: --ink-soft fill at 0.62 alpha, --line at 0.42 alpha stroke, --text-mute label, NO interaction states (always REST). Reduced-motion: identical (already static).
DANGER (rare, only on irreversible-action confirms): --ink-soft fill, --coral 0.62 alpha stroke at REST, --coral 0.85 stroke on HOVER, +focus ring on FOCUS, +coral pinpoint on ACTIVE, 1px translateY(1px) on PRESSED. The coral hue is the ONLY exception to the mint-stroke discipline.
Reduced-motion variants for ALL: hover translateY(1-2px) becomes a stroke-color shift only.
Extraction-note label below: "Button — variant='primary|secondary|tertiary|disabled|danger', states from CSS pseudo-classes. Coral reserved for irreversible-action confirms only."
Numeric amplitudes: button height 36px hard. Border-radius 2px hard. Label letter-spacing 0.04em hard. Hover translateY 1-2px hard. Focus offset 4px hard. Pressed translateY 1px hard. Pinpoint 3px hard.

SURFACE 6 — MODAL CLOSE + BACK-ACTION CHROME
Demonstrated as a single composite reference panel showing all four navigation chrome elements:
  CLOSE-X: 18×18px hand-built SVG of two crossed strokes at 1.5px width in --line at rest, --line-strong on hover, +amber pinpoint on focus. Always positioned at the upper-right of any panel header strip.
  BACK ARROW: 18×18px hand-built SVG of a left-pointing arrow (a horizontal stroke + 2 short diagonals) at 1.5px width, same color states as close-X. Positioned at the upper-left of any panel that has a back-history (Codex tier-detail panels, Archive entry-detail panels).
  BREADCRUMB: a small horizontal Caveat cursive italic line in --text-mute showing "atlas / dock / evidence" with " / " separators at 0.42 alpha. Sits below the panel header eyebrow when the panel has navigation history.
  ESC-KEY HINT: a tiny Inter small-caps badge "ESC" at 9px in --text-mute, sitting next to the close-X. The hint is rendered as actual text on a 1px --line border 2px-radius rounded-rectangle, with 4px horizontal padding. It is decorative + a literal keyboard hint.
States per element: rest / hover / focus / pressed (close-X and back-arrow only; breadcrumb is read-only; esc-hint is read-only). Reduced-motion: hover/focus state changes are instant color shifts, no animations.
Extraction-note label below: "PanelCloseChrome / BackChrome / BreadcrumbChrome / esc-hint — applied to PanelFrame header. Esc keybinding wires to game controller close-panel handler."
Numeric amplitudes: close-X 18×18px hard. Back arrow 18×18px hard. Stroke width 1.5px hard. Esc-hint label 9px hard, padding 4px horizontal hard.

SURFACE 7 — TOOLTIP + HOVER-POPOVER
Demonstrated as 3 tooltip variants showing different content shapes:
  TINY (button-label tooltip, max 1 line): 12px Inter at letter-spacing 0.04em, --text on --ink-soft 0.92 fill, 1px --line border, 2px border-radius, 6px padding. Pointer-arrow: 6×3px triangle (--ink-soft fill + 1px --line border) at the bottom-center of the tooltip pointing toward the hovered target.
  STANDARD (resource-readout tooltip, 240px wide, 2-3 lines): Inter 12px header in --text + Caveat cursive italic body in --text-mute, --ink-soft 0.92 fill, 1px --line border, 2-3px ambient --ink-soft shadow, 2px border-radius, 8px padding.
  RICH (panel-eyebrow tooltip, 280px wide, with a Caveat cursive flavor line + Inter small-caps key + value): same as standard but with a small horizontal --line divider (1px, 0.42 alpha) between the cursive flavor and the small-caps key/value pair. Includes an optional 12×12px hand-built SVG glyph at the upper-left.
States: hidden (default) / visible (on hover or focus, after a 240ms delay) / dismissed (on hover-out or blur, fade over 160ms).
Reduced-motion: instant show/hide, no fade.
Extraction-note label below: "Tooltip — three sizes: tiny / standard / rich. 240ms show delay, 160ms dismiss. Reduced-motion = instant show/hide."
Numeric amplitudes: show delay 240ms hard. Dismiss duration 160ms hard. Pointer arrow 6×3px hard. Border-radius 2px hard. Padding 6px / 8px / 8px hard.

SURFACE 8 — REDUCED-MOTION VARIANTS (cross-cutting, demonstrated as an inline strip)
Show a small horizontal strip (~80px tall) along the bottom of the styleboard reference area listing every animated state in the artifact and its reduced-motion equivalent. Each entry is a 2-cell row: animated-state preview on the left, reduced-motion equivalent on the right, with a tiny "→" Caveat cursive arrow between them.
Entries to ship:
  Toast slide-in (240-280ms translateX) → opacity-only fade
  Panel open animation (220-280ms scale + opacity) → opacity-only fade (200ms)
  Hover lift on quickbar tile (2px translateY) → stroke-color shift only
  Hover lift on button (1-2px translateY) → stroke-color shift only
  Tooltip show delay + fade (240ms + 160ms) → instant show/hide
  Right-edge accent emanation on toasts (320-480ms) → static composite at settled alpha
  Brass corner-cap amber pulse on active panel (6s ease-in-out) → static high-alpha
  Loading-transition spinner (see surface 9) → static "loading…" Caveat label
HTML-comment markup contract above this strip: <!-- ReducedMotion — every animated state has an explicit reduced-motion equivalent. Codex applies via `body.reduced-motion *` class swap; the system also respects @media (prefers-reduced-motion: reduce). -->
Extraction-note label below: "ReducedMotion — every animation has an explicit static equivalent. The system swaps via body class + @media query."

SURFACE 9 — LOADING / BETWEEN-ZONE TRANSITION SURFACE
Base: a centered 240×72px felted-parchment-feel card on a deep --ink fill (full-viewport during the brief gap when zones lazy-load). Card: 1px --line border, 2-3px ambient --ink-soft shadow, 2px border-radius. Content: a small 24×24px hand-built SVG spinner (a quarter-arc that rotates over 1.4s linear infinite) + Caveat cursive italic in --text-mute at 14px "lighting the lanterns…" (or "walking over…" / "settling in…" — small library of 3-5 cozy diegetic loading lines). The spinner is a hand-drawn-feel arc, NOT a Material spinner.
States: visible (during transition) / dismissing (opacity 1 → 0 over 200ms ease-in when transition completes).
Reduced-motion: spinner becomes a static "loading…" Caveat label (no rotation), label opacity 1 stable.
Extraction-note label below: "LoadingTransition — full-viewport during zone lazy-load gaps. Cycles cozy diegetic loading lines. Reduced-motion drops the spinner."
Numeric amplitudes: card 240×72px hard. Spinner 24×24px hard. Spinner duration 1.4s hard.

SURFACE 10 — ERROR / SAVE-FAILED / CONNECTION CHROME
Demonstrated as 3 cozy-tone error variants:
  SAVE-FAILED BANNER: a 360×56px persistent banner pinned to the bottom of the styleboard's live HUD mockup band (above the quickbar). Fill: --ink-soft 0.92 alpha. Stroke: 1px --coral at 0.42 alpha (the rare coral exception, signaling something is genuinely off). Body: Inter 13px in --text "the village couldn't write that down. trying again…" + a small Caveat cursive italic --text-mute "auto-retry in 4s". Right edge: a small 12×12px close-X (--coral 0.42 alpha at rest, 0.85 on hover). NEVER alarming — the body is past-tense + reassuring.
  CONNECTION-LOST TOAST: a 320×72px toast variant with a coral right-edge accent (4px vertical bar in --coral at 0.62 alpha) instead of the rarity tints. Header: "the rainline thinned." Body: Caveat italic "reconnecting in 6s…" Same toast entry/sit/dismiss behavior as standard toasts.
  GENERIC ERROR TOAST: a 320×72px toast variant with no right-edge accent (the absence is the signal). Header: "something didn't land." Body: Caveat italic "<error context>" placeholder. Same toast entry/sit/dismiss.
States: visible / dismissing.
Reduced-motion: same opacity-only fades as standard toasts.
Extraction-note label below: "ErrorToast / SaveFailedBanner / ConnectionLostToast — coral is the rare exception. Tone is reassuring + past-tense, never alarming."
Numeric amplitudes: save-failed banner 360×56px hard. Coral stroke alpha 0.42 hard. All toast dimensions inherit from surface 4.

==========================================
5. LAYOUT (precise zones + data-region anchors)
==========================================

Panel aspect: 16:10, designed against a 1600×1000 reference resolution.

Container behavior:
  body { margin: 0; padding: 12px; background: #05060c; display: grid; place-items: center; min-height: 100vh; }
  .styleboard { position: relative; width: min(100vw, 1600px); aspect-ratio: 1600/1000; background: var(--ink); border-radius: 6px; overflow: hidden; isolation: isolate; }

Vertical region anchors (% of panel height, top to bottom):
  Top header strip (panel title chrome — see below):                 ~1% → ~4%
  LIVE HUD MOCKUP band (top bar + quickbar + save-failed banner sitting on a low-fi plate stand-in): ~5% → ~24%
  REFERENCE GRID for surfaces 3-10 (gridded reference cards):        ~25% → ~96%
  Footer reduced-motion strip (surface 8):                           ~96% → ~99%

LIVE HUD MOCKUP band (5%-24%): a 1600×190 horizontal rectangle showing the chrome OVER a low-fi plate background. The plate stand-in: a horizontal band of muted slate ink (--ink-soft 0.62 alpha) with two amber lantern blooms approximating the Rainline Commons plate's tonal mass — radial-gradient(--amber at 0.08 alpha, fading to 0 at 18% radius) at 22% horizontal position + same at 78% horizontal position. NOT the actual painted plate (the artifact is single-file with no <img>); just enough plate-feel to verify the chrome reads OVER it without competing.
  The TOP BAR (surface 1) sits pinned to the upper edge of this band.
  The QUICKBAR (surface 2) sits centered horizontally near the lower edge of this band.
  The SAVE-FAILED BANNER (surface 10 variant 1) sits between top bar and quickbar, demonstrating the persistent error band.

REFERENCE GRID (25%-96%): a 4-column × 4-row grid of reference cards on --ink fill. Each card is a labeled cell showing one chrome surface at all its interaction states. Grid layout:
  Row 1: PANEL FRAME card (full row, demonstrating the 720×440 frame at scale ~50%) — shows REST + ACTIVE states side-by-side.
  Row 2: NOTIFICATION TOAST card (5 toasts stacked vertically, full row) — shows all 5 event types in their SIT state.
  Row 3 (split): BUTTON VOCABULARY card (3 columns wide, showing the 5×5 grid) + MODAL NAV CHROME card (1 column, showing close-X / back / breadcrumb / esc-hint).
  Row 4 (split): TOOLTIP card (2 columns, showing 3 tooltip variants) + LOADING TRANSITION card (1 column, showing spinner card) + ERROR variants card (1 column, showing connection-lost + generic-error toasts; save-failed banner is shown in the live HUD band).

Each reference card carries:
  An Inter small-caps section title at the upper-left of the card in --mint 9px tracking 0.22em ("PANEL FRAME" / "NOTIFICATION TOAST" / "BUTTONS" / "NAV CHROME" / "TOOLTIPS" / "LOADING" / "ERRORS").
  A small Caveat cursive italic extraction-note label at the lower-left of the card in --text-mute 11px (per the extraction-note labels named in §4).
  A 1px --line outer stroke on the card (the reference-card frame discipline — felted edges everywhere).

Each region MUST be present in the DOM as `<section data-region="<name>">…</section>` so codex can introspect and translate to React. Region names:

  data-region="root"                            → outer .styleboard
  data-region="panel-backing"                   → ink background + ambient amber bloom corners
  data-region="header-strip"                    → top reference-sheet identifier label
  data-region="live-hud-band"                   → the live HUD mockup band
  data-region="plate-standin"                   → the low-fi plate background inside the live HUD band
  data-region="top-bar"                         → surface 1 instance
  data-region="top-bar-zone-label"              → top-bar zone slot
  data-region="top-bar-resources"               → top-bar resource readout group
  data-region="top-bar-resource"                → each individual resource readout (5 instances), with data-resource-id="biomass|parts|supplies|scrap|memory" + data-state="default|capped"
  data-region="top-bar-time-of-day"             → time-of-day badge
  data-region="top-bar-miri-slot"               → Miri quote slot
  data-region="quickbar"                        → surface 2 instance (live HUD band)
  data-region="quickbar-tile"                   → each tile (7 instances), with data-zone-id="commons|gate|glowhouse|workshop|board|atlas|auto" + data-state="rest|hover|active|focus|disabled"
  data-region="save-failed-banner"              → surface 10 banner (live HUD band)
  data-region="reference-grid"                  → the 4×4 reference grid
  data-region="reference-card"                  → each reference card (~7 instances), with data-surface="panel-frame|toast|button|nav|tooltip|loading|error"
  data-region="panel-frame"                     → surface 3 demo (REST + ACTIVE states)
  data-region="panel-frame-state"               → each panel-frame state instance, with data-state="rest|active|opening|closing"
  data-region="notification-toast"              → each toast instance (5 main + 2 alt = 7 total), with data-toast-type="drop|companion|codex|evidence|sister|connection-lost|generic-error" + data-state="entry|sit|dismiss"
  data-region="button"                          → each button (25 instances in the 5×5 grid + 5 reduced-motion duplicates), with data-button-variant="primary|secondary|tertiary|disabled|danger" + data-state="rest|hover|focus|active|pressed"
  data-region="nav-chrome"                      → modal nav chrome card (surface 6)
  data-region="nav-chrome-element"              → close-X / back-arrow / breadcrumb / esc-hint instances with data-element="close|back|breadcrumb|esc-hint"
  data-region="tooltip"                         → each tooltip variant (3 instances), with data-tooltip-size="tiny|standard|rich"
  data-region="loading-transition"              → loading card (surface 9)
  data-region="error-toast"                     → error toast variants (2 instances), with data-error-type="connection-lost|generic-error"
  data-region="reduced-motion-strip"            → footer strip (surface 8)
  data-region="reduced-motion-row"              → each animated→static row (8 instances), with data-animation-id="toast-slide|panel-open|tile-hover|button-hover|tooltip-fade|toast-emanation|brass-pulse|loading-spinner"
  data-region="extraction-note"                 → each Caveat cursive extraction-note label
  data-region="brass-corner-cap"                → each brass corner-cap (4 per panel-frame demo + 4 per active quickbar tile when shown)

Anchor verification rectangles: codex will programmatically read each region's bbox to confirm structural integrity. All regions inspectable via `document.querySelector('[data-region="…"]').getBoundingClientRect()`.

Mobile / narrow viewport: at viewport width < 720px, the styleboard collapses gracefully:
  - Live HUD band: top bar collapses Miri slot to hidden; resource readouts collapse from 5-across to 3-across with horizontal scroll.
  - Quickbar: 7 tiles wrap to 2 rows of 4+3 (auto-open tile on second row).
  - Reference grid: 4-column grid collapses to 2-column.
  - Toast width 320px is preserved (toasts are bottom-anchored on mobile, sliding from below instead of right).
  - Caveat / Fraunces / Inter font sizes shrink ~10% to maintain legibility.

==========================================
6. AMBIENT MOTION (subtle, looped, atmosphere-grade)
==========================================

Motion reads as cozy ambient warmth, never UI-shock. ALL animations must be gated by:
  @media (prefers-reduced-motion: reduce) { ...all animations: none; ...all transforms: none; ...explicit static fallbacks per surface. }

THREE motion systems on the styleboard backdrop — no more — and ALL slow / interior-feel, never UI-feel:

  A) STYLEBOARD-FADE-IN ON LOAD (matches every prior artifact's fade convention):
     The whole `.styleboard` fades in over 0.6s ease-out on first render. Reduced-motion fallback: panel renders at full opacity instantly.

  B) BRASS CORNER-CAP AMBER PULSE on the ACTIVE panel-frame demo + on any ACTIVE quickbar tile shown in the styleboard:
     Each --amber brass corner-cap on an active surface pulses warm amber alpha 0.62 ↔ 0.78 over a 6s ease-in-out infinite cycle, staggered (each corner-cap has its own random animation-delay 0-3s). Reduced-motion fallback: amber elements stay at fixed 0.7 alpha mid-pulse.

  C) AMBIENT LANTERN BLOOM CORNER DRIFT on the live HUD band's plate stand-in:
     The two horizontal lantern bloom pools (--amber at low alpha) drift in opacity from 0.06 → 0.10 over an 8s ease-in-out infinite cycle, staggered (left bloom phase-offset by 4s from right bloom). The drift is barely perceptible — adds room-feel without UI-feel. Reduced-motion fallback: bloom pools fixed at 0.08 alpha.

PLUS each toast and panel-frame demo carries its OWN per-surface motion per §4 (toast entry/sit/dismiss; panel open/close; right-edge accent emanations; tooltip fade; loading spinner). These are INTRINSIC to those surfaces — they fire when the surface fires. The styleboard demonstrates them in their SIT / mid-life states; the per-surface motion is documented in §4 and ships in the artifact's CSS so codex inherits the timings.

NO bouncing icons. NO fast pulses outside the 6s amber cap-pulse. NO color cycling. NO particle systems. NO scroll-triggered effects. NO mouse-follow effects. NO casino reveal flourishes. NO confetti. NO foil shimmer. NO holographic gradient cycling. NO ambient sound.

If you find yourself wanting to add a fourth backdrop motion system — STOP. Three is the cap on the styleboard backdrop. Per-surface motion is enumerated in §4 and is bounded.

==========================================
7. TECHNICAL CONTRACT
==========================================

Output ONE self-contained HTML file. Structure:

  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>HUD &amp; UI Chrome — Styleboard v1</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
      :root {
        --ink: #080a12;
        --ink-soft: #10131f;
        --panel: rgba(9, 17, 28, 0.9);
        --panel-soft: rgba(19, 32, 45, 0.82);
        --mint: #84f7d5;
        --sky: #79d9ff;
        --coral: #ff8c8c;
        --amber: #ffca7a;
        --violet: #9aa2ff;
        --text: #ecfff8;
        --text-mute: rgba(236, 255, 248, 0.68);
        --line: rgba(132, 247, 213, 0.22);
        --line-strong: rgba(132, 247, 213, 0.52);
        /* timing constants for codex extraction */
        --t-toast-entry: 240ms;
        --t-toast-dismiss: 200ms;
        --t-panel-open: 240ms;
        --t-panel-close: 200ms;
        --t-tooltip-show-delay: 240ms;
        --t-tooltip-dismiss: 160ms;
        --t-loading-spinner: 1.4s;
        --t-brass-pulse: 6s;
        --t-bloom-drift: 8s;
        --t-ease-out: cubic-bezier(0.22, 0.61, 0.36, 1);
        --t-ease-in:  cubic-bezier(0.55, 0.06, 0.68, 0.19);
      }
      /* ...all other CSS inline, no Tailwind, no shadcn, no framework... */
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
        /* explicit static fallbacks per surface — see §4 */
      }
      @media (max-width: 720px) {
        /* mobile breakpoint per §5 */
      }
    </style>
  </head>
  <body>
    <main class="styleboard" data-region="root" aria-label="HUD and UI Chrome Styleboard">
      <section data-region="panel-backing" aria-hidden="true"></section>
      <header data-region="header-strip">HUD &amp; UI CHROME — STYLEBOARD V1</header>

      <section data-region="live-hud-band" aria-label="Live HUD mockup over a low-fi plate">
        <div data-region="plate-standin" aria-hidden="true"></div>
        <div data-region="top-bar">
          <!-- TopBar — persistent header. Resource readout binds to state.resources; cap state from isResourceAtCap; Miri quote rotates from getMiriPanelLines. -->
          <span data-region="top-bar-zone-label">…</span>
          <div data-region="top-bar-resources">
            <span data-region="top-bar-resource" data-resource-id="biomass" data-state="default">…</span>
            <span data-region="top-bar-resource" data-resource-id="parts" data-state="default">…</span>
            <span data-region="top-bar-resource" data-resource-id="supplies" data-state="capped">…</span>
            <span data-region="top-bar-resource" data-resource-id="scrap" data-state="default">…</span>
            <span data-region="top-bar-resource" data-resource-id="memory" data-state="default">…</span>
          </div>
          <span data-region="top-bar-time-of-day">…</span>
          <span data-region="top-bar-miri-slot">…</span>
        </div>
        <div data-region="save-failed-banner" data-state="visible">…</div>
        <div data-region="quickbar">
          <!-- Quickbar — 6 zones + 1 auto-open. Tile state binds to current zone + getQuickbarBuildingIds. -->
          <button data-region="quickbar-tile" data-zone-id="commons" data-state="active">…</button>
          <button data-region="quickbar-tile" data-zone-id="gate" data-state="rest">…</button>
          <button data-region="quickbar-tile" data-zone-id="glowhouse" data-state="hover">…</button>
          <button data-region="quickbar-tile" data-zone-id="workshop" data-state="rest">…</button>
          <button data-region="quickbar-tile" data-zone-id="board" data-state="focus">…</button>
          <button data-region="quickbar-tile" data-zone-id="atlas" data-state="disabled">…</button>
          <button data-region="quickbar-tile" data-zone-id="auto" data-state="rest">…</button>
        </div>
      </section>

      <section data-region="reference-grid" aria-label="Chrome surface reference grid">
        <article data-region="reference-card" data-surface="panel-frame">
          <h2>PANEL FRAME</h2>
          <div data-region="panel-frame" data-state="rest">…</div>
          <div data-region="panel-frame" data-state="active">…</div>
          <p data-region="extraction-note">PanelFrame — wraps Locker/Habitat/Atlas/Codex/Archive/Conditions/ProjectBoard/MemoryPrimer/WatershedSeal. One frame, nine contents.</p>
        </article>

        <article data-region="reference-card" data-surface="toast">
          <h2>NOTIFICATION TOAST</h2>
          <!-- NotificationToast — 5 event types: drop / companion / codex / evidence / sister. Each toast wires to a sting event in src/audio/audioAssetManifest.ts. -->
          <div data-region="notification-toast" data-toast-type="drop" data-state="sit">…</div>
          <div data-region="notification-toast" data-toast-type="companion" data-state="sit">…</div>
          <div data-region="notification-toast" data-toast-type="codex" data-state="sit">…</div>
          <div data-region="notification-toast" data-toast-type="evidence" data-state="sit">…</div>
          <div data-region="notification-toast" data-toast-type="sister" data-state="sit">…</div>
          <p data-region="extraction-note">NotificationToast — fires from sting events. Five event types map to existing audio cues.</p>
        </article>

        <article data-region="reference-card" data-surface="button">
          <h2>BUTTONS</h2>
          <!-- Button vocabulary — 5 variants × 5 states = 25 instances. Coral reserved for irreversible-action confirms only. -->
          <button data-region="button" data-button-variant="primary" data-state="rest">…</button>
          <!-- ...24 more buttons covering the 5×5 grid... -->
          <p data-region="extraction-note">Button — variant + state via CSS pseudo-classes.</p>
        </article>

        <article data-region="reference-card" data-surface="nav">
          <h2>NAV CHROME</h2>
          <div data-region="nav-chrome-element" data-element="close" data-state="rest">…</div>
          <div data-region="nav-chrome-element" data-element="back" data-state="rest">…</div>
          <div data-region="nav-chrome-element" data-element="breadcrumb">atlas / dock / evidence</div>
          <div data-region="nav-chrome-element" data-element="esc-hint">ESC</div>
          <p data-region="extraction-note">PanelCloseChrome / BackChrome / BreadcrumbChrome / esc-hint.</p>
        </article>

        <article data-region="reference-card" data-surface="tooltip">
          <h2>TOOLTIPS</h2>
          <div data-region="tooltip" data-tooltip-size="tiny">…</div>
          <div data-region="tooltip" data-tooltip-size="standard">…</div>
          <div data-region="tooltip" data-tooltip-size="rich">…</div>
          <p data-region="extraction-note">Tooltip — three sizes. 240ms show delay, 160ms dismiss.</p>
        </article>

        <article data-region="reference-card" data-surface="loading">
          <h2>LOADING</h2>
          <div data-region="loading-transition">…</div>
          <p data-region="extraction-note">LoadingTransition — full-viewport during zone lazy-load gaps.</p>
        </article>

        <article data-region="reference-card" data-surface="error">
          <h2>ERRORS</h2>
          <div data-region="error-toast" data-error-type="connection-lost">…</div>
          <div data-region="error-toast" data-error-type="generic-error">…</div>
          <p data-region="extraction-note">ErrorToast / ConnectionLostToast. Coral is the rare exception. Tone reassuring, never alarming.</p>
        </article>
      </section>

      <section data-region="reduced-motion-strip" aria-label="Reduced-motion equivalents for every animated state">
        <!-- ReducedMotion — every animated state has an explicit reduced-motion equivalent. Codex applies via body.reduced-motion class swap; the system also respects @media (prefers-reduced-motion: reduce). -->
        <div data-region="reduced-motion-row" data-animation-id="toast-slide">…</div>
        <div data-region="reduced-motion-row" data-animation-id="panel-open">…</div>
        <div data-region="reduced-motion-row" data-animation-id="tile-hover">…</div>
        <div data-region="reduced-motion-row" data-animation-id="button-hover">…</div>
        <div data-region="reduced-motion-row" data-animation-id="tooltip-fade">…</div>
        <div data-region="reduced-motion-row" data-animation-id="toast-emanation">…</div>
        <div data-region="reduced-motion-row" data-animation-id="brass-pulse">…</div>
        <div data-region="reduced-motion-row" data-animation-id="loading-spinner">…</div>
      </section>
    </main>
  </body>
  </html>

Rules:
  - SINGLE self-contained file. Inline <style>. Inline <svg>. ONE permitted external request: Google Fonts (Caveat / Fraunces / Inter) per the prior artifacts' font stack — match those weights exactly. Zero other external requests in the network panel.
  - NO <img> tags. NO bitmap textures. NO base64-embedded images. NO SVG <image href> references. Every glyph (resource icons, time-of-day badge, quickbar zone glyphs, brass corner-caps, close-X, back-arrow, spinner, toast accents, tooltip pointer-arrow) is hand-built inline SVG (path, polygon, circle, line).
  - NO Tailwind. NO shadcn. NO frameworks. NO library imports beyond Google Fonts.
  - NO `backdrop-filter: blur(...)` anywhere. The panel-frame backdrop is a solid --ink at 0.92 alpha + an --ink-soft inset shadow, NOT a translucent blur.
  - All colors as :root CSS custom properties matching the locked names above. NO new hues, NO hex codes inline outside :root, NO rgb()/hsl() values outside :root EXCEPT short-form opacity overlays of palette tokens (e.g., `rgba(132,247,213,0.22)` is the same as --line and is acceptable as a literal where helpful for readability, but do NOT invent new hues). For multi-stop gradients between palette tokens, use ONLY palette tokens at gradient stops; intermediate stops use opacity overlays (NOT new interpolation hex values — this closes the Sister-Chain Anchor scenelet's sole 15/16 gap).
  - Every region present and named per §5. Every interaction-state element has data-state. Every type-discriminated element has data-button-variant / data-toast-type / data-tooltip-size / data-error-type / data-zone-id / data-resource-id / data-element / data-animation-id / data-surface as appropriate.
  - All TEN chrome surfaces ship as visible examples in the artifact. No surface deferred to codex.
  - Every animated state has a reduced-motion variant shipped as a visible example in the §8 strip — the lesson-applied alternate-state contract pattern.
  - HTML-comment markup contracts above first instances of TopBar / Quickbar / NotificationToast / Button vocabulary / ReducedMotion strip — naming the codex wire-up state contract verbatim per §4.
  - Panel fills its container with `aspect-ratio: 1600/1000`. Internally proportioned for 1600×1000. Use % everywhere internally for layout.
  - Typography: Inter 400/500/600/700 (UI body, small-caps, tabular numerals, button labels), Fraunces 9..144 italic + roman 400/500/600 (panel titles, toast bodies for drops/companions/codex), Caveat 500/700 (diegetic margin labels, extraction-note labels, evidence toast body, sister header, tooltip flavor, loading lines, miri quote, breadcrumb). NO third-party fonts beyond these three. Body type uses Inter at 13-14px on a 1.0em line-height; titles use Fraunces italic at 16-22px; cursive flavor uses Caveat at 12-14px. Inter small-caps tracks at 0.18-0.22em depending on size; never set tracking on Fraunces or Caveat.
  - Accessibility:
      * `<main aria-label="HUD and UI Chrome Styleboard">`.
      * Each interactive element (button, quickbar tile, close-X, back-arrow) has aria-label.
      * Tooltips have role="tooltip" and id-references from their host elements.
      * Toasts have role="status" (polite live region).
      * Save-failed banner has role="status" + aria-live="polite".
      * Visible focus ring on all interactive elements: 2px --line-strong outline offset 4px (the Focus state in §3 chrome escalation).
      * Color-contrast minimum 4.5:1 for primary text on dark ink. The --text token (#ecfff8) on --ink-soft passes contrast at body sizes; verify smaller meta-strip text (Inter 9-10px) sits at full opacity on adequate-contrast surfaces.
  - JavaScript: NONE. Pure CSS animations + hover effects via :hover / :focus-visible / :active pseudo-classes. Random animation-delays per amber element embedded inline.

==========================================
8. ANTI-SCOPE — WHAT THIS STYLEBOARD IS NOT
==========================================

This is a reference sheet of cozy hand-drawn-feel HUD chrome. Read this section three times.

  - Do NOT add casino flourishes. No "RARE!" / "EPIC DROP!" / "LEGENDARY!" celebration copy on toasts, no foil burst, no shimmer, no holographic gradient, no rainbow chrome, no rainbow cycle, no animated rarity name flashing.
  - Do NOT add a "TAP TO DISMISS" overlay on toasts, no countdown timer, no "next toast in N" text. Toasts auto-dismiss at the §3 timing. The close-X is the only manual dismissal affordance.
  - Do NOT add corporate-saas chrome. No settings cog Material icons. No hamburger menu. No Bootstrap-feel rounded buttons (border-radius stays at 2px hard). No bright-blue links. No bright-cyan call-to-action. No saas-dashboard kpi tiles.
  - Do NOT add glassmorphism. The panel-frame backdrop is solid + inset shadow, NOT a backdrop-filter blur.
  - Do NOT redesign the rarity-frame chrome from the unified reveal/frame styleboard. The toasts here use rarity TINTS on the right-edge accent (mint/amber/composite), not the full rarity-frame chrome — that lives on the reveal cards INSIDE panels, not on toasts.
  - Do NOT add a "DUPLICATE" / "DISMISS ALL" / "MARK AS READ" badge to toasts. The toast is a one-shot moment; codex handles dismissal at the controller level.
  - Do NOT add particle systems, sparkles, lens flares, light shafts, god-rays, fireflies, or any "wow effect" decoration. The cozy-chrome discipline IS the wow.
  - Do NOT include any text in any language other than English on this page (UI surfaces are exempt from the squiggle-only rule per `reference_gemini_label_quirk.md` — info surfaces / panels / chrome can use real English).
  - Do NOT use any color outside the locked --palette tokens. Tone with opacity. No new hues invented for "chrome flavor."
  - Do NOT add SCREEN-glow effects beyond the explicit ambient amber lantern bloom on the live-HUD-band plate stand-in + the brass-cap amber pulse on active surfaces + amber pinpoint bloom on attention markers.
  - Do NOT add MORE than three motion systems on the styleboard backdrop (panel fade-in, brass pulse, lantern drift). Per-surface motion (toast entry/sit/dismiss, panel open/close, etc) is enumerated in §4 and is bounded.
  - Do NOT add "Welcome to Neon Village" header copy or any meta-content addressing the player. The styleboard's identifier label ("HUD & UI CHROME — STYLEBOARD V1") is for the dev's benefit at handoff time, not user-facing chrome.
  - Do NOT include music/audio elements — audio is a separate workstream. The toast types coordinate with the EXISTING audio cue map at src/audio/audioAssetManifest.ts; do NOT redefine sting events or invent new ones.
  - Do NOT use the --paper-* token family. This is dark-interior, not journal paper. The Atlas / Atlas Evidence Ledger surfaces own paper language.
  - Do NOT add per-toast-type background tints to the toast body. The toast body stays --ink-soft on every type. Only the right-edge accent + header text differ between types.
  - Do NOT add hover effects beyond the §3 chrome escalation rule. Custom mouse-follow effects, click-to-zoom, drag-to-rearrange — all CODEX's job, not the artifact's.
  - Do NOT use box-shadow stacks as a substitute for layered SVG composition. Brass corner-caps, amber pinpoints, the spinner arc, toast right-edge emanations, tooltip pointer arrows are genuinely composed of stacked SVG paths and CSS gradients, not faked depth via shadow tricks.
  - Do NOT add more than 2 fonts in active use across the artifact. Inter + Fraunces are the two; Caveat is allowed for diegetic margin labels in restrained use only.
  - Do NOT use drop-shadows over 4px anywhere. The shadow vocabulary is bounded at 1-2px ambient under panel edges, 0-3px amber pinpoint bloom, 0-4px focus ring, 0-2px under elevated buttons.

If you find yourself wanting to add chrome, decoration, "polish details," or saturated-color tints — STOP. The cozy-chrome discipline IS the brief.

==========================================
9. ADJACENCY CONTRACT — CHROME OVER PAINTED PLATES
==========================================

The chrome MUST read OVER the painted plates without competing for visual weight. The plates own one register; the chrome owns another. They must be perceptually distinct yet harmonious.

  PLATES (already shipped — Rainline Commons home plate, future Greenline plate, route-end vistas) own:
    Wet slate ink masses.
    Amber lantern blooms (saturated, atmospheric).
    Damp atmosphere (falling rain, wet asphalt mirror bands, mist).
    Painterly brushwork (NB2 Pro / GPT Image / Imagen-tier raster).
    Saturated --amber + --mint lantern points distributed across the painted scene.

  CHROME (this styleboard) owns:
    Felted-parchment-feel lifted surfaces (--ink-soft at 0.92 alpha, NOT translucent).
    Hand-drawn ink linework (1-2px --line / --line-strong hairlines).
    Brass corner-caps on major frames (small, restrained, --amber at 0.62 alpha).
    Mint hairlines for active state (--line-strong at 0.52 alpha — never higher).
    Amber pinpoints for attention (3px max — never larger).
    Soft watercolor wash for hover lifts (1-2px translateY only — no glow expansion).

  NON-COMPETITION RULES:
    1. Chrome elements never USE plate-saturation amber/mint. The plate's lantern blooms are 0.30-0.62 alpha; the chrome's amber pinpoints + brass corner-caps stay at 0.42-0.78 alpha and are SMALL. The plate's atmospheric mass; the chrome's small marks.
    2. Where chrome meets plate: chrome lifts via 1px --line-strong inset hairline + an --ink-soft ambient shadow at 1-2px under panel edges. NEVER via outer glow. NEVER via translucent blur. The lift is felt-feel, not chrome-feel.
    3. Toast right-edge accents are bounded — emanations ≤24px wide, alphas ≤0.62. They never compete with plate lantern blooms even when fired over the brightest part of the plate.
    4. Quickbar tile glyphs are LINE-ART silhouettes (--ink fill + 1px --line-strong stroke), NOT painterly. They sit on top of the plate as drawn marks, not painted objects.
    5. The panel-frame solid fill uses --panel (rgba(9,17,28,0.9)) — this DEEPENS the plate behind it rather than blurring it. The plate's atmosphere is briefly muted to admit the panel, then returns when the panel closes.
    6. The reference grid in the styleboard shows the chrome ON --ink (no plate underneath) AND the live HUD band shows the chrome OVER a low-fi plate stand-in. A reader comparing the two SHOULD see: same chrome reads the same in both contexts — the chrome's identity is independent of the painted backdrop.

This is the structural rule the artifact must visibly satisfy. If a chrome surface in the live HUD band is hard to read against the plate stand-in, the chrome is wrong, not the plate. Push the chrome harder (deeper --ink-soft fill, stronger --line-strong inset) until it reads cleanly without going hot-neon.

==========================================
10. NOTIFICATION STING VISUAL CONTRACT (per event type, coordinated with audio)
==========================================

This section is partially covered in §3 / §4 but needs a consolidated reference table for codex extraction. DO NOT redefine event types — match the existing audio cue map at src/audio/audioAssetManifest.ts.

  | Event type             | Visual treatment                                     | Entry        | Sit    | Dismiss | Reduced-motion equivalent          | Audio coupling                                  |
  |------------------------|------------------------------------------------------|--------------|--------|---------|------------------------------------|-------------------------------------------------|
  | drop reveal            | rarity-tinted vertical accent (mint / amber / composite) flashes once, settles to 0.42 alpha | 240ms ease-out + translateX(+24→0) + opacity 0→1 + tint flash 320ms | 4.0s   | 200ms ease-in + translateX(0→+12) + opacity 1→0 | static composite at 0.42 alpha; opacity-only fade | sting fired at slice 0.16; reuses sfx_route_unlock pattern |
  | companion discovery    | soft warm spread (--amber radial gradient 0.42→0.18) | 240ms + spread expansion 320ms | 4.0s | 200ms | static spread at 0.18; opacity-only fade | new sting at slice 0.20 (per audio expansion plan) |
  | codex tier completion  | gold filigree (3 concentric --amber arcs at 0.62 / 0.42 / 0.22 alpha emanating from right edge) | 280ms + arc emanation 480ms | 5.0s | 220ms | arcs at static composite; opacity-only fade | reuses sfx_watershed_ceremony |
  | evidence stinger       | torn paper-tape strip in --line at 0.42 alpha (acknowledges the journal source) | 240ms + paper-tape slide 220ms | 4.0s | 200ms | static paper-tape at 0.42; opacity-only fade | new sting at slice 0.22 |
  | sister recognition     | quiet character-tinted halo (--violet at 0.18 alpha, NEVER higher) | 280ms + halo expansion 360ms | 5.0s | 240ms | static halo at 0.15; opacity-only fade | new sting at slice 0.23 (or slice 0.8b SFX expansion) |
  | connection lost (error)| coral right-edge accent (4px vertical bar in --coral at 0.62) — the rare exception | 240ms | 6.0s | 200ms | static coral bar at 0.62; opacity-only fade | reuses generic error sting (or silent in v1) |
  | generic error          | NO right-edge accent (the absence is the signal)     | 240ms | 5.0s | 200ms | opacity-only fade | reuses generic error sting (or silent in v1) |

The artifact must ship one example of each event-type toast in the §4 SIT state, demonstrating the right-edge treatment for codex extraction. Codex wires the entry/sit/dismiss timings via CSS classes; the visual contract above is the structural reference.

==========================================
11. SELF-EVALUATION RUBRIC (apply before returning)
==========================================

Score yourself out of 16 before returning the artifact. If under 14, redo before delivering.

Composition (4):
  [ ] Live HUD mockup band + reference grid + reduced-motion strip read at a glance — the eye scans top-down: top bar → quickbar → save-failed banner in the live band → reference grid surfaces (panel frame / toast / button / nav / tooltip / loading / errors) → reduced-motion strip at the bottom, all within 4 seconds
  [ ] All ten chrome surfaces ship as visible examples — no surface is deferred to codex; every interaction state and reduced-motion equivalent is present in the DOM
  [ ] Each reference card carries an Inter small-caps section title at the upper-left, a Caveat cursive extraction-note label at the lower-left, and a 1px --line outer stroke (the felted-edge reference-card discipline)
  [ ] Mobile breakpoint at <720px collapses the live HUD band gracefully + reference grid to 2-col + toast bottom-anchored per §5

Palette + adjacency (4):
  [ ] No color outside :root palette tokens appears in computed styles; no `--paper-*` tokens used anywhere; no pure white anywhere; no new interpolation hexes outside :root for gradient stops (intermediate stops use opacity overlays only)
  [ ] No glassmorphism: no `backdrop-filter: blur(...)` anywhere on the artifact; no drop-shadows over 4px; the panel-frame backdrop is solid --ink at 0.92 alpha + inset shadow, never a translucent blur
  [ ] Chrome reads OVER the live-HUD-band plate stand-in without competing — chrome elements lift via 1px --line-strong inset + 1-2px --ink-soft ambient shadow; the plate's atmospheric amber blooms remain perceptually distinct from the chrome's small amber pinpoints + brass corner-caps
  [ ] --amber appears ONLY on brass corner-caps + amber pinpoints + codex-tier filigree + time-of-day badge + lantern bloom corners + drop-reveal mid-rarity tints; --mint on hairlines + focus rings + active states + drop-reveal low-rarity tints; --violet ONLY on sister-recognition halo at ≤0.28 alpha; --coral ONLY on danger button + connection-lost accent + save-failed banner stroke; --sky NOWHERE on this surface

Identity (4):
  [ ] Cozy-chrome read: each surface reads as "small hand-drawn ink + felted parchment, never sci-fi HUD or saas dashboard" — Inter for UI body, Fraunces for titles, Caveat for diegetic flavor; brass corner-caps + mint hairlines + amber pinpoints are the entire ornamental vocabulary
  [ ] CHROME ESCALATION RULE visible: each interaction state inherits the prior + adds ONE mark per §3 (rest → hover [+strong stroke] → focus [+ring] → active [+amber pinpoint] → pressed [+settle]); a viewer can name each state's added mark in one sentence
  [ ] Notification toast EVENT-TYPE VISUAL CONTRACT visible across all 5 event types per §10: drop (rarity-tinted accent), companion (warm spread), codex (gold filigree arcs), evidence (paper-tape strip), sister (violet halo at ≤0.28 alpha) — a viewer can identify each toast type from its right-edge alone without reading the header
  [ ] Diegetic English readability passes at 1280×720 minimum: all interactive labels (button text, tooltip body, panel title, toast header, resource readouts) clearly legible; no two states share affordance ambiguity (rest vs disabled vs active are visibly distinct)

Technical (4):
  [ ] File is fully self-contained except for Google Fonts (Caveat / Fraunces / Inter) — devtools network panel shows only the Google Fonts requests, no other external requests; no <img>, no base64 images, no JavaScript
  [ ] All regions tagged with `data-region` attributes per §5; all interaction-state elements have data-state; all type-discriminated elements have data-button-variant / data-toast-type / data-tooltip-size / data-error-type / data-zone-id / data-resource-id / data-element / data-animation-id / data-surface as appropriate
  [ ] Reduced-motion variant for every animated state: §8 strip ships all 8 animated→static rows; `prefers-reduced-motion: reduce` correctly disables all animations and applies explicit static fallbacks per surface; HTML validates with no console errors
  [ ] HTML-comment markup contracts above first instances of TopBar / Quickbar / NotificationToast / Button vocabulary / ReducedMotion strip — naming the codex wire-up state contract verbatim per §4

==========================================
12. WHAT NOT TO DO
==========================================

  - Do not produce alternate variants or options. Land the single perfection version.
  - Do not default to Tailwind or shadcn even if asked elsewhere — inline CSS only, hand-written, no utility classes.
  - Do not invent additional event types beyond the five enumerated in §10. The audio cue map is the source of truth.
  - Do not add a top-of-file "Here's a stunning take on..." preamble or any commentary in the artifact response. Ship the artifact, nothing else.
  - Do not use emoji or icon fonts. Every glyph is hand-built inline SVG.
  - Do not use box-shadow stacks as a substitute for layered SVG composition. Brass corner-caps, amber pinpoints, spinner arcs, toast right-edge emanations, tooltip pointer arrows are composed of stacked SVG paths and CSS gradients, not shadow tricks.
  - Do not add a "view source," "here's how it works," or in-artifact comment block describing the design. Code comments are fine; visible meta-content is not.
  - Do not include music, audio, <video>, <audio>, <iframe>, or any embedded media element.
  - Do not add a "loading…" overlay, splash, or pre-render state on the styleboard itself (the LoadingTransition surface is a reference card, not the styleboard's load state).
  - Do not add click handlers, drag-drop handlers, or any JavaScript interactivity. Codex will wire React handlers via the data-region attributes after handoff.
  - Do not add backdrop-filter, glassmorphism, or any translucent-blur effect. The panel-frame backdrop is solid + inset shadow.
  - Do not add per-toast-type background tints to the toast body. Only the right-edge accent + header text differ between types.
  - Do not redesign the existing Dispatch Locker, Companion Habitat, Atlas, Atlas Evidence Ledger, Reveal/Frame Styleboard, or Sister-Chain Anchor scenelet artifacts. The chrome here ships standalone; codex composites pieces at component-level.
  - Do not use paper-* tokens, deckle edges, fold creases, water stains, or paper-grain textures. This is dark-interior, not journal paper.
  - Do not add more than 2 fonts in active use; Caveat is allowed for diegetic margin labels in restrained use only.
  - Do not use drop-shadows over 4px anywhere.
  - Do not introduce new hex codes outside :root. For multi-stop gradients between palette tokens, use opacity overlays — NOT new interpolation hex values.

Now produce the artifact.
```

---

## Asset path notes (for codex follow-up after Claude.ai delivers)

- **Save the raw HTML output** to `visuals/generated/claude-ai/hud_ui_chrome_styleboard_v1_raw.html`. Run the 16-point rubric pass before promoting.
- **Wire-in target**: codex extracts TEN downstream consumers from this single artifact at the appropriate slices:
  1. `<TopBar />` — `src/ui/TopBar.tsx` — persistent header consuming `state.resources` + `getMiriPanelLines(state)` + zone label from current zone state.
  2. `<Quickbar />` — `src/ui/Quickbar.tsx` — 7 tiles consuming `getQuickbarBuildingIds(state)` + auto-open trigger; tile state computed from current zone.
  3. `<PanelFrame>{children}</PanelFrame>` — `src/ui/components/PanelFrame.tsx` — wraps Locker / Habitat / Atlas / Codex / Archive / Conditions / Project Board / Memory Primer / Watershed Seal modal panels. Eyebrow + title from `PANEL_LABELS` in `src/App.tsx`.
  4. `<NotificationToast type="..." />` — `src/ui/NotificationToast.tsx` — fires on sting events; per-event-type visual treatment per §10. Wires to `playSting(...)` calls in `src/audio/AudioEngine.ts` + new sting events at slices 0.20 / 0.22 / 0.23.
  5. `<Button variant="..." />` — `src/ui/components/Button.tsx` — five variants × five states via CSS pseudo-classes. Coral reserved for irreversible-action confirms only.
  6. `<PanelCloseChrome />` + `<BackChrome />` + `<BreadcrumbChrome />` + esc-hint — `src/ui/components/PanelNavChrome.tsx` — applied to PanelFrame header. Esc keybinding wires to game controller close-panel handler.
  7. `<Tooltip />` — `src/ui/components/Tooltip.tsx` — three sizes (tiny / standard / rich); 240ms show delay, 160ms dismiss, instant on reduced-motion.
  8. Reduced-motion stylesheet — `src/index.css` extension — applies via `body.reduced-motion *` class swap; system also respects `@media (prefers-reduced-motion: reduce)`.
  9. `<LoadingTransition />` — `src/ui/components/LoadingTransition.tsx` — full-viewport during zone lazy-load gaps; cycles a small library of cozy diegetic loading lines.
  10. `<ErrorToast />` + `<SaveFailedBanner />` — `src/ui/components/ErrorToast.tsx` — coral is the rare exception; tone reassuring + past-tense, never alarming.
- **State binding contracts** at codex slices:
  - TopBar / Quickbar wire at slice 0.10 (earned automation UI scope, per `docs/PHASE_1_PLAN.md`).
  - PanelFrame wire at slice 0.10 (wraps existing AtlasPanel / DispatchLockerPanel / CompanionHabitatPanel; refactor pass).
  - NotificationToast wires per event type at slices 0.16 (drop) / 0.20 (companion) / 0.22 (evidence) / 0.23 (sister) / pre-existing (codex tier reuses sfx_watershed_ceremony).
  - Button + Tooltip + LoadingTransition + ErrorToast / SaveFailedBanner wire at slice 0.10 alongside the chrome refactor pass.
- **Reduced-motion**: scene-level user setting from `loadUserSettings` mirrors by toggling a class on the styleboard root.
- **Anchor verification**: codex programmatically reads each `<section data-region="…">` bbox during slice 0.10/0.16/0.20/0.22/0.23 implementation and confirms structural integrity before promotion.
- **Mobile breakpoint**: artifact handles 720px collapse internally — no additional codex work.

## Why this prompt is shaped the way it is

- **Sections 2–3 (palette + tone)** lock the dark-interior palette and explicitly REJECT `--paper-*` tokens, glassmorphism, drop-shadows over 4px, and chrome-metal sheen. The chrome must read as the title screen's tonal sibling and adjacent to the prior dark-interior flagships (Locker / Habitat / Reveal Styleboard / Sister Anchor scenelet) — not as journal paper or as cyberpunk neon.
- **Section 3's CHROME ESCALATION RULE** mirrors the rarity styleboard's 5-tier cumulative rule, applied to interaction states (rest → hover → focus → active → pressed). Claude.ai recognizes the structural pattern and applies it consistently across button / quickbar tile / panel-frame / nav-chrome interaction states.
- **Section 4 (composition)** is granular at material-vocabulary level per `feedback_prompt_precision.md` — every numeric amplitude is a HARD bound, not a soft hint, mirroring the lesson from `feedback_claude_ai_atmospheric_amplitude.md` (which lifted the Sister-Chain Anchor scenelet from ~14 to 15). The amplitude bounds are sparser here than on atmospheric surfaces (chrome doesn't need terracing or mirror-band amplitude) but applied to motion timing, sizes, and alpha caps.
- **Section 5 (layout)** is precise so Claude.ai doesn't compose its own grid. Anchor-zone discipline (introspectable `data-region` rectangles + concrete %-coords) lifted directly from prior shots. The 3-band structure (live HUD mockup + reference grid + reduced-motion strip) is structurally enforced.
- **Section 6 (motion)** caps at three backdrop motion systems with explicit reduced-motion fallbacks. Per-surface motion is enumerated in §4 and is bounded.
- **Section 8 (anti-scope)** is repeated 3× for the fiction-protective rules (no casino chrome, no glassmorphism, no saas-dashboard register, no drop-shadows over 4px) per the lesson from prior shots. Claude.ai will be tempted to default to Material/Bootstrap/saas conventions when it recognizes "HUD UI" — the cozy-chrome discipline must be enforced at the prompt level.
- **Section 9 (adjacency contract)** is unique to this surface — chrome MUST read OVER painted plates without competing. The live HUD band's plate stand-in is the visible proof of non-competition. This is the most surface-specific section of the prompt and addresses the dev's original concern that persistent chrome must coexist with the painted village without overpowering it.
- **Section 10 (sting visual contract)** is a consolidated reference table tying each event-type toast to its visual treatment + audio coupling. Coordinates with the EXISTING audio cue map at `src/audio/audioAssetManifest.ts`; do NOT redefine event types.
- **Section 11 (rubric)** asks Claude.ai to self-score against the 16-point evaluation framework. The technical-pass criterion #3 explicitly checks for reduced-motion variant for every animated state — the lesson-applied pattern that delivered 16/16 on Companion Habitat / Atlas Evidence Ledger / Reveal Styleboard. The identity criterion #2 explicitly checks for the chrome escalation rule visibility; criterion #3 checks for the event-type visual contract.
- **Multi-asset extraction**: this prompt ships ONE artifact for TEN downstream component consumers — the largest extraction ratio in the flagship queue. The §5 layout + §7 technical contract both name the extraction targets explicitly so Claude.ai understands the artifact is a reference sheet covering the full persistent overlay layer, not a single panel surface.
- **Diegetic English required** per `reference_gemini_label_quirk.md`. All chrome surfaces are info chrome — UI labels, button text, panel headers, tooltips, notifications can all use real English. Hand-drawn ink quality enforced via Inter / Fraunces / Caveat font choices; no Helvetica-feel.
- **Reduced-motion variant for every animated state is a mandatory ship contract**, not a nice-to-have. The §8 strip surfaces all 8 animated→static equivalences as visible examples. Codex inherits both the animated and static stylesheets wholesale.

**Return: one HTML file. Single attempt. Land it.**
```

---

## Self-evaluation

- **Read all memory files listed?** Yes — all 14 memory files in the order specified.
- **Read at least 1 prior flagship HTML artifact + at least 1 src/ui Panel?** Yes — read `title_screen_v1_patched.html` and `unified_reveal_frame_styleboard_v1_CLAUDE_DESIGN_PROMPT.md` as the structural template; read `src/ui/DispatchLockerPanel.css` + `src/ui/AtlasPanel.css` for chrome conventions; read `src/App.tsx` (200 lines) for `PANEL_LABELS` + audio sting wiring + resource icons.
- **Confirmed palette hex codes from `src/index.css`?** Yes — read directly. Confirmed `--panel: rgba(9, 17, 28, 0.9)` + `--panel-soft: rgba(19, 32, 45, 0.82)` + `--ink: #10131f` (note: src/index.css has `--ink: #10131f`, while reference_style_lock has `--ink: #080a12` and `--ink-soft: #10131f`; the prompt uses the reference_style_lock canonical mapping which matches every prior shipped artifact). Pasted full set verbatim into prompt §2 + §7.
- **Line count of prompt:** ~660 lines including the wrapper (close to but exceeds the 250–500 line target band; the breadth of 10 surfaces forced this — most analogous prior flagships shipped 1–3 surfaces in 400–540 lines, so 10 surfaces in 660 is proportionally restrained).
- **Predicted rubric score if Claude.ai executes cleanly:** 15/16. The cumulative-escalation rule + alternate-state contract pattern + numeric amplitude bounds + adjacency contract section all push toward 16/16, but the breadth of 10 surfaces in one styleboard creates layout-density risk — Claude.ai may compress one surface (likely the reduced-motion strip or the tooltip card) to fit the 16:10 frame, costing one composition criterion point. Atmospheric-amplitude axis is largely N/A on chrome so the Sister-Chain palette gap does NOT recur.
- **Decisions forced where memory wasn't explicit:**
  1. Coral usage scope. Memory had `--coral` reserved for "warning/expedition active/danger trim" but no flagship had defined exact UI chrome usage. Forced to: danger button only (rare), error toast accent only (rare), connection-lost stripe, save-failed banner stroke at 0.42 alpha. Mint stays the dominant chrome accent.
  2. Sister recognition halo amplitude. Memory had no chrome-toast precedent for sister recognition (only the full-viewport scenelet). Forced to: --violet at 0.18 alpha (matching Sister Anchor scenelet's distant-pylon amplitude), never higher.
  3. Codex tier completion visual. Memory referenced sfx_watershed_ceremony reuse but no chrome precedent. Forced to: gold filigree (3 concentric --amber arcs at 0.62/0.42/0.22 alpha) — 5.0s sit (longer than other toasts for ceremonial weight).
  4. Auto-open quickbar tile. Memory referenced earned automation UI at slice 0.10 but no specific quickbar tile spec. Forced to: 7th tile offset 16px from the 6 zone tiles + 1px --line vertical hairline divider + ear-of-wheat / harvest-mark glyph.
  5. Time-of-day badge. Memory referenced `--time-of-day` variable extensively but no chrome surface had defined it. Forced to: 28×28px hand-built SVG quarter-arc with amber pinpoint at current time position, color shifts amber→line→violet across day cycle.
  6. Panel frame open animation amplitude. No prior precedent existed. Forced to: 220-280ms ease-out with 1.5% scale lift (0.985 → 1.0) + opacity 0 → 1; matches the felted-feel discipline.
  7. Drop-shadow cap at 4px. No memory precedent existed but `feedback_evaluation_framework.md` + adjacency-to-plate logic made this a forcing decision; reads as a hard ceiling.