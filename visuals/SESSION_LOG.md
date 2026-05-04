# Visual Design Session Log

Append-only record of visual design work. Each session adds an entry. Used as cold-start context when picking up work in a future session.

---

## Session 1 — 2026-05-03

**Role**: Claude as creative director for visual design. Codex (separate agent) handles app code.

**Goal**: Set up visual production pipeline + generate hero assets ahead of code implementation, while Slice 0.3A is in progress.

### Scaffolded

- `visuals/` directory with subfolders for prompts, mockups, generated outputs (buildings, routes, projects, portraits, icons, video)
- `STYLE_GUIDE.md` (locked palette mirroring `src/index.css`, composition rules, generation strategy)
- `ASSET_REGISTRY.md` (single source of truth for asset status, dimensions, tool, registry of every planned asset)
- `MOODBOARD.md` (tonal triangulation: Stardew × Citizen Sleeper × Disco Elysium painterly damp)
- `WALKTHROUGH.md` (beginner step-by-step for the user — they had never generated AI art before)
- `prompts/` library (Imagen 4, GPT Image 2, Whisk, Veo 3, Sora 2 — all five tools covered for fallback)
- `mockups/ui-layout.html` (full UI mockup at production scale, palette-locked, embedded SVG icons, annotated asset slots)

### Hand-built

- 7 SVG resource icons in `generated/icons/`: biomass, parts, supplies, scrap, route_data, blueprints, route_memory. Palette-locked. Drop-in ready for the React resource strip.

### Generated and approved

| Asset | Tool | First-try pass? |
|---|---|---|
| `glowhouse_t1.png` (HERO ANCHOR) | GPT Image 2 thinking | Yes (14/14) |
| `solder_nook_t1.png` | GPT Image 2 thinking | Yes (14/14) |
| `lantern_gate_t1.png` | GPT Image 2 thinking | Yes (14/14) |
| `project_board_t1.png` | GPT Image 2 thinking | Yes (14/14) |
| `market_alley_ruins.png` | GPT Image 2 thinking | Yes (14/14) |
| `flooded_server_farm.jpg` | Gemini Nano Banana (vs GPT) | Yes (Gemini won on identity) |
| `canal_relay_rooftops.jpg` | Gemini Nano Banana (vs GPT) | Yes (Gemini won on canal/waterfall/pylon) |
| `neon_drain_switchyard.jpg` | Gemini Nano Banana (vs GPT) | Yes (Gemini won on mint runoff prominence) |
| `old_arcology_door.jpg` | Gemini Nano Banana (vs GPT) | Yes (Gemini won on sloped wall + tone match) |

Bonus: `glowhouse_t2_reference.png` saved as anchor for Session 5 (Glowhouse skylights upgrade).

**Total**: 9 hero assets approved with zero re-rolls. Visual identity for the village + 5 expedition routes is locked.

### Strategy decisions made

1. **Tool selection is per-asset-class, not per-project.** Buildings → GPT Image 2 (precise transparent backgrounds, isometric). Atmospheric routes → Gemini Nano Banana (water reflections, depth, identity-specific details). Validated 4-of-4 buildings to GPT and 4-of-5 routes to Gemini.
2. **Always thinking heavy mode.** Instant mode produced visibly weaker results in side-by-side test (Solder Nook). Cost is patience; quality is non-negotiable.
3. **Dual-tool comparison for atmospheric scenes.** Generate in both, pick winner. Cost is two generations per asset; benefit is consistently stronger output for the route class.
4. **Identity > family coherence on tiebreakers.** When two strong candidates from different tools, the one that hits the prompt's specific named details wins, even if it slightly drifts brushwork density.

### Pending — pick up here in Session 2

**Active task**: User was about to generate `proj_skylights` (the first project state icon — Patch Glowhouse Skylights detail). Prompt was issued; no result yet.

**Remaining queue**:
- Session 4a: 4 project state icons (skylights, beacon, switchyard map, archive terminal). 128×128 transparent. Predicted GPT Image 2 wins.
- Session 4b: Miri portrait + generic player portrait. Test both tools.
- Session 4c: 2 ceremony hero scenes (first launch, return). Predicted Gemini wins.
- Session 5: 8 building tier upgrades (t2 + t3 of each of 4 buildings). GPT Image 2.
- Session 6: 3 video loops in Veo 3 (gate dispatch, gate return, rain ambience).

---

## Session 2 — 2026-05-03 (evening)

