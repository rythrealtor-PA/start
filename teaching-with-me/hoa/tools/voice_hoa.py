# "HOA" read as one word: lines whose text has "Hoa" are re-voiced from phonemes, with the word as hˈoʊʌ ("HOH-uh").
# Kokoro's own reading (hˈoʊə) trails off and is heard as "hallway"; with the fuller last vowel, speech recognition
# hears "HOA" in context. Run after core/tts/tts.py:  python tools/voice_hoa.py <lib> <project>
import sys, json, os
import numpy as np, soundfile as sf
LIB, HERE = sys.argv[1], sys.argv[2]
os.chdir(os.path.join(LIB, 'core', 'tts'))
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
lines = json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8'))
vdir = os.path.join(HERE, 'voices'); dur = json.load(open(os.path.join(vdir, 'dur.json')))
for L in lines:
    if 'Hoa' not in L['text']: continue
    ph = k.tokenizer.phonemize(L['text'], 'en-us')
    assert 'hˈoʊə' in ph, (L['id'], ph)
    ph = ph.replace('hˈoʊə', 'hˈoʊʌ')
    a, sr = k.create(ph, voice=L['voice'], speed=L.get('speed', .92), lang='en-us', is_phonemes=True)
    nz = np.where(np.abs(a) > np.abs(a).max() * .02)[0]
    a = a[max(0, nz[0] - int(.03 * sr)): nz[-1] + int(.08 * sr)]          # same trim as tts.py
    sf.write(os.path.join(vdir, f"{L['id']}.wav"), a, sr); dur[L['id']] = round(len(a) / sr, 3)
    print(L['id'], dur[L['id']], ph)
json.dump(dur, open(os.path.join(vdir, 'dur.json'), 'w', encoding='utf-8'), indent=1)
