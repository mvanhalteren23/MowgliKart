"""Home roads: Whistler village and Howe Sound. Names hm.* and coast.*, read by scenery.py."""
# ------------------------------------------------------------ planting for the coast
def hpine(v, far): return hfir(v, far, True) # the same, under fresh snow
def hfir(v, far, snow=False): # a big dark conifer without snow
    r = RS(451 + v); p = P2(); H0 = (11, 14.5, 8)[v]; W = (2.5, 2.2, 2.6)[v]; trunk(p, [(0, -.8, 0), (.04, H0 * .4, 0), (0, H0 * .97, 0)], [.46, .28, .03], '#4a3626', '#7b5f47', 5 if far else 9, 3 if far else 6, .1, v); T = 9 if far else 16
    p.add(lathe([(0, 1.3), (W * .6, 1.2), (W * .34, H0 * .5), (W * .1, H0 * .86), (0, H0 * .98)], seg=7 if far else 11), '#0f3324', 'hair', 5 / 255)
    for t in range(T):
        u = t / (T - 1); y = 1.2 + (H0 - 2) * u ** .95; R = W * (1 - u) ** .8 + .25; n = max(5, int((9 if far else 13) * (1 - u * .6)))
        for i in range(n):
            a = (i + (t % 2) * .5 + r.rand() * .5) / n * 2 * pi; L = R * (.8 + r.rand() * .35); d = np.array([sin(a), 0, cos(a)]); col = vary(['#1d5a34', '#2a6e3c', '#174a30', '#357d42'][(i + t) % 4], r); dr = .42 - .2 * u; base = np.array([0, y + .28, 0]); e = base + d * L + np.array([0, -dr * L * .6, 0]); nn = unit(d * .55 + np.array([0, 1., 0]))
            if far: p.leaf(base + d * L * .1, e - base, nn, L * .95, L * .62, col, .5 + .4 * u, simple=True); snow and p.leaf(base + d * L * .3 + np.array([0, .1, 0]), e - base, unit(np.array([0, 1., 0]) + d * .3), L * .66, L * .42, lin('#eaf3fb'), 1, simple=True); continue
            sd = np.array([cos(a), 0, -sin(a)]); q = lambda f: base + d * L * f + np.array([0, -dr * L * .6 * f * f, 0]); p.leaf(q(.1), q(1) - q(.1), nn, L * .95, L * .2, col, .5 + .4 * u, simple=True)
            snow and (i + t) % 5 < 4 and p.leaf(q(.24) + np.array([0, .09, 0]), q(.98) - q(.24), unit(np.array([0, 1., 0]) + d * .3), L * .72, L * (.3 + .1 * r.rand()), lin('#eef5fc'), 1, simple=True)
            for f in (.34, .64): [p.leaf(q(f), d * .8 + sd * k + np.array([0, -.12, 0]), nn, L * (.66 - f * .4), L * .19, col * (.92 + .16 * f), .45 + .4 * u + .1 * f, simple=True) for k in (-1, 1)]
    return p
def fmount(x, z, v):
    r = math.hypot(x, z); s = v * 4.3 + 1.7; e = (1 - r) ** 1.05; k = ridge(x + s, z - s, .3, 1.4, 6) - .95; return max(-.05, e * .82 + k * .24 * (1 - r) ** .7 * min(1, r * 3 + .25) - .03)
def fmountc(p, n, v):
    h = p[1] + .1 * fbm(p[0], p[2], v, 5); sn = np.clip((h - .42) * 6, 0, 1) * np.clip((n[1] - .42) * 5, 0, 1); a = lin('#6f8797') * (.75 + .5 * abs(fbm(*p, 6))); g = np.clip((.4 - h) * 7, 0, 1); a = a * (1 - g) + lin('#33604a') * (.7 + .6 * abs(fbm(*p, 14))) * g; return a * (1 - sn) + lin('#f4f9ff') * sn, 4 if sn > .5 else 5 if g > .5 else 1
def cwall(v, far): # concrete highway barrier with a green reflector
    p = P2(); return p.a(plate([(-.32, 0), (.32, 0), (.3, .18), (.15, .42), (.1, .92), (-.1, .92), (-.15, .42), (-.3, .18)], 2.94, b=.03), '#ffffff', 'block').a([box(.05, .1, .16, (e * .13, .74, z), b=.01) for e in (-1, 1) for z in (-.8, .8)], '#ffb43c', 'smooth')
J.update({'coast.0': (hfir, 3), 'coast.1': (bush, 2), 'coast.2': (lambda v, far: hhut(1, far), 1), 'coast.a': (rocks('#7f858a', '#a9aeb0', mossy='#5d8a3a'), 3), 'coast.b': (fern, 1), 'coast.c': (logs('#9a8c7a', '#c2b5a2', '#8a9a5a', 'moss'), 1), 'coast.d': (flowers(['#e05aa8', '#f28ac8', '#c84a98']), 1), 'ridge.coast': (peak(fmount, fmountc), 3), 'wall.coast': (cwall, 1), 'sp.fall.coast': (crag('#6f7478', '#a3a8a6', 'rock', 101), 1)})

# ------------------------------------------------------------ people, in pieces so they can walk
def hbody(v, far): # 0 skier 1 shopper 2, 3 children. Feet are legs' business: hips at .85 (children .6)
    k = 1 if v < 2 else .74; c, c2, pants = (('#1f6fd8', '#ffd21f', '#23303f'), ('#e2558f', '#ffe3ef', '#3b3f5a'), ('#2fa866', '#fff3d6', '#5a3a8a'), ('#f0782a', '#fff3d6', '#2a5f9a'))[v]; s = 10 if far else 18; p = P2()
    q = lambda g: G([(x * k, y * k, z * k) for x, y, z in g.v], g.f, g.sharp)
    P = lambda g, *a: p.a([q(e) for e in (g if isinstance(g, list) else [g])], *a)
    P(lathe([(0, .78), (.34, .8), (.4, .95), (.42, 1.25), (.36, 1.6), (.2, 1.72), (0, 1.74)], seg=s), c, 'cloth'); P(lathe([(0, .7), (.3, .72), (.34, .88), (.3, .96)], seg=s), pants, 'cloth'); P([torus(.405, .035, (0, y, 0), (H, 0, 0), seg=s, m=5) for y in (1.02, 1.3)], c2, 'cloth'); P(box(.05, .7, .05, (0, 1.24, .4), b=.02), c2, 'smooth')
    P(torus(.24, .1, (0, 1.72, 0), (H, 0, 0), seg=s, m=7), ('#f04a3a', '#7a4fd0', '#ffd21f', '#3fb8e8')[v], 'cloth'); P(tube([(.1, 1.7, .2), (.2, 1.45, .42), (.22, 1.2, .42)], [.1, .09, .06], 6, 4), ('#f04a3a', '#7a4fd0', '#ffd21f', '#3fb8e8')[v], 'cloth')
    sk = ('#e8b48c', '#f0c4a0', '#c98a5e', '#f3cbab')[v]; P(ball((.36, .37, .35), (0, 2.1, 0), seg=s), sk, 'skin'); P(ball(.065, (0, 2.05, .36), seg=8), sk, 'skin'); P([ball((.09, .06, .04), (e * .2, 1.98, .29), seg=8) for e in (-1, 1)], '#f0948a', 'skin'); P(tube([(-.13, 1.95, .31), (0, 1.9, .34), (.13, 1.95, .31)], .022, 5, 5), '#7a2f2a', 'smooth')
    if v == 0: P(ball((.41, .36, .41), (0, 2.22, -.03), seg=s), '#f4f7fb', 'paint'); P(box(.62, .2, .2, (0, 2.2, .28), b=.08, seg=3), '#22262e', 'smooth'); P(box(.52, .14, .06, (0, 2.2, .385), b=.03), '#ff9a2e', 'glass')
    else:
        P(ball((.4, .33, .4), (0, 2.25, -.04), seg=s), ('', '#7a4fd0', '#ffd21f', '#3fb8e8')[v], 'cloth'); P(torus(.37, .075, (0, 2.24, -.03), (H - .12, 0, 0), seg=s, m=7), '#fff3e2', 'cloth'); P(ball(.13, (0, 2.62, -.06), seg=9), '#ffffff', 'cloth'); P([ball((.055, .075, .03), (e * .14, 2.12, .33), seg=8) for e in (-1, 1)], '#1d1a20', 'wet')
        if v == 1: P([ball((.13, .3, .12), (e * .33, 1.92, -.02), seg=9) for e in (-1, 1)], '#7a4526', 'cloth')
    return p
def hleg(v, far): # 0 grown-up, 1 child: hangs from the hip
    k = (1, .72)[v]; p = P2(); return p.a(tube([(0, 0, 0), (0, -.4 * k, .02), (0, -.7 * k, 0)], [.15 * k, .13 * k, .12 * k], 8, 4), ('#23303f', '#4a4a8a')[v], 'cloth').a(box(.24 * k, .26 * k, .42 * k, (0, -.72 * k, .07 * k), b=.07, seg=2), ('#f4f7fb', '#8a4a2a')[v], 'paint').a(box(.25 * k, .06, .44 * k, (0, -.83 * k, .07 * k), b=.02), '#22262e', 'smooth')
def harm(v, far): # hangs from the shoulder, mitten at the end
    c = ('#1f6fd8', '#e2558f', '#2fa866', '#f0782a')[v]; k = 1 if v < 2 else .74; p = P2(); return p.a(tube([(0, 0, 0), (.02, -.32 * k, .04), (0, -.6 * k, .12 * k)], [.13 * k, .115 * k, .1 * k], 8, 4), c, 'cloth').a(ball((.13 * k, .15 * k, .13 * k), (0, -.7 * k, .15 * k), seg=9), ('#22262e', '#7a4fd0', '#ffd21f', '#3fb8e8')[v], 'cloth')
def hskis(v, far): # a pair of skis strapped together, tips at +z; carried over a shoulder
    p = P2()
    for e, c in ((-.08, '#ff4a4a'), (.08, '#ffd21f')): p.a(tube([(e, 0, -1.8), (e, 0, 0), (e, .02, 1.5), (e * 1.4, .16, 1.85), (e * 1.5, .34, 1.98)], [.09, .09, .09, .08, .03], 6, 12, .35), c, 'paint').a(box(.13, .12, .5, (e, .08, -.1), b=.03), '#23272f', 'smooth').a(box(.1, .012, .9, (e, .034, .85), b=0), '#ffffff', 'paint')
    return p.a([tube([(e * .22, .1, -1.2), (e * .22, .1, 1.1)], .025, 5, 1) for e in (-1, 1)], '#c9d0d8', 'metal').a([torus(.1, .02, (e * .22, .1, -1.05), seg=10, m=4) for e in (-1, 1)], '#23272f', 'smooth').a(torus(.19, .03, (0, .03, .55), (0, 0, 0), seg=12, m=5, sc=.6), '#23272f', 'cloth')