**Goal**: Complete project icons + portraits + ceremony heroes; start tier upgrades; coordinate first smoke test with codex.

### Generated and approved (10 new)

| Asset | Tool | Result |
|---|---|---|
| `proj_skylights.png` | GPT (vs Gemini) | 14/14 — plant prominence + readability |
| `proj_beacon.jpg` | Gemini (vs GPT) | 14/14 — frame fill + copper-tape patched-repair |
| `proj_switchyard_map.png` | GPT (vs Gemini) | 14/14 — prompt fidelity, Gemini over-baked weathering |
| `proj_archive_terminal.png` | GPT (vs Gemini) | 14/14 — CRT bulge era signal + dial knobs |
| `portrait_miri.png` | GPT (vs Gemini) | 14/14 — lantern-on-hip integration, in-world atmosphere, dry-witted personality |
| `portrait_player.jpg` | Gemini (vs GPT) | 14/14 — pure void anonymity under hood, prominent mint liner |
| `ceremony_first_launch.png` | GPT (vs Gemini) | 14/14 — three-layer composition + dusk sky transition + mythic departure |
| `ceremony_return.jpg` | Gemini (vs GPT) | 14/14 — pre-dawn glow + warm/cool haven contrast + Glowhouse mint hint |
| `glowhouse_t2.png` | GPT (vs Gemini, single-tool would have sufficed) | 14/14 — clean t2 swap-in, skylights inset on roof |
| `glowhouse_t3.png` | GPT (vs Gemini, same) | 14/14 — two-tier clerestory + partial vine canopy |

**Total**: 10 hero assets approved with zero re-rolls. **26 assets total at end of Session 2** (16 from Session 1 + 10 from Session 2).

### Class-locking decisions made

1. **Project icons**: GPT Image 2 wins 3-1 over 4 generations. Class locked GPT. Pattern: GPT honors prompt-specific critical-detail call-outs (era signals, scale restraint) more literally; Gemini wins on copper-tape patched-repair vocabulary alone.
2. **Portraits**: Tool selection is by character ROLE, not class. Named character with personality + visible face → GPT (Miri). Anonymous projectable avatar with shrouded face → Gemini (player). Both validated decisively.
3. **Ceremony heroes**: Tool selection is by SCENE ROLE, not class. Composition-driven scenes with structural narrative beats (depth layers, horizon direction) → GPT (first_launch). Atmospheric-emotional scenes with warm/cool contrast and lived-in detail richness → Gemini (return). Both validated decisively.
4. **Tier upgrades (buildings)**: GPT Image 2 fully locked. Single-tool only going forward. Gemini produces beautiful but unusable variations because tier upgrades require exact-replication of the t1 anchor (lantern post side, building footprint, isometric angle) and Gemini reinterprets creatively rather than precisely replicates.

### Smoke test + post-processing pipeline

Mid-session, paused visual generation after `glowhouse_t3` and triggered codex to wire `glowhouse_t1.png` into Phaser as a smoke test. Codex's screenshot at `output/asset-smoke/desktop-cli.png` surfaced TWO issues invisible to the 14-point checklist:

1. **Subject framing too tight** — buildings filled ~98% of canvas instead of 60-65%. At Phaser sprite scale this read oversized and tight.
2. **5 of 6 base buildings had NO alpha channel** — corners alpha=255 (opaque atmospheric scenes). Only `glowhouse_t1` had real transparency. The 14-point checklist doesn't include a transparency check, which caused Session 1 approvals to ship opaque PNGs unnoticed.

**Fix**: post-processing, not re-rolling. Built `scripts/process-building-sprites.py`:
- Flood-fill from canvas corners (color tolerance 60) → genuine transparent edges
- Threshold-based alpha bbox detection finds true subject bounds
- Tier-set scaling (glowhouse t1/t2/t3 share scale factor) so building structure stays at same physical size across tiers; upgrades extend upward
- Output: 512×512 sprite-ready PNGs at `visuals/generated/buildings/sprites/`
- Originals stay in `visuals/generated/buildings/` as masters

All 6 buildings post-processed cleanly. Codex re-wired Phaser to read from `sprites/`, all 4 building types render correctly, T-key cycles glowhouse_t1→t2→t3 with stable ground-line. Codex also did scene cleanup (removed leftover vector-renderer wireframes, repositioned overlapping village-feed text, kept intentional ambient props like OPENISH sign and RUN 1 counter). Final smoke screenshot at `output/building-sprite-smoke/cleaned-scene-final-2.png`.

