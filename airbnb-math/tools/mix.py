# Voice-only mix (no music, no SFX): each processed line at its start, loudness -14 LUFS, padded to the film length.
import json, subprocess, sys
V = sys.argv[1] if len(sys.argv) > 1 else 'A'
T = json.load(open(f'timeline_{V}.json'))
ins, flt = [], []
for i, lid in enumerate(T['order']):
    ins += ['-i', f'voices/proc/{lid}.wav']; d = int(round(T['starts'][lid] * 1000)); flt.append(f'[{i}:a]aresample=48000,adelay={d}|{d}[v{i}]')
n = len(T['order'])
flt.append(''.join(f'[v{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,apad=whole_dur={T["end"]},atrim=0:{T["end"]},loudnorm=I=-14:TP=-1.5:LRA=7[a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(flt), '-map', '[a]', '-ac', '2', '-ar', '48000', f'work/mix_{V}.wav'], check=True)
out = subprocess.run(['ffmpeg', '-i', f'work/mix_{V}.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(V, [l.strip() for l in out.splitlines() if l.strip().startswith(('I:', 'Peak:'))][-2:])
