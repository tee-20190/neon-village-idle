> **ARCHIVED 2026-06-09** — Shipped provenance for Drops+Companions slices 0.14–0.23; CtS walkable shell framing killed 2026-05-17. Mechanics survive in code; direction superseded by `docs/CREATIVE_DIRECTION_2026_05_17.md`.

# HYBRID_ROADMAP_2026_05_07.md

> **STATUS UPDATE 2026-05-17 evening (v1.2 deepened):** partially superseded by [`CREATIVE_DIRECTION_2026_05_17.md`](CREATIVE_DIRECTION_2026_05_17.md) v1.2. **The CtS shell / walkable village hub framing is KILLED as of v1.2 evening pivot.** The Drops + Companions probabilistic mechanical systems (slices 0.14-0.23) survive into the new direction; the hub framing around them does not. This document remains shipped provenance for Drops + Companions. Its future-facing constraints "Pure NGU is rejected," "exactly two first-class families," "BigNumber remains rejected," "+49% aggregate ceiling," "mid-2027 EA holds," "CtS shell as spine," and "cozy lane positioning" are all reopened or superseded by Path B + v1.2. The ~5-8 codex-weeks of hub-ladder slice planning needs rebuild against the 6-tier gradient (The Works → The Gears → Risers/Vents → Horizon/Rainline/Mist → Reaches/Crown/Veil → Beyond). Treat older constraints as historical record only.

> **STATUS: LOCKED 2026-05-07 by dev acceptance.**
> Strategic lock for the Drops + Companions hybrid. Decision provenance: 2026-05-07 Claude ↔ GPT 5.5 Pro Extended ↔ dev strategy session, 5 iterative turns. Dev signed off on all six open questions in the same session.
> Supersedes: nothing (additive). Triggers revisions to `STEAM_VISION.md`, `PHASE_1_PLAN.md`, `WORLD_ASCENSION_SPINE.md`, `workstreams/FINITE_CAP_CEILING_0.9.md`.

---

## TL;DR

- Repo is **CtS-shaped**, not NGU-shaped. Verbal pitch was mixed.
- Dev's stated emotional drivers: NGU equipment-drop tension + FAPI pet-collection anticipation. These are **not** artifact-fantasy; they are core probabilistic mechanics.
- Pure CtS dense content cannot deliver drop-tension. **Pure CtS is dead.**
- Pure NGU sprawl breaks the cozy lane and Steam EA mid-2027 timeline. **Pure NGU is rejected.**
- **Adopt Hybrid: CtS shell + 2 first-class probabilistic families.**
  1. **Expedition Drops** — passive expedition-completion equipment loop. Capped modifiers, no combat.
  2. **Companion Collection** — passive idle/return-driven companion roster with capped passives and codex completion.
- Cozy lane survives via Chillquarium/Ropuka-style reveal language, not casino energy.
- **Cost: 18–24 codex-weeks** beyond current Phase 1 + M1–M5 hub work. Excludes Claude visual-asset generation.
- **Timeline fit:** mid-2027 EA holds with no buffer cushion lost.

---

## Three guardrails (non-negotiable)

> **Historical guardrails for the shipped 0.14-0.23 hybrid arc.** Future Path B work must use the newer Gearwell NGU-depth proof gates, not these caps, as its governing scope.

1. **Exactly two new first-class families.** Drops and Companions only. Model C absorbs at most +2 before becoming menu-by-foot. No third family (no challenge ladder, research tree, crew management, etc.) without re-opening this decision.
2. **Capped finite power.** Every drop modifier, set bonus, companion passive, and codex completion bonus is hard-capped and simulator-tested. BigNumber remains rejected. Finite-cap workstream extends to cover both new families.
3. **Horizon durability ships alongside.** Drops + Companions extend retention but not vastness. Atlas Evidence Ledger + Postcard Line Accumulation + Sister Recognition Chain ship in the same arc to prevent a 30-hour snowglobe feel.

---

## Strategic shape

