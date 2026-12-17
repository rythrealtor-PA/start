# OpenStreetMap extracts (work/osm/*.json, from api.openstreetmap.org map calls) -> geo.json, a compact flat map in metres:
# roads by class, lakes and ponds, rivers, and the Penn Estates boundary (census place relation 8178091).
# Projection: local equirectangular around ORIGIN (accurate to <0.1 % over this ~15 km area). Run from the project folder.
import json, math, glob
ORIGIN = (41.02, -75.245)
KX = 111320 * math.cos(math.radians(ORIGIN[0])); KY = 110574
def xy(lat, lon): return [round((lon - ORIGIN[1]) * KX, 1), round(-(lat - ORIGIN[0]) * KY, 1)]
N, W, R = {}, {}, {}
for f in sorted(glob.glob('work/osm/*.json')):
    for e in json.load(open(f))['elements']:
        {'node': N, 'way': W, 'relation': R}[e['type']][e['id']] = e
def line(w): return [xy(N[n]['lat'], N[n]['lon']) for n in w['nodes'] if n in N]
CLS = {'motorway': 'motorway', 'motorway_link': 'motorway', 'trunk': 'trunk', 'trunk_link': 'trunk', 'primary': 'primary', 'primary_link': 'primary',
       'secondary': 'secondary', 'secondary_link': 'secondary', 'tertiary': 'tertiary', 'tertiary_link': 'tertiary',
       'unclassified': 'minor', 'residential': 'minor', 'living_street': 'minor'}
roads = {c: [] for c in set(CLS.values())}; names = {}
for w in W.values():
    t = w.get('tags', {}); c = CLS.get(t.get('highway'))
    if not c: continue
    pts = line(w)
    if len(pts) < 2: continue
    roads[c].append(pts)
    if t.get('name'): names.setdefault(t['name'], []).append(pts)
water, rivers = [], []
used = set()
for r in R.values():
    t = r.get('tags', {})
    if t.get('natural') == 'water' and t.get('type') == 'multipolygon':
        for m in r['members']:
            if m['type'] == 'way' and m['role'] == 'outer' and m['ref'] in W: water.append(line(W[m['ref']])); used.add(m['ref'])
for w in W.values():
    t = w.get('tags', {})
    if w['id'] in used: continue
    if t.get('natural') == 'water' and t.get('water') not in ('stream', 'river', 'canal'):
        pts = line(w)
        if len(pts) > 3 and w['nodes'][0] == w['nodes'][-1]: water.append(pts)
    elif t.get('waterway') == 'river': rivers.append(line(w))
lakes = {}
for w in W.values():
    nm = w.get('tags', {}).get('name')
    if nm in ('Highland Lake', 'Upper Twin Lake', 'Lower Twin Lake'): lakes[nm] = line(w)
cdp = json.load(open('work/osm/cdp.json'))['elements']; CN = {e['id']: e for e in cdp if e['type'] == 'node'}
bw = [e for e in cdp if e['type'] == 'way'][0]
boundary = [xy(CN[n]['lat'], CN[n]['lon']) for n in bw['nodes']]
P = json.load(open('places.json'))
pts = {k: xy(*v) for k, v in P['starts'].items()}
pts.update({k: xy(*P[k]) for k in ('dest', 'welcome', 'pool', 'sports')}); pts.update({k: xy(*v) for k, v in P['gates'].items()})
out = {'origin': ORIGIN, 'kx': KX, 'ky': KY, 'roads': roads, 'water': water, 'rivers': rivers, 'lakes': lakes, 'boundary': boundary, 'points': pts,
       'names': {k: v for k, v in names.items()}}
json.dump(out, open('geo.json', 'w'), separators=(',', ':'))
print({c: len(v) for c, v in roads.items()}, 'water', len(water), 'rivers', len(rivers), 'lakes', list(lakes), 'boundary', len(boundary))
