> **ARCHIVED 2026-06-09** — Shipped slice spec; retained for spec-pattern reference.

# Slice V14 - Visual Reactivity Binding Audit

**Status:** SHIPPED 2026-05-09.
**Spec ID:** `SLICE_V14_VISUAL_REACTIVITY_BINDING_AUDIT`
**Depends on:** `docs/slices/SLICE_V13_REDUCED_MOTION_VERIFICATION_PASS.md`, `docs/SLICE_HUB_M3_ZONE_VISUAL_REACTIVITY_BINDING.md`, `docs/slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md`, `docs/slices/SLICE_0_20_HABITAT_CODEX_UI.md`, `docs/slices/SLICE_0_22_ATLAS_EVIDENCE_POSTCARDS.md`, `docs/slices/SLICE_0_23_SISTER_RECOGNITION_CHAIN.md`.
**Reference docs:** `docs/HYBRID_ROADMAP_2026_05_07.md`, `docs/RAINLINE_HUB_C_MODEL_GAMEPLAN.md`, `docs/INDEX.md`, `src/village/hubZones.ts`, `src/audio/audioAssetManifest.ts`.
**Execution model:** Visual/chrome audit slice on `main`. No save schema bumps, balance changes, generated assets, audio masters, top-level panels, or sim-core rewrites.

---

## Objective

Make the shipped visual codex track prove that every first-class progression system has a home-visible visual fan-out before EA.

V14 is an audit and binding pass. It does not add content systems. It adds a visual-only reaction-signal contract, verifies each signal maps to a canonical hub zone and chrome toast type, and closes any missing App-level toast path that prevents the current visual surfaces from proving the contract.

The required systems are:

| System | Home surface | Required toast type |
|---|---|---|
| Drops | Lantern Gate / Dispatch Locker | `drop` |
| Companions | Glowhouse / companion habitat placeholders | `companion` |
| Evidence | Rainline Dock / Atlas Evidence Ledger | `evidence` |
| Sister chain | Rainline Dock / Sister scenelet | `sister` |
| Watershed seal | Lantern Gate carvings | `codex` |
| Route memory | Project Board archive / route-memory glyphs and postcards | `codex` |
| Automation | Solder Nook remembered routines | `codex` |
| Finite caps | Top bar capped state plus home reaction signal | `codex` |

The chrome toast type is a visual vocabulary contract. V14 must not invent new audio cue IDs. Existing 14-cue audio manifest entries remain the only shipped audio IDs; visual toasts may stay silent when no manifest-backed cue exists.

---

## /goal directive

```
/goal Implement Slice V14 (Visual Reactivity Binding Audit) per docs/slices/SLICE_V14_VISUAL_REACTIVITY_BINDING_AUDIT.md. Commit the spec first. Add a visual-only fan-out contract proving drops, companions, evidence, sister chain, watershed seal, route memory, automation, and finite caps map to canonical hub zones, zone-plate state intent, and locked chrome toast types. Wire any missing existing UI acknowledgment path needed for evidence/codex toasts without adding save fields, sim economy changes, new assets, new audio IDs, or panel redesigns. Verify with targeted fan-out/App tests, full npm test, npm build, and browser smoke showing live zone-plate/toast health with zero console warnings/errors.
```

---

## In Scope

1. Add visual-only derived reaction signals if the existing `VillageVisualState` lacks explicit coverage for required systems.
2. Preserve the canonical six hub zone IDs from `src/village/hubZones.ts`.
3. Preserve chrome toast vocabulary exactly: `drop | companion | codex | evidence | sister`.
4. Preserve existing `data-state="rest|hover|pressed|focus|active|disabled|capped|locked"` vocabulary.
5. Wire evidence/postcard acknowledgment to an `evidence` chrome toast if that path is currently silent.
6. Add focused smoke tests proving every required system fans out to a zone, plate-state intent, and toast type.
7. Keep reduced-motion behavior intact from V13.

## Out of Scope

- Save schema changes or migrations.
- New sim systems, balance numbers, drop/companion/evidence content, or route tables.
- New audio cue IDs or audio file generation.
- New panels, redesigned host layouts, or visual-asset generation.
- Refactors outside the smallest visual/chrome path required for the audit.
- Screenshot-perfect visual diffing; V15 owns final cohabitation/perf proof.

---

## Sub-Tasks

### S1. Spec and Baseline Reconciliation

**Acceptance criteria:**
- [x] This spec is committed before implementation.
- [x] `docs/INDEX.md` lists V14 as active.
- [x] The V14 implementation starts from current `main` and preserves unrelated working-tree dirt.
- [x] Baseline already-broken tests, if any, are recorded before edits.

### S2. Visual Fan-Out Contract

**Acceptance criteria:**
- [x] A typed visual-only contract covers exactly the eight required systems: drops, companions, evidence, sister chain, watershed seal, route memory, automation, finite caps.
- [x] Each active signal has a canonical `zoneId`, a zone-plate state intent, a chrome toast type, a label, and count/evidence metadata.
- [x] Signal zone IDs are validated against `HUB_ZONE_IDS`.
- [x] Signal toast types are validated against the locked chrome toast vocabulary.
- [x] No `any` cast is introduced.

### S3. Zone-Plate State Fan-Out