| Question | Answer |
|---|---|
| Depth-type | Hybrid: CtS density + 2 probabilistic families. |
| Equipment fantasy | Real probabilistic Drop loop (rejection of "artifact fantasy" interpretation). |
| Companion fantasy | FAPI-pet-style passive roster with codex completion. |
| World breadth | Atlas/Postcard/Sister evidence accumulation. **EA does not ship playable Greenline.** |
| Comp lane | Cozy presentation (Chillquarium/Ropuka), NGU/FAPI emotional engines. |
| Combat | None. Lane is idle. Acquisition is passive-tick or expedition-completion driven. |
| BigNumber | Still rejected. Drops/Companions cap into finite-cap system. |
| Model C | Substrate confirmed. +2 family ceiling spent intentionally. |

---

## Sequencing (M1–M5 hub vs hybrid vs pending Phase 1 slices)

**Pick: Parallel from M3.** M1–M2 must finish first (zone identity, movement semantics, panel-trigger behavior, quickbar zone-jump + auto-open must be stable). Drops can run parallel to M3–M5 because Drops live mostly in sim, route returns, and Lantern Gate / Rainline Dock surfaces. Companions follow after M5 because companion display depends on finished habitat/perch visuals and ambient density.

**Pre-existing Phase 1 slices that still need to land:**
- `0.7b` archive/condition visual binding (per `PHASE_1_PLAN.md` already implemented, but per `docs/INDEX.md` listed as NEXT — reconcile before proceeding).
- `0.8` audio activation.
- `0.9` finite-cap commitment + formatting.
- `0.10` earned automation UI.
- `0.11` content density wave 1.

These continue to ship in their existing order. Hybrid (0.14+) does not jump them. Recommended interleave:

```
NOW         → M1 hub (in flight) → finish M2 → 0.7b reconcile → 0.8 audio → 0.9 finite-cap (extend to cover Drops/Companion caps)
THEN PARALLEL  → M3 + M4 + M5 hub polish ─┬─ 0.14 Drops sim foundation
                                            ├─ 0.15 Drop roster + tables
                                            ├─ 0.16 Dispatch Locker + reveals
                                            └─ 0.17 Drops polish + QA
THEN          → 0.10 automation UI (slot here or parallel as bandwidth allows)
              → 0.11 content density wave 1 (revised — see "Phase 1 Plan revisions")
              → 0.18 Companion sim foundation
              → 0.19 Companion roster + tables
              → 0.20 Habitat/codex UI
              → 0.21 Companion polish + QA
THEN          → 0.22 Atlas Evidence + Postcards
              → 0.23 Sister Recognition Chain
THEN          → Polish, Steam page, EA submission
```

**Not all slices fit literally inside 18–24 weeks** because Phase 1 slices and M1–M5 hub remain. Total cumulative codex-time from now to EA-ship readiness:

- Hub M2–M5 remaining: ~7–10 weeks
- Phase 1 0.7b/0.8/0.9/0.10/0.11: ~6–10 weeks
- Hybrid 0.14–0.23: ~18–22.5 weeks
- Polish + Steam page + EA submission: 4–6 weeks
- **Total: ~35–48 codex-weeks.** Steam EA mid-2027 is ~58 weeks out from 2026-05-07. Buffer: 10–23 weeks. Feasible.

Parallelism (Drops parallel M3–M5) compresses the headline number; the buffer math above assumes minimal overlap.

---

## Slice decomposition (hybrid only — 0.14 → 0.23)

