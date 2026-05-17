> **ARCHIVED 2026-05-17.** Superseded planning spec retained for reference. Actual 0.15 shipped as `docs/slices/SLICE_0_15_DROP_ROSTER_TABLES.md`; audio activation shipped through `src/audio/`, so this file is not a live `/goal` target.

# Slice 0.15 — Phase 1 Audio Activation

**Status:** /goal-ready master spec. Created 2026-05-07.
**Replaces in critical path:** Slice 0.8 audio first-pass slot per `docs/PHASE_1_PLAN.md`. Activates after world reactivity (Slice 0.14 / 0.7 family) and before content density expansion (Slice 0.11+).
**Reference docs:** `docs/workstreams/AUDIO_WORKSTREAM_RESEARCH_2026_05.md` (tonal lock, cue inventory, V1/F2 decisions, Lyria authoring template), `src/village/visualTypes.ts` (ambient loop asset IDs and transition key union), `src/village/visualState.ts` (`activeAmbientLoops` surface), `src/phaser/village/VillageVisualReactionController.ts` (suppression + reduced-motion pattern to mirror), `src/ui/settings.ts` (existing `UserSettings` + `USER_SETTINGS_KEY` pattern to extend).
**Execution model:** Codex `/goal` bundled run. Three sequential-but-independent sections (A engine, B loops, C stings) under one floor — Section A must land before B or C, but B and C may land in either order once A is green. Failure on B or C must not roll back A.

---

## Slice context

The visual state machine already emits `activeAmbientLoops` (an array of `VillageAssetId` strings starting with `ambient_loop_`) and fires `VillageTransitionKey` events for every progression milestone. As of commit `e145b5c`, `VillageAmbientVisualState.activeAmbientLoops` and the full `VillageTransitionKey` union are shipped and stable. This slice wires audio to those existing surfaces — it does not invent a new state machine, does not add new sim state, and does not modify the visual system.

**ALL 14 audio masters exist on disk as of 2026-05-07** (see "Asset-path contract" §65 for the inventory). 3 music OGG (Lyria masters) + 3 ambient loop OGG (Lyria masters) + 8 sting OGG (ElevenLabs raw MP3 sources at `audio-staging/sfx-raws-elevenlabs/` already converted to final OGG at canonical paths). **No placeholder generation, no MP3 conversion, no silent-OGG fallback is required at v1 ship.** The spec's defensive paths (file-absent no-op warnings in `[AudioEngine]`, `loaderror` handling, future-master drop-in pattern) remain in code as forward-compatibility for any post-v1 audio surface — but they do not fire at v1 ship because every manifest path resolves to a real audible file. **Real masters on disk MUST NOT be overwritten under any circumstances.** Future audio surfaces (the post-v1 extended cue list in Section 9) drop into the same canonical paths with zero code change.

Audio in this game is text-forward accompaniment, never identity theater. Three states: hub baseline loop, route-planning loop, ceremony foreground one-shot. Fourteen SFX earcons keyed to existing milestone transitions. No VO. No Phaser audio. No save schema changes.

---

## /goal directive (paste into Codex)

```
/goal Implement Slice 0.15 (Phase 1 Audio Activation) per docs/archive/shipped-slices/SLICE_0_15_AUDIO_ACTIVATION.md. The spec defines three sections: Section A (audio engine + bus architecture), Section B (ambient loop layer wired to activeAmbientLoops), Section C (cue/sting layer wired to VillageTransitionKey). Section A must land first — B and C depend on it. B and C may land in either order. Each section must land OR be hidden behind its per-section feature flag if it cannot land cleanly — the slice ships as long as every section is either green or feature-flagged off with no console errors. At each iteration: produce a ranked candidate list of remaining work with justification for the chosen target over alternatives. Distinct leverage areas across iterations (do not extend prior work — pick the next failing acceptance criterion in a different section). After each iteration: targeted test (red→green if new) + full suite + build + boot check. Stop only when every acceptance criterion in Sections A, B, C, and Cross-cutting is either green or formally feature-flagged per Section 8. Do not stop on "audio masters not provided" — generate placeholder silent OGGs as specified. Do not stop on "Howler not installed" — install it or document the vanilla Audio fallback. Do not stop on "AudioContext requires user gesture" — that is the spec; lazy-init on first interaction. Do not stop on "existing tests fail without audio" — guard with import.meta.env.MODE === "test". Do not stop on "Lyria contract not signed" — asset source is out of scope, spec is plumbing only.
```

---

## Iteration floor (set deliberately at desired depth, not minimum acceptable)

The floor is the **complete acceptance criteria set across Sections A, B, C, and Cross-cutting**. /goal must continue iterating until every checkbox below either passes or is formally feature-flagged per Section 8. Do not stop short. Do not extend beyond the out-of-scope list.

---

## In-scope leverage areas (enumerated; pick one per iteration)

1. Section A — Audio engine singleton, master/music/sfx bus architecture, `AudioSettings` extension of `UserSettings`, lazy AudioContext init on first user gesture
2. Section A — Tab-blur pause/resume, master fade-in on boot, settings persistence, test-environment no-op guard
3. Section A — Settings UI: master/music/sfx volume sliders + audio-enabled toggle wired into existing settings popover
4. Section B — `src/audio/audioAssetManifest.ts`, defensive (skip-if-exists) placeholder helper for forward-compat, ambient loop player consuming `activeAmbientLoops`, cross-fade logic
5. Section B — Loop state-machine: hub baseline → route-planning → ceremony foreground transitions
6. Section C — Sting/cue player consuming `VillageTransitionKey`, per-sting manifest, one-shot playback with suppression hook
7. Cross-cutting tests, bundle-size delta report, smoke walk
8. Per-section feature-flag plumbing if a partial ship is needed (Section 8)
9. Bug fixes surfaced by new tests in pre-existing code (only if they block the criteria above)

