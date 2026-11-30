#!/bin/sh
# Rebuild "Don't Be Matthew" from the presenter video (src/matthew_src.mp4) in one command.
set -e
LIB=/root/lemo-opuscar
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
cd "$HERE"
[ -f src/matthew_src.mp4 ] || { echo "put the presenter video at src/matthew_src.mp4"; exit 1; }
[ -d .venv ] || { python3 -m venv .venv && .venv/bin/pip install -q mediapipe opencv-python-headless numpy; }
# 1. words + captions, face track, voice clean-up
python3 tools/timeline.py > /dev/null
[ -f work/face.json ] || .venv/bin/python -I tools/track.py
ffmpeg -v error -y -i src/matthew_src.mp4 -vn -ac 1 -ar 48000 -c:a pcm_s24le work/voice_raw.wav
ffmpeg -v error -y -i work/voice_raw.wav -af "highpass=f=75,afftdn=nr=12:nf=-44:tn=1,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3800:t=q:w=1.4:g=2.5,equalizer=f=9000:t=h:w=2000:g=1.5,deesser=i=0.3,acompressor=threshold=0.12:ratio=3:attack=6:release=90:makeup=1.6,agate=threshold=0.012:ratio=2.5:range=0.2:attack=4:release=180:knee=3,alimiter=limit=0.9:level=false" -c:a pcm_s24le work/voice.wav
# 2. the overlay, two transparent layers
N=1122
rm -rf work/front work/back
( cd "$LIB" && for k in 0 1 2 3; do node "$HERE/tools/capture.mjs" "$HERE" front $((k*N/4)) $(((k+1)*N/4)) & done; node "$HERE/tools/capture.mjs" "$HERE" back 895 $N & wait )
# 3. sound: events -> score -> mix
( cd "$LIB" && node core/render/events.mjs "$HERE" --size 1080x1920 && .venv/bin/python "$HERE/tools/score.py" "$HERE" && .venv/bin/python "$HERE/tools/mix.py" "$HERE" )
# 4. composite (plate -> back layer behind the presenter -> front layer) and master
for k in 0 1 2 3 4 5; do .venv/bin/python -I tools/composite.py video work/comp$k.mp4 $((k*N/6)) $(((k+1)*N/6)) & done; wait
printf "file 'comp%d.mp4'\n" 0 1 2 3 4 5 > work/parts.txt
ffmpeg -v error -y -f concat -safe 0 -i work/parts.txt -c copy work/video.mp4
( cd "$LIB" && sh core/render/mux.sh "$HERE/work/video.mp4" "$HERE/work/mix.wav" "$HERE/dont-be-matthew.mp4" 30 0 )
ffmpeg -v error -y -ss 30.5 -i dont-be-matthew.mp4 -frames:v 1 -q:v 2 poster.jpg
python3 -c "import json; T=json.load(open('timeline.json')); json.dump([dict(t0=c['t0'],t1=c['t1'],text=c['text']) for c in T['caps']], open('work/cues.json','w'))"
( cd "$LIB" && .venv/bin/python core/render/srt.py "$HERE/work/cues.json" "$HERE/subtitles_en.srt" )
echo "done: $HERE/dont-be-matthew.mp4"