| # | Slice | Weeks | Definition of done | Save schema | Depends |
|---|-------|------:|--------------------|-------------|---------|
| 0.14 | Drops Sim Foundation | 2–2.5 | Drop engine, rarity weights, caps, pity counter, route-return hooks, simulator tests. | v20 `drops` namespace | M2 hub stable |
| 0.15 | Drop Roster + Tables | 1.5–2 | 24 distinct items, 6 sets, route drop tables, balance-sim report green. | none | 0.14 |
| 0.16 | Dispatch Locker + Reveals | 2–2.5 | Locker panel inside Lantern Gate, reveal cards, return-summary integration. | none | 0.15 |
| 0.17 | Drops Polish + QA | 1–1.5 | Cozy reveal copy, reduced-motion variants, all tests + build green. | none | 0.16 |
| 0.18 | Companion Sim Foundation | 2–2.5 | Discovery RNG, bond progress, displayed slots, codex completion bonuses. | v21 `companions` namespace | M5 hub finished |
| 0.19 | Companion Roster + Tables | 1.5–2 | 12 distinct companions, habitat assignments, discovery weight tables. | none | 0.18 |
| 0.20 | Habitat/Codex UI | 2.5–3 | Habitat/perch surfaces in Glowhouse + Plaza, companion codex panel, reveal cards. | none | 0.19 |
| 0.21 | Companion Polish + QA | 1–1.5 | Cozy copy, reduced-motion, balance assertions on passive caps. | none | 0.20 |
| 0.22 | Atlas Evidence + Postcards | 2–2.5 | Evidence ledger, postcard accumulation, Dock/Atlas update. | v22 `worldEvidence` | 0.17 (drops live) |
| 0.23 | Sister Recognition Chain | 1.5–2 | Scene queue, sister evidence-reactive lines, full QA pass. | v22 extends `sisterScenesSeen` | 0.22 |

**Total: 18–22.5 codex-weeks.** No slice exceeds 3 weeks. Three save-schema migrations: v20 (Drops), v21 (Companions), v22 (Evidence + Sister).

Each slice spec lives at `docs/slices/SLICE_0_X_NAME.md` mirroring the 0.13 spec structure (acceptance criteria, in/out scope, fallback conditions, forbidden stops).

---

## Concrete numbers (EA-ship target)

### Expedition Drops

- **Active slots:** 3. Names: Lens, Kit, Charm.
- **Per-item primary modifier cap:** +8%.
- **Channel cap (sum of all item modifiers on one channel):** +20%.
- **Set bonus per completed set:** +6%.
- **Total active set-bonus cap across all sets:** +12%.
- **Initial roster (first ship):** 24 distinct items, 6 sets, 5 rarity tiers.
- **EA-ship roster:** 48 distinct items, 10 sets.
- **Pity counter:** guarantees one Rare+ within N route returns (N to be tuned per balance sim — initial target N=20).
- **Unlock guarantee:** one named Common/Uncommon Drop guaranteed at unlock so the loop never drought-fails its first impression.

### Companion Collection

- **Displayed slots:** 3.
- **Per-companion passive cap:** +3%.
- **Active-display total cap:** +9%.
- **Codex completion permanent-bonus cap:** +8% across all completion tiers.
- **Codex completion tiers:** 25% / 50% / 75% / 100%. Each grants capped cosmetic + minor passive.
- **Initial roster (first ship):** 12 companions.
- **EA-ship roster:** 30 companions.
- **Bond cap window:** bond progress per real-time window is capped to prevent idle-AFK exploit.

### Aggregate ceiling

Stacked, Drops + Companions + Sets + Codex completion = **+49% maximum total active modifier** at EA-ship roster completion (theoretical hard ceiling; realistic mid-game stack is well below). This is comfortably inside finite-cap discipline.

**Math uncertainty:** exact percentages may shift during 0.14 balance sim. These are the implementation anchors for visual/spec sizing.

---

## Onboarding gates

| System | Unlocks at | Reason |
|---|---|---|
| Expedition Drops | First **Flooded Server Farm** route clear | Player has seen route dispatch + one return; second-route return introduces "the crew found something rare" without overloading minute one. |
| Companion Collection | Purchasing **Remembered Rows** (first Memory Primer) | Glowhouse already means memory/warmth/rows; first companion appears as a remembered habitat visitor post-prestige, not as another tutorial object. |
| Atlas Evidence Ledger | First **Major Expedition** return | Evidence has meaning only after "departure returns with memory" has been taught. |
| Postcard Line Accumulation | First **Watershed** completion / Atlas reveal | Extends Greenline preview rather than competing with it. |
| Sister Recognition Chain | First **Watershed Seal** purchase | Sister arrives after player has both seen the beyond AND spent a permanent mark. Prevents Watershed moment from carrying every new feature simultaneously. |