---

## Out-of-scope (forbidden work targets)

- **No VO. No voice acting. No Miri audio clips. No Miri dialogue sound. No spoken lines.** This is a text-led game permanently per locked memory (`reference_lyria_music_resource.md`). Codex will be tempted to add a Miri audio layer because `src/content/npcDialogue.ts` is visible. Do not touch it for audio. **Repeat: zero voice acting in this slice or any future slice.**
- **No Phaser audio.** Phaser's audio API is unreliable and the game already uses HTML5/React for all user-facing chrome. The audio engine lives entirely in `src/audio/` as a plain TypeScript singleton. Phaser canvas and `VillageScene.ts` are not modified for audio.
- **No music generation, no asset modification.** All 14 real OGG masters are already on disk (see §65). Codex implements a defensive idempotent placeholder helper (1-second silent OGGs via ffmpeg or equivalent) for forward-compat with future audio surfaces, but the helper must be skip-if-exists and must NOT touch any of the 14 canonical paths.
- **No save schema changes.** `GameState`, `SAVE_VERSION`, and migration functions are not modified. Audio settings extend the existing `UserSettings` localStorage payload under the same `USER_SETTINGS_KEY` — no new storage key, no version bump.
- **No new sim logic, economy, expedition, prestige, watershed, condition, or archive changes.** Audio reads existing state surfaces only.
- **No new visual cues, Miri dialogue lines, NPC content, or building changes.** Content is frozen for this slice.
- **No Slice 0.14 file footprint.** Do not touch `src/ui/TitleScreen.tsx`, `src/ui/AtlasPanel.tsx`, `src/village/RainlinePlate.tsx`, or any Claude.ai artifact translation file. Those are Slice 0.14's lane.
- **No BigNumber, mobile (Capacitor), Steam packaging.**

Repeat the anti-scope: **do not add voice acting, do not use Phaser audio, do not generate real music, do not change the save schema.** Repeat: **NO VO IN THIS SLICE OR EVER. NO MIRI VOICE CLIPS.** Repeat: **Phaser audio APIs (`this.sound.*`, `Phaser.Sound.*`) must not appear anywhere in the audio implementation.**

---

## Asset-path contract

**All 14 audio masters present on disk as of 2026-05-07 (verbatim inventory — DO NOT OVERWRITE ANY OF THESE):**

```
public/audio/music/music_hub_rainline_base.ogg                              ← REAL (Lyria final)
public/audio/music/music_gate_route_planning.ogg                            ← REAL (Lyria final)
public/audio/music/music_watershed_atlas_reveal.ogg                         ← REAL (Lyria final)
public/audio/loops/ambient_loop_beacon_slow_sweep.ogg                       ← REAL (Lyria final)
public/audio/loops/ambient_loop_major_expedition_homecoming_flags.ogg       ← REAL (Lyria final)
public/audio/loops/ambient_loop_gate_route_ready_flicker.ogg                ← REAL (Lyria final)
public/audio/stings/sfx_project_complete.ogg                                ← REAL (ElevenLabs final)
public/audio/stings/sfx_route_unlock.ogg                                    ← REAL (ElevenLabs final)
public/audio/stings/sfx_seal_purchase.ogg                                   ← REAL (ElevenLabs final)
public/audio/stings/sfx_primer_purchase.ogg                                 ← REAL (ElevenLabs final)
public/audio/stings/sfx_expedition_depart.ogg                               ← REAL (ElevenLabs final)
public/audio/stings/sfx_expedition_return.ogg                               ← REAL (ElevenLabs final)
public/audio/stings/sfx_watershed_ceremony.ogg                              ← REAL (ElevenLabs final)
public/audio/stings/sfx_major_expedition_launch.ogg                         ← REAL (ElevenLabs final)
```

ElevenLabs raw MP3 sources are archived at `audio-staging/sfx-raws-elevenlabs/_raw_sfx_*.mp3` for posterity — codex must NOT touch this directory and must NOT re-convert. The OGG masters at the canonical paths above are the production assets.

**No placeholders to generate at v1.** The placeholder-generation infrastructure described below in this section IS still required to be implemented as defensive forward-compat — it must be idempotent and skip-if-exists, so it harmlessly no-ops at v1 (every file is already present). This unblocks any future surface (Section 9 extended cues) where a manifest entry might land before its file does.

**Ambient loop files**

| `VillageAssetId` | Canonical path |
|---|---|
| `ambient_loop_beacon_slow_sweep` | `public/audio/loops/ambient_loop_beacon_slow_sweep.ogg` |
| `ambient_loop_major_expedition_homecoming_flags` | `public/audio/loops/ambient_loop_major_expedition_homecoming_flags.ogg` |
| `ambient_loop_gate_route_ready_flicker` | `public/audio/loops/ambient_loop_gate_route_ready_flicker.ogg` |

Defensive placeholder helper (forward-compat; skip-if-exists; will not fire at v1 since all 14 paths above are real masters). Each defensive placeholder, if generated, is a 1-second silent stereo OGG at 44100 Hz:
```
ffmpeg -f lavfi -i anullsrc=r=44100:cl=stereo -t 1 -c:a libvorbis -q:a 0 <filename>.ogg
```
If ffmpeg is unavailable in the codex environment, generate a minimal valid OGG binary inline (the spec permits a 44-byte minimal OGG header written as a `Buffer` in a `scripts/generate-placeholder-audio.ts` helper). The helper checks `fs.existsSync` first and skips silently for any path that already resolves to a non-empty file. Future audio masters arrive by being dropped at canonical paths — zero code change.