def hbags(v, far): # 0 a wobbling tower of parcels, 1 a paper bag with string handles
    p = P2()
    if v: return p.a(box(.44, .5, .26, (0, -.42, 0), b=.02, taper=(1.06, 1.06)), '#c88a4a', 'cloth').a(box(.24, .2, .27, (0, -.4, 0), b=.01), '#f4ead6', 'cloth').a([torus(.12, .015, (0, -.14, z), seg=10, m=4) for z in (-.08, .08)], '#7a5030', 'cloth')
    y = 0
    for i, (w, h, c, c2) in enumerate(((.86, .36, '#e8432e', '#ffe27a'), (.7, .34, '#2f9be8', '#ffffff'), (.6, .3, '#7ad05a', '#e8432e'), (.44, .3, '#ffd21f', '#8a4fd0'))): x = .05 * sin(i * 2.3); p.a(box(w, h, w * .8, (x, y + h / 2, 0), (0, i * .3, 0), b=.03), c, 'cloth').a([box(w + .02, h + .02, .09, (x, y + h / 2, 0), (0, i * .3, 0), b=.01), box(.09, h + .02, w * .8 + .02, (x, y + h / 2, 0), (0, i * .3, 0), b=.01)], c2, 'cloth'); y += h
    return p.a([ball((.17, .08, .07), (x, y + .07, 0), (0, 0, q), seg=9) for x, q in ((-.13, .5), (.17, -.5))], '#8a4fd0', 'cloth')
def hgift(v, far): c, c2 = (('#e8432e', '#ffe27a'), ('#2f9be8', '#ffffff'), ('#7ad05a', '#e8432e'))[v]; p = P2(); return p.a(box(.56, .5, .56, (0, .25, 0), b=.04), c, 'cloth').a([box(.58, .52, .1, (0, .25, 0), b=.01), box(.1, .52, .58, (0, .25, 0), b=.01)], c2, 'cloth').a([ball((.16, .09, .07), (x, .57, 0), (0, 0, q), seg=8) for x, q in ((-.12, .5), (.12, -.5))], c2, 'cloth')
def hboard(v, far): p = P2(); return p.a(tube([(0, .12, -1.0), (0, .04, -.8), (0, .03, 0), (0, .04, .8), (0, .16, 1.05)], [.1, .22, .2, .22, .1], 8, 12, .16), '#8a3fd0', 'paint', '#ff5f9a').a([box(.3, .05, .12, (0, .1, z), b=.02) for z in (-.35, .35)], '#23272f', 'smooth')

# ------------------------------------------------------------ the bear and his bin
def hbear(v, far): # 0 body, on all fours looking along +z; 1 head; 2 a leg; 3 the lid he uses as a hat
    p = P2(); c, c2 = '#4a3226', '#6d4b38'; t = lambda n: n // 5 if far else n
    if v == 0: return p.a(fuse([ball((.62, .66, .95), (0, 1.25, -.15)), ball((.6, .6, .62), (0, 1.32, .55)), ball((.62, .62, .6), (0, 1.22, -.75)), ball((.36, .42, .4), (0, 1.62, .95)), ball(.14, (0, 1.4, -1.36))], t(900), .06, 4), c, 'cloth', c2)
    if v == 1:
        p.a(fuse([ball((.42, .4, .42), (0, .1, .1)), ball((.23, .2, .3), (0, -.03, .46)), *[ball((.13, .14, .07), (e * .32, .42, .02)) for e in (-1, 1)]], t(620), .04, 3), c, 'cloth', c2).a(ball((.19, .14, .2), (0, -.06, .6), seg=10), '#c8a07a', 'cloth').a(ball((.09, .07, .06), (0, .02, .8), seg=9), '#17120f', 'wet').a(tube([(-.1, -.12, .74), (0, -.15, .79), (.1, -.12, .74)], .018, 5, 4), '#3a1f1a', 'smooth')
        return p.a([ball((.075, .08, .04), (e * .16, .2, .47), seg=8) for e in (-1, 1)], '#ffffff', 'wet').a([ball((.045, .05, .03), (e * .15, .2, .505), seg=7) for e in (-1, 1)], '#17120f', 'wet')
    if v == 2: return p.a(tube([(0, .1, 0), (0, -.4, .04), (0, -.82, 0)], [.27, .22, .19], 9, 4), c, 'cloth', c2).a(ball((.23, .13, .3), (0, -.9, .08), seg=10), c, 'cloth').a([ball((.03, .03, .07), (x, -.93, .37), seg=5) for x in (-.11, 0, .11)], '#e8dcc8', 'smooth')
    return p.a(cyl(.62, .66, .1, (0, 0, 0), seg=14 if far else 24, b=.03), '#9aa4ad', 'metal').a(ball((.5, .15, .5), (0, .05, 0), seg=14), '#aab4bd', 'metal').a(torus(.12, .03, (0, .22, 0), seg=10, m=5), '#5d666f', 'metal').a(plate([(0, 0), (.3, .1), (.1, .3)], .03, (.4, .1, .2), (H, .4, 0)), '#ffd21f', 'smooth')
def hbin(v, far): # knocked over, with what was in it
    p = P2(); r = RS(9); p.a(lathe([(0, 0), (.55, 0), (.6, .2), (.66, 1.5), (.7, 1.55), (.62, 1.5), (.56, .3), (0, .25)], (0, .66, -.8), (H, 0, 0), 12 if far else 20), '#7d8890', 'metal').a([torus(.63, .03, (0, .66, z), seg=20, m=5) for z in (-.4, .1)], '#5d666f', 'metal')
    for i in range(5 if far else 14): a = r.rand() * 3 - 1.5; d = .9 + r.rand() * 1.4; p.a([box(.3, .05, .3, (0, .06, 0), b=.01), ball(.14, (0, .12, 0), seg=7), plate([(0, 0), (.4, .06), (.12, .36)], .05, (0, .07, 0), (H, 0, 0))][i % 3].at((sin(a) * d, 0, cos(a) * d + .5), (0, r.rand() * 6, 0)), ['#e8432e', '#ffd21f', '#7ad05a', '#f4ead6', '#2f9be8'][i % 5], 'cloth')
    return p

# ------------------------------------------------------------ the mountain and the village
SHORE_ = [('FISH AND CHIPS', '#3f8fa8', '#f4f0e4', '#d8402e'), ('KAYAK SHED', '#c8553a', '#f4f0e4', '#2f6fb8'), ('ICE CREAM', '#f0d08a', '#fffaf0', '#e8609a'), ('BUTTER TARTS', '#6f9a72', '#f4f0e4', '#d8902a')]
def hhut(v, far): return hshop(v, far, SHORE_[v], False)
SHOPS = [('THE HAPPY MARMOT', '#a8573a', '#7a3a26', '#2f6f5a'), ('WAFFLE HUT', '#d8b27a', '#8a5a34', '#c8452e'), ('BIG PAW BOOTS', '#6f8296', '#4a5a6c', '#d8902a'), ('SNOWY PEAK CAFE', '#c9785a', '#8a4a34', '#2f5f9a'), ('MITTENS AND HATS', '#8a9a6a', '#5f6f48', '#8a3f7a')]
def hshop(v, far, look=None, snow=True): # front looks along +z; about 13 wide, 11 deep
    nm, c, c2, aw = look or SHOPS[v]; r = RS(v + 70); p = P2(); W, D = 13, 10; h = (8.4, 7.2, 9.4, 8, 7.6)[v]; s = 4.4
    p.a(box(W, 6.4, D, (0, .1, -D / 2), b=.08), '#9a938a', 'block', '#b8b2a6').a(box(W - .3, h - 3.2, D - .3, (0, 3.2 + (h - 3.2) / 2, -D / 2), b=.06), c, 'plaster')
    p.a([box(.42, h + .4, .42, (x, h / 2, .1), b=.05) for x in (-W / 2 + .2, -W / 6, W / 6, W / 2 - .2)] + [box(W + .3, .4, .46, (0, y, .1), b=.05) for y in (3.4, h)], c2, 'wood'); p.a(plate([(-W / 2, h), (W / 2, h), (0, h + s)], .5, (0, 0, -.12), b=.03), c2, 'wood').a([plate([(-W / 2, h), (W / 2, h), (0, h + s)], .4, (0, 0, -D + .2), b=.03)], c2, 'wood')
    L = math.hypot(W / 2 + 1.2, s * (W / 2 + 1.2) / (W / 2)); an = math.atan2(s, W / 2)
    for e in (-1, 1): # roof, then deep snow with a rolled lip and icicles
        cx = e * (W / 4 + .5); cy = h + s / 2 - .15; p.a(box(L, .24, D + 2.4, (cx, cy, -D / 2 + .3), (0, 0, -e * an), b=.04), '#5a3a26' if snow else '#6d7f8a', 'wood' if snow else 'tile')
        if not snow: continue
        p.a(fuse([box(L - .2, .7, D + 2.1, (cx + e * .1, cy + .46, -D / 2 + .3), (0, 0, -e * an), b=.3), *[ball((.5, .42, .8), (e * (W / 2 + .95), h - .55 + .1 * sin(q * 1.7), 1.0 - q * 1.45)) for q in range(9)]], 160 if far else 1100, .16, 4), '#e4eef9', 'snow', '#ffffff')
        far or p.a([cyl(.09, .004, .4 + .6 * r.rand(), (e * (W / 2 + 1.0), h - 1.15, 1.2 - q * .8), seg=5) for q in range(14)], '#a9dcf2', 'ice', '#e9f9ff')
    p.a(box(1.9, 2.8, .3, (0, 1.4, .08), b=.04), '#4a2a1a', 'wood').a(box(1.2, 1.3, .1, (0, 1.9, .26), b=.02), '#ffc460', 'glow')
    for x in (-4.1, 4.1): p.a(box(3.6, 2.1, .12, (x, 1.75, .12), b=.02), '#ffcf7a', 'glow').a([box(.14, 2.3, .26, (x + q, 1.75, .16), b=.02) for q in (-1.8, 0, 1.8)] + [box(3.8, .16, .26, (x, y, .16), b=.02) for y in (.68, 2.82)], '#f4ead6', 'wood'); p.a([box(.46, .1, 1.7, (x - 1.85 + i * .53, 3.05, .85), (.42, 0, 0), b=.02) for i in range(0, 8, 2)], aw, 'cloth').a([box(.46, .1, 1.7, (x - 1.85 + i * .53, 3.05, .85), (.42, 0, 0), b=.02) for i in range(1, 8, 2)], '#fff6e8', 'cloth')
    p.a(box(8.4, 1.15, .3, (0, 4.25, .42), b=.06), c2, 'wood').a(text(nm, .74 if len(nm) < 13 else .62, .1, (0, 4.25, .6)), '#fff3d6', 'smooth')
    for x in (-4.4, 0, 4.4)[:3]: # upstairs: windows, one with a balcony
        y = 6.1 if h > 7.5 else 5.8; p.a(box(1.5, 1.4, .12, (x, y, -.02), b=.02), '#ffc86a', 'glow').a([box(.12, 1.6, .26, (x + q, y, .02), b=.02) for q in (-.78, 0, .78)] + [box(1.7, .12, .26, (x, y + q, .02), b=.02) for q in (-.72, .72)], '#f4ead6', 'wood').a([box(.55, 1.5, .1, (x + e * 1.15, y, .1), b=.02) for e in (-1, 1)], aw, 'wood')
    p.a(box(1.5, 1.5, .3, (0, h + 1.5, .14), b=.02), '#ffc86a', 'glow').a([box(.14, 1.7, .4, (q, h + 1.5, .16), b=.02) for q in (-.8, 0, .8)] + [box(1.8, .14, .4, (0, h + 1.5 + q, .16), b=.02) for q in (-.8, .8)], '#f4ead6', 'wood')
    cols = ['#ffd24a', '#ff6a4a', '#6fd8ff', '#8bff8a']
    for i in range(0 if far else 22): u = i / 21; p.a(ball(.11, (-W / 2 + W * u, h + .05 + (s * (1 - abs(u * 2 - 1))) - .25, .5), seg=6), cols[i % 4], 'glow')
    if not snow: return p.a([ball((.5, .45, .45), (x, .3, .7), seg=9) for x in (-6, -2.2, 2.2, 6)], '#4f9a3c', 'leaf').a([ball(.13, (x + q * .3, .62, .85), seg=6) for x in (-6, -2.2, 2.2, 6) for q in (-1, 0, 1)], aw, 'cloth')
    return p.a(fuse([ball((3, .5, .9), (-5.4, 0, .5)), ball((2.6, .45, .8), (5.6, 0, .5))], 50 if far else 220, .16, 4), '#e4eef9', 'snow', '#ffffff')
