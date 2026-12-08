#!/bin/sh
# Rebuild "How Much Is Your Home Worth?" in one command (vertical 1080x1920, 24 fps, 72 s).
set -e
LIB=/root/lemo-opuscar
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
[ -f "$HERE/fonts/Caveat-Bold.ttf" ] || sh "$HERE/tools/fonts.sh" "$HERE" "$LIB/.venv/bin/python"
[ -f "$HERE/glyphs.json" ] || "$LIB/.venv/bin/python" "$HERE/tools/skeleton.py"
cd "$LIB"
if [ ! -f "$HERE/voices/dur.json" ]; then .venv/bin/python core/tts/tts.py "$HERE/lines.json" "$HERE/voices"; fi
.venv/bin/python core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang en --model small
.venv/bin/python "$HERE/tools/cues.py"
node core/render/readcheck.mjs "$HERE" --size 1080x1920 --step 0.04
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --size 1080x1920 --workers 3 --out "$HERE/out/video.mp4"
.venv/bin/python "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/home-worth.mp4" 24 1
ffmpeg -v error -y -ss 62.3 -i "$HERE/home-worth.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/home-worth.mp4"
