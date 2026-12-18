# Video 3: the car leaves the Welcome Center lot (where video 2 ends), drives Penn Estates Drive to the pool lot (zone 2, a stop),
# then on to the sports courts by Mill Drive (zone 3). Route from OSRM; the zone footprints from OpenStreetMap
# (pools 575378103 / 817648030, parking aisle 930560236; pitches 575378093/096/098/101, 1485920682-684; recreation ground 1485920685).
# -> routes3.json in geo.json metres (x east, y south).
import json, math, urllib.request, glob
G = json.load(open('geo.json')); O, KX, KY = G['origin'], G['kx'], G['ky']
def xy(lat, lon): return [round((lon - O[1]) * KX, 2), round(-(lat - O[0]) * KY, 2)]
def ll(x, y): return (O[0] - y / KY, O[1] + x / KX)
N, W = {}, {}
for f in glob.glob('work/osm/*.json'):
    for e in json.load(open(f))['elements']:
        if e['type'] == 'node': N[e['id']] = e
        elif e['type'] == 'way': W[e['id']] = e
way = lambda i: [xy(N[n]['lat'], N[n]['lon']) for n in W[i]['nodes']]
R2 = json.load(open('routes2.json')); B = R2['wc']['bldg']; bc = [sum(p[0] for p in B) / len(B), sum(p[1] for p in B) / len(B)]
PARK = min(R2['s2']['leg2'], key=lambda p: math.hypot(p[0] - bc[0], p[1] - bc[1]))      # where the car stopped in video 2
POOL_WP = (41.0401067, -75.2370665)                                                     # node 8628301234 on the pool lot aisle
pe = way(16114620)
def nearest_on(poly, p):
    best = None
    for i in range(1, len(poly)):
        a, b = poly[i - 1], poly[i]; dx, dy = b[0] - a[0], b[1] - a[1]; u = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
        q = [a[0] + dx * u, a[1] + dy * u]; d = math.hypot(q[0] - p[0], q[1] - p[1])
        if not best or d < best[0]: best = (d, q)
    return best[1]
COURTS = xy(41.0390, -75.2390); END_PE = nearest_on(pe, COURTS)
def osrm(pts):
    s = ';'.join(f'{lo:.7f},{la:.7f}' for la, lo in pts)
    url = f'https://router.project-osrm.org/route/v1/driving/{s}?overview=full&geometries=geojson&steps=true'
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'lemo-map-video/1.0'})))['routes'][0]
r = osrm([ll(*PARK), POOL_WP, ll(*END_PE)]); legs = []
for leg in r['legs']:
    pts = []
    for s in leg['steps']:
        for lon, lat in s['geometry']['coordinates']:
            q = xy(lat, lon)
            if not pts or pts[-1] != q: pts.append(q)
    legs.append(pts)
print('legs', [round(l['distance']) for l in r['legs']], 'm')
pitches = [{'sport': W[i]['tags']['sport'], 'hoops': int(W[i]['tags'].get('hoops', 0)), 'pts': way(i)} for i in (575378101, 1485920683, 1485920684, 575378098, 1485920682, 575378096, 575378093)]
out = {'park0': PARK, 'leg1': legs[0], 'leg2': legs[1], 'end_pe': END_PE,
       'z2': {'aisle': way(930560236), 'pools': [way(575378103), way(817648030)]},
       'z3': {'pitches': pitches, 'ground': way(1485920685), 'mill': [way(16127957)]},
       'pe': pe}
json.dump(out, open('routes3.json', 'w'), separators=(',', ':'))
# local frames for laying out the zones: a = along Penn Estates Drive, b = across it, toward the amenity
def unit(v): L = math.hypot(*v); return [v[0] / L, v[1] / L]
def pe_dir_at(p, span=20):
    cum = [0]
    for i in range(1, len(pe)): cum.append(cum[-1] + math.hypot(pe[i][0] - pe[i - 1][0], pe[i][1] - pe[i - 1][1]))
    best = None
    for i in range(1, len(pe)):
        a, b = pe[i - 1], pe[i]; dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); u = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L / L))
        d = math.hypot(a[0] + dx * u - p[0], a[1] + dy * u - p[1])
        if not best or d < best[0]: best = (d, cum[i - 1] + L * u)
    def at(s):
        s = max(0, min(cum[-1], s)); i = 1
        while i < len(cum) - 1 and cum[i] < s: i += 1
        k = (s - cum[i - 1]) / (cum[i] - cum[i - 1]); return [pe[i - 1][0] + (pe[i][0] - pe[i - 1][0]) * k, pe[i - 1][1] + (pe[i][1] - pe[i - 1][1]) * k]
    A, B = at(best[1] - span), at(best[1] + span); return unit([B[0] - A[0], B[1] - A[1]])
A2 = out['z2']['aisle']; o2 = [sum(p[0] for p in A2) / len(A2), sum(p[1] for p in A2) / len(A2)]
a2 = pe_dir_at(o2); pc = [sum(p[0] for p in out['z2']['pools'][0][:-1]) / 4, sum(p[1] for p in out['z2']['pools'][0][:-1]) / 4]
b2 = [-a2[1], a2[0]]
if (pc[0] - o2[0]) * b2[0] + (pc[1] - o2[1]) * b2[1] < 0: b2 = [-b2[0], -b2[1]]
o3 = END_PE; a3 = pe_dir_at(o3); last = legs[1][-2]
if (o3[0] - last[0]) * a3[0] + (o3[1] - last[1]) * a3[1] < 0: a3 = [-a3[0], -a3[1]]          # a3 points the way the car is driving (south-west)
gr = out['z3']['ground'][1]; b3 = [-a3[1], a3[0]]
if (gr[0] - o3[0]) * b3[0] + (gr[1] - o3[1]) * b3[1] < 0: b3 = [-b3[0], -b3[1]]
out['z2']['frame'] = {'o': o2, 'a': a2, 'b': b2}; out['z3']['frame'] = {'o': o3, 'a': a3, 'b': b3}
json.dump(out, open('routes3.json', 'w'), separators=(',', ':'))
loc = lambda F, p: (round((p[0] - F['o'][0]) * F['a'][0] + (p[1] - F['o'][1]) * F['a'][1], 1), round((p[0] - F['o'][0]) * F['b'][0] + (p[1] - F['o'][1]) * F['b'][1], 1))
F2, F3 = out['z2']['frame'], out['z3']['frame']
print('Z2 aisle', [loc(F2, p) for p in A2]); [print('Z2 pool', [loc(F2, p) for p in P]) for P in out['z2']['pools']]
print('Z2 leg2 head', [loc(F2, p) for p in legs[1][:6]])
for p in out['z3']['pitches']: print('Z3', p['sport'], p['hoops'], [loc(F3, q) for q in p['pts'][:-1]])
print('Z3 ground', [loc(F3, q) for q in out['z3']['ground']]); print('Z3 leg2 tail', [loc(F3, q) for q in legs[1][-5:]])
print('Z3 pe', [loc(F3, q) for q in pe if abs(loc(F3, q)[0]) < 120])
print('Z3 mill', [loc(F3, q) for q in out['z3']['mill'][0]])
