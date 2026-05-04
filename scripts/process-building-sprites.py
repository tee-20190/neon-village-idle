"""
Post-process approved building PNGs into sprite-ready 512x512 canvases.

Why: Buildings were generated at 1024x1024 OR 1254x1254. Codex's smoke test
(output/asset-smoke/desktop-cli.png) confirmed two issues:
  1. Subject framing too tight (no transparent padding around the building).
  2. Five of six buildings have NO alpha channel at all (corners alpha=255) —
     they're opaque rectangles with the building rendered into a full
     atmospheric scene. Only glowhouse_t1 has true transparent edges.

Codex's spec for sprite-ready format:
  - 512x512 canvas
  - subject 60-65% of canvas (~310-335px in larger dim)
  - subject horizontally centered, bottom-anchored with consistent padding
  - tier sets (t1, t2, t3) share the same scale factor so the building footprint
    is stable across tiers; only the upgrades add visual content above

Pipeline per file:
  1. Open RGBA.
  2. If corners are opaque (no real alpha mask), flood-fill from canvas corners
     with color tolerance to remove atmospheric background → genuine transparent.
  3. Threshold alpha to find true subject bbox.
  4. Scale subject by tier-set scale factor (so tier consistency holds).
  5. Paste onto 512x512 canvas, horizontally centered, bottom-anchored.

Inputs: visuals/generated/buildings/*.png (the approved generations).
Outputs: visuals/generated/buildings/sprites/*.png (sprite-ready 512x512).
Originals stay in place as masters.
"""

import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INPUT_DIR = os.path.join(ROOT, "visuals", "generated", "buildings")
OUTPUT_DIR = os.path.join(INPUT_DIR, "sprites")

TARGET_SIZE = 512
SUBJECT_MAX = 320       # ~62.5% of 512 (mid of codex's 60-65% spec)
BOTTOM_PADDING = 24     # consistent base position for Phaser bottom-anchor

# Tier sets share scale across tiers so building footprint is stable
TIER_SETS = [
    ["glowhouse_t1.png", "glowhouse_t2.png", "glowhouse_t3.png"],
    ["solder_nook_t1.png", "solder_nook_t2.png", "solder_nook_t3.png"],
    ["lantern_gate_t1.png", "lantern_gate_t2.png", "lantern_gate_t3.png"],
    ["project_board_t1.png", "project_board_t2.png", "project_board_t3.png"],
]
SOLO = []


ALPHA_THRESHOLD = 64        # ignore atmospheric haze; find the real subject
FLOOD_THRESHOLD = 60        # color-distance tolerance for background flood-fill
FLOOD_SEED_INSET = 0        # how far inside the canvas corner to seed (0 = exact corner)


def needs_floodfill(img):
    """True when the canvas has no transparent corners (opaque background)."""
    w, h = img.size
    alpha = img.split()[-1]
    corners = [alpha.getpixel((0, 0)), alpha.getpixel((w-1, 0)),
               alpha.getpixel((0, h-1)), alpha.getpixel((w-1, h-1))]
    return all(a > 240 for a in corners)


def floodfill_corners(img):
    """Flood-fill background from each canvas corner (and edge midpoints) so
    atmospheric sky/haze becomes transparent. Returns a new image."""
    out = img.copy()
    w, h = out.size
    seeds = [
        (FLOOD_SEED_INSET, FLOOD_SEED_INSET),
        (w-1-FLOOD_SEED_INSET, FLOOD_SEED_INSET),
        (FLOOD_SEED_INSET, h-1-FLOOD_SEED_INSET),
        (w-1-FLOOD_SEED_INSET, h-1-FLOOD_SEED_INSET),
        (w//2, FLOOD_SEED_INSET),
        (FLOOD_SEED_INSET, h//2),
        (w-1-FLOOD_SEED_INSET, h//2),
        (w//2, h-1-FLOOD_SEED_INSET),
    ]
    for seed in seeds:
        ImageDraw.floodfill(out, seed, (0, 0, 0, 0), thresh=FLOOD_THRESHOLD)
    return out


def open_with_bbox(path):
    img = Image.open(path).convert("RGBA")
    if needs_floodfill(img):
        img = floodfill_corners(img)
    alpha = img.split()[-1]
    thresholded = alpha.point(lambda a: 255 if a >= ALPHA_THRESHOLD else 0)
    bbox = thresholded.getbbox()
    if bbox is None:
        bbox = (0, 0, img.size[0], img.size[1])
    return img, bbox


def write_sprite(img, bbox, scale, output_path):
    cropped = img.crop(bbox)
    cw, ch = cropped.size
    new_w = max(1, int(round(cw * scale)))
    new_h = max(1, int(round(ch * scale)))
    cropped = cropped.resize((new_w, new_h), Image.LANCZOS)
    canvas = Image.new("RGBA", (TARGET_SIZE, TARGET_SIZE), (0, 0, 0, 0))
    px = (TARGET_SIZE - new_w) // 2
    py = TARGET_SIZE - BOTTOM_PADDING - new_h
    canvas.paste(cropped, (px, py), cropped)
    canvas.save(output_path, optimize=True)
    return new_w, new_h, px, py


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    print(f"Output: {OUTPUT_DIR}")
    print(f"Target: {TARGET_SIZE}x{TARGET_SIZE}, subject max {SUBJECT_MAX}px, bottom pad {BOTTOM_PADDING}px")
    print()

    for tier_set in TIER_SETS:
        print(f"Tier set: {tier_set}")
        loaded = []
        for fn in tier_set:
            path = os.path.join(INPUT_DIR, fn)
            img, bbox = open_with_bbox(path)
            loaded.append((fn, img, bbox))
        max_w = max((bb[2] - bb[0]) for _, _, bb in loaded)
        max_h = max((bb[3] - bb[1]) for _, _, bb in loaded)
        scale = SUBJECT_MAX / max(max_w, max_h)
        print(f"  union bbox: {max_w}x{max_h}, scale={scale:.4f}")
        for fn, img, bbox in loaded:
            out = os.path.join(OUTPUT_DIR, fn)
            w, h, x, y = write_sprite(img, bbox, scale, out)
            print(f"    {fn}: bbox {bbox[2]-bbox[0]}x{bbox[3]-bbox[1]} -> {w}x{h} at ({x},{y})")
        print()

    for fn in SOLO:
        path = os.path.join(INPUT_DIR, fn)
        img, bbox = open_with_bbox(path)
        bw, bh = bbox[2] - bbox[0], bbox[3] - bbox[1]
        scale = SUBJECT_MAX / max(bw, bh)
        print(f"Solo: {fn}: bbox {bw}x{bh}, scale={scale:.4f}")
        out = os.path.join(OUTPUT_DIR, fn)
        w, h, x, y = write_sprite(img, bbox, scale, out)
        print(f"    -> {w}x{h} at ({x},{y})")
        print()


if __name__ == "__main__":
    main()
