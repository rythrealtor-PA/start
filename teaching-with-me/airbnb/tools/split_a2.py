# Line 2 is one ElevenLabs take ("…first booking... and a letter from the township."). It is cut in its silent pause
# (2.95 s, between the ellipsis and "and") so the picture can hold the first booking before the letter arrives.
# Input: voices/a2_full.wav + work/a2.align.json  ->  voices/a2a.wav, voices/a2b.wav, work/a2a.align.json, work/a2b.align.json
import json, soundfile as sf
CUT = 2.95
x, sr = sf.read('voices/a2_full.wav'); i = int(CUT * sr)
sf.write('voices/a2a.wav', x[:i], sr); sf.write('voices/a2b.wav', x[i:], sr)
a = json.load(open('work/a2.align.json')); ch, s0, s1 = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
A = {k: [] for k in ('characters', 'character_start_times_seconds', 'character_end_times_seconds')}; B = {k: [] for k in A}
for c, p, q in zip(ch, s0, s1):
    D, off = (A, 0) if p < CUT else (B, CUT)
    D['characters'].append(c); D['character_start_times_seconds'].append(round(max(0, p - off), 3)); D['character_end_times_seconds'].append(round(max(0, q - off), 3))
json.dump(A, open('work/a2a.align.json', 'w')); json.dump(B, open('work/a2b.align.json', 'w'))
print('a2a', ''.join(A['characters']).strip(), '| a2b', ''.join(B['characters']).strip())