def hlamp(v, far): # a village lamp with a basket of greenery and a banner
    p = P2(); return p.a(lathe([(.3, -2), (.3, 0), (.26, .3), (.1, .5), (.09, 4.2), (.14, 4.3), (0, 4.35)], seg=8 if far else 12), '#23303a', 'metal').a(tube([(0, 4.1, 0), (0, 4.6, .3), (0, 4.5, .8)], .05, 6, 5), '#23303a', 'metal').a(lathe([(0, .5), (.3, .1), (.34, 0), (.1, -.06)], (0, 4.0, .8), seg=12), '#23303a', 'metal').a(ball(.24, (0, 3.92, .8), seg=10), '#ffd890', 'glow').a(plate([(0, 0), (.75, 0), (.75, -1.5), (.375, -1.25), (0, -1.5)], .04, (.12, 3.7, 0)), ('#c8452e', '#2f6fb8')[v], 'cloth').a(star(.24, .06, (.5, 3.1, 0)), '#ffffff', 'cloth')
def hpit(v, far): # fire bowl with stones and logs, and two chairs
    p = P2(); r = RS(3); p.a([rock(.38, (1, .8, 1), i, 24 if far else 90).at((sin(i * .628) * 1.3, .22, cos(i * .628) * 1.3)) for i in range(10)], '#7f8896', 'rock', '#a7b0bd').a([tube([(sin(a) * .8, .2, cos(a) * .8), (-sin(a) * .1, 1.0, -cos(a) * .1)], .13, 7, 2) for a in (0, 1.3, 2.6, 3.9, 5.2)], '#5a3d28', 'bark').a(cyl(1.1, 1.1, .1, (0, .2, 0), seg=14), '#ff7a2a', 'glow')
    for a in (1.2, -1.2, 2.6): # low wooden chairs, leaning back
        R = lambda g: g.at((sin(a) * 3.1, 0, cos(a) * 3.1), (0, a + pi, 0)); p.a([R(box(.22, .08, 1.3, (x, .52, 0), (-.2, 0, 0), b=.02)) for x in (-.48, -.24, 0, .24, .48)] + [R(box(.22, 1.4, .08, (x, 1.1, -.62), (-.35, 0, 0), b=.02)) for x in (-.48, -.24, 0, .24, .48)] + [R(box(.2, .08, 1.2, (e * .72, .86, .05), b=.02)) for e in (-1, 1)] + [R(box(.1, .86, .1, (e * .72, .42, z), b=.02)) for e in (-1, 1) for z in (-.45, .55)], ('#c8452e', '#2f6fb8', '#e8b02e')[int(a * 10) % 3], 'wood')
    return p
def harch(v, far): # log gateway over the road: 0 the village, 1 the terrain park. 26 wide
    p = P2(); s = 8 if far else 13; X = 12.6; p.a([cyl(.52, .6, 9.4, (e * (X + z * .0), 4.2, z), seg=s) for e in (-1, 1) for z in (-.8, .8)] + [cyl(.46, .46, 2 * X + 3.4, (0, y, 0), (0, 0, H), seg=s) for y in (7.6, 9.4)], '#8a5a36', 'bark', '#b9804f').a([rock(1.5, (1.1, 1, 1.2), 3 + e, 40 if far else 240).at((e * X, .5, 0)) for e in (-1, 1)], '#7f8896', 'rock', '#a7b0bd')
    p.a(box(17, 2.3, .5, (0, 8.5, .55), b=.12), ('#2f5f4a', '#22303f')[v], 'wood').a(box(17.5, 2.8, .3, (0, 8.5, .4), b=.12), '#d9ae74', 'wood').a(text(('WHISTLER VILLAGE', 'TERRAIN PARK')[v], 1.5, .14, (0, 8.5, .86)), '#fff3d6', 'glow').a(text(('WHISTLER VILLAGE', 'TERRAIN PARK')[v], 1.5, .14, (0, 8.5, .1), (0, pi, 0)), '#fff3d6', 'smooth')
    p.a([plate([(-1.9, 0), (1.9, 0), (0, 1.5)], 2.6, (e * X, 9.6, 0)) for e in (-1, 1)], '#5a3a26', 'wood'); return p.a(fuse([box(2 * X - 2, .5, 1.3, (0, 10.0, 0), b=.2)] + [ball((1.9, .7, 1.6), (e * X, 11.0, 0)) for e in (-1, 1)], 80 if far else 420, .16, 4), '#e4eef9', 'snow', '#ffffff')
def hlift(v, far): # 0 the top station of the chairlift, open at the front; 1 a chair with two skiers
    p = P2(); s = 9 if far else 16
    if v: # hangs from the rope at y = 0
        p.a(tube([(0, 0, 0), (0, -.3, -.3), (0, -2.0, -.45), (0, -2.6, -.4)], .07, 6, 6), '#3a434d', 'metal').a([box(2.3, .1, .6, (0, -2.75, .05), b=.04), box(2.3, .7, .1, (0, -2.4, -.3), (-.12, 0, 0), b=.04)], '#2f6fb8', 'smooth').a(tube([(-1.2, -2.7, .3), (-1.2, -2.3, .5), (1.2, -2.3, .5), (1.2, -2.7, .3)], .04, 5, 8), '#c9d0d8', 'metal')
        for x, c, h2 in ((-.55, '#e8432e', '#ffd21f'), (.55, '#7ad05a', '#f4f7fb')): p.a(lathe([(0, 0), (.3, .02), (.32, .4), (.2, .72), (0, .76)], (x, -2.7, -.02), seg=s), c, 'cloth').a(ball(.24, (x, -1.76, 0), seg=s), '#f0c4a0', 'skin').a(ball((.27, .24, .27), (x, -1.68, -.03), seg=s), h2, 'paint').a([tube([(x + e * .14, -2.65, .1), (x + e * .14, -2.68, .55), (x + e * .14, -3.2, .6)], .1, 6, 4) for e in (-1, 1)], '#23303f', 'cloth').a([box(.1, .04, 1.7, (x + e * .14, -3.3, .75), (.1, 0, 0), b=.01) for e in (-1, 1)], c, 'paint')
        return p
    p.a([box(.8, 6.4, .8, (e * 5.6, 3, z), b=.08) for e in (-1, 1) for z in (-6, 0, 6)], '#8d99a6', 'block').a(box(13, 4.2, 16, (0, 8.2, 0), b=.7, seg=3), '#2f6fb8', 'paint').a(box(13.3, .9, 16.3, (0, 7.4, 0), b=.3), '#f4f7fb', 'paint').a(box(10.4, 1.6, .2, (0, 8.9, 8.05), b=.05), '#1d3440', 'glass').a(text('SUMMIT CHAIR', 1.15, .16, (0, 7.42, 8.25)), '#22303f', 'smooth').a(cyl(3.4, 3.4, .5, (0, 5.6, 1.5), seg=14 if far else 30), '#5d666f', 'metal').a(torus(3.4, .22, (0, 5.6, 1.5), (H, 0, 0), seg=30, m=6), '#23272f', 'metal').a(cyl(.5, .5, 2, (0, 5.9, 1.5), seg=12), '#e8b02e', 'metal')
    p.a(box(3, 3, 3, (-8.4, 1.5, 4), b=.1), '#a8573a', 'wood').a(box(1.9, 1.2, .1, (-8.4, 1.9, 5.52), b=.02), '#ffc860', 'glow'); return p.a(fuse([box(12.4, .8, 15.4, (0, 10.5, 0), b=.35), ball((5, .8, 6), (1, 10.7, 1)), box(3.6, .5, 3.6, (-8.4, 3.2, 4), b=.2), ball((3, .7, 4), (6.6, 0, 3)), ball((3, .7, 4), (-6.4, 0, -4))], 140 if far else 800, .22, 4), '#e4eef9', 'snow', '#ffffff')
def htree(v, far): # the big lit fir in the square
    p = pine(1, far); k = 1.9; p.l = [(G([(x * k, y * k, z * k) for x, y, z in g.v], g.f, g.sharp), *q) for g, *q in p.l]; p.lv = [(b * k, d, n, L * k, W * k, *q) for b, d, n, L, W, *q in p.lv]; r = RS(8)
    for i in range(26 if far else 90): u = i / 90 if not far else i / 26; y = 2.6 + 14 * u; R = 4.6 * (1 - u) ** .85 + .15; a = i * 2.4; p.a(ball(.17, (sin(a) * R, y, cos(a) * R), seg=5 if far else 7), ['#ffd24a', '#ff5a4a', '#5fc8ff', '#8bff8a', '#ff9ae0'][i % 5], 'glow')
    return p.a(star(1.3, .3, (0, 18.4, 0)), '#ffe27a', 'glow')
