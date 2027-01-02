"""The six newest rebuilt courses: a cog to drive through, a stamping press, a cake as high as a hill, the head of a mine, the coils of a dragon, a lighthouse, a wreck and a crooked castle.
Names si.*, read by scenery.py. Everything stands on the road at y = 0 and looks along +z, towards whoever is coming."""
def gearring(R0, R1, n, d, tooth): # a ring with teeth all round it, flat in x and y
    pts = []
    for i in range(n):
        a = i / n * 2 * pi; w = 2 * pi / n
        for q, r in ((-.32, R1 - tooth), (-.2, R1), (.2, R1), (.32, R1 - tooth)): pts.append((sin(a + q * w) * r, cos(a + q * w) * r))
    out = plate(pts, d, b=.25, seg=2); hole = cyl(R0, R0, d * 3, (0, 0, 0), (H, 0, 0), seg=64); return cut(out, hole)
def scog(v, far): # 0 the great wheel, turning about its middle: 17 clear inside. 1 the smaller one that drives it. 2 the two piers they hang between
    p = P2(); B, B2, I = '#d8932e', '#ffd98a', '#5a6678'
    if v == 0:
        p.a(gearring(17, 24, 26 if not far else 26, 3.2, 2.2), B, 'brass', B2).a([torus(17.4, .5, (0, 0, z), seg=60, m=8) for z in (-1.7, 1.7)], '#e8432e', 'paint').a([cyl(.7, .7, 3.7, (sin(a) * 19.4, cos(a) * 19.4, 0), (H, 0, 0), seg=10) for a in np.arange(0, 6.2, 6.283 / 13)], '#8a5a1a', 'metal'); return p
    if v == 1: return p.a(gearring(2.2, 8.4, 11, 3.0, 2.0), '#c3ccd8', 'metal', '#eef2f6').a([cut(cyl(5.4, 5.4, 3.3, (0, 0, 0), (H, 0, 0), seg=40), cyl(4.4, 4.4, 9, (0, 0, 0), (H, 0, 0), seg=40))], '#2f7de0', 'paint').a(cyl(1.6, 1.6, 5, (0, 0, 0), (H, 0, 0), seg=20), I, 'metal')
    for e in (-1, 1): p.a([box(4.2, 34, 5.4, (e * 28.4, 15, 0), b=.3, seg=2), box(5.6, 2.2, 7, (e * 28.4, .4, 0), b=.3), box(5.2, 1.4, 6.4, (e * 28.4, 32.4, 0), b=.25)], I, 'metal', '#8d9bb4').a([box(.5, 28, .4, (e * 28.4 + x, 16, 2.8), b=.08) for x in (-1.2, 1.2)], '#e8432e', 'paint').a([ball(.55, (e * 28.4, 4 + i * 4, 3.0), seg=10) for i in range(7)], '#ffd98a', 'glow')
    return p.a(box(62, 2.6, 3.4, (0, 34, 0), b=.3, seg=2), I, 'metal', '#8d9bb4').a([box(3.2, .5, .3, (x, 34, 1.8), (0, 0, .7), b=.05) for x in range(-26, 27, 4)], '#ffd21f', 'glow')
def spress(v, far): # 0 the stamp and its rod, foot at y = 0. 1 the beam it comes down out of, 34 wide
    p = P2()
    if v == 1: p.a(box(34, 2.6, 4.2, (0, 0, 0), b=.25, seg=2), '#4a566a', 'metal', '#7a889c').a([box(3.4, 20, 4.6, (e * 17.6, -7.2, 0), b=.25, seg=2) for e in (-1, 1)], '#4a566a', 'metal', '#7a889c').a([box(2.2, .5, .2, (x, 0, 2.14), (0, 0, .7), b=.04) for x in range(-15, 16, 3)], '#ffd21f', 'glow').a([ball(.5, (e * 17.6, y, 2.4), seg=10) for e in (-1, 1) for y in (-3, -7, -11)], '#ff5a4a', 'glow'); return p
    p.a(lathe([(0, 0), (2.5, 0), (2.7, .2), (2.7, 1.5), (2.4, 1.8), (1.5, 2.1), (1.2, 2.9), (0, 2.9)], seg=34), '#e8432e', 'paint', '#ff7a5a').a(torus(2.72, .13, (0, .85, 0), (H, 0, 0), seg=34, m=6), '#ffd21f', 'glow').a(cyl(.75, .75, 15, (0, 9.8, 0), seg=20), '#dfe6ee', 'chrome').a([torus(.95, .2, (0, 3.4 + i * .5, 0), (H, 0, 0), seg=20, m=6) for i in range(4)], '#5a6678', 'metal'); return p.a([ball(.24, (sin(a) * 1.9, 1.94, cos(a) * 1.9), seg=8) for a in np.arange(0, 6.2, .785)], '#ffd98a', 'brass')
