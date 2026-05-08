#!/usr/bin/env bash
# Convert raw ElevenLabs SFX MP3s to spec-compliant OGGs.
# Per-sting: trim to target duration, fade out tail, loudnorm to -14 LUFS, encode OGG vorbis.
set -euo pipefail

FFMPEG="/c/Users/15516/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1.1-full_build/bin/ffmpeg.exe"
DIR="$(cd "$(dirname "$0")/.." && pwd)/public/audio/stings"

# format: name|target_sec|fade_start_sec|fade_dur_sec
SPECS=(
  "sfx_project_complete|0.85|0.55|0.30"
  "sfx_route_unlock|0.68|0.50|0.18"
  "sfx_seal_purchase|0.88|0.65|0.23"
  "sfx_primer_purchase|0.68|0.50|0.18"
  "sfx_expedition_depart|1.50|1.10|0.40"
  "sfx_expedition_return|2.00|1.55|0.45"
  "sfx_watershed_ceremony|3.00|2.40|0.60"
  "sfx_major_expedition_launch|2.50|1.95|0.55"
)

for spec in "${SPECS[@]}"; do
  IFS='|' read -r name dur fade_start fade_dur <<< "$spec"
  src="$DIR/_raw_$name.mp3"
  dst="$DIR/$name.ogg"
  echo "=== $name (trim to ${dur}s, fade out from ${fade_start}s for ${fade_dur}s) ==="
  "$FFMPEG" -y -i "$src" \
    -t "$dur" \
    -af "afade=t=out:st=${fade_start}:d=${fade_dur},loudnorm=I=-14:LRA=7:tp=-1" \
    -c:a libvorbis -q:a 5 -ar 44100 -ac 2 \
    "$dst" 2>&1 | tail -3
  echo
done

echo "Done. Final files:"
ls -la "$DIR"/*.ogg
