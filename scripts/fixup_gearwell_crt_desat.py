"""
Surgical CRT desat for Gearwell hero v5.2.

Two CRT salvage screens in the v5.2 NB2 output read as saturated cyan and break
the warm village color chord. NB2 missed this refinement three iterations in a row.
This script masks the saturated-cyan pixels and applies a hue/saturation/value shift
to land Claude.ai Design's #3 refinement post-hoc.

Target shift per CRT pixel:
- Hue: -12 deg (cyan -> mint-leaning)
- Saturation: -30%
- Value: -18%

Mask strategy: select pixels in saturated-cyan range (high B+G, low R, high
saturation, mid-high value). Tight enough to skip atmospheric haze and lantern rim.
"""

from PIL import Image
import numpy as np
import colorsys
import sys

SRC = r"C:\Users\15516\Downloads\Generated Image May 17, 2026 - 3_20PM.jpg"
DST = r"C:\Users\15516\Desktop\neon-village-idle\visuals\generated\heroes\gearwell_hero_v1.png"
DEBUG_MASK = r"C:\Users\15516\Desktop\neon-village-idle\visuals\generated\heroes\_debug_crt_mask.png"


def shift_hsv(rgb_arr, mask, dh_deg, ds_frac, dv_frac):
    """In-place HSV shift on rgb_arr where mask is True."""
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
    print(f"reading {SRC}")
    img = Image.open(SRC).convert("RGB")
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
    dbg = np.zeros_like(rgb)
    dbg[mask] = [255, 0, 255]  # magenta highlight on masked pixels
    blend = (rgb * 0.6 + dbg * 0.4).astype(np.uint8)
    Image.fromarray(blend).save(DEBUG_MASK)
    print(f"debug mask written: {DEBUG_MASK}")

    # apply CRT shift: hue -12 deg, saturation -30%, value -18%
    out = shift_hsv(rgb, mask, dh_deg=-12.0, ds_frac=-0.30, dv_frac=-0.18)
    Image.fromarray(out).save(DST, "PNG")
    print(f"output: {DST}")


if __name__ == "__main__":
    main()
