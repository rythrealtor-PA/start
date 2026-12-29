#!/bin/bash
# exportar_hq.sh entrada.mp4 salida.mp4 → máxima calidad para Drive: audio a -14 LUFS (2 pasadas), H.264 High crf 12 sin tope de bitrate, AAC 320k
set -e
IN=$1; OUT=$2
J=$(ffmpeg -hide_banner -i "$IN" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$IN" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:v libx264 -preset slow -profile:v high -crf 12 -pix_fmt yuv420p -c:a aac -b:a 320k -movflags +faststart "$OUT"