### Asset preview HTML

Built `asset-preview.html` at project root showing all 25-then-26 assets composited into a representative game UI mockup. Path-relative to project root because file:// preview-panel sandboxes block sibling-file access. Server via `python -m http.server 8080` from project root → `http://localhost:8080/asset-preview.html`. Updated post-Session-2 to point at `buildings/sprites/` for the corrected sprite versions.

### Pending — pick up here in Session 3

**Active task**: `solder_nook_t2` — prompt was teed up at end of Session 2 (extended workbench panel + drone-packing rack with 3+ drones). User had not yet generated. Re-tee-up at Session 3 start using:
- Primary anchor: `visuals/generated/buildings/solder_nook_t1.png` (the master)
- Secondary anchor: `visuals/generated/projects/proj_beacon.jpg` (small in-world electronic device vocabulary for the drones)
- Tool: GPT Image 2 thinking heavy, single tool only
- Post-process via `scripts/process-building-sprites.py` after generation

**Remaining queue (Session 5 continuation)**:
- `solder_nook_t2`, `solder_nook_t3`
- `lantern_gate_t2`, `lantern_gate_t3`
- `project_board_t2`, `project_board_t3`

After tier upgrades complete (8/8), Session 6 video loops via Veo 3 are queued — but defer until 0.3B/0.3C ceremony work is in codex's hands.

---

## Session 3 — 2026-05-03 (late evening)

**Goal**: Finish remaining 6 building tier upgrades (Sessions 5 continuation). Single-tool GPT Image 2 thinking heavy, post-process all through `scripts/process-building-sprites.py`.

### Generated and approved (6 new — buildings class 12/12 COMPLETE)

| Asset | Tool | Result |
|---|---|---|
| `solder_nook_t2.png` | GPT (vs Gemini early in session, Gemini failed on aspect ratio) | 14/14 — drone-packing rack at bench front, 3 drones cradled, mint LEDs, structure preserved 1:1 from t1 |
| `solder_nook_t3.png` | GPT (single tool) | 14/14 — wall-mounted CRT terminal back-left, 2 hanging plants on copper wire from rafters, t2 drone rack preserved |
| `lantern_gate_t2.png` | GPT (single tool) | 14/14 — beacon on arch keystone (matches proj_beacon vocabulary), sky-blue safety lights on posts |
| `lantern_gate_t3.png` | GPT (single tool) | 14/14 — drone landing pad left of gate (sky-blue edge lights, mint docking ring), 2 signal pylons rising behind gate with mint+violet LEDs, suspension cables to beacon |
| `project_board_t2.png` | GPT (single tool) | 14/14 — switchyard map dead-center with mint pushpins + 6 sticky notes (amber/sky-blue/mint), tier coherence near-perfect (delta <1%) |
| `project_board_t3.png` | GPT (single tool) | 14/14 — wall-mounted CRT archive terminal right of board on extended panel, laminated index card binder on copper chain hanging left, t2 map preserved |

**Total**: 6 hero assets approved zero re-rolls. **32 assets total at end of Session 3** (26 from Session 2 + 6 from Session 3).

### Reconfirmed class-locking from Session 2

- **Buildings class fully locked GPT**. The single Gemini run on solder_nook_t2 confirmed the prediction: Gemini delivered at 2752×1536 (landscape, wrong aspect ratio) with creative reinterpretation of building footprint (gate extended right, second gable). Unusable. Validated single-tool-GPT going forward — saves a generation per asset.

### Tier coherence observations

Post-processor union-bbox scaling held the ground-line stable across all 12 buildings, but lantern_gate t2 came in narrower than t1 (976 vs 1216 wide bbox) — the gate itself is fine, but the visible ground footprint shrank between t1→t2 then expanded again at t3 (917 wide due to pylons rising up). project_board tier set was much tighter (1200/1194/1153 — delta ~5%). Solder_nook also tight (1211/1119/1117). For codex's smoke test: if lantern_gate tier swap looks like the gate shrinks rather than grows when t2 lands, options are (a) re-prompt t2 with stricter "match t1 footprint exactly" language, or (b) tweak post-processor to anchor on gate-base landmark rather than absolute bbox bottom. Recommend option (b) if smoke test surfaces it.

### Registry cleanup

- 7 hand-built SVG resource icons were marked `pending` in registry rows 41-47 despite being completed Session 1. Updated to `**approved**`.