def hjump(v, far): # the big ski jump: legs and side boards, floor level with the road (y = 0), the lip at z = 0, 20 long behind it
    p = P2(); s = 7 if far else 11; W = 10
    for z in (-18, -12, -6, -.6): p.a([cyl(.3, .36, 26, (e * W, -13.4, z), seg=s) for e in (-1, 1)] + [cyl(.2, .2, 2 * W + .6, (0, y, z), (0, 0, H), seg=s) for y in (-1.2, -7, -13)] + [tube([(-W, -1.4, z), (W, -7, z)], .13, 6, 1), tube([(W, -1.4, z), (-W, -7, z)], .13, 6, 1)], '#c8452e', 'metal')
    return p.a([box(.4, 1.5, 20, (e * (W + .1), .5, -9.6), b=.08) for e in (-1, 1)], '#f4f7fb', 'paint').a([box(.44, .4, 19.6, (e * (W + .1), .9, -9.6), b=.05) for e in (-1, 1)], '#2f6fb8', 'paint').a(box(2 * W, 1.6, .5, (0, -.95, .1), b=.1), '#2f6fb8', 'paint').a(text('WHISTLER SKI JUMP', 1.15, .12, (0, -.95, .4)), '#ffffff', 'smooth')
def hsign(v, far): # highway signs: 0 Sea to Sky, 1 Squamish, 2 the ferry
    p = P2(); T = (('SEA TO SKY', 'HIGHWAY'), ('SQUAMISH', 'STRAIGHT AHEAD'), ('FERRY', 'MIND THE GAP'))[v]; return p.a([cyl(.14, .16, 6, (e * 2.6, 2.6, -.2), seg=8) for e in (-1, 1)], '#8d929c', 'metal').a(box(7.4, 3.1, .16, (0, 5.0, 0), b=.12), '#f4f7f4', 'smooth').a(box(7.1, 2.8, .18, (0, 5.0, .02), b=.1), ('#1f6f4a', '#1f6f4a', '#2358a0')[v], 'smooth').a(text(T[0], 1.05, .08, (0, 5.5, .14)), '#ffffff', 'smooth').a(text(T[1], .6 if len(T[1]) < 12 else .52, .08, (0, 4.35, .14)), '#ffffff', 'smooth')

# ------------------------------------------------------------ the road and the sound
def hcamper(v, far): # an old camper van, surf-striped, with a canoe on the roof
    c = ('#f08a2a', '#2fa8a0')[v]; p = P2(); s = 10 if far else 18
    p.a(box(2.1, 1.0, 4.3, (0, .95, 0), b=.28, seg=3), c, 'paint').a(box(2.0, 1.0, 4.1, (0, 1.85, -.02), b=.32, seg=3), '#fff6e4', 'paint').a(box(2.12, .1, 4.32, (0, 1.42, 0), b=.04), '#ffffff', 'chrome').a(box(1.62, .62, .1, (0, 1.95, 2.0), (-.1, 0, 0), b=.04), '#1d3440', 'glass').a([box(.08, .55, .95, (e * .99, 1.95, z), b=.03) for e in (-1, 1) for z in (-1.3, -.1, 1.1)] + [box(1.4, .5, .08, (0, 1.95, -2.04), b=.03)], '#1d3440', 'glass')
    p.a([cyl(.42, .42, .34, (e * .95, .42, z), (0, 0, H), seg=s, b=.06) for e in (-1, 1) for z in (-1.35, 1.35)], '#22262e', 'smooth').a([cyl(.24, .24, .36, (e * .96, .42, z), (0, 0, H), seg=12, b=.03) for e in (-1, 1) for z in (-1.35, 1.35)], '#f4f7fb', 'chrome').a([cyl(.21, .21, .1, (e * .7, 1.0, 2.13), (H, 0, 0), seg=14, b=.03) for e in (-1, 1)], '#fff3c0', 'glow').a([box(.2, .26, .08, (e * .85, .95, -2.13), b=.02) for e in (-1, 1)], '#ff3a2a', 'glow').a(torus(.26, .05, (0, 1.05, 2.13), seg=18, m=5), '#ffffff', 'chrome').a([box(2.0, .16, .14, (0, .55, z), b=.05) for z in (2.18, -2.18)], '#ffffff', 'chrome')
    return p.a([box(1.8, .06, .1, (0, 2.46, z), b=.02) for z in (-1.1, 1.1)], '#5d666f', 'metal').a(tube([(0, 2.95, -2.3), (0, 2.7, -1.6), (0, 2.66, 0), (0, 2.7, 1.6), (0, 2.95, 2.3)], [.05, .34, .46, .34, .05], 10, 12, .6), ('#c8452e', '#ffd21f')[v], 'paint')
def hgoat(v, far): # a mountain goat: 0 body with head, 1 leg
    p = P2()
    if v: return p.a(tube([(0, .1, 0), (0, -.35, .03), (0, -.72, 0)], [.17, .1, .075], 7, 4), '#f0ece0', 'cloth').a(box(.16, .14, .2, (0, -.76, .02), b=.04), '#3a3430', 'smooth')
    p.a(fuse([ball((.48, .52, .78), (0, 1.3, -.1)), ball((.42, .52, .42), (0, 1.5, .5)), ball((.28, .42, .3), (0, 1.86, .82)), ball((.2, .24, .34), (0, 2.12, 1.02)), ball((.12, .14, .16), (0, 1.6, -.9)), ball((.34, .26, .5), (0, .92, 0))], 150 if far else 900, .055, 3), '#f4f0e6', 'cloth', '#ffffff').a(ball((.12, .1, .1), (0, 2.02, 1.32), seg=8), '#4a403a', 'wet').a([tube([(e * .1, 2.3, .92), (e * .14, 2.62, .84), (e * .17, 2.8, .62)], [.055, .04, .01], 6, 6) for e in (-1, 1)], '#2e2826', 'smooth')
    return p.a([ball((.1, .04, .06), (e * .26, 2.24, .86), (0, 0, e * -.4), seg=7) for e in (-1, 1)], '#e8dccc', 'cloth').a([ball((.035, .05, .03), (e * .15, 2.18, 1.2), seg=6) for e in (-1, 1)], '#14110f', 'wet').a(tube([(0, 1.92, 1.16), (0, 1.62, 1.1)], [.1, .01], 6, 3), '#ffffff', 'cloth')
def hkayak(v, far): # 0 kayak with somebody in it, 1 the paddle (held level, along x), 2 a log raft with a beaver at the oar
    p = P2(); s = 9 if far else 16
    if v == 1: return p.a(tube([(-1.5, 0, 0), (1.5, 0, 0)], .035, 6, 1), '#23272f', 'smooth').a([ball((.34, .035, .13), (e * 1.7, 0, 0), (e * .7, 0, 0), seg=9) for e in (-1, 1)], '#ffd21f', 'smooth')
    if v == 2:
        p.a([cyl(.3, .3, 4.2 - .3 * (i % 2), (x, .1, 0), (H, 0, 0), seg=s) for i, x in enumerate((-1.2, -.6, 0, .6, 1.2))], '#8a5a36', 'bark', '#b9804f').a([box(3.2, .12, .2, (0, .42, z), b=.03) for z in (-1.3, 1.3)], '#d9ae74', 'wood')
        p.a(fuse([ball((.5, .62, .46), (0, 1.0, -.1)), ball((.36, .34, .36), (0, 1.72, .08)), ball((.2, .16, .2), (0, 1.62, .36)), *[ball(.1, (e * .28, 1.98, 0)) for e in (-1, 1)]], 120 if far else 700, .05, 3), '#7a4e2e', 'cloth', '#9a6840').a(ball((.34, .07, .62), (0, .5, -.95), (.2, 0, 0), seg=12), '#3f2e26', 'skin').a(box(.17, .16, .05, (0, 1.45, .55), b=.02), '#fff8e8', 'smooth').a(ball((.08, .06, .05), (0, 1.7, .56), seg=7), '#1d1512', 'wet').a([ball(.05, (e * .15, 1.82, .38), seg=7) for e in (-1, 1)], '#14110f', 'wet')
        return p.a(cyl(.34, .4, .22, (0, 2.06, .02), seg=s, b=.05), '#e8b02e', 'cloth').a(cyl(.58, .58, .05, (0, 1.98, .02), seg=s), '#e8b02e', 'cloth').a(tube([(.5, 1.1, .1), (1.5, .4, -1.3), (2.0, .0, -2.0)], [.05, .05, .13], 6, 5), '#d9ae74', 'wood')
    p.a(tube([(0, .34, -2.4), (0, .14, -1.6), (0, .1, 0), (0, .14, 1.6), (0, .36, 2.5)], [.03, .3, .42, .3, .03], s, 14, .62), '#e8432e', 'paint', '#ff7a4a').a(torus(.36, .05, (0, .36, -.1), (H, 0, 0), seg=16, m=5), '#23272f', 'smooth').a(lathe([(0, .2), (.3, .25), (.33, .6), (.2, .95), (0, 1.0)], (0, .1, -.1), seg=s), '#ffd21f', 'cloth').a(ball(.27, (0, 1.4, -.08), seg=s), '#c98a5e', 'skin')
    return p.a(ball((.3, .24, .3), (0, 1.5, -.1), seg=s), '#2f6fb8', 'paint').a([ball(.04, (e * .1, 1.42, .17), seg=6) for e in (-1, 1)], '#14110f', 'wet').a([tube([(e * .28, 1.0, -.05), (e * .5, .82, .2), (e * .55, .86, .5)], .09, 6, 4) for e in (-1, 1)], '#ffd21f', 'cloth')
def hboat(v, far): # a little white-and-red hull a kart sits in, round the wheels. 0 hull (tinted), 1 trim, 2 propeller
    p = P2(); L = 1.75; W = .95
    if v == 2: return p.a([ball((.07, .24, .03), (sin(a) * .2, cos(a) * .2, 0), (0, 0, -a), seg=7) for a in (0, 2.09, 4.19)], '#ffd21f', 'metal').a(ball(.09, seg=8), '#8d929c', 'metal')
    N, M = (9, 7) if far else (18, 11); V = []; F = []
    for i in range(N + 1):
        u = i / N; z = -L + 2 * L * u; w = W * (1 if u < .45 else math.sqrt(max(0, 1 - ((u - .45) / .55) ** 2.4))) * (.92 + .08 * min(1, u * 5)); top = .5 + .5 * max(0, u - .5) ** 1.5; bot = -.34 + .7 * max(0, u - .62) ** 1.4
        for j in range(M + 1): a = -H * 1.0 + pi * j / M; V.append((sin(a) * w * (1 + .12 * (abs(sin(a)))), lerp_(top, bot, cos(a) ** .8 if cos(a) > 0 else 0), z))
    for i in range(N):
        for j in range(M): a = i * (M + 1) + j; F.append((a, a + 1, a + M + 2, a + M + 1))
    F.append(tuple(range(M + 1))[::-1]); g = modded(G(V, F, 40), ('SOLIDIFY', dict(thickness=.09, offset=0)))
    if v == 0: return p.a(g, '#ffffff', 'paint')
    for e in (-1, 1): p.a(tube([(e * W * (1.12 if u < .45 else 1.12 * math.sqrt(max(0, 1 - ((u - .45) / .55) ** 2.4))) * (.92 + .08 * min(1, u * 5)), .5 + .5 * max(0, u - .5) ** 1.5, -L + 2 * L * u) for u in np.linspace(0, 1, 13)], .075, 6, 14, tip=False), '#fff3d6', 'smooth')
    p.a(tube([(-W * 1.0, .5, -L), (W * 1.0, .5, -L)], .075, 6, 2), '#fff3d6', 'smooth').a([torus(.26, .085, (e * 1.12, .12, -.5), (0, H, 0), seg=16, m=7) for e in (-1, 1)], '#ff7a2a', 'smooth').a(box(.5, .55, .34, (0, .5, -L - .16), b=.1, seg=2), '#2f3a48', 'paint').a(box(.16, .8, .2, (0, 0, -L - .16), b=.04), '#8d929c', 'metal').a(cyl(.02, .02, 1.5, (0, 1.25, -L - .2), seg=5), '#8d929c', 'metal'); return p.a(plate([(0, 0), (.7, -.2), (0, -.42)], .03, (0, 1.98, -L - .2), (0, -H, 0)), '#e8432e', 'cloth')
