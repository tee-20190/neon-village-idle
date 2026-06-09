> **ARCHIVED 2026-06-09** — Superseded by the 2026-05-17 What Turns Above pivot (`docs/CREATIVE_DIRECTION_2026_05_17.md`); walkable-hub direction killed.

# Slice — Hub M1: Zone Registry + Static Sub-Zone Shell

Codex `/goal` brief for Milestone 1 of the Rainline Hub C-Model pivot. Implements the spatial scaffold for the 6-zone walkable hub. No avatar walking yet (M2), no zone-distributed reactive overlays yet (M3), no NPC schedules yet (M4).

## Upstream truth
- `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md` is the authoritative design spec. Read it before this file.
- This brief implements §1 (Sub-zone roster), §2 (Traversal mechanics — registry + transitions only; avatar walking deferred to M2), §7 M1 (acceptance criteria), and §10 #1–3 (HubZoneRegistry, asset-coverage test, dev fallback flag).
- Existing systems that must NOT be broken: `src/sim/*` economy/sim, `src/village/visualState.ts` reactivity contract, `src/phaser/village/VillageVisualReactionController.ts`, `src/village/VillageScene.ts` panel routing, save/load.

## Locked decisions (user-confirmed 2026-05-07; do not re-litigate)
1. **Plaza building click → enters interior sub-zone.** Does NOT open the panel directly. Panel opens from in-room object after entry.
2. **Save-zone-on-load = last-visited zone.** Add `currentZoneId` to save schema with migration.
3. **Pre-Watershed dock access locked.** Path from `lantern-gate-plaza` → `rainline-dock` only opens after first Watershed completion.
4. **Reduced-motion fallback = instant interactions only.** Avatar visible, walk frames collapse to facing pose (M2 detail; in M1, just instant zone transitions).
5. **Quickbar role = zone-jump only.** Never direct-panel; player still walks to in-zone panel object after jumping.

## Goal
At end of M1, the game can:
- Enter and exit each of the 6 named zones via door/edge triggers (no avatar walk yet — instant transitions are fine for M1).
- Open every existing building panel from its in-zone trigger object, NOT from the plaza.
- Persist `currentZoneId` across save/load with safe migration of old saves.
- Show a fallback procedural plate per zone (final art lands across M3-M5).
- Pass all existing sim/visual/balance tests with zero regressions.
- Run the legacy single-screen scene behind a dev-only flag for regression comparison.

## Files to create

### `src/village/hubZones.ts` (new)
Defines the canonical zone roster, registry shape, and helpers.

```ts
export type HubZoneId =
  | "commons-plaza"
  | "solder-nook-interior"
  | "glowhouse-interior"
  | "project-board-archive"
  | "lantern-gate-plaza"
  | "rainline-dock";

export const HUB_ZONE_IDS: readonly HubZoneId[] = [
  "commons-plaza",
  "solder-nook-interior",
  "glowhouse-interior",
  "project-board-archive",
  "lantern-gate-plaza",
  "rainline-dock"
] as const;

export const DEFAULT_HUB_ZONE_ID: HubZoneId = "commons-plaza";

export interface HubZoneTransitionTrigger {
  readonly fromZone: HubZoneId;
  readonly toZone: HubZoneId;
  readonly triggerKind: "building_hit_zone" | "edge_trigger" | "door_trigger" | "exit_trigger";
  readonly sourceBuildingId?: BuildingId; // only for building_hit_zone
  readonly entryPoint: { x: number; y: number };
  readonly facing: "up" | "down" | "left" | "right";
  readonly reducedMotionTransitionsImmediately: true;
  readonly gating?: HubZoneGatingPredicate;
}

export type HubZoneGatingPredicate =
  | { kind: "always" }
  | { kind: "first_watershed_complete" };

export interface HubZonePanelTrigger {
  readonly zoneId: HubZoneId;
  readonly opensPanelFor: BuildingId; // greenhouse | workshop | project_board | expedition_gate
  readonly anchor: { x: number; y: number };
  readonly label: string; // diegetic short label, e.g. "Workbench"
  readonly interactionPrompt: string; // shown on hover/proximity, e.g. "E — Open Workshop"
}

export interface HubZoneNpcAnchor {
  readonly zoneId: HubZoneId;
  readonly npcId: "miri" | "sister"; // sister handled but inactive until M4
  readonly anchor: { x: number; y: number };
  readonly facing: "up" | "down" | "left" | "right";
  readonly priority: number; // higher wins when multiple zones are valid
}

export interface HubZoneRegistryEntry {
  readonly zoneId: HubZoneId;
  readonly displayName: string;
  readonly sceneDimensions: { width: 960; height: 540 };
  readonly defaultSpawnPoint: { x: number; y: number };
  readonly transitions: readonly HubZoneTransitionTrigger[];
  readonly panelTriggers: readonly HubZonePanelTrigger[];
  readonly npcAnchors: readonly HubZoneNpcAnchor[];
  readonly fallbackPlateColor: string; // for procedural fallback plate (M1 art)
  readonly audioBedKey: string; // existing 0.15 audio key reference
}

export const HUB_ZONE_REGISTRY: Readonly<Record<HubZoneId, HubZoneRegistryEntry>>;

export function getHubZoneTransitionsFrom(zoneId: HubZoneId): readonly HubZoneTransitionTrigger[];
export function isTransitionUnlocked(trigger: HubZoneTransitionTrigger, state: GameState): boolean;
export function getPanelTriggerForBuilding(zoneId: HubZoneId, buildingId: BuildingId): HubZonePanelTrigger | undefined;
```

