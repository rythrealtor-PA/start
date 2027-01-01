#!/bin/sh
# Rebuild one version: ./build.sh A  (or B). Voice only (ElevenLabs Chris), 1080x1920, 30 fps.
set -e
V=${1:-A}; HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE"; mkdir -p work out
python3 tools/timeline.py "$V" && python3 tools/mix.py "$V"
node ../tools/render.cjs . video --fps 30 --workers 3 --q "v=$V" --out "out/video_$V.mp4"
END=$(python3 -c "import json;print(json.load(open('timeline_$V.json'))['end'])")
ffmpeg -v error -y -i "out/video_$V.mp4" -i "work/mix_$V.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t "$END" -movflags +faststart "airbnb-math-$V.mp4"
echo "done: $HERE/airbnb-math-$V.mp4"
