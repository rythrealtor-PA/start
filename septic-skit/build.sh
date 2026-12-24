#!/bin/sh
# Rebuild "What's a septic system?" (vertical 1080x1920, 30 fps, 69 s). Voices: voices/*.mp3 (ElevenLabs, made once).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE"
[ -d node_modules/three ] || npm install --no-audit --no-fund
python3 tools/timeline.py > /dev/null
python3 tools/mix.py > /dev/null && ffmpeg -v error -y -i work/mix.wav -af "volume=-2dB,apad=whole_dur=69" -ar 48000 work/mix2.wav
node ../tools/render.cjs . video --fps 30 --workers 3 --out out/video.mp4
ffmpeg -v error -y -i out/video.mp4 -i work/mix2.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart septic-skit-buyer-runs-away.mp4
echo "done: $HERE/septic-skit-buyer-runs-away.mp4"
