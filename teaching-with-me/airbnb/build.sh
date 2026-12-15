#!/bin/sh
# Rebuild "Teaching with me · Can You Airbnb Any House?" (vertical 1080x1920, 24 fps, 75.2 s).
# The voice lines come from ElevenLabs (voices/*.wav + work/*.align.json, made once on the creator's account); everything else runs here.
set -e
LIB=/root/lemo-opuscar
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$HERE/voices/a2a.wav" ] || ( cd "$HERE" && "$LIB/.venv/bin/python" tools/split_a2.py )
( cd "$HERE" && python3 tools/words_el.py > /dev/null )
cd "$LIB"
.venv/bin/python core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang en --model small || true
( cd "$HERE" && python3 tools/srt.py )
node core/render/readcheck.mjs "$HERE" --size 1080x1920 --step 0.04
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --size 1080x1920 --workers 3 --out "$HERE/out/video.mp4"
.venv/bin/python "$HERE/tools/music.py" "$HERE"
.venv/bin/python "$HERE/tools/mix.py" "$HERE"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/work/mix.wav" "$HERE/teaching-with-me-airbnb.mp4" 24 0
ffmpeg -v error -y -ss 63.8 -i "$HERE/teaching-with-me-airbnb.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/teaching-with-me-airbnb.mp4"