**Sting/cue files** — one per transition category:

| Sting ID | Canonical path | Fires on `VillageTransitionKey` prefix |
|---|---|---|
| `sfx_project_complete` | `public/audio/stings/sfx_project_complete.ogg` | `project:*` |
| `sfx_route_unlock` | `public/audio/stings/sfx_route_unlock.ogg` | `route:*` |
| `sfx_seal_purchase` | `public/audio/stings/sfx_seal_purchase.ogg` | `seal:*` |
| `sfx_primer_purchase` | `public/audio/stings/sfx_primer_purchase.ogg` | `primer:*` |
| `sfx_expedition_depart` | `public/audio/stings/sfx_expedition_depart.ogg` | (GameController `onExpeditionStart` hook) |
| `sfx_expedition_return` | `public/audio/stings/sfx_expedition_return.ogg` | (GameController `onExpeditionReturn` hook) |
| `sfx_watershed_ceremony` | `public/audio/stings/sfx_watershed_ceremony.ogg` | `prestige:firstWatershedComplete` |
| `sfx_major_expedition_launch` | `public/audio/stings/sfx_major_expedition_launch.ogg` | `prestige:majorExpeditionCompleteThisWatershed` |

**Music loop files** — three states:

| Music ID | Canonical path |
|---|---|
| `music_hub_rainline_base` | `public/audio/music/music_hub_rainline_base.ogg` |
| `music_gate_route_planning` | `public/audio/music/music_gate_route_planning.ogg` |
| `music_watershed_atlas_reveal` | `public/audio/music/music_watershed_atlas_reveal.ogg` |

**File naming invariant:** all 14 OGG files at the canonical paths above must resolve to real (non-empty) files before any Section B or C code executes. At v1 they already do (real masters). The audio engine silently no-ops (logs `console.warn` with `[AudioEngine]` prefix, does not throw) when a file is absent — this is defensive-only at v1 and load-bearing for future audio surfaces.

---

## Section A — Audio engine + bus architecture

### Source

No existing audio code. `git ls-files src/` confirms zero audio files in the tracked tree. This section builds from scratch.

Howler.js availability: `package.json` does not include `howler`. Codex must install it (`npm install howler`) or use vanilla `AudioContext` / `HTMLAudioElement`. **Recommended: install Howler.js.** It handles browser autoplay policy, cross-browser `AudioContext` quirks, and OGG/WAV format detection. If Howler is installed, document the installed version in the self-evaluation report. If codex elects vanilla `HTMLAudioElement` (e.g., to avoid adding a dependency), document the choice and ensure the implementation handles AudioContext unlock on first gesture equivalently.

### Target

Create `src/audio/AudioEngine.ts` — a singleton module (not a class instance; a module-level singleton matching the pattern of `src/ui/localStorageSave.ts`) that exposes:

```ts
// Public surface — do not deviate from these signatures
export function initAudioEngine(): void;         // idempotent; called once on App mount
export function playAmbientLoop(assetId: string): void; // cross-fades to new loop
export function stopAmbientLoop(): void;         // fades out current loop
export function playMusicLoop(stateId: "hub" | "planning" | "ceremony"): void;
export function stopMusic(): void;
export function playSting(stingId: string): void; // one-shot, no-op if file absent
export function setMasterVolume(pct: number): void; // 0–100
export function setMusicVolume(pct: number): void;
export function setSfxVolume(pct: number): void;
export function setAudioEnabled(enabled: boolean): void;
export function getAudioState(): AudioEngineState;
export function destroyAudioEngine(): void;      // unmount/test cleanup
```

```ts
export interface AudioEngineState {
  readonly initialized: boolean;
  readonly audioEnabled: boolean;
  readonly masterVolume: number;  // 0–100
  readonly musicVolume: number;
  readonly sfxVolume: number;
  readonly activeMusicStateId: "hub" | "planning" | "ceremony" | null;
  readonly activeAmbientLoopId: string | null;
}
```

### Bus architecture

Three independent volume axes:
- **Master bus**: scalar applied to all output. Fade-in 1.5s on app boot. Fade-out 0.4s on `document.visibilitychange` → hidden. Fade-in 0.6s on visible.
- **Music bus**: independent multiplier. Applied to music loops and `music_watershed_atlas_reveal` ceremony cue.
- **SFX bus**: independent multiplier. Applied to all stings and ambient loops. Music ducks −3 dB when a sting fires; restores over 600 ms after sting ends.

Effective volume formula: `effectiveVolume = (masterVolume / 100) * (busVolume / 100) * baseVolumeDb_linear`. The `baseVolumeDb` from the manifest is applied at the Howler/Audio object level.

### Settings integration

**Extend** `src/ui/settings.ts` — do not create a new file:

```ts
// Add to UserSettings interface:
readonly audioEnabled: boolean;
readonly masterVolume: number;   // 0–100, integer
readonly musicVolume: number;    // 0–100, integer
readonly sfxVolume: number;      // 0–100, integer

// Add to DEFAULT_USER_SETTINGS:
audioEnabled: true,
masterVolume: 80,
musicVolume: 75,
sfxVolume: 85,
```

Extend `normalizeUserSettings` to clamp numeric fields to `[0, 100]` and default booleans to `true`. Settings persist under the existing `USER_SETTINGS_KEY` — a single merged JSON object in localStorage. No new key. No SAVE_VERSION bump.

### Lifecycle constraints

