> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V5 - Atlas World Map Lift Reconciliation

**Status:** SKIPPED / ALREADY SHIPPED 2026-05-09. No implementation required in this run.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `docs/archive/prompts/artifacts/atlas_map_v1_raw.html`, `src/ui/AtlasPanel.tsx`, `src/ui/AtlasPanel.css`, `src/ui/atlasMapArtifact.ts`.
**Execution model:** Visual/chrome-only reconciliation on `main`. Skip is allowed because git history plus visual smoke shows this slice is already lifted.

---

## Objective

Confirm whether the V5 queue item is already shipped:

- Atlas World Map flagship -> `<AtlasPanel>` content.
- Text-only world list replaced by the diegetic atlas map.
- Tier 1 Greenline postcard wired through the visual asset manifest.
- First-route slot remains live and clickable.

The atlas flagship file named in the visual queue is not present under `visuals/generated/claude-ai/`; the matching tracked artifact is `docs/archive/prompts/artifacts/atlas_map_v1_raw.html`.

---

## Evidence

### Git History

`ac9d2c5 Wire Claude.ai flagship surfaces` added the atlas implementation:

- `src/ui/AtlasPanel.tsx`
- `src/ui/AtlasPanel.css`
- `src/ui/AtlasPanel.test.tsx`
- `src/ui/atlasMapArtifact.ts`
- App panel routing for `activePanel === "atlas"`

### Current Code Contract

`AtlasPanel` renders:

- `.atlas-map[data-region="root"]`
- `data-region="paper-backing"`
- the extracted `.map-svg`
- `data-region="rainline-boundary"`
- `data-region="tier-0"`, `tier-1`, `tier-2`, and `tier-3`
- `data-region="hotspots"` with navigation labels
- `data-region="tooltip"`
- first-route slot and first-route picker re-entry
- Tier 1 Greenline postcard through `ATLAS_VISUAL_ASSET_MANIFEST.greenlinePostcard`

The legacy text-only `.panel-grid.atlas-panel` remains only behind `FEATURE_FLAGS.enableAtlasMapV1 === false`.

---

## Acceptance Criteria

- [x] Git history shows the atlas flagship surface was already wired.
- [x] `AtlasPanel` imports extracted HTML sections from `atlasMapArtifact.ts`.
- [x] `AtlasPanel` renders the artifact `data-region` structure and hotspot contract.
- [x] `AtlasPanel` uses the Greenline postcard manifest without a cache-buster.
- [x] Current atlas tests cover diegetic map render, first-route picker re-entry, postcard manifest URL, and legacy text absence.
- [x] Browser smoke at `http://127.0.0.1:5173/?qaState=first-route-picker` shows the atlas map root, paper backing, SVG map, rainline boundary, tiers 0-3, hotspots, Greenline postcard, first-route picker, and no legacy text-only panel.
- [x] Browser smoke reports zero console warnings/errors.

---

## Verification

Commands/proofs used:

- `git show --stat --oneline ac9d2c5`
- `git show --name-only --oneline ac9d2c5`
- `npm.cmd run test` passed in the V3 final verification pass with 75 files and 515 tests, including `src/ui/AtlasPanel.test.tsx`.
- `npm.cmd run build` passed in the V3 final verification pass.
- Browser smoke verified: atlas root count 1, paper backing count 1, SVG map count 1, rainline boundary count 1, tier 0-3 counts all 1, hotspots count 1, Greenline postcard count 1, first-route picker button count 2, legacy text-only atlas panel count 0, console warning/error count 0.

---

## Decision

Skip V5 implementation. The Atlas World Map lift is already shipped. Continue the visual queue at V6 Dispatch Locker lift.

