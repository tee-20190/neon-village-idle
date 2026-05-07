# Retention Plan — Codex sequencing from 2026-05 teardown

Source: `docs/research/RETENTION_TEARDOWN_2026_05.md`. This document is the GPT 5.5 Pro Extended plan output produced 2026-05-06.

## 1. Sequencing decision (with reasoning)

Line ranges below refer to the current `main` branch files read for this plan. The Phase 1 default order is still directionally right: world reactivity before audio, number polish, automation UI, and content density. The teardown justifies three deviations: split 0.7 into smaller Codex-safe slices, move the offline catch-up repair forward as an orthogonal retention fix, and reframe the notification-like work as an in-strip cadence layer rather than OS toasts.

1. **Slice 0.7a — ambient reaction layer, derived from existing hooks**
   **Why now:** `visualState.ts` already covers milestone visuals, but the teardown identifies the in-between cadence as the biggest near-term retention gap. Extend `getVillageVisualState` and the existing Phaser controller instead of adding systems.
   **Retention lever:** early/midgame glance-worthiness; raises visible reaction density above the current ~4.6–6.4 major home-scene reactions/hr baseline.

2. **Slice 0.7b — archive/condition visual key binding for existing content**
   **Why now:** Signal Archive and Rainline Conditions are already real mechanics, but they are home-scene silent. Bind the existing 4 archive records and 1 condition before expanding them.
   **Retention lever:** post-prestige emotional legibility; turns cerebral meta-progression into visible village memory.

3. **Offline catch-up segmented iteration — orthogonal retention repair**
   **Why now:** `applyOfflineProgress` currently collapses absence into one `advanceGame` pass and at most one expedition completion (`src/sim/core.ts:370-425`). This can land after 0.7a or alongside 0.7b because it does not depend on new visuals.
   **Retention lever:** return trust; closed-app absence stops feeling materially worse than background-open play.

4. **Slice 0.8 — audio first pass, deferred until visual cue inventory exists**
   **Why now:** Phase 1 already places audio after world reactivity. The teardown strengthens that: audio should reinforce visible events, not compensate for a static scene.
   **Retention lever:** comfort and emotional punctuation, especially for milestones and ambient cues.

5. **Slice 0.9 — finite-cap formatting and guardrails**
   **Why now:** The finite-cap economy is locked by `STEAM_VISION.md`; content expansion should happen after formatting, caps, and simulator assertions are stable.
   **Retention lever:** readability and trust; avoids late BigNumber churn.

6. **Slice 0.10 — earned automation UI for existing routines**
   **Why now:** Automation exists in sim/controller surfaces, but the player-facing "remembered routines" affordance should be clear before larger content and offline chaining make automation more important.
   **Retention lever:** passive/active comfort split; reduces babysitting without adding a new automation economy.

7. **Slice 0.11 — collection expansion 22→31 with reactions baked in**
   **Why now:** The teardown's collection asymptote target is explicit: expand existing systems only, especially `SIGNAL_ARCHIVE_RECORDS` 4→8, Rainline Conditions 1→3, and `PROJECT_ORDER` 5→8. Do this after visual binding patterns exist.
   **Retention lever:** D7/D30 unfinished-edge pull; more owned-visible progression without new primitives.

8. **Slice 0.12a — in-strip cadence scheduler, not OS toasts**
   **Why now:** The teardown rejects OS notifications as the retention answer. Schedule non-blocking in-strip cues only after 0.7a/0.7b/0.11 provide meaningful cue inventory.
   **Retention lever:** low-annoyance desktop check-ins every 30–90 seconds during normal play.

9. **Slice 0.12b — Windows hit-testing addon, retained as shell/EA polish**
   **Why now:** Keep the Phase 1 desktop-hit-testing slice, but do not confuse it with retention cue scheduling. It is shell engineering for bottom-strip fit and refund-risk reduction.
   **Retention lever:** desktop coexistence and technical trust, not progression density.

---

## 2. First slice — fully specified Codex prompt

See [section 2 verbatim from GPT 5.5 Pro Extended plan]. The Codex-paste-ready block begins below the marker.

-----BEGIN CODEX PROMPT-----

# Slice 0.7a — Ambient Reaction Layer

## Goal

Add a derived ambient reaction layer on top of the existing Slice 0.7 village visual system. Do **not** add a new progression system, save field, economy primitive, prestige layer, BigNumber library, OS notification surface, or content expansion.

The existing repo already has durable milestone visuals through:

* `src/village/visualTypes.ts:8-161`
* `src/village/visualSelectors.ts:17-151`
* `src/village/visualState.ts:43-303`
* `src/village/visualAssetManifest.ts:18-72`
* `src/phaser/village/VillageVisualReactionController.ts:1-302`
* `src/village/VillageScene.ts:176-427`

This slice adds **six transient, derived ambient cues** between existing milestones:

1. `greenhouseNearCap`
2. `workshopConversionReady`
3. `gateRouteReady`
4. `crewAlmostHome`
5. `miriObjectiveChanged`
6. `projectBuildReady`

## Retention lever from teardown

The teardown estimates the current first-prestige village surface at roughly **4.6–6.4 major home-scene reactions/hr**. It recommends inserting **at least 4–6 ambient passive reactions between existing milestones** rather than inventing new systems.

This slice's quantitative target is:

* `firstRunVisibleReactionEventsPerHour >= 8.0`
* measured by extending `createVillageVisualSimTracker` in `src/sim/balanceSimulation.ts:477-520`
* where a visible reaction event is either:

  * a non-ambient visual transition already emitted by `getVillageVisualTransitionKeys`, or
  * a new `ambientCue:*` transition emitted by this slice.

## Success criteria

* Fresh save visual state remains clean: no ambient cue active, no extra active assets beyond the existing baseline in `src/village/visualState.test.ts:20-41`.
* Ambient cues are derived from `GameState` only and are never serialized.
* `getVillageVisualTransitionKeys` emits `ambientCue:*` keys on false→true cue transitions, and emits `ambientCue:miriObjectiveChanged` when the derived objective id changes.
* Phaser draws short non-blocking cue bursts from the existing reaction controller.
* Cue bursts are suppressed while modal ceremonies/offline/new-game confirmation are open.
* Reduced motion disables cue bursts/tweens but preserves static durable milestone visuals.
* Balance sim reports first-run visible reaction density and meets the `>= 8.0/hr` target.
* No changes to `src/sim/core.ts`, `src/sim/save.ts`, `src/content/*`, `desktop/src/main.ts`, or `src/ui/desktopBridge.ts` in this slice.

---

## Files modified

Modify only these files:

1. `src/village/visualTypes.ts`
2. `src/village/visualSelectors.ts`
3. `src/village/visualAssetManifest.ts`
4. `src/village/visualState.ts`
5. `src/phaser/village/VillageVisualReactionController.ts`
6. `src/village/VillageScene.ts`
7. `src/village/PhaserVillage.tsx`
8. `src/App.tsx`
9. `src/App.css`
10. `src/village/visualState.test.ts`
11. `src/phaser/village/VillageVisualReactionController.test.ts`
12. `src/sim/balanceSimulation.ts`
13. `src/sim/balanceSimulation.test.ts`
14. `docs/archive/QA_0.7_MAKE_HOME_REACT.md`

## Files read but not modified

Read these for grounding, but do not modify them in this slice:

1. `docs/research/RETENTION_TEARDOWN_2026_05.md`
2. `docs/PHASE_1_PLAN.md`
3. `docs/STEAM_VISION.md`
4. `src/sim/core.ts`
5. `src/sim/save.ts`
6. `src/sim/objectives.ts`
7. `src/sim/finiteCap.ts`
8. `src/content/villageProjects.ts`
9. `src/content/expeditionRoutes.ts`
10. `src/content/prestige.ts`
11. `src/content/signalArchive.ts`
12. `src/ui/gameController.ts`
13. `src/ui/desktopBridge.ts`
14. `desktop/src/main.ts`

---

## Behavior changes

### 1. Extend visual types with ambient cue state

**File:** `src/village/visualTypes.ts:8-161`

Current behavior:

* Visual keys cover projects, routes, seals, primers, prestige, and assets.
* `VillageTransitionKey` has no ambient-cue family.
* `VillageVisualState` has no derived ambient cue surface.

Target behavior:

* Add a new `VillageAmbientCueVisualKey` union.
* Add cue-state and cue-asset mapping types.
* Extend `VillageTransitionKey`.
* Extend `VillageAmbientVisualState`.
* Extend `VillageVisualMilestoneSnapshot`.
* Extend `VillageVisualState`.

Add this type shape inline near the existing key unions:

```ts
export type VillageAmbientCueVisualKey =
  | "greenhouseNearCap"
  | "workshopConversionReady"
  | "gateRouteReady"
  | "crewAlmostHome"
  | "miriObjectiveChanged"
  | "projectBuildReady";

export type VillageAmbientCueIntensity = "low" | "medium" | "high";

export interface VillageAmbientCueVisualState {
  readonly active: boolean;
  readonly cueKey: VillageAmbientCueVisualKey;
  readonly assetId: VillageAssetId;
  readonly sourceLabel: string;
  readonly intensity: VillageAmbientCueIntensity;
}
```

Extend `VillageAssetId` with these exact IDs:

```ts
| "particle_greenhouse_overgrowth_glimmer"
| "particle_workshop_conversion_sparks"
| "ambient_loop_gate_route_ready_flicker"
| "particle_crew_homecoming_pennant"
| "particle_miri_objective_wave"
| "particle_project_board_ready_pulse"
```

Extend `VillageTransitionKey`:

```ts
| `ambientCue:${VillageAmbientCueVisualKey}`
```

Extend `VillageAmbientVisualState`:

```ts
readonly activeCueKeys: readonly VillageAmbientCueVisualKey[];
readonly objectiveId: string | null;
```

Extend `VillageVisualMilestoneSnapshot`:

```ts
readonly ambientCueKeys: readonly VillageAmbientCueVisualKey[];
```

Extend `VillageVisualState`:

```ts
readonly ambientCues: Readonly<Record<VillageAmbientCueVisualKey, VillageAmbientCueVisualState>>;
readonly activeAmbientCueKeys: readonly VillageAmbientCueVisualKey[];
readonly activeAmbientCueCount: number;
```

Do not change `visualVersion`; keep `visualVersion: 1` because this is derived state and not saved.

---

### 2. Add cue selectors and asset mapping

**File:** `src/village/visualSelectors.ts:17-151`

Current behavior:

* Selectors map project, route, seal, primer keys, and durable asset groups.
* There is no ambient-cue selector map.

Target behavior:

* Add `AMBIENT_CUE_VISUAL_KEYS`.
* Add `AMBIENT_CUE_ASSETS`.
* Do not alter existing project/route/seal/primer selector behavior.

Add below `PRIMER_VISUAL_KEYS_BY_ORDER`:

```ts
export const AMBIENT_CUE_VISUAL_KEYS = {
  greenhouseNearCap: "greenhouseNearCap",
  workshopConversionReady: "workshopConversionReady",
  gateRouteReady: "gateRouteReady",
  crewAlmostHome: "crewAlmostHome",
  miriObjectiveChanged: "miriObjectiveChanged",
  projectBuildReady: "projectBuildReady"
} as const;
```

Add below `PROJECT_ASSETS` or after `ROUTE_MARKER_ASSETS`:

```ts
export const AMBIENT_CUE_ASSETS: Record<VillageAmbientCueVisualKey, VillageAssetId> = {
  greenhouseNearCap: "particle_greenhouse_overgrowth_glimmer",
  workshopConversionReady: "particle_workshop_conversion_sparks",
  gateRouteReady: "ambient_loop_gate_route_ready_flicker",
  crewAlmostHome: "particle_crew_homecoming_pennant",
  miriObjectiveChanged: "particle_miri_objective_wave",
  projectBuildReady: "particle_project_board_ready_pulse"
};
```

Import `VillageAmbientCueVisualKey` from `./visualTypes`.

---

### 3. Add manifest entries for ambient cue fallback assets

**File:** `src/village/visualAssetManifest.ts:18-72`

Current behavior:

* Manifest has entries for durable project/route/seal/prestige assets.
* Path `"new"` fallback assets are rendered as vectors and not loaded as textures.

Target behavior:

* Add six new manifest entries.
* Use path `"new"` for all six.
* Use existing fallback kinds only.
* Do not add generated PNG requirements.

Add these entries to `entries`:

```ts
["particle_greenhouse_overgrowth_glimmer", "particle", "new", "vector_particle", 246, 184, 1, 0.68],
["particle_workshop_conversion_sparks", "particle", "new", "vector_particle", 714, 214, 1, 0.7],
["ambient_loop_gate_route_ready_flicker", "ambient_loop", "new", "vector_glow", 480, 326, 1, 0.58],
["particle_crew_homecoming_pennant", "particle", "new", "vector_marker", 392, 352, 1, 0.72],
["particle_miri_objective_wave", "particle", "new", "vector_particle", 566, 330, 1, 0.66],
["particle_project_board_ready_pulse", "particle", "new", "vector_glow", 536, 196, 1, 0.7]
```

The Miri cue anchor uses `MIRI_NPC_ANCHOR.x = 566` from `src/village/sceneDimensions.ts:1-5` and offsets `y` upward from `358` to `330`.

---

### 4. Derive ambient cues in visual state

**File:** `src/village/visualState.ts:1-303`

Current behavior:

* `getVillageVisualState` derives durable projects/routes/seals/primers/prestige and active assets.
* It does not represent near-cap resources, conversion readiness, route readiness, final-seconds expedition state, Miri objective changes, or project affordability as visual state.

Target behavior:

* Import:

  * `PROJECT_ORDER` from `../sim/balance`
  * `canCompleteVillageProject`, `canStartExpedition`, `getMaxBiomassToPartsBatches`, `getMaxPartsToSuppliesBatches`, `getRunObjective` from `../sim/core`
  * `isResourceAtCap` from `../sim/finiteCap`
  * `AMBIENT_CUE_ASSETS`, `AMBIENT_CUE_VISUAL_KEYS` from `./visualSelectors`
  * `VillageAmbientCueVisualKey`, `VillageAmbientCueVisualState` from `./visualTypes`
* Add a helper `getAmbientCueVisualStates(state: GameState): Record<VillageAmbientCueVisualKey, VillageAmbientCueVisualState>`.
* Add a helper `getActiveAmbientCueKeys(cues): VillageAmbientCueVisualKey[]`.
* Add a helper `getObjectiveIdForAmbientCue(state: GameState): string | null`.
* Add cue assets to `activeAssetIds` only when their cue state is active.
* Keep `miriObjectiveChanged.active` false in the snapshot; it is transition-only and fires when `objectiveId` changes between states.

Cue derivation rules:

```ts
greenhouseNearCap.active =
  isResourceAtCap("biomass", state.resources.biomass, 0.85);

workshopConversionReady.active =
  getMaxBiomassToPartsBatches(state) > 0 ||
  getMaxPartsToSuppliesBatches(state) > 0;

gateRouteReady.active =
  Boolean(objective.targetRouteId && canStartExpedition(state, objective.targetRouteId));

crewAlmostHome.active =
  state.expedition.active &&
  state.expedition.remainingMs > 0 &&
  state.expedition.remainingMs <= 10_000;

projectBuildReady.active =
  PROJECT_ORDER.some((projectId) => canCompleteVillageProject(state, projectId));

miriObjectiveChanged.active = false;
```

Use these source labels and intensities:

```ts
greenhouseNearCap: {
  sourceLabel: "Glowhouse near capacity",
  intensity: "medium"
}

workshopConversionReady: {
  sourceLabel: "Solder Nook ready",
  intensity: "low"
}

gateRouteReady: {
  sourceLabel: "Lantern Gate ready",
  intensity: "medium"
}

crewAlmostHome: {
  sourceLabel: "Crew almost home",
  intensity: "high"
}

miriObjectiveChanged: {
  sourceLabel: "Miri noticed the next step",
  intensity: "low"
}

projectBuildReady: {
  sourceLabel: "Project Board ready",
  intensity: "high"
}
```

Hash behavior:

* Include active ambient cue keys in the visual hash.
* Include `objectiveId` in the visual hash so Miri/objective shifts are detectable.
* Do **not** include numeric timers, resource amounts, `remainingMs`, or `totalElapsedMs` in the hash.

Transition behavior:

**File:** `src/village/visualState.ts:217-240`

Current behavior:

* `getVillageVisualTransitionKeys` emits project, route, seal, primer, prestige, and asset transitions.

Target behavior:

* Emit `ambientCue:${key}` when:

  * `before.ambientCues[key].active === false`
  * `after.ambientCues[key].active === true`
* Emit `ambientCue:miriObjectiveChanged` when:

  * `before.ambience.objectiveId !== after.ambience.objectiveId`
  * `after.ambience.objectiveId !== null`
* Do not emit `ambientCue:miriObjectiveChanged` on the first render where `before` is absent; only transition comparisons should fire it.

Description behavior:

**File:** `src/village/visualState.ts:247-258`

Current behavior:

* `describeVillageVisualState` reports projects/routes/seals/primers/prestige/assets/hash.

Target behavior:

* Append `ambientCues=${visual.activeAmbientCueKeys.join("|") || "none"}`.
* Keep existing description content intact.

Save behavior:

* Do not touch `src/sim/save.ts`.
* Extend the existing save test in `src/village/visualState.test.ts:251-257` to assert serialized save does not contain:

  * `"ambientCues"`
  * `"activeAmbientCueKeys"`
  * `"greenhouseNearCap"`
  * `"ambientCue"`

---

### 5. Add Phaser cue bursts and suppression

**File:** `src/phaser/village/VillageVisualReactionController.ts:1-302`

Current behavior:

* Controller draws active assets and lightly tweens the graphics layer when the visual hash changes.
* There is no explicit ambient cue burst handling.
* There is no modal suppression input.

Target behavior:

* Extend `VillageVisualReactionController` interface:

```ts
setAmbientCuesSuppressed(suppressed: boolean): void;
```

* Add a private field:

```ts
private ambientCuesSuppressed = false;
```

* Implement:

```ts
setAmbientCuesSuppressed(suppressed: boolean): void {
  this.ambientCuesSuppressed = suppressed;
}
```

* Add a cue duration map:

```ts
const AMBIENT_CUE_DURATIONS_MS = {
  greenhouseNearCap: 1800,
  workshopConversionReady: 1500,
  gateRouteReady: 1800,
  crewAlmostHome: 2200,
  miriObjectiveChanged: 1500,
  projectBuildReady: 1800
} as const;
```

* Add a private method:

```ts
private playAmbientCueBursts(
  visual: VillageVisualState,
  transitionKeys: readonly VillageTransitionKey[]
): void
```

* Call `playAmbientCueBursts` at the end of `applyVisualState`, after `this.draw(next, transitionKeys)` and after the existing hash-change tween gate.

Suppression rules:

* Do not play cue bursts when `this.options.reducedMotion === true`.
* Do not play cue bursts when `this.ambientCuesSuppressed === true`.
* Suppression affects only transient bursts/tweens; durable active assets still draw from `visual.activeAssetIds`.

Visual hook behavior:

* `ambientCue:greenhouseNearCap`

  * Use asset `particle_greenhouse_overgrowth_glimmer`.
  * Draw near Glowhouse at manifest anchor `(246, 184)`.
  * Use existing `drawParticle` plus one soft glow circle.
  * Duration: 1800ms.

* `ambientCue:workshopConversionReady`

  * Use asset `particle_workshop_conversion_sparks`.
  * Draw near Solder Nook at `(714, 214)`.
  * Use existing `drawParticle`.
  * Duration: 1500ms.

* `ambientCue:gateRouteReady`

  * Use asset `ambient_loop_gate_route_ready_flicker`.
  * Draw near Lantern Gate beacon at `(480, 326)`.
  * Use existing `drawGlow`.
  * Duration: 1800ms.

* `ambientCue:crewAlmostHome`

  * Use asset `particle_crew_homecoming_pennant`.
  * Draw by return marker/gate at `(392, 352)`.
  * Use existing `drawMarker`.
  * Duration: 2200ms.

* `ambientCue:miriObjectiveChanged`

  * Use asset `particle_miri_objective_wave`.
  * Draw near Miri at `(566, 330)`.
  * Use existing `drawParticle`.
  * Duration: 1500ms.

* `ambientCue:projectBuildReady`

  * Use asset `particle_project_board_ready_pulse`.
  * Draw near Project Board indicator at `(536, 196)`.
  * Use existing `drawGlow`.
  * Duration: 1800ms.

Implementation requirement:

* Do not create image assets.
* Do not create looping animations that persist beyond duration.
* Use `scene.tweens.add` and/or `scene.time.delayedCall` only inside the controller.
* Destroy any cue graphics/container in `destroy()`.

---

### 6. Pass suppression from React/App to Phaser

**File:** `src/village/PhaserVillage.tsx:8-72`

Current behavior:

* Props are `visualState`, `onVisitBuilding`, `onTalkToNpc`, `mode`.
* The component forwards visual state through `sceneRef.current?.setVisualState(visualState)`.

Target behavior:

* Add prop:

```ts
ambientCuesSuppressed?: boolean;
```

* Default it to `false`.
* Add an effect:

```ts
useEffect(() => {
  sceneRef.current?.setAmbientCuesSuppressed(ambientCuesSuppressed);
}, [ambientCuesSuppressed]);
```

* Do not change Phaser render flags in this slice:

  * keep `pixelArt: true`
  * keep `roundPixels: true`
  * keep existing `render` settings

**File:** `src/village/VillageScene.ts:176-305`

Current behavior:

* `VillageScene` stores `reactionController`.
* `setVisualState` forwards state into the controller.

Target behavior:

* Add class field:

```ts
private ambientCuesSuppressed = false;
```

* Add method:

```ts
setAmbientCuesSuppressed(suppressed: boolean) {
  this.ambientCuesSuppressed = suppressed;
  this.reactionController?.setAmbientCuesSuppressed(suppressed);
}
```

* In `create()`, after creating `reactionController`, call:

```ts
this.reactionController.setAmbientCuesSuppressed(this.ambientCuesSuppressed);
```

**File:** `src/App.tsx:185-239` and `src/App.tsx:397-416`

Current behavior:

* App tracks `newGameConfirmOpen`, `settingsOpen`, and `majorExpeditionCeremony`.
* App renders `OfflineReportModal` from `game.offlineReport`.
* PhaserVillage does not know when modals are open.

Target behavior:

* Compute before rendering `PhaserVillage`:

```ts
const ambientCuesSuppressed = Boolean(
  majorExpeditionCeremony ||
  game.offlineReport ||
  newGameConfirmOpen
);
```

* Pass it to Phaser:

```tsx
<PhaserVillage
  mode="strip"
  visualState={villageVisualState}
  ambientCuesSuppressed={ambientCuesSuppressed}
  onVisitBuilding={controller.visitBuilding}
  onTalkToNpc={controller.talkToMiri}
/>
```

Do not suppress for `settingsOpen`; the small settings popover is not a ceremony/modal beat.

---

### 7. Add subtle in-strip visual affordances for active cues

**File:** `src/App.tsx:711-843`

Current behavior:

* `Quickbar` shows a badge for affordable project-board items.
* `StatusDock` shows active expedition/idle art, reaction badges, and feed.
* CSS classes do not reflect ambient cues.

Target behavior:

* In `StatusDock`, add classes based on `visualState.activeAmbientCueKeys`.

For the root status dock:

```tsx
const ambientCueClassNames = visualState.activeAmbientCueKeys.map(
  (cueKey) => `ambient-cue-${cueKey}`
);
```

Apply to:

```tsx
<aside className={["status-dock", ...ambientCueClassNames].join(" ")}>
```

* In the expedition dock card, add `cue-crew-almost-home` when `visualState.ambientCues.crewAlmostHome.active`.

* In `Quickbar`, for the `project_board` button, add `reaction-ready` when `projectBoardBadgeCount > 0`. This reuses the existing badge logic and does not add new state.

**File:** `src/App.css:442-628`

Current behavior:

* Quickbar, status dock, dock cards, and reaction badges have static styling.

Target behavior:

Add CSS below the existing quickbar/status/reaction badge rules:

```css
.quickbar button.reaction-ready {
  border-color: rgba(255, 202, 122, 0.54);
  box-shadow:
    0 0 0 1px rgba(255, 202, 122, 0.2),
    0 0 22px rgba(255, 202, 122, 0.12);
}

.status-dock.ambient-cue-gateRouteReady .expedition-dock-card,
.status-dock.ambient-cue-crewAlmostHome .expedition-dock-card {
  border-color: rgba(255, 202, 122, 0.42);
  box-shadow:
    inset 0 1px 0 rgba(255, 202, 122, 0.08),
    0 0 28px rgba(255, 202, 122, 0.1);
}

.status-dock.ambient-cue-workshopConversionReady .reaction-badge-row,
.status-dock.ambient-cue-projectBuildReady .reaction-badge-row {
  filter: drop-shadow(0 0 12px rgba(132, 247, 213, 0.1));
}

@media (prefers-reduced-motion: no-preference) {
  .quickbar button.reaction-ready {
    animation: reaction-ready-breathe 1800ms ease-in-out infinite;
  }
}

@keyframes reaction-ready-breathe {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-1px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .quickbar button.reaction-ready {
    animation: none;
  }
}
```

Do not use pixel-art sprites for these UI cues. Use existing gradients, borders, shadows, and CSS variables only.

---

### 8. Extend project-board and gate reactive drawing from ambient cues

**File:** `src/village/VillageScene.ts:382-427`

Current behavior:

* `drawProjectBoardIndicator` pulses only when `completedProjectCount > 0`.
* `drawLanternGateActivity` pulses only when the Beacon project is completed.

Target behavior:

* In `drawProjectBoardIndicator`, keep the existing completed-project pulse, but also draw a subtle amber/mint pulse when:

```ts
this.visualState.ambientCues.projectBuildReady.active
```

* If `completedProjectCount <= 0` but `projectBuildReady.active` is true, still draw the ready pulse. This fixes the first "project is ready" beat before any completed project exists.

* In `drawLanternGateActivity`, keep the existing beacon behavior, but also draw a smaller gate-ready flicker when:

```ts
this.visualState.ambientCues.gateRouteReady.active
```

* Do not require Beacon completion for the route-ready flicker; the cue is route-readiness, not a permanent beacon upgrade.

* Honor reduced motion indirectly through the controller burst suppression; these existing `updateReactiveVisuals` pulses can continue because they are static per-frame scene affordances. Keep them subtle.

---

## New visual keys / state additions

Use these exact cue keys:

```ts
export type VillageAmbientCueVisualKey =
  | "greenhouseNearCap"
  | "workshopConversionReady"
  | "gateRouteReady"
  | "crewAlmostHome"
  | "miriObjectiveChanged"
  | "projectBuildReady";
```

Use these exact asset IDs:

```ts
"particle_greenhouse_overgrowth_glimmer"
"particle_workshop_conversion_sparks"
"ambient_loop_gate_route_ready_flicker"
"particle_crew_homecoming_pennant"
"particle_miri_objective_wave"
"particle_project_board_ready_pulse"
```

Use these exact transition keys:

```ts
"ambientCue:greenhouseNearCap"
"ambientCue:workshopConversionReady"
"ambientCue:gateRouteReady"
"ambientCue:crewAlmostHome"
"ambientCue:miriObjectiveChanged"
"ambientCue:projectBuildReady"
```

Use these exact `VillageVisualState` additions:

```ts
readonly ambientCues: Readonly<Record<VillageAmbientCueVisualKey, VillageAmbientCueVisualState>>;
readonly activeAmbientCueKeys: readonly VillageAmbientCueVisualKey[];
readonly activeAmbientCueCount: number;
```

Use these exact `VillageAmbientVisualState` additions:

```ts
readonly activeCueKeys: readonly VillageAmbientCueVisualKey[];
readonly objectiveId: string | null;
```

---

## Reaction wiring

1. **`greenhouseNearCap`**

   * Trigger condition: `isResourceAtCap("biomass", state.resources.biomass, 0.85)`.
   * Visual asset: `particle_greenhouse_overgrowth_glimmer`.
   * Visual hook: `PhaserVillageVisualReactionController.playAmbientCueBursts`.
   * Scene anchor: `(246, 184)`.
   * Duration: `1800ms`.
   * Suppression: no burst when reduced motion is true or `ambientCuesSuppressed` is true.
   * Do not fire on fresh save.

2. **`workshopConversionReady`**

   * Trigger condition: `getMaxBiomassToPartsBatches(state) > 0 || getMaxPartsToSuppliesBatches(state) > 0`.
   * Visual asset: `particle_workshop_conversion_sparks`.
   * Visual hook: `PhaserVillageVisualReactionController.playAmbientCueBursts`.
   * Scene anchor: `(714, 214)`.
   * Duration: `1500ms`.
   * Suppression: no burst when reduced motion is true or `ambientCuesSuppressed` is true.

3. **`gateRouteReady`**

   * Trigger condition: `objective.targetRouteId && canStartExpedition(state, objective.targetRouteId)`.
   * Visual asset: `ambient_loop_gate_route_ready_flicker`.
   * Visual hooks:

     * `PhaserVillageVisualReactionController.playAmbientCueBursts`
     * `VillageScene.drawLanternGateActivity`
   * Scene anchor: `(480, 326)`.
   * Duration: `1800ms`.
   * Suppression: no burst when reduced motion is true or `ambientCuesSuppressed` is true.