- **Lazy init / autoplay policy.** `initAudioEngine()` registers a one-time `pointerdown` or `keydown` listener on `document`. On first user gesture, unlock `AudioContext` (call `context.resume()` if suspended) and begin the boot fade-in. Do NOT attempt to play audio before the first gesture — browsers will block it silently or with a warning.
- **React StrictMode double-mount.** `initAudioEngine()` must be idempotent — calling it twice in rapid succession (StrictMode unmount/remount) must not create duplicate engines, duplicate listeners, or duplicate fade-ins. Guard with a module-level `initialized` flag.
- **Tab blur/focus.** Listen to `document.addEventListener('visibilitychange', ...)`. On `hidden`: fade master to 0 over 0.4s, then pause playback. On `visible`: resume playback, fade master back to settings value over 0.6s.
- **Test environment.** Guard the entire engine init with `if (import.meta.env.MODE === 'test') return;` at the top of `initAudioEngine()`. Tests must not instantiate `AudioContext` or attempt network requests for OGG files.
- **File-absent no-op.** Wrap all Howler load / `HTMLAudioElement.src` assignments in error handlers. On `loaderror` or `onerror`: log `console.warn('[AudioEngine] asset missing, no-op:', assetId)` and skip playback. Do not throw. Do not surface to the UI.

### Settings UI

Add four controls to the **existing** settings popover (`src/App.tsx` or wherever the settings panel renders — search for `ceremonyVideo` to locate). Do not create a new settings panel:

- **Audio enabled** — toggle (checkbox or switch), label "Audio". Wired to `setAudioEnabled()` + `saveUserSettings()`.
- **Master volume** — range slider 0–100, label "Master". Wired to `setMasterVolume()` + `saveUserSettings()`.
- **Music volume** — range slider 0–100, label "Music". Wired to `setMusicVolume()` + `saveUserSettings()`.
- **SFX volume** — range slider 0–100, label "SFX". Wired to `setSfxVolume()` + `saveUserSettings()`.

All four sit adjacent to the existing `reducedMotion` and `ceremonyVideo` controls. Consistent styling with existing settings controls — do not introduce new CSS classes beyond what is necessary to mirror the existing pattern.

### Acceptance criteria

- [ ] `src/audio/AudioEngine.ts` exists and exports the full public surface above.
- [ ] `initAudioEngine()` is idempotent — calling twice produces no duplicate state.
- [ ] AudioContext is not created until first user gesture (verified: `AudioEngine.getAudioState().initialized` is `false` before any pointer/key event).
- [ ] Master fade-in fires on boot (1.5s ramp to `masterVolume / 100`).
- [ ] Tab hidden → audio pauses; tab visible → audio resumes with fade-in.
- [ ] `import.meta.env.MODE === 'test'` guard: `initAudioEngine()` returns immediately in test environment, no AudioContext instantiated.
- [ ] `src/ui/settings.ts` exports updated `UserSettings` with `audioEnabled`, `masterVolume`, `musicVolume`, `sfxVolume` fields and correct defaults.
- [ ] `normalizeUserSettings` clamps volumes to `[0, 100]`, defaults `audioEnabled = true`.
- [ ] Settings UI: four new controls render in the existing settings popover. All four persist across page reload (verify: set `masterVolume=42`, reload, slider shows 42).
- [ ] `setAudioEnabled(false)` silences all output immediately; `setAudioEnabled(true)` restores at last-set volumes.
- [ ] File-absent no-op: loading a nonexistent OGG path logs a `[AudioEngine]` warn and does not throw or surface an error to the UI.
- [ ] No console errors on app boot, settings toggle, or tab blur/focus.
- [ ] TypeScript: zero new `any` leaks, zero new `@ts-ignore`.

### Tests

- [ ] New `src/audio/AudioEngine.test.ts`: `initAudioEngine()` in test env returns without throwing; `getAudioState()` returns `{ initialized: false, ... }` in test env; `setMasterVolume(42)` stores 42 in state; `setAudioEnabled(false)` flips `audioEnabled` to false.
- [ ] Extend `src/ui/settings.test.ts`: `normalizeUserSettings` clamps volume above 100 to 100, below 0 to 0; defaults `audioEnabled` to true when field missing; round-trips all four new fields through `saveUserSettings` / `loadUserSettings`.
- [ ] New `src/audio/AudioEngine.settingsUI.test.tsx` (or extend `src/App.test.tsx`): settings popover renders the four new controls; Audio enabled toggle fires `setAudioEnabled`; master slider change fires `setMasterVolume`.

---

## Section B — Ambient loop layer

### Source

`VillageAmbientVisualState.activeAmbientLoops: readonly VillageAssetId[]` — emitted by `getVillageVisualState()` in `src/village/visualState.ts` line 183. This array contains zero to N `VillageAssetId` values whose string form starts with `ambient_loop_`. The existing ambient loop IDs in `VillageAssetId` are: `ambient_loop_beacon_slow_sweep`, `ambient_loop_major_expedition_homecoming_flags`, `ambient_loop_gate_route_ready_flicker`.

`activeAmbientLoops` is derived from `activeAssetIds` which is built by `uniqueAssets(...)` — already sorted, deduplicated. Audio must not further deduplicate or sort; consume as-is.

### Target

Create `src/audio/ambientLoopPlayer.ts`. The ambient loop player is a thin adapter that:
1. Receives the current `activeAmbientLoops` array on each visual state update.
2. Determines which loop IDs have appeared or disappeared since the last call.
3. Cross-fades out departing loops (1.5s) and cross-fades in arriving loops (1.5s) simultaneously.
4. Caps simultaneous loops at 2 (the visual state currently never emits more than 2 simultaneous ambient loops, but guard defensively).

