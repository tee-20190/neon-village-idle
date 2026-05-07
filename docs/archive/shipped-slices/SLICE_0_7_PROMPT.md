> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../../INDEX.md) for the current docs tree.

# Slice 0.7 — Make Home React

> Codex-bound prompt. GPT 5.5 Pro Extended drafted; Claude cleaned Section 5 (stripped tool/prompt/acceptance columns — those are the design-side workflow data, not Codex's build contract). Final art generation runs on a parallel track and drops files into the manifest paths; Codex's vector fallbacks render until real art arrives.

## 1. Objective

Implement Slice 0.7: **Make Home React**.

The goal is to prove the "world is the UI" thesis on the current Rainline Commons codebase before adding more content. Every existing project completion, route unlock, Major Expedition prestige milestone, first Watershed milestone, Watershed Seal purchase, and Memory Primer purchase must produce a visible village-state change on the existing Phaser village surface.

This is a visual-reactivity slice only.

No new mechanics. No new content systems. No new buildings, routes, projects, resources, prestige layers, panels, automation, audio, balance retuning, or walking-layer expansion.

The village should visibly reflect what the sim already knows.

Primary integration point:

```ts
src/village/visualState.ts
```

The sim remains authoritative. React and Phaser only read from `GameState`.

Old saves must backfill visual state automatically because visual state is derived from existing authoritative state. Do not add visual-reactivity fields to the save shape unless a visual outcome genuinely cannot be derived. Expected default: **fully derived, no save migration required for visual state**.

---

## 2. Slice success criteria

Slice 0.7 is complete when:

1. `getVillageVisualState(state)` returns a stable, deterministic visual description for:
   * 4 existing village projects.
   * 5 existing expedition route unlocks.
   * 3 existing Watershed Seals.
   * 3 existing Memory Primers.
   * First completed Major Expedition in the current Watershed cycle.
   * First completed Watershed lifetime/meta milestone.

2. `VillageScene` reads this visual state and renders visible changes on the existing Phaser village surface.

3. Visual transitions animate when the visual-state hash changes, without mutating sim state.

4. Watershed reset behavior is coherent:
   * Current-generation visible state clears when the underlying sim state resets.
   * Permanent meta-state visuals remain: purchased Watershed Seals, purchased Memory Primers, and the first-Watershed-complete ambient rim.

5. Old saves with completed projects/routes/seals/primers immediately show the correct village state after load because the state is derived.

6. Balance sim reports village visual-state hash changes during a standard run.

7. Tests cover visual derivation as canonical contract.

8. Existing test suite still passes.

Hard guardrails:
* First Major Expedition remains within existing target range unless already outside before this slice.
* First Watershed remains within existing target range unless already outside before this slice.
* Do not retune balance unless visual work accidentally breaks the current balance targets.

---

## 3. Sim layer changes

### 3.1 Extend `src/village/visualState.ts`

Keep `src/village/visualState.ts` as the public integration point, but split helper modules if the file would exceed 300 lines.

Allowed helper modules:

```txt
src/village/visualState.ts
src/village/visualTypes.ts
src/village/visualHash.ts
src/village/visualSelectors.ts
src/village/visualAssetManifest.ts
```

Do not create a new feature root unless required by the existing repo structure.

### 3.2 Add exact visual-state types

Add these exact exported types. If existing equivalent types already exist, adapt them to this shape while preserving existing imports.

```ts
// src/village/visualTypes.ts

import type { GameState } from "../game/state";
import type { RouteId } from "../expeditions/types";
import type { ProjectId } from "../projects/types";
import type { UpgradeId } from "../upgrades/types";

export type VillageProjectVisualKey =
  | "skylights"
  | "beacon"
  | "mapSwitchyard"
  | "archiveDeparturePlans";

export type VillageRouteVisualKey =
  | "route01"
  | "route02"
  | "route03"
  | "route04"
  | "route05";

export type VillageSealVisualKey =
  | "seal01"
  | "seal02"
  | "seal03";

export type VillagePrimerVisualKey =
  | "primer01"
  | "primer02"
  | "primer03";

export type VillagePrestigeVisualKey =
  | "majorExpeditionCompleteThisWatershed"
  | "firstWatershedComplete";

export type VillageLightingMode =
  | "baselineRain"
  | "skylightWarmth"
  | "beaconGold"
  | "postWatershedBlueRim";

export type VillageAssetKind =
  | "building_variant"
  | "building_overlay"
  | "gate_carving"
  | "route_marker"
  | "ambient_loop"
  | "particle"
  | "lighting_change";

export type VillageAssetId =
  | "building_overlay_skylights_roof_glow"
  | "lighting_change_skylights_lane_reflections"
  | "particle_skylights_window_motes"
  | "building_overlay_beacon_lit_lens"
  | "ambient_loop_beacon_slow_sweep"
  | "lighting_change_beacon_warm_pool"
  | "building_overlay_switchyard_map_board"
  | "route_marker_switchyard_stringlines"
  | "particle_switchyard_signal_sparks"
  | "building_overlay_archive_plan_shelves"
  | "particle_archive_paper_drift"
  | "route_marker_r01_rain_puddle_pin"
  | "route_marker_r02_lantern_post"
  | "route_marker_r03_switchyard_arrow"
  | "route_marker_r04_rooftop_flag"
  | "route_marker_r05_departure_waystone"
  | "gate_carving_seal_01_leafline"
  | "gate_carving_seal_02_circuit"
  | "gate_carving_seal_03_rainstar"
  | "ambient_loop_major_expedition_homecoming_flags"
  | "lighting_change_major_expedition_dawn_rim"
  | "lighting_change_watershed_reset_blue_sheen"
  | "building_overlay_memory_primer_glyphs"
  | "particle_post_watershed_gold_motes";

export type VillageTransitionKey =
  | `project:${VillageProjectVisualKey}`
  | `route:${VillageRouteVisualKey}`
  | `seal:${VillageSealVisualKey}`
  | `primer:${VillagePrimerVisualKey}`
  | `prestige:${VillagePrestigeVisualKey}`
  | `asset:${VillageAssetId}`;

export interface VillageProjectVisualState {
  readonly completed: boolean;
  readonly projectId: ProjectId | null;
  readonly assetIds: readonly VillageAssetId[];
}

export interface VillageRouteMarkerVisualState {
  readonly unlocked: boolean;
  readonly routeId: RouteId | null;
  readonly order: 1 | 2 | 3 | 4 | 5;
  readonly markerAssetId: VillageAssetId;
  readonly pulse: boolean;
}

export interface VillageSealCarvingVisualState {
  readonly purchased: boolean;
  readonly sealIndex: 1 | 2 | 3;
  readonly carvingAssetId: VillageAssetId;
  readonly permanent: true;
}

export interface VillagePrimerGlyphVisualState {
  readonly purchased: boolean;
  readonly primerIndex: 1 | 2 | 3;
  readonly glyphAssetId: "building_overlay_memory_primer_glyphs";
  readonly permanent: true;
}

export interface VillagePrestigeVisualState {
  readonly majorExpeditionCompleteThisWatershed: boolean;
  readonly firstWatershedComplete: boolean;
  readonly assetIds: readonly VillageAssetId[];
}

export interface VillageAmbientVisualState {
  readonly lightingMode: VillageLightingMode;
  readonly activeParticles: readonly VillageAssetId[];
  readonly activeAmbientLoops: readonly VillageAssetId[];
}

export interface VillageVisualState {
  readonly visualVersion: 1;
  readonly hash: string;

  readonly projects: Readonly<Record<VillageProjectVisualKey, VillageProjectVisualState>>;
  readonly routes: Readonly<Record<VillageRouteVisualKey, VillageRouteMarkerVisualState>>;
  readonly seals: Readonly<Record<VillageSealVisualKey, VillageSealCarvingVisualState>>;
  readonly primers: Readonly<Record<VillagePrimerVisualKey, VillagePrimerGlyphVisualState>>;
  readonly prestige: VillagePrestigeVisualState;
  readonly ambience: VillageAmbientVisualState;

  readonly activeAssetIds: readonly VillageAssetId[];
  readonly activeTransitionKeys: readonly VillageTransitionKey[];

  readonly completedProjectCount: number;
  readonly unlockedRouteCount: number;
  readonly purchasedSealCount: number;
  readonly purchasedPrimerCount: number;
}
```

If import paths differ in the repo, change only the imports. Do not rename the exported visual types or fields.

### 3.3 Add exact selector signatures

Export these exact functions from `src/village/visualState.ts`:

```ts
import type { GameState } from "../game/state";
import type {
  VillageVisualState,
  VillageVisualMilestoneSnapshot,
  VillageAssetId,
  VillageTransitionKey,
} from "./visualTypes";

export function getVillageVisualState(state: GameState): VillageVisualState;

export function getVillageVisualStateHash(visualState: VillageVisualState): string;

export function getVillageVisualTransitionKeys(
  before: VillageVisualState,
  after: VillageVisualState
): readonly VillageTransitionKey[];

export function getVillageActiveAssetIds(state: GameState): readonly VillageAssetId[];

export function describeVillageVisualState(state: GameState): string;
```

Also add this helper type:

```ts
export interface VillageVisualMilestoneSnapshot {
  readonly projectKeys: readonly VillageProjectVisualKey[];
  readonly routeKeys: readonly VillageRouteVisualKey[];
  readonly sealKeys: readonly VillageSealVisualKey[];
  readonly primerKeys: readonly VillagePrimerVisualKey[];
  readonly prestigeKeys: readonly VillagePrestigeVisualKey[];
}
```

`describeVillageVisualState` is for tests, debug logging, and the balance-sim report. It should return a compact deterministic string, for example:

```txt
projects=2 routes=3 seals=1 primers=2 prestige=majorExpeditionCompleteThisWatershed assets=12 hash=village:8df3c2
```

### 3.4 Authoritative derivation rules

Do not save visual state.

Derive from existing `GameState` only.

Use existing content registries where possible:
* Existing project registry for project IDs.
* Existing expedition route registry for route order.
* Existing Watershed Seal registry for seal order.
* Existing Memory Primer registry for primer order.
* Existing prestige/watershed counters or flags.

Do not introduce new `ResourceId`.

Use these visual-key mappings:

```ts
export const PROJECT_VISUAL_KEYS = {
  skylights: "skylights",
  beacon: "beacon",
  mapSwitchyard: "mapSwitchyard",
  archiveDeparturePlans: "archiveDeparturePlans",
} as const;

export const ROUTE_VISUAL_KEYS_BY_ORDER = [
  "route01",
  "route02",
  "route03",
  "route04",
  "route05",
] as const;

export const SEAL_VISUAL_KEYS_BY_ORDER = [
  "seal01",
  "seal02",
  "seal03",
] as const;

export const PRIMER_VISUAL_KEYS_BY_ORDER = [
  "primer01",
  "primer02",
  "primer03",
] as const;
```

If the repo's internal IDs differ from these display keys, keep these display keys and map from the existing IDs internally.

Project mapping:

```ts
const PROJECT_VISUAL_ID_HINTS = {
  skylights: ["skylights"],
  beacon: ["beacon"],
  mapSwitchyard: ["map_switchyard", "map-the-switchyard", "mapTheSwitchyard"],
  archiveDeparturePlans: [
    "archive_departure_plans",
    "archive-departure-plans",
    "archiveDeparturePlans"
  ],
} as const;
```

Do not rename existing project IDs. Use these hints only to map existing IDs to the visual keys.

### 3.5 Reset and backfill behavior

Backfill rule:
* Old saves with completed projects, unlocked routes, purchased seals, purchased primers, or prestige counters must immediately render matching visuals after load.
* No "first seen" tracking is required.
* No migration field is required for visual state.

Watershed reset rule:
* Anything derived from current-generation project completion or route unlock clears if the underlying project/route state clears.
* `majorExpeditionCompleteThisWatershed` clears if the underlying current-Watershed prestige count/flag clears.
* Purchased Watershed Seals remain visible.
* Purchased Memory Primers remain visible.
* `firstWatershedComplete` remains visible if the lifetime/meta Watershed count is greater than zero.

Major Expedition reset rule:
* If existing Major Expedition prestige resets projects/routes, visual project and route state follows the reset.
* The homecoming flags/dawn-rim prestige visual remains visible within the current Watershed cycle after at least one Major Expedition has completed in that cycle.
* It clears on Watershed reset only if the sim resets the current-Watershed prestige count.

Memory Primer rule:
* Memory Primer purchases produce subtle permanent glyphs in the Archive/bench area.
* These glyphs are visual only.
* They must not change production, costs, unlocks, timers, prestige math, or tutorial state.

### 3.6 Stable hash rules

`VillageVisualState.hash` must be deterministic and based only on active visual facts, not object identity or field order.

Use this source payload:

```ts
{
  projects: completed project visual keys in sorted order,
  routes: unlocked route visual keys in route order,
  seals: purchased seal visual keys in seal order,
  primers: purchased primer visual keys in primer order,
  prestige: active prestige visual keys in sorted order,
  assets: active asset IDs in sorted order
}
```

Return hash format:

```ts
`village:${shortHash}`
```

`shortHash` can use an existing deterministic hash helper. If none exists, implement a small stable FNV-1a string hash in `src/village/visualHash.ts`.

Do not import crypto APIs into browser runtime.

### 3.7 No authoritative state additions

Expected outcome: no new authoritative `GameState` fields and no save migration.

If derivation is genuinely impossible for one of the visual facts, stop and use the fallback condition in Section 9.5. Do not invent save fields as a first resort.

---

## 4. UI / Phaser changes

### 4.1 VillageScene reads visual state

Update the existing Phaser village scene to read `getVillageVisualState(gameState)` from the existing state-read path.

Rules:
* Phaser reads only.
* Phaser must never dispatch sim mutations for visual state.
* React must never push visual state into Phaser as authoritative state.
* If the existing architecture has a scene-store bridge, reuse it.

Add a small controller if needed:

```txt
src/phaser/village/VillageVisualReactionController.ts
```

Public shape:

```ts
import type { Scene } from "phaser";
import type { VillageVisualState, VillageAssetId, VillageTransitionKey } from "../../village/visualTypes";

export interface VillageVisualReactionController {
  readonly currentHash: string | null;
  applyVisualState(next: VillageVisualState): void;
  destroy(): void;
}

export function createVillageVisualReactionController(
  scene: Scene,
  options: {
    readonly layerRootName: "village-visual-reactions";
    readonly reducedMotion: boolean;
  }
): VillageVisualReactionController;
```

If this file would exceed 300 lines, split into:

```txt
src/phaser/village/villageVisualLayers.ts
src/phaser/village/villageVisualTweens.ts
src/phaser/village/villageVisualPositions.ts
```

### 4.2 Render layers

Create or reuse these Phaser layers/groups:

```ts
"village-base"
"village-lighting"
"village-route-markers"
"village-building-overlays"
"village-gate-carvings"
"village-particles"
"village-debug"
```

Layer ordering:
1. Base village art.
2. Route markers behind foreground props.
3. Building overlays.
4. Gate carvings.
5. Particles.
6. Lighting wash.
7. Debug overlay only in dev mode.

Do not create a new top-level React panel.

### 4.3 Asset fallback behavior

This slice must not depend on final generated art being present.

For every `VillageAssetId`:
1. Try to load the real asset path from `src/village/visualAssetManifest.ts`.
2. If absent, render a deterministic vector fallback using Phaser shapes/textures.
3. The fallback must be visibly different enough to validate the state change.
4. No missing-texture checkerboards.

Add manifest entry shape:

```ts
export interface VillageVisualAssetManifestEntry {
  readonly assetId: VillageAssetId;
  readonly assetKind: VillageAssetKind;
  readonly path: string;
  readonly fallback: "vector_glow" | "vector_marker" | "vector_carving" | "vector_particle" | "tint_only";
  readonly anchor: {
    readonly x: number;
    readonly y: number;
  };
  readonly scale: number;
  readonly alpha: number;
}
```

Export:

```ts
export const VILLAGE_VISUAL_ASSET_MANIFEST: Readonly<Record<VillageAssetId, VillageVisualAssetManifestEntry>>;
```

Use normalized village coordinates if the existing scene supports them. Otherwise use scene-space coordinates relative to the current village art bounds.

### 4.4 Transition behavior

When `VillageVisualState.hash` changes:
* Compute transition keys with `getVillageVisualTransitionKeys(previous, next)`.
* Fade in newly active assets over 350–700ms.
* Use a small pulse on new route markers.
* Use a soft sweep on beacon activation.
* Use a one-time shimmer on Watershed Seal carvings.
* Respect reduced motion.

Reduced motion behavior:

```ts
if (reducedMotion) {
  // No looping pulse tweens.
  // No sweeping movement.
  // Use opacity changes only.
}
```

Do not add a full settings menu for reduced motion in this slice. If an existing settings store has a reduced-motion flag, read it. Otherwise default to `false` and leave a typed integration point:

```ts
export function getVillageReducedMotionPreference(): boolean;
```

### 4.5 Village visual layout anchors

Use these semantic anchors. Fine-tune coordinates to match the current scene art, but keep anchor names exact.

```ts
export type VillageVisualAnchorId =
  | "glowhouseRoof"
  | "glowhouseWindows"
  | "solderNookBench"
  | "lanternGateLens"
  | "lanternGatePosts"
  | "projectBoardFace"
  | "archiveShelf"
  | "routeMapLeft"
  | "routeMapMidLeft"
  | "routeMapCenter"
  | "routeMapMidRight"
  | "routeMapRight"
  | "skyWash"
  | "streetReflection";
```

Implement:

```ts
export function getVillageVisualAnchor(anchorId: VillageVisualAnchorId): { x: number; y: number };
```

### 4.6 React-side status hint, not a new panel

Add one compact row of visual-state icons to an existing status/snapshot panel only if such a panel already exists.

Component name:

```ts
VillageReactionBadges
```

Props:

```ts
import type { VillageVisualState } from "../village/visualTypes";

export interface VillageReactionBadgesProps {
  readonly visualState: VillageVisualState;
}

export function VillageReactionBadges(props: VillageReactionBadgesProps): JSX.Element;
```

Display max 5 badges:
* Projects complete count.
* Routes unlocked count.
* Seals purchased count.
* Primers purchased count.
* Prestige visual active indicator.

No new top-level panel. No new tab. No new mechanics.

---

## 5. Content / visual asset deliverables

Create `docs/VISUAL_ASSET_DELIVERABLES_0.7.md` and `src/village/visualAssetManifest.ts`.

Use this table as the implementation contract. If final image assets are not present, implement vector fallbacks with the same `asset_id`. The `docs/VISUAL_ASSET_DELIVERABLES_0.7.md` file should reproduce this same table — additional generation-side columns (tool, prompt brief, acceptance criteria) will be populated separately and are not part of this slice.

| asset_id                                       | asset_kind       | trigger_state                                                          | source_asset                                       | fallback_type    |
| ---------------------------------------------- | ---------------- | ---------------------------------------------------------------------- | -------------------------------------------------- | ---------------- |
| building_overlay_skylights_roof_glow           | building_overlay | `projects.skylights.completed === true`                                | `visuals/generated/buildings/glowhouse_t3.png`     | vector_glow      |
| lighting_change_skylights_lane_reflections     | lighting_change  | `projects.skylights.completed === true`                                | new                                                | tint_only        |
| particle_skylights_window_motes                | particle         | `projects.skylights.completed === true`                                | new                                                | vector_particle  |
| building_overlay_beacon_lit_lens               | building_overlay | `projects.beacon.completed === true`                                   | `visuals/generated/buildings/lantern_gate_t3.png`  | vector_glow      |
| ambient_loop_beacon_slow_sweep                 | ambient_loop     | `projects.beacon.completed === true`                                   | new                                                | vector_glow      |
| lighting_change_beacon_warm_pool               | lighting_change  | `projects.beacon.completed === true`                                   | new                                                | tint_only        |
| building_overlay_switchyard_map_board          | building_overlay | `projects.mapSwitchyard.completed === true`                            | `visuals/generated/buildings/project_board_t3.png` | vector_glow      |
| route_marker_switchyard_stringlines            | route_marker     | `projects.mapSwitchyard.completed === true`                            | new                                                | vector_marker    |
| particle_switchyard_signal_sparks              | particle         | `projects.mapSwitchyard.completed === true && unlockedRouteCount >= 3` | new                                                | vector_particle  |
| building_overlay_archive_plan_shelves          | building_overlay | `projects.archiveDeparturePlans.completed === true`                    | `visuals/generated/buildings/solder_nook_t3.png`   | vector_glow      |
| particle_archive_paper_drift                   | particle         | `projects.archiveDeparturePlans.completed === true`                    | new                                                | vector_particle  |
| route_marker_r01_rain_puddle_pin               | route_marker     | `routes.route01.unlocked === true`                                     | new                                                | vector_marker    |
| route_marker_r02_lantern_post                  | route_marker     | `routes.route02.unlocked === true`                                     | new                                                | vector_marker    |
| route_marker_r03_switchyard_arrow              | route_marker     | `routes.route03.unlocked === true`                                     | new                                                | vector_marker    |
| route_marker_r04_rooftop_flag                  | route_marker     | `routes.route04.unlocked === true`                                     | new                                                | vector_marker    |
| route_marker_r05_departure_waystone            | route_marker     | `routes.route05.unlocked === true`                                     | new                                                | vector_marker    |
| gate_carving_seal_01_leafline                  | gate_carving     | `seals.seal01.purchased === true`                                      | `visuals/generated/buildings/lantern_gate_t3.png`  | vector_carving   |
| gate_carving_seal_02_circuit                   | gate_carving     | `seals.seal02.purchased === true`                                      | `visuals/generated/buildings/lantern_gate_t3.png`  | vector_carving   |
| gate_carving_seal_03_rainstar                  | gate_carving     | `seals.seal03.purchased === true`                                      | `visuals/generated/buildings/lantern_gate_t3.png`  | vector_carving   |
| ambient_loop_major_expedition_homecoming_flags | ambient_loop     | `prestige.majorExpeditionCompleteThisWatershed === true`               | new                                                | vector_marker    |
| lighting_change_major_expedition_dawn_rim      | lighting_change  | `prestige.majorExpeditionCompleteThisWatershed === true`               | new                                                | tint_only        |
| lighting_change_watershed_reset_blue_sheen     | lighting_change  | `prestige.firstWatershedComplete === true`                             | new                                                | tint_only        |
| building_overlay_memory_primer_glyphs          | building_overlay | `purchasedPrimerCount > 0`                                             | `visuals/generated/buildings/project_board_t3.png` | vector_carving   |
| particle_post_watershed_gold_motes             | particle         | `prestige.firstWatershedComplete === true && purchasedSealCount >= 1`  | new                                                | vector_particle  |

Implementation notes:
* The table is not permission to add mechanics.
* `ambient_loop` means visual animation loop, not audio.
* No audio implementation in Slice 0.7.
* If a named source file does not exist, locate the closest existing T3 building sprite and document the actual source path in `docs/VISUAL_ASSET_DELIVERABLES_0.7.md` without changing `asset_id` or `fallback_type`.

---

## 6. Balance sim hook

Add village visual-state reporting to the existing balance simulator.

Do not change sim progression.

Add an optional tracker:

```ts
import type { GameState } from "../game/state";
import { getVillageVisualState, describeVillageVisualState } from "../village/visualState";

export interface VillageVisualSimReport {
  readonly initialHash: string;
  readonly finalHash: string;
  readonly hashChangeCount: number;
  readonly uniqueHashCount: number;
  readonly maxActiveAssetCount: number;
  readonly firstChangeAtSeconds: number | null;
  readonly finalDescription: string;
}

export function createVillageVisualSimTracker(): {
  readonly report: () => VillageVisualSimReport;
  readonly observe: (state: GameState, elapsedSeconds: number) => void;
};
```

Integrate into the existing full-game headless run.

The report should print one compact line:

```txt
Village visual state: hashChanges=14 unique=15 maxAssets=19 firstChange=00:42 final="projects=4 routes=5 seals=1 primers=3 prestige=firstWatershedComplete assets=19 hash=village:abc123"
```

Simulator expectations:
* Hard fail only if `hashChangeCount === 0` during a run that reaches at least one project completion.
* Do not fail on exact count.
* Do not retune economy to increase visual counts.
* Existing balance assertions remain authoritative.

---

## 7. Tests

Visual-state derivation tests are canonical.

Add or extend:

```txt
src/village/visualState.test.ts
src/village/visualHash.test.ts
src/phaser/village/VillageVisualReactionController.test.ts
```

If Phaser controller tests are not practical in Vitest/jsdom, add a smoke-level unit test around manifest coverage and transition-key calculation, then document manual smoke steps.

### 7.1 Empty state test

```ts
it("returns baseline visual state for a fresh save", () => {
  const state = createTestGameState();

  const visual = getVillageVisualState(state);

  expect(visual.visualVersion).toBe(1);
  expect(visual.completedProjectCount).toBe(0);
  expect(visual.unlockedRouteCount).toBe(0);
  expect(visual.purchasedSealCount).toBe(0);
  expect(visual.purchasedPrimerCount).toBe(0);
  expect(visual.activeAssetIds).toEqual([]);
  expect(visual.ambience.lightingMode).toBe("baselineRain");
  expect(visual.hash).toMatch(/^village:[a-z0-9]+$/);
});
```

### 7.2 Project completion test

```ts
it("derives project overlays from completed projects", () => {
  let state = createTestGameState();
  state = completeProjectForTest(state, "skylights");
  state = completeProjectForTest(state, "beacon");

  const visual = getVillageVisualState(state);

  expect(visual.projects.skylights.completed).toBe(true);
  expect(visual.projects.beacon.completed).toBe(true);
  expect(visual.projects.mapSwitchyard.completed).toBe(false);
  expect(visual.projects.archiveDeparturePlans.completed).toBe(false);

  expect(visual.activeAssetIds).toContain("building_overlay_skylights_roof_glow");
  expect(visual.activeAssetIds).toContain("building_overlay_beacon_lit_lens");
  expect(visual.activeAssetIds).toContain("ambient_loop_beacon_slow_sweep");
  expect(visual.completedProjectCount).toBe(2);
});
```

### 7.3 Route unlock order test

```ts
it("maps existing expedition route unlocks to stable visual route keys by order", () => {
  let state = createTestGameState();
  state = unlockRouteByOrderForTest(state, 1);
  state = unlockRouteByOrderForTest(state, 3);

  const visual = getVillageVisualState(state);

  expect(visual.routes.route01.unlocked).toBe(true);
  expect(visual.routes.route01.order).toBe(1);
  expect(visual.routes.route01.markerAssetId).toBe("route_marker_r01_rain_puddle_pin");

  expect(visual.routes.route02.unlocked).toBe(false);

  expect(visual.routes.route03.unlocked).toBe(true);
  expect(visual.routes.route03.order).toBe(3);
  expect(visual.routes.route03.markerAssetId).toBe("route_marker_r03_switchyard_arrow");

  expect(visual.unlockedRouteCount).toBe(2);
});
```

### 7.4 Seal permanence test

```ts
it("keeps purchased Watershed Seal carvings visible after a Watershed reset", () => {
  let state = createTestGameState();
  state = purchaseWatershedSealForTest(state, 1);
  state = completeProjectForTest(state, "skylights");
  state = unlockRouteByOrderForTest(state, 1);

  const beforeReset = getVillageVisualState(state);
  expect(beforeReset.activeAssetIds).toContain("gate_carving_seal_01_leafline");
  expect(beforeReset.activeAssetIds).toContain("building_overlay_skylights_roof_glow");
  expect(beforeReset.activeAssetIds).toContain("route_marker_r01_rain_puddle_pin");

  state = completeWatershedResetForTest(state);

  const afterReset = getVillageVisualState(state);
  expect(afterReset.activeAssetIds).toContain("gate_carving_seal_01_leafline");
  expect(afterReset.activeAssetIds).not.toContain("building_overlay_skylights_roof_glow");
  expect(afterReset.activeAssetIds).not.toContain("route_marker_r01_rain_puddle_pin");
});
```

### 7.5 Memory Primer visual test

```ts
it("derives permanent memory primer glyphs without adding save-only visual state", () => {
  let state = createTestGameState();
  state = purchaseMemoryPrimerForTest(state, 1);
  state = purchaseMemoryPrimerForTest(state, 2);

  const visual = getVillageVisualState(state);

  expect(visual.primers.primer01.purchased).toBe(true);
  expect(visual.primers.primer02.purchased).toBe(true);
  expect(visual.primers.primer03.purchased).toBe(false);
  expect(visual.purchasedPrimerCount).toBe(2);
  expect(visual.activeAssetIds).toContain("building_overlay_memory_primer_glyphs");
});
```

### 7.6 Prestige visual test

```ts
it("derives current-Watershed and lifetime prestige visuals separately", () => {
  let state = createTestGameState();

  state = completeMajorExpeditionForTest(state);
  let visual = getVillageVisualState(state);

  expect(visual.prestige.majorExpeditionCompleteThisWatershed).toBe(true);
  expect(visual.prestige.firstWatershedComplete).toBe(false);
  expect(visual.activeAssetIds).toContain("ambient_loop_major_expedition_homecoming_flags");
  expect(visual.activeAssetIds).toContain("lighting_change_major_expedition_dawn_rim");

  state = completeWatershedResetForTest(state);
  visual = getVillageVisualState(state);

  expect(visual.prestige.majorExpeditionCompleteThisWatershed).toBe(false);
  expect(visual.prestige.firstWatershedComplete).toBe(true);
  expect(visual.activeAssetIds).not.toContain("ambient_loop_major_expedition_homecoming_flags");
  expect(visual.activeAssetIds).toContain("lighting_change_watershed_reset_blue_sheen");
});
```

### 7.7 Hash stability test

```ts
it("creates stable hashes and transition keys for visual changes", () => {
  const fresh = createTestGameState();
  const freshVisualA = getVillageVisualState(fresh);
  const freshVisualB = getVillageVisualState(structuredClone(fresh));

  expect(freshVisualA.hash).toBe(freshVisualB.hash);

  const progressed = completeProjectForTest(fresh, "skylights");
  const progressedVisual = getVillageVisualState(progressed);

  expect(progressedVisual.hash).not.toBe(freshVisualA.hash);

  const transitionKeys = getVillageVisualTransitionKeys(freshVisualA, progressedVisual);
  expect(transitionKeys).toContain("project:skylights");
  expect(transitionKeys).toContain("asset:building_overlay_skylights_roof_glow");
});
```

### 7.8 Manifest coverage test

```ts
it("has a manifest entry for every VillageAssetId", () => {
  const assetIds: VillageAssetId[] = [
    "building_overlay_skylights_roof_glow",
    "lighting_change_skylights_lane_reflections",
    "particle_skylights_window_motes",
    "building_overlay_beacon_lit_lens",
    "ambient_loop_beacon_slow_sweep",
    "lighting_change_beacon_warm_pool",
    "building_overlay_switchyard_map_board",
    "route_marker_switchyard_stringlines",
    "particle_switchyard_signal_sparks",
    "building_overlay_archive_plan_shelves",
    "particle_archive_paper_drift",
    "route_marker_r01_rain_puddle_pin",
    "route_marker_r02_lantern_post",
    "route_marker_r03_switchyard_arrow",
    "route_marker_r04_rooftop_flag",
    "route_marker_r05_departure_waystone",
    "gate_carving_seal_01_leafline",
    "gate_carving_seal_02_circuit",
    "gate_carving_seal_03_rainstar",
    "ambient_loop_major_expedition_homecoming_flags",
    "lighting_change_major_expedition_dawn_rim",
    "lighting_change_watershed_reset_blue_sheen",
    "building_overlay_memory_primer_glyphs",
    "particle_post_watershed_gold_motes",
  ];

  for (const assetId of assetIds) {
    expect(VILLAGE_VISUAL_ASSET_MANIFEST[assetId]).toBeDefined();
    expect(VILLAGE_VISUAL_ASSET_MANIFEST[assetId].assetId).toBe(assetId);
  }
});
```

### 7.9 Save-shape guard test

Add a regression test proving visual state is not saved as an authoritative field.

```ts
it("does not persist derived village visual state in the save payload", () => {
  let state = createTestGameState();
  state = completeProjectForTest(state, "skylights");

  const save = serializeGameState(state);

  expect(JSON.stringify(save)).not.toContain("VillageVisualState");
  expect(JSON.stringify(save)).not.toContain("activeAssetIds");
  expect(JSON.stringify(save)).not.toContain("villageVisual");
});
```

### 7.10 Manual smoke test

Document in `docs/QA_0.7_MAKE_HOME_REACT.md`.

Required manual checks:
1. Desktop viewport: `1440x900`.
2. Mobile viewport: `375x812`.
3. Fresh save baseline has no reaction overlays.
4. Complete each existing project and verify visible change.
5. Unlock each existing route and verify route marker appears.
6. Complete first Major Expedition and verify homecoming/dawn visual.
7. Complete first Watershed and verify blue-rim visual.
8. Purchase each Watershed Seal and verify permanent gate carving.
9. Purchase each Memory Primer and verify glyph count.
10. Perform Watershed reset and verify current-generation visuals clear while seal/primer/first-Watershed visuals remain.
11. Reduced-motion path, if available, disables looping drift/sweep.

---

## 8. Explicit non-goals

Do not implement:
* New buildings.
* New expedition routes.
* New village projects.
* New prestige layers.
* New resources.
* New ResourceId.
* New mechanics.
* New top-level panels.
* Walking-layer expansion.
* Audio implementation.
* Audio engine integration.
* BigNumber implementation.
* Automation expansion.
* Content scaling.
* Economy rebalance.
* Tutorial rewrite.
* Steam capsule art.
* Final external-image generation.
* New save fields for visual state unless derivation is impossible and documented.

Also do not:
* Let Phaser mutate `GameState`.
* Let React mutate visual state as if it were authoritative.
* Add hidden progression flags just to make transitions easier.
* Depend on missing image assets.
* Break deterministic tests.
* Leave files over 300 lines.

---

## 9. Fallback conditions

### 9.1 Asset files missing

If the expected image asset does not exist, use the vector fallback from the manifest. Do not fail the slice because external art generation is not available.

### 9.2 Phaser performance risk

If particles or loops cause visible slowdown:
* Disable particle loops first.
* Keep static overlays.
* Keep route markers and seal carvings.
* Reduced-motion behavior must remain valid.

### 9.3 Mobile readability issue

If an overlay is illegible at `375x812`:
* Increase scale or contrast slightly.
* Prefer fewer, clearer marks over dense decoration.
* Do not add a zoom feature.

### 9.4 Balance sim regression

If first Major Expedition or first Watershed timing changes:
* Revert visual code that accidentally affects sim.
* Do not retune economy unless the regression cannot be isolated.
* Visual state must be read-only.

### 9.5 Derivation impossible

If one visual fact cannot be derived from existing `GameState`:
1. Add a comment in `docs/QA_0.7_MAKE_HOME_REACT.md` explaining the missing authoritative source.
2. Skip only that one visual trigger.
3. Do not add save state unless the missing source is also a real gameplay-state bug.
4. Keep all other visual derivations.

### 9.6 File cap pressure

If any file approaches 300 lines, split immediately. Do not wait until after tests.

---

## 10. Mandatory quick win punch list

These are mandatory unless they collide with a non-goal.

### QW-01 — VillageReactionBadges

Add `VillageReactionBadges` to an existing status/snapshot area. It must show compact counts for projects, routes, seals, primers, and prestige-active state. No new panel.

Acceptance:
* Visible in desktop layout.
* Does not crowd mobile layout.
* Uses accessible labels.

### QW-02 — Duration formatting cleanup

Add or reuse:

```ts
export function formatDurationCompact(seconds: number): string;
```

Expected examples:

```ts
expect(formatDurationCompact(0)).toBe("0m");
expect(formatDurationCompact(59)).toBe("0m");
expect(formatDurationCompact(60)).toBe("1m");
expect(formatDurationCompact(3600)).toBe("1h");
expect(formatDurationCompact(6240)).toBe("1h 44m");
expect(formatDurationCompact(15600)).toBe("4h 20m");
```

Use it in the new balance-sim village visual report and any existing timer display where safe.

### QW-03 — Color contrast pass on reaction badges

Ensure the new reaction badges meet readable contrast against the current panel background. Prefer existing theme tokens. Do not introduce a new visual theme.

Acceptance:
* Badges readable on desktop and mobile.
* Disabled/inactive badge state still readable.

### QW-04 — Dev-only visual hash label

Add a dev-only tiny village hash label in Phaser or existing debug UI.

Rules:
* Hidden in production builds.
* Shows `visual.hash`.
* Helps verify old-save backfill and reset behavior.

### QW-05 — Manifest documentation

Add `docs/VISUAL_ASSET_DELIVERABLES_0.7.md` with the full asset table from Section 5 and a short note explaining that final art generation can replace vector fallbacks without changing code-facing `asset_id`s.

---

## FOR CODEX EXECUTION

Implement Slice 0.7 exactly as a visual-reactivity slice.

Primary tasks:
1. Extend `src/village/visualState.ts` with the exact derived visual-state contract.
2. Add exact types and selectors.
3. Add deterministic hash and transition-key derivation.
4. Add manifest coverage for all 24 visual assets.
5. Update Phaser village scene to render overlays, route markers, seal carvings, particles, lighting, and transition animations from `getVillageVisualState`.
6. Add vector fallbacks for missing assets.
7. Add `VillageReactionBadges` in an existing status area only.
8. Add balance-sim visual hash-change reporting.
9. Add canonical tests for derivation, permanence, reset behavior, hash stability, manifest coverage, and save-shape non-persistence.
10. Add manual QA docs for desktop and mobile smoke checks.
11. Complete all five quick wins.
12. Keep all files under 300 lines.
13. Keep sim authoritative.
14. Run the full test suite and balance simulator.

Do not add new mechanics, content, panels, resources, audio, automation, BigNumber support, or balance tuning.