def sspring(v, far): # to drive on to: a plate on a fat spring
    p = P2(); return p.a([torus(1.5 - .05 * i, .13, (0, .12 + .2 * i, 0), (H, 0, 0), seg=26, m=6) for i in range(4)], '#c3ccd8', 'chrome').a(lathe([(0, 1.12), (1.9, 1.1), (2.15, .95), (2.2, .78), (0, .8)], seg=36), '#2f7de0', 'paint', '#7fc0ff').a(torus(1.55, .1, (0, 1.12, 0), (H, 0, 0), seg=30, m=5), '#ffffff', 'glow').a(star(.95, .08, (0, 1.14, 0), (-H, 0, 0)), '#ffd21f', 'glow')
def snut(v, far): p = P2(); s = [(sin(i * pi / 3) * 1.5, cos(i * pi / 3) * 1.5) for i in range(6)]; return p.a(cut(plate(s, 1.2, (0, 1.32, 0), b=.12, seg=2), cyl(.78, .78, 4, (0, 1.32, 0), (H, 0, 0), seg=24)), '#c9992e', 'brass', '#ffe08a')
def sgum(v, far): return P2().a(ball(1.45, (0, 1.45, 0), seg=26), ('#ff4a7a', '#3fb8f0', '#ffd21f')[v], 'smooth').a(ball((.5, .3, .3), (-.5, 2.2, .85), seg=10), '#ffffff', 'smooth')
def scake(v, far): # five tiers high, candles alight. About 32 across at the foot, 46 tall
    p = P2(); r = RS(12); y = -3; C = (('#ffb0d2', '#fff6ea'), ('#fff0dc', '#ff7ab0'), ('#9fe0ff', '#ffffff'), ('#ffe08a', '#ff8ab8'), ('#c8a0ff', '#fff6ea'))
    for i, (R, h) in enumerate(((16, 12), (13, 9), (10, 8), (7, 7), (4.4, 6))):
        c, ice = C[i]; p.a(lathe([(0, 0), (R, 0), (R + .1, h * .5), (R, h - .6), (R - .6, h), (0, h)], (0, y, 0), seg=30 if far else 56), c, 'cloth')
        p.a(lathe([(0, h - .2), (R + .45, h - .5), (R + .6, h), (R - .3, h + .55), (0, h + .5)], (0, y, 0), seg=30 if far else 56), ice, 'snow'); n = int(R * 1.5)
        for j in range(n): a = j / n * 2 * pi; d = 1.2 + 2.4 * r.rand(); p.a(tube([(sin(a) * (R + .3), y + h - .3, cos(a) * (R + .3)), (sin(a) * (R + .45), y + h - .3 - d * .6, cos(a) * (R + .45)), (sin(a) * (R + .3), y + h - .3 - d, cos(a) * (R + .3))], [.5, .42, .5], 6, 3), ice, 'snow')
        far or p.a([ball(.8 if i < 3 else .6, (sin(a) * (R + .3), y + .7, cos(a) * (R + .3)), seg=10) for a in np.arange(0, 6.28, 2.1 / R)], '#ffffff', 'snow')
        p.a([ball((.75, .75, .75), (sin(a) * (R - 1.1), y + h + 1.1, cos(a) * (R - 1.1)), seg=12) for a in np.arange(.2, 6.28, 6.283 / max(5, int(R * .8)))], '#e8203a', 'smooth') if i < 4 else 0; y += h
    for j in range(5): a = j * 2 * pi / 5; x, z = sin(a) * 2.4, cos(a) * 2.4; p.a(cyl(.32, .32, 3.6, (x, y + 1.9, z), seg=12), ('#ff5a8a', '#3fb8f0', '#ffd21f', '#8be04e', '#ffffff')[j], 'smooth').a(ball((.42, .8, .42), (x, y + 4.4, z), seg=10), '#ffd24a', 'glow')
    return p
def slolly(v, far): # a lollipop as tall as a tree, with a swirl
    p = P2(); c = ('#ff4a7a', '#3fb8f0', '#ffb52e')[v]; p.a(cyl(.28, .32, 9, (0, 4.2, 0), seg=12), '#ffffff', 'smooth').a(cyl(3.0, 3.0, .9, (0, 10.6, 0), (H, 0, 0), seg=24 if far else 44, b=.3), c, 'smooth')
    for e in (-1, 1): p.a(tube([(sin(t * 1.0) * (.25 + t * .19) * e, 10.6 + cos(t) * (.25 + t * .19), e * .5) for t in np.arange(0, 13.6, .45)], .26, 6, 2), '#ffffff', 'smooth')
    return p.a([plate([(0, 0), (1.5, .8), (1.5, -.8)], .2, (e * .1, 7.3, 0), (0, 0, 0 if e > 0 else pi), b=.04) for e in (-1, 1)], c, 'cloth')