Registry contents must mirror `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md` §1 zone table and §2 panel-trigger table. Specifically:
- `commons-plaza` has 4 building hit-zone triggers (greenhouse → glowhouse-interior, workshop → solder-nook-interior, project_board → project-board-archive, expedition_gate → lantern-gate-plaza), all `gating: { kind: "always" }`.
- `lantern-gate-plaza` has 1 edge trigger to `rainline-dock` with `gating: { kind: "first_watershed_complete" }`.
- All interiors have an exit trigger back to `commons-plaza` (or `lantern-gate-plaza` for dock).
- Each interior zone has exactly 1 `HubZonePanelTrigger`:
  - `glowhouse-interior` → opens `greenhouse` panel from "Planter Table"
  - `solder-nook-interior` → opens `workshop` panel from "Workbench"
  - `project-board-archive` → opens `project_board` panel from "The Board"
  - `lantern-gate-plaza` → opens `expedition_gate` panel from "Dispatch Lectern"
- `commons-plaza` has zero panel triggers (panels live in interiors).
- `rainline-dock` has zero panel triggers (Atlas object is its own concern, handled by existing `shouldShowRainlineAtlas` logic).
- Miri's anchors: `commons-plaza` (priority 10), `project-board-archive` (priority 8), `lantern-gate-plaza` (priority 6).
- Sister anchor exists in `rainline-dock` (priority 10) but is gated; M1 wires the registry entry but does not render the NPC (M4).

### `src/village/hubZones.test.ts` (new)
Unit tests covering:
- All 6 zone IDs present with non-empty registry entries.
- Every transition trigger references valid `fromZone`/`toZone`.
- Every `commons-plaza` building hit-zone has a corresponding panel trigger in its target zone.
- `rainline-dock` transition gating is `first_watershed_complete`.
- `getPanelTriggerForBuilding` returns the correct trigger for each (zoneId, buildingId) pair.
- `isTransitionUnlocked` returns `false` for the dock transition with default initial state and `true` after `prestige.firstWatershedComplete = true`.

### `src/village/hubZoneAssetCoverage.test.ts` (new)
Per gameplan §10 #2: automated coverage test asserting every `VillageAssetId` from `visualAssetManifest.ts` maps to at least one primary zone in a new `HUB_ZONE_ASSET_COVERAGE` mapping (also defined in `hubZones.ts`). Orphaned assets fail the test. M1 lands the test scaffolding and asserts NO orphans for the existing manifest. M3 will tighten the coverage rules; M1 just ensures the test exists and passes.

