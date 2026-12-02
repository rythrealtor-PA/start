"""Genera bere_final.json emparejando los bloques con las palabras de montajeN.json (uso: python3 armar_bere.py montaje3.json)."""
import json, sys, unicodedata
w = json.load(open(sys.argv[1]))['words']
norm = lambda s: unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode().strip('.,?¿!¡ ')
toks = [norm(x['w']) for x in w]; pos = 0
def block(spec):
    global pos
    lines = []
    for ln in spec:
        out = []
        for item in ln.split():
            t, c = item.rsplit('/', 1)
            parts = ['8', 'y', '30'] if t == '8:30' else [norm(t)]
            while toks[pos] != parts[0]: pos += 1
            st = w[pos]['start']; pos += len(parts)
            out.append([t.upper() if c == 'y' else t, c, round(st, 2)])
        lines.append(out)
    return lines
BL = [["Las/w entradas/y", "acaban/w de/w", "agotarse/y"],
 ["Quiero/w agradecer/w", "a/w todos/y", "por/w su/w interés/y"],
 ["y/w a/w los/w", "inscritos/y", "recordarle/w"],
 ["que/w los/w espero/w", "el/w día/w sábado/y", "5/y de/y diciembre/y"],
 ["desde/w las/w", "8/y de/y la/y mañana/y"],
 ["El/w registro/y", "empezará/w a/w las/w", "8/y de/y la/y mañana/y"],
 ["y/w a/w las/w", "8:30/y en/y punto/y"],
 ["empezaremos/w con/w", "el/w programa/y"],
 ["Quiero/w recordarles/w", "lo/w siguiente/y"],
 ["La/w entrada/y", "debe/w haberte/w llegado/w", "al/w correo/y"],
 ["Es/w un/w QR/y", "que/w es/w", "intransferible/y"],
 ["Será/w una/w jornada/y", "muy/w interesante/y"],
 ["donde/w aprenderá/w", "a/w formar/y", "tu/w empresa/y"],
 ["de/w administración/y", "de/w edificios/y"],
 ["Ahí/w nos/w", "vemos/y"]]
blocks = [block(b) for b in BL]
dur = float(sys.argv[2]) if len(sys.argv) > 2 else 99
out = []
for k, ls in enumerate(blocks):
    st = ls[0][0][2]; en = (blocks[k + 1][0][0][2] - 0.06) if k + 1 < len(blocks) else dur
    out.append({"start": st, "end": round(en, 2), "y": 1320, "size": 135, "lines": ls})
for b in out:
    for l in b['lines']:
        for x in l:
            if x[0] == 'aprenderá': x[0] = 'aprenderás'
json.dump({"blocks": out}, open('bere_final.json', 'w'), indent=1, ensure_ascii=False)
for b in out: print(f"{b['start']:5.2f}-{b['end']:5.2f}", ' / '.join(' '.join(t for t, c, a in l) for l in b['lines']))
