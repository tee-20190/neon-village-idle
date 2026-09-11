"""
Surgical CRT desat for Gearwell hero v5.2.

Masks saturated-cyan pixels in two screen regions and applies a
hue/saturation/value shift to match the warm village color palette.

Target shift per CRT pixel:
- Hue: -12 deg (cyan -> mint-leaning)
- Saturation: subtract 0.30, clamped to [0, 1]
- Value: subtract 0.18, clamped to [0, 1]

Mask strategy: select pixels in saturated-cyan range (high B+G, low R, high
saturation, mid-high value). Tight enough to skip atmospheric haze and lantern rim.
"""

import argparse
import colorsys
from pathlib import Path
import sys


def shift_hsv(rgb_arr, mask, dh_deg, ds_frac, dv_frac):
    """Return a copy with HSV shifted where mask is True."""
    import numpy as np

    out = rgb_arr.copy()
    ys, xs = np.where(mask)
    if len(ys) == 0:
        return out
    pixels = rgb_arr[ys, xs].astype(np.float32) / 255.0
    dh = dh_deg / 360.0
    for i in range(len(ys)):
        r, g, b = pixels[i]
        h, s, v = colorsys.rgb_to_hsv(r, g, b)
        h = (h + dh) % 1.0
        s = max(0.0, min(1.0, s + ds_frac))
        v = max(0.0, min(1.0, v + dv_frac))
        nr, ng, nb = colorsys.hsv_to_rgb(h, s, v)
        out[ys[i], xs[i]] = [int(nr * 255), int(ng * 255), int(nb * 255)]
    return out


def build_crt_mask(rgb):
    """
    Pixel mask for the two CRT salvage screens.

    The screens glow as saturated cyan: R ~ 80-150, G ~ 200-240, B ~ 220-250.
    Saturation must be high enough to exclude atmospheric haze (which is desaturated
    cyan) and the secondary smaller gear region (also veiled cyan haze).

    Spatial guard: restrict to two rectangular ROIs that contain the screens.
    """
    import numpy as np

    r = rgb[:, :, 0].astype(np.int16)
    g = rgb[:, :, 1].astype(np.int16)
    b = rgb[:, :, 2].astype(np.int16)

    # color predicate: cyan-dominant + saturated + bright
    cyan_dom = (b > r + 40) & (g > r + 30)
    saturated = (g + b - 2 * r) > 80
    bright = (g + b) > 320
    color_mask = cyan_dom & saturated & bright

    h, w = rgb.shape[:2]
    spatial = np.zeros((h, w), dtype=bool)
    # mid-left CRT screen ROI (balcony, left of left iron pillar)
    spatial[int(h * 0.32):int(h * 0.58), int(w * 0.08):int(w * 0.22)] = True
    # mid-right CRT screen ROI (right shopfront/counter, right of right pillar foot)
    spatial[int(h * 0.40):int(h * 0.65), int(w * 0.78):int(w * 0.95)] = True

    return color_mask & spatial


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Source hero image")
    parser.add_argument("output", type=Path, help="Output PNG (use a separate file)")
    parser.add_argument("--debug-mask", type=Path, help="Optional mask preview PNG")
    args = parser.parse_args()
    if not args.source.is_file():
        parser.error("source image does not exist")
    paths = [args.source.resolve(), args.output.resolve()]
    if args.debug_mask:
        paths.append(args.debug_mask.resolve())
    if len(paths) != len(set(paths)):
        parser.error("source, output and debug mask must use distinct paths")
    # Keep --help usable without installing optional asset-processing packages.
    import numpy as np
    from PIL import Image

    print(f"reading {args.source}")
    img = Image.open(args.source).convert("RGB")
    rgb = np.array(img)
    print(f"shape: {rgb.shape}")

    mask = build_crt_mask(rgb)
    n = int(mask.sum())
    print(f"mask pixels: {n} ({n / mask.size * 100:.2f}% of image)")
    if n == 0:
        print("ERROR: empty mask - color predicate too strict or ROI wrong")
        sys.exit(1)
    if n > 0.05 * mask.size:
        print(f"WARNING: mask covers >5% of image ({n / mask.size * 100:.2f}%) - may be over-inclusive")

    # write debug mask
    if args.debug_mask:
        dbg = np.zeros_like(rgb)
        dbg[mask] = [255, 0, 255]  # magenta highlight on masked pixels
        blend = (rgb * 0.6 + dbg * 0.4).astype(np.uint8)
        args.debug_mask.parent.mkdir(parents=True, exist_ok=True)
        Image.fromarray(blend).save(args.debug_mask, "PNG")
        print(f"debug mask written: {args.debug_mask}")

    # Apply an additive shift in normalized HSV space.
    out = shift_hsv(rgb, mask, dh_deg=-12.0, ds_frac=-0.30, dv_frac=-0.18)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(out).save(args.output, "PNG")
    print(f"output: {args.output}")


if __name__ == "__main__":
    main()