### Procedural fallback plates (codex-generated)
Six 960×540 vector backgrounds, palette-locked. Stored as TS modules or rendered procedurally on scene init — no PNG assets needed. Each is a flat tinted gradient with a single label of the zone name in small monospace bottom-left for dev visibility. M3 replaces with final NB2 Pro plates.

## Files to modify

### `src/sim/types.ts`
Add `currentZoneId: HubZoneId` field to `GameState` (or whichever sub-state contains UI/scene location — pick the most appropriate boundary; if none exists, `GameState` is fine). The field is required in new saves; old saves get migrated.

### `src/sim/state.ts`
- `createInitialGameState()` sets `currentZoneId: "commons-plaza"`.
- Save migration: add a normalization step that fills `currentZoneId = "commons-plaza"` if missing on load.
- Defensive: if `currentZoneId` on load is `"rainline-dock"` but `prestige.firstWatershedComplete` is `false`, reset to `"commons-plaza"` (player shouldn't respawn in a locked zone).

### `src/sim/balance.ts:L57-L61`
Update onboarding copy. Current text: "Walk with WASD or arrows. Press E, click, or tap a hotspot to open it."

Replace with: "Walk with WASD or arrows. Click a building to step inside. Press E or click an object to interact." (Final wording can be tuned by Codex; the contract is "click hotspot = enter zone, in-room object = open panel.")

### `src/village/VillageScene.ts`
- Replace `visitBuilding(building)` direct-panel pointerdown handler with new `enterZoneFromBuilding(building)` that:
  - Looks up the zone transition trigger via `getHubZoneTransitionsFrom("commons-plaza")` filtered to `triggerKind === "building_hit_zone"` matching `sourceBuildingId === building.id`.
  - Calls a new `enterZone(targetZoneId)` method which updates `state.currentZoneId`, swaps the active backdrop and sprites for the new zone's procedural plate, and re-anchors NPCs/panels/triggers per registry.
- Add `enterZone(zoneId: HubZoneId)` as the central transition entrypoint. It:
  - Persists `currentZoneId` to save state.
  - Tears down current zone's interactive zones, panel triggers, NPC sprites, and overlay containers.
  - Builds the new zone's procedural plate, in-zone interactive zones (panel triggers), exit triggers, and NPC anchors.
  - Calls `VillageVisualReactionController` to re-evaluate active assets for the new zone (M3 will use this to filter; M1 just calls and continues).
  - In reduced-motion mode: instant transition with no animation.
  - In normal mode (M1 only): also instant transition, since avatar walk lands in M2.
- `PAINTED_HIT_ZONES` stay in place but their handler now routes through `enterZoneFromBuilding`. Remove direct calls to `visitBuilding` from the pointerdown handler. Keep `visitBuilding` exported for any callers in tests until M2.
- Add a method to render in-zone panel trigger objects from registry (small interactable rectangles with hover label). Pointerdown on these calls the existing panel-open path (`visitBuilding(building)` is fine here — only the plaza-side direct call is forbidden). Keyboard `E` while in proximity also fires.
- Add exit trigger rendering for interior zones (small edge rectangle near the door entry point).

### `src/App.tsx`
Add a dev-only fallback flag (`?legacyHub=1` query param OR `localStorage.NEON_VILLAGE_LEGACY_HUB === "1"`) that boots the pre-Model-C scene path. This is a regression escape hatch per gameplan §10 #3. Should be invisible to normal players.

### `src/village/VillageScene.test.ts` (modify existing)
Add new tests:
- Plaza building click triggers zone transition, NOT direct panel open.
- Each interior's panel trigger opens the corresponding existing panel.
- Reduced-motion mode transitions instantly (no animation timer wait).
- Save → reload → respawn at last `currentZoneId` works.
- Old save (no `currentZoneId` field) loads to `commons-plaza`.
- Save with `currentZoneId: "rainline-dock"` and no first Watershed loads to `commons-plaza`.

## Acceptance criteria (M1 done when ALL of these pass)

1. `HubZoneId` union includes the 6 canonical IDs and only those.
2. `HUB_ZONE_REGISTRY` defines a complete entry per zone with non-empty transitions, panel triggers (where applicable), NPC anchors (where applicable), and a fallback plate color.
3. Clicking any of the 4 plaza buildings transitions the scene into the corresponding interior — no panel opens directly from the plaza.
4. The 4 existing building panels (`greenhouse`, `workshop`, `project_board`, `expedition_gate`) open from their in-zone trigger objects (planter, workbench, board, dispatch lectern).
5. Plaza `PAINTED_HIT_ZONES` wrappers route to zone transitions, NOT panel opens.
6. The `lantern-gate-plaza` → `rainline-dock` edge trigger only fires when `state.prestige.firstWatershedComplete === true`.
7. `state.currentZoneId` persists across save/load.
8. Old saves missing `currentZoneId` migrate to `commons-plaza` cleanly.
9. Defensive migration: a save with `currentZoneId: "rainline-dock"` and no first Watershed resets to `commons-plaza` on load.
10. Onboarding copy at `src/sim/balance.ts:L57-L61` reflects Model C semantics.
11. Reduced-motion path transitions instantly with no animation timer.
12. `?legacyHub=1` URL param boots the pre-Model-C scene path for regression comparison.
13. `hubZones.test.ts`, `hubZoneAssetCoverage.test.ts`, and updated `VillageScene.test.ts` all pass.
14. Existing test suite (sim, balance, visual state, reaction controller) passes with zero regressions.
15. `npm run build` succeeds without new TypeScript errors.

## Out of scope for M1 (do NOT implement)

- Avatar sprite, walk animation, or pathfinding (lands in M2).
- Click-to-walk and WASD movement (lands in M2).
- First-entry tooltip system (lands in M2).
- Per-zone music beds (M5).
- Final NB2 Pro plates (M3+).
- Zone-distributed visual reactivity overlays (M3).
- NPC spawning/rendering inside zones (M4).
- Sister character reveal (M4).
- Recognition queue (M4).
- Dock postcard system / Stage 1 destination reveal (M4).
- Veo motion-overlay polish lane (post-M5 optional).
- Cluster compression resolution (handled later in destination postcard production).

## Risks for this milestone

| Risk | Mitigation |
| --- | --- |
| `enterZone` teardown leaks Phaser objects | Object pool teardown helper; assert via M5 leak test, but lay groundwork in M1 by making teardown explicit in code. |
| Zone transition removes building interaction before new zone wires it back up | Synchronous teardown + setup in same tick, no async between. |
| Save migration path breaks existing saves | Cover with explicit migration tests (acceptance #8, #9). |
| `VillageVisualReactionController` confused by new zone scope | M1 keeps it global (no per-zone filtering yet); M3 introduces per-zone. |
| Fallback plates look like a prototype | Acceptable for M1 — final art lands M3+. Add a small "DEV" watermark on each fallback plate so it's obvious in screenshots. |

## How Codex should sequence the work

1. Create `hubZones.ts` with full registry definitions.
2. Add `currentZoneId` to `GameState` + `createInitialGameState` + save migration.
3. Modify `VillageScene.ts`: replace plaza building click handler, add `enterZone`, add interior panel triggers, add exit triggers.
4. Wire procedural fallback plates per zone.
5. Add dev legacy-hub flag in `App.tsx`.
6. Update onboarding copy.
7. Write tests (`hubZones.test.ts`, `hubZoneAssetCoverage.test.ts`, modify `VillageScene.test.ts`).
8. Run full test suite, fix regressions, run typecheck, run build.
9. Manually verify: launch dev server, click each plaza building, verify zone entry; open each panel from in-zone trigger; reload to verify spawn-at-last-zone; toggle reduced motion; toggle legacy-hub flag.

## Definition of done

All 15 acceptance criteria pass, full test suite green, `npm run build` succeeds, manual smoke test confirms the 6 zones are enterable and panels open from in-zone triggers, and a Git commit lands on `main` with the message format used in slice 0.15 (`Implement Slice 0.15 audio activation` → `Implement Slice Hub-M1 zone registry + sub-zone shell`).