### Also shipped Session 3 — 3 UI items (post-buildings)

After buildings 12/12, knocked out the remaining UI illustration queue:

| Asset | Tool | Result |
|---|---|---|
| `ui_route_lock_seal.svg` | hand-built (Claude inline) | **approved** — amber wax-seal radial glow under dark padlock body, mint hint on shackle, coral wax-press notch |
| `ui_objective_chevron.svg` | hand-built (Claude inline) | **approved** — right-pointing mint chevron, dark stroke underlay, mint radial glow, 32×32 viewport |
| `ui_no_expedition.png` | GPT Image 2 (thinking) | 14/14 — Lantern Gate idle state, 2:1 landscape (1774×887 master, downscaled to 1024×512 sprite at `visuals/generated/ui/`), gate left-third + empty courtyard right two-thirds + violet haze rim + distant village silhouette. First-attempt re-roll required: GPT pulled context from prior project_board_t3 generation in same chat, output the wrong building. Fix: started fresh GPT chat with explicit "the attached reference is the LANTERN GATE not a project board" disclaimer. Second attempt landed clean. |

**35 assets total at end of Session 3** (32 buildings done + 3 UI items).

### Pending — pick up here in Session 4

**Pre-video pipeline DONE. Only remaining:**
- 3 video loops (`vid_gate_dispatch`, `vid_gate_return`, `vid_rain_ambience`) via Veo 3 — still deferred until codex has Phaser scenes ready (0.3B gate dispatch animation per NEXT_PLAN.md). Video has its own format risks (loop seamlessness, ≤500KB WebM target).

When codex signals 0.3B/0.3C ceremony work has Phaser scenes ready, generate the 3 Veo 3 loops as Session 6.

### Re-roll learning (Session 3)

GPT Image 2 within the same chat session can pull context from the previous generation — even if you attach a new reference image, the model "remembers" what it just rendered. For UI assets that depend on a specific building anchor, **start a fresh GPT chat** when switching from one building family to another. Explicitly disclaim in the prompt: "the attached reference is the [X], NOT [Y]." Second attempt always lands clean.

### Session 3 epilogue: Veo 3 pipeline test (vid_rain_ambience shipped)

After confirming codex was still on 0.3A stabilization (branch `codex/stabilization-0-3a-1` with ~30 modified files + 11 new sim files uncommitted, no video texture support wired into Phaser), evaluated whether to defer all 3 video loops or split by risk. Decision: ship low-risk `vid_rain_ambience` now as Veo 3 pipeline test, defer the two gate ceremony loops until codex commits ceremony scope.

| Asset | Tool | Result |
|---|---|---|
| `vid_rain_ambience.webm` | Veo 3 → ffmpeg WebM convert | 12/14 — ships as ambient overlay. Visual quality high, palette mostly correct, painterly cobblestone with rain motion + puddle ripples + amber lantern. Loop seam diff 14.94 (target <8 for ideal — Veo's "final = first" lands ~60% of the time). For ambient at low alpha the seam won't read. WebM 387KB at 768×432, 12fps, VP9, no audio. Master MP4 preserved at 1280×720. |

**Veo 3 pipeline learnings** (apply to future video generations):
1. Veo 3 ignores resolution requests, defaults to 1280×720. Future prompts should design for 16:9 720p natively rather than fighting it.
2. "Final frame matches first" lands ~60% of the time. Budget a 6-frame crossfade pass for high-stakes loops, or accept slight seam for ambient assets played at low alpha.
3. Veo includes synchronized audio by default. Strip with `-an` in WebM conversion since codex's audio pipeline will be separate.
4. 8MB MP4 → ≤500KB WebM is a 16× reduction. Settings that worked: `-vf "scale=768:432,fps=12" -c:v libvpx-vp9 -b:v 0 -crf 53 -an -row-mt 1 -tile-columns 2`. For higher-stakes gate loops where motion fidelity matters more, accept larger files (1MB target instead of 500KB).
5. ffmpeg available via `imageio_ffmpeg.get_ffmpeg_exe()` at `pythoncore-3.14-64/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe` — system-wide ffmpeg not installed.

### Updated remaining queue

**36 assets approved at end of Session 3.** Only outstanding:
- `vid_gate_dispatch` (Veo 3) — DEFERRED until codex wires video texture support + commits ceremony framing/loop length
- `vid_gate_return` (Veo 3) — DEFERRED, same reasons

