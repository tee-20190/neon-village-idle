> **ARCHIVED 2026-05-17.** Superseded planning spec retained for reference. Actual 0.14 shipped as `docs/slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md`; Claude.ai title, Atlas, and plate wire-up work shipped through V3/V4/V5, so this file is not a live `/goal` target.

# Slice 0.14 — Claude.ai Flagship Wire-Up

**Status:** /goal-ready master spec. Created 2026-05-07.
**Replaces in critical path:** none. Lands the three Claude.ai flagship surfaces shipped 2026-05-06 / 2026-05-07.
**Reference docs:** `docs/archive/prompts/artifacts/title_screen_v1_patched.html`, `docs/archive/prompts/artifacts/atlas_map_v1_raw.html`, `visuals/generated/claude-ai/rainline_plate_v1_raw.html`. Memory anchors: `project_title_screen_v1`, `project_atlas_map_v1`, `project_rainline_plate_v1`, `project_backdrop_pivot`.
**Execution model:** Codex `/goal` bundled run. Three independent integrations (title, atlas, plate) under one floor — failure on one must not block the other two.

---

## Slice context

Three Claude.ai flagship design artifacts shipped between 2026-05-06 and 2026-05-07: the title screen v1 (patched), the atlas world map v1 (raw 16/16), and the Rainline Commons plate v1 (raw ~14/16). All three currently sit as static HTML files awaiting integration. This slice lands all three in one ship pass so the visible chrome of the game upgrades together: title screen as the first surface the player sees, atlas panel as the diegetic world map, and the painted plate as the home-screen backdrop. The plate **supersedes** the planned NB2 Pro raster regen captured in `project_backdrop_pivot.md` (Architecture A — sprite-on-top — is still locked; only the plate source-tool changed from painterly raster to vector-systemic SVG/CSS). No sim, economy, expedition, audio, or content work belongs to this slice.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.14 (Claude.ai Flagship Wire-Up) per docs/archive/shipped-slices/SLICE_0_14_CLAUDE_AI_WIREUP.md. The spec defines three independent integrations (Section A title screen, Section B atlas panel, Section C Rainline Commons plate) plus cross-cutting acceptance criteria. Each integration must land OR be hidden behind a per-section feature flag if it cannot land cleanly — the slice ships as long as every integration is either green or feature-flagged off with the prior surface untouched. At each iteration: produce a ranked candidate list of remaining work with justification for the chosen target over alternatives. Distinct leverage areas across iterations (do not extend prior work — pick the next failing acceptance criterion in a different section). After each iteration: targeted test (red→green if new) + full suite + build + boot check. Stop only when every acceptance criterion in Sections A, B, C, and Cross-cutting is either green or formally feature-flagged per Section 8. Do not stop on "asset missing" — every integration has a fallback rendering. Do not stop on "existing tests have unrelated failures" — fix them or document why they were already broken on main. Do not stop on "the plate is large" — Section C documents both integration approaches and the recommended one. Do not stop on "title screen needs a designer pass" — the artifact is locked, ship it as-specified.
```

---

## Iteration floor (set deliberately at desired depth, not minimum acceptable)

The floor is the **complete acceptance criteria set across Sections A, B, C, and Cross-cutting**. /goal must continue iterating until every checkbox below either passes or is formally feature-flagged per Section 8. Do not stop short. Do not extend beyond the out-of-scope list.

---

## In-scope leverage areas (enumerated; pick one per iteration)

1. Section A — Title screen translation, mounting, and gating
2. Section B — Atlas panel DOM rewrite, hot-spot wiring, postcard manifest swap
3. Section C — Plate compositing, anchor verification, `--time-of-day` hook
4. Cross-cutting tests, bundle-size sanity, smoke walk
5. Per-section feature-flag plumbing if a partial ship is needed (Section 8)
6. Bug fixes surfaced by new tests in pre-existing code (only if they block the criteria above)

---

## Out-of-scope (forbidden work targets)

- The sprite library (`BUILDING_SPRITES`) — twelve PNGs across four buildings, untouched.
- All building rendering and the building tier-swap mechanic.
- `PAINTED_HIT_ZONES` mouse-hit testing — sprites continue to composite over interactive zones unchanged.
- All reactivity controllers in `src/phaser/village/VillageVisualReactionController` and adjacent modules.
- All simulation, economy, expedition, prestige, watershed, condition, archive, primer, project logic.
- Audio workstream (Slice 0.8 territory).
- Atlas Tier 2 / Tier 3 reveal copy — forward-compat already in place; T2 hot-spot ships with a no-op handler.
- The NB2 Pro raster regen plan — `docs/archive/prompts/BACKDROP_REGEN_PROMPT_NB2_PRO.md` and `village_hero_v2.jpg` are now historical reference, not the integration target.
- `--time-of-day` runtime driver from Watershed clock (post-ship slice; v1 leaves the variable static at 0.85).
- Plate v1 soft items: hillside terrace amplitude and foreground reflection idiom (optional Claude.ai re-roll, not codex's problem).
- Title screen tagline iterations — locked at "Beyond the rainline, the world keeps going." / "An Expedition Idle". Do not re-litigate.
- Save schema, `SAVE_VERSION`, migrations — none required by this slice.
- Steam packaging, capsule updates, marketing assets.
- BigNumber, mobile (Capacitor).
- Refactors of pre-existing systems except where required to mount the title screen above the existing `<App />` shell cleanly.

Repeat the anti-scope: **do not modify `BUILDING_SPRITES`, `PAINTED_HIT_ZONES`, `VillageVisualReactionController`, simulation files, save schema, or audio.** Repeat: **the NB2 Pro raster regen is superseded; do not regenerate `village_hero_v2.jpg`.** Repeat: **`--time-of-day` stays static at 0.85 — wire the runtime hook but do not drive it.**

---

## Asset-path contract

**Title screen plate**
- Existing path: `visuals/generated/capsule/cap_landscape_master_v1.png` (verified present).
- Wire via `new URL("../../visuals/generated/capsule/cap_landscape_master_v1.png", import.meta.url).href` import pattern (matches existing `BRAND_ART_URLS` convention in `src/App.tsx`).
- Fallback: the artifact's CSS `.painted-fallback` + `.silhouette` divs already render a ship-grade approximation; if the PNG fails to load, the fallback stays visible (set `display:none` on `<img>` only after `onload`, mirror artifact comment line 530).

**Title screen logo**
- Existing path: `visuals/generated/capsule/cap_logo.png` (verified present).
- Wire via the same Vite URL import pattern.
- Fallback: the artifact's `.logo-fallback` div renders an in-CSS approximation; same `onload`/`onerror` discipline as the plate.

**Atlas Greenline postcard**
- Existing path: `visuals/generated/atlas/tier_1_greenline_postcard.jpg` (verified present).
- Wire via the existing `getAtlasVisualAssetUrl(ATLAS_VISUAL_ASSET_MANIFEST.greenlinePostcard)` resolver in `src/village/visualAssetManifest.ts` (returns `/${entry.path}` root-relative URL).
- Fallback: the existing `setGreenlinePostcardFailed` React state + `atlas-postcard-fallback` div in `src/ui/AtlasPanel.tsx` is the production-grade fallback. The new DOM must mirror that pattern.
- **Strip the `?v=2` cache-buster** when rewriting the artifact's `<img src=...>` — the manifest does not encode it, and the `onerror` boundary handles missing-file cases.

**Plate anchor verification**
- Anchor div positions confirmed identical to `PAINTED_HIT_ZONES` in `src/village/VillageScene.ts:59`:
  - `solder-nook` left:3.0% top:33.0% width:32.0% height:36.0% — matches `workshop`.
  - `lantern-gate` left:43.0% top:28.0% width:16.0% height:25.0% — matches `expedition_gate`.
  - `project-board` left:69.2% top:34.0% width:13.0% height:26.0% — matches `project_board`.
  - `glowhouse` left:81.5% top:32.0% width:18.0% height:39.0% — matches `greenhouse`.
- Codex must add a runtime sanity-check or build-time assertion that re-derives anchor rects from `PAINTED_HIT_ZONES` and confirms ±1% tolerance against the plate's `data-anchor` div bounding rects.

**No new generated assets are required for this slice.** All three integrations resolve against existing files on disk.

---

## Section A — Title screen wire-up

### Source
- Source artifact: `docs/archive/prompts/artifacts/title_screen_v1_patched.html` (use the **patched** file, not raw — patches captured in `project_title_screen_v1` are already applied).
- Patches **already applied** to the artifact (do not re-apply):
  - Menu `top: 48% → 58%` (desktop) for two-line tagline clearance.
  - Mobile breakpoint: logo top `14% → 11%`, menu top `54% → 60%`.
  - Short-viewport breakpoint (`min-width:769px and max-height:820px`) at logo:14% / menu:62% for 1366×768 / 1440×900 laptops.
  - `.tagline-text` switched from `white-space:nowrap` to wrap-friendly with `max-width:560px`.

### Target
- Create new component `src/ui/TitleScreen.tsx`. There is currently **no title screen** — the app boots straight into the game shell from `src/App.tsx`. This is a new mounting layer, not a refactor of existing chrome.
- Mount `<TitleScreen />` above the `<main className="shell">` block in `src/App.tsx` when title-screen state is active. New top-level state: `titleScreenVisible: boolean`, default `true`.
- Title screen is dismissed by:
  - Clicking `New Village` (calls `controller.newGame()` then sets `titleScreenVisible=false`).
  - Clicking `Continue` (only enabled when a save is detected; calls `controller.load()` then sets `titleScreenVisible=false`).
  - Clicking `Settings` → opens the existing settings popover from `src/App.tsx` while keeping the title screen mounted.
  - Clicking `Credits` → opens a new minimal `<CreditsModal />` placed in `src/ui/CreditsModal.tsx`; modal closes back to the title screen. Credits content: `"© 2026 [studio name placeholder]"` placeholder line plus a one-line acknowledgment of the locked palette + the three Claude.ai artifact origin dates. Keep it under 8 lines of body copy.
  - Clicking `Quit` (Electron-only — see desktop-bridge gating below).
  - Pressing any key or pointer-down on the `press-any-key` hint dismisses the hint visually only (per artifact line 853-866); does NOT dismiss the title screen.

### Translation pattern
- Translate `<section data-region="...">` blocks to React JSX in `src/ui/TitleScreen.tsx`.
- Move the inline `<style>` block into a co-located `src/ui/TitleScreen.css` file imported at the top of the component. Preserve every selector, every `@keyframes`, every `@media` block, every `prefers-reduced-motion` clause verbatim.
- Translate the inline `<script>` rain-build IIFE (artifact lines 826-850) to a `useEffect` that runs once on mount, populates the `<svg id="rain-svg" />` element, and tears down on unmount.
- Translate the `press-any-key` IIFE (artifact lines 853-866) to a `useEffect` that wires `keydown` + `pointerdown` listeners scoped to `window` with `{ once: true, passive: true }`, fading the hint via inline style assignment as in the artifact.
- Replace the artifact's hidden `<img data-src="...">` placeholder pattern with real React `<img>` elements wired to the Vite URL imports (see Asset-path contract).
- Preserve the `.logo-fallback` / `.painted-fallback` / `.silhouette` divs as JSX so the CSS-rendered fallback stays visible until `<img onLoad>` flips a `loaded` state and hides them.

### Action wiring
- Translate `data-action="new-village" | "continue" | "settings" | "credits" | "quit"` to `onClick` props per the dismissal rules above.
- `Continue` `data-state="disabled"` → on mount, check `localStorage` for the save key. Import `STORAGE_KEY` from `src/ui/localStorageSave.ts` (constant value `"neon-village-idle-save"`). Do not duplicate the literal. When `window.localStorage.getItem(STORAGE_KEY)` is null, render the button with `aria-disabled="true"` and the existing disabled CSS class; clicks are no-ops.
- `Quit` `data-platform="electron-only"` → render the button only when `window.electronAPI` (or the existing desktop-bridge accessor used by `src/village/VillageScene.ts` and `src/desktop/`) is detected. Hide on web/mobile builds via conditional render — do not ship a hidden DOM node. If the desktop-bridge accessor name is ambiguous, search for `electron` in `src/` and use the existing pattern; if no accessor exists, gate on `typeof process !== "undefined" && process.versions?.electron` as a fallback.

### Tagline lock (do not modify)
- Main: `Beyond the rainline, the world keeps going.` (Fraunces italic, 1.04rem, 82% text opacity).
- Genre micro: `An Expedition Idle` (Inter, 0.66rem, all-caps, 0.42em tracking, 62% mint).
- Banned: the word "cyberpunk" anywhere on the title screen, in copy, alt text, or comments. Locked per `feedback_public_copy_no_cyberpunk` memory.

### Reduced-motion
- The artifact's `@media (prefers-reduced-motion: reduce)` block (lines 487-515) handles all animation suppression. Ensure the React translation does not break it. Mirror at the React layer by setting `data-reduced-motion="true"` on the title-screen root when `userSettings.reducedMotion` is on (read from `loadUserSettings()` already imported by `src/App.tsx`); add a CSS rule that re-applies the same suppression block when that attribute is present, so the user toggle propagates without waiting on the OS-level `prefers-reduced-motion` media query.

### Acceptance criteria
- [ ] `src/ui/TitleScreen.tsx` exists and exports a default component matching the patched artifact's DOM.
- [ ] App boots showing the title screen first; the village/game shell does not mount until dismissal.
- [ ] `New Village` triggers `controller.newGame()` and dismisses the title screen.
- [ ] `Continue` is disabled when no save is present in `localStorage`; enabled and triggers `controller.load()` then dismisses when a save exists.
- [ ] `Settings` opens the existing settings popover without dismissing the title screen.
- [ ] `Credits` opens `<CreditsModal />`; closing returns to the title screen.
- [ ] `Quit` button is rendered only in Electron / desktop-bridge contexts; absent from web builds.
- [ ] The plate `<img>` and logo `<img>` load from Vite URL imports of the existing capsule assets; fallback divs hide on successful load and remain visible on `onerror`.
- [ ] Tagline copy is identical to the locked strings — character-perfect, no smart-quote drift.
- [ ] `prefers-reduced-motion` (OS) AND `userSettings.reducedMotion` (in-app toggle) both suppress rain, lanterns, drone, puddle shimmer, logo fade-in, menu cascade, tagline fade-in.
- [ ] Rain SVG is populated by the mount-time IIFE and torn down on unmount (no orphaned `<line>` nodes after navigation back to title screen).
- [ ] No console errors on title-screen mount, dismiss, or remount.
- [ ] The string "cyberpunk" does not appear anywhere in `src/ui/TitleScreen.tsx`, `src/ui/TitleScreen.css`, or `src/ui/CreditsModal.tsx`.

### Tests
- [ ] New `src/ui/TitleScreen.test.tsx`: renders, plate `<img>` has correct `src`, logo `<img>` has correct `src`, tagline strings are character-perfect, `Continue` disabled state matches localStorage presence, `Quit` absent without desktop bridge.
- [ ] Extend `src/App.test.tsx` (or create one if absent — search first): app boot mounts `<TitleScreen />` first; clicking `New Village` mounts the village shell.
- [ ] Snapshot test that renders the component with `reducedMotion=true` and asserts the `data-reduced-motion="true"` attribute is present.

---

## Section B — Atlas world map wire-up

### Source
- Source artifact: `docs/archive/prompts/artifacts/atlas_map_v1_raw.html` (raw, no patches needed — 16/16 rubric).

### Target
- Replace the boxed layout in `src/ui/AtlasPanel.tsx` with the artifact's hand-drawn diegetic map. **Preserve** the existing component signature `AtlasPanel({ game, onPickFirstRoute, resolveAssetUrl = getAtlasVisualAssetUrl })`. **Preserve** the `MIRI_ATLAS_GREENLINE_TEASER` export and the `ATLAS_VISUAL_ASSET_MANIFEST` re-export.
- Move the inline `<style>` block into a co-located `src/ui/AtlasPanel.css` (or extend the existing app CSS — match prevailing convention in `src/App.css`).

### Translation pattern
- Translate every `<section data-region="..."`> block (paper-backing, rainline-boundary, tier-0 through tier-3, map-furniture, hotspots, tooltip) to JSX inside the existing `AtlasPanel` component body.
- Existing AtlasPanel state, props, and game-controller wiring stay; only the rendered DOM changes.
- The cartographic SVG base (artifact lines 594-729) renders as inline JSX SVG. Preserve every `class="draw"` / `class="draw-2"` / `class="draw-3"` to keep the stroke-dash draw-in animation intact.
- Preserve all `data-tier`, `data-status`, `data-action`, `data-title`, `data-status-label`, `data-flavor`, `aria-label` attributes on `.hotspot` buttons — codex must NOT rewrite these as React props that drop the dataset bindings; the `atlas:hotspot` CustomEvent dispatcher reads them off `dataset`.

### Postcard wiring
- Rewrite `<img src="visuals/generated/atlas/tier_1_greenline_postcard.jpg?v=2">` (artifact line 871) to use `resolveAssetUrl(ATLAS_VISUAL_ASSET_MANIFEST.greenlinePostcard)` exactly as the current AtlasPanel does. **Strip the `?v=2`** cache-buster — the manifest does not include it.
- Mirror the existing `setGreenlinePostcardFailed` React state pattern: replace the artifact's `onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"` inline handler with React `onError={() => setGreenlinePostcardFailed(true)}`. Render `.postcard-fallback` div only when `greenlinePostcardFailed === true`. Drop the artifact's inline `style="display:none;"` attribute and the imperative DOM swap entirely.

