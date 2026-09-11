# Optional asset utilities

The browser app needs only the root npm workflow. These utilities prepare media
and are not required by `npm ci`, tests, the build, or gameplay.

## Sound effects

Requires Bash and FFmpeg with libvorbis. Install FFmpeg on PATH, or set `FFMPEG`
to its executable path. Inputs are the eight `_raw_sfx_*.mp3` files named in
[convert-sfx-stings.sh](convert-sfx-stings.sh); raw files are not bundled.

```sh
bash scripts/convert-sfx-stings.sh audio-staging output/stings
```

The second argument selects the output directory. Without arguments both paths
refer to `public/audio/stings`, which replaces existing OGGs. The script checks
all inputs before conversion. Review generated audio before replacing runtime
files; it trims, fades, normalizes and encodes at 44.1 kHz stereo.

## Gearwell screen color correction

Requires Python 3, Pillow and NumPy in an environment of your choice:

```sh
python -m pip install Pillow numpy
python scripts/fixup_gearwell_crt_desat.py --help
python scripts/fixup_gearwell_crt_desat.py source.png output/hero.png --debug-mask output/mask.png
```

Use distinct source, output and debug-mask paths. This utility is specific to
the recorded hero composition: normalized rectangular regions isolate its two
screens. It is not a general-purpose image correction filter. Inspect the mask
before using its output. The original image and the current runtime assets are
not modified by the documented example.