4. **`crewAlmostHome`**

   * Trigger condition: `state.expedition.active && state.expedition.remainingMs > 0 && state.expedition.remainingMs <= 10_000`.
   * Visual asset: `particle_crew_homecoming_pennant`.
   * Visual hooks:

     * `PhaserVillageVisualReactionController.playAmbientCueBursts`
     * `StatusDock` class `ambient-cue-crewAlmostHome`
   * Scene anchor: `(392, 352)`.
   * Duration: `2200ms`.
   * Suppression: no burst when reduced motion is true or `ambientCuesSuppressed` is true.

5. **`miriObjectiveChanged`**

   * Trigger condition: `before.ambience.objectiveId !== after.ambience.objectiveId && after.ambience.objectiveId !== null`.
   * Visual asset: `particle_miri_objective_wave`.
   * Visual hook: `PhaserVillageVisualReactionController.playAmbientCueBursts`.
   * Scene anchor: `(566, 330)`.
   * Duration: `1500ms`.
   * Suppression: no burst when reduced motion is true or `ambientCuesSuppressed` is true.
   * This cue is transition-only; keep `ambientCues.miriObjectiveChanged.active === false` in snapshots.

6. **`projectBuildReady`**

   * Trigger condition: `PROJECT_ORDER.some((projectId) => canCompleteVillageProject(state, projectId))`.
   * Visual asset: `particle_project_board_ready_pulse`.
   * Visual hooks:

     * `PhaserVillageVisualReactionController.playAmbientCueBursts`
     * `VillageScene.drawProjectBoardIndicator`
     * `Quickbar` class `reaction-ready` on the Project Board button when badge count is positive
   * Scene anchor: `(536, 196)`.
   * Duration: `1800ms`.
   * Suppression: no burst when reduced motion is true or `ambientCuesSuppressed` is true.

---

## QA hooks and automated tests

### `src/village/visualState.test.ts:20-257`

Add tests:

1. Fresh save:

   * `visual.activeAmbientCueKeys` equals `[]`.
   * `visual.activeAmbientCueCount` equals `0`.
   * `visual.ambientCues.miriObjectiveChanged.active` equals `false`.
   * Existing `activeAssetIds` baseline remains exactly:

     * `building_variant_glowhouse_t1`
     * `building_variant_lantern_gate_t1`
     * `building_variant_project_board_t1`
     * `building_variant_solder_nook_t1`
     * `route_marker_r01_rain_puddle_pin`

2. Biomass near cap:

   * Create state with `resources.biomass = RESOURCE_HARD_CAPS.biomass * 0.85`.
   * Assert `greenhouseNearCap.active === true`.
   * Assert `activeAmbientCueKeys` contains `greenhouseNearCap`.
   * Assert `activeAssetIds` contains `particle_greenhouse_overgrowth_glimmer`.
   * Assert transition from fresh contains `ambientCue:greenhouseNearCap`.

3. Workshop conversion ready:

   * Create state with enough biomass for at least one part conversion.
   * Assert `workshopConversionReady.active === true`.
   * Assert transition key `ambientCue:workshopConversionReady`.

4. Gate route ready:

   * Create state with enough supplies to start the current objective route.
   * Assert `gateRouteReady.active === true`.
   * Assert transition key `ambientCue:gateRouteReady`.

5. Crew almost home:

   * Create active expedition state with `remainingMs = 10_000`.
   * Assert `crewAlmostHome.active === true`.
   * Create active expedition state with `remainingMs = 10_001`.
   * Assert `crewAlmostHome.active === false`.

6. Project build ready:

   * Create state with resources satisfying `patch-glowhouse-skylights` after first Market Alley completion.
   * Assert `projectBuildReady.active === true`.
   * Assert transition key `ambientCue:projectBuildReady`.

7. Miri objective changed:

   * Compare two visual states where `ambience.objectiveId` differs.
   * Assert transition key `ambientCue:miriObjectiveChanged`.
   * Assert `miriObjectiveChanged.active === false` in both snapshots.

8. Save payload:

   * Extend existing serialization test to assert save JSON does not contain:

     * `ambientCues`
     * `activeAmbientCueKeys`
     * `greenhouseNearCap`
     * `ambientCue`

### `src/phaser/village/VillageVisualReactionController.test.ts:29-374`

Add tests:

1. Manifest coverage:

   * Assert all six ambient cue asset IDs exist in `VILLAGE_VISUAL_ASSET_MANIFEST`.
   * Assert all six have `path === "new"`.

2. Texture registration:

   * Assert path `"new"` cue assets are not loaded by `registerManifestTextures`, matching the existing route-marker fallback pattern.

3. Transition handling:

   * Construct before/after visual states with `activeAmbientCueKeys`.
   * Assert `getVillageVisualTransitionKeys` emits the expected `ambientCue:*` key.

4. Suppression:

   * Create controller with `reducedMotion: false`.
   * Call `setAmbientCuesSuppressed(true)`.
   * Apply a visual state with an ambient cue transition.
   * Assert no cue burst tween/delayed cleanup is scheduled.
   * Durable draw still occurs.

5. Reduced motion:

   * Create controller with `reducedMotion: true`.
   * Apply a visual state with an ambient cue transition.
   * Assert no cue burst tween/delayed cleanup is scheduled.

Update `createMockScene` to include:

```ts
time: {
  delayedCall: vi.fn()
}
```

### `src/sim/balanceSimulation.ts:273-282` and `src/sim/balanceSimulation.ts:477-520`

Current behavior:

* `VillageVisualSimReport` tracks hashes and active asset count only.

Target behavior:

Extend `VillageVisualSimReport` with:

```ts
readonly ambientCueActivationCount: number;
readonly firstRunAmbientCueActivationCount: number;
readonly firstRunVisibleReactionEventCount: number;
readonly firstRunVisibleReactionEventsPerHour: number;
readonly firstAmbientCueAtSeconds: number | null;
readonly uniqueAmbientCueKeys: readonly string[];
```

Update `createVillageVisualSimTracker`:

* Keep `previousVisual: VillageVisualState | null`.
* On each `observe`, call `getVillageVisualTransitionKeys(previousVisual, visual)` when `previousVisual` exists.
* Count ambient cue activations from transition keys beginning with `ambientCue:`.
* Count one non-ambient visible event per frame when the transition list contains any non-ambient transition key.
* Count first-run events only while `state.prestige.runs === 0`.
* Compute `firstRunVisibleReactionEventsPerHour` as:

```ts
firstRunVisibleReactionEventCount / Math.max(1 / 60, firstRunObservedSeconds / 3600)
```

Do not double-count multiple asset keys from the same durable milestone frame as separate non-ambient reactions. One frame with `project:skylights` and `asset:building_overlay_skylights_roof_glow` counts as one non-ambient visible event.

Update `formatBalanceSimulationReport` around `src/sim/balanceSimulation.ts:411-475` so the "Village visual state" section prints:

* ambient cue activations
* first-run visible reaction events/hr
* unique ambient cue keys

### `src/sim/balanceSimulation.test.ts:8-239`

Add assertions to the existing first-prestige test:

```ts
expect(result.villageVisualState.firstRunVisibleReactionEventsPerHour)
  .toBeGreaterThanOrEqual(8);

expect(result.villageVisualState.firstRunAmbientCueActivationCount)
  .toBeGreaterThanOrEqual(4);

expect(result.villageVisualState.uniqueAmbientCueKeys).toEqual(
  expect.arrayContaining([
    "workshopConversionReady",
    "gateRouteReady",
    "crewAlmostHome",
    "miriObjectiveChanged",
    "projectBuildReady"
  ])
);
```

