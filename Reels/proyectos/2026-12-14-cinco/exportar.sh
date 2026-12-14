#!/bin/bash
# exportar.sh entrada.mp4 salida.mp4 [crf maxrate]  → audio a -14 LUFS (2 pasadas) + H.264 para celular
set -e
IN=$1; OUT=$2; CRF=${3:-20}; MR=${4:-8M}
J=$(ffmpeg -hide_banner -i "$IN" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$IN" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:v libx264 -preset slow -crf $CRF -maxrate $MR -bufsize $((${MR%M}*2))M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
