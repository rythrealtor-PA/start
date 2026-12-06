#!/bin/bash
set -e
cd /home/user/start/Reels
P=proyectos/2026-12-06-tres; S=/root/.claude/skills/synced/11997e79-5e1e-4e43-bcf5-06db68728ec1_37546017-43c4-45af-bef0-3bca7b02e9c2/editar-reels/scripts
for i in 1 2 3; do
  python3 herramientas/text_behind.py --input tomas/2026-12-06/video$i.mp4 --spec $P/hook$i.json --output $P/h$i.mp4
  python3 herramientas/bere.py --input $P/h$i.mp4 --spec $P/hl$i.json --output $P/b$i.mp4
  python3 $S/captions.py --words $P/palabras${i}_desde6.json --keywords "$(cat $P/kw$i.txt)" --style marca/estilo.md --fontsdir marca/fuentes --size 62 --y 1330 --max-words 4 --output $P/subs$i.ass --burn $P/b$i.mp4 --burn-out $P/c$i.mp4
  J=$(ffmpeg -i $P/c$i.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
  ffmpeg -v error -y -i $P/c$i.mp4 -c:v libx264 -preset slow -crf 20 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -c:a aac -b:a 192k -ar 48000 -movflags +faststart $P/video${i}_final.mp4
done
echo TODO_LISTO
