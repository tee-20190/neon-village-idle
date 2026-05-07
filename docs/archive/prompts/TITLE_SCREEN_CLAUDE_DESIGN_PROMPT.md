# Title / Main-Menu Screen — Claude.ai Artifact Brief

**Target:** Claude.ai web (artifacts panel). Single shot, tight rate limit. Must land first attempt.
**Output:** one self-contained HTML file with inline CSS and inline SVG. No external dependencies. Lives previewable in the artifact pane.
**Drop-in target:** codex translates regions wrapped in `<section data-region="...">` to `src/ui/TitleScreen.tsx` mechanically. Author for visual + structural fidelity, not framework purity.

---

## Paste this into Claude.ai (verbatim, top to bottom)

```
You are designing the title / main-menu screen for NEON VILLAGE, a cozy cyberpunk expedition-idle game shipping to Steam Early Access in mid-2027. This is a one-shot brief: produce one self-contained HTML artifact with inline CSS and inline SVG. The result must be Steam-screenshot-grade — every YouTuber's thumbnail opens here.

==========================================
1. WHAT THIS GAME IS (one paragraph context)
==========================================

Neon Village is a cozy cyberpunk expedition-idle. The player rebuilds rain-soaked villages by sending crews beyond the rainline, turning strange discoveries into visible civic upgrades, and accumulating permanent route memory across resets. Reference adjacencies: Stardew Valley × Citizen Sleeper × Disco Elysium painterly damp × Hyper Light Drifter silhouette readability × Norco machinery-still-working-but-probably-shouldn't-be. NOT Cyberpunk 2077 (too red-magenta, too clean), NOT Stray (too saturated), NOT pixel-art idle games (wrong rendering scale). The mood is cozy, weird, mildly suspicious; lived-in, never clinical; raining, never sunny.

==========================================
2. LOCKED PALETTE (do not introduce new hues)
==========================================

These hex codes are committed in src/index.css and every shipped asset. Use these only. Tone with opacity, never with new hues.

  Ink            #080a12   deepest background, sky away from light
  Ink Soft       #10131f   mid-shadow, building interiors
  Panel          #091118   UI panel base (use at 90% opacity)
  Panel Soft     #13202d   UI panel hover/secondary (82% opacity)
  Mint           #84f7d5   primary accent — lantern light, plant glow, project-ready, eyebrow
  Sky            #79d9ff   cool neon, water reflections, beacon trim
  Coral          #ff8c8c   warning, expedition active, danger trim
  Amber          #ffca7a   warm windows, lanterns, attention badges, locked state
  Violet         #9aa2ff   distant signal pylons, archive UI, cool secondary
  Text           #ecfff8   body copy, primary readout
  Text Mute      rgba(236,255,248,0.68)  body copy secondary

LIGHT RECIPE (apply consistently throughout the composition):
  Key:    warm amber from windows + mint from lantern lines
  Fill:   cool sky-blue from rain-wet surfaces
  Rim:    violet from distant relay pylons
  Bounce: coral ONLY on active states — do not use coral on idle UI

NEGATIVE LIST (hard rejects):
  No pure white surfaces anywhere.
  No chrome, no mirror polish, no clinical white LEDs.
  No saturated red, no hot pink, no gold.
  No anime faces, no people in the composition.
  No real-language text on background signage (alley posters, distant billboards, atmospheric signs stay squiggle-only).
  No corporate/clean sans on diegetic art (UI text uses Inter — that's fine; in-art lettering must read hand-painted, slab-serif, slightly smudged).

==========================================
3. TONE ANCHORS
==========================================

Yes:    patched glass, sealed seams, tape and zip-tie repairs, blue-tarp, steam from grates, drips, pooling water, vines climbing repurposed signage, glowing moss in cracks, lanterns strung on cable, improvised antennas, drones with personality, soft amber windows.
No:     chrome, mirror polish, holograms with thick beams, clean corporate tech, weapons, blood, body horror, crowds, clinical white-LED light, anime faces.

The world: corporations failed. Their infrastructure got repurposed. The villagers patched it together. It's raining. It's almost always raining. The mood is COZY, not grim.

==========================================
4. COMPOSITION BRIEF (the painterly description)
==========================================

The screen is a cinematic 16:9 plate of Rainline Commons — the first village — seen at dusk through gentle rain. The viewer stands at the lantern-strung edge of a wet cobblestone plaza, looking three-quarters down and across toward the distant rainline. The composition reads in three depth layers:

FOREGROUND (closest 20% of frame, lower edge):
  Out-of-focus dark silhouettes only. A lantern-string sags across the upper foreground, three or four glowing amber bulbs in soft bloom. The lower edge is a slice of wet cobblestone catching mint and amber lantern reflection in oil-slick puddles. A wooden crate corner intrudes from lower-left, painted matte with sealed seams. No buildings in foreground — keep it open for the menu UI.

MIDGROUND (middle 50% of frame):
  The painted Rainline Commons plate. A 3/4-isometric village plaza: warm amber-windowed houses on the left, a corner Lantern Gate dispatch arch with strung lanterns center-right, painted billboard mid-right with squiggle signage (no legible text). Distant village rooftops recede into rain-fog at the horizon. Twin signal pylons on the far horizon, violet rim-lit at their tops. A single drone speck visible at mid-altitude over the rooftops — small, with personality (asymmetric, taped antenna).

BACKGROUND (top 30% of frame):
  Painted dusk sky. Deep ink (#080a12) at the top edge, transitioning down through ink-soft (#10131f) to faint amber bloom near the horizon line. Two or three luminous cloud breaks revealing violet beyond. Painterly rain at angle (upper-left to lower-right), gentle, never aggressive. Soft mint-tinged cloud edges where the lantern bloom catches the underside.

OVER THIS PLATE, layer in HAND-BUILT SVG (this is your contribution — not the painted plate, which we treat as the base):

  - Rain animation: 60–80 SVG strokes, mint #84f7d5 at 25% opacity, 8–12px long, animated translateY + slight skew (one full screen-fall every 1.6–2.4 seconds, randomized phase). Respect prefers-reduced-motion (freeze rain, do not remove it).
  - Lantern-string SVG draped across the top: dashed cable line, 4–6 amber bulbs (#ffca7a) with mint-tinged outer glow, gently swaying. Two strings, one closer (sharper), one further back (softer, blurred).
  - Subtle vignette via SVG radial gradient: ink #080a12 at 88% opacity in the four corners, transparent at center.
  - Faint water-puddle reflection patches near the lower edge: tiny mint and amber blurred ellipses with low opacity, animated by a 6-second sin-wave shimmer.
  - Distant drone speck: 4×4px SVG dot with mint glow, drifts horizontally across the upper-mid third over a 30-second loop. Pure ambience.

==========================================
5. LAYOUT (precise zones)
==========================================

The composition is anchored on a 1920×1080 design canvas. Use percentages so it scales.

  TOP (0–18% vertical):       empty sky except for SVG rain + closer lantern string. Game build version "v0.13" hand-lettered into upper-right corner at 12% opacity, mint-tinged ink.

  CENTER LOGO (18–48% vertical, centered horizontally):
    Render <img src="visuals/generated/capsule/cap_logo.png" alt="Neon Village" /> at width 38% of viewport, max-width 720px. The logo is a 1280×720 transparent PNG: hand-painted slab-serif amber wordmark "NEON VILLAGE" stacked across two lines with a small mint lantern sub-mark below. Document in HTML comment that codex will swap the src for an asset URL import. Below the logo, render the tagline as a single hand-lettered line: "A cozy cyberpunk expedition-idle." Use serif italic, text color rgba(236,255,248,0.78), letter-spacing 0.04em, 0.92rem, top margin 14px.

  MENU (48–78% vertical, centered horizontally, max-width 320px):
    A vertical stack of menu items rendered as a hand-painted ticket panel:
      - "New Village"           (primary — slightly larger, mint-accented underline)
      - "Continue"              (data-state="enabled" / "disabled" — disabled state shown muted)
      - "Settings"
      - "Credits"
      - "Quit"                  (data-platform="electron-only" — comment notes codex shows only on desktop)

    Each item is a <button> with:
      - 48px min-height, 14px horizontal padding
      - Inter font, weight 500, 1.05rem
      - Default state: text Text (#ecfff8), no background
      - Hover state: mint underline animates in left-to-right (200ms ease), background fades to rgba(132,247,213,0.06)
      - Focus state (keyboard): 2px mint outline offset 4px, plus mint underline as in hover
      - Active/pressed: text shifts to mint #84f7d5 for 80ms

    Items are separated by a hand-drawn horizontal SVG hairline (mint #84f7d5 at 22% opacity, dashed, 240px wide, 8px above/below the row). Between New Village and Continue the divider is replaced by a tiny mint icon: a 16×16 SVG of a folded paper map with a single pin — pure decoration, hand-built.

  FOOTER (78–100% vertical):
    Bottom-left: tiny "© 2026 [studio name placeholder]" hand-lettered at 10% opacity. Bottom-right: a "press any key to continue" hint (Inter italic, 0.78rem, text-mute color, 38% opacity), animated with a 3-second slow pulse opacity 30%→55%. Above the footer: a thin horizontal mint hairline at 12% opacity that fades from center outward.

==========================================
6. AMBIENT MOTION (the cinematic layer)
==========================================

All motion is gentle, looped, and mood-setting — never attention-grabbing. Respect prefers-reduced-motion: when set, freeze rain to a still pattern, freeze lantern sway to mid-position, freeze drone to a fixed position, freeze puddle shimmer.

  - Rain: 60–80 strokes, randomized phase, 1.6–2.4s per fall. CSS keyframes preferred.
  - Lantern bulbs: subtle amber flicker, 4-second loop, opacity 92%↔100%, gently asynchronous between bulbs (each bulb has its own random phase offset).
  - Lantern string: 6-second sway, 4px max horizontal translate, ease-in-out.
  - Distant drone: 30-second horizontal drift across upper third, then off-screen, then re-enters from opposite side.
  - Logo: a very slow subtle mint glow pulse on the lantern sub-mark, 6-second loop, 0%↔35% opacity boost on a CSS filter.
  - Tagline: fade-in once on load (1.2s ease, 800ms delay after logo).
  - Menu items: fade-in stagger (each 100ms after the previous, starting 1.6s after load).
  - Press-any-key hint: opacity pulse 3s loop, 30%↔55%.

==========================================
7. TECHNICAL CONTRACT
==========================================

Output ONE self-contained HTML file. Structure:

  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Neon Village</title>
    <style>/* all CSS inline */</style>
  </head>
  <body>
    <main class="title-screen" data-region="root">
      <section data-region="background-plate">…</section>
      <section data-region="ambient-svg">…</section>
      <section data-region="logo">…</section>
      <section data-region="tagline">…</section>
      <nav data-region="menu" aria-label="Main menu">…</nav>
      <footer data-region="footer">…</footer>
    </main>
  </body>
  </html>

Rules:
  - Use CSS custom properties for every palette hex (--mint, --amber, --sky, --coral, --violet, --ink, --ink-soft, --text, --text-mute). Define them on :root.
  - Inter font: link Google Fonts (or fall back to system stack: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif).
  - Mobile breakpoint at 768px max-width: stack vertically, logo at 70% width, menu fills 84% width, ambient SVG simplified (rain to ~30 strokes, drop drone).
  - Ultrawide breakpoint at 2560px+ min-width: clamp logo max-width to 720px, increase plate horizontal padding.
  - Accessibility:
      * <main> with proper landmark
      * <nav aria-label="Main menu"> wrapping the buttons
      * Each button has an accessible name; disabled Continue uses aria-disabled="true" and is still focusable for screen readers
      * Visible focus rings (2px mint outline offset 4px) on all interactive elements
      * Color-contrast minimum 4.5:1 on all text against its actual rendered background (verify against the painted plate's likely brightness — assume a worst case of mid-tone amber and ensure body text passes)
      * @media (prefers-reduced-motion: reduce) freezes all animation as specified above
  - All SVG inline. No external SVG references. No libraries. No frameworks.
  - The painted background plate is referenced as <img src="visuals/generated/capsule/cap_landscape_master_v1.png" /> with a CSS object-fit: cover. Document in an HTML comment that codex will rewrite this src as a Vite import URL.
  - Do NOT inline base64 the image. Do NOT attempt to recreate the painted plate in SVG. The painted plate already exists; your job is the SVG layer ON TOP of it and the UI composition.
  - Buttons emit data-action attributes: data-action="new-village", data-action="continue", data-action="settings", data-action="credits", data-action="quit". Codex will wire React handlers via these.
  - No JavaScript except the bare minimum needed to (a) trigger any-key hint and (b) any animations that genuinely need JS (most should be CSS keyframes). Prefer CSS-only.

==========================================
8. EVALUATION RUBRIC (apply to your own output before returning)
==========================================

Score yourself out of 14 before returning the artifact. If under 13, redo before delivering.

Composition (3):
  [ ] Three-layer depth reads at a glance (foreground silhouette / midground village / background sky)
  [ ] Logo is the visual anchor — eye lands there first, menu second
  [ ] Menu reads as part of the world (hand-painted ticket feel), not a bolt-on UI panel

Palette (4):
  [ ] No pure white surfaces (the painted plate may have soft highlights — that's fine; YOUR added SVG must contain no #ffffff)
  [ ] All accents are mint/amber/sky/coral/violet only — no novel hues
  [ ] Shadows are ink-blue, never pure black
  [ ] Coral used only on active/warning trim, not on idle menu items

Identity (4):
  [ ] Lantern-string foreground silhouette present, casting amber warmth
  [ ] Rain visible and at consistent angle (upper-left to lower-right)
  [ ] Distant drone speck present (cozy-cyberpunk identity tell)
  [ ] Painted billboard / signage in midground stays squiggle-only (no real English in painted plate area)

Tone (3):
  [ ] No people, no faces, no anime
  [ ] In-UI lettering uses Inter; only the LOGO carries hand-painted slab-serif (correct text policy)
  [ ] Lived-in, not clinical; cozy, not anxious

==========================================
9. WHAT NOT TO DO
==========================================

  - Do not produce multiple alternates. One artifact, your best shot.
  - Do not recreate the painted background in SVG. Use the image element with the asset path provided.
  - Do not import any external library, font (other than Google Fonts Inter), or asset.
  - Do not use Tailwind, shadcn, or any CSS framework. Hand-write CSS.
  - Do not add a particle-fountain rain effect, fast lightning, or any aggressive motion.
  - Do not add real-language text to the painted-plate region's signage area (you're not painting it, but if you add SVG decals over it, they stay squiggles).
  - Do not include a "loading…" splash, login screen, age-gate, or any pre-title state.
  - Do not include music/audio elements — audio is a separate workstream.
  - Do not add the word "PLAY" anywhere — the primary action is "New Village".

Now produce the artifact.
```