def hterm(v, far): # the ferry terminal: 0 the loading gantry over the berth, 1 the ticket booths and their roof, 2 the waiting hall, 3 a cluster of piles to nudge up against, 4 a timber wing wall, 8 long
    p = P2(); s = 8 if far else 14; Wh, Bl, St = '#f4f7f8', '#1f5f9a', '#7d8a94'
    if v == 3: return p.a([cyl(.42, .5, 11, (sin(a) * 1.0, -.4, cos(a) * 1.0), (cos(a) * -.05, 0, sin(a) * .05), seg=s) for a in np.arange(0, 6.2, .8976)], '#5a4432', 'bark', '#7d6248').a([torus(1.5, .16, (0, y, 0), (H, 0, 0), seg=s * 2, m=6) for y in (2.4, 4.2)], '#3a3f46', 'metal').a(cyl(1.35, 1.5, .5, (0, 5.0, 0), seg=s, b=.1), '#ffd21f', 'smooth').a(ball(.32, (0, 5.5, 0), seg=9), '#ff6a3a', 'glow')
    if v == 4: return p.a([cyl(.36, .4, 9, (0, -1.2, z), seg=s) for z in np.arange(-3.5, 4, 1)], '#5a4432', 'bark', '#7d6248').a([box(.3, .5, 8, (e * .42, y, 0), b=.05) for e in (-1, 1) for y in (.9, 2.3)], '#8a6a4a', 'wood').a([box(.34, 1.1, .8, (e * .62, 1.4, z), b=.1) for e in (-1, 1) for z in (-2.6, 0, 2.6)], '#23272f', 'smooth')
    if v == 0:
        X = 15; p.a([box(1.5, 17, 1.5, (e * X, 5.5, z), b=.12) for e in (-1, 1) for z in (-3, 3)] + [box(1.1, 1.1, 5, (e * X, y, 0), b=.08) for e in (-1, 1) for y in (3.4, 8.6)], Wh, 'paint').a([box(2 * X + 3, 1.5, 1.2, (0, 13.0, z), b=.12) for z in (-3, 3)] + [box(1, 1, 6, (x, 13.0, 0), b=.08) for x in (-10, -5, 0, 5, 10)], Bl, 'paint').a([tube([(x, 12.4, z), (x + 2.5, 13.6, z)], .16, 6, 1) for x in np.arange(-14, 13, 5) for z in (-3.6, 3.6)], '#ffd21f', 'metal')
        p.a(box(21, 2.5, .4, (0, 15.2, -3.4), b=.12), Bl, 'paint').a(box(21.5, 3.0, .3, (0, 15.2, -3.2), b=.12), Wh, 'paint').a(text('HORSESHOE BAY', 1.95, .16, (0, 15.2, -3.68), (0, pi, 0)), '#ffffff', 'glow').a(text('HORSESHOE BAY', 1.7, .16, (0, 15.2, -2.95)), Bl, 'smooth')
        for e in (-1, 1): p.a(cyl(1.9, 1.9, 1.0, (e * X, 14.6, 0), (0, 0, H), seg=s * 2), St, 'metal').a(box(2.6, 2.6, 3, (e * (X + .2), 15.6, 0), b=.2), Wh, 'paint').a(box(2.7, 1.1, 2.2, (e * (X + .2), 15.9, 0), b=.08), '#1d3440', 'glass').a(ball(.5, (e * X, 17.4, 0), seg=10), ('#ff4a3a', '#5dff9a')[e > 0], 'glow').a([tube([(e * (X - 1.6), 12.4, z), (e * (X - 1.6), .6, z)], .07, 5, 1) for z in (-2, 2)], '#3a3f46', 'metal')
        return p
    if v == 1:
        X = 14; p.a([cyl(.4, .45, 8.6, (e * X, 3.2, z), seg=s) for e in (-1, 1) for z in (-2.6, 2.6)], Wh, 'paint').a(box(2 * X + 4, .7, 8.4, (0, 7.6, 0), b=.3, seg=2), Wh, 'paint').a(box(2 * X + 4.2, .34, 8.6, (0, 7.6, 0), b=.12), Bl, 'paint').a(box(2 * X + 1, .1, 7, (0, 7.2, 0), b=.02), '#eaf4ff', 'glow')
        for i, x in enumerate((-8.4, -2.8, 2.8, 8.4)): # one light over each lane, all of them green for you
            p.a(box(3.2, 1.5, .3, (x, 6.4, -4.2), b=.08), '#1d2a38', 'smooth').a(plate([(-.55, .1), (.55, .1), (.55, -.0), (.22, 0), (.22, .6), (-.22, .6), (-.22, 0), (-.55, 0), (0, -.65)][:0] or [(0, -.55), (.6, .05), (.24, .05), (.24, .55), (-.24, .55), (-.24, .05), (-.6, .05)], .1, (x - .75, 6.4, -4.4)), '#6dff9a', 'glow').a(text(str(i + 1), 1.1, .1, (x + .8, 6.4, -4.4), (0, pi, 0)), '#ffffff', 'glow')
        for e in (-1, 1): p.a(box(2.2, 3.0, 3.4, (e * (X + .6), 1.5, 0), b=.15), Bl, 'paint').a(box(2.3, 1.2, 2.6, (e * (X + .6), 2.0, 0), b=.06), '#fff0c0', 'glow').a(box(2.6, .3, 3.9, (e * (X + .6), 3.2, 0), b=.1), Wh, 'paint')
        return p.a(text('WELCOME HOME', 1.25, .14, (0, 9.0, -3.6), (0, pi, 0)), '#ffd21f', 'glow').a(box(15, 1.8, .2, (0, 9.0, -3.45), b=.1), '#1d2a38', 'smooth')
    p.a(box(30, 9, 11, (0, 2.4, -5.5), b=.2), '#dfe5e6', 'plaster').a(box(28.6, 4.6, .3, (0, 3.6, .05), b=.05), '#2a5670', 'glass').a([box(.24, 4.8, .5, (x, 3.6, .1), b=.03) for x in np.arange(-14.3, 14.5, 2.6)] + [box(29, .3, .5, (0, y, .1), b=.04) for y in (1.3, 3.6, 5.9)], Wh, 'paint').a([box(2.2, 1.9, .1, (x, 2.4, .1), b=.02) for x in np.arange(-13, 14, 5.2)], '#ffdf9a', 'glow')
    p.a(box(33, .7, 14, (0, 7.2, -4.6), (.05, 0, 0), b=.2), Bl, 'paint').a(box(33.4, .3, 14.3, (0, 7.55, -4.6), (.05, 0, 0), b=.1), Wh, 'paint').a(text('FERRY TERMINAL', 1.7, .16, (0, 6.55, 2.75)), '#ffffff', 'glow').a(cyl(1.5, 1.6, 13, (-11, 6, -7), seg=s), Wh, 'paint').a(cyl(2.3, 2.3, 2.2, (-11, 12.4, -7), seg=s * 2, b=.2), '#2a5670', 'glass').a(lathe([(2.7, 13.4), (0, 14.8)], (-11, 0, -7), seg=s * 2), '#d8402e', 'paint')
    return p.a([cyl(.18, .18, 7.4, (x, 3.4, 2.3), seg=7) for x in (-15, -7.5, 0, 7.5, 15)], Wh, 'paint')
def hhull(v, far): # a whole ferry without its ends, 62 long, for tying up at the next berth
    p = P2(); return p.a([modded(G([(x * (1 if abs(z) < 24 else .72), y, z) for z in (-31, -24, 0, 24, 31) for x, y in ((-13.4, -2.6), (-14.2, -.6), (-14.4, 1.6), (-14.4, 10.6), (14.4, 10.6), (14.4, 1.6), (14.2, -.6), (13.4, -2.6))], [(a * 8 + i, a * 8 + (i + 1) % 8, a * 8 + 8 + (i + 1) % 8, a * 8 + 8 + i) for a in range(4) for i in range(8)] + [tuple(range(8))[::-1], tuple(range(32, 40))], 30))], '#f6f8fa', 'paint').a([box(.3, 2.2, 49, (e * 14.4, .1, 0), b=.05) for e in (-1, 1)], '#1f4f9a', 'paint').a([box(.34, 1.1, 2.4, (e * 14.4, y, z), b=.05) for e in (-1, 1) for y in (5.0, 8.4) for z in np.arange(-21, 22, 4.2)], '#ffe0a0', 'glow')
def lerp_(a, b, t): return a + (b - a) * t
def horca(v, far): # 0 body looking along +z, 1 the tail (hinge at its front), 2 white patches come with the body
    p = P2(); B, Wh = '#14181f', '#f4f8fc'; t = lambda n: n // 5 if far else n
    if v == 1: return p.a(fuse([tube([(0, 0, .5), (0, .02, -.8), (0, .04, -1.9)], [.95, .55, .24], 12, 8), *[ball((.95, .08, .42), (e * .85, .06, -2.25), (0, e * .42, 0)) for e in (-1, 1)]], t(700), .07, 4), B, 'wet')
    p.a(fuse([tube([(0, 0, -2.4), (0, .05, -1), (0, .05, .8), (0, 0, 2.4), (0, -.05, 3.3)], [.95, 1.25, 1.3, .95, .35], 16, 16), ball((.75, .7, .8), (0, 0, 2.75))], t(1500), .09, 4), B, 'wet').a(plate([(-.75, 0), (.6, 0), (-.35, 1.9), (-.7, 1.8)], .16, (0, 1.15, -.2), (0, -H, 0), b=.05), B, 'wet').a([ball((.85, .12, .42), (e * 1.35, -.62, .9), (0, e * -.5, e * -.5), seg=12) for e in (-1, 1)], B, 'wet')
    p.a(ball((.95, .62, 2.7), (0, -.75, .5), seg=18), Wh, 'wet').a([ball((.1, .22, .46), (e * .83, .42, 2.25), (.25, e * -.24, 0), seg=10) for e in (-1, 1)], Wh, 'wet').a([ball((.1, .32, .75), (e * 1.02, -.3, -1.25), (.45, 0, 0), seg=10) for e in (-1, 1)], Wh, 'wet').a([ball(.07, (e * .8, .22, 2.8), seg=7) for e in (-1, 1)], '#5a6470', 'wet').a(tube([(-.5, -.3, 3.0), (0, -.34, 3.35), (.5, -.3, 3.0)], .035, 5, 6), '#2a2f38', 'smooth'); return p.a(ball((.7, .1, .5), (0, .95, -1.2), (-.25, 0, 0), seg=12), '#8d99a6', 'wet')
