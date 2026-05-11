# Asset Payload Audit - 2026-05-11

**Scope:** `visuals/generated/{drops,atlas,capsule,hub_marks,runtime,buildings}`.
**Slice:** `SLICE_V17_ASSET_PAYLOAD_OPTIMIZATION`.
**Tooling used:** `ffprobe` for dimensions and `ffmpeg`/`libwebp` for runtime derivatives.

---

## Verdict

The V17 target files were the real payload problem: eight wired drop PNGs plus the Tier 1 Greenline postcard were 85,862,682 bytes before optimization while displaying at small UI sizes.

V17 replaces those runtime mounts with WebP derivatives totaling 231,520 bytes. That is an 85,631,162 byte reduction, about 81.66 MiB, before gzip/bundle accounting.

The full-resolution originals remain in `_originals/` for future art work. The repo still contains large out-of-scope master/source files; they are documented below but not optimized in this slice.

---

## Folder Inventory

| Folder | Raster files | Bytes | MiB | V17 action |
|---|---:|---:|---:|---|
| `visuals/generated/drops` | 32 | 148,715,966 | 141.83 | Optimize eight wired runtime PNGs; preserve originals and `_raw_*.jpg`. |
| `visuals/generated/atlas` | 2 | 8,837,785 | 8.43 | Optimize Tier 1 postcard runtime mount; preserve original JPEG. |
| `visuals/generated/capsule` | 18 | 62,531,646 | 59.63 | Out of scope; Steam/store art and masters. |
| `visuals/generated/hub_marks` | 4 | 42,377,682 | 40.41 | Out of scope; hub mark/capsule source art. |
| `visuals/generated/runtime` | 35 | 3,518,245 | 3.36 | Already comparatively small runtime art. |
| `visuals/generated/buildings` | 31 | 46,632,415 | 44.47 | Out of scope; building masters and sprite derivatives. |

Folder totals include preserved originals after V17, so they are not runtime-download totals.

---

## In-Scope Runtime Replacements

| Runtime role | Original path | Original dimensions | Original bytes | New runtime path(s) | New dimensions | New bytes |
|---|---|---:|---:|---|---:|---:|
| Drop icon | `visuals/generated/drops/_originals/silt_glass.png` | 4096x4096 | 14,639,162 | `optimized/silt_glass_192.webp`, `optimized/silt_glass_256.webp` | 192x192, 256x256 | 15,570 |
| Drop icon | `visuals/generated/drops/_originals/canal_spool.png` | 4096x4096 | 14,373,376 | `optimized/canal_spool_192.webp`, `optimized/canal_spool_256.webp` | 192x192, 256x256 | 45,460 |
| Drop icon | `visuals/generated/drops/_originals/drain_hook.png` | 4096x4096 | 4,329,610 | `optimized/drain_hook_192.webp`, `optimized/drain_hook_256.webp` | 192x192, 256x256 | 4,870 |
| Drop icon | `visuals/generated/drops/_originals/pebble_knot.png` | 4096x4096 | 15,765,086 | `optimized/pebble_knot_192.webp`, `optimized/pebble_knot_256.webp` | 192x192, 256x256 | 55,636 |
| Drop icon | `visuals/generated/drops/_originals/amber_loupe.png` | 4096x4096 | 7,461,286 | `optimized/amber_loupe_192.webp`, `optimized/amber_loupe_256.webp` | 192x192, 256x256 | 3,546 |
| Drop icon | `visuals/generated/drops/_originals/wick_trimmer.png` | 4096x4096 | 3,837,830 | `optimized/wick_trimmer_192.webp`, `optimized/wick_trimmer_256.webp` | 192x192, 256x256 | 4,758 |
| Drop icon | `visuals/generated/drops/_originals/match_tin.png` | 4096x4096 | 11,513,011 | `optimized/match_tin_192.webp`, `optimized/match_tin_256.webp` | 192x192, 256x256 | 42,998 |
| Drop icon | `visuals/generated/drops/_originals/lantern_bead.png` | 4096x4096 | 5,136,332 | `optimized/lantern_bead_192.webp`, `optimized/lantern_bead_256.webp` | 192x192, 256x256 | 27,886 |
| Tier postcard | `visuals/generated/atlas/_originals/tier_1_greenline_postcard.jpg` | 4800x3584 | 8,806,989 | `optimized/tier_1_greenline_postcard_384.webp` | 384x512 | 30,796 |

Totals:

| Group | Before bytes | After bytes | Reduction |
|---|---:|---:|---:|
| Eight drop icons | 77,055,693 | 200,724 | 76,854,969 |
| Tier 1 postcard | 8,806,989 | 30,796 | 8,776,193 |
| Combined V17 runtime target | 85,862,682 | 231,520 | 85,631,162 |

Acceptance checks:

| Check | Result |
|---|---:|
| All sixteen drop WebP derivatives | 200,724 bytes, under 200 KiB |
| Drop 192px grid set | 80,142 bytes |
| Drop 256px hero/detail set | 120,582 bytes |
| Tier 1 postcard WebP | 30,796 bytes, under 80 KiB |
| Required reduction | Met; reduction is about 81.66 MiB, above the 40 MiB floor |

---

## Large Out-Of-Scope Files Observed

These are not runtime replacements for V17, but they should stay visible for later packaging cleanup:

| Path | Dimensions | Bytes | Reason left alone |
|---|---:|---:|---|
| `visuals/generated/capsule/cap_logo_master_v1_4k.png` | 5504x3072 | 16,379,907 | Store/capsule master. |
| `visuals/generated/hub_marks/rainline_commons_hub_mark_4k_alpha.png` | 5504x3072 | 14,168,173 | Hub mark source/master. |
| `visuals/generated/hub_marks/rainline_commons_hub_mark_4k_alpha2.png` | 5504x3072 | 14,159,531 | Hub mark source/master. |
| `visuals/generated/hub_marks/rainline_commons_hub_mark_4k.png` | 5504x3072 | 12,988,217 | Hub mark source/master. |
| `visuals/generated/drops/_raw_canal_spool.jpg` | 4096x4096 | 10,774,205 | Existing raw generation output, preserved. |
| `visuals/generated/drops/_raw_pebble_knot.jpg` | 4096x4096 | 10,678,541 | Existing raw generation output, preserved. |
| `visuals/generated/capsule/cap_logo_master_v1_raw.jpg` | 5504x3072 | 7,675,123 | Store/capsule master. |
| `visuals/generated/buildings/glowhouse_t3_skylights_master.jfif` | 2048x2048 | 2,971,308 | Building master/reference. |

---

## Notes

- The generated drop WebPs use aggressive lossy compression because the display contracts are 96px grid and 160px reveal-card hero. The full-resolution PNGs are preserved for future re-export if art quality needs a gentler pass.
- `DropIcon.tsx` selects the 192px derivative for grid/pedestal renders and the 256px derivative for detail/hero renders.
- `TierPostcard.tsx` and the Atlas visual manifest now point to the optimized WebP postcard.
- This audit intentionally does not treat preserved originals as runtime assets. Vite runtime imports are the source of truth for what the app downloads in the changed UI paths.