---

## Asset path notes (for codex follow-up after Claude.ai delivers)

- **Background plate:** `visuals/generated/capsule/cap_landscape_master_v1.png` (3168×1344 16:5 painterly hero, already approved). Codex rewrites the artifact's `<img src>` as a Vite URL import: `new URL("../../visuals/generated/capsule/cap_landscape_master_v1.png", import.meta.url).href`.
- **Logo:** `visuals/generated/capsule/cap_logo.png` (1280×720 transparent PNG, "NEON VILLAGE" stacked wordmark). Same Vite import treatment.
- **Quit button:** wrap in `data-platform="electron-only"` so codex can hide on web build.
- **Continue disabled state:** wire to `localStorage.getItem("rainline-commons-save")` presence check or equivalent save-detection helper in `src/sim/save.ts`.

## Why this prompt is shaped the way it is

- **Section 2 (palette) and Section 3 (tone)** are pasted near-verbatim from `visuals/STYLE_GUIDE.md` and the locked memory `reference_style_lock.md`. This is the precision-prompt rule: paste the locked preamble, never paraphrase.
- **Section 4 (composition)** is granular at material-vocabulary level per `feedback_prompt_precision.md` — every visible feature is named with concrete material vocabulary, not summary mood.
- **Section 5 (layout)** is pixel-precise so Claude.ai doesn't compose its own layout. Vague layout briefs produce generic title screens.
- **Section 8 (rubric)** asks Claude.ai to self-score against the project's 14-point evaluation framework before returning, adapted for this asset class. Forces a self-review pass that catches obvious misses.
- **Section 9 (what not to do)** prevents the common Claude.ai artifact failure modes: alternate variants, library imports, Tailwind by default, particle effects, generic "PLAY" buttons.
- **Painted plate as base + SVG layer on top** is the correct division of labor: Claude.ai cannot paint, the plate already exists, the SVG ambient layer is exactly what Claude.ai is best at.
