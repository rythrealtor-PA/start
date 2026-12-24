# Builds timeline.json (absolute line starts, per-character alignment, words) and subtitles_en.srt from the
# ElevenLabs takes in voices/ (lNN.mp3 + lNN.json with character timestamps).
import json, re
WHO = {'TX3LPaxmHKxFdv7VOQHJ': 'buyer', 'EXAVITQu4vr4xnSDxMaL': 'realtor', 'XA3P1cj7XJexe6Zq0ATX': 'suit'}
START = {'l01': .25, 'l02': 3.15, 'l03': 5.05, 'l04': 7.85, 'l05': 16.85, 'l06': 19.55, 'l07': 22.45, 'l08': 25.35, 'l09': 32.45, 'l10': 38.15, 'l11': 46.15, 'l12': 51.45, 'l13': 60.6, 'l14': 62.05}
lines = json.load(open('voices/lines.json')); out = {'lines': [], 'DUR': 69.0}
for L in lines:
    a = json.load(open(f"voices/{L['id']}.json"))['alignment']; t0 = START[L['id']]
    ch, s, e = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
    words, cur = [], None
    for c, cs, ce in zip(ch, s, e):
        if c.isspace():
            if cur: words.append(cur); cur = None
            continue
        if cur is None: cur = {'w': '', 's': round(t0 + cs, 3)}
        cur['w'] += c; cur['e'] = round(t0 + ce, 3)
    if cur: words.append(cur)
    out['lines'].append({'id': L['id'], 'who': WHO[L['voice']], 'text': L['text'], 't0': t0, 't1': round(t0 + e[-1], 3),
                         'al': {'chars': ch, 'starts': [round(t0 + x, 3) for x in s], 'ends': [round(t0 + x, 3) for x in e]}, 'words': words})
json.dump(out, open('timeline.json', 'w'))
def ts(x): h, m = int(x // 3600), int(x % 3600 // 60); return f"{h:02d}:{m:02d}:{x % 60:06.3f}".replace('.', ',')
srt = []
for i, L in enumerate(out['lines'], 1): srt.append(f"{i}\n{ts(L['t0'])} --> {ts(L['t1'] + .2)}\n{L['text']}\n")
open('subtitles_en.srt', 'w').write('\n'.join(srt))
for L in out['lines']: print(L['id'], L['who'], L['t0'], L['t1'], len(L['words']))
