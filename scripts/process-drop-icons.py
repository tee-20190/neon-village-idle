"""
Post-process JPG drop-icon outputs from Google AI Studio into transparent-background PNGs.

Google AI Studio (NB2 Pro / Nano Banana) exports JPG only — JPG cannot carry an
alpha channel. Two background patterns appear in practice:

  1. Solid-color BG (when prompt specifies #080a12) — flood-fill removes the
     solid color cleanly.
  2. Transparency-checkerboard pattern (when prompt specifies "transparent
     background" — the model paints the design-tool transparency-indicator grid
     that bakes into the JPG) — flood-fill at tolerance 60 catches both grey
     shades because they sit within color-distance tolerance of each other.

Both patterns work with the same pipeline: open as RGBA, flood-fill from corner
seeds with tolerance 60, save PNG with real alpha. This makes the prompt
flexible — whichever BG style the model produces, the post-process recovers it.

Optional --include-enclosed flag does an additional global pass that converts
ANY pixel matching the corner signature (within tolerance) to alpha=0, regardless
of connectivity. Use this for icons where the model rendered an interior region
(e.g., a glass lens center) as transparent — flood-fill from corners alone
cannot reach those enclosed regions because they are walled off by opaque
subject pixels.

CLI:
    python scripts/process-drop-icons.py <input.jpg> [--out <output.png>] \\
                                                       [--include-enclosed] \\
                                                       [--drop-id <id>]
    python scripts/process-drop-icons.py <input_dir>/ [flags...]

Default output: visuals/generated/drops/<drop_id>.png. The drop_id is inferred
from the input filename if it matches a known drop ID; otherwise pass --drop-id
explicitly or use --out for an arbitrary path.
"""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageDraw

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT_DIR = REPO_ROOT / "visuals" / "generated" / "drops"

FLOOD_TOLERANCE = 60  # color distance for connected-region flood-fill from corners
ENCLOSED_TOLERANCE = 50  # color distance for global enclosed-region wipe (tighter)
TRANSPARENT = (0, 0, 0, 0)

# Known drop IDs (mirrors §5 of docs/archive/prompts/drop_icons_v1_GEMINI_DESIGN_PROMPT.md).
# When the input filename contains one of these as a substring, it is auto-detected
# as the drop_id and the output lands at visuals/generated/drops/<drop_id>.png.
KNOWN_DROP_IDS = {
    # Canal Silt
    "silt_glass", "canal_spool", "drain_hook", "pebble_knot",
    # Lantern Watch
    "amber_loupe", "wick_trimmer", "match_tin", "lantern_bead",
    # Greenline Cuttings
    "mossglass", "fern_tube", "graft_tube", "seed_pod",
    # Beacon Relay
    "pylon_mirror", "antenna_glass", "relay_coil", "signal_pip",
    # Switchyard Hand
    "wrench_lens", "pipe_strap", "oil_cloth", "bolt_lanyard",
    # Hatch Dust
    "etched_glass", "hatch_wrench", "patina_coin", "dust_vial",
}


@dataclass(frozen=True)
class CornerSignature:
    """The set of (r,g,b) tuples sampled from the 4 image corners.

    For solid-BG inputs all 4 corners agree (one color). For checkerboard inputs
    the corners may sample either of the two alternating greys (1 or 2 colors).
    """

    colors: tuple[tuple[int, int, int], ...]


def sample_corners(img: Image.Image) -> CornerSignature:
    rgb = img.convert("RGB")
    w, h = rgb.size
    corners = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    seen: list[tuple[int, int, int]] = []
    for x, y in corners:
        c = rgb.getpixel((x, y))
        if c not in seen:
            seen.append(c)
    return CornerSignature(colors=tuple(seen))


