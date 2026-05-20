# NGU/FAPI Mechanics Deconstruction - 2026-05-19

Status: GPT 5.5 Pro Extended Deep Research synthesis, accepted as the next Path B planning input. Raw export was `C:\Users\15516\Downloads\deep-research-report (10).md` on 2026-05-19 and was not committed raw because it exceeded the repo's 300-line doc rule.

## Executive Verdict

GPT's blunt grade for the B4b-era foundation is **C**.

The repo is not vaporware. It has real proofs for:

- Gearwell command-console ledger.
- One-slot non-combat equipment hook.
- Pumphouse Steam interlock.
- Light raw/effective soft-cap bridge.
- Major Expedition soft-cap escape reward through `routeMemory`.
- First-class `charge` with save schema v27, Light -> Charge minting, and bank-vs-spend route-memory catalyst.

But the stack is still a scaffold, not an NGU/FAPI-class midgame. It proves vertical seams, not horizontal interaction density.

The core recommendation is:

> Stop adding "one more resource row" for one slice. Make loadout math real first.

The next slice should be **B5 Multi-Rig Loadout Proof**.

BigNumber/Decimal recommendation: **prep now, migrate later**. The current player-facing problem is not that numbers are too small. It is that there are too few meaningful ways to shape them.

Confidence: **8/10**.

## Diagnosis

The current NGU feel is weak across eight axes.

| Axis | Diagnosis |
|---|---|
| Curve shape | Light is honest and monotone, but still mostly a throttle. The decision is too close to "grow until preview improves, then depart." |
| Reset cadence | Major Expedition is wisely reused, but there is not enough pre-reset substructure to create tiny setup -> medium payoff -> major payoff rhythm. |
| Knobs | One rig slot, one Steam split, and one Charge split are proof hooks, not a build system. |
| Loadouts | The current Gearwell layer lacks slot combinatorics, saved frames, specialized weird pieces, and objective-specific build pressure. |
| Persistent axes | Steam and Charge exist. `lore`/Findings, doctrines, and deeper preservation are still absent. |
| Automation | Automation is correctly deferred, but earned relief is not yet part of the NGU layer. |
| Challenges | No non-combat constraint layer exists yet, so nothing forces alternate rig choices or route priorities. |
| Anticipation | Route-specific item hunting, filters, salvage floors, and "keep this odd piece" pressure are not real yet. |

UI diagnosis: the current command console is honest because the system is narrow. It will collapse if B5-B8 keep stacking rows into one ledger. Loadouts, automation, and mandates need dedicated focus panes.

## Transferable Principles

The research extracted principles, not formulas.

| Principle | What Turns Above translation |
|---|---|
| Orthogonal allocators matter | Keep Light, Steam, Charge, Route Memory, and Findings doing different jobs. |
| Overflow should change role, not die | Above-threshold pressure should mint or amplify other systems instead of flattening. |
| Loadouts are where depth lives | Multiple rig slots and saved frames must create scenario-specific best choices. |
| Reversible specialization is healthy | Doctrines and frames should be cheap to swap outside lock windows. |
| Permanent rewards should preserve solved chores | Higher-tier resets should keep more prior friction solved. |
| Challenges should constrain existing axes | Mandates should remove Steam, rig slots, filters, or doctrines temporarily. |
| Anticipation needs curation tools | Manifest filters and salvage floors must arrive with route-specific drops. |
| Medium timers need allocation | Long operations should reward partial spreading, not just max dumping. |
| Side systems must feed the core | Every new system must affect rig choice, departure reward, automation, or preservation. |
| Preview honesty is non-negotiable | Deltas must be computed from real sim paths, not UI approximations. |
| Repeated clears need fresh reasons | Routes must be rerun for different purposes, not only because one route is best. |
| Milestones should punctuate smooth growth | Use named thresholds for frames, work orders, filters, doctrines, and preservation. |
| Multiple time horizons create pull | Seconds, minutes, resets, and tiers should all pay out in different ways. |
| Discoverable synergies beat arbitrary sets | Use district/era/route tags and resonance pairings, not copied set lists. |
| QoL should unlock after pain is understood | Work Orders should retire mastered loops, not automate empty systems. |

## Original Model

Keep the current run resources familiar:

- Light
- Salvage
- Provisions
- Intel
- Steam
- Charge
- Route Memory

Add exactly one new persistent Gearwell-era meta resource after B5:

- **Findings**: player-facing version of the future `lore` lane. It is the structural understanding axis, not another generic multiplier currency.

Persistent structures:

- **Rig Frames**: saved non-combat loadouts for objectives such as Harvest, Compress, Release, and Departure.
- **Works Doctrines**: run-level operating stances such as Survey, Pressure, Recovery, and Relay.
- **Work Orders**: limited automation rule cards, not a full programming language.
- **Mandates**: non-combat challenge constraints issued by The Works/Gearwell.
- **Tier Lifts**: later, deeper resets that preserve solved chores and advance the vertical world.