Do not require `greenhouseNearCap` in the first-run sim; the biomass hard cap is intentionally high in `src/sim/finiteCap.ts:3-11`.

---

## Acceptance criteria

* `npx vitest run src/village/visualState.test.ts src/phaser/village/VillageVisualReactionController.test.ts src/sim/balanceSimulation.test.ts` passes.
* Fresh save has `activeAmbientCueCount === 0`.
* Fresh save `activeAssetIds` baseline remains unchanged.
* Each of the six new cue keys exists in `VillageAmbientCueVisualKey`.
* Each of the six new asset IDs exists in `VillageAssetId`.
* Each of the six new asset IDs has manifest coverage.
* `registerManifestTextures` does not try to load any of the six path `"new"` cue assets.
* `getVillageVisualTransitionKeys` emits `ambientCue:*` transitions for cue activation.
* `miriObjectiveChanged` fires only on objective id changes, not as an always-active snapshot cue.
* Modal suppression stops transient bursts while:

  * Major Expedition ceremony modal is open.
  * Offline report modal is open.
  * New game confirmation modal is open.
* Reduced motion stops transient bursts/tweens.
* Durable milestone visuals still draw while ambient bursts are suppressed.
* `result.villageVisualState.firstRunVisibleReactionEventsPerHour >= 8.0` in the representative balance simulation.
* `result.villageVisualState.firstRunAmbientCueActivationCount >= 4` in the representative balance simulation.
* Serialized save JSON contains no derived visual cue fields.
* No save version bump.
* No economy balance change.
* No new content IDs.
* No desktop bridge or Electron notification changes.

---

## Out of scope

Do not touch these in Slice 0.7a:

* No audio cues. Slice 0.8 owns audio.
* No OS notifications or desktop toasts.
* No in-strip cadence scheduler. Slice 0.12a owns scheduling.
* No offline catch-up changes.
* No changes to `advanceGame`, `applyOfflineProgress`, or save migration.
* No BigNumber, `break_eternity`, suffix escalation, or exponential reset.
* No new prestige layer.
* No new route, project, archive record, Rainline Condition, Memory Primer, Watershed Seal, ResourceId, or building.
* No final generated art requirement.
* No global Phaser render-flag change in `src/village/PhaserVillage.tsx:33-49`.
* No changes to `desktop/src/main.ts`.
* No changes to `src/ui/desktopBridge.ts`.

---

## Manual test plan

1. Fresh save:

   * Start a new game.
   * Verify the village has no ambient cue overlays.
   * Verify baseline durable route01 marker still appears.

2. Workshop ready cue:

   * Let biomass reach one conversion.
   * Verify a subtle Solder Nook spark cue appears once.
   * Verify it does not repeat every second while the condition remains continuously true.

3. Gate ready cue:

   * Pack enough supplies for the current objective route.
   * Verify the Lantern Gate flicker appears.
   * Verify no expedition starts automatically.

4. Crew almost home cue:

   * Start a route.
   * Watch the last 10 seconds.
   * Verify a short homecoming/pennant cue appears.
   * Verify it does not block input.

5. Project ready cue:

   * Reach resources for the first buildable project.
   * Verify Project Board quickbar badge still appears.
   * Verify Project Board visual pulse appears even before any project has been completed.

6. Miri objective changed cue:

   * Advance through onboarding objective changes.
   * Verify a small Miri-area cue appears when the objective changes.
   * Verify it does not appear on the initial render.

7. Modal suppression:

   * Open Major Expedition ceremony modal.
   * While modal is open, advance into a cue-triggering state.
   * Verify no new transient cue burst plays under the modal.
   * Close modal and verify durable visual state remains correct.

8. Offline report suppression:

   * Load a save with an offline report.
   * Verify ambient bursts are suppressed while the report modal is visible.
   * Dismiss report and verify normal visual state resumes.

9. Reduced motion:

   * Enable `prefers-reduced-motion: reduce`.
   * Verify durable static visuals still appear.
   * Verify cue bursts/tweens do not play.

10. Balance sim:

* Run the targeted Vitest command.
* Confirm `firstRunVisibleReactionEventsPerHour >= 8.0`.

-----END CODEX PROMPT-----

---

## 3. Subsequent slices — scoped outlines

### Slice 0.7b — archive/condition visual key binding

**Goal + retention lever:** Make existing Signal Archive and Rainline Conditions home-visible before expanding them. Pulls post-prestige attachment and collection legibility.

**Files to modify:**

* `src/village/visualTypes.ts`
* `src/village/visualSelectors.ts`
* `src/village/visualAssetManifest.ts`
* `src/village/visualState.ts`
* `src/phaser/village/VillageVisualReactionController.ts`
* `src/village/VillageScene.ts`
* `src/App.tsx`
* `src/App.css`
* `src/village/visualState.test.ts`
* `src/phaser/village/VillageVisualReactionController.test.ts`
* `src/sim/balanceSimulation.ts`
* `docs/archive/QA_0.7_MAKE_HOME_REACT.md`

**Key behavior changes:**

* Add `VillageArchiveVisualKey = "archive01" | "archive02" | "archive03" | "archive04"`.
* Add `VillageConditionVisualKey = "condition01"`.
* Add transition families `archive:${VillageArchiveVisualKey}` and `condition:${VillageConditionVisualKey}`.
* Derive archive visuals from `state.prestige.signalArchive.purchasedRecordIds`.
* Derive condition visuals from `activeConditionId` and `completedConditionIds`.
* Add fallback assets for archive shelves/pins and Switchyard Blackout lighting/particles.
* Add archive/condition counts to `describeVillageVisualState`.
* Keep all state derived; no save migration.

**Acceptance criteria:**

* Existing 4 archive records and 1 Rainline condition have first-class visual keys.
* Purchased archive records survive according to existing authoritative sim state.
* Active/completed condition visual states are distinct.
* Visual state hash and transition keys change on archive purchase and condition start/complete.
* Serialized save contains no derived visual fields.

**Open questions before full prompt:**

* Should completed Rainline Conditions be permanent visual marks, or only visible while active/current generation?
* Should archive records appear as separate pins on the Project Board, shelves near Solder Nook, or gate-map annotations?
* Should `condition01` change lighting mode, active particles, or both?

---

### Offline catch-up segmented iteration

**Goal + retention lever:** Replace collapsed closed-app catch-up with segmented event-aware iteration. Pulls return trust and reduces "I closed the companion, so I lost the loop" friction.

**Files to modify:**

* `src/sim/core.ts`
* `src/sim/save.ts` only if tests require deserialize expectations; do not alter migration shape.
* `src/sim/balanceSimulation.ts`
* `src/sim/balanceSimulation.test.ts`
* likely existing save/offline tests if present
* `docs/workstreams/QA_OFFLINE_*` or add a new QA doc only if the repo already has an offline QA doc pattern

**Key behavior changes:**

* Replace single `advanceGame(state, elapsedMs, { capOffline: true })` in `applyOfflineProgress` with segmented iteration.
* Segment at expedition completion boundaries and a safe max step such as existing balance-sim `STEP_MS = 10_000`.
* Preserve `OFFLINE_CAP_MS`.
* Count every expedition completed during offline catch-up.
* Allow existing automation/auto-repeat to chain only when already enabled by authoritative state.
* Offline report summary shows `+N expeditions returned`.
* Resource caps still use `RESOURCE_HARD_CAPS`.

**Acceptance criteria:**

* Eight-hour offline with active short route and eligible auto-repeat completes more than one route.
* Eight-hour offline without auto-repeat still completes at most the already-active route and resource production.
* Offline report `expeditionsCompleted` matches actual route completion delta.
* No resource exceeds finite caps.
* Existing save deserialize flow remains backward compatible.

