> **ARCHIVED 2026-05-06.** Historical artifact, kept for context. Internal `docs/...` links may point to pre-reorganization paths. See [`docs/INDEX.md`](../INDEX.md) for the current docs tree.

# QA 0.7 Make Home React

Manual smoke viewport targets: desktop `1440x900`; mobile `375x812`.

Checklist:
- Fresh save baseline has no reaction overlays.
- Complete each existing project and verify the Glowhouse skylights, Lantern Gate beacon, Switchyard board, and Archive shelf visuals appear.
- Unlock each existing route and verify each route marker appears on the commons route line.
- Complete the first Major Expedition and verify homecoming flags plus dawn rim visuals appear.
- Complete the first Watershed and verify the blue rim visual appears.
- Purchase each Watershed Seal and verify the permanent Lantern Gate carving appears.
- Purchase each Memory Primer and verify the Archive/bench glyph visual remains visible.
- Perform a Watershed reset and verify current-generation project and route visuals clear while seal, first-Watershed, and any still-authoritative permanent visuals remain.
- Reduced-motion path: no looping pulse or sweep should run when `getVillageReducedMotionPreference()` returns true.

Known limitation: final external generated art is not required for this slice. Missing assets use deterministic vector fallbacks from `src/village/visualAssetManifest.ts`.

Derivation note: current authoritative sim state clears `prestige.memoryPrimer.purchasedUpgradeIds` during a Watershed Ceremony. Slice 0.7 therefore renders Memory Primer glyphs while those purchases are authoritative, but it does not invent a save-only lifetime-primer visual field. If Memory Primer glyphs must survive Watershed reset separately from gameplay, the sim needs a real authoritative lifetime source first.