Reset structure should stay three-layered:

- Route loop: minutes; dispatch, return, manifests, conversion/banking.
- Major Expedition loop: early/midgame 60-180 minutes; Route Memory and Charge decisions.
- Tier Lift loop: much later; preservation and vertical tier movement.

No fourth reset verb is recommended in the next several slices.

## B5 Recommendation

B5 should replace the one-slot Workshop rig proof with **four** initial non-combat rig slots:

- **Intake**: raw Light growth.
- **Lens**: soft-cap threshold and compression handling.
- **Compressor**: Light-to-Salvage efficiency and Steam interactions.
- **Capacitor**: Charge mint, retention, and catalyst efficiency.

B5 should add:

- Two saved frames.
- Instant frame swap outside lock windows.
- Three to four stat families.
- Route-specific manifest drops.
- Compare-to-equipped UI.
- Manifest filter/salvage floor.
- Departure preview integration.

B5 must prove:

- From the same save state, one frame is best for rebuild speed.
- From that same save state, another frame is best for departure reward.
- The UI proves the difference honestly.
- At least one route-specific manifest chase matters.
- Save/load preserves frames and slot state.

Equal previews across all meaningful scenarios are a fail.

## BigNumber Decision

Pick: **prep now and migrate later**.

Do now:

- Isolate numeric helpers behind sim-owned adapters.
- Avoid hard-coding plain-number assumptions into new comparison widgets.
- Keep formulas behind testable helpers.
- Keep save/load versioning ready for a future numeric backend.

Do not migrate now because:

- Current proofs sit within bounded JS-number territory.
- Save/load is clean and migration-tested.
- Formatter behavior is sufficient for B4b.
- Balance sim is deterministic at current scale.
- Lack of knobs is the real player-facing weakness.

Trigger Decimal/BigNumber migration only when:

- A live currency or cost must exceed about `1e15` while preserving small relative deltas; or
- 100-200 hour content requires scale so large that bounded soft-caps create obvious fake walls every few hours.

## B5-B12 Sequence

| Slice | Role |
|---|---|
| B5 Multi-Rig Loadout Proof | Make loadout math real and produce scenario-specific best frames. |
| B6 Findings and Doctrines | Add the structural knowledge axis and run identity. |
| B7 Work Orders Automation Proof | Earn relief from solved friction using limited deterministic rule cards. |
| B8 Mandates | Add non-combat challenge constraints after enough axes exist. |
| B9 Charge Network | Deepen Charge from binary bank/spend into planning over frames/doctrines/mandates. |
| B10 Tier Lift | Add the serious long-horizon preservation reset. |
| B11 Numeric Backend Gate | Migrate only if the content demands it. |
| B12 Midgame Cohesion Pass | Consolidate UI, offline reports, compare flows, filters, and readability. |

## Proof Contract

B5 must require:

- Targeted Vitest for slot math, frame persistence, manifest filtering, compare preview correctness, and counterfactual frame divergence.
- Full `npm.cmd run test`.
- `npm.cmd run build`.
- `npm.cmd run balance:sim`.
- Browser proof of the compare flow.
- `git diff --check`.
- No-copy/legal design check.

B6-B8 must use deterministic counterfactuals:

- Same save, different doctrine.
- Same save, different frame.
- Same save, mandate on/off.
- Same save, automation on/off.

Every new reward/score family needs no-NaN/no-Infinity guards and save migration tests if persistent state changes.

## Redlines

Stop or rescope if:

- The game adds more currencies before real loadout pressure.
- B5 produces one obvious dominant frame for nearly every objective.
- Automation arrives before several minutes of meaningful manual decisions exist to retire.
- Mandates arrive before frames, doctrines, and manifests can change challenge solutions.
- Charge remains binary by B9.
- Tier Lift arrives before there are enough chores worth preserving.
- Command console becomes a permanent vertical math dump.
- Decimal migration lands without extending decision horizon or solving a real scale problem.
- Repeated routes still have only one reason: "because it is best overall."
- Any design copies NGU/FAPI nouns, formulas, content ordering, UI structure, joke style, or combat framing.

## Next Action

Draft `docs/slices/SLICE_B5_MULTI_RIG_LOADOUT_PROOF.md`.

The design target sentence:

> From one fixed state, the player must be able to assemble one frame that is best for rebuild speed and another that is best for departure reward, and the UI must prove the difference honestly.

Ask Claude/Opus to review the B5 draft for:

- Whether slot identities and resonance tags are original rather than too close to NGU/FAPI.
- Whether B5 is narrow enough to avoid becoming B5+B6.