**Stagger constraint:** no two systems unlock on the same in-game beat. Onboarding density warning from `docs/PLAYER_COMPLAINT_GAMEPLAN_2026_05_08.md` is respected.

---

## Asset pipeline (Claude lane)

| Asset | Count | Tier | Notes |
|---|---:|---|---|
| Drop item icons (initial) | 24 | Gemini bulk + tile/recolor | Sheets per rarity tier |
| Drop item icons (EA total) | 48 | Gemini bulk + tile/recolor | Expansion via 0.15 follow-on waves |
| Drop rarity frames/foils | 5 | One Claude.ai flagship styleboard | Codex implements as reusable card components |
| Companion sprites (initial) | 12 | Gemini detailed | Two-frame idles |
| Companion sprites (EA total) | 30 | Gemini detailed + tile/recolor expansion | Idle treatments expand to 30 |
| Reveal card templates | 2 | One Claude.ai flagship styleboard | Drop Reveal + Companion Reveal share styleboard |
| Dispatch Locker zone art | 1 | Claude.ai flagship | New in-zone surface inside Lantern Gate |
| Companion Habitat zone art | 1 | Claude.ai flagship | New in-zone surface inside Glowhouse/Plaza |
| Atlas Evidence Ledger panel | 1 | Claude.ai flagship | Updates existing Atlas/Dock surface |
| Sister scenelet illustrations | 3 | Claude.ai flagship + Gemini detailed | One flagship per major chain milestone, others bulk |
| Postcard/stamp illustrations | 6 | Gemini detailed | Postcard line accumulation |

**Flagship-tier surfaces (Claude.ai rate-limited, perfection-grade):** capped at 5 — Dispatch Locker, Companion Habitat, Atlas Evidence/Dock, Unified Reveal/Frame Styleboard, Sister-Chain Anchor Scenelet. Everything else is Gemini bulk, detailed pass, or tile/recolor variant.

This stays inside the Claude.ai rate-limit envelope identified in `feedback_claude_ai_atmospheric_amplitude.md` and `reference_claude_ai_design_tier.md`.

---

## Risks + mitigations

| Risk | Mitigation |
|---|---|
| RNG drought makes the first rare loop feel unrewarding | Guaranteed Common/Uncommon at unlock + pity counter for Rare+; "chance building" copy without exposing casino math. |
| Companion bond exploited by passive idle abuse | Bond progress capped per real-time window; favors meaningful route returns, displayed time, milestone beats over raw idle ticks. |
| Codex completion creates a 30-hour cliff | Post-completion visitor rotation, cosmetic variants, Atlas evidence tags so duplicates still feed horizon promise. |
| Save migration risk with item instances | Compact normalized records (definition ID + rarity + roll seed + count + refinement level). Old-save and corrupted-inventory tests in every schema slice (v20, v21, v22). |
| Phaser display density hurts performance | Render only 3 displayed companions in-scene. Codex grids stay in React. Lazy-load icons. Static reduced-motion variants. |

Two scope decisions resolved during sign-off (no longer open risks):

- **Phase 1 sequencer collision** — RESOLVED. `0.11` splits into 0.11a/0.11b/0.11c. See "Phase 1 0.11 split" section above.
- **Audio scope** — RESOLVED. `0.8` ships current 14-earcon scope. New `0.8b` SFX expansion ships post-0.23 to add hybrid earcons. See "Decisions locked" table row 4.

---

## Doc revisions required

These are the live-doc edits the hybrid pivot triggers. Codex applies them as part of the slice that introduces each system.

### `STEAM_VISION.md`

1. **Reclassify NGU/FAPI/CtS** from "axis references" to **"probabilistic-retention emotional models"**.
   - NGU = probabilistic equipment anticipation model.
   - FAPI = collection anticipation model.
   - CtS = living-world presentation model.
2. **Audience target line:** replace "cozy first, depth second" with **"cozy-first presentation, drop-driven depth retention."**
3. **Finite-cap clause:** add explicit text that Drops + Companions caps ladder into the finite-cap system. BigNumber remains rejected.
4. **Phase 1 path:** add the approved fork — exactly two new first-class families (Drops + Companions). After they land, content density resumes via multiplication of routes/projects/primers/seals/archive/conditions/drop tables/companion rosters. No additional first-class systems enter EA.