def hfluke(v, far): # a humpback's tail, standing up out of the water; hinge at y = 0, it folds along +z
    p = P2(); c = '#33404f'; o = [(0, 4.4), (1.0, 5.3), (2.6, 6.2), (4.6, 6.5), (6.2, 5.9), (5.0, 5.4), (3.6, 4.5), (2.0, 3.6), (.6, 2.8)]; g = fuse([tube([(0, -2.5, -.3), (0, 0, 0), (0, 2, 0), (0, 3.6, 0)], [1.5, 1.05, .7, .62], 14, 10, tip=False), plate(o + [(0, 2.6)], .55, b=.2), plate([(-x, y) for x, y in o + [(0, 2.6)]], .55, b=.2)], 300 if far else 1600, .11, 6); p.a(g, c, 'wet', '#5d6f82')
    return p.a([ball((1.1, .5, .06), (e * 3.6, 5.5, .3), (0, 0, e * .25), seg=12) for e in (-1, 1)] + [ball((.7, .36, .06), (e * 1.7, 4.5, .32), (0, 0, e * .4), seg=10) for e in (-1, 1)], '#dfe8ee', 'wet').a([ball(.09, (e * (1 + q * 1.1), 4.0 + q * .75, .34), seg=6) for e in (-1, 1) for q in range(4)], '#c9c2a8', 'rock')
def hseal(v, far): # 0 seal, 1 pup
    p = P2(); c, c2 = (('#6d7580', '#a7aeb8'), ('#c9c2b4', '#f0ebe0'))[v]; k = (1, .62)[v]; q = lambda g: G([(x * k, y * k, z * k) for x, y, z in g.v], g.f, g.sharp)
    p.a(q(fuse([tube([(0, .3, -1.5), (0, .38, -.7), (0, .5, .2), (0, .8, .75), (0, 1.15, 1.0)], [.1, .38, .5, .36, .28], 12, 12), ball((.32, .3, .36), (0, 1.25, 1.12)), *[ball((.32, .06, .17), (e * .24, .24, -1.72), (0, e * .6, 0)) for e in (-1, 1)], *[ball((.4, .07, .2), (e * .6, .16, .35), (0, e * .5, e * -.15)) for e in (-1, 1)]], 140 if far else 800, .05, 4)), c, 'wet', c2)
    return p.a([q(ball(.07, (e * .15, 1.34, 1.42), seg=8)) for e in (-1, 1)], '#14110f', 'wet').a(q(ball((.07, .05, .05), (0, 1.24, 1.5), seg=7)), '#1d1512', 'wet').a([q(tube([(e * .06, 1.2, 1.46), (e * .36, 1.14 + j * .06, 1.5)], .008, 3, 1)) for e in (-1, 1) for j in (-1, 0, 1)] if not far else [], '#ffffff', 'smooth')
def heagle(v, far): # 0 body, 1 a wing (right, hinge at x = 0)
    p = P2()
    if v: return p.a(plate([(0, .42), (1.1, .55), (2.2, .36), (2.6, .1), (2.3, -.02), (2.4, -.2), (1.9, -.24), (1.9, -.42), (1.2, -.4), (0, -.36)], .07, (0, 0, 0), (H, 0, 0), b=.02), '#4a3426', 'cloth', '#6b4c36')
    return p.a(tube([(0, 0, -.9), (0, .02, -.3), (0, .04, .3), (0, .1, .62)], [.12, .27, .28, .17], 10, 10), '#4a3426', 'cloth').a(ball((.19, .18, .22), (0, .14, .78), seg=12), '#ffffff', 'cloth').a(tube([(0, .12, .94), (0, .1, 1.12), (0, .0, 1.16)], [.075, .05, .01], 6, 5), '#f5b81f', 'smooth').a(plate([(-.12, 0), (.12, 0), (.32, -.7), (-.32, -.7)], .06, (0, 0, -.72), (H, 0, 0), b=.02), '#ffffff', 'cloth').a([ball(.03, (e * .12, .2, .9), seg=5) for e in (-1, 1)], '#ffd21f', 'wet')
def hdolph(v, far): p = P2(); return p.a(fuse([tube([(0, 0, -1.5), (0, .06, -.8), (0, .12, 0), (0, .05, .8), (0, -.06, 1.2)], [.1, .26, .4, .28, .16], 12, 14), tube([(0, -.08, 1.1), (0, -.1, 1.55)], [.13, .07], 8, 4), *[ball((.38, .05, .16), (e * .3, 0, -1.6), (0, e * .5, 0)) for e in (-1, 1)], ball((.05, .3, .2), (0, .5, -.12), (-.5, 0, 0)), *[ball((.34, .05, .13), (e * .4, -.12, .4), (0, e * -.5, e * -.5)) for e in (-1, 1)]], 130 if far else 800, .045, 4), '#5f7f9a', 'wet', '#86a4bc').a(ball((.27, .2, .9), (0, -.12, .2), seg=12), '#eef4f8', 'wet').a([ball(.035, (e * .25, .08, .92), seg=6) for e in (-1, 1)], '#14110f', 'wet')
def hchief(v, far): # the great granite dome, seen from the road: 150 wide, 120 high, face along +z
    p = P2(); nx, ny = (26, 20) if far else (84, 60); V = []; F = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            u = i / nx * 2 - 1; w = j / ny; prof = 118 * (1 - abs(u + .08) ** 2.6 * .9) * (1 - .22 * math.exp(-((u - .34) / .05) ** 2)) * (.92 + .1 * sin(u * 5 + 1)); x = u * 76; y = -6 + prof * (sin(w * H) ** .82); z = -46 * (1 - cos(w * H)) ** 1.5 + 17 * (1 - abs(u) ** 2.2) * cos(w * H) ** .5
            cr = ridge(x, y * .22, 3, .045, 4) - 1; z += cr * 5 * cos(w * H) ** .4 + 1.8 * fbm(x, y * .4, 1, .12); V.append((x, y, z))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; F.append((a, a + 1, a + nx + 2, a + nx + 1))
    g = G(V, F, 50); p.a(g, '#8e9093', 'rock', '#c3c1bb')
    r = RS(4)
    for i in range(7): x = -52 + i * 16 + r.rand() * 7; u = x / 76; t = 118 * (1 - abs(u + .08) ** 2.6 * .9); p.a(tube([(x, t * .95, -12), (x + r.rand() * 3, t * .6, 11 * (1 - abs(u) ** 2)), (x + r.rand() * 5, t * .3, 18 * (1 - abs(u) ** 2))], [1.3, .9, .3], 5, 9, .3), '#5d6064', 'rock')
    return p
def hferry(v, far): # 0 the bow with its visor up (looking along -z, the way the boats come), 1 the stern, 2 the bridge and funnels that sit on top. Car deck 26 wide inside, 9 high
    p = P2(); W = 13.6; Wh, Bl, Rd = '#f6f8fa', '#1f4f9a', '#d8402e'; s = 12 if far else 24
    if v < 2:
        p.a([box(1.4, 10.6, 2.6, (e * (W + .5), 4.2, 0), b=.3, seg=2) for e in (-1, 1)] + [box(2 * W + 2.4, 2.6, 2.6, (0, 10.7, 0), b=.3, seg=2)], Wh, 'paint').a([box(1.5, 2.2, 2.7, (e * (W + .5), -.4, 0), b=.2) for e in (-1, 1)], Bl, 'paint').a(box(2 * W + 2.5, .5, 2.7, (0, 9.7, 0), b=.1), '#ffd21f', 'smooth')
        p.a([box(1.4, .5, .12, (-W + 1.4 + i * 2.2, 9.7, 1.34 if v else -1.34), (0, 0, .6), b=0) for i in range(12)], '#23272f', 'smooth')
        if v == 0: # the raised bow, a big round nose tipped up, with a smile under it
            p.a(modded(ball((W + 1.2, 6.4, 5.0), (0, 13.6, -2.6), (-.5, 0, 0), seg=s), ('SOLIDIFY', dict(thickness=.3))), Wh, 'paint').a(tube([(-9, 12.0, -7.0), (-5, 10.4, -8.3), (0, 9.8, -8.8), (5, 10.4, -8.3), (9, 12.0, -7.0)], .34, 7, 14), Bl, 'paint').a([ball((1.3, 1.5, .5), (e * 5.0, 15.6, -7.0), (-.4, e * .45, 0), seg=16) for e in (-1, 1)], '#ffffff', 'wet').a([ball((.62, .8, .3), (e * 4.9, 15.4, -7.5), (-.4, e * .45, 0), seg=12) for e in (-1, 1)], '#14181f', 'wet')
        p.a(text(('SEA GOOSE', 'BYE BYE')[v], 1.5, .14, (0, 10.9, (-1.42, 1.42)[v]), (0, (pi, 0)[v], 0)), Bl, 'smooth'); return p
    p.a(box(22, 3.4, 34, (0, 1.7, 0), b=.4, seg=2), Wh, 'paint').a(box(16, 3.0, 20, (0, 4.9, -3), b=.4, seg=2), Wh, 'paint').a(box(24, .3, 37, (0, 3.5, 0), b=.08), Bl, 'paint').a([box(.12, 1.2, 1.7, (e * 11.02, 1.9, z), b=.02) for e in (-1, 1) for z in np.arange(-14.5, 15, 2.6)] + [box(.12, 1.0, 1.7, (e * 8.02, 5.2, z), b=.02) for e in (-1, 1) for z in np.arange(-11, 6, 2.6)], '#ffe0a0', 'glow').a(box(13, 1.4, .2, (0, 5.4, -13.05), b=.04), '#1d3440', 'glass')
    p.a([lathe([(1.7, 0), (1.7, 4.4), (1.5, 4.6), (1.2, 4.5), (1.2, 3)], (e * 4.6, 5.8, 2.4), (-.12, 0, 0), s) for e in (-1, 1)], Rd, 'paint').a([lathe([(1.74, 3.0), (1.74, 3.9)], (e * 4.6, 5.8, 2.4), (-.12, 0, 0), s) for e in (-1, 1)], '#ffffff', 'paint').a(cyl(.12, .16, 7, (0, 9.6, -6), seg=7), '#8d929c', 'metal').a(box(3.4, .3, .4, (0, 11.2, -6), b=.06), Wh, 'paint')
    for e in (-1, 1): # lifeboats, and a rail
        for z in (-8, 6): p.a(ball((1.1, .7, 2.4), (e * 10, 4.7, z), seg=12), '#ff7a2a', 'smooth')
        p.a([tube([(e * 11.7, y, -18), (e * 11.7, y, 18)], .06, 5, 1) for y in (4.2, 4.8)] + [cyl(.06, .06, 1.3, (e * 11.7, 4.2, z), seg=5) for z in range(-18, 19, 4)], '#ffffff', 'smooth')
    return p