The ambient loop player sits **below** the three music states. When a music state is active, ambient loops play on the SFX bus at the volume defined by `baseVolumeDb` in the manifest. Music and ambient loops are additive layers, not mutually exclusive.

### Music state machine

Create `src/audio/musicController.ts`. Three music states derived from game state signals already visible in `VillageVisualState` and `GameState`:

| State ID | Trigger condition | File |
|---|---|---|
| `"hub"` | Default — no expedition active, no ceremony firing | `music_hub_rainline_base.ogg` |
| `"planning"` | `state.expedition.active === true` (crew is out) | `music_gate_route_planning.ogg` |
| `"ceremony"` | A ceremony transition key fired (`prestige:*` or `project:mapSwitchyard`) in the last tick | `music_watershed_atlas_reveal.ogg` (one-shot; return to hub on completion) |

State changes trigger a **250 ms cross-fade** (loop→loop) for hub↔planning transitions. Ceremony state plays the one-shot, then auto-returns to hub or planning based on live conditions.

The music controller is called from `src/audio/AudioEngine.ts` via `playMusicLoop(stateId)`. The three-state machine logic determines which `stateId` to call.

### Wire-up point

The ambient loop player and music controller are driven from `src/village/PhaserVillage.tsx` (or wherever the game loop triggers visual state updates — search for `applyVisualState` or `getVillageVisualState` to find the call site). On each visual state update where `activeAmbientLoops` has changed (compare by array equality), call `ambientLoopPlayer.update(next.ambience.activeAmbientLoops)`. On each visual state update, evaluate music state and call `musicController.update(visualState, gameState)`.

Do not poll on an interval. Piggyback on the existing state-update cadence.

### Audio asset manifest

Create `src/audio/audioAssetManifest.ts`:

```ts
export type AudioCategory = "music" | "ambient" | "sfx";

export interface AudioAssetDefinition {
  readonly id: string;
  readonly category: AudioCategory;
  readonly path: string;     // root-relative, e.g. "/audio/loops/ambient_loop_beacon_slow_sweep.ogg"
  readonly loop: boolean;
  readonly baseVolumeDb: number;    // negative = quieter; 0 = full
  readonly duckMusicDb?: number;    // optional: duck music by this many dB when playing
}

export const AUDIO_ASSET_MANIFEST: Readonly<Record<string, AudioAssetDefinition>> = {
  ambient_loop_beacon_slow_sweep: { id: "ambient_loop_beacon_slow_sweep", category: "ambient", path: "/audio/loops/ambient_loop_beacon_slow_sweep.ogg", loop: true, baseVolumeDb: -10 },
  ambient_loop_major_expedition_homecoming_flags: { id: "ambient_loop_major_expedition_homecoming_flags", category: "ambient", path: "/audio/loops/ambient_loop_major_expedition_homecoming_flags.ogg", loop: true, baseVolumeDb: -10 },
  ambient_loop_gate_route_ready_flicker: { id: "ambient_loop_gate_route_ready_flicker", category: "ambient", path: "/audio/loops/ambient_loop_gate_route_ready_flicker.ogg", loop: true, baseVolumeDb: -8 },
  music_hub_rainline_base: { id: "music_hub_rainline_base", category: "music", path: "/audio/music/music_hub_rainline_base.ogg", loop: true, baseVolumeDb: -8 },
  music_gate_route_planning: { id: "music_gate_route_planning", category: "music", path: "/audio/music/music_gate_route_planning.ogg", loop: true, baseVolumeDb: -8 },
  music_watershed_atlas_reveal: { id: "music_watershed_atlas_reveal", category: "music", path: "/audio/music/music_watershed_atlas_reveal.ogg", loop: false, baseVolumeDb: -6 },
  sfx_project_complete: { id: "sfx_project_complete", category: "sfx", path: "/audio/stings/sfx_project_complete.ogg", loop: false, baseVolumeDb: -4, duckMusicDb: 3 },
  sfx_route_unlock: { id: "sfx_route_unlock", category: "sfx", path: "/audio/stings/sfx_route_unlock.ogg", loop: false, baseVolumeDb: -4, duckMusicDb: 3 },
  sfx_seal_purchase: { id: "sfx_seal_purchase", category: "sfx", path: "/audio/stings/sfx_seal_purchase.ogg", loop: false, baseVolumeDb: -5, duckMusicDb: 2 },
  sfx_primer_purchase: { id: "sfx_primer_purchase", category: "sfx", path: "/audio/stings/sfx_primer_purchase.ogg", loop: false, baseVolumeDb: -5, duckMusicDb: 2 },
  sfx_expedition_depart: { id: "sfx_expedition_depart", category: "sfx", path: "/audio/stings/sfx_expedition_depart.ogg", loop: false, baseVolumeDb: -4, duckMusicDb: 4 },
  sfx_expedition_return: { id: "sfx_expedition_return", category: "sfx", path: "/audio/stings/sfx_expedition_return.ogg", loop: false, baseVolumeDb: -4, duckMusicDb: 4 },
  sfx_watershed_ceremony: { id: "sfx_watershed_ceremony", category: "sfx", path: "/audio/stings/sfx_watershed_ceremony.ogg", loop: false, baseVolumeDb: -3, duckMusicDb: 6 },
  sfx_major_expedition_launch: { id: "sfx_major_expedition_launch", category: "sfx", path: "/audio/stings/sfx_major_expedition_launch.ogg", loop: false, baseVolumeDb: -3, duckMusicDb: 6 },
};
```

### Acceptance criteria

