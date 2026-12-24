#!/bin/sh
# Rebuild "What to do before you buy land" (whiteboard, vertical 1080x1920, 30 fps, 50 s). Voices: voices/*.mp3 (ElevenLabs, Dan).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE"; mkdir -p work
python3 tools/timeline.py > /dev/null && python3 tools/mix.py
node ../tools/render.cjs . video --fps 30 --workers 3 --out out/video.mp4
ffmpeg -v error -y -i out/video.mp4 -i work/mix.wav -filter_complex "[1:a]apad=whole_dur=50[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t 50 -movflags +faststart land-whiteboard-before-you-buy-land.mp4
echo "done: $HERE/land-whiteboard-before-you-buy-land.mp4"
