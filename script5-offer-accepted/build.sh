#!/bin/sh
# Rebuild "Script 5 · You Accepted an Offer" in one command (vertical 1080x1920, 24 fps).
set -e
LIB=/root/lemo-opuscar
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$LIB"
[ -f "$HERE/voices/dur.json" ] || .venv/bin/python core/tts/tts.py "$HERE/lines.json" "$HERE/voices"
.venv/bin/python core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang en
( cd "$HERE" && python3 tools/timeline.py > /dev/null && python3 tools/k.py )
node core/render/readcheck.mjs "$HERE" --size 1080x1920
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --size 1080x1920 --workers 2 --out "$HERE/out/video.mp4"
.venv/bin/python "$HERE/tools/score.py" "$HERE"
.venv/bin/python "$HERE/tools/mix.py" "$HERE"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/work/mix.wav" "$HERE/you-accepted-an-offer.mp4" 24 0
ffmpeg -v error -y -ss 28.0 -i "$HERE/you-accepted-an-offer.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/you-accepted-an-offer.mp4"