### First-route glyph slot
- Artifact lines 850-862 render a placeholder paper-map SVG inside `.first-route-slot` div. Wire to `game.world.firstRouteId` lookup against `ROUTES[id].glyph` from `src/content/expeditionRoutes.ts` (canonical export — `ROUTES: Record<RouteId, RouteDefinition>` where each `RouteDefinition.glyph` is a string like `"R01"`). Note `src/sim/balance.ts` re-exports `ROUTES` for legacy callers; new wire-up should import from `src/content/expeditionRoutes.ts` directly.
- When `game.world.firstRouteId !== null`: render the glyph as `<span className="atlas-route-glyph">{firstRoute.glyph}</span>` (matches existing AtlasPanel glyph rendering at line 40 of `src/ui/AtlasPanel.tsx`) inside the `.first-route-slot` container, plus the route name + a "First route" label below.
- When `game.world.firstRouteId === null`: render the existing placeholder paper-map SVG from artifact lines 852-861 PLUS a "Pick your first route" `<button>` that calls `onPickFirstRoute()`. Position the button below the `.first-route-slot` using the existing `.first-route-hint` slot class for the inline copy "pick a first route at next Watershed".
- Both branches must respect the deckle-edge clip-path on the paper backing — buttons that overflow the paper boundary look broken; constrain the affordance inside the cream paper region.

