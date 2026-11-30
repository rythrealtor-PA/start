#!/bin/sh
# Rebuild "Before You Tour" in one command (vertical 1080x1920, 24 fps).
set -e
LIB=/root/lemo-opuscar
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
[ -f "$HERE/fonts/Caveat-Bold.ttf" ] || sh "$HERE/tools/fonts.sh" "$HERE" "$LIB/.venv/bin/python"
[ -f "$HERE/glyphs.json" ] || "$LIB/.venv/bin/python" "$HERE/tools/skeleton.py"
cd "$LIB"
if [ ! -f "$HERE/voices/dur.json" ]; then .venv/bin/python core/tts/tts.py "$HERE/lines.json" "$HERE/voices"; fi
.venv/bin/python core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang en
.venv/bin/python "$HERE/tools/cues.py"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --size 1080x1920 --workers 2 --out "$HERE/out/video.mp4"
.venv/bin/python "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/before-you-tour.mp4" 24 1
node core/render/readcheck.mjs "$HERE" --size 1080x1920
ffmpeg -v error -y -ss 47.5 -i "$HERE/before-you-tour.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/before-you-tour.mp4"
