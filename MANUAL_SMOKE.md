> Historical legacy-runtime record. For the current React prototype, start with
> [README](README.md) and the [development index](docs/INDEX.md).
> This file does not define the active work queue or current verification.

# Manual Smoke Notes

## Desktop presentation hotfix

Use a fresh Vite dev server and check these viewport sizes:

- 1024 x 700: village canvas remains centered in the 960 x 540 design space; buildings, prompts, player avatar, rain, and click targets align.
- 1280 x 800: no giant empty black void; the active panel is readable, and the Major Expedition action is visible in the sticky footer.
- 1440 x 900: village fills the intended play area with only normal FIT letterboxing; side panel, quickbar, resources, and status feed do not overlap.

Route-memory smoke:

- After a Major Expedition, the objective strip reads "Spend route memory" and opens the prestige panel.
- Memory Primer is above the launch checklist while route memory is available.
- A Memory Primer upgrade can be purchased directly from that focused card.

2026-05-03 smoke result:

- 1024 x 700, 1280 x 800, and 1440 x 900 kept the canvas at 16:9 with normal FIT letterboxing and no giant empty black void.
- 1280 x 800 Major Expedition panel used the desktop side-panel layout; the launch button stayed visible in the sticky footer while the panel remained scrollable.
- Post-prestige objective opened Route Memory, and the first Memory Primer upgrade was purchasable on the next click.