### Hot-spot CustomEvent wiring
- Translate the artifact's IIFE (lines 1019-1078) to a React `useEffect` that:
  - Attaches `mouseenter`, `mousemove`, `mouseleave`, `focus`, `blur`, `click` listeners to every `.hotspot` button at mount.
  - Toggles a tooltip via React state (preferred over imperative `tooltip.dataset.visible`) — translate the IIFE into idiomatic React: `const [tooltip, setTooltip] = useState<{ visible: boolean; title: string; status: string; flavor: string; x: number; y: number } | null>(null)`. The `.tooltip` div renders conditionally with computed `style.left` / `style.top`.
  - Clamps tooltip position inside the panel root within 12px margins, matching artifact lines 1051-1054.
  - On `click`: dispatches a React event handler tied per `data-action` value rather than a CustomEvent. Map:
    - `open-tier-0` → no-op (Tier 0 IS the current commons; future could open a "current location" sheet).
    - `open-tier-1` → no-op in EA. Forward-compat for post-EA reveal.
    - `open-tier-2` → no-op in EA. Forward-compat for post-EA reveal.
  - Keyboard a11y MUST survive: focus shows tooltip, blur hides; Tab/Shift-Tab walks through all three hot-spots.

### Two minor flags (per `project_atlas_map_v1`)
- Rainline boundary at ~42% from top (artifact deviation from prompt's 58%). **Accept** the deviation — better composition.
- `?v=2` cache-buster on postcard src. **Strip** when rewriting (already covered above).

### Acceptance criteria
- [ ] `src/ui/AtlasPanel.tsx` renders the artifact's hand-drawn diegetic map (cream paper, deckle edge, fold creases, water stains, paper tape repair).
- [ ] All four `<section data-region="...">` blocks render: paper-backing, rainline-boundary, tier-0 vignette, tier-1 postcard inset, tier-2 fog-shrouded silhouette, tier-3 spire silhouette, map-furniture, hotspots, tooltip.
- [ ] Postcard `<img>` uses `resolveAssetUrl(ATLAS_VISUAL_ASSET_MANIFEST.greenlinePostcard)`; the `?v=2` cache-buster is absent.
- [ ] Postcard fallback `.postcard-fallback` div renders only when `greenlinePostcardFailed === true`; pre-failure DOM does not contain the fallback markup.
- [ ] First-route slot shows `ROUTES[firstRouteId].glyph` when set; shows the placeholder paper-map SVG + "Pick your first route" button when unset.
- [ ] Tooltip appears on hover and focus, hides on mouseleave and blur; position clamps inside the panel.
- [ ] Tier 1 / Tier 2 hot-spot click handlers are wired but no-op in EA; no console error on click.
- [ ] Tier 3 silhouette renders at top-of-frame, non-interactive (no hot-spot button).
- [ ] `MIRI_ATLAS_GREENLINE_TEASER` export and `ATLAS_VISUAL_ASSET_MANIFEST` re-export are unchanged.
- [ ] `prefers-reduced-motion` (OS) suppresses paper fade-in, tier vignette fade, draw-in stroke-dash animation, fog drift, pin pulse, window glow, spire light pulse — per the artifact's reduced-motion block (lines 575-584).
- [ ] No new public CSS class names collide with existing app CSS — prefix with `.atlas-` or scope under `.atlas-map`.
- [ ] No console errors on panel open, hot-spot interaction, or panel close.

### Tests
- [ ] Extend the existing AtlasPanel test (search `src/ui/AtlasPanel.test*` — create if absent): renders without crashing; asserts postcard `<img src>` does NOT contain `?v=2`; asserts first-route slot shows glyph when `game.world.firstRouteId` is set; asserts "Pick your first route" button when null.
- [ ] New test: hot-spot keyboard a11y — focus on `.hotspot-tier-0` button shows tooltip; blur hides; Tab moves to `.hotspot-tier-1`.
- [ ] New test: postcard `onError` flips `greenlinePostcardFailed` and renders `.postcard-fallback` div.
- [ ] New test: clicking `.hotspot-tier-1` and `.hotspot-tier-2` does not throw and does not change panel state.

---

## Section C — Rainline Commons plate wire-up

### Source
- Source artifact: `visuals/generated/claude-ai/rainline_plate_v1_raw.html` (190 KB, single self-contained HTML, inline CSS + inline SVG, zero external requests).

### Target
- Composite the SVG/CSS plate as the home-screen backdrop at depth `-10` in `src/village/VillageScene.ts`, **below** the building sprite layer (sprites are not depth-pinned but render via `setDepth` on individual elements; ensure the plate's container sits beneath the rainline-atlas object at depth 9, the reactive visuals at depth 6, and every BUILDING_SPRITES instance).
- The plate **replaces** the existing `HUB_BACKDROP_TEXTURE_KEY` (`hub_backdrop_v2_2048.jpg`) raster. **Recommend remove the raster entirely** (single source-of-truth) — the plate's own painted-fallback CSS handles the case where the plate fails to mount (e.g., DOM injection error). If codex elects to keep the raster as a defense-in-depth fallback at depth `-100`, that is acceptable; document the choice in the commit message either way.

### Integration approach (codex picks)
- **Option α (recommended):** Inline the artifact's `<body>` content into a React component `src/village/RainlinePlate.tsx`. Parse the artifact's HTML → JSX (the SVG and CSS are static; this is mechanical translation). Move the inline `<style>` into a co-located `src/village/RainlinePlate.css`. Mount the plate as a DOM overlay positioned absolutely behind the Phaser canvas using a `position:absolute; inset:0; z-index:0; pointer-events:none;` wrapper — Phaser canvas sits at `z-index:1` above. Cleaner for repaints, easier to introspect, supports the `--time-of-day` runtime override pattern naturally.
- **Option β (not recommended):** Render the artifact in an `<iframe srcdoc={...}>` sized to viewport. Safer (CSS isolation) but heavier, breaks the `--time-of-day` runtime override pattern, complicates anchor-rect verification.

Pick Option α unless a blocking incompatibility surfaces. If Option β is used, document the reason in the commit message and ensure the iframe's `srcdoc` is bundled at build-time (read once via `?raw` Vite import), not fetched at runtime.

### Plate dimensions and scaling
- Plate fills viewport at 16:9 internally. Codex scales the wrapper container to `VILLAGE_SCENE_WIDTH × VILLAGE_SCENE_HEIGHT` (960 × 540, per `src/village/sceneDimensions.ts`) display dimensions. The plate's CSS uses `%`-based positioning so anchor rectangles scale identically.
- The wrapper sits inside the existing `.village-canvas` parent in `src/village/PhaserVillage.tsx`. Match the Phaser canvas container's dimensions exactly so the painted anchors align with `PAINTED_HIT_ZONES` rectangles in scene-space.

### Anchor verification (load-bearing)
- All 4 `<div data-anchor>` zones programmatically verifiable. Codex must add a runtime sanity-check that:
  1. Reads each `data-anchor` div's bounding rect at first paint.
  2. Re-derives the corresponding `PAINTED_HIT_ZONES` rect from `xPct`, `yPct`, `wPct`, `hPct` against the plate container's bounding rect.
  3. Confirms each anchor overlaps the corresponding hit-zone rect within ±1% tolerance on all four sides.
  4. If any anchor misaligns: `console.warn("[RainlinePlate] anchor misalignment detected: ...")` AND set a `plateMisaligned` flag that triggers the existing `HUB_BACKDROP_TEXTURE_KEY` raster fallback.
- Add a build-time test (preferred): a Vitest case that parses the plate's HTML for `data-anchor` div inline-style attributes, extracts the percentage values, and asserts they equal `PAINTED_HIT_ZONES` percentages within ±0.5%. Run on every CI build so anchor drift is caught at the artifact level, not only at runtime.

### `--time-of-day` runtime hook
- Expose a setter `setTimeOfDay(value: number)` on the `RainlinePlate` component (or scene method on `VillageScene` that proxies to the plate's root element). Implementation: `plateRoot.style.setProperty('--time-of-day', String(value))`.
- v1 keeps `--time-of-day` static at 0.85 (deep evening, the artifact's default). Wire the setter but do NOT call it from anywhere yet. Future Watershed-clock integration is post-EA.

### `prefers-reduced-motion`
- The artifact's CSS already self-handles `@media (prefers-reduced-motion: reduce)` (lines 158-166). No additional work for the OS-level toggle.
- Scene-level user toggle (`userSettings.reducedMotion`) mirrors by setting `data-reduced-motion="true"` on the plate root when active. Add a CSS rule that re-applies the same suppression block (rain streaks frozen, garland sway off, window flicker off) when `[data-reduced-motion="true"]` is present.

### Sprite compositing preservation
- Existing `PAINTED_HIT_ZONES` mouse-hit testing in `VillageScene.ts:267-281` (`createBuildings`) continues to work unchanged — sprites composite over the anchor rectangles which remain interactive zones.
- Building sprite rendering remains a Phaser concern; the plate is purely a DOM-overlay backdrop. Phaser sprites render on the canvas above the plate via the wrapper z-stack.
- The reactive overlays (`reactiveVisuals`, route markers, drone, steam grate, NPC bubble) all continue to render via Phaser at depths 4-12 on the canvas above the plate.

### Anti-scope for Section C
- Do not modify the `BUILDING_SPRITES` map.
- Do not modify `PAINTED_HIT_ZONES`.
- Do not modify `VillageVisualReactionController`.
- Do not modify `RAINLINE_ATLAS_OBJECT` placement.
- Do not modify the rain `Phaser.GameObjects.Group` — it composites over the plate, redundancy is acceptable in v1.
- Do not regenerate `village_hero_v2.jpg` — the plate replaces it. The file may stay on disk as historical reference but `HUB_BACKDROP_URL` is no longer load-bearing.

### Acceptance criteria
- [ ] `src/village/RainlinePlate.tsx` (Option α) or equivalent integration mounts the plate beneath the Phaser canvas.
- [ ] Plate visible on village scene boot at 960 × 540 display dimensions, scales correctly with parent container.
- [ ] All four `data-anchor` divs overlap corresponding `PAINTED_HIT_ZONES` rects within ±1% tolerance — verified by runtime sanity-check at first paint.
- [ ] Build-time test asserts `data-anchor` percentages equal `PAINTED_HIT_ZONES` percentages within ±0.5%.
- [ ] If anchor verification fails: warning logged AND fallback raster path remains usable (or, if raster removed, the plate still renders since the failure is positional not catastrophic — acceptance: anchors must align in the verified ship build).
- [ ] Building sprites still hit-testable: clicking each painted hit-zone opens the corresponding panel (smoke walk: click each of the four building zones via Phaser pointer-input, verify `onVisitBuilding(buildingId)` fires).
- [ ] Building tier-swap still works: setting `visualState` with different `BUILDING_SPRITES` tier renders the new tier on top of the plate.
- [ ] Reactivity controllers still operate: route markers, project board indicator, lantern gate activity, first prestige marker, route memory detail all render above the plate.
- [ ] Drone, steam grate, NPC, NPC bubble, rain, atlas object all render above the plate at correct depths.
- [ ] `prefers-reduced-motion` (OS) suppresses rain streaks, garland sway, window flicker — verified by toggling the media query in DevTools.
- [ ] `userSettings.reducedMotion` (in-app toggle) propagates to `data-reduced-motion="true"` on plate root and triggers the same suppression.
- [ ] `setTimeOfDay(value)` setter exists, mutates `--time-of-day` CSS custom property, and is currently called nowhere in production code.
- [ ] No console errors on village scene mount or unmount.
- [ ] No regression in Phaser canvas event handling (pointerdown still reaches building hit-zones, NPC zone, atlas zone).

### Tests
- [ ] New `src/village/RainlinePlate.test.tsx`: renders plate, asserts `--time-of-day` defaults to `0.85`, asserts `setTimeOfDay(0.4)` updates the CSS variable, asserts `data-reduced-motion` attribute toggles based on prop.
- [ ] New build-time anchor-parity test (preferred path: extend `src/village/VillageScene.test.ts` or create `src/village/rainlinePlateAnchors.test.ts`): parses the artifact HTML, extracts `data-anchor` percentages, asserts equality with `PAINTED_HIT_ZONES` within ±0.5%.
- [ ] Extend `src/village/VillageScene.test.ts`: scene mount with plate present does not throw; `BUILDING_RENDER_DEFS` derived rects still match the original `PAINTED_HIT_ZONES` (regression guard).
- [ ] Smoke test (manual or automated): click each of the four painted hit-zones, verify `onVisitBuilding` fires with the correct `BuildingId`.

---

## Cross-cutting acceptance criteria

After all three integrations land:

- [ ] All existing tests pass: `npm test` (runs `vitest run` per `package.json:scripts.test`) reports zero failures, zero new skips.
- [ ] TypeScript build passes: zero new errors, zero new `@ts-ignore` directives, zero `any` leaks.
- [ ] No regression in: building tier-swap mechanic, reactivity controllers (route markers, project board indicator, lantern gate activity, first prestige marker, route memory detail, drone, steam grate, NPC, atlas object visibility gating), expedition mechanics, save/load, prestige flow, watershed flow, conditions, archive, primers, projects.
- [ ] Smoke walk: app boots → title screen renders → click `New Village` → village scene mounts → plate visible behind sprites → click `Lantern Gate` → expedition panel opens → close panel → click rainline-atlas-object (when visible) → atlas panel opens → tooltips appear on hover → close panel. Zero console errors across the walk.
- [ ] `prefers-reduced-motion` honored across all three surfaces simultaneously.
- [ ] Bundle-size delta acceptable: codex reports compressed (gzip) delta to the dev in the self-evaluation report. Hard ceiling: total compressed delta ≤ 90 KB across all three integrations (the plate's 190 KB raw HTML compresses to ~25-35 KB; title screen + atlas should add ~10-30 KB compressed). If the compressed delta exceeds 90 KB, codex documents the offender and the dev decides whether to ship.
- [ ] Memory updates: codex does NOT modify `project_title_screen_v1.md`, `project_atlas_map_v1.md`, or `project_rainline_plate_v1.md`. Codex DOES reference all three memory anchors in the commit message body.
- [ ] Commit message format matches `docs/archive/shipped-slices/` register: short imperative subject, body explaining the three integrations, references to the three artifact paths.

---

## Section 8 — Failure modes + recovery (per-section feature flags)

Each integration must be independently shippable. If one fails, the slice still lands the other two with the failed surface flagged off and the prior surface unchanged.

### Title screen failure
- **Recovery:** keep the current direct-to-game boot. Do not mount `<TitleScreen />`. Wrap the mounting decision in a feature flag `enableTitleScreen` defaulting to `true`; flip to `false` if integration fails.
- **What ships:** atlas + plate, no title screen.
- **Acceptance for partial ship:** `enableTitleScreen=false` boots straight to game shell with no title-screen artifact in DOM and no console errors.

### Atlas failure
- **Recovery:** keep the current boxed `AtlasPanel` layout. Wrap the new DOM under a feature flag `enableAtlasMapV1` defaulting to `true`; flip to `false` to render the legacy two-tier card layout.
- **What ships:** title + plate, legacy atlas.
- **Acceptance for partial ship:** `enableAtlasMapV1=false` renders the pre-slice `AtlasPanel` JSX unchanged with no console errors.

### Plate failure
- **Recovery:** keep the existing `HUB_BACKDROP_TEXTURE_KEY` raster as the home backdrop. Wrap the plate mount under a feature flag `enableRainlinePlateV1` defaulting to `true`; flip to `false` to skip plate mount and let the raster render as before.
- **What ships:** title + atlas, raster backdrop.
- **Acceptance for partial ship:** `enableRainlinePlateV1=false` renders the original `village_hero_v2_runtime.jpg` raster with no console errors and no plate DOM in the document.

Feature flags live in a single `src/config/featureFlags.ts` module (create if absent). Default all three to `true`. Document which flag the dev should flip if a partial ship is needed. Do NOT ship with any flag set to `false` unless the integration genuinely failed — the slice's success criterion is all three green.

---

## Section 9 — Out-of-scope-but-flagged-for-followup

Codex will notice these but must NOT touch them:

- `--time-of-day` runtime driver (Watershed clock integration). Wired but not called. Post-ship slice.
- Plate v1 soft items: hillside terrace amplitude (Layer 2 silhouettes feel uniform-rectangular vs. inspo cluster's strong vertical amplitude) and foreground reflection idiom (puddle bloom vs. systemic mirror band). Optional Claude.ai re-roll, not codex's problem. Captured in `feedback_claude_ai_atmospheric_amplitude.md`.
- Atlas Tier 2 / Tier 3 reveal copy. Forward-compat hot-spot pattern in place; no-op handlers ship in EA. Post-EA work.
- Title screen tagline iterations. Locked. Not re-litigated.
- Title screen logo lockup variants (per-platform sizing, dark-mode capsule, animated reveal). Out of slice.
- NB2 Pro raster regen of `village_hero_v2.jpg`. Superseded by plate v1. Historical reference only.
- Steam capsule v2. Out of slice.

---

## Verification rigor (every iteration)

After every iteration:
1. **Targeted test:** the test corresponding to whichever acceptance criterion you just made green. If the criterion required a new test, write it red, then make it green.
2. **Full test suite:** `npm test` passes with zero failures, zero new skips.
3. **Build:** project's actual build command succeeds with zero new TypeScript errors, zero new lint errors.
4. **Boot check:** dev server starts, app renders, title screen displays, dismiss to village shell, plate visible, atlas opens, no console errors on any of these transitions.

---

## Forbidden stop conditions

These will be tempting but are NOT acceptable reasons to stop:

- "The plate is 190 KB; we should ship something smaller." **NO.** Compressed delta is the metric; raw HTML compresses well.
- "Title screen needs design polish." **NO.** Artifact is locked. Ship it.
- "Atlas hot-spot Tier 2 / Tier 3 needs reveal copy." **NO.** EA ships with no-op handlers and forward-compat structure. That is the spec.
- "Anchor verification needs design tolerance." **NO.** ±1% tolerance is the contract. Anchors match `PAINTED_HIT_ZONES` exactly per the verified prompt; if they drift, that is a bug, not a tolerance issue.
- "The HUB_BACKDROP raster is still loaded; might as well keep it." **NO.** Decide explicitly: remove (recommended) or keep at depth -100 (acceptable). Document the choice. Do not leave it ambiguous.
- "Existing tests have unrelated failures." **NO.** Fix the failures or document why they were already broken on `main` before this slice started.
- "I should regenerate `village_hero_v2.jpg` for the fallback." **NO.** Plate is the new backdrop. Raster is historical.
- "I should ship Section A only because Section C is hard." **NO.** /goal must attempt all three. Partial ship via feature flag is the documented escape hatch in Section 8 — only use it if the integration genuinely failed after a serious attempt.
- "The user's `cyberpunk` ban is just internal." **NO.** Locked per memory. Do not let the word into any file shipped by this slice.

---

## Self-evaluation report (produced at completion)

Before declaring done, produce a markdown self-evaluation block in your final message answering:

1. **Iterations used.** How many distinct iterations did /goal run.
2. **Distinct leverage areas covered per iteration.** List which Section (A / B / C / Cross-cutting) each iteration targeted.
3. **Forks encountered.** Decision points where multiple paths were viable. State which you picked and why over alternatives. Required reporting: Option α vs. β for the plate, raster keep-or-remove, whether Continue's save-key constant existed in `gameController` or was introduced.
4. **Honesty check on pattern-matching.** Did you copy patterns from existing slices that turned out to fit poorly? Did you find cases where the spec's ideal did not match the existing codebase's reality and you had to deviate? List them.
5. **Was bundling the right call?** Defensible answer. The three integrations are independent; if you hit cases where you wished you had split A / B / C into separate slices, name them. If bundling worked cleanly, say why.
6. **Pre-existing breakage encountered.** Any tests already broken on `main` before this slice. Document with the failing test name and a one-line cause.
7. **Bundle-size delta report.** Compressed (gzip) delta in KB across all three integrations, with per-integration breakdown.
8. **Final acceptance criteria checkbox count.** Of the criteria listed in Sections A, B, C, and Cross-cutting, how many are green vs. amber vs. red. State which feature flags (if any) were flipped to `false` and why.

---

## Notes for /goal operator (the dev)

- This spec assumes /goal will run autonomously for several hours. Do not intervene unless /goal hits a forbidden stop condition or genuinely cannot proceed.
- If /goal stops early citing one of the forbidden stop conditions, dismiss that stop and re-issue: "Forbidden stop. Continue per spec."
- The three artifact files exist on disk and are ready to translate; no parallel asset deliverable is gating this slice.
- The plate's anchor verification is the highest-stakes test — if it fails, the plate looks correct visually but sprites composite at the wrong locations. Run the build-time test FIRST in any iteration that touches Section C.
- Memory anchors `project_title_screen_v1`, `project_atlas_map_v1`, `project_rainline_plate_v1` are the source-of-truth for the wire-up contracts. If this spec contradicts a memory anchor, the memory anchor wins.