- [ ] `src/audio/audioAssetManifest.ts` exists with the full manifest above; TypeScript strict mode passes.
- [ ] `src/audio/ambientLoopPlayer.ts` exists and exports an `update(activeLoops: readonly string[])` function.
- [ ] `src/audio/musicController.ts` exists and exports an `update(visualState: VillageVisualState, gameState: GameState)` function.
- [ ] Calling `update([])` on the ambient loop player cross-fades out all active loops over 1.5s (verified in test via spy on engine fade calls).
- [ ] Calling `update(['ambient_loop_beacon_slow_sweep'])` after `update([])` cross-fades in the beacon loop (verified in test).
- [ ] Loop changes when `activeAmbientLoops` is unchanged do NOT trigger a cross-fade (idempotent update).
- [ ] Music transitions hub → planning on `expedition.active = true`; 250 ms cross-fade begins (verified in test via spy).
- [ ] Music ceremony one-shot plays on `prestige:firstWatershedComplete` transition key; music returns to hub/planning after one-shot ends.
- [ ] All 14 OGG files (real masters) at the canonical paths defined in the manifest resolve to non-empty files before any test that touches the audio engine; if any of the 14 is missing, fail loudly (do not paper over with the defensive placeholder helper at v1).
- [ ] Cross-fading between loops does not throw when a file is absent (no-op, warns).
- [ ] No console errors on ambient loop activation or deactivation.

### Tests

- [ ] New `src/audio/ambientLoopPlayer.test.ts`: update with empty array → no fade calls; update with one loop id → `playAmbientLoop` called with that id; update with different loop id → fade-out previous, fade-in new; update with same id → no cross-fade triggered.
- [ ] New `src/audio/musicController.test.ts`: expedition inactive → state is `"hub"`; expedition active → state is `"planning"`; prestige key present → state transitions to `"ceremony"`; after ceremony completion → returns to `"hub"`.
- [ ] Extend `src/audio/AudioEngine.test.ts`: `playMusicLoop("hub")` stores active state; calling with same state is idempotent (no duplicate fade).

---

## Section C — Cue/sting layer

### Source

`VillageTransitionKey` union in `src/village/visualTypes.ts` (line 104–111). The sting layer consumes keys emitted by `getVillageVisualTransitionKeys(before, after)` in `src/village/visualState.ts` (line 211). This function is already called by `VillageVisualReactionController.ts` to drive visual reactions; the audio layer mirrors the same consumption pattern.

`VillageVisualReactionController` uses `setAmbientCuesSuppressed(suppressed: boolean)` for modal suppression and reads `getVillageReducedMotionPreference()` for motion gating. Audio mirrors both patterns with its own independent guards.

### Target

Create `src/audio/stingPlayer.ts`. The sting player:
1. Receives the `readonly VillageTransitionKey[]` array from each visual state diff.
2. Maps each key to a sting ID using the table in the Asset-path contract.
3. Checks suppression: if `audioEnabled === false` OR `stingsSuppressed === true`, skip playback.
4. Calls `AudioEngine.playSting(stingId)` for each mapped key (one-shot, non-blocking).
5. `stingsSuppressed` is driven by the same modal-open signal that drives `VillageVisualReactionController.setAmbientCuesSuppressed` — pass the same boolean to the sting player.

Expose:
```ts
export function updateStings(transitionKeys: readonly VillageTransitionKey[]): void;
export function setStingsSuppressed(suppressed: boolean): void;
```

### Transition key → sting mapping

```ts
const TRANSITION_STING_MAP: Partial<Record<string, string>> = {
  "project:skylights":            "sfx_project_complete",
  "project:beacon":               "sfx_project_complete",
  "project:mapSwitchyard":        "sfx_project_complete",
  "project:archiveDeparturePlans": "sfx_project_complete",
  "project:causewayChimes":       "sfx_project_complete",
  "route:route01":                "sfx_route_unlock",
  "route:route02":                "sfx_route_unlock",
  "route:route03":                "sfx_route_unlock",
  "route:route04":                "sfx_route_unlock",
  "route:route05":                "sfx_route_unlock",
  "route:route06":                "sfx_route_unlock",
  "seal:seal01":                  "sfx_seal_purchase",
  "seal:seal02":                  "sfx_seal_purchase",
  "seal:seal03":                  "sfx_seal_purchase",
  "primer:primer01":              "sfx_primer_purchase",
  "primer:primer02":              "sfx_primer_purchase",
  "primer:primer03":              "sfx_primer_purchase",
  "prestige:firstWatershedComplete":              "sfx_watershed_ceremony",
  "prestige:majorExpeditionCompleteThisWatershed": "sfx_major_expedition_launch",
};
```

Expedition depart and return stings are NOT wired via `VillageTransitionKey` (no transition key exists for expedition state changes). Wire them via the `gameController` hook in `src/ui/gameController.ts` — search for `onExpeditionStateChange` or the expedition start/end notification surface. If no such hook exists, add two minimal callbacks to `GameController`'s existing interface: `onExpeditionStarted?: () => void` and `onExpeditionCompleted?: () => void`, called from the appropriate game loop event. Keep additions surgical — do not refactor `gameController.ts`.

### Suppression matching

The visual controller's `setAmbientCuesSuppressed` is already called from somewhere in `src/App.tsx` or `src/village/PhaserVillage.tsx` when a modal opens. Pass the same suppression signal to `stingPlayer.setStingsSuppressed(suppressed)` at the same call site. Do not invent a second suppression channel.

### Acceptance criteria