def floodfill_from_corners(img: Image.Image, tolerance: int = FLOOD_TOLERANCE) -> Image.Image:
    """Flood-fill from 4 corners + 4 edge midpoints with tolerance.

    Catches both solid BG (one corner color) and transparency-checkerboard
    (two corner colors within tolerance of each other). The tolerance bridges
    adjacent checkerboard shades.
    """
    out = img.copy()
    w, h = out.size
    seeds: list[tuple[int, int]] = [
        (0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1),
        (w // 2, 0), (0, h // 2), (w - 1, h // 2), (w // 2, h - 1),
    ]
    for seed in seeds:
        ImageDraw.floodfill(out, seed, TRANSPARENT, thresh=tolerance)
    return out


def wipe_enclosed_matches(
    img: Image.Image,
    signature: CornerSignature,
    tolerance: int = ENCLOSED_TOLERANCE,
) -> Image.Image:
    """Global pass: convert ANY pixel matching the corner signature to alpha=0.

    Reaches enclosed BG-colored regions that flood-fill cannot — e.g. the lens
    center of an icon where the model rendered the glass as see-through. The
    risk: subject pixels that incidentally match a corner color are also wiped.
    Use only when needed (CLI flag --include-enclosed).
    """
    out = img.copy()
    pixels = out.load()
    if pixels is None:
        return out
    w, h = out.size
    sigs = signature.colors
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            for sr, sg, sb in sigs:
                if abs(r - sr) + abs(g - sg) + abs(b - sb) <= tolerance:
                    pixels[x, y] = TRANSPARENT
                    break
    return out


def infer_drop_id(input_path: Path) -> str | None:
    stem = input_path.stem.lower()
    for drop_id in KNOWN_DROP_IDS:
        if drop_id in stem:
            return drop_id
    return None


def resolve_output_path(
    input_path: Path,
    explicit_out: Path | None,
    drop_id_override: str | None,
) -> Path:
    if explicit_out is not None:
        return explicit_out
    drop_id = drop_id_override or infer_drop_id(input_path)
    if drop_id is None:
        return input_path.with_suffix(".png")
    return DEFAULT_OUTPUT_DIR / f"{drop_id}.png"


def process_one(
    input_path: Path,
    output_path: Path,
    include_enclosed: bool,
) -> None:
    img = Image.open(input_path).convert("RGBA")
    sig = sample_corners(img)
    out = floodfill_from_corners(img)
    if include_enclosed:
        out = wipe_enclosed_matches(out, sig)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    out.save(output_path, optimize=True)
    corner_str = ", ".join(f"#{r:02x}{g:02x}{b:02x}" for r, g, b in sig.colors)
    print(f"  {input_path.name} -> {output_path}")
    print(f"    corner signature: {corner_str}")
    print(f"    enclosed pass: {'on' if include_enclosed else 'off'}")


def gather_inputs(target: Path) -> list[Path]:
    if target.is_file():
        return [target]
    if target.is_dir():
        return sorted(p for p in target.iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png"})
    raise FileNotFoundError(f"Not a file or directory: {target}")


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Convert JPG drop-icon outputs to transparent-BG PNGs.")
    parser.add_argument("input", type=Path, help="JPG file or directory of JPGs from Google AI Studio")
    parser.add_argument("--out", type=Path, default=None, help="Explicit output path (overrides drop_id inference)")
    parser.add_argument(
        "--include-enclosed",
        action="store_true",
        help="Also wipe enclosed BG-colored regions not connected to corners (e.g. see-through lens centers)",
    )
    parser.add_argument(
        "--drop-id",
        type=str,
        default=None,
        help="Override drop_id inference; output lands at visuals/generated/drops/<drop_id>.png",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv if argv is not None else sys.argv[1:])
    inputs = gather_inputs(args.input)
    if not inputs:
        print(f"No images found at {args.input}", file=sys.stderr)
        return 1
    if args.out is not None and len(inputs) > 1:
        print("--out cannot be combined with a directory input", file=sys.stderr)
        return 2
    print(f"Processing {len(inputs)} file(s)")
    print(f"Default output dir: {DEFAULT_OUTPUT_DIR}")
    print()
    for input_path in inputs:
        output_path = resolve_output_path(input_path, args.out, args.drop_id)
        process_one(input_path, output_path, args.include_enclosed)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
