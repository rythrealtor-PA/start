# Voice-only mix (no music, no effects): each ElevenLabs line levelled to -16 LUFS, placed at its start time,
# then the whole track to -14 LUFS / -1.5 dBTP, 48 kHz stereo -> work/mix.wav
import json, subprocess, os
os.makedirs('work', exist_ok=True)
T = json.load(open('timeline.json')); D = T['DUR']
ins, flt = [], []
for i, L in enumerate(T['lines']):
    ins += ['-i', f"voices/{L['id']}.mp3"]
    ms = int(round(L['t0'] * 1000))
    flt.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=mono,loudnorm=I=-16:TP=-2:LRA=7,adelay={ms}|{ms},apad=whole_dur={D}[a{i}]")
n = len(T['lines'])
flt.append(''.join(f'[a{i}]' for i in range(n)) + f"amix=inputs={n}:normalize=0:duration=longest,atrim=0:{D},loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,pan=stereo|c0=c0|c1=c0[out]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(flt), '-map', '[out]', '-ar', '48000', 'work/mix.wav'], check=True)
print('work/mix.wav')