- [ ] `src/audio/stingPlayer.ts` exists and exports `updateStings` and `setStingsSuppressed`.
- [ ] `updateStings` with `["project:beacon"]` calls `playSting("sfx_project_complete")` (verified in test via spy).
- [ ] `updateStings` with `["prestige:firstWatershedComplete"]` calls `playSting("sfx_watershed_ceremony")`.
- [ ] `updateStings` with suppression active → `playSting` is NOT called.
- [ ] `updateStings` with `audioEnabled === false` → `playSting` is NOT called.
- [ ] `updateStings` with a key not in the map (e.g. `"asset:building_variant_glowhouse_t1"`) → no sting fired, no error.
- [ ] Expedition depart sting fires on expedition start; return sting fires on expedition completion (verified in manual smoke walk or integration test).
- [ ] Multiple transition keys in one call → multiple stings fired (one per mapped key, in order).
- [ ] No console errors on sting playback or suppression.

### Tests

- [ ] New `src/audio/stingPlayer.test.ts`: `updateStings(["project:beacon"])` fires `playSting("sfx_project_complete")`; `updateStings(["asset:particle_archive_paper_drift"])` fires nothing; suppressed → zero `playSting` calls; `audioEnabled=false` → zero calls; two keys → two sting calls.
- [ ] New integration-level test (or extend `src/ui/gameController.test.ts`): expedition start triggers `onExpeditionStarted` callback; completion triggers `onExpeditionCompleted`.

---

## Cross-cutting acceptance criteria

After all three sections land:

- [ ] All existing tests pass: `npm test` (runs `vitest run`) reports zero failures, zero new skips.
- [ ] TypeScript build passes: zero new errors, zero new `@ts-ignore` directives, zero `any` leaks in `src/audio/`.
- [ ] No regression in: expedition mechanics, save/load, prestige flow, watershed, conditions, archive, primers, projects, visual reactivity controllers, building tier-swap, Phaser canvas event handling.
- [ ] Smoke walk: app boots (silent before first click) → click anywhere → master fade-in starts → hub music begins → send expedition → planning music cross-fades in → expedition returns → return sting fires → hub music resumes → complete a project → project-complete sting fires → open settings → audio sliders present → set master to 0 → silence → set back to 80 → music resumes → toggle audio off → silence → toggle on → music resumes. Zero console errors across the walk.
- [ ] All 14 audio OGG files exist in `public/audio/` (real masters at canonical paths — verify presence at test setup time via Vitest `setupFiles` or a build-time check; `npm test` and `npm run build` must fail loudly if any of the 14 canonical paths are missing).
- [ ] `audioEnabled` persists across page reload: set to false, reload, engine starts disabled.
- [ ] Volume settings persist across reload: set `masterVolume=42`, reload, `getAudioState().masterVolume === 42`.
- [ ] Bundle-size delta acceptable: compressed (gzip) delta ≤ 15 KB for `src/audio/` code (excluding the Howler.js dependency which is separately tracked). Howler.js itself compresses to ~7 KB gzip — total audio dependency budget ≤ 22 KB compressed. Codex reports the exact delta in the self-evaluation report.
- [ ] No VO code paths exist anywhere in `src/audio/`. No file in `src/audio/` references `npcDialogue`, voice, or any `miri` string.
- [ ] No Phaser audio API (`this.sound`, `Phaser.Sound`, `WebAudioSoundManager`) appears anywhere in `src/audio/`.

---

## Section 8 — Failure modes + recovery (per-section feature flags)

Feature flags live in `src/config/featureFlags.ts` (create if absent; if it exists from Slice 0.14, extend it). Default all three to `true`. Document which flag to flip for partial ship.

### Engine failure (Section A fails)

- **Recovery:** flip `enableAudioEngine = false`. App boots with zero audio code loaded. All `src/audio/` imports are conditional on this flag. Game is fully playable silent — this is the status quo before this slice.
- **What ships:** game unchanged from pre-slice state. No audio controls in settings panel.
- **Acceptance for partial ship:** `enableAudioEngine=false` boots and runs with zero console errors, zero audio-related DOM elements, and the settings popover shows only the pre-slice controls.

### Loop failure (Section B fails)

- **Recovery:** flip `enableAmbientLoops = false`. Engine and stings still ship; loops silently disabled. Music state machine and ambient loop player are not called.
- **What ships:** engine + stings only. Settings panel audio controls present.
- **Acceptance for partial ship:** `enableAmbientLoops=false` → no music or ambient loop playback, stings still fire, no errors.

### Sting failure (Section C fails)

- **Recovery:** flip `enableCueStings = false`. Engine and loops still ship; `stingPlayer.updateStings` is never called.
- **What ships:** engine + loops only. No transition stings.
- **Acceptance for partial ship:** `enableCueStings=false` → no sting playback, loops play normally, no errors.

Do NOT ship with any flag set to `false` unless the section genuinely failed after a serious attempt. The slice's success criterion is all three sections green.

---

## Section 9 — Out-of-scope-but-flagged-for-followup

Codex will notice these and must NOT touch them:

- Full 1.0 ten-track music library (only three MVP tracks are in scope). Post-ship authoring work.
- `music_hub_after_beacon`, `music_board_project_focus`, `music_major_departure`, `music_major_return`, `music_watershed_ceremony`, `music_atlas_greenline_reveal`, `music_signal_archive`, `music_condition_switchyard_blackout` — the full-track list from the workstream research doc. Not in this slice.
- `music_atlas_greenline_reveal` as a standalone atlas reveal cue distinct from `music_watershed_atlas_reveal`. Same file for now; split post-ship when both masters exist.
- Adaptive/reactive layered scoring (S2). Rejected per workstream decision. State-based S1 is the locked choice.
- VO layer. **Permanently out of scope.** No voice clips, no `audio/voice/miri/` directory, no `dialogueId` audio key mapping. Repeat: no VO ever.
- `--time-of-day` audio cross-layer (night/day music variants). Post-EA.
- SFX for panel open/close, building hover/select, atlas open — the extended earcon list from the workstream doc. Out of slice 0.15; second audio pass.
- Steamworks AI-audio disclosure questionnaire. Out of scope for this slice; must be handled before store-page submission. Reminder: check current Steamworks wording before store-page setup (last known: January 2024 announcement — may have changed).