### `PHASE_1_PLAN.md`

1. **Top banner:** add hybrid pivot 2026-05-07 line linking to this doc.
2. **0.7b reconcile:** the live-status conflict between PHASE_1_PLAN ("implemented") and INDEX ("NEXT") needs reconciliation in the same commit.
3. **0.11 split:** split 0.11 into 0.11a/0.11b/0.11c content-density waves to reach EA target counts (18–24 routes/projects, 12–16 primers, 8–12 seals, 24–32 archive records, 10–14 conditions, 300–450 Miri lines). Each wave specifies hybrid integration: every new route defines drop-table hooks; every primer defines companion-discovery weight if applicable.
4. **New slices 0.14 → 0.23:** add per-slice summary entries mirroring 0.7–0.13 prose density. Each slice gets its own `slices/SLICE_X_Y_NAME.md` spec when it goes active.
5. **Equipment-out-of-scope clause from `PLAYER_COMPLAINT_GAMEPLAN_2026_05_08.md`:** explicitly superseded for Drops only. Combat, active gear farming, uncapped stat inflation remain out of scope.
6. **Panel-density guardrail:** new display surfaces default to existing zones (Drops → Lantern Gate / Rainline Dock; Companions → Plaza / Glowhouse). New top-level panel disallowed unless it replaces an existing overloaded surface.

### `WORLD_ASCENSION_SPINE.md`

1. **Save schema bumps:** v18 → v20 (Drops) → v21 (Companions) → v22 (Evidence + Sister). Document each migration.
2. **EA-ship boundary unchanged:** EA still ships Rainline Commons + locked Greenline preview. Atlas Evidence Ledger / Postcard Line / Sister Recognition deepen the preview without unlocking playable Greenline.

### `workstreams/FINITE_CAP_CEILING_0.9.md`

Extend the cap workstream to cover Drops + Companions caps explicitly. Simulator assertions verify aggregate ceiling stays inside finite-cap discipline.

---

## Decision provenance

Strategy session conducted 2026-05-07. Five turns:

1. **Diagnosis** — GPT identified ambition-unit gap, Model C as player-behavior pivot, Quick Access tactical contradiction.
2. **Pressure-test** — Binary reframed (content density vs new families). Equipment provisionally typed as artifact fantasy. Model C ceiling falsified at +2 families.
3. **NGU vs CtS shape** — Repo confirmed CtS-shaped. Dense-CtS pressure-tested. Hybrid surfaced.
4. **Dev emotional drivers** — NGU equipment-drop tension + FAPI pet-collection anticipation declared. Pure CtS killed. Hybrid mandated. +2 families specified as Drops + Companions.
5. **Operational specifics** — Sequencing, slice decomposition, concrete numbers, onboarding gates, asset pipeline, risks.

Final commit from GPT: **"Recommend Hybrid (CtS + Expedition Drops + Companion Collection) at 18–24 codex-weeks."**

Independent agreement from Claude (this doc).

Dev verbal anchor: *"Beyond the rainline, the world goes on."*

---

## Decisions locked (dev sign-off 2026-05-07)

| # | Question | Decision |
|---|----------|----------|
| 1 | Hybrid acceptance | **ACCEPTED.** Strategic shape locked. |
| 2 | Sequencing | **Parallel from M3.** M1–M2 finish first; Drops parallel M3–M5; Companions after M5; Atlas/Sister last. |
| 3 | `0.11` split | **0.11a / 0.11b / 0.11c content-density waves.** ~2–2.5 codex-weeks each, ~6–7.5 weeks total. Distribution defined in "Phase 1 0.11 split" section below. |
| 4 | Audio 0.8 scope | **0.8 ships current 14-earcon scope unchanged.** New slice **`0.8b` SFX expansion** ships post-0.23 to add hybrid earcons (drop reveals per rarity, companion discovery, codex tier completion, evidence stingers, postcards, sister-line earcons). Reason: hybrid event hooks do not exist until 0.16/0.20/0.22/0.23 ship — packing them into 0.8 would be dead code with no firing event. |
| 5 | Roster sizes | **Confirmed.** 24 drops / 12 companions for first ship; 48 / 30 for EA-ship. |
| 6 | Flagship asset cap | **Reframed.** Claude.ai design-tier limits reset weekly (sometimes shorter). Effective budget is infinite when split across weeks. The "5 flagship surfaces" cap becomes a **pacing constraint** (one flagship surface per week of design work), not a total-budget cap. Order of design: Dispatch Locker → Companion Habitat → Atlas Evidence/Dock → Unified Reveal/Frame Styleboard → Sister-Chain Anchor Scenelet, paced one per week minimum. |