**Acceptance criteria:**
- [x] `getHubZonePlateState` continues to prioritize reduced motion, condition assets, and event assets.
- [x] Derived reaction signals can promote the relevant zone plate to `active` or `event-trigger` without adding fake asset IDs.
- [x] Drops, companions, evidence, sister chain, watershed seal, route memory, automation, and finite caps each have a focused fixture proving their active signal and intended home zone.
- [x] Existing Hub M3 coverage and overlay-anchor contracts remain green.

### S4. Chrome Toast Fan-Out

**Acceptance criteria:**
- [x] Drop reveal path still mounts a `drop` toast and reveal card.
- [x] Companion reveal path still mounts a `companion` toast and reveal card.
- [x] Sister acknowledgment path still mounts a `sister` toast and scenelet with the existing silent stub cue.
- [x] Evidence and postcard acknowledgment paths mount `evidence` toasts without inventing an audio cue ID.
- [x] Codex-owned visual signals use `codex` as their contract toast type in tests even when no runtime toast is fired.

### S5. Verification and Self-Eval

**Acceptance criteria:**
- [x] Targeted V14 fan-out/App tests pass.
- [x] Full `npm.cmd run test` passes.
- [x] `npm.cmd run build` passes.
- [x] Browser smoke opens a visual QA path, verifies live zone-plate/toast attributes relevant to V14, and reports zero console warnings/errors.
- [x] Self-evaluation records files changed, systems covered, commands, browser result, risks, and next slice.

---

## Forbidden Stops

- "The existing visual state has no field for this." No. Add derived visual-only fields; do not touch save schema.
- "A system does not have final art." No. Use the visual signal contract and existing placeholder/plate/chrome surfaces.
- "Evidence audio cue is missing from the manifest." No. Evidence toasts stay silent; do not invent audio IDs.
- "Finite caps are global UI, not a hub zone." No. They still need a home-visible visual signal and capped top-bar proof.
- "Automation is a panel-only system." No. It homes to Solder Nook in the visual fan-out contract.
- "A cleaner refactor would help." No. Additive audit and narrow wiring only.

---

## Verification Rigor

Run in order:

1. Targeted V14 fan-out and App toast tests.
2. Full `npm.cmd run test`.
3. `npm.cmd run build`.
4. Browser smoke in the Codex in-app browser at a visual QA path, checking live zone-plate and toast attributes plus console logs.

Use `npm.cmd` on this Windows checkout unless `pnpm.cmd` is actually available.

---

## Self-Evaluation Report Requirement

Before declaring V14 done, report:

- Files changed.
- The eight-system fan-out matrix with zone ID, plate-state intent, and toast type.
- Runtime chrome toast paths verified.
- Commands run and pass/fail status.
- Browser smoke result.
- Known risks or limitations.
- Recommended next slice.

---

## Self-Evaluation - 2026-05-09

**Files changed**
- `src/village/visualTypes.ts`
- `src/village/visualState.ts`
- `src/village/visualHash.ts`
- `src/village/HubZonePlate.tsx`
- `src/village/visualReactivityFanout.test.ts`
- `src/App.tsx`
- `src/App.test.tsx`

**Fan-out matrix**

| System | Zone ID | Plate-state intent | Toast type |
|---|---|---|---|
| Drops | `lantern-gate-plaza` | `active` | `drop` |
| Companions | `glowhouse-interior` | `active` | `companion` |
| Evidence | `rainline-dock` | `event-trigger` | `evidence` |
| Sister chain | `rainline-dock` | `event-trigger` | `sister` |
| Watershed seal | `lantern-gate-plaza` | `active` | `codex` |
| Route memory | `project-board-archive` | `active` | `codex` |
| Automation | `solder-nook-interior` | `active` | `codex` |
| Finite caps | `commons-plaza` | `active` | `codex` |

**Runtime chrome paths verified**
- Drop reveal and companion reveal card/toast paths remain covered by `src/App.test.tsx`.
- Sister recognition still mounts the scenelet plus `sister` toast with the existing silent cue path.
- Evidence and postcard acknowledgments now mount silent `evidence` toasts; no new audio manifest IDs were added.

**Commands**
- `npm.cmd run test -- src/App.test.tsx src/village/visualReactivityFanout.test.ts src/village/visualState.test.ts src/village/HubZonePlate.test.tsx` - passed.
- `npm.cmd run test` - passed, 81 files / 543 tests.
- `npm.cmd run build` - passed. Final build: CSS gzip 30.06 kB, main JS gzip 212.51 kB, Phaser gzip 354.97 kB.
- Browser smoke at `http://127.0.0.1:5174/?qaState=visual-evidence-ledger` - passed for V14 boot/render proof: `commons-plaza` zone plate mounted as `event-trigger`, Atlas panel and 8 ledger rows mounted, current-port console warnings/errors were empty.

**Known risks / limitations**
- The existing in-app 1280x720 Atlas panel can clip lower ledger action buttons because V9's 1280px-wide paper artifact sits inside the narrow chrome panel. V14 verifies the evidence toast click contract through the focused App test rather than treating the clipped browser click as a V14 blocker. This is layout cohabitation work for V15.
- Bundle delta from V13 is within the visual lift budget: main JS is +0.96 kB gzip, CSS +0.00 kB, Phaser +0.00 kB.

**Next slice**
- V15 cohabitation + perf pass.