def shead2(v, far): # the head of the mine, astride the road: 40 wide inside, 36 high. 1 the winding wheel on top
    p = P2(); W, W2 = '#7a5334', '#b98a5a'
    if v == 1: return p.a([torus(5.2, .34, (0, 0, z), seg=44, m=8) for z in (-.45, .45)], '#5a4a40', 'metal', '#8d7a6a').a([box(.3, 10.2, .3, (0, 0, 0), (0, 0, i * pi / 6), b=.05) for i in range(6)], '#c9992e', 'brass').a(cyl(.8, .8, 1.8, (0, 0, 0), (H, 0, 0), seg=18), '#c9302c', 'paint')
    leg = lambda a, b, t=.9: tube([a, b], t, 5 if far else 7, 1, tip=False)
    for z in (-7, 7):
        for e in (-1, 1): p.a([leg((e * 24, -2, z), (e * 5, 34, z * .45))], W, 'bark', W2)
        p.a([leg((-5 - 19 * (1 - u), 34 * u, z * (1 - .55 * u)), (5 + 19 * (1 - u), 34 * u, z * (1 - .55 * u)), .6) for u in (.5, .75, .97)], W, 'bark', W2).a([leg((s * -14.5, 17, z * .72), (s * 9.8, 25.5, z * .59), .4) for s in (-1, 1)], W, 'bark', W2)
    for e in (-1, 1): p.a([leg((e * (24 - 19 * u), 34 * u, -7 + 3.85 * u), (e * (24 - 19 * u), 34 * u, 7 - 3.85 * u), .5) for u in (.25, .5, .75)], W, 'bark', W2)
    p.a(box(13, .8, 9, (0, 34.6, 0), b=.12), '#8a5a36', 'wood', W2).a([box(12, .5, 5.4, (0, 45.4, e * 2.4), (e * .5, 0, 0), b=.08) for e in (-1, 1)], '#c9302c', 'metal').a([box(.6, 10.5, .6, (x, 40, z), b=.06) for x in (-5.4, 5.4) for z in (-3.6, 3.6)], W, 'wood').a(box(20, 3.6, .5, (0, 20.6, 5.2), b=.08), '#e8c27a', 'wood').a(text('LUCKY STRIKE', 1.9, .2, (0, 20.6, 5.5)), '#7a2a1a', 'paint'); return p.a([ball(.6, (x, 18.2, 5.4), seg=10) for x in (-8, -4, 0, 4, 8)], '#ffd98a', 'glow')
def scoil(v, far): # one coil of the dragon over the road: 40 clear, 24 high in the middle, scales, spines and a golden belly
    p = P2(); n = 14 if far else 30; R = 23.5; pts = [(cos(a) * R, sin(a) * (R - 1.5) - 3.5, sin(a * 2) * 2.2) for a in np.linspace(-.35, pi + .35, n)]
    p.a(tube(pts, 4.0, 10 if far else 20, 14 if far else 44, tip=False), '#1f9c78', 'skin', '#56d6a0').a(tube([(x * .9, y * .9 - .5, z) for x, y, z in pts], 3.1, 8 if far else 14, 14 if far else 44, tip=False), '#e8b84a', 'skin', '#ffe08a')
    for i, a in enumerate(np.linspace(-.1, pi + .1, 9 if far else 19)): x, y, z = cos(a) * (R + 3.6), sin(a) * (R + 2.1) - 3.5, sin(a * 2) * 2.2; p.a(plate([(-1.5, 0), (1.5, 0), (.5, 3.2)], .5, (x, y, z), (0, 0, a - H), b=.1), '#e8432e', 'skin', '#ffb04a')
    if not far:
        for a in np.linspace(-.2, pi + .2, 26):
            for q in np.arange(-1.1, 1.2, .55): cr, k = (R + cos(q) * 3.9), sin(q) * 3.9; p.a(ball((.95, .4, 1.1), (cos(a) * cr, sin(a) * (cr - 1.5) - 3.5, sin(a * 2) * 2.2 + k), (0, 0, a - H), seg=7), '#2fb88c', 'skin')
    return p
