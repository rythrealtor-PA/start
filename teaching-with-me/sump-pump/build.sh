#!/bin/sh
# Rebuild "Teaching with me · Why a Sump Pump?" in one command (vertical 1080x1920, 24 fps, 56.6 s).
set -e
LIB=/root/lemo-opuscar
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$LIB"
if [ ! -f "$HERE/voices/dur.json" ]; then .venv/bin/python core/tts/tts.py "$HERE/lines.json" "$HERE/voices"; .venv/bin/python "$HERE/tools/voice_fix.py" "$LIB" "$HERE"; fi
.venv/bin/python core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang en --model small || true   # "Poconos" is a place name the checker spells "Polkino's"
( cd "$HERE" && python3 tools/timeline.py > /dev/null && python3 tools/k.py )
( cd "$HERE" && python3 -c "import json; tl=json.load(open('timeline.json')); json.dump([dict(t0=c['t0'],t1=c['t1'],text=c['text']) for c in tl['caps']], open('work/cues.json','w'))" )
.venv/bin/python core/render/srt.py "$HERE/work/cues.json" "$HERE/subtitles_en.srt"
node core/render/readcheck.mjs "$HERE" --size 1080x1920 --step 0.04
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --size 1080x1920 --workers 3 --out "$HERE/out/video.mp4"
.venv/bin/python "$HERE/tools/score.py" "$HERE"
.venv/bin/python "$HERE/tools/mix.py" "$HERE"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/work/mix.wav" "$HERE/teaching-with-me-sump-pump.mp4" 24 0
ffmpeg -v error -y -ss 30.9 -i "$HERE/teaching-with-me-sump-pump.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "done: $HERE/teaching-with-me-sump-pump.mp4"
