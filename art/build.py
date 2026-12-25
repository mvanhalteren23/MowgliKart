"""Packs art/src + the delivered hazard loops into one small atlas (public/atlas.png + src/view/atlas.json).
Run: python3 art/build.py   (needs Pillow; only when the art changes)"""
import colorsys, json, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(R, 'art/src'); H = os.path.join(R, 'shared_pipeline/output')
load = lambda p: Image.open(p).convert('RGBA')

def clean(im, border=0):
    """Drop the generator's magenta matte: fringe pixels and frame-edge guide lines."""
    im = im.copy(); px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 90 or (border and (x < border or y < border or x >= w-border or y >= h-border)): px[x, y] = (0, 0, 0, 0); continue
            hh, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
            edge = any(not (0 <= x+i < w and 0 <= y+j < h) or px[x+i, y+j][3] < 90 for i, j in ((1,0),(-1,0),(0,1),(0,-1)))
            if edge and .76 < hh < .95 and s > .3: px[x, y] = (18, 12, 22, 255) if v < .45 else (0, 0, 0, 0)
            else: px[x, y] = (r, g, b, 255)
    return im

def ashen_hair(im):
    """The lead's hair becomes ash-white: our own lamplighter, not a stock blue-haired swordsman."""
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            hh, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
            if a and .53 < hh < .74 and s > .33 and y < 30:
                k = min(1, v*1.45+.12); px[x, y] = (int(245*k), int(232*k), int(218*k), a)
    return im

out = {}
def put(name, frames): out[name] = [f.crop(f.getbbox() or (0,0,1,1)) if False else f for f in frames]
def grid(im, w, h, n=None): 
    fr = [im.crop((x, y, x+w, y+h)) for y in range(0, im.height, h) for x in range(0, im.width, w)]
    return fr[:n] if n else fr

for h in 'kael tobin vesna orla hadrik moss pim quill sable'.split():
    fr = [clean(f) for f in grid(load(f'{S}/hero_{h}_sheet.png'), 64, 64)]
    put(h, [ashen_hair(f) for f in fr] if h == 'kael' else fr)
a = [clean(f, 2) for f in grid(load(f'{S}/char_enemies_frontier_sheet.png'), 64, 64)]
b = [clean(f) for f in grid(load(f'{S}/char_enemies_arena_coast_sheet.png'), 64, 64)]
for n, f in zip(['hound', 'snuffer', 'priest', 'wyrm'], a): put(n, [f])
for n, f in zip(['gloom', 'shell', 'warden', 'brute'], b): put(n, [f])
put('drake', [clean(f).resize((112,112), Image.NEAREST) for f in grid(load(f'{S}/mount_ashen_drake_sheet.png'), 128, 128)[4:8]])
cuts = lambda im, xs: [im.crop((a, 0, b, im.height)) for a, b in zip(xs, xs[1:])]   # sheets whose art ignores the grid
fol = [clean(f) for f in cuts(load(f'{S}/env_foliage_frontier_cards.png'), [0, 155, 258, 403, 512])]
for n, f in zip(['oak', 'pine', 'bush', 'rune'], fol): put(n, [f])
bl = load(f'{S}/env_props_lanternwick_buildings.png')
put('house', [clean(bl.crop((0,0,150,128)))]); put('lamp', [clean(bl.crop((300,0,364,128)))]); put('stall', [clean(bl.crop((364,0,512,128)))])
half = lambda f: f.resize((f.width//2, f.height//2), Image.LANCZOS)
for n, f in dict(water='water_puddle', volt='electrified_water', fire='ember_field', ice='frozen_lake').items():
    put('g_'+n, [half(x) for x in grid(load(f'{H}/hazard_{f}_01.webp'), 256, 128)][::2])
for n, f in dict(x_fire='fx_dragon_finisher_cinder', x_ice='fx_dragon_finisher_rime', x_storm='fx_dragon_finisher_storm', x_arc='fx_reaction_arc_discharge', x_shatter='fx_reaction_frost_shatter').items():
    put(n, [clean(x, 2) for x in grid(load(f'{S}/{f}.png'), 128, 128)])

put('x_steam', [clean(f) for f in cuts(load(f'{S}/fx_reaction_steam_burst.png'), [0, 98, 218, 354, 512])])

W = 1024; x = y = row = 0; place = []; meta = {}
for name, frs in sorted(out.items(), key=lambda kv: -kv[1][0].height):
    meta[name] = []
    for f in frs:
        bb = f.getbbox() or (0, 0, 1, 1); c = f.crop(bb)
        if x + c.width + 1 > W: x = 0; y += row + 1; row = 0
        place.append((c, x, y)); meta[name].append([x, y, c.width, c.height, bb[0]-f.width//2, bb[1]-f.height]); x += c.width+1; row = max(row, c.height)
at = Image.new('RGBA', (W, y+row+1)); [at.paste(c, (px_, py)) for c, px_, py in place]
at.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(f'{R}/public/atlas.png', optimize=True)
t = load(f'{S}/env_terrain_surface_atlas.png')
from PIL import ImageChops, ImageEnhance, ImageFilter
g = t.crop((0,0,128,128)).convert('RGB')
low = g.resize((384,384)) if False else Image.new('RGB', (384,384)); [low.paste(g, (i*128, j*128)) for i in range(3) for j in range(3)]
low = low.filter(ImageFilter.GaussianBlur(22)).crop((128,128,256,256)); mean = Image.new('RGB', (128,128), (52,60,24))
g = ImageChops.add(ImageChops.subtract(g, low, 1, 128), mean, 1, -128)                    # flatten the light/dark corners that showed as a grid
m = Image.new('L', (128,128), 0); m.paste(255, (18,18,110,110)); m = m.filter(ImageFilter.GaussianBlur(8))
g = Image.composite(g, ImageChops.offset(g, 64, 64), m)                                    # cross-fade the seams
ti = Image.new('RGB', (256,128)); ti.paste(g, (0,0)); ti.paste(t.crop((128,0,256,128)).convert('RGB'), (128,0)); ti.save(f'{R}/public/ground.webp', quality=80)
json.dump(meta, open(f'{R}/src/view/atlas.json', 'w'), separators=(',', ':'))
k = out['kael'][3]; ic = Image.new('RGBA', (64,64), (20,16,34,255)); ic.alpha_composite(k)
for n in (192, 512): ic.resize((n,n), Image.NEAREST).convert('P').save(f'{R}/public/icon-{n}.png')
print(at.size, {f: os.path.getsize(f'{R}/public/{f}') for f in os.listdir(f'{R}/public')})