**Open questions before full prompt:**

* Should offline segmented iteration auto-start routes only when `automation.autoRepeatRouteId` is set, or also when the current objective is dispatchable?
* Should the offline report list route names/counts, or keep only total expedition count for this slice?
* Should very long offline absences cap at the current `OFFLINE_CAP_MS` exactly, or include a "capped but simulated in segments" note?

---

### Slice 0.8 — audio first pass

**Goal + retention lever:** Add a coherent rainline audio identity that reinforces visible state. Pulls comfort, emotional punctuation, and "alive while present" feel.

**Files to modify:**

* `src/App.tsx`
* `src/App.css`
* `src/village/PhaserVillage.tsx`
* `src/village/VillageScene.ts`
* `src/phaser/village/VillageVisualReactionController.ts`
* likely new or existing audio manifest path if already present; otherwise keep manifest in an existing UI/audio file chosen by repo pattern
* tests for manifest/fallback silence
* `docs/workstreams/QA_0.8_AUDIO.md`

**Key behavior changes:**

* Add ambient rain/electrical bed with mute/volume controls.
* Add SFX hooks for project complete, route unlock, expedition depart/return, prestige, seal/primer/archive, condition, ambient cues.
* Use fallback silence when files are missing.
* Reduced motion does not automatically mute audio; user mute does.
* No gameplay mechanics change.

**Acceptance criteria:**

* Audio loads without failing tests when files are missing.
* Mute persists if settings persistence already exists; otherwise stays runtime-only with no save migration.
* Major milestones have one-shot punctuation.
* Ambient loop does not stack on hot reload.

**Open questions before full prompt:**

* Should 0.8 include generated audio files, or only code/manifest/fallback hooks?
* Should audio default on, muted, or very low volume for desktop companion mode?
* Is there an existing settings persistence pattern, or should audio controls remain runtime-only until a settings slice?

---

### Slice 0.9 — finite-cap formatting and guardrails

**Goal + retention lever:** Make the finite-cap identity explicit and legible. Pulls trust and prevents number-scale drift before content expansion.

**Files to modify:**

* `src/sim/finiteCap.ts`
* `src/ui/format.ts`
* `src/App.tsx`
* `src/App.css`
* `src/sim/balanceSimulation.ts`
* `src/sim/balanceSimulation.test.ts`
* formatting tests if present
* `docs/research/FORK_RESOLUTION_BIGNUMBER.md` only if current doc needs new guardrail wording
* `docs/PHASE_1_PLAN.md` only if slice status is being updated

**Key behavior changes:**

* Centralize `formatResourceAmount`, `formatRate`, and duration formatting usage.
* Add cap-aware copy for "village capacity reached."
* Add high-value serialization tests.
* Add simulator assertions that representative runs stay below hard caps.
* Do not add BigNumber or suffix escalation.

**Acceptance criteria:**

* No resource format uses scientific notation in normal finite-cap ranges.
* Values clamp safely at `RESOURCE_HARD_CAPS`.
* Balance sim reports finite-cap headroom and no cap hits in representative windows.
* No save migration unless required by existing save-version discipline.

**Open questions before full prompt:**

* Should capped resources block production silently, show feed lines, or only show metric hints?
* Are cap values in `RESOURCE_HARD_CAPS` final for EA vertical slice, or only guardrails?

---

### Slice 0.10 — earned automation UI

**Goal + retention lever:** Make existing automation feel earned and cozy, not hidden or parallel. Pulls comfort, reduces babysitting, and supports later offline chaining.

**Files to modify:**

* `src/App.tsx`
* `src/App.css`
* `src/ui/RememberedRoutinesPanel.tsx`
* `src/ui/gameController.ts`
* `src/sim/automation.ts`
* `src/sim/core.ts` only if UI needs exported selectors already missing
* automation tests
* `src/sim/balanceSimulation.test.ts`

**Key behavior changes:**

* Expose existing routines as "Remembered Routines" or "Village Routines."
* Show lock reason, earned reason, toggle, and preview.
* Keep automation constrained by existing sim rules.
* Do not add new automation actions.
* Save/load toggles through existing automation state.

**Acceptance criteria:**

* Locked routines cannot be toggled.
* Earned routines survive save/load.
* Routine UI copy explains why the village can remember the action.
* Balance sim outcomes remain independent of onboarding-dismissed flag.
* No new automation economy.

**Open questions before full prompt:**

* Preferred label: "Remembered Routines" or "Village Routines"?
* Should the routine UI live in Solder Nook only, Prestige/Memory panel, or both?
* Should auto-repeat route controls stay in Expedition Gate or move into the routine panel?

---

### Slice 0.11 — collection expansion 22→31 with reactions baked in

**Goal + retention lever:** Expand collection-like slots from 22 to at least 31 inside existing systems and make at least 8 new slots home-visible. Pulls D7/D30 unfinished-edge retention.

**Files to modify:**

* `src/content/villageProjects.ts`
* `src/content/signalArchive.ts`
* `src/sim/types.ts`
* `src/sim/balance.ts`
* `src/sim/projects.ts`
* `src/sim/signalArchive.ts`
* `src/sim/save.ts`
* `src/sim/objectives.ts`
* `src/village/visualTypes.ts`
* `src/village/visualSelectors.ts`
* `src/village/visualAssetManifest.ts`
* `src/village/visualState.ts`
* `src/phaser/village/VillageVisualReactionController.ts`
* `src/sim/balanceSimulation.ts`
* related tests and QA docs

**Key behavior changes:**

* Expand `SIGNAL_ARCHIVE_RECORDS` 4→8.
* Expand `RAINLINE_CONDITION_ORDER` 1→3.
* Expand `PROJECT_ORDER` 5→8.
* Add visual keys/assets for all new projects and at least 5 of the new archive/condition slots.
* Update save normalization switches for new authoritative IDs.
* Update objectives so new archive/condition/project entries are discoverable.
* Keep first prestige within 60–120 minutes and design window 75–105 minutes unless explicitly retuned.

**Acceptance criteria:**

* Collection-like slot count reaches at least 31.
* At least 8 newly added slots have home-visible keys.
* Balance sim first prestige remains within existing test envelope or revised documented envelope.
* First Watershed remains 3–20 hours.
* No new ResourceId, prestige layer, or core primitive.
* No finite-cap violations.

**Open questions before full prompt:**

* Should the +3 projects be early-run, post-first-prestige, or mixed?
* Are archive record names/copy ready, or should Codex draft them in the existing voice?
* Should the two new Rainline Conditions be route constraints, reward constraints, or ceremony constraints?

---

### Slice 0.12a — in-strip cadence scheduler, not OS toasts

**Goal + retention lever:** Add a non-blocking in-strip attention cadence using existing surfaces. Pulls desktop check-in retention without annoyance.

**Files to modify:**

* `src/App.tsx`
* `src/App.css`
* `src/ui/gameController.ts` only if derived status needs controller exposure
* `src/village/visualState.ts` only if scheduler needs extra derived cue labels
* `src/sim/balanceSimulation.ts` only for cadence metrics
* tests for scheduler/suppression
* `docs/workstreams/QA_0.12_IN_STRIP_CADENCE.md`

**Key behavior changes:**

