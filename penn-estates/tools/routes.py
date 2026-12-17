# The fastest driving route from each start to the destination (OSRM, OpenStreetMap road network) -> routes.json in geo.json's metres.
import json, math, urllib.request
P = json.load(open('places.json')); G = json.load(open('geo.json')); O, KX, KY = G['origin'], G['kx'], G['ky']
def xy(lat, lon): return [round((lon - O[1]) * KX, 1), round(-(lat - O[0]) * KY, 1)]
d = P['dest']; out = {}
for k, (la, lo) in P['starts'].items():
    url = f'https://router.project-osrm.org/route/v1/driving/{lo},{la};{d[1]},{d[0]}?overview=full&geometries=geojson&alternatives=false'
    r = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'lemo-map-video/1.0'})))['routes'][0]
    out[k] = {'km': round(r['distance'] / 1000, 2), 'min': round(r['duration'] / 60, 1), 'pts': [xy(lat, lon) for lon, lat in r['geometry']['coordinates']]}
    print(k, out[k]['km'], 'km', out[k]['min'], 'min', len(out[k]['pts']), 'points')
json.dump(out, open('routes.json', 'w'), separators=(',', ':'))