def hcar(v, far): # cars parked along the ferry deck
    c = ('#e8432e', '#2f7de0', '#ffd21f', '#7ad05a')[v]; p = P2(); return p.a(box(1.8, .75, 3.6, (0, .7, 0), b=.24, seg=3), c, 'paint').a(box(1.55, .7, 1.9, (0, 1.32, -.15), b=.26, seg=3), c, 'paint').a(box(1.6, .42, 1.5, (0, 1.36, -.15), b=.1), '#1d3440', 'glass').a([cyl(.36, .36, .3, (e * .8, .36, z), (0, 0, H), seg=12, b=.05) for e in (-1, 1) for z in (-1.1, 1.1)], '#22262e', 'smooth').a([ball((.16, .13, .06), (e * .55, .78, 1.8), seg=8) for e in (-1, 1)], '#fff3c0', 'glow')
def hbuoy(v, far): c = ('#d8402e', '#1f8f5a')[v]; p = P2(); return p.a(lathe([(0, -.7), (.8, -.6), (1.0, 0), (.85, .5), (.3, .7), (.22, 2.0), (0, 2.05)], seg=9 if far else 18), c, 'paint').a(torus(.93, .08, (0, .25, 0), (H, 0, 0), seg=20, m=5), '#ffffff', 'smooth').a(ball(.24, (0, 2.2, 0), seg=9), ('#ff5a3a', '#7dffb0')[v], 'glow')
def hpier(v, far): # one bay of a wooden dock beside the road's end: 8 long
    p = P2(); return p.a([box(.92, .16, 5, (-3.5 + i, 0, 0), b=.02) for i in range(8)], '#a8875f', 'wood', '#c2a47c').a([cyl(.26, .3, 7, (x, -2.6, z), seg=8) for x in (-3.4, 3.4) for z in (-2.1, 2.1)], '#6b5038', 'bark').a([cyl(.18, .18, 1.4, (x, .7, 2.2), seg=7) for x in (-3.4, 0, 3.4)], '#6b5038', 'wood').a(tube([(-3.4, 1.2, 2.2), (-1.7, .8, 2.2), (0, 1.2, 2.2), (1.7, .8, 2.2), (3.4, 1.2, 2.2)], .06, 5, 12), '#e8d9b8', 'cloth')
def wheels(p, xs, zs, r, s): return p.a([cyl(r, r, .36, (e * xs, r, z), (0, 0, H), seg=s, b=.05) for e in (-1, 1) for z in zs], '#22262e', 'smooth').a([cyl(r * .52, r * .52, .4, (e * xs, r, z), (0, 0, H), seg=10, b=.03) for e in (-1, 1) for z in zs], '#c9d0d6', 'chrome')
def cab(p, c, z, w=2.3, hi=0): # the front end of a lorry, looking along +z
    p.a(box(w, 1.5, 2.2, (0, 1.25 + hi, z), b=.2, seg=3), c, 'paint').a(box(w * .94, 1.25, 1.7, (0, 2.45 + hi, z - .2), b=.26, seg=3), c, 'paint').a(box(w * .8, .72, .1, (0, 2.5 + hi, z + .66), (-.08, 0, 0), b=.05), '#1d3440', 'glass').a([box(.08, .66, .9, (e * w * .475, 2.45 + hi, z - .1), b=.04) for e in (-1, 1)], '#1d3440', 'glass')
    p.a(box(w * .62, .7, .1, (0, 1.25 + hi, z + 1.1), b=.04), '#c9d0d6', 'chrome').a([box(w * .6, .06, .14, (0, 1.05 + hi + i * .14, z + 1.12), b=.01) for i in range(4)], '#2a3038', 'smooth').a(box(w + .1, .26, .3, (0, .56 + hi, z + 1.12), b=.08), '#ffffff', 'chrome').a([ball((.2, .17, .08), (e * w * .4, 1.1 + hi, z + 1.12), seg=10) for e in (-1, 1)], '#fff3c0', 'glow').a([ball((.09, .07, .09), (x, 3.12 + hi, z + .3), seg=7) for x in (-.7, 0, .7)], '#ffb43c', 'glow')
    return p.a([cyl(.1, .1, 1.9, (e * w * .5, 2.6 + hi, z - 1.15), seg=8) for e in (-1, 1)], '#c9d0d6', 'chrome')
def htruck(v, far): # traffic on the highway, looking along +z: 0 logging truck, 1 car carrier with its ramp down behind, 2 the village bus, 3 pickup with kayaks
    p = P2(); s = 9 if far else 16; r = RS(77 + v)
    if v == 0:
        cab(p, '#2f8f5a', 4.6); p.a(box(.9, .3, 9.6, (0, .95, -.8), b=.05), '#3a3f46', 'metal').a([box(2.3, .2, .24, (0, 1.2, z), b=.04) for z in (2.2, -.8, -4.4)] + [box(.18, 2.2, .2, (e * 1.12, 2.1, z), b=.04) for e in (-1, 1) for z in (2.2, -.8, -4.4)], '#e8b02e', 'metal'); L = [(x, y) for y, n in ((1.62, 4), (2.12, 3), (2.6, 2)) for x in [(i - (n - 1) / 2) * .56 for i in range(n)]]
        p.a([cyl(.27, .3, 8.6 + r.rand() * .8, (x, y, -1.1 + (r.rand() - .5) * .5), (H, 0, 0), seg=s) for x, y in L], '#7a5236', 'bark', '#a5764c').a([cyl(.2, .22, .06, (x, y, -5.75), (H, 0, 0), seg=9) for x, y in L], '#e0b680', 'wood'); wheels(p, 1.05, (4.9, 2.6, 1.6, -3.4, -4.4), .5, s); return p.a([box(.24, .2, .08, (e * .9, 1.0, -5.65), b=.02) for e in (-1, 1)], '#ff3a2a', 'glow')
    if v == 1:
        cab(p, '#e8432e', 4.6, 2.5); D = [(-5.4, .06), (-4.6, .34), (2.4, 2.5), (3.0, 2.56)]; p.a(plate([(-z, y) for z, y in D] + [(-z, y - .22) for z, y in D[::-1]], 3.0, (0, 0, 0), (0, H, 0)), '#3f4650', 'metal') # a sloping deck from the road to over the cab
        for e in (-1, 1): p.a(tube([(e * 1.56, y + .12, z) for z, y in D], .1, 6, 3), '#ffd21f', 'paint').a([box(.12, y, .12, (e * 1.4, y / 2, z), b=.02) for z, y in ((-1.6, 1.18), (.6, 1.86), (2.2, 2.34))], '#3f4650', 'metal')
        for i in range(5): z = -3.9 + i * 1.35; y = .56 + (z + 3.9) * .3086 + .02; p.a([box(.2, .04, .95, (e * .42, y, z), (-.3, e * .75, 0), b=.01) for e in (-1, 1)], '#ffd21f', 'glow')
        wheels(p, 1.15, (4.9, 1.4, .4), .5, s); return p.a([ball(.13, (e * 1.56, .4, -5.2), seg=8) for e in (-1, 1)], '#ff3a2a', 'glow')
    if v == 2:
        p.a(box(2.5, 2.9, 9.6, (0, 1.95, 0), b=.3, seg=3), '#f4f7f8', 'paint').a(box(2.54, .9, 9.64, (0, 1.0, 0), b=.2, seg=2), '#1f6fb0', 'paint').a(box(2.55, .14, 9.66, (0, 1.52, 0), b=.04), '#6fcf4a', 'paint').a([box(2.56, .86, 1.24, (0, 2.36, z), b=.08) for z in (-3.6, -2.15, -.7, .75, 2.2, 3.6)], '#1d3440', 'glass').a(box(2.1, 1.25, .1, (0, 2.2, 4.78), b=.08), '#1d3440', 'glass').a(box(1.9, .36, .1, (0, 3.08, 4.8), b=.04), '#1a1d22', 'smooth').a(text('VILLAGE', .3, .06, (0, 3.08, 4.86)), '#ffb43c', 'glow')
        p.a([ball((.2, .16, .08), (e * .92, .95, 4.82), seg=9) for e in (-1, 1)], '#fff3c0', 'glow').a([box(.22, .3, .08, (e * 1.0, 1.0, -4.82), b=.02) for e in (-1, 1)], '#ff3a2a', 'glow').a([box(.34, .3, 1.7, (x, 3.5, -1), b=.06) for x in (-.7, -.2, .3, .8)], ('#ffd21f'), 'paint').a(box(2.2, .1, .12, (0, 3.42, -.4), b=.02), '#5d666f', 'metal'); return wheels(p, 1.1, (3.2, -2.9), .5, s)
    p.a(box(2.1, .8, 4.9, (0, .95, 0), b=.2, seg=3), '#2f7de0', 'paint').a(box(1.9, .85, 1.7, (0, 1.72, .55), b=.24, seg=3), '#2f7de0', 'paint').a(box(1.95, .5, 1.3, (0, 1.78, .55), b=.12), '#1d3440', 'glass').a(box(1.7, .1, 1.9, (0, 1.36, -1.35), b=.02), '#23272f', 'smooth').a([box(1.9, .1, .1, (0, y, z), b=.03) for y, z in ((2.35, 1.0), (2.35, -2.0))] + [box(.1, 1.0, .1, (e * .92, 1.85, -2.0), b=.02) for e in (-1, 1)], '#5d666f', 'metal')
    for x, c in ((-.46, '#e8432e'), (.46, '#ffd21f')): p.a(tube([(x, 2.75, -2.6), (x, 2.55, -1.7), (x, 2.52, -.4), (x, 2.55, 1.0), (x, 2.78, 1.9)], [.03, .2, .28, .2, .03], s, 10, .7), c, 'paint')
    wheels(p, .98, (1.5, -1.5), .46, s); return p.a([ball((.18, .14, .07), (e * .78, 1.02, 2.45), seg=8) for e in (-1, 1)], '#fff3c0', 'glow').a([box(.18, .24, .07, (e * .9, 1.0, -2.45), b=.02) for e in (-1, 1)], '#ff3a2a', 'glow').a(box(2.0, .2, .18, (0, .6, 2.42), b=.06), '#ffffff', 'chrome')
def keel(L, W, top, dep, N, M, blunt=.45): # a boat's hull: pointed at +z, square behind
    V = []; F = []
    for i in range(N + 1):
        u = i / N; z = -L + 2 * L * u; w = W * (1 if u < blunt else math.sqrt(max(0, 1 - ((u - blunt) / (1 - blunt)) ** 2.2))) * (.86 + .14 * min(1, u * 4)); t = top * (1 + .55 * max(0, u - .4) ** 1.6)
        for j in range(M + 1): a = -H + pi * j / M; V.append((sin(a) * w, lerp_(t, -dep, cos(a) ** .7 if cos(a) > 0 else 0), z))
    for i in range(N):
        for j in range(M): a = i * (M + 1) + j; F.append((a, a + 1, a + M + 2, a + M + 1))
        F.append((i * (M + 1), (i + 1) * (M + 1), (i + 1) * (M + 1) + M, i * (M + 1) + M))
    F.append(tuple(range(M + 1))[::-1]); return G(V, F, 40)