---

## Phase 1 0.11 split

The original `0.11` slice ("Content density wave 1") cannot reach the EA-ship targets in one 2–3.5 week slice given the hybrid expansion. Split into three waves, each with hybrid integration baked in (drop-table hooks per route, companion discovery weights per primer/condition):

### 0.11a — Routes + projects density (2–2.5 weeks)
- +5 expedition routes (each defines drop-table weights per rarity tier).
- +5 village projects (each visibly alters a building/lane/gate/board/skyline/ambience).
- +6 Signal Archive records (where they fit existing condition/route narrative).
- +2 Rainline Conditions.
- +50 Miri/state-reactive lines.
- Balance sim must report visual-state hash deltas per content addition.

### 0.11b — Primers + seals density (2–2.5 weeks)
- +5 Memory Primers (each adds a permanent village-memory mark; one defines a companion discovery weight if applicable).
- +3 Watershed Seals.
- +5 Signal Archive records.
- +2 Rainline Conditions.
- +50 Miri lines.

### 0.11c — Conditions + remainder (2–2.5 weeks)
- +5 routes, +5 projects, +3 primers, +3 seals, +5 archive, +4 conditions, +50 Miri lines (remainder to lower-bound EA targets).
- Hybrid drop-table coverage gap-fill for any route added in 0.11a–0.11c without drop hooks.
- Companion discovery weight gap-fill for any primer/condition added without weights.

**Cumulative outcome by end of 0.11c:** ~16 routes, ~15 projects, ~11 primers, ~9 seals, ~24 archive records, ~12 conditions, ~150 added Miri lines. Hits lower-bound EA targets. Upper-bound expansion is post-EA or via additional waves if scope/time allows.

---

## What ships next from this lock

---

## What ships next from this lock

Active critical path 2026-05-07:

1. **Hub doc revisions** — apply specified changes to `STEAM_VISION.md`, `PHASE_1_PLAN.md`, `WORLD_ASCENSION_SPINE.md`, `workstreams/FINITE_CAP_CEILING_0.9.md`. Banner each modified doc with hybrid-pivot reference.
2. **First hybrid slice spec** — author `docs/slices/SLICE_0_14_DROPS_SIM_FOUNDATION.md` as the first hybrid codex `/goal` target. Mirror 0.13 spec structure (acceptance criteria S1..Sn, in/out scope, iteration floor, forbidden stops, verification rigor, self-evaluation report).
3. **Flagship Claude.ai design prompts** — author 5 prompt files paced one per week:
   - Week 1: Dispatch Locker (Lantern Gate in-zone surface).
   - Week 2: Companion Habitat (Glowhouse / Plaza in-zone surface).
   - Week 3: Atlas Evidence Ledger (Dock/Atlas update).
   - Week 4: Unified Reveal/Frame Styleboard (drop + companion reveal cards + 5 rarity frames).
   - Week 5: Sister-Chain Anchor Scenelet (most-flagship-tier sister evidence-reaction scene).
4. **Hub M2** continues codex work in flight (no change to existing hub track).
5. **Pre-existing Phase 1 slices** (0.7b reconcile, 0.8 audio, 0.9 finite-cap, 0.10 automation, 0.11a–c content density) continue to ship in their existing order between hub waves.

This doc is the strategic lock. Open implementation questions get filed against the slice spec they belong to, not against this doc.
