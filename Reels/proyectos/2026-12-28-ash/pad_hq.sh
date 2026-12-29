#!/bin/bash
# pad_hq.sh in.mp4 out.mp4 K D → repite el último cuadro K veces para que dure D (igual que el crudo); audio copiado si ya alcanza
set -e
A=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$1")
if python3 -c "import sys; sys.exit(0 if float('$A') >= float('$4') - 0.03 else 1)"; then AU="-c:a copy"; else AU="-af apad=whole_dur=$4 -c:a aac -b:a 320k"; fi
ffmpeg -v error -y -i "$1" -vf "tpad=stop=$3:stop_mode=clone" $AU -c:v libx264 -preset slow -profile:v high -crf 11 -pix_fmt yuv420p -movflags +faststart -t "$4" "$2"