# ------------------------------------------------------------ the dragon you drive through: in at the mouth, out at the tail
def smaw(v, far): # 0 the head, mouth wide open on the road (34 wide, 12.6 high, the teeth at z = 20), looking along +z; the eyes are the game's. 1 what hangs at the back of the throat, hinged at the top. 2 the way out: a ring of scales and a frill
    p = P2(); g, g2 = '#1f9c78', '#56d6a0'; s = 12 if far else 26; gd, gd2 = '#e8b84a', '#ffe08a'
    if v == 1: return p.a(fuse([tube([(0, .6, 0), (0, -1.2, 0), (0, -2.6, .1)], [1.1, .62, .6], 9, 8), ball((1.0, 1.15, 1.0), (0, -3.5, .1))], 90 if far else 700, .1, 4), '#ff6a8a', 'wet', '#ffa0b4')
    if v == 2:
        pts = [(cos(a) * 20, sin(a) * 15.5 - 1.5, 0) for a in np.linspace(-.12, pi + .12, 12 if far else 26)]; p.a(tube(pts, 2.6, s // 2 + 3, 16 if far else 46, tip=False), g, 'skin', g2)
        for i, a in enumerate(np.linspace(.02, pi - .02, 11 if far else 25)): p.a(tube([(cos(a) * 21, sin(a) * 16.5 - 1.5, .5), (cos(a) * 24.5, sin(a) * 20 - 1.5, 3 + (i % 2)), (cos(a) * 28, sin(a) * 23.5 - 1.5, 9 + 2 * (i % 2))], [1.9, 1.5, .1], 7, 8, .35), ('#ff7a2e', '#ffb03a', '#e8432e')[i % 3], 'cloth', '#ffd24a')
        return p.a([ball((1.5, 1.2, .6), (cos(a) * 19.6, sin(a) * 15 - 1.5, 2.1), seg=s // 2) for a in np.linspace(.12, pi - .12, 15)], gd, 'skin', gd2)
    # everything above the mouth, with the mouth cut out of it
    top = cut(fuse([ball((23, 13, 13), (0, 14.5, -3)), ball((19, 8.5, 15), (0, 18.0, 8)), ball((14.5, 6.0, 10), (0, 17.0, 19)), ball((11.5, 4.6, 6), (0, 16.6, 25))] + [ball((4.6, 3.8, 5.0), (e * 11.2, 25.0, 7.4)) for e in (-1, 1)] + [ball((3.4, 2.7, 3.4), (e * 5.4, 20.8, 26.0)) for e in (-1, 1)] + [ball((6, 12, 8), (e * 20.5, 7, -3)) for e in (-1, 1)], 1500 if far else 11000, .55, 4), box(34, 30, 90, (0, -2.4, 0), b=3.0), box(90, 20, 90, (0, -13.5, 0), b=0), box(42, 42, 40, (0, -1.0, -23.5), b=0)); p.a(top, g, 'tile', g2); p.a(fuse([plate([(-16.8, -5), (16.8, -5), (16.6, 9), (14.2, 17), (9.5, 22.5), (4, 24.8), (-4, 24.8), (-9.5, 22.5), (-14.2, 17), (-16.6, 9)], .9, (0, 12.5, 0), (H, 0, 0), b=.25)] + [tube([(-15.5 + k * .4, 12.2, -2 + k * 4.4), (0, 11.7, 1 + k * 4.4), (15.5 - k * .4, 12.2, -2 + k * 4.4)], .55, 7, 8) for k in range(5)], 200 if far else 1500, .22, 3), '#d8506a', 'wet', '#ff8a9c')
    for e in (-1, 1): p.a(fuse([tube([(e * 21, 5, -2), (e * 19.6, 1.2, 7), (e * 18.6, .2, 16), (e * 15.8, .0, 22.5)], [5.0, 3.0, 2.2, 1.4], 12, 12)], 160 if far else 1100, .3, 3), gd, 'tile', gd2)
    p.a(tube([(-17.2, 2, 3), (-16.8, 10.2, 4), (-12, 12.4, 6), (0, 13.0, 8), (12, 12.4, 6), (16.8, 10.2, 4), (17.2, 2, 3)], .95, s // 2 + 3, 20 if far else 44, tip=False), '#e8556e', 'wet', '#ff8a9c')
    tooth = lambda x, y, z, L, w, up: cyl(0, w, L, (x, y + (L / 2 if up else -L / 2), z), (0 if up else pi, 0, 0), seg=7 if far else 14)
    p.a([tooth(x, 13.0, 25.8 - .045 * x * x, 3.2 + .9 * (abs(x) in (3.3, 9.9)) + 1.3 * (abs(x) > 9), 1.05, False) for x in (-13.2, -9.9, -6.6, -3.3, 0, 3.3, 6.6, 9.9, 13.2)] + [tooth(e * (17.9 - .0 * k), 12.2, 15 - 5.2 * k, 2.6, .9, False) for e in (-1, 1) for k in range(3)] + [tooth(e * (18.5 - .14 * (k * 4)), 1.4, 8 + 4.2 * k, 2.8 + .7 * (k == 3), .95, True) for e in (-1, 1) for k in range(4)], '#fffaf0', 'smooth', '#ffffff')
    p.a([ball((1.5, 1.05, 1.2), (e * 5.6, 21.0, 28.6), (.5, 0, 0), seg=s // 2) for e in (-1, 1)], '#0f4a3a', 'smooth').a([tube([(e * 5.4, 27.4, 11.8), (e * 11.4, 30.2, 11.6), (e * 16.6, 27.2, 8.4)], [1.2, 1.7, .6], 9, 10) for e in (-1, 1)], '#ffb03a', 'skin', '#ffe08a')
    p.a([tube([(e * 11, 25, -3), (e * 16, 32, -9), (e * 18.5, 41, -16), (e * 15.5, 48, -19)], [2.5, 2.0, 1.3, .2], 8 if far else 16, 18) for e in (-1, 1)] + [tube([(e * 17.4, 35.5, -11.5), (e * 22.5, 38.5, -10), (e * 24.5, 43.5, -11)], [1.3, .9, .15], 8, 9) for e in (-1, 1)], '#f2dca8', 'smooth', '#fff6dc')
    p.a([tube([(e * 9.5, 19.0, 27), (e * 20, 24, 32), (e * 28, 15, 28), (e * 35, 22, 18), (e * 40, 17, 8)], [.85, .75, .6, .42, .1], 7 if far else 11, 30) for e in (-1, 1)], '#ffb03a', 'smooth', '#ffe08a').a([tube([(e * 22.5, 20, -5), (e * 31, 25, -8), (e * 35, 21, -14)], [3.2, 2.6, .2], 8, 10, .35) for e in (-1, 1)], g2, 'skin', '#a8f0cc')
    r = RS(9)
    for i in range(36 if far else 150): a = pi * (i + .5) / (36 if far else 150) * 1.1 - .05 * pi; R = 1 + .12 * r.rand(); b = (cos(a) * 23 * R, 8 + sin(a) * 17.5 * R, -7 - 4 * r.rand()); d = (cos(a), sin(a)); q = .8 + .7 * r.rand(); p.a(tube([b, (b[0] + d[0] * 5 * q, b[1] + d[1] * 5 * q + 1, b[2] - 5), (b[0] + d[0] * 7 * q + (r.rand() - .5) * 4, b[1] + d[1] * 6 * q - 1, b[2] - 13 - 5 * r.rand())], [1.5, 1.15, .06], 5 if far else 7, 5 if far else 8, .7), pal(['#ff7a2e', '#ffb03a', '#e8432e', '#ff9a3a'], r), 'cloth')
    if not far:
        for i in range(120): # bigger scales over the brow and down the snout
            z = -6 + 28 * r.rand(); x = (r.rand() - .5) * 26 * (1 - max(0, z - 4) / 46); q = 1 - (x / 23) ** 2; y = 14.5 + 13 * math.sqrt(max(.05, 1 - (x / 23) ** 2 - ((z + 3) / 13) ** 2)) if z < 3 else 18 + 8.4 * math.sqrt(max(.05, 1 - (x / 19) ** 2 - ((z - 8) / 15) ** 2)); p.a(ball((1.25, .45, 1.4), (x, y + .1, z), (-.25, 0, -x * .03), seg=8), '#2fb88c', 'skin')
    return p
def sgulp(v, far): # what a dragon has swallowed over the years: 0 a rowing boat with its lamp still lit, 1 a piano, 2 a heap of wheels, a street lamp and a signpost, 3 glowing coals that keep it all warm
    p = P2(); r = RS(40 + v); s = 9 if far else 18
    if v == 0:
        h = lathe([(0, -1.5), (.8, -1.45), (1.5, -.9), (1.75, 0), (1.62, 0), (1.38, -.8), (.7, -1.25), (0, -1.3)], seg=s + 8).warp(lambda x, y, z: (x * (1 - .28 * (abs(z) / 1.75) ** 2), y + .5 * (abs(z) / 1.75) ** 3, z * 2.3)); p.a(h.at((0, 1.5, 0), (.12, .3, .3)), '#c9452e', 'wood', '#f07a50').a([box(2.9, .16, .6, (x, 1.35 + .25 * x, z), (.12, .3, .3), b=.04) for x, z in ((0, -1.2), (.1, 1.0))], '#d9a86a', 'wood').a([tube([(1.2, 1.0, 2.2), (2.6, 2.4, .2), (4.0, 3.9, -2.4)], [.09, .09, .1], 6, 4)], '#d9a86a', 'wood').a(box(.1, .6, 1.3, (4.3, 4.2, -3.0), (.8, .5, .2), b=.04), '#ffe08a', 'paint')
        return p.a(cyl(.09, .09, 2.6, (-.5, 2.8, 3.1), (.1, 0, .3), seg=7), '#5a3a26', 'wood').a(ball((.5, .6, .5), (-.9, 3.9, 3.2), seg=12), '#ffd070', 'glow').a([cyl(.42, .5, .2, (-.9, y, 3.2), seg=12) for y in (3.3, 4.5)], '#3a3030', 'metal')
    if v == 1:
        R3 = (.1, .5, .12); p.a(box(5.2, 3.6, 1.7, (0, 2.0, 0), R3, b=.14), '#2c2030', 'wet', '#5a4460').a(box(5.0, .4, 1.3, (.55, 1.75, 1.15), R3, b=.08), '#3a2a3e', 'wet').a(box(4.6, .14, .9, (.6, 2.0, 1.25), R3, b=.03), '#fffaf0', 'smooth').a([box(.14, .16, .55, (.6 + (x - 7) * .29 * cos(.5), 2.1 + .03 * x, 1.1 - (x - 7) * .29 * sin(.5)), R3, b=.02) for x in range(15) if x % 7 not in (2, 6)], '#1b1420', 'smooth')
        return p.a([tube([(x, 3.9, 0), (x + .3, 5.4, .2), (x + .1, 6.3, -.1)], [.05, .05, .02], 5, 6) for x in (-1.2, .2, 1.4)], '#c9a24a', 'steel').a(lathe([(0, 0), (.5, .02), (.3, .3), (.5, 1.1), (.62, 1.5)], (-1.4, 4.0, 0), (.1, 0, .12), 14), '#3fa8e0', 'wet')
    if v == 2:
        for i, (x, y, z, a, b) in enumerate(((-1.4, 1.1, .4, .3, .2), (.9, .9, -.8, 1.3, .1), (0, 2.1, -.2, .9, .7), (2.1, .8, 1.0, 1.1, 1.0))): p.a(torus(1.0, .42, (x, y, z), (a, b, 0), seg=s + 8, m=10), '#26282e', 'smooth').a(cyl(.5, .5, .5, (x, y, z), (a + 0 * H, b, 0), seg=14), ('#e8432e', '#ffd24a', '#3fa8e0', '#e8e8f0')[i], 'paint')
        p.a(tube([(-3, .2, -1.4), (-2.2, 3.4, -1.0), (-1.0, 6.4, -.6), (.2, 6.9, -.2), (.7, 6.3, 0)], .15, 8, 16), '#3a4650', 'metal').a(ball((.55, .65, .55), (.75, 5.7, 0), seg=14), '#ffe29a', 'glow'); return p.a(cyl(.13, .13, 5, (3.4, 2.2, -1.2), (.15, 0, -.35), seg=8), '#8d929c', 'metal').a(box(3.2, 1.1, .14, (4.1, 4.3, -1.0), (.1, -.3, -.35), b=.05), '#f5c81f', 'paint').a(box(.9, .28, .17, (4.0, 4.3, -.95), (.1, -.3, -.35), b=.03), '#22262e', 'paint')
    p.a([rock(.8 + .5 * r.rand(), (1.2, .8, 1), 60 + i, 24 if far else 110).at(((r.rand() - .5) * 6, .2 + .3 * r.rand(), (r.rand() - .5) * 3)) for i in range(7 if far else 13)], '#3a2226', 'rock', '#6a3a32'); return p.a([rock(.55 + .4 * r.rand(), (1.1, .8, 1), 90 + i, 16 if far else 60).at(((r.rand() - .5) * 4.6, .75 + .5 * r.rand(), (r.rand() - .5) * 2.2)) for i in range(5 if far else 11)], '#ff7a1e', 'glow')
def sheart(v, far): # the dragon's heart, two metres across, hanging by its pipes. It beats about the middle
    p = P2(); return p.a(fuse([ball((1.0, 1.05, .85), (-.62, .5, 0)), ball((1.0, 1.05, .85), (.62, .5, 0)), ball((1.15, 1.15, .85), (0, -.15, 0)), ball((.8, .9, .66), (0, -.85, 0)), ball((.42, .6, .4), (0, -1.45, 0))], 160 if far else 2200, .07, 9), '#c8142e', 'wet', '#ff4a5a').a([tube([(-.5, 1.1, 0), (-.7, 2.1, -.1), (-1.7, 2.9, -.3), (-3.0, 4.2, -.4)], [.42, .36, .34, .36], 12, 14), tube([(.4, 1.2, .1), (.5, 2.4, .1), (.2, 3.6, 0), (.3, 5.0, 0)], [.45, .4, .36, .4], 12, 14), tube([(.9, 1.0, -.1), (1.6, 1.8, -.2), (2.6, 2.3, -.2), (3.6, 3.6, -.3)], [.3, .26, .26, .3], 10, 14)], '#c24a8a', 'wet', '#e88ab8')
def slight(v, far): # the lighthouse: 0 the tower, 44 high. 1 the beam of light
    p = P2()
    if v == 1: return p.a(lathe([(.5, 0), (3.6, 30)], (0, 0, 0), (H, 0, 0), seg=16), '#fff0b0', 'glow')
    s = 22 if far else 44; bands = 7
    for i in range(bands): a, b = i / bands, (i + 1) / bands; p.a(lathe([(5.4 - 2.2 * a, -2 + 34 * a), (5.4 - 2.2 * b, -2 + 34 * b)], seg=s), ('#ffffff', '#e8432e')[i % 2], 'paint')
    p.a(lathe([(3.2, 32), (4.6, 32.4), (4.6, 33), (0, 33)], seg=s), '#ffffff', 'paint').a(torus(4.5, .12, (0, 34.4, 0), (H, 0, 0), seg=s, m=5), '#1d3f72', 'metal').a([cyl(.09, .09, 1.5, (sin(a) * 4.5, 33.7, cos(a) * 4.5), seg=5) for a in np.arange(0, 6.2, .42)], '#1d3f72', 'metal').a(cyl(2.3, 2.3, 4.4, (0, 35.2, 0), seg=16), '#ffe9a0', 'glow').a([cyl(.13, .13, 4.4, (sin(a) * 2.45, 35.2, cos(a) * 2.45), seg=5) for a in np.arange(0, 6.2, .785)], '#1d3f72', 'metal').a(lathe([(3.1, 37.3), (2.6, 38.2), (.4, 40.6), (.4, 41.6), (0, 41.8)], seg=s), '#e8432e', 'paint')
    return p.a([rock(3.6 + r2, (1, .55, 1), i, 90 if far else 340).at((sin(i * 1.3) * 7, -1.4, cos(i * 1.3) * 7)) for i, r2 in enumerate((0, .8, -.4, 1.2, .3))], '#7a7f86', 'rock', '#a9b0b4').a([box(1.9, 3.2, .4, (0, 1.6, 5.3), b=.1)], '#1d3f72', 'wood').a([box(.9, 1.4, .3, (0, y, 5.35 - y * .066), b=.08) for y in (9, 16, 23)], '#ffe9a0', 'glow')
def swreck(v, far): # 0 the bow, a hole broken through it to drive in at: 30 wide, 26 high. 1 a broken mast with a rag of sail. 2 the stern with its windows, open underneath
    p = P2(); W, W2 = '#7a5334', '#b9885a'
    if v == 1: return p.a(tube([(0, -1, 0), (.3, 9, 0), (.9, 18, .4)], [.75, .62, .45], 8, 3), W, 'bark', W2).a(tube([(-7, 13.2, 0), (0, 13.6, .1), (7.5, 14.8, 0)], [.2, .32, .2], 6, 4), W, 'bark').a(modded(plate([(-6.4, 0), (6.6, 1.2), (6, -5), (3.4, -4.2), (1.6, -8), (-1.2, -5.6), (-3, -8.6), (-5.8, -6)], .08, (0, 13.2, .5), b=0), ('TRIANGULATE', {})), '#f4ead2', 'cloth').a(plate([(0, 0), (2.6, .5), (0, 1.4)], .08, (.9, 17.6, .4), b=0), '#1a1f2a', 'cloth')
    hole = [(sin(a) * (9.6 + .9 * sin(a * 7)), 5 + cos(a) * (6.6 + .8 * sin(a * 5 + 1))) for a in np.arange(0, 6.28, .3)]
    if v == 0:
        out = [(-15.5, -3), (-16.4, 4), (-15, 11), (-10.5, 16), (-3, 20.5), (0, 22), (3, 20.5), (10.5, 16), (15, 11), (16.4, 4), (15.5, -3)]; p.a(cut(plate(out, 2.4, b=.2), plate(hole, 9), box(18.4, 14, 9, (0, -2, 0), b=0)), W, 'wood', W2)
        p.a([box(17, .5, .5, (e * 8.2, 13.8 - 2.2 * i, 1.3), (0, 0, -e * .5), b=.1) for e in (-1, 1) for i in range(2)], '#c9992e', 'wood').a(tube([(0, 20, 0), (0, 24.5, 5), (0, 27, 11)], [.8, .6, .3], 8, 3), W, 'bark', W2).a([ball((1.1, 1.5, 1.1), (0, 19.5, 2.6), seg=14), ball((.9, .9, .9), (0, 21.4, 3.0), seg=14)], '#e8b84a', 'brass').a([box(.3, 3 + i % 3, .3, (sin(a) * 9.2, 5 + cos(a) * 6.4, .8), (0, 0, -a), b=.05) for i, a in enumerate(np.arange(-1.7, 1.8, .38))], W2, 'wood'); return p
    out = [(-14.5, -3), (-15, 8), (-13.4, 16), (-12, 24), (12, 24), (13.4, 16), (15, 8), (14.5, -3)]; p.a(cut(plate(out, 2.2, b=.2), box(23, 24, 9, (0, 0, 0), b=0)), W, 'wood', W2).a([box(3.0, 3.6, .4, (x, 18.0, -1.1), b=.1) for x in (-8, -4, 0, 4, 8)], '#ffd98a', 'glow').a([box(27, .6, .8, (0, y, -1.2), b=.12) for y in (15, 21, 24)], '#c9992e', 'brass')
    return p.a([ball((1.1, 1.5, 1.1), (e * 12.5, 26, -.6), seg=12) for e in (-1, 1)], '#ffe08a', 'glow')
def stower(v, far): # 0 a crooked tower for the corners of the wall, 30 high. 1 the keep, a cluster of them, 62 high. 2 a length of battlements, 8 long
    p = P2(); S, S2, T, T2 = '#6f6a86', '#a49fc0', '#5a3f8f', '#9a78d8'; s = 16 if far else 30
    def tw(x, z, R, h, lean, k, c=T, c2=T2):
        q = P2(); f = lambda X, Y, Z: (X + lean * Y * Y / h + .5 * sin(Y * .2 + k), Y, Z + .4 * cos(Y * .23 + k))
        q.a(lathe([(R * 1.15, -4), (R, 2), (R * .9, h * .6), (R * 1.0, h * .84), (R * 1.22, h * .87), (R * 1.22, h), (0, h)], seg=s), S, 'block', S2).a([box(R * .5, 1.5, R * .42, (sin(a) * R * 1.08, h + .6, cos(a) * R * 1.08), (0, a, 0), b=.08) for a in np.arange(0, 6.2, .785)], S, 'block', S2).a(lathe([(R * 1.35, h + .8), (R * .75, h + R * 1.2), (R * .3, h + R * 2.6), (0, h + R * 3.6)], seg=s), c, 'tile', c2).a([box(1.0, 2.0, .5, (sin(a) * R * .96, y, cos(a) * R * .96), (0, a, 0), b=.12) for a, y in ((0, h * .5), (.4, h * .72), (-1.4, h * .6), (1.7, h * .4), (3.1, h * .66), (-.2, h * .24))], '#ffb52e', 'glow').a(plate([(0, 0), (2.4, .6), (0, 1.4)], .1, (0, h + R * 3.5, 0), b=0), '#e8432e', 'cloth')
        for g, *o in q.l: p.l.append((g.warp(f).at((x, 0, z)), *o))
    if v == 0: tw(0, 0, 4.6, 24, .1, 0); return p
    if v == 1:
        for a in ((0, 0, 7.5, 44, .06, 1), (-11, 3, 4.6, 30, -.12, 2, '#8f3f6a', '#d878a8'), (10, 5, 5, 33, .14, 3), (3, -11, 4.4, 36, .1, 5, '#3f5f8f', '#78a0d8'), (-6, -9, 3.6, 26, -.1, 7)): tw(*a)
        return p.a(box(26, 14, 18, (0, 5, 0), b=.3, seg=2), S, 'block', S2).a([box(1.6, 3.4, .5, (x, 8, 9.1), b=.2) for x in (-8, -3, 3, 8)], '#ffb52e', 'glow')
    return p.a(box(8, 5.4, 1.5, (0, -.6, 0), b=.1), S, 'block', S2).a([box(1.25, 1.2, 1.6, (x, 2.6, 0), b=.1) for x in (-3.2, -.65, 1.9)], S, 'block', S2)
J.update({'si.' + k: q for k, q in dict(cog=(scog, 3), press=(spress, 2), spring=(sspring, 1), nut=(snut, 1), gum=(sgum, 3), cake=(scake, 1), lolly=(slolly, 3), head=(shead2, 2), coil=(scoil, 1), maw=(smaw, 3), gulp=(sgulp, 4), heart=(sheart, 1), light=(slight, 2), wreck=(swreck, 3), tower=(stower, 3)).items()})
