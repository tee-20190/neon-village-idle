> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../INDEX.md) for the current docs tree.

# Walking Layer Audit

Date: 2026-05-03
Slice: 0.5

## Phase 4 Gate

Proceeding with this audit is justified by the current Phase 4 proof:

- `npm.cmd run balance:sim` reaches first Major Expedition at `1h 44m 32s`, inside the 60-120 minute gate and the preferred 75-105 minute design target.
- The same run reports first-run, first-return, and earned automation comparison.
- `All three primers + Solder Nook automation` reduces manual conversion/crafting actions before the first useful expedition from 4 to 0.

## Recommendation

Make walking mostly optional flavor.

Do not deepen walking yet, and do not build a larger Rainline Map because the current walking layer is not carrying progression discovery after quickbar unlocks. Keep the village visible, reactive, and atmospheric, but treat it as a living dashboard plus attachment surface until project reactions become obvious without explanation.

Next roadmap step: strengthen existing project visibility and acknowledgements inside the current village/dashboard surface before adding civic chains or route-map expansion.

## Structured Playthrough Notes

### Fresh Run Discovery

Evidence:

- In-app browser at `http://127.0.0.1:5177/`.
- Initial visible state shows the village, station labels, Miri, rain, the walking prompt, the Next Commons Step, and feed instructions.
- The prompt says: `WASD/arrows - visit buildings for quick access.`
- Nearby hotspots show explicit prompts such as `E / click: Lantern Gate`.

Observations:

- Interactables are obvious enough because every major station has a label and the current objective can open the next one.
- The player sees Miri immediately; her speech bubble changes with state, which adds some attachment.
- Walking does not reveal hidden information on the first screen. The same functional information is also in the objective strip and panels.
- Movement presentation is pleasant enough: small avatar, rain, collision props, labeled buildings, and readable prompts. It feels like a real hub, not a menu skin.

Verdict:

- Good for first-contact vibe and orientation.
- Not yet essential to understanding the idle loop.

### After Quickbar Unlocks

Evidence:

- Visiting Glowhouse, Solder Nook, Lantern Gate, and Project Board unlocks the bottom quickbar with `Map`, `Grow`, `Build`, and `Gate`.
- Browser snapshot after those visits shows the next concrete objective is `Press parts for Market Alley`, and the quickbar is available.

Observations:

- Once quickbar exists, the fastest route is objective strip or quickbar.
- Walking no longer unlocks additional information; it mainly duplicates panel access.
- Voluntary walking after quickbar unlocks is unlikely unless the player wants atmosphere or Miri.

Verdict:

- Quickbar correctly reduces navigation friction.
- Walking currently becomes optional flavor immediately after station discovery.

## Audit Questions

Does the player notice village changes?

- Partly. The village has visible reactive hooks, but most are subtle and easy to miss under the HUD/panel layout.

Does walking reveal new information?

- Weak no. Walking reveals prompts and proximity flavor, but not unique progression information once objective/quickbar access exists.

Does Miri or location interaction add attachment?

- Yes, lightly. Miri is visible in the village, has state-aware dialogue, and gives the hub a voice. This is the strongest reason not to cut the village surface.

Does the player ever voluntarily walk after quickbar unlocks?

- Probably not for efficiency. The current UI trains the player to use the objective strip and quickbar, which is correct for an idle game but means walking is not core navigation.

Is the village legible?

- Mostly yes on desktop and tablet. On narrow mobile, the scene remains visible but small; the UI should be considered the primary control surface.

Are interactables obvious?

- Yes for the four current stations. Labels, prompts, click zones, and quickbar unlock messages make them discoverable.

Is movement pleasant enough?

- Yes as a small hub layer. It is not deep enough to justify expansion into larger traversal content.

## Current Project Reaction Audit

| Project | Mechanical effect | Visible village change | Feed/Miri acknowledgement | Did the player notice during play? |
| --- | --- | --- | --- | --- |
| Patch Glowhouse Skylights | Biomass production is 10% higher. | Glowhouse project flag is set; walking moment says patched skylights throw warm squares onto the wet path; Glowhouse gets a subtle glow boost. | Feed: `Glowhouse skylights patched...`; Miri: `Glowhouse is patched...` | Maybe. This is the clearest current reaction, but the visual change is still subtle unless the player is already looking at the Glowhouse. |
| Rig Lantern Gate Beacon | Expeditions are 10% faster. | Lantern Gate beacon pulse and gate glow boost. | Feed: `Lantern Gate beacon rigged...`; Miri: `The gate beacon works...` | Maybe. The beacon is visible, but its value is easier to understand from route timing text than from walking. |
| Map the Switchyard | Unlocks Neon Drain Switchyard. | Project Board tier advances; switchyard marks glow in walking-moment copy; route markers can appear after clears. | Feed: `Switchyard map pinned...`; Miri: `The switchyard lines finally hold still...` | Weak. The route unlock is obvious in the panel; the village reaction is not obvious enough by itself. |
| Archive Departure Plans | Major expeditions gain 2 extra route memory. | Project Board tier advances; walking moment says the Board archive blinks beside route notes. | Feed: `Departure plans archived...`; Miri: `Departure archive is filed...` | No. This reads mostly as panel/feed copy; the visible village change is too subtle for a player to notice without explanation. |

## Viewport Evidence

Fresh Chrome headless screenshots with a render wait:

- `output/walking-audit/viewport-1440x900-fixed.png`: village fills the intended frame; no black-void/canvas collapse reproduced.
- `output/walking-audit/viewport-768x1024-fixed.png`: village fills the intended frame; controls remain usable.
- `output/walking-audit/viewport-375x812-fixed2.png`: village remains visible and the objective action is usable after the mobile CSS fix.

Immediate Chrome screenshot without render wait:

- `output/walking-audit/viewport-1440x900.png` captured a black empty village area before Phaser painted. This looks like a timing artifact, not the reported persistent 1440x900 layout collapse.

Fix applied:

- At mobile widths, `.objective-strip` now uses one column and the objective action button spans the available width.

## Next-Slice Implications

- Do not add Rainline Map, larger walking spaces, new NPCs, new routes, new resources, combat, or civic chain expansion inside 0.5.
- Before civic chains, make existing project reactions more obvious in the current village/dashboard surface.
- Keep walking as optional attachment and inspection. Let the objective strip, quickbar, and panels remain the efficient control layer.