---

## Verification rigor (every iteration)

After every iteration:
1. **Targeted test:** the test corresponding to whichever acceptance criterion you just made green. Write it red first, then green.
2. **Full test suite:** `npm test` passes with zero failures, zero new skips.
3. **Build:** `npm run build` (or the project's actual build command) succeeds with zero new TypeScript errors, zero new lint errors.
4. **Boot check:** dev server starts, app renders, no audio-related console errors before first click, master fade-in fires on first click, hub music begins (or silent placeholder if real master not present — no error).

---

## Forbidden stop conditions

These will be tempting but are NOT acceptable reasons to stop:

- "Audio masters are not provided." **N/A.** All 14 masters are present on disk at canonical paths (see §65). If codex finds a path missing, that's a real bug — investigate, do not paper over with a placeholder.
- "Lyria contract is not signed." **NO.** Asset source is entirely out of scope. This slice is plumbing only.
- "Howler.js is not installed." **NO.** Install it (`npm install howler`). Or implement with vanilla `HTMLAudioElement` if strongly preferred — document the choice. Either path is acceptable; no-op is not.
- "AudioContext requires a user gesture." **NO.** That is the spec. Lazy-init on first `pointerdown` or `keydown` is the required implementation.
- "Existing tests fail without audio." **NO.** The `import.meta.env.MODE === 'test'` guard makes the engine a no-op in Vitest. If existing tests fail for unrelated reasons, fix them or document they were pre-existing failures on `main`.
- "The audio system needs a real game loop integration." **NO.** Piggyback on the existing visual state update cadence in `PhaserVillage.tsx`. No new loop.
- "I should add Miri voice lines to give the audio system something to demonstrate." **NO. ABSOLUTELY NOT.** No VO. No Miri audio. Text-led forever.
- "Phaser has a built-in audio manager I can use." **NO.** Phaser audio is explicitly out of scope. HTML5/Howler only.
- "I should ship Section A only and defer B and C." **NO.** /goal must attempt all three. Partial ship via feature flag is the documented escape hatch in Section 8 — only use it if a section genuinely fails after a serious attempt.
- "The bundle size is too large." **NO.** Howler.js gzips to ~7 KB. The audio source code gzips to under 15 KB. Report the exact numbers and proceed.

---

## Self-evaluation report (produced at completion)

Before declaring done, produce a markdown self-evaluation block in the final message answering:

1. **Iterations used.** How many distinct /goal iterations ran.
2. **Distinct leverage areas per iteration.** Which section (A / B / C / Cross-cutting) each iteration targeted.
3. **Forks encountered.** Decision points with multiple viable paths. Required reporting: Howler.js vs. vanilla Audio (choice + reason), expedition depart/return sting wire-up approach (existing hook vs. new callback), feature flag module (new file vs. extending Slice 0.14 featureFlags.ts if present).
4. **Honesty check on pattern-matching.** Cases where the spec's ideal did not match the existing codebase's reality and a deviation was required. List them.
5. **Pre-existing breakage.** Any tests already broken on `main` before this slice. Name and one-line cause.
6. **Audio file presence.** Confirm all 14 OGG files (3 music + 3 ambient + 8 stings) present at canonical paths in `public/audio/` and not modified by this slice (file hashes match pre-slice state). Note any forward-compat placeholder/conversion infrastructure that was added defensively but did not fire at v1 ship.
7. **Bundle-size delta report.** Gzip delta in KB: Howler.js (if installed), `src/audio/` source, total. Verify total ≤ 22 KB compressed.
8. **Final acceptance criteria checkpoint.** Of the criteria in Sections A, B, C, and Cross-cutting: how many green vs. amber vs. red. State which feature flags (if any) are set to `false` and why.
9. **VO / Phaser audit.** Confirm: zero references to voice, VO, Miri audio, or Phaser audio APIs in `src/audio/`. State this explicitly.

---

## Notes for /goal operator (the dev)

- Section A is the gating section. If A fails and must be feature-flagged off, B and C cannot ship either — all three flags flip off together and the game ships silent.
- If /goal stops early citing one of the forbidden stop conditions, dismiss that stop and re-issue: "Forbidden stop. Continue per spec."
- All 14 real masters are present on disk at v1. The defensive placeholder-generation script is forward-compat infrastructure — implement it as idempotent skip-if-exists, but it does not need to fire at v1. Tests should assert all 14 canonical paths resolve to non-empty files (real masters), not that placeholders were generated.
- Sting source authoring note (informational): the 8 stings were authored as ElevenLabs raw MP3s and converted to canonical OGG outside this slice (raw MP3 archive lives at `audio-staging/sfx-raws-elevenlabs/`, also in-repo). Codex must not re-convert, re-encode, or modify either the OGGs or the raws. Future audio masters arrive via the same pattern: drop files into `public/audio/{loops,music,stings}/`, verify filenames match the manifest exactly, done. Zero code change.
- Memory anchors to reference in the commit message body: `reference_lyria_music_resource`, `project_visual_design` (audio activates in tandem with visual reactivity).
- **Steamworks note (non-blocking, informational):** before store-page submission, re-check the current Steamworks AI Content disclosure questionnaire. Last known: January 2024 announcement. Not required for this slice to ship.