def hcraft(v, far): # traffic on the water: 0 sailing boat, 1 motor boat, 2 tug, 3 fishing boat
    p = P2(); s = 9 if far else 16; N, M = (9, 6) if far else (16, 10)
    if v == 0:
        p.a(keel(3.4, 1.25, .8, .5, N, M), '#ffffff', 'paint').a(keel(3.44, 1.28, .46, .3, N, M), '#1f4f9a', 'paint').a(box(1.5, .5, 2.4, (0, 1.05, -.2), b=.2, seg=2), '#d9ae74', 'wood').a(box(1.54, .22, 1.7, (0, 1.12, -.2), b=.06), '#1d3440', 'glass').a(cyl(.06, .08, 9.4, (0, 5.4, .5), seg=7), '#e8edf0', 'metal').a(tube([(0, 1.75, .5), (0, 1.7, -3.1)], .06, 6, 1), '#e8edf0', 'metal')
        def sail(a, b, c, bul, n=6): # a three-cornered cloth, full of wind
            V = []; F = []; a, b, c = map(np.array, (a, b, c))
            for i in range(n + 1):
                for j in range(n + 1 - i): u, w = i / n, j / n; q = a * (1 - u - w) + b * u + c * w; V.append(tuple(q + np.array([bul * 4 * (1 - u - w) * (u + w) * .6 + bul * 3 * u * w, 0, 0])))
            idx = lambda i, j: sum(n + 1 - k for k in range(i)) + j
            for i in range(n):
                for j in range(n - i): F.append((idx(i, j), idx(i + 1, j), idx(i, j + 1))); (j < n - i - 1) and F.append((idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)))
            return modded(G(V, F, 60), ('SOLIDIFY', dict(thickness=.05, offset=0)))
        return p.a(sail((0, 1.9, .42), (0, 9.8, .44), (0, 1.95, -3.0), .5), '#ffffff', 'cloth').a(sail((0, 1.2, 3.3), (0, 8.8, .6), (0, 1.5, .7), .5), '#ff7a2a', 'cloth').a([box(.06, .5, 1.6, (.32, 4.4, -.6), b=.01)], '#e8432e', 'cloth')
    if v == 1: return p.a(keel(3.0, 1.3, .95, .4, N, M, .35), '#ffffff', 'paint').a(keel(3.04, 1.33, .5, .2, N, M, .35), '#e8432e', 'paint').a(box(1.7, .12, 2.6, (0, .86, -1.2), b=.04), '#b9804f', 'wood').a(box(1.9, .7, .1, (0, 1.42, .35), (-.5, 0, 0), b=.04), '#1d3440', 'glass').a([box(.6, .7, .3, (x, 1.2, -1.0), b=.1, seg=2) for x in (-.45, .45)], '#2fa8a0', 'cloth').a(box(.6, .8, .6, (0, 1.1, -3.2), b=.14, seg=2), '#23272f', 'paint').a([ball(.1, (e * .4, 1.15, 2.4), seg=8) for e in (-1, 1)], '#fff3c0', 'glow').a(ball((.3, .34, .28), (.45, 1.95, -.9), seg=s), '#c98a5e', 'skin').a(ball((.32, .2, .32), (.45, 2.12, -.92), seg=s), '#ffd21f', 'cloth').a(lathe([(0, .3), (.3, .35), (.32, .7), (0, 1.0)], (.45, .85, -.95), seg=s), '#2f6fb8', 'cloth')
    if v == 2:
        p.a(keel(4.6, 2.1, 1.35, .7, N, M, .5), '#23272f', 'paint').a(keel(4.64, 2.14, .7, .5, N, M, .5), '#d8402e', 'paint').a(tube([(sin(a) * 2.06, 1.55 + .3 * max(0, cos(a)), .3 + cos(a) * 4.2) for a in np.linspace(-2.1, 2.1, 15)], .22, 7, 14, tip=False), '#3a3430', 'smooth').a(box(2.7, 1.7, 3.6, (0, 2.1, .3), b=.2, seg=2), '#f4f7f8', 'paint').a(box(2.3, 1.4, 2.0, (0, 3.6, .8), b=.2, seg=2), '#f4f7f8', 'paint').a(box(2.36, .62, 2.06, (0, 3.75, .8), b=.08), '#1d3440', 'glass').a(box(2.7, .16, 2.5, (0, 4.36, .8), b=.06), '#d8402e', 'paint')
        return p.a(cyl(.5, .56, 2.4, (0, 3.9, -1.2), seg=s, b=.05), '#ffb43c', 'paint').a(cyl(.54, .54, .5, (0, 4.8, -1.2), seg=s), '#23272f', 'paint').a([cyl(.26, .26, .1, (e * 1.38, 2.2, z), (0, 0, H), seg=12) for e in (-1, 1) for z in (-.8, .5)], '#ffe0a0', 'glow').a([torus(.42, .15, (e * 2.05, .75, z), (0, H, 0), seg=14, m=6) for e in (-1, 1) for z in (-2.4, -.6, 1.2)], '#17191d', 'smooth').a(cyl(.05, .05, 2.2, (0, 5.4, .8), seg=5), '#8d929c', 'metal').a(ball(.16, (0, 6.5, .8), seg=8), '#ff5a3a', 'glow')
    p.a(keel(4.0, 1.7, 1.2, .6, N, M, .5), '#2f8f8a', 'paint').a(keel(4.03, 1.73, .6, .4, N, M, .5), '#ffffff', 'paint').a(box(1.9, 1.9, 1.9, (0, 2.1, 1.1), b=.16, seg=2), '#ffffff', 'paint').a(box(1.96, .62, 1.96, (0, 2.5, 1.1), b=.08), '#1d3440', 'glass').a(box(2.2, .16, 2.3, (0, 3.1, 1.1), b=.06), '#e8432e', 'paint').a(cyl(.08, .1, 4.6, (0, 3.6, -.4), seg=7), '#d9ae74', 'wood')
    for e in (-1, 1): p.a(tube([(e * .1, 2.2, -.4), (e * 2.9, 5.0, -1.4)], .06, 6, 1), '#d9ae74', 'wood').a(tube([(e * 2.9, 5.0, -1.4), (e * 1.2, 1.4, -3.2)], .025, 4, 1), '#e8edf0', 'smooth')
    return p.a([lathe([(.0, 0), (.42, .02), (.46, .5), (0, .52)], (x, 1.15, z), seg=9) for x, z in ((-.7, -1.2), (.6, -1.5), (-.3, -2.5))], '#ff8a3a', 'smooth').a([ball(.26, (e * 1.5, 1.25, z), seg=8) for e in (-1, 1) for z in (-2.6, -1.2)], '#ff6a3a', 'smooth')
def hislet(v, far): # little islands to steer round, about 7 across at the water, sunk well below it: 0 with firs, 1 bare with a beacon, 2 low, with a log cabin
    r = RS(905 + v); p = P2(); tr = 130 if far else 520
    for i, (x, z, R, h) in enumerate((((0, 0, 5.2, 1.0), (2.8, 1.4, 3.0, .8), (-2.4, -2.0, 3.2, .85)), ((0, 0, 4.6, 1.1), (-2.2, 1.8, 3.0, 1.0), (2.0, -1.6, 2.6, .8)), ((0, 0, 6.0, .55), (2.6, -1.8, 3.4, .55), (-2.8, 1.6, 3.4, .5)))[v]): rocky(p, rock(R, (1, h, 1), 40 + v * 7 + i, tr, .3).warp(lambda a, b, c, x=x, z=z: (a + x, max(-3.2, b * .8 - .9), c + z)), '#6f7a80', '#a3aca8')
    for i in range((9, 3, 6)[v]):
        a = r.rand() * 6.28; d = (.4 + r.rand() * 2.6); X, Z = sin(a) * d, cos(a) * d; p.a(ball((.9 + r.rand() * .7, .34, .8 + r.rand() * .6), (X, (2.9, 3.2, 1.5)[v] - d * (.34, .5, .12)[v], Z), (0, a, 0), seg=8 if far else 12), ('#5d9a3a', '#6ba844', '#4a8a3a')[i % 3], 'cloth')
    if v == 1: p.a(lathe([(1.0, 2.2), (.8, 2.6), (.62, 5.6), (.9, 5.7), (.9, 5.95), (0, 5.95)], seg=10 if far else 18), '#ffffff', 'paint').a(lathe([(.93, 3.3), (.84, 4.3)], seg=10 if far else 18), '#e8432e', 'paint').a(cyl(.46, .46, .9, (0, 6.35, 0), seg=12), '#ffe9a0', 'glow').a(lathe([(.7, 6.8), (0, 7.4)], seg=12), '#e8432e', 'paint')
    if v == 2: p.a([box(2.7, .3, .3, (0, 1.25 + i * .28, e * 1.05), b=.1) for i in range(5) for e in (-1, 1)] + [box(.3, .3, 2.3, (e * 1.25, 1.39 + i * .28, 0), b=.1) for i in range(5) for e in (-1, 1)], '#8a5a36', 'bark', '#b9804f').a([box(1.9, .12, 3.0, (e * .78, 3.15, 0), (0, 0, -e * .62), b=.03) for e in (-1, 1)], '#3f8f5a', 'metal').a([box(.6, .6, .1, (x, 1.95, 1.2), b=.03) for x in (-.7, .7)], '#ffdf9a', 'glow').a(box(.4, 1.3, .4, (.8, 3.5, -.6), b=.05), '#8b9099', 'block')
    return p
J.update({'hm.' + k: q for k, q in dict(body=(hbody, 4), leg=(hleg, 2), arm=(harm, 4), skis=(hskis, 1), bags=(hbags, 2), gift=(hgift, 3), board=(hboard, 1), bear=(hbear, 4), bin=(hbin, 1), shop=(hshop, 5), hut=(hhut, 4), lamp=(hlamp, 2), pit=(hpit, 1), arch=(harch, 2), lift=(hlift, 2), tree=(htree, 1), jump=(hjump, 1), sign=(hsign, 3), camper=(hcamper, 2), goat=(hgoat, 2), kayak=(hkayak, 3), boat=(hboat, 3), orca=(horca, 2), fluke=(hfluke, 1), seal=(hseal, 2), eagle=(heagle, 2), dolph=(hdolph, 1), chief=(hchief, 1), ferry=(hferry, 3), term=(hterm, 5), hull=(hhull, 1), car=(hcar, 4), buoy=(hbuoy, 2), pine=(hpine, 3), pier=(hpier, 1), truck=(htruck, 4), craft=(hcraft, 4), islet=(hislet, 3)).items()})
