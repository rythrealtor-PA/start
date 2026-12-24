# Voice-only mix (no music, no effects): each line levelled, placed at its start; the whole track to about -14 LUFS.
import json, subprocess
T = json.load(open('timeline.json')); D = T['end']; ids = sorted(T['starts'])
ins, flt = [], []
for i, k in enumerate(ids):
    ins += ['-i', f'voices/{k}.mp3']; ms = int(round(T['starts'][k] * 1000))
    flt.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=mono,loudnorm=I=-16:TP=-2:LRA=7,adelay={ms}|{ms},apad=whole_dur={D}[a{i}]")
flt.append(''.join(f'[a{i}]' for i in range(len(ids))) + f"amix=inputs={len(ids)}:normalize=0:duration=longest,atrim=0:{D},volume=0dB,aresample=48000,pan=stereo|c0=c0|c1=c0[out]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(flt), '-map', '[out]', '-ar', '48000', 'work/mix.wav'], check=True)