* Add a cadence-managed cue in `StatusDock`, not OS notifications.
* Target one attention-worthy in-strip cue every 30–90 seconds during normal play.
* Use existing objective/status/feed/village visual cues.
* Suppress when ceremony/offline/new-game modals are open.
* Suppress when document hidden or desktop shell indicates noninteractive state, if existing APIs allow it.
* Do not modify `desktopBridge.ts` or `desktop/src/main.ts` for notifications.

**Acceptance criteria:**

* No OS notification API is added.
* Cue cadence stays within 30–90 seconds in representative play.
* No cue opens a modal or steals focus.
* Reduced motion disables animated cadence effects.
* Feed does not spam duplicate messages.

**Open questions before full prompt:**

* Should cadence cues include text copy in the feed, visual-only pulses, or both?
* Should fullscreen suppression wait for the hit-testing/shell slice, since current renderer bridge does not expose fullscreen state?
* Should cadence be disabled by default until settings exist?

---

### Slice 0.12b — Windows hit-testing addon

**Goal + retention lever:** Implement per-region click-through for bottom-strip desktop coexistence. Pulls technical trust and refund-risk reduction.

**Files to modify:**

* `desktop/src/main.ts`
* desktop preload/bridge type files
* native addon files per `docs/research/DESKTOP_HITTEST_RESEARCH_2026_05.md`
* desktop smoke/gauntlet tests
* `docs/research/DESKTOP_HITTEST_GAUNTLET.md`

**Key behavior changes:**

* Windows-first region shaping for the top-level Electron window.
* Rect-set in window-local DIPs.
* Replace-only generation-numbered protocol.
* Keep `<16ms` end-to-end target for 1920×150 strip.
* macOS remains deferred unless launch path changes.

**Acceptance criteria:**

* Windows 11 + Electron 41 gauntlet passes.
* Borderless fullscreen coexistence characterized.
* Compositor-reset behavior characterized.
* No gameplay changes.

**Open questions before full prompt:**

* Is hit-testing still Phase 1 critical path before Steam EA, or can it trail the first retention/content wave?
* Is macOS still explicitly post-EA?
* Which native addon build pipeline is preferred for Codex implementation?

---

## 4. Cross-slice risks and ordering hazards

### VillageVisualState race conditions

`src/village/visualTypes.ts`, `src/village/visualSelectors.ts`, `src/village/visualAssetManifest.ts`, and `src/village/visualState.ts` are shared by 0.7a, 0.7b, and 0.11. Landing those slices in parallel can cause union-type drift, manifest holes, duplicate asset IDs, or missing transition-key tests.

Order hazard: 0.11 content expansion before 0.7b will add more archive/condition content to systems that are already visually silent. That directly worsens the teardown's "mechanically real but emotionally silent" failure mode.

Mitigation: land visual key families in this order:

1. Ambient cue keys.
2. Existing archive/condition keys.
3. New content keys.

Do not add time-varying fields such as `remainingMs`, resource amounts, or `totalElapsedMs` to the visual hash. Use boolean thresholds and stable objective IDs only. Otherwise the hash changes every tick, Phaser reactions fire repeatedly, and the balance sim becomes noisy.

### Balance-sim drift when reaction count changes mid-slice

`createVillageVisualSimTracker` currently counts hash changes, not semantic reaction events (`src/sim/balanceSimulation.ts:477-520`). Adding transient cues to `activeAssetIds` without a separate event counter can double-count a single frame as multiple reactions because asset transitions and semantic transitions occur together.

Mitigation: in 0.7a, define visible reaction events as:

* one non-ambient event per frame with any durable non-ambient transition; plus
* one event per unique `ambientCue:*` transition in that frame.

Do not count every `asset:*` transition as its own major reaction. Otherwise a project completion with three assets falsely looks like four retention events.

### Save-version implications of new visual keys

0.7a and 0.7b should not bump save version because their visual state is derived. This matches the current 0.7 QA rule that visual state is not serialized and reset behavior comes from authoritative sim facts.

0.11 is different: new project/archive/condition IDs are authoritative content. That slice must update:

* `src/sim/types.ts`
* content order arrays
* save normalization switches in `src/sim/save.ts:561-584` and `src/sim/save.ts:634-654`
* objective routing
* tests for old saves

A save-version bump may be appropriate in 0.11 if existing migration discipline requires it. Do not add save-only lifetime visual fields to fake persistence.

### Ceremony-modal vs ambient-cue suppression conflicts

`App.tsx` owns ceremony/offline/new-game modal visibility, while Phaser owns visual bursts. If suppression is implemented inside `getVillageVisualState`, the visual state becomes polluted with React UI state and loses determinism. If suppression is not passed to Phaser, cues can burst underneath the Major Expedition ceremony modal.

Mitigation: keep cue derivation pure in `visualState.ts`; pass `ambientCuesSuppressed` from `App.tsx` to `PhaserVillage.tsx`, then to `VillageScene`, then to `VillageVisualReactionController`.

Suppression should stop transient bursts only. It must not hide durable state like completed project overlays, route markers, seal carvings, or Watershed lighting.

### Offline catch-up vs automation UI

Segmented offline iteration can make auto-repeat materially stronger. If it lands before 0.10, players may not understand why routes chained while closed.

Mitigation: respect only existing authoritative automation config. Offline should never infer "best route" or auto-start routes from objectives unless an existing routine explicitly authorizes it. The offline report must state how many expeditions returned.

### 0.12 scheduler before cue inventory

A cadence scheduler without meaningful cue inventory becomes a generic nag system. The teardown specifically argues against OS-toast-style attention and for in-strip presence.

Mitigation: do not implement 0.12a before 0.7a, 0.7b, and at least the 0.11 cue inventory plan. Scheduler should select from already meaningful visual/status cues, not create artificial interruptions.

### Native hit-testing parallelism

The Windows hit-testing slice touches Electron/native shell code and can proceed in parallel with sim/UI work only if it does not change renderer state assumptions. It should not add notification APIs, save APIs, or gameplay IPC while 0.12a is being planned.

Mitigation: keep 0.12b scoped to hit-test rectangles and shell gauntlets. Do not use it to solve retention cue scheduling.

---

## 5. Memory updates the teardown justifies

Applied 2026-05-06. See:
- `project_phase_1_decisions.md` — sequence change (0.7 split, offline forward, 0.12 split into a/b)
- `project_retention_targets.md` (new) — 8.0 reactions/hr, 22→31 slots, offline iteration
- `project_visual_reactivity_rule.md` (new) — every progression-bearing system must be home-visible before content expansion
- `project_fork_a_companion_pivot.md` — in-strip cadence not OS toasts
- `feedback_no_codex_prompts.md` — retention slice scope rules

## 6. Open questions for the user

Recommendations recorded inline; user to confirm or redirect:

1. **0.7a visual-only?** Yes — defer all audio to 0.8. Rationale: teardown explicitly says audio reinforces visible state; cue inventory must exist first.
2. **Renumbering 0.12 → 0.12a/0.12b?** Yes — applied in this plan. Cadence (0.12a) and hit-testing (0.12b) are different work.
3. **Completed Rainline Conditions visual permanence?** Permanent marks within current generation, cleared on Watershed. Matches existing seal/primer carryover logic.
4. **Archive visual placement?** Shelves near Solder Nook (it's the workshop/memory building). Project Board and Lantern Gate already carry their own progression families.
5. **Offline route chaining gate?** Auto-repeat only. Do not infer from objective. Keeps trust contract simple.
6. **0.11 project skew?** Mixed: 1 early-run for first-hour ownership, 2 post-first-prestige for D7/D30 tail.
7. **Post-prestige reaction-density target?** Defer until 0.7a lands and we have measured first-cycle data. Don't over-spec the second target before validating the first.
